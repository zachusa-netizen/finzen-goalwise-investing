import { describe, expect, it } from "vitest";
import { goalPlan, monthsUntil, netWorth } from "@/lib/portal";

describe("investor portal sums", () => {
  it("net worth is what is owned minus what is owed", () => {
    const r = netWorth([
      { kind: "asset", amount: 500 },
      { kind: "asset", amount: 300 },
      { kind: "liability", amount: 200 },
    ]);
    expect(r).toEqual({ assets: 800, liabilities: 200, net: 600 });
  });

  it("with no growth assumed, the monthly amount is the gap spread over the months", () => {
    const r = goalPlan(1200000, 0, 120, 0);
    expect(Math.round(r.monthly)).toBe(10000);
    expect(goalPlan(1200000, 600000, 60, 0).progress).toBe(50);
  });

  it("a goal already covered needs nothing more", () => {
    expect(goalPlan(100000, 150000, 24, 0).monthly).toBe(0);
  });

  it("counts whole months to the goal date", () => {
    expect(monthsUntil("2028-12-01", new Date(2026, 11, 14))).toBe(24);
    expect(monthsUntil("2020-01-01", new Date(2026, 11, 14))).toBe(1);
  });
});
