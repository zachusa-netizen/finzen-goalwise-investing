// Reads a mutual fund Consolidated Account Statement (CAS) that has already been turned into text lines,
// and works out holdings, gains and a portfolio health score. Nothing here stores or returns PAN, name or contact details.
import { xirr, type CashFlow } from "./finance";
import { TAX } from "./tax-config";

export type CasTxn = {
  date: string;
  desc: string;
  amount: number;
  units: number;
  price: number;
  balance: number;
};

export type CasScheme = {
  amc: string;
  folio: string;
  name: string;
  isin: string;
  kycOk: boolean;
  openingUnits: number;
  txns: CasTxn[];
  closingUnits: number;
  nav: number;
  value: number;
  asOn: string;
};

export type TextItem = { str: string; x: number; y: number; width: number };

/** Rebuilds reading-order lines from positioned PDF text pieces of one page. */
export function itemsToLines(items: readonly TextItem[]): string[] {
  const sorted = items.filter((i) => i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: TextItem[][] = [];
  for (const item of sorted) {
    const row = rows[rows.length - 1];
    const head = row?.[0];
    if (row && head && Math.abs(head.y - item.y) <= 2.5) row.push(item);
    else rows.push([item]);
  }
  return rows.map((row) => {
    row.sort((a, b) => a.x - b.x);
    let line = "";
    let end = 0;
    for (const item of row) {
      line += line && item.x - end > 0.8 ? ` ${item.str}` : item.str;
      end = item.x + item.width;
    }
    return line.replace(/\s+/g, " ").trim();
  });
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function isoDate(d: string): string {
  const [day = "", mon = "", year = ""] = d.split("-");
  const m = MONTHS.indexOf(mon.toLowerCase()) + 1;
  return `${year}-${String(m).padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function num(s: string): number {
  const n = Number(s.replace(/[(),]/g, ""));
  return s.includes("(") ? -Math.abs(n) : n;
}

const N = String.raw`\(?-?[\d,]+\.\d+\)?`;
const TXN = new RegExp(
  String.raw`^(\d{2}-[A-Za-z]{3}-\d{4})\s+(.*?)\s*(${N})\s+(${N})\s+([\d,]+\.\d+)\s+(${N})$`,
);

export function parseCas(lines: readonly string[]): CasScheme[] {
  const schemes: CasScheme[] = [];
  const kyc = new Set<string>();
  let amc = "";
  let folio = "";
  let pending: string[] | null = null;
  let cur: CasScheme | null = null;

  for (const raw of lines) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;

    if (/mutual fund$/i.test(line) && !/\d/.test(line) && line.length < 80) {
      amc = line;
      continue;
    }
    const f = /folio no\s*:\s*([\w/]+)/i.exec(line);
    if (f) {
      folio = f[1] ?? "";
      pending = [];
      cur = null;
    }
    if (/KYC\s*:\s*OK/i.test(line) && folio) kyc.add(folio);
    if (f) continue;

    const isin = /ISIN\s*:\s*(IN[A-Z0-9]{10})/.exec(line);
    if (isin) {
      const text = [...(pending ?? []), line].join(" ");
      const name = (text.split(/\(Advisor|\(Non-Demat|-?\s*ISIN\s*:/i)[0] ?? "").trim();
      cur = {
        amc,
        folio,
        name: name.replace(/\s+/g, " "),
        isin: isin[1] ?? "",
        kycOk: false,
        openingUnits: 0,
        txns: [],
        closingUnits: 0,
        nav: 0,
        value: 0,
        asOn: "",
      };
      schemes.push(cur);
      pending = null;
    }
    if (!cur) {
      if (pending && !/^KYC|^PAN|^Nominee/i.test(line)) pending.push(line);
      continue;
    }

    const open = /Opening Unit Balance\s*:\s*([\d,.]+)/i.exec(line);
    if (open) cur.openingUnits = num(open[1] ?? "0");
    const close = /Closing Unit Balance\s*:\s*([\d,.]+)/i.exec(line);
    if (close) cur.closingUnits = num(close[1] ?? "0");
    const nav = /NAV (?:as )?on\s*([\w-]+)\s*:\s*INR\s*([\d,.]+)/i.exec(line);
    if (nav) cur.nav = num(nav[2] ?? "0");
    const val = /Valuation on\s*([\w-]+)\s*:\s*INR\s*([\d,.]+)/i.exec(line);
    if (val) {
      cur.asOn = isoDate(val[1] ?? "");
      cur.value = num(val[2] ?? "0");
    }
    if (isin || open || close || nav || val) continue;

    const t = TXN.exec(line);
    if (!t) continue;
    const txn: CasTxn = {
      date: isoDate(t[1] ?? ""),
      desc: (t[2] ?? "").trim(),
      amount: num(t[3] ?? "0"),
      units: num(t[4] ?? "0"),
      price: num(t[5] ?? "0"),
      balance: num(t[6] ?? "0"),
    };
    if (txn.units === 0) {
      cur.txns.push(txn);
      continue;
    }
    // A row at the foot of one page is printed again at the top of the next.
    const last = cur.txns[cur.txns.length - 1];
    if (last && last.date === txn.date && last.units === txn.units && last.balance === txn.balance)
      continue;
    cur.txns.push(txn);
  }
  for (const s of schemes) s.kycOk = kyc.has(s.folio);
  return schemes.filter((s) => s.txns.length > 0 || s.closingUnits > 0);
}

export type AssetKind = "equity" | "hybrid" | "debt" | "other";
export const KIND_LABEL: Record<AssetKind, string> = {
  equity: "Equity",
  hybrid: "Hybrid",
  debt: "Debt",
  other: "Gold, overseas and others",
};

/** A first guess from the scheme's name; the investor can correct it. */
export function guessKind(name: string): AssetKind {
  const n = name.toLowerCase();
  if (/hybrid|balanced|multi asset|arbitrage|equity savings|asset allocat/.test(n)) return "hybrid";
  if (/gold|silver|commodit|fund of fund|\bfof\b|overseas|global|international|nasdaq|\bus\b/.test(n))
    return "other";
  if (
    /liquid|overnight|money market|debt|bond|gilt|duration|credit|corporate|psu|floater|floating|income|treasury|ultra short|savings fund|fixed maturity|fmp/.test(
      n,
    )
  )
    return "debt";
  return "equity";
}

export const isElss = (name: string) => /elss|tax saver|tax saving|long term equity/i.test(name);

/** How gains are taxed: hybrids are treated as equity-oriented unless the investor says otherwise. */
export type TaxKind = "equity" | "debt" | "other";
export const taxKindOf = (k: AssetKind): TaxKind =>
  k === "debt" ? "debt" : k === "other" ? "other" : "equity";

function addMonths(date: string, months: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
}

/** Whether units bought on `bought` and sold (or valued) on `sold` count as long term. */
export function isLongTerm(kind: TaxKind, bought: string, sold: string): boolean {
  if (kind === "equity") return sold > addMonths(bought, TAX.equity.longTermMonths);
  if (kind === "debt") {
    if (bought >= TAX.debt.slabOnlyFrom) return false;
    return sold > addMonths(bought, TAX.debt.longTermMonths);
  }
  return sold > addMonths(bought, TAX.otherFunds.longTermMonths);
}

/** Indian financial year of a date, e.g. "2024-25". */
export function fyOf(date: string): string {
  const y = Number(date.slice(0, 4)) - (Number(date.slice(5, 7)) < 4 ? 1 : 0);
  return `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
}

const SALE = /redemp|redeem|switch.?out|withdraw|transfer.?out|\bswp\b|\bstp\b.*out|shift out/i;
const MISSED = /not received|reject|revers|dishon|bounce|insufficient/i;
const SIP = /sip|systematic/i;

type Lot = { date: string | null; units: number; price: number | null };

export type Sale = {
  date: string;
  fy: string;
  units: number;
  proceeds: number;
  stGain: number;
  ltGain: number;
  /** Units sold whose purchase cost is not in the statement. */
  unknownUnits: number;
};

export type SchemeReport = {
  scheme: CasScheme;
  kind: AssetKind;
  /** Money put in during the statement period, net of reversed instalments. */
  invested: number;
  /** Cost of the units still held; null when some were bought before the statement starts. */
  costHeld: number | null;
  gain: number | null;
  xirr: number | null;
  sales: Sale[];
  heldSt: { units: number; gain: number };
  heldLt: { units: number; gain: number };
  heldUnknownUnits: number;
  missed: number;
  lastSip: string | null;
  lockedUnits: number;
  elssByFy: Record<string, number>;
};

export function analyseScheme(s: CasScheme, kind: AssetKind = guessKind(s.name)): SchemeReport {
  const tax = taxKindOf(kind);
  const lots: Lot[] = s.openingUnits > 0 ? [{ date: null, units: s.openingUnits, price: null }] : [];
  const sales: Sale[] = [];
  const flows: CashFlow[] = [];
  const elssByFy: Record<string, number> = {};
  const elss = isElss(s.name);
  let invested = 0;
  let missed = 0;
  let lastSip: string | null = null;
  const asOn = s.asOn || s.txns[s.txns.length - 1]?.date || "";
  const yearAgo = asOn ? addMonths(asOn, -12) : "";

  // An unpaid instalment shows as a purchase and an equal reversal on the same day: neither is a real purchase.
  const cancelled = new Set<CasTxn>();
  for (const t of s.txns) {
    if (t.units >= 0 || SALE.test(t.desc)) continue;
    const twin = s.txns.find(
      (p) =>
        p.units > 0 &&
        !cancelled.has(p) &&
        p.date === t.date &&
        Math.abs(p.units + t.units) < 1e-6,
    );
    if (!twin) continue;
    cancelled.add(twin);
    cancelled.add(t);
    if (MISSED.test(t.desc) && t.date >= yearAgo) missed++;
  }

  for (const t of s.txns) {
    if (t.units === 0 || cancelled.has(t)) continue;
    if (t.units > 0) {
      lots.push({ date: t.date, units: t.units, price: t.amount > 0 ? t.amount / t.units : t.price });
      invested += t.amount;
      flows.push({ date: t.date, amount: -t.amount });
      if (SIP.test(t.desc)) lastSip = t.date;
      if (elss) elssByFy[fyOf(t.date)] = (elssByFy[fyOf(t.date)] ?? 0) + t.amount;
      continue;
    }
    let left = -t.units;
    if (!SALE.test(t.desc)) {
      // A reversed or unpaid instalment: take the units back off the newest purchase.
      if (MISSED.test(t.desc) && t.date >= yearAgo) missed++;
      invested += t.amount;
      flows.push({ date: t.date, amount: -t.amount });
      if (elss) elssByFy[fyOf(t.date)] = (elssByFy[fyOf(t.date)] ?? 0) + t.amount;
      while (left > 1e-6 && lots.length) {
        const lot = lots[lots.length - 1];
        if (!lot) break;
        const take = Math.min(left, lot.units);
        lot.units -= take;
        left -= take;
        if (lot.units <= 1e-6) lots.pop();
      }
      continue;
    }
    const sale: Sale = {
      date: t.date,
      fy: fyOf(t.date),
      units: left,
      proceeds: Math.abs(t.amount),
      stGain: 0,
      ltGain: 0,
      unknownUnits: 0,
    };
    flows.push({ date: t.date, amount: Math.abs(t.amount) });
    while (left > 1e-6 && lots.length) {
      const lot = lots[0];
      if (!lot) break;
      const take = Math.min(left, lot.units);
      if (lot.date === null || lot.price === null) sale.unknownUnits += take;
      else {
        const g = take * (t.price - lot.price);
        if (isLongTerm(tax, lot.date, t.date)) sale.ltGain += g;
        else sale.stGain += g;
      }
      lot.units -= take;
      left -= take;
      if (lot.units <= 1e-6) lots.shift();
    }
    sales.push(sale);
  }

  const heldSt = { units: 0, gain: 0 };
  const heldLt = { units: 0, gain: 0 };
  let heldUnknownUnits = 0;
  let cost = 0;
  let lockedUnits = 0;
  const lockFrom = asOn ? addMonths(asOn, -12 * TAX.elssLockInYears) : "";
  for (const lot of lots) {
    if (lot.date === null || lot.price === null) {
      heldUnknownUnits += lot.units;
      continue;
    }
    cost += lot.units * lot.price;
    const bucket = isLongTerm(tax, lot.date, asOn) ? heldLt : heldSt;
    bucket.units += lot.units;
    bucket.gain += lot.units * (s.nav - lot.price);
    if (elss && lot.date > lockFrom) lockedUnits += lot.units;
  }
  const complete = heldUnknownUnits < 1e-6;
  if (s.value > 0 && asOn) flows.push({ date: asOn, amount: s.value });
  return {
    scheme: s,
    kind,
    invested,
    costHeld: complete ? cost : null,
    gain: complete ? s.value - cost : null,
    xirr: s.openingUnits > 0 ? null : xirr(flows),
    sales,
    heldSt,
    heldLt,
    heldUnknownUnits,
    missed,
    lastSip,
    lockedUnits,
    elssByFy,
  };
}

export type FyGains = {
  fy: string;
  equitySt: number;
  equityLt: number;
  otherSt: number;
  otherLt: number;
  unknownUnits: number;
  /** Estimated tax on the parts taxed at fixed rates, cess included; slab-rate gains are left out. */
  estTax: number;
};

/** Realised gains for each financial year, with an estimate of tax at the rates in the tax settings. */
export function gainsByFy(reports: readonly SchemeReport[]): FyGains[] {
  const map = new Map<string, FyGains>();
  for (const r of reports) {
    const eq = taxKindOf(r.kind) === "equity";
    for (const s of r.sales) {
      const row = map.get(s.fy) ?? {
        fy: s.fy,
        equitySt: 0,
        equityLt: 0,
        otherSt: 0,
        otherLt: 0,
        unknownUnits: 0,
        estTax: 0,
      };
      if (eq) {
        row.equitySt += s.stGain;
        row.equityLt += s.ltGain;
      } else {
        row.otherSt += s.stGain;
        row.otherLt += s.ltGain;
      }
      row.unknownUnits += s.unknownUnits;
      map.set(s.fy, row);
    }
  }
  const rows = [...map.values()].sort((a, b) => b.fy.localeCompare(a.fy));
  for (const r of rows) {
    const tax =
      Math.max(0, r.equitySt) * TAX.equity.stcgRate +
      Math.max(0, r.equityLt - TAX.equity.ltcgExemption) * TAX.equity.ltcgRate +
      Math.max(0, r.otherLt) * TAX.otherFunds.ltcgRate;
    r.estTax = tax * (1 + TAX.cess);
  }
  return rows;
}

export type ScorePart = { label: string; points: number; max: number; tip: string };

const daysBetween = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86400000;

/**
 * A 0-100 health score about the shape and upkeep of a portfolio (spread, regular investing, paperwork).
 * It says nothing about the quality or future returns of any scheme.
 */
export function casScore(reports: readonly SchemeReport[]): { score: number; parts: ScorePart[] } {
  const held = reports.filter((r) => r.scheme.value > 0);
  const total = held.reduce((s, r) => s + r.scheme.value, 0);
  const asOn = held.map((r) => r.scheme.asOn).sort().pop() ?? "";
  const n = held.length;
  const top = total > 0 ? Math.max(...held.map((r) => r.scheme.value)) / total : 1;
  const kinds = new Set(held.map((r) => r.kind));
  const lastSip = held.map((r) => r.lastSip).filter((d): d is string => !!d).sort().pop();
  const sipAge = lastSip && asOn ? daysBetween(lastSip, asOn) : Infinity;
  const missed = held.reduce((s, r) => s + r.missed, 0);
  const kycOk = n > 0 && held.every((r) => r.scheme.kycOk);

  const parts: ScorePart[] = [
    {
      label: "Number of schemes",
      max: 20,
      points: n >= 3 && n <= 8 ? 20 : n === 2 || (n >= 9 && n <= 12) ? 12 : n === 0 ? 0 : 6,
      tip:
        n > 8
          ? `You hold ${n} schemes. Many schemes can overlap and are harder to track.`
          : n < 3
            ? `You hold ${n} scheme${n === 1 ? "" : "s"}. A few schemes across categories spread risk.`
            : `You hold ${n} schemes, a number that is easy to track.`,
    },
    {
      label: "Spread of money",
      max: 20,
      points: n === 0 ? 0 : top <= 0.4 ? 20 : top <= 0.6 ? 12 : 6,
      tip: `Your largest scheme holds ${Math.round(top * 100)}% of the total.`,
    },
    {
      label: "Mix of asset types",
      max: 15,
      points: n === 0 ? 0 : kinds.size > 1 ? 15 : 7,
      tip:
        kinds.size > 1
          ? "Your money is spread over more than one asset type."
          : "All your money is in one asset type. The right mix depends on your goals and risk profile.",
    },
    {
      label: "Regular investing",
      max: 20,
      points: sipAge <= 45 ? 20 : sipAge <= 120 ? 10 : n === 0 ? 0 : 5,
      tip:
        sipAge <= 45
          ? "A SIP instalment went through in the last few weeks."
          : "No recent SIP instalment appears in this statement.",
    },
    {
      label: "Instalments paid on time",
      max: 10,
      points: n === 0 ? 0 : missed === 0 ? 10 : missed <= 2 ? 5 : 0,
      tip:
        missed === 0
          ? "No unpaid instalments in the last 12 months."
          : `${missed} instalment${missed === 1 ? " was" : "s were"} not paid in the last 12 months. Keeping enough balance on the SIP date avoids this.`,
    },
    {
      label: "KYC status",
      max: 15,
      points: n === 0 ? 0 : kycOk ? 15 : 5,
      tip: kycOk
        ? "KYC shows as OK on every folio."
        : "KYC does not show as OK on every folio. This can block future transactions.",
    },
  ];
  return { score: parts.reduce((s, p) => s + p.points, 0), parts };
}
