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

async function yahoo(ticker: string, query: string) {
  for (const host of ["query1", "query2"]) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${ticker}?${query}`, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; stock-watch/1.0)" },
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

async function fetchSeries(e: StockEntry, cut: ReturnType<typeof snapshotCutoff>): Promise<Series | null> {
  if (e.exchange === "Unlisted") return null;
  const suffix = e.exchange === "BSE" || e.exchange === "BSE SME" ? "BO" : "NS";
  const ticker = encodeURIComponent(`${e.symbol}.${suffix}`);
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

function metrics(e: StockEntry, s: Series | null) {
  if (!s || !s.closes.length) return { ...e, ok: false as const };
  const c = s.closes, n = c.length, last = c[n - 1];
  const back = (k: number) => (n > k ? c[n - 1 - k] : null);
  const pct = (a: number | null) => (a ? last / a - 1 : null);
  const tail = c.slice(-50), ma50 = tail.reduce((t, x) => t + x, 0) / tail.length;
  const hi = Math.max(...c), lo = Math.min(...c);
  const offHigh = last / hi - 1, aboveLow = last / lo - 1, vsMa50 = last / ma50 - 1;
  const position = aboveLow <= 0.05 ? "Near 52-week low"
    : -offHigh <= 0.03 ? "Near 52-week high"
    : vsMa50 < 0 ? "Below 50-day avg" : "Above 50-day avg";
  return {
    ...e, ok: true as const,
    asOf: s.dates[n - 1], last,
    chg1d: pct(back(1)), chg1m: pct(back(21)), chg3m: pct(back(63)), chg1y: pct(c[0]),
    ma50: Math.round(ma50 * 100) / 100, vsMa50, high: hi, low: lo, offHigh, aboveLow, position,
    // Under ~a year of trading: the "1 year" figures run from the first trading day.
    sinceListing: n < 240 ? s.dates[0] : null,
    series: s,
  };
}

let cache: { cutoff: number; at: number; complete: boolean; body: unknown } | null = null;

async function buildData() {
  const cut = snapshotCutoff();
  // Reuse the snapshot until the next 10:00 AM; if some prices were missing, retry after 15 minutes.
  if (cache && cache.cutoff === cut.at && (cache.complete || Date.now() - cache.at < CACHE_MS)) return cache.body;
  const out: ReturnType<typeof metrics>[] = [];
  for (let i = 0; i < UNIVERSE.length; i += 10) {
    const chunk = UNIVERSE.slice(i, i + 10);
    const series = await Promise.all(chunk.map((e) => fetchSeries(e, cut)));
    chunk.forEach((e, k) => out.push(metrics(e, series[k])));
  }
  const body = {
    fetchedAt: new Date().toISOString(),
    snapshotAt: new Date(cut.at).toISOString(),
    nextSnapshotAt: new Date(cut.next).toISOString(),
    evLayers: EV_LAYERS,
    companies: out,
  };
  const listed = UNIVERSE.filter((e) => e.exchange !== "Unlisted").length;
  const okCount = out.filter((x) => x.ok).length;
  if (okCount) cache = { cutoff: cut.at, at: Date.now(), complete: okCount === listed, body };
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
