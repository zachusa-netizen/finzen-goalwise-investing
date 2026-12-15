import { TAX, type Slab } from "./tax-config";

export const inr = (x: number) =>
  "₹" + Math.round(Number.isFinite(x) ? x : 0).toLocaleString("en-IN");
export const pct = (x: number) => `${(Number.isFinite(x) ? x : 0).toFixed(2)}%`;

/** Future value of a monthly SIP, invested at the start of each month. */
export function sipFV(monthly: number, annualPct: number, years: number): number {
  const i = annualPct / 1200;
  const n = Math.round(years * 12);
  if (i === 0) return monthly * n;
  return monthly * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
}

export function lumpsumFV(amount: number, annualPct: number, years: number): number {
  return amount * Math.pow(1 + annualPct / 100, years);
}

export function stepUpSip(monthly: number, annualPct: number, years: number, stepPct: number) {
  const i = annualPct / 1200;
  let value = 0;
  let invested = 0;
  let m = monthly;
  for (let y = 0; y < years; y++) {
    for (let k = 0; k < 12; k++) {
      value = (value + m) * (1 + i);
      invested += m;
    }
    m *= 1 + stepPct / 100;
  }
  return { value, invested };
}

export function requiredSip(target: number, annualPct: number, years: number): number {
  const f = sipFV(1, annualPct, years);
  return f > 0 ? Math.max(0, target) / f : 0;
}

export function emi(principal: number, annualPct: number, years: number): number {
  const i = annualPct / 1200;
  const n = Math.max(1, Math.round(years * 12));
  if (i === 0) return principal / n;
  const f = Math.pow(1 + i, n);
  return (principal * i * f) / (f - 1);
}

export function cagr(start: number, end: number, years: number): number {
  return start > 0 && years > 0 ? (Math.pow(end / start, 1 / years) - 1) * 100 : 0;
}

export function slabTax(income: number, slabs: readonly Slab[]): number {
  let tax = 0;
  let prev = 0;
  for (const [upTo, rate] of slabs) {
    if (income > prev) tax += (Math.min(income, upTo) - prev) * rate;
    prev = upTo;
  }
  return tax;
}

/** Income tax including cess; surcharge and marginal relief are not modelled. */
export function incomeTax(grossIncome: number, regime: "old" | "new", deductions = 0): number {
  const cfg = regime === "new" ? TAX.newRegime : TAX.oldRegime;
  const taxable = Math.max(0, grossIncome - cfg.stdDeduction - (regime === "old" ? deductions : 0));
  if (taxable <= cfg.rebateLimit) return 0;
  return slabTax(taxable, cfg.slabs) * (1 + TAX.cess);
}

export type CashFlow = { date: string; amount: number };

/** Yearly rate (%) that makes dated cash flows net to zero; money put in is negative, money out or current value positive. */
export function xirr(flows: readonly CashFlow[]): number | null {
  const first = flows[0];
  if (!first || !flows.some((f) => f.amount < 0) || !flows.some((f) => f.amount > 0)) return null;
  const t0 = Date.parse(first.date);
  const years = flows.map((f) => (Date.parse(f.date) - t0) / (365 * 86400000));
  const npv = (r: number) =>
    flows.reduce((sum, f, i) => sum + f.amount / Math.pow(1 + r, years[i] ?? 0), 0);
  let lo = -0.99;
  let hi = 10;
  if (npv(lo) * npv(hi) > 0) return null;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (npv(lo) * npv(mid) <= 0) hi = mid;
    else lo = mid;
  }
  return ((lo + hi) / 2) * 100;
}

export type FlowEntry = { date: string; amount: number; kind: "in" | "out" };

/** Totals and yearly return for money put in ("in") and taken out ("out") on given dates, plus what it is worth on a date. */
export function cashflowReturn(entries: readonly FlowEntry[], value: number, asOn: string) {
  const rows = entries
    .filter((e) => e.date !== "" && e.amount > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  const sum = (kind: FlowEntry["kind"]) =>
    rows.reduce((t, e) => t + (e.kind === kind ? e.amount : 0), 0);
  const invested = sum("in");
  const withdrawn = sum("out");
  const flows: CashFlow[] = rows.map((e) => ({
    date: e.date,
    amount: e.kind === "in" ? -e.amount : e.amount,
  }));
  if (value > 0 && asOn !== "") flows.push({ date: asOn, amount: value });
  return { invested, withdrawn, gain: value + withdrawn - invested, rate: xirr(flows) };
}
