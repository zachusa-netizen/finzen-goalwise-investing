// Looks up published NAV history for scheme codes (ISINs). Only ISINs arrive here: no name, PAN, folio,
// units or amounts. Nothing is stored or logged.
import { navMeasures, type NavMeasures, type NavPoint } from "./nav-metrics";

const AMFI_NAV_LIST = "https://portal.amfiindia.com/spages/NAVAll.txt";
const NAV_HISTORY = "https://api.mfapi.in/mf/";
export const FUND_DATA_SOURCE = "AMFI daily NAV (amfiindia.com), history through mfapi.in";
export const SCHEME_MASTER = "AMFI's daily scheme and NAV list (amfiindia.com)";

export type FundMeasures = {
  isin: string;
  /** Name, category and plan as published by AMFI; null when the ISIN is not in AMFI's list. */
  schemeName: string | null;
  category: string | null;
  /** The plan AMFI's list records for this ISIN; null when it records none or the ISIN is not listed. */
  plan: "Regular" | "Direct" | null;
  measures: NavMeasures | null;
  /** Why measures are missing, when they are. */
  note: string | null;
};
export type FundMeasuresResult =
  | { ok: true; source: string; funds: FundMeasures[] }
  | { ok: false; error: string };

type Listed = { code: string; name: string; category: string; option: string; plan: "Regular" | "Direct" | null };
const planIn = (text: string) => (/\bdirect\b/i.test(text) ? "Direct" : /\bregular\b/i.test(text) ? "Regular" : null);

/** Finds each ISIN in AMFI's daily list, with the scheme category printed above its block. */
export function findInAmfiList(text: string, isins: readonly string[]): Map<string, Listed> {
  const wanted = new Set(isins);
  const found = new Map<string, Listed>();
  let category = "";
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const head = /^(?:Open Ended|Close Ended|Interval Fund) Schemes\s*\((.*)\)$/i.exec(line);
    if (head) {
      category = (head[1] ?? "").trim();
      continue;
    }
    const f = line.split(";");
    if (f.length < 6 || !/^\d+$/.test(f[0] ?? "")) continue;
    for (const isin of [f[1], f[2]]) {
      if (!isin || !wanted.has(isin)) continue;
      found.set(isin, {
        code: f[0] ?? "",
        name: [f[3], f[4], f[5]].filter((x) => x && x !== "-").join(" - "),
        category,
        option: f.length >= 8 ? (f[5] ?? "") : (f[3] ?? ""),
        // The list has a plan column; older six-field rows carry the plan in the name.
        plan: planIn(f.length >= 8 ? (f[4] ?? "") : (f[3] ?? "")),
      });
    }
  }
  return found;
}

/** mfapi.in lists the newest day first as dd-mm-yyyy; this returns oldest first as yyyy-mm-dd. */
export function toNavPoints(rows: readonly { date?: unknown; nav?: unknown }[]): NavPoint[] {
  const out: NavPoint[] = [];
  for (const r of rows) {
    const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(String(r.date ?? ""));
    const nav = Number(r.nav);
    if (m && Number.isFinite(nav) && nav > 0) out.push({ date: `${m[3]}-${m[2]}-${m[1]}`, nav });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

async function history(code: string): Promise<NavPoint[] | null> {
  try {
    const res = await fetch(`${NAV_HISTORY}${code}`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: unknown };
    return Array.isArray(body.data) ? toNavPoints(body.data) : null;
  } catch {
    return null;
  }
}

export async function loadFundMeasures(isins: readonly string[]): Promise<FundMeasuresResult> {
  let list: Map<string, Listed>;
  try {
    const res = await fetch(AMFI_NAV_LIST, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(String(res.status));
    list = findInAmfiList(await res.text(), isins);
  } catch {
    return { ok: false, error: "The public NAV list could not be reached just now. Please try again in a while." };
  }
  const funds = await Promise.all(
    [...new Set(isins)].map(async (isin): Promise<FundMeasures> => {
      const hit = list.get(isin);
      const base = { isin, schemeName: hit?.name ?? null, category: hit?.category || null, plan: hit?.plan ?? null };
      if (!hit) return { ...base, measures: null, note: "This scheme code is not in AMFI's daily NAV list." };
      if (!/growth/i.test(hit.option))
        return {
          ...base,
          measures: null,
          note: "The NAV of an IDCW option falls with each payout, so returns worked out from it would mislead.",
        };
      const points = await history(hit.code);
      const measures = points ? navMeasures(points) : null;
      return {
        ...base,
        measures,
        note: measures
          ? null
          : points
            ? "The published NAV history of this scheme is too short to work out any measure."
            : "NAV history for this scheme could not be fetched just now.",
      };
    }),
  );
  return { ok: true, source: FUND_DATA_SOURCE, funds };
}
