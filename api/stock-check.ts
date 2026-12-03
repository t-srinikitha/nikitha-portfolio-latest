import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createHmac, timingSafeEqual } from "node:crypto";
import { EV_LAYERS, UNIVERSE, type StockEntry } from "./_stock-universe.js";

// Password-protected data for srinikitha.com/stock-check.
//
//   POST {action: "login", password}  -> sets an HttpOnly session cookie
//   POST {action: "logout"}           -> clears it
//   GET                               -> company list + prices (needs the cookie)
//
// The password lives only in the STOCK_CHECK_PASSWORD environment variable.
// Changing it signs everyone out, because it is also the cookie signing key.

const COOKIE = "stock_check";
const SESSION_DAYS = 30;
const CACHE_MS = 15 * 60 * 1000;

function secret(): string | null {
  const p = process.env.STOCK_CHECK_PASSWORD;
  return p && p.length > 0 ? p : null;
}

function sign(exp: number, key: string) {
  return createHmac("sha256", key).update(`stock-check:${exp}`).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function readCookie(req: VercelRequest, name: string) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

function isAuthed(req: VercelRequest, key: string) {
  const c = readCookie(req, COOKIE);
  if (!c) return false;
  const [expStr, sig] = c.split(".");
  const exp = Number(expStr);
  if (!exp || !sig || exp < Date.now()) return false;
  return safeEqual(sig, sign(exp, key));
}

function setSession(res: VercelResponse, key: string) {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  res.setHeader("Set-Cookie",
    `${COOKIE}=${exp}.${sign(exp, key)}; Path=/api/stock-check; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`);
}

// ---- prices -------------------------------------------------------------

interface Series { dates: string[]; closes: number[] }

// Prices are a daily snapshot taken at 10:00 AM IST. Every request works out the
// latest 10:00 AM IST that has passed (the "cutoff") and shows prices as they
// stood then: final closes for earlier days, plus that morning's 10:00 price.
// So the page changes once a day, at 10:00 AM IST, with no stored state.
const IST_MS = 5.5 * 3600e3;
const SNAPSHOT_HOUR_IST = 10;

function snapshotCutoff(now = Date.now()) {
  const nowIst = now + IST_MS;
  let cutIst = Math.floor(nowIst / 864e5) * 864e5 + SNAPSHOT_HOUR_IST * 3600e3;
  if (cutIst > nowIst) cutIst -= 864e5;
  return { at: cutIst - IST_MS, date: new Date(cutIst).toISOString().slice(0, 10), next: cutIst - IST_MS + 864e5 };
}

// A browser-like User-Agent string gets rate-limited (429) by Yahoo; this short one works.
const UA = { "User-Agent": "Mozilla/5.0 (compatible; stock-watch/1.0)" };

async function yahoo(ticker: string, query: string) {
  for (const host of ["query1", "query2"]) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${ticker}?${query}`, {
        headers: UA,
      });
      if (!r.ok) continue;
      const j: any = await r.json();
      const res = j?.chart?.result?.[0];
      if (res) return res;
    } catch { /* try the next host */ }
  }
  return null;
}

const istDate = (ms: number) => new Date(ms + IST_MS).toISOString().slice(0, 10);

function tickerFor(e: StockEntry) {
  const suffix = e.exchange === "BSE" || e.exchange === "BSE SME" ? "BO" : "NS";
  return encodeURIComponent(`${e.symbol}.${suffix}`);
}

async function fetchSeries(ticker: string, cut: ReturnType<typeof snapshotCutoff>): Promise<Series | null> {
  const [daily, intra] = await Promise.all([
    yahoo(ticker, "range=1y&interval=1d"),
    yahoo(ticker, "range=5d&interval=5m"),
  ]);
  if (!daily) return null;

  // Days before the snapshot day: final daily closes.
  const dates: string[] = [], closes: number[] = [];
  const ts: number[] = daily.timestamp || [];
  const cl: (number | null)[] = daily.indicators?.quote?.[0]?.close || [];
  ts.forEach((t, i) => {
    const c = cl[i], d = istDate(t * 1000);
    if (c == null || !isFinite(c) || d >= cut.date) return;
    dates.push(d);
    closes.push(Math.round(c * 100) / 100);
  });

  // The snapshot day itself: the last 5-minute bar that ended by 10:00 AM IST.
  if (intra) {
    const its: number[] = intra.timestamp || [];
    const icl: (number | null)[] = intra.indicators?.quote?.[0]?.close || [];
    let price: number | null = null;
    its.forEach((t, i) => {
      const c = icl[i];
      if (c != null && isFinite(c) && istDate(t * 1000) === cut.date && t * 1000 + 300e3 <= cut.at) price = c;
    });
    if (price != null) {
      dates.push(cut.date);
      closes.push(Math.round(price * 100) / 100);
    }
  }
  return closes.length ? { dates, closes } : null;
}

// ---- benchmarks ---------------------------------------------------------

const BENCHMARKS = [
  { id: "nifty50", name: "Nifty 50", ticker: "%5ENSEI" },
  { id: "smallcap250", name: "Nifty Smallcap 250", ticker: "NIFTYSMLCAP250.NS" },
];

// Index return from the first trading day on or after `from` to its latest point.
function returnSince(b: Series | null, from: string | null) {
  if (!b || !from) return null;
  const i = b.dates.findIndex((d) => d >= from);
  if (i < 0) return null;
  return b.closes[b.closes.length - 1] / b.closes[i] - 1;
}

// ---- fundamentals -------------------------------------------------------
// Yahoo's quoteSummary needs a session cookie and a "crumb" token.

async function yahooSession(): Promise<{ cookie: string; crumb: string } | null> {
  try {
    const r = await fetch("https://fc.yahoo.com", { headers: UA, redirect: "manual" });
    const raw: string[] = (r.headers as any).getSetCookie?.() || [r.headers.get("set-cookie") || ""];
    const cookie = raw.filter(Boolean).map((c) => c.split(";")[0]).join("; ");
    if (!cookie) return null;
    const c = await fetch("https://query1.finance.yahoo.com/v1/test/getcrumb", { headers: { ...UA, cookie } });
    const crumb = (await c.text()).trim();
    return c.ok && crumb && !crumb.includes("<") ? { cookie, crumb } : null;
  } catch {
    return null;
  }
}

interface Fundamentals {
  marketCap: number | null; // ₹
  pe: number | null; // trailing 12 months; null when loss-making
  pb: number | null;
  revenueGrowth: number | null; // latest quarter vs a year earlier
  earningsGrowth: number | null; // latest quarter vs a year earlier
  margin: number | null; // net profit margin, trailing 12 months
  roe: number | null;
  debtToEquity: number | null; // as a fraction (0.25 = debt is 25% of equity)
}

async function fetchFundamentals(ticker: string, s: { cookie: string; crumb: string } | null): Promise<Fundamentals | null> {
  if (!s) return null;
  try {
    const r = await fetch(
      `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${ticker}?modules=summaryDetail,financialData,defaultKeyStatistics&crumb=${encodeURIComponent(s.crumb)}`,
      { headers: { ...UA, cookie: s.cookie } },
    );
    if (!r.ok) return null;
    const res = (await r.json())?.quoteSummary?.result?.[0];
    if (!res) return null;
    const v = (o: any, k: string): number | null => {
      const x = o?.[k];
      const n = x && typeof x === "object" ? x.raw : x;
      return typeof n === "number" && isFinite(n) ? n : null;
    };
    const sd = res.summaryDetail, fd = res.financialData, ks = res.defaultKeyStatistics;
    const de = v(fd, "debtToEquity");
    return {
      marketCap: v(sd, "marketCap"),
      pe: v(sd, "trailingPE"),
      pb: v(ks, "priceToBook"),
      revenueGrowth: v(fd, "revenueGrowth"),
      earningsGrowth: v(fd, "earningsGrowth"),
      margin: v(fd, "profitMargins"),
      roe: v(fd, "returnOnEquity"),
      debtToEquity: de == null ? null : de / 100,
    };
  } catch {
    return null;
  }
}

// A plain-language check of whether the share price has run ahead of the business.
function valuationCheck(chg1y: number | null, f: Fundamentals | null) {
  if (!f) return null;
  const lossMaking = (f.margin != null && f.margin < 0) || (f.pe == null && f.roe != null && f.roe < 0);
  if (lossMaking) return chg1y != null && chg1y > 0.3 ? "Loss-making, price up sharply" : "Loss-making";
  // Price up over 50% in a year while profits grew less than half as fast.
  if (chg1y != null && chg1y > 0.5 && f.earningsGrowth != null && f.earningsGrowth < chg1y / 2)
    return "Price ahead of profits";
  if (f.pe != null && f.pe >= 60) return "Expensive (P/E 60+)";
  if (f.pe != null && f.pe <= 20 && (f.earningsGrowth ?? 0) > 0) return "Reasonable";
  return null;
}

// Red flags: news-based ones from the company list, plus ones worked out from the figures.
type Flag = { level: "high" | "watch"; kind: "news" | "financial"; text: string };

function redFlags(e: StockEntry, f: Fundamentals | null): Flag[] {
  const out: Flag[] = (e.news || []).map((n) => ({ ...n, kind: "news" as const }));
  if (!f) return out;
  const p = (v: number) => Math.round(Math.abs(v) * 100);
  if (f.margin != null && f.margin < 0)
    out.push({ level: f.margin < -0.2 ? "high" : "watch", kind: "financial", text: `Losing money: net margin −${p(f.margin)}% over the last 12 months.` });
  if (f.debtToEquity != null && f.debtToEquity > 1)
    out.push({ level: f.debtToEquity > 2 ? "high" : "watch", kind: "financial",
      text: `Debt is ${f.debtToEquity.toFixed(2)}× shareholders' equity${e.debtNote ? ` (${e.debtNote})` : ""}.` });
  if (f.earningsGrowth != null && f.earningsGrowth < -0.3)
    out.push({ level: "watch", kind: "financial", text: `Profit down ${p(f.earningsGrowth)}% in the latest quarter vs a year earlier.` });
  return out;
}

// ---- assemble ---------------------------------------------------------------

function metrics(e: StockEntry, s: Series | null, nifty: Series | null, f: Fundamentals | null) {
  const flags = redFlags(e, f);
  if (!s || !s.closes.length) return { ...e, ok: false as const, fundamentals: f, flags };
  const c = s.closes, n = c.length, last = c[n - 1];
  const back = (k: number) => (n > k ? c[n - 1 - k] : null);
  const dateBack = (k: number) => (n > k ? s.dates[n - 1 - k] : null);
  const pct = (a: number | null) => (a ? last / a - 1 : null);
  const tail = c.slice(-50), ma50 = tail.reduce((t, x) => t + x, 0) / tail.length;
  const hi = Math.max(...c), lo = Math.min(...c);
  const offHigh = last / hi - 1, aboveLow = last / lo - 1, vsMa50 = last / ma50 - 1;
  const position = aboveLow <= 0.05 ? "Near 52-week low"
    : -offHigh <= 0.03 ? "Near 52-week high"
    : vsMa50 < 0 ? "Below 50-day avg" : "Above 50-day avg";
  const chg1y = pct(c[0]);
  // Nifty 50 over exactly the same days as each stock figure.
  const nifty1m = returnSince(nifty, dateBack(21)), nifty3m = returnSince(nifty, dateBack(63)), nifty1y = returnSince(nifty, s.dates[0]);
  return {
    ...e, ok: true as const,
    asOf: s.dates[n - 1], last,
    chg1d: pct(back(1)), chg1m: pct(back(21)), chg3m: pct(back(63)), chg1y,
    nifty: { chg1m: nifty1m, chg3m: nifty3m, chg1y: nifty1y },
    ma50: Math.round(ma50 * 100) / 100, vsMa50, high: hi, low: lo, offHigh, aboveLow, position,
    // Under ~a year of trading: the "1 year" figures run from the first trading day.
    sinceListing: n < 240 ? s.dates[0] : null,
    fundamentals: f,
    check: valuationCheck(chg1y, f),
    flags,
    series: s,
  };
}

let cache: { cutoff: number; at: number; complete: boolean; body: unknown } | null = null;

async function buildData() {
  const cut = snapshotCutoff();
  // Reuse the snapshot until the next 10:00 AM; if some data was missing, retry after 15 minutes.
  if (cache && cache.cutoff === cut.at && (cache.complete || Date.now() - cache.at < CACHE_MS)) return cache.body;

  const [session, ...benchSeries] = await Promise.all([
    yahooSession(),
    ...BENCHMARKS.map((b) => fetchSeries(b.ticker, cut)),
  ]);
  const nifty = benchSeries[0];

  const out: ReturnType<typeof metrics>[] = [];
  for (let i = 0; i < UNIVERSE.length; i += 12) {
    const chunk = UNIVERSE.slice(i, i + 12);
    const rows = await Promise.all(
      chunk.map(async (e) => {
        if (e.exchange === "Unlisted") return metrics(e, null, nifty, null);
        const t = tickerFor(e);
        const [s, f] = await Promise.all([fetchSeries(t, cut), fetchFundamentals(t, session)]);
        return metrics(e, s, nifty, f);
      }),
    );
    out.push(...rows);
  }

  const benchmarks = BENCHMARKS.map((b, k) => {
    const s = benchSeries[k];
    if (!s) return { id: b.id, name: b.name, ok: false };
    const n = s.closes.length, at = (j: number) => (n > j ? s.dates[n - 1 - j] : null);
    return {
      id: b.id, name: b.name, ok: true, last: s.closes[n - 1],
      chg1m: returnSince(s, at(21)), chg3m: returnSince(s, at(63)), chg1y: returnSince(s, s.dates[0]),
      series: s,
    };
  });

  const body = {
    fetchedAt: new Date().toISOString(),
    snapshotAt: new Date(cut.at).toISOString(),
    nextSnapshotAt: new Date(cut.next).toISOString(),
    evLayers: EV_LAYERS,
    benchmarks,
    companies: out,
  };
  const listed = UNIVERSE.filter((e) => e.exchange !== "Unlisted").length;
  const okCount = out.filter((x) => x.ok).length;
  const complete = okCount === listed && !!nifty && !!session;
  if (okCount) cache = { cutoff: cut.at, at: Date.now(), complete, body };
  return body;
}

// ---- handler ------------------------------------------------------------

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  const key = secret();
  if (!key) return res.status(503).json({ error: "The dashboard password has not been set up yet." });

  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    if (body.action === "logout") {
      res.setHeader("Set-Cookie", `${COOKIE}=; Path=/api/stock-check; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
      return res.status(200).json({ ok: true });
    }
    if (body.action === "login") {
      const pw = typeof body.password === "string" ? body.password : "";
      // Compare digests so the comparison takes the same time whatever the length.
      const h = (v: string) => createHmac("sha256", "pw").update(v).digest("hex");
      if (!safeEqual(h(pw), h(key))) {
        await new Promise((r) => setTimeout(r, 800)); // slow down guessing
        return res.status(401).json({ error: "That password is not right." });
      }
      setSession(res, key);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "Unknown action." });
  }

  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed." });
  if (!isAuthed(req, key)) return res.status(401).json({ error: "Password required." });
  try {
    return res.status(200).json(await buildData());
  } catch (err) {
    console.error("stock-check", err);
    return res.status(502).json({ error: "Prices could not be loaded." });
  }
}
