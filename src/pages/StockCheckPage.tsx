import { Fragment, useEffect, useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useTitle } from "@/lib/site";

// srinikitha.com/stock-check — Make in India stock watch, behind a password.
// All data (company list and prices) comes from /api/stock-check, which only
// answers once the visitor has entered the password.

type Impact = "Tailwind" | "Mixed" | "Headwind";

interface Company {
  symbol: string;
  exchange?: string;
  company: string;
  sector: string;
  impact: Impact;
  lever: string;
  why: string;
  tesla?: { link: string; exposure: string };
  evLayer?: string;
  ap?: string;
  ok: boolean;
  asOf?: string;
  last?: number;
  chg1d?: number | null;
  chg1m?: number | null;
  chg3m?: number | null;
  chg1y?: number | null;
  vsMa50?: number;
  offHigh?: number;
  high?: number;
  low?: number;
  position?: string;
  sinceListing?: string | null;
  series?: Series;
  nifty?: { chg1m: number | null; chg3m: number | null; chg1y: number | null };
  fundamentals?: Fundamentals | null;
  check?: string | null;
  flags?: Flag[];
}

interface Flag { level: "high" | "watch"; kind: "news" | "financial"; text: string }

interface Series { dates: string[]; closes: number[] }

interface Fundamentals {
  marketCap: number | null;
  pe: number | null;
  pb: number | null;
  revenueGrowth: number | null;
  earningsGrowth: number | null;
  margin: number | null;
  roe: number | null;
  debtToEquity: number | null;
}

interface Benchmark {
  id: string;
  name: string;
  ok: boolean;
  chg1m?: number | null;
  chg3m?: number | null;
  chg1y?: number | null;
  series?: Series;
}

interface Payload {
  fetchedAt: string;
  snapshotAt?: string;
  nextSnapshotAt?: string;
  evLayers?: string[];
  benchmarks?: Benchmark[];
  companies: Company[];
}

const API = "/api/stock-check";

// ---- formatting ---------------------------------------------------------

const num = (v?: number | null) =>
  v == null ? "—" : v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const inr = (v?: number | null) => (v == null ? "—" : "₹" + num(v));
const pct = (v?: number | null) =>
  v == null ? "—" : (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v * 100).toFixed(1) + "%";
const fmtDate = (d?: string) =>
  d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "—";
const fmtStamp = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST"
    : "—";
const pts = (v?: number | null) =>
  v == null ? "—" : (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v * 100).toFixed(1) + " pts";
const times = (v?: number | null) => (v == null ? "—" : v.toLocaleString("en-IN", { maximumFractionDigits: 1 }) + "×");
const crore = (v?: number | null) =>
  v == null ? "—" : "₹" + Math.round(v / 1e7).toLocaleString("en-IN") + " cr";
const ratio = (v?: number | null) => (v == null ? "—" : v.toFixed(2));
// Stock return minus the Nifty 50's return over the same days.
const vsNifty = (c: Company) => (c.chg1y == null || c.nifty?.chg1y == null ? null : c.chg1y - c.nifty.chg1y);

const CHECK_CLASS: Record<string, string> = {
  Reasonable: "border-green-700/60 text-green-800 dark:border-green-400/60 dark:text-green-300",
  "Expensive (P/E 60+)": "border-amber-600/60 text-amber-800 dark:border-amber-400/60 dark:text-amber-300",
  "Loss-making": "border-amber-600/60 text-amber-800 dark:border-amber-400/60 dark:text-amber-300",
  "Price ahead of profits": "border-red-600/60 text-red-700 dark:border-red-400/60 dark:text-red-300",
  "Loss-making, price up sharply": "border-red-600/60 text-red-700 dark:border-red-400/60 dark:text-red-300",
};
function CheckTag({ v }: { v?: string | null }) {
  if (!v) return <span className="opacity-40">—</span>;
  return <span className={`inline-block px-2 py-0.5 text-xs border whitespace-nowrap ${CHECK_CLASS[v] || "border-black/20 dark:border-white/20"}`}>{v}</span>;
}

function FlagBadge({ flags }: { flags?: Flag[] }) {
  if (!flags?.length) return null;
  const high = flags.some((f) => f.level === "high");
  return (
    <span
      className={`ml-1 whitespace-nowrap ${high ? "text-red-600 dark:text-red-400" : "text-amber-700 dark:text-amber-300"}`}
      title={flags.map((f) => f.text).join("\n")}
    >
      · ⚑ {flags.length} red flag{flags.length > 1 ? "s" : ""}
    </span>
  );
}

const signClass = (v?: number | null) =>
  v == null || v === 0 ? "" : v > 0 ? "text-green-700 dark:text-green-400" : "text-red-600 dark:text-red-400";

const IMPACT_CLASS: Record<Impact, string> = {
  Tailwind: "border-green-700/60 text-green-800 dark:border-green-400/60 dark:text-green-300",
  Mixed: "border-amber-600/60 text-amber-800 dark:border-amber-400/60 dark:text-amber-300",
  Headwind: "border-red-600/60 text-red-700 dark:border-red-400/60 dark:text-red-300",
};

function median(xs: number[]) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// ---- password gate ------------------------------------------------------

function PasswordGate({ onUnlock, setupMissing }: { onUnlock: () => void; setupMissing: boolean }) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ action: "login", password: pw }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) onUnlock();
      else setErr(j.error || "Something went wrong. Please try again.");
    } catch {
      setErr("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-6 py-24">
      <h1 className="text-3xl font-bold mb-2">Make in India Stock Watch</h1>
      <p className="text-sm opacity-60 mb-8">This dashboard is private. Enter the password to view it.</p>
      {setupMissing ? (
        <p className="text-sm text-red-600 dark:text-red-400">The password has not been set up on the server yet.</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <label htmlFor="sc-pw" className="block text-xs opacity-60">Password</label>
          <input
            id="sc-pw"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            className="w-full px-3 py-2 bg-transparent border border-black/30 dark:border-white/30 focus:outline-none focus:border-black dark:focus:border-white"
          />
          {err && <p className="text-sm text-red-600 dark:text-red-400">{err}</p>}
          <button
            type="submit"
            disabled={busy || !pw}
            className="px-4 py-2 text-sm border border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black disabled:opacity-40 transition-colors"
          >
            {busy ? "Checking…" : "View dashboard"}
          </button>
        </form>
      )}
    </div>
  );
}

// ---- price chart --------------------------------------------------------

function PriceChart({ c, nifty }: { c: Company; nifty?: Series }) {
  const data = useMemo(() => {
    const s = c.series;
    if (!s) return [];
    // Nifty 50 rebased so it starts at the stock's first price: both lines share one axis.
    const nMap = new Map<string, number>();
    nifty?.dates.forEach((d, i) => nMap.set(d, nifty.closes[i]));
    let base: number | null = null, lastN: number | null = null;
    return s.closes.map((close, i) => {
      const w = i >= 49 ? s.closes.slice(i - 49, i + 1) : null;
      const n = nMap.get(s.dates[i]) ?? lastN;
      lastN = n;
      if (base == null && n != null) base = n / close;
      return {
        date: s.dates[i],
        close,
        ma: w ? Math.round((w.reduce((t, x) => t + x, 0) / 50) * 100) / 100 : null,
        nifty: n != null && base ? Math.round((n / base) * 100) / 100 : null,
      };
    });
  }, [c, nifty]);
  if (!data.length)
    return <p className="text-sm opacity-60">{c.exchange === "Unlisted" ? "Not listed on an exchange yet, so there is no price history." : "No price history."}</p>;
  return (
    <div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.1} />
            <XAxis
              dataKey="date"
              tickFormatter={(d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })}
              minTickGap={40}
              tick={{ fontSize: 11, fill: "currentColor", opacity: 0.6 }}
              stroke="currentColor"
              strokeOpacity={0.2}
              tickLine={false}
            />
            <YAxis
              domain={["auto", "auto"]}
              width={64}
              tickFormatter={(v) => v.toLocaleString("en-IN")}
              tick={{ fontSize: 11, fill: "currentColor", opacity: 0.6 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 0, background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", color: "hsl(var(--popover-foreground))" }}
              labelFormatter={(d) => fmtDate(d as string)}
              formatter={(v: number, name) => [inr(v), name === "close" ? "Close" : name === "ma" ? "50-day avg" : "Nifty 50 (rebased)"]}
            />
            <Line type="monotone" dataKey="nifty" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.5} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="ma" stroke="currentColor" strokeOpacity={0.4} strokeDasharray="4 3" strokeWidth={1.5} dot={false} isAnimationActive={false} connectNulls={false} />
            <Line type="monotone" dataKey="close" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex gap-4 text-xs opacity-70 mt-2">
        <span className="flex items-center gap-1"><span className="inline-block w-4 border-t-2" style={{ borderColor: "hsl(var(--primary))" }} />Close</span>
        <span className="flex items-center gap-1"><span className="inline-block w-4 border-t-2 border-dashed border-current opacity-50" />50-day average</span>
        {nifty && <span className="flex items-center gap-1"><span className="inline-block w-4 border-t-2 border-current opacity-35" />Nifty 50, rebased to the same start</span>}
      </div>
    </div>
  );
}

function Detail({ c, nifty }: { c: Company; nifty?: Series }) {
  const f = c.fundamentals;
  const rel = vsNifty(c);
  return (
    <div className="grid md:grid-cols-3 gap-6 py-4">
      <div className="space-y-3 text-sm">
        {c.flags && c.flags.length > 0 && (
          <div className="border border-red-600/40 dark:border-red-400/40 p-3 space-y-1">
            <div className="text-xs font-medium text-red-700 dark:text-red-300">⚑ Red flags</div>
            <ul className="space-y-1 text-xs">
              {c.flags.map((f, i) => (
                <li key={i} className="flex gap-2">
                  <span className={`shrink-0 px-1 border text-[10px] uppercase tracking-wide ${f.level === "high" ? "border-red-600/60 text-red-700 dark:border-red-400/60 dark:text-red-300" : "border-amber-600/60 text-amber-800 dark:border-amber-400/60 dark:text-amber-300"}`}>
                    {f.level === "high" ? "Serious" : "Watch"}
                  </span>
                  <span><span className="opacity-60">{f.kind === "news" ? "News: " : "Figures: "}</span>{f.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p>{c.why}</p>
        <p><span className="opacity-60">Policy lever: </span>{c.lever}</p>
        {c.sinceListing && <p className="opacity-70">Trading since {fmtDate(c.sinceListing)}, so the 1-year return and the high and low cover only that period.</p>}
        {c.ap && <p><span className="opacity-60">Andhra Pradesh: </span>{c.ap}</p>}
        {c.evLayer && <p><span className="opacity-60">EV supply chain: </span>{c.evLayer}</p>}
        {c.tesla && <p><span className="opacity-60">Tesla link: </span>{c.tesla.link} ({c.tesla.exposure} exposure)</p>}
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div><div className="text-xs opacity-60">Last close</div><div className="font-medium tabular-nums">{inr(c.last)}</div></div>
          <div><div className="text-xs opacity-60">{c.sinceListing ? "High since listing" : "52-week high"}</div><div className="font-medium tabular-nums">{inr(c.high)}</div></div>
          <div><div className="text-xs opacity-60">{c.sinceListing ? "Low since listing" : "52-week low"}</div><div className="font-medium tabular-nums">{inr(c.low)}</div></div>
        </div>
        {rel != null && (
          <p className="text-xs">
            Over {c.sinceListing ? "its time listed" : "the past year"} it returned <span className={signClass(c.chg1y)}>{pct(c.chg1y)}</span> against{" "}
            <span className={signClass(c.nifty?.chg1y)}>{pct(c.nifty?.chg1y)}</span> for the Nifty 50:{" "}
            <b className={signClass(rel)}>{rel >= 0 ? "beat it" : "lagged it"} by {pts(Math.abs(rel)).replace(/^[+−]/, "")}</b>.
          </p>
        )}
        {f && (
          <div className="pt-2 space-y-2">
            <div className="flex items-center gap-2 text-xs"><span className="opacity-60">Price check:</span><CheckTag v={c.check} /></div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div><div className="opacity-60">Market cap</div><div className="font-medium tabular-nums">{crore(f.marketCap)}</div></div>
              <div><div className="opacity-60">P/E</div><div className="font-medium tabular-nums">{f.pe == null ? (f.margin != null && f.margin < 0 ? "Loss" : "—") : times(f.pe)}</div></div>
              <div><div className="opacity-60">Price / book</div><div className="font-medium tabular-nums">{times(f.pb)}</div></div>
              <div><div className="opacity-60">Sales growth</div><div className={`font-medium tabular-nums ${signClass(f.revenueGrowth)}`}>{pct(f.revenueGrowth)}</div></div>
              <div><div className="opacity-60">Profit growth</div><div className={`font-medium tabular-nums ${signClass(f.earningsGrowth)}`}>{pct(f.earningsGrowth)}</div></div>
              <div><div className="opacity-60">Return on equity</div><div className={`font-medium tabular-nums ${signClass(f.roe)}`}>{pct(f.roe)}</div></div>
            </div>
          </div>
        )}
      </div>
      <div className="md:col-span-2"><PriceChart c={c} nifty={nifty} /></div>
    </div>
  );
}

// ---- sector chart -------------------------------------------------------

type Period = "chg1m" | "chg3m" | "chg1y";
const PERIOD_LABEL: Record<Period, string> = { chg1m: "1 month", chg3m: "3 months", chg1y: "1 year" };

function SectorBars({ rows, period, onPick, active, bench }: {
  rows: { sector: string; value: number | null; n: number }[];
  period: Period;
  onPick: (s: string) => void;
  active: string;
  bench: number | null;
}) {
  const max = Math.max(0.01, Math.abs(bench ?? 0), ...rows.map((r) => Math.abs(r.value ?? 0)));
  const benchLeft = bench == null ? null : 50 + (bench / max) * 50;
  return (
    <div className="space-y-1" role="list" aria-label={`Median ${PERIOD_LABEL[period]} return by sector`}>
      {rows.map((r) => {
        const w = r.value == null ? 0 : (Math.abs(r.value) / max) * 50;
        const pos = (r.value ?? 0) >= 0;
        return (
          <button
            key={r.sector}
            role="listitem"
            onClick={() => onPick(active === r.sector ? "All" : r.sector)}
            title={`${r.sector}: median ${pct(r.value)} over ${PERIOD_LABEL[period]}, ${r.n} stocks${bench != null ? ` (Nifty 50 ${pct(bench)})` : ""}`}
            className={`w-full grid grid-cols-[minmax(0,11rem)_1fr_4rem] sm:grid-cols-[13rem_1fr_4.5rem] items-center gap-2 text-left text-xs sm:text-sm py-1 px-1 hover:bg-black/5 dark:hover:bg-white/5 ${active === r.sector ? "bg-black/5 dark:bg-white/10" : ""}`}
          >
            <span className="truncate">{r.sector} <span className="opacity-50">({r.n})</span></span>
            <span className="relative h-4">
              <span className="absolute left-1/2 top-0 bottom-0 border-l border-black/30 dark:border-white/30" />
              <span
                className={`absolute top-0.5 bottom-0.5 ${pos ? "bg-green-700/70 dark:bg-green-400/70 rounded-r" : "bg-red-600/70 dark:bg-red-400/70 rounded-l"}`}
                style={pos ? { left: "50%", width: `${w}%` } : { right: "50%", width: `${w}%` }}
              />
              {benchLeft != null && (
                <span className="absolute -top-1 -bottom-1 border-l-2 border-dashed border-black/70 dark:border-white/70" style={{ left: `${benchLeft}%` }} />
              )}
            </span>
            <span className={`text-right tabular-nums ${signClass(r.value)}`}>{pct(r.value)}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---- table --------------------------------------------------------------

type View = "price" | "business";

interface Col {
  key: string;
  label: string;
  left?: boolean;
  title?: string;
  get: (c: Company) => number | string | null | undefined;
  cell: (c: Company) => React.ReactNode;
  cls?: (c: Company) => string;
}

const BASE_COLS: Col[] = [
  { key: "company", label: "Company", left: true, get: (c) => c.company, cell: () => null },
  { key: "sector", label: "Sector", left: true, get: (c) => c.sector, cell: (c) => c.sector },
  { key: "impact", label: "Make in India effect", left: true, get: (c) => c.impact, cell: () => null },
];

const yearCell = (c: Company) => (
  <span title={c.sinceListing ? `Since listing on ${fmtDate(c.sinceListing)}` : undefined}>
    {pct(c.chg1y)}{c.sinceListing ? "†" : ""}
  </span>
);

const PRICE_COLS: Col[] = [
  { key: "last", label: "Last (₹)", get: (c) => c.last, cell: (c) => num(c.last) },
  { key: "chg1d", label: "1 day", get: (c) => c.chg1d, cell: (c) => pct(c.chg1d), cls: (c) => signClass(c.chg1d) },
  { key: "chg1m", label: "1 month", get: (c) => c.chg1m, cell: (c) => pct(c.chg1m), cls: (c) => signClass(c.chg1m) },
  { key: "chg1y", label: "1 year", get: (c) => c.chg1y, cell: yearCell, cls: (c) => signClass(c.chg1y) },
  { key: "vsNifty", label: "1 yr vs Nifty 50", title: "1-year return minus the Nifty 50's return over the same days, in percentage points",
    get: vsNifty, cell: (c) => pts(vsNifty(c)), cls: (c) => signClass(vsNifty(c)) },
  { key: "vsMa50", label: "vs 50-day avg", get: (c) => c.vsMa50, cell: (c) => pct(c.vsMa50), cls: (c) => signClass(c.vsMa50) },
  { key: "offHigh", label: "From 52-wk high", get: (c) => c.offHigh, cell: (c) => pct(c.offHigh) },
];

const fv = (k: keyof Fundamentals) => (c: Company) => c.fundamentals?.[k] ?? null;
const BUSINESS_COLS: Col[] = [
  { key: "mcap", label: "Market cap", get: fv("marketCap"), cell: (c) => crore(c.fundamentals?.marketCap) },
  { key: "pe", label: "P/E", title: "Share price divided by earnings per share over the last 12 months",
    get: fv("pe"), cell: (c) => (c.fundamentals?.pe == null && (c.fundamentals?.margin ?? 0) < 0 ? "Loss" : times(c.fundamentals?.pe)) },
  { key: "pb", label: "P/B", title: "Share price divided by book value per share", get: fv("pb"), cell: (c) => times(c.fundamentals?.pb) },
  { key: "revg", label: "Sales growth", title: "Latest quarter's revenue vs the same quarter a year earlier",
    get: fv("revenueGrowth"), cell: (c) => pct(c.fundamentals?.revenueGrowth), cls: (c) => signClass(c.fundamentals?.revenueGrowth) },
  { key: "epsg", label: "Profit growth", title: "Latest quarter's earnings vs the same quarter a year earlier",
    get: fv("earningsGrowth"), cell: (c) => pct(c.fundamentals?.earningsGrowth), cls: (c) => signClass(c.fundamentals?.earningsGrowth) },
  { key: "margin", label: "Net margin", get: fv("margin"), cell: (c) => pct(c.fundamentals?.margin), cls: (c) => signClass(c.fundamentals?.margin) },
  { key: "roe", label: "ROE", title: "Return on equity: yearly profit as a share of shareholders' money",
    get: fv("roe"), cell: (c) => pct(c.fundamentals?.roe), cls: (c) => signClass(c.fundamentals?.roe) },
  { key: "de", label: "Debt / equity", title: "Total debt divided by shareholders' equity", get: fv("debtToEquity"), cell: (c) => ratio(c.fundamentals?.debtToEquity) },
  { key: "chg1y", label: "1 year", get: (c) => c.chg1y, cell: yearCell, cls: (c) => signClass(c.chg1y) },
  { key: "check", label: "Price check", left: true, get: (c) => c.check, cell: (c) => <CheckTag v={c.check} /> },
];

const ALL_COLS = [...BASE_COLS, ...PRICE_COLS, ...BUSINESS_COLS];

function Dashboard({ data, onLogout }: { data: Payload; onLogout: () => void }) {
  const all = data.companies;
  const ok = all.filter((c) => c.ok);
  const sectors = useMemo(() => [...new Set(all.map((c) => c.sector))].sort(), [all]);

  const [sector, setSector] = useState("All");
  const [impact, setImpact] = useState<"All" | Impact>("All");
  const [teslaOnly, setTeslaOnly] = useState(false);
  const [evOnly, setEvOnly] = useState(false);
  const [apOnly, setApOnly] = useState(false);
  const [flagFilter, setFlagFilter] = useState<"all" | "flagged" | "clean">("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 }>({ key: "chg1y", dir: -1 });
  const [view, setView] = useState<View>("price");
  const COLUMNS = [...BASE_COLS, ...(view === "price" ? PRICE_COLS : BUSINESS_COLS)];
  const niftyB = data.benchmarks?.find((b) => b.id === "nifty50" && b.ok);
  const beat = ok.filter((c) => { const r = vsNifty(c); return r != null && r > 0; }).length;
  const compared = ok.filter((c) => vsNifty(c) != null).length;
  const [open, setOpen] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>("chg3m");

  const above = ok.filter((c) => (c.vsMa50 ?? 0) >= 0).length;

  const sectorRows = useMemo(
    () =>
      sectors
        .map((s) => {
          const vals = ok.filter((c) => c.sector === s && c[period] != null).map((c) => c[period] as number);
          return { sector: s, value: median(vals), n: vals.length };
        })
        .filter((r) => r.n > 0)
        .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
    [ok, sectors, period],
  );
  const best = sectorRows[0], worst = sectorRows.at(-1);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = all.filter(
      (c) =>
        (sector === "All" || c.sector === sector) &&
        (impact === "All" || c.impact === impact) &&
        (!teslaOnly || c.tesla) &&
        (!evOnly || c.evLayer) &&
        (!apOnly || c.ap) &&
        (flagFilter === "all" || (flagFilter === "flagged" ? !!c.flags?.length : !c.flags?.length)) &&
        (!needle || c.company.toLowerCase().includes(needle) || c.symbol.toLowerCase().includes(needle)),
    );
    const get = (ALL_COLS.find((col) => col.key === sort.key) || PRICE_COLS[3]).get;
    return list.sort((a, b) => {
      const x = get(a) as any, y = get(b) as any;
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      return (typeof x === "string" ? x.localeCompare(y) : x - y) * sort.dir;
    });
  }, [all, sector, impact, teslaOnly, evOnly, apOnly, flagFilter, q, sort]);
  const flaggedCount = all.filter((c) => c.flags?.length).length;
  const seriousCount = all.filter((c) => c.flags?.some((f) => f.level === "high")).length;

  const evGroups = useMemo(
    () =>
      (data.evLayers || [])
        .map((layer) => {
          const cos = all.filter((c) => c.evLayer === layer).sort((a, b) => (b.chg1y ?? -9) - (a.chg1y ?? -9));
          return { layer, cos, med: median(cos.filter((c) => c.chg1y != null).map((c) => c.chg1y as number)) };
        })
        .filter((g) => g.cos.length),
    [all, data.evLayers],
  );

  // Jump from the EV section to a company's row in the table, with its chart open.
  function showCompany(sym: string) {
    setSector("All");
    setImpact("All");
    setTeslaOnly(false);
    setApOnly(false);
    setFlagFilter("all");
    setQ("");
    setOpen(sym);
    requestAnimationFrame(() => document.getElementById(`row-${sym}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  const chip = (on: boolean) =>
    `px-3 py-1 text-xs border transition-colors ${on ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black" : "border-black/20 dark:border-white/20 hover:border-black/50 dark:hover:border-white/50"}`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-10">
      <header>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold">Make in India Stock Watch</h1>
          <button onClick={onLogout} className="text-xs opacity-60 hover:opacity-100 underline underline-offset-2 shrink-0 mt-2">Sign out</button>
        </div>
        <p className="text-sm opacity-60 mt-2 max-w-3xl">
          {all.length} Indian companies across {sectors.length} sectors whose business is shaped by Make in India policies: production-linked
          incentives, local content rules, import duties and defence indigenisation. Prices (NSE, or BSE where marked) are a daily snapshot taken at <b>{fmtStamp(data.snapshotAt)}</b>; the next one is at {fmtStamp(data.nextSnapshotAt)}.
        </p>
        <p className="text-lg mt-4 max-w-3xl">
          {compared > 0 && niftyB && (
            <><b>{beat}</b> of <b>{compared}</b> stocks beat the Nifty 50 over the past year (Nifty <span className={signClass(niftyB.chg1y)}>{pct(niftyB.chg1y)}</span>). </>
          )}
          <b>{above}</b> of <b>{ok.length}</b> are above their 50-day average.
          {seriousCount > 0 && <> <span className="text-red-600 dark:text-red-400">⚑ {seriousCount}</span> have serious red flags.</>}
          {best && worst && best !== worst && (
            <> Over {PERIOD_LABEL[period]}, <b>{best.sector}</b> has done best (median <span className={signClass(best.value)}>{pct(best.value)}</span>) and <b>{worst.sector}</b> worst (<span className={signClass(worst.value)}>{pct(worst.value)}</span>).</>
          )}
        </p>
        {data.benchmarks && data.benchmarks.some((b) => b.ok) && (
          <div id="benchmarks" className="flex flex-wrap gap-x-8 gap-y-2 mt-4 text-sm">
            {data.benchmarks.filter((b) => b.ok).map((b) => (
              <div key={b.id}>
                <span className="font-medium">{b.name}</span>
                <span className="text-xs opacity-60 ml-2">1 mo</span> <span className={`tabular-nums ${signClass(b.chg1m)}`}>{pct(b.chg1m)}</span>
                <span className="text-xs opacity-60 ml-2">3 mo</span> <span className={`tabular-nums ${signClass(b.chg3m)}`}>{pct(b.chg3m)}</span>
                <span className="text-xs opacity-60 ml-2">1 yr</span> <span className={`tabular-nums ${signClass(b.chg1y)}`}>{pct(b.chg1y)}</span>
              </div>
            ))}
          </div>
        )}
      </header>

      {evGroups.length > 0 && (
        <section id="ev-deep-tech" className="p-4 sm:p-6 border border-black/20 dark:border-white/20">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-medium">EV deep-tech supply chain</h2>
              <p className="text-xs opacity-60">Indian companies building the hard parts of an EV, from battery chemicals and magnets to chips and software. 1-year return; click a company for its chart.</p>
            </div>
            <button onClick={() => setEvOnly(!evOnly)} className={chip(evOnly)} aria-pressed={evOnly}>
              {evOnly ? "Showing only these in the table" : "Show only these in the table"}
            </button>
          </div>
          <div className="divide-y divide-black/10 dark:divide-white/10">
            {evGroups.map((g) => (
              <div key={g.layer} className="grid sm:grid-cols-[12rem_1fr] gap-2 py-3">
                <div className="text-sm">
                  <div className="font-medium">{g.layer}</div>
                  <div className="text-xs opacity-60">Median 1 year <span className={signClass(g.med)}>{pct(g.med)}</span></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {g.cos.map((c) => (
                    <button
                      key={c.symbol}
                      onClick={() => showCompany(c.symbol)}
                      title={c.why}
                      className="px-2 py-1 text-xs border border-black/20 dark:border-white/20 hover:border-black/60 dark:hover:border-white/60 text-left"
                    >
                      {c.company} <span className={`tabular-nums ${signClass(c.chg1y)}`}>{pct(c.chg1y)}{c.sinceListing ? "†" : ""}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="sectors" className="p-4 sm:p-6 border border-black/20 dark:border-white/20">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-medium">Median return by sector</h2>
            <p className="text-xs opacity-60">
              Click a sector to filter the table.
              {niftyB && niftyB[period] != null && <> Dashed line: Nifty 50 ({pct(niftyB[period])}). Bars right of it beat the market.</>}
            </p>
          </div>
          <div className="flex gap-1">
            {(Object.keys(PERIOD_LABEL) as Period[]).map((p) => (
              <button key={p} onClick={() => setPeriod(p)} className={chip(period === p)}>{PERIOD_LABEL[p]}</button>
            ))}
          </div>
        </div>
        <SectorBars rows={sectorRows} period={period} onPick={setSector} active={sector} bench={niftyB?.[period] ?? null} />
      </section>

      <section id="watchlist" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            aria-label="Sector"
            className="px-2 py-1 text-xs bg-transparent border border-black/20 dark:border-white/20 dark:bg-black"
          >
            <option value="All">All sectors</option>
            {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {(["All", "Tailwind", "Mixed", "Headwind"] as const).map((i) => (
            <button key={i} onClick={() => setImpact(i)} className={chip(impact === i)}>{i === "All" ? "Any effect" : i}</button>
          ))}
          <button onClick={() => setEvOnly(!evOnly)} className={chip(evOnly)} aria-pressed={evOnly}>EV deep tech</button>
          <button onClick={() => setApOnly(!apOnly)} className={chip(apOnly)} aria-pressed={apOnly}>Andhra Pradesh projects</button>
          <button onClick={() => setTeslaOnly(!teslaOnly)} className={chip(teslaOnly)} aria-pressed={teslaOnly}>Tesla suppliers</button>
          <button onClick={() => setFlagFilter(flagFilter === "flagged" ? "all" : "flagged")} className={chip(flagFilter === "flagged")} aria-pressed={flagFilter === "flagged"}>⚑ Red flags ({flaggedCount})</button>
          <button onClick={() => setFlagFilter(flagFilter === "clean" ? "all" : "clean")} className={chip(flagFilter === "clean")} aria-pressed={flagFilter === "clean"}>No red flags</button>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search company or ticker"
            aria-label="Search"
            className="px-2 py-1 text-xs bg-transparent border border-black/20 dark:border-white/20 w-full sm:w-56 sm:ml-auto"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs opacity-60">Showing {rows.length} of {all.length}. Click a row for the price chart and why it is on the list.</p>
          <div className="flex gap-1" role="tablist" aria-label="Table view">
            <button role="tab" aria-selected={view === "price"} onClick={() => setView("price")} className={chip(view === "price")}>Price vs market</button>
            <button role="tab" aria-selected={view === "business"} onClick={() => setView("business")} className={chip(view === "business")}>Business & valuation</button>
          </div>
        </div>
        {view === "business" && (
          <p className="text-xs opacity-60">From each company's latest reported results. Growth compares the latest quarter with the same quarter a year earlier. "Price check" flags where the share price may have run ahead of the business; see the notes below.</p>
        )}

        <div className="overflow-x-auto border border-black/20 dark:border-white/20">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="border-b border-black/20 dark:border-white/20">
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    aria-sort={sort.key === col.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
                    className={`px-3 py-2 text-xs font-medium opacity-70 whitespace-nowrap ${col.left ? "text-left" : "text-right"}`}
                    title={col.title}
                  >
                    <button
                      onClick={() => setSort((s) => ({ key: col.key, dir: s.key === col.key ? (s.dir === 1 ? -1 : 1) : col.left ? 1 : -1 }))}
                      className="hover:underline"
                    >
                      {col.label}{sort.key === col.key ? (sort.dir === 1 ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <Fragment key={c.symbol}>
                  <tr
                    id={`row-${c.symbol}`}
                    onClick={() => setOpen(open === c.symbol ? null : c.symbol)}
                    className={`border-b border-black/10 dark:border-white/10 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 ${open === c.symbol ? "bg-black/5 dark:bg-white/5" : ""}`}
                    aria-expanded={open === c.symbol}
                  >
                    <td className="px-3 py-2 text-left">
                      <div className="font-medium whitespace-nowrap">{c.company}</div>
                      <div className="text-xs opacity-50">
                        {c.exchange === "Unlisted" ? "Not listed" : c.symbol}
                        {c.exchange && c.exchange !== "NSE" && c.exchange !== "Unlisted" ? ` · ${c.exchange}` : ""}
                        {c.ap ? " · AP project" : ""}
                        {c.tesla ? " · Tesla supplier" : ""}
                        <FlagBadge flags={c.flags} />
                      </div>
                    </td>
                    <td className="px-3 py-2 text-left whitespace-nowrap text-xs">{c.sector}</td>
                    <td className="px-3 py-2 text-left">
                      <span className={`inline-block px-2 py-0.5 text-xs border ${IMPACT_CLASS[c.impact]}`}>{c.impact}</span>
                    </td>
                    {c.ok || (view === "business" && c.fundamentals) ? (
                      COLUMNS.slice(3).map((col) => (
                        <td key={col.key} className={`px-3 py-2 ${col.left ? "text-left" : "text-right"} ${col.cls ? col.cls(c) : ""}`}>
                          {col.cell(c)}
                        </td>
                      ))
                    ) : (
                      <td colSpan={COLUMNS.length - 3} className="px-3 py-2 text-right text-xs opacity-60">
                        {c.exchange === "Unlisted" ? "Not listed yet: IPO filed" : "Data unavailable right now"}
                      </td>
                    )}
                  </tr>
                  {open === c.symbol && (
                    <tr className="border-b border-black/10 dark:border-white/10">
                      <td colSpan={COLUMNS.length} className="px-3">
                        <Detail c={c} nifty={niftyB?.series} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {!rows.length && (
                <tr><td colSpan={COLUMNS.length} className="px-3 py-6 text-center text-sm opacity-60">No companies match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <details id="notes" className="text-xs opacity-70">
        <summary className="cursor-pointer">How to read this, and its limits</summary>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li><b>Make in India effect</b> is a judgement from public reporting on how the policy touches each business: Tailwind (it gains), Mixed (gains and costs), Headwind (it loses). It is not a company disclosure.</li>
          <li><b>EV deep tech</b> groups companies by the layer of the EV supply chain they work on. Rare-earth magnets matter because EV motors use them and India imports almost all of them from China.</li>
          <li><b>Andhra Pradesh projects</b> are listed companies with a factory or project agreed with the state (investment board approvals, MoUs at the CII Partnership Summit), from news reports. An MoU is a stated intent, not a finished plant.</li>
          <li><b>Tesla suppliers</b> are the original list, with Tesla exposure judged from press reports; no company discloses its Tesla revenue.</li>
          <li><b>1 yr vs Nifty 50</b> is the stock's return minus the Nifty 50's return over the same days, in percentage points. Smaller companies are also worth comparing with the Nifty Smallcap 250 shown at the top.</li>
          <li><b>Business figures</b> (market cap, P/E, growth, margins, ROE, debt) come from Yahoo Finance and can lag the latest results by a few weeks. Quarterly growth swings a lot, so check the company's results before relying on one quarter.</li>
          <li><b>Price check</b> is a simple rule, not a verdict. "Loss-making": the company lost money over the last year. "Price ahead of profits": the share price rose more than 50% in a year while profits grew less than half as fast. "Expensive": P/E of 60 or more. "Reasonable": P/E of 20 or less with profits growing. Blank: none of these apply or data is missing.</li>
          <li><b>Red flags</b> come from two places. News: governance, legal or business problems from press reports (checked Dec 2026, not a full audit). Figures: losing money, debt above shareholders' equity, or profit down more than 30% in the latest quarter. "Serious" marks the bigger risks (major investigations, insolvency petitions, losses over 20% of sales, debt over twice equity); "Watch" marks the rest. Promoter share pledges and auditor changes are not covered.</li>
          <li><b>Sector bars</b> show the median return of the stocks in each sector, so one outlier does not dominate.</li>
          <li><b>†</b> marks a stock listed less than a year ago: its "1 year" return runs from its first trading day. Companies marked "Not listed" have filed for an IPO and have no price yet.</li>
          <li><b>50-day average</b> is the mean of the last 50 daily closes. <b>52-week high and low</b> use daily closes, not intraday prices.</li>
          <li>Prices come from Yahoo Finance and update once a day at 10:00 AM IST. The latest point is the price at 10:00 AM on the snapshot day; earlier points are final daily closes. So "1 day" compares 10:00 AM today with yesterday's close. A thinly traded stock with no trade before 10:00 AM shows its previous close. Prices are not adjusted for dividends.</li>
          <li>This is a research aid, not investment advice.</li>
        </ul>
      </details>
    </div>
  );
}

// ---- page ---------------------------------------------------------------

export default function StockCheckPage() {
  useTitle("Make in India Stock Watch");
  const [state, setState] = useState<"loading" | "locked" | "nosetup" | "error" | "ready">("loading");
  const [data, setData] = useState<Payload | null>(null);
  const [errMsg, setErrMsg] = useState("");

  async function load() {
    setState("loading");
    try {
      const r = await fetch(API, { credentials: "same-origin" });
      if (r.status === 401) return setState("locked");
      if (r.status === 503) return setState("nosetup");
      const j = await r.json();
      if (!r.ok) {
        setErrMsg(j.error || "Prices could not be loaded.");
        return setState("error");
      }
      setData(j);
      setState("ready");
    } catch {
      setErrMsg("Could not reach the server.");
      setState("error");
    }
  }

  async function logout() {
    await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) }).catch(() => {});
    setData(null);
    setState("locked");
  }

  useEffect(() => {
    // Keep the dashboard out of search results.
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex, nofollow";
    document.head.appendChild(m);
    load();
    return () => m.remove();
  }, []);

  if (state === "locked" || state === "nosetup") return <PasswordGate onUnlock={load} setupMissing={state === "nosetup"} />;
  if (state === "error")
    return (
      <div className="max-w-md mx-auto px-6 py-24 space-y-4">
        <p className="text-sm text-red-600 dark:text-red-400">{errMsg}</p>
        <button onClick={load} className="px-4 py-2 text-sm border border-black dark:border-white">Try again</button>
      </div>
    );
  if (state === "loading" || !data)
    return <div className="max-w-6xl mx-auto px-6 py-24 text-sm opacity-60">Loading prices…</div>;
  return <Dashboard data={data} onLogout={logout} />;
}
