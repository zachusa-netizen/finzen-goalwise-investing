import { describe, expect, it } from "vitest";
import { optionalServices } from "@/lib/content";
import { cashflowReturn } from "@/lib/finance";
import { goalPlan, monthsUntil, netWorth } from "@/lib/portal";
import { DEFAULT_SETTINGS } from "@/lib/site";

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

describe("return from dated cash flows", () => {
  it("1,00,000 that is worth 1,10,000 a year later has grown 10% a year", () => {
    const r = cashflowReturn([{ date: "2023-01-01", amount: 100000, kind: "in" }], 110000, "2024-01-01");
    expect(r.rate).toBeCloseTo(10, 2);
    expect(r).toMatchObject({ invested: 100000, withdrawn: 0, gain: 10000 });
  });

  it("counts withdrawals as money back and ignores rows without a date or amount", () => {
    const r = cashflowReturn(
      [
        { date: "2023-01-01", amount: 100000, kind: "in" },
        { date: "2023-07-01", amount: 20000, kind: "out" },
        { date: "", amount: 5000, kind: "in" },
        { date: "2023-03-01", amount: 0, kind: "in" },
      ],
      90000,
      "2024-01-01",
    );
    expect(r).toMatchObject({ invested: 100000, withdrawn: 20000, gain: 10000 });
    expect(r.rate).toBeGreaterThan(10);
  });

  it("gives no return until there is an investment and a value", () => {
    expect(cashflowReturn([], 110000, "2024-01-01").rate).toBeNull();
    expect(cashflowReturn([{ date: "2023-01-01", amount: 100000, kind: "in" }], 0, "2024-01-01").rate).toBeNull();
  });
});

describe("optional services", () => {
  const base = { compliance: DEFAULT_SETTINGS.compliance, extras: DEFAULT_SETTINGS.extras };

  it("are all hidden until the owner switches them on", () => {
    expect(optionalServices(base)).toEqual([]);
  });

  it("show only when switched on and a registration is filled in", () => {
    const shown = optionalServices({
      compliance: { ...base.compliance, sif: true },
      extras: { ...base.extras, pms: true, pms_reg: "  ", insurance: true, insurance_reg: "IRDAI-123", bonds_reg: "X1" },
    });
    expect(shown.map((s) => [s.id, s.reg])).toEqual([
      ["sif", base.compliance.arn],
      ["insurance", "IRDAI-123"],
    ]);
  });
});
