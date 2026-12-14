import { lumpsumFV, requiredSip } from "./finance";

export type WorthItem = { kind: string; amount: number };

/** Net worth = everything owned minus everything owed. */
export function netWorth(items: readonly WorthItem[]) {
  let assets = 0;
  let liabilities = 0;
  for (const i of items) {
    if (i.kind === "liability") liabilities += Number(i.amount);
    else assets += Number(i.amount);
  }
  return { assets, liabilities, net: assets - liabilities };
}

/** Whole months from `from` to `to` (YYYY-MM-DD), never less than 1. */
export function monthsUntil(to: string, from: Date): number {
  const d = new Date(`${to}T00:00:00`);
  const m = (d.getFullYear() - from.getFullYear()) * 12 + d.getMonth() - from.getMonth();
  return Math.max(1, m);
}

/** Illustrative monthly amount needed to reach a goal at an assumed yearly return. */
export function goalPlan(target: number, saved: number, months: number, annualPct: number) {
  const years = Math.max(1, months) / 12;
  const savedGrows = lumpsumFV(saved, annualPct, years);
  const gap = Math.max(0, target - savedGrows);
  return {
    gap,
    monthly: requiredSip(gap, annualPct, years),
    progress: target > 0 ? Math.min(100, (saved / target) * 100) : 0,
  };
}
