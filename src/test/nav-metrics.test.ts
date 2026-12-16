import { describe, expect, it } from "vitest";
import { findInAmfiList, toNavPoints } from "@/lib/fund-data.server";
import { navMeasures } from "@/lib/nav-metrics";

/** One NAV a day from `start` for `n` days, growing at `yearly` percent a year. */
function steady(start: string, n: number, yearly: number) {
  const out = [];
  const t0 = Date.parse(`${start}T00:00:00Z`);
  for (let i = 0; i < n; i++)
    out.push({
      date: new Date(t0 + i * 86400000).toISOString().slice(0, 10),
      nav: 100 * (1 + yearly / 100) ** (i / 365.25),
    });
  return out;
}

describe("measures from NAV history", () => {
  it("gives rolling returns only for periods the history covers", () => {
    const m = navMeasures(steady("2020-01-01", 365 * 4, 10))!;
    expect(m.rolling.map((r) => r.years)).toEqual([1, 3]);
    expect(m.rolling[0]!.average).toBeCloseTo(10, 1);
    expect(m.rolling[1]!.lowest).toBeCloseTo(10, 1);
    expect(m.rolling[1]!.highest).toBeCloseTo(10, 1);
    expect(m.volatility!.value).toBeLessThan(0.1); // a perfectly steady climb
    expect(m.drawdown).toBeNull();
  });

  it("finds the largest fall from a high to a later low", () => {
    const m = navMeasures([
      { date: "2024-01-01", nav: 100 },
      { date: "2024-02-01", nav: 120 },
      { date: "2024-03-01", nav: 90 },
      { date: "2024-04-01", nav: 130 },
      { date: "2024-05-01", nav: 117 },
    ])!;
    expect(m.drawdown).toEqual({ value: -25, peak: "2024-02-01", trough: "2024-03-01" });
    expect(m.rolling).toEqual([]);
    expect(m.volatility).toBeNull(); // too few days to be meaningful
  });

  it("returns nothing for an empty history", () => {
    expect(navMeasures([])).toBeNull();
  });
});

describe("public NAV list", () => {
  const LIST = [
    "Scheme Code;ISIN Div Payout/ ISIN Growth;ISIN Div Reinvestment;Scheme Name;Plan;Option;Net Asset Value;Date",
    "",
    "Open Ended Schemes(Equity Scheme - Small Cap Fund)",
    "",
    "Sample Mutual Fund",
    "",
    "147944;INF000D00004;-;Sample Small Cap Fund;Regular Plan;Growth;51.228;15-Dec-2026",
    "147945;INF000D00005;INF000D00006;Sample Small Cap Fund;Regular Plan;IDCW;31.2;15-Dec-2026",
  ].join("\n");

  it("matches a scheme code to its AMFI entry and category", () => {
    const found = findInAmfiList(LIST, ["INF000D00004", "INF000D00006", "INF000X00000"]);
    expect(found.get("INF000D00004")).toEqual({
      plan: "Regular",
      code: "147944",
      name: "Sample Small Cap Fund - Regular Plan - Growth",
      category: "Equity Scheme - Small Cap Fund",
      option: "Growth",
    });
    expect(found.get("INF000D00006")?.option).toBe("IDCW");
    expect(found.has("INF000X00000")).toBe(false);
  });

  it("reads the history oldest first and drops unusable rows", () => {
    expect(
      toNavPoints([
        { date: "15-12-2026", nav: "107.61400" },
        { date: "bad", nav: "1" },
        { date: "14-12-2026", nav: "0" },
        { date: "11-12-2026", nav: "107.49" },
      ]),
    ).toEqual([
      { date: "2026-12-11", nav: 107.49 },
      { date: "2026-12-15", nav: 107.614 },
    ]);
  });
});
