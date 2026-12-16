// Measures worked out from a fund's published daily NAV history. Pure arithmetic on the figures given;
// a measure without enough history is left out rather than estimated.

export type NavPoint = { date: string; nav: number };
export type Rolling = {
  years: number;
  /** How many overlapping periods of this length the history holds. */
  count: number;
  average: number;
  lowest: number;
  highest: number;
};
export type NavMeasures = {
  from: string;
  to: string;
  rolling: Rolling[];
  /** Yearly standard deviation of daily NAV changes, in percent, over the stated period. */
  volatility: { value: number; from: string; to: string } | null;
  /** Largest fall from a high to a later low, in percent. */
  drawdown: { value: number; peak: string; trough: string } | null;
};

export const ROLLING_YEARS = [1, 3, 5, 7] as const;
const VOLATILITY_YEARS = 3;
const TRADING_DAYS = 252;
const MIN_DAILY_CHANGES = 200;
const MAX_GAP_DAYS = 10;

const shiftYears = (date: string, years: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() - years);
  return d.toISOString().slice(0, 10);
};
const gap = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86400000;

/** Yearly return, in percent, for every period of `years` years that ends on a day in the history. */
function rolling(points: readonly NavPoint[], years: number): Rolling | null {
  const values: number[] = [];
  let i = 0;
  for (const end of points) {
    const target = shiftYears(end.date, years);
    while (i + 1 < points.length && (points[i + 1]?.date ?? "") <= target) i++;
    const start = points[i];
    if (!start || start.date > target || gap(start.date, target) > MAX_GAP_DAYS) continue;
    values.push(((end.nav / start.nav) ** (1 / years) - 1) * 100);
  }
  if (values.length === 0) return null;
  return {
    years,
    count: values.length,
    average: values.reduce((s, v) => s + v, 0) / values.length,
    lowest: Math.min(...values),
    highest: Math.max(...values),
  };
}

/** `points` in date order, oldest first. */
export function navMeasures(input: readonly NavPoint[]): NavMeasures | null {
  const points = input.filter((p) => p.nav > 0);
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last || points.length < 2) return null;

  const since = shiftYears(last.date, VOLATILITY_YEARS);
  const recent = points.filter((p) => p.date >= since);
  const changes: number[] = [];
  for (let k = 1; k < recent.length; k++) {
    const a = recent[k - 1];
    const b = recent[k];
    if (a && b) changes.push(b.nav / a.nav - 1);
  }
  let volatility: NavMeasures["volatility"] = null;
  if (changes.length >= MIN_DAILY_CHANGES) {
    const mean = changes.reduce((s, v) => s + v, 0) / changes.length;
    const variance = changes.reduce((s, v) => s + (v - mean) ** 2, 0) / (changes.length - 1);
    volatility = {
      value: Math.sqrt(variance * TRADING_DAYS) * 100,
      from: recent[0]?.date ?? first.date,
      to: last.date,
    };
  }

  let peak = first;
  let worst = { value: 0, peak: first.date, trough: first.date };
  for (const p of points) {
    if (p.nav > peak.nav) peak = p;
    const fall = (p.nav / peak.nav - 1) * 100;
    if (fall < worst.value) worst = { value: fall, peak: peak.date, trough: p.date };
  }

  return {
    from: first.date,
    to: last.date,
    rolling: ROLLING_YEARS.map((y) => rolling(points, y)).filter((r): r is Rolling => r !== null),
    volatility,
    drawdown: worst.value < 0 ? worst : null,
  };
}
