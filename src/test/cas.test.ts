import { describe, expect, it } from "vitest";
import {
  analyseScheme,
  duplicateSipCount,
  fyOf,
  gainsByFy,
  isLongTerm,
  parseCas,
} from "@/lib/cas";
import { xirr } from "@/lib/finance";
import { HEAVY, LINES } from "./cas-samples";

describe("reading a consolidated account statement", () => {
  const schemes = parseCas(LINES);
  const reports = schemes.map((s) => analyseScheme(s));
  const flexi = reports[0]!;

  it("finds each scheme with its folio, units and value", () => {
    expect(schemes.map((s) => [s.name, s.folio, s.closingUnits, s.value, s.kycOk])).toEqual([
      ["Sample Flexi Cap Fund - Regular - Growth", "1234567", 50, 800, true],
      ["Other Liquid Fund - Direct - Growth", "99/88", 5, 500, false],
    ]);
    expect(schemes[1]!.openingUnits).toBe(5);
  });

  it("counts a row repeated across a page break once, and ignores an unpaid instalment", () => {
    expect(flexi.invested).toBe(2200);
    expect(flexi.missed).toBe(0); // older than 12 months before the statement date
  });

  it("sells the oldest units first and splits the gain by holding period", () => {
    // 100 units bought at 10 (held 14 months) and 50 bought at 12 (held 9 months), all sold at 15
    expect(flexi.sales).toHaveLength(1);
    expect(flexi.sales[0]!.ltGain).toBeCloseTo(500);
    expect(flexi.sales[0]!.stGain).toBeCloseTo(150);
    expect(flexi.sales[0]!.fy).toBe("2024-25");
    // 50 units left, bought at 12, now worth 16 each
    expect(flexi.costHeld).toBeCloseTo(600);
    expect(flexi.gain).toBeCloseTo(200);
  });

  it("estimates tax only where a fixed rate applies", () => {
    // short-term equity gain 150 at 20% plus 4% cess; long-term 500 is under the yearly exemption
    expect(gainsByFy(reports)[0]!.estTax).toBeCloseTo(31.2);
  });

  it("does not guess a gain when units were bought before the statement starts", () => {
    expect(reports[1]!.costHeld).toBeNull();
    expect(reports[1]!.xirr).toBeNull();
  });
});

describe("repeated SIP instalments", () => {
  const schemes = parseCas(HEAVY);

  it("counts an instalment number paid twice, but not one that was reversed", () => {
    expect(duplicateSipCount(schemes[0]!)).toBe(0);
    expect(duplicateSipCount(schemes[1]!)).toBe(2); // 3/60 and 4/60; the first 5/60 was not paid
  });
});

describe("tax holding periods", () => {
  it("equity turns long term after 12 months", () => {
    expect(isLongTerm("equity", "2024-01-10", "2025-01-10")).toBe(false);
    expect(isLongTerm("equity", "2024-01-10", "2025-01-11")).toBe(true);
  });
  it("debt funds bought from April 2023 are never long term", () => {
    expect(isLongTerm("debt", "2023-04-01", "2030-01-01")).toBe(false);
    expect(isLongTerm("debt", "2021-01-01", "2023-01-02")).toBe(true);
  });
  it("financial year runs April to March", () => {
    expect(fyOf("2025-03-31")).toBe("2024-25");
    expect(fyOf("2025-04-01")).toBe("2025-26");
  });
});

describe("xirr", () => {
  it("1,000 growing to 1,100 in a year is 10%", () => {
    expect(
      xirr([
        { date: "2025-01-01", amount: -1000 },
        { date: "2026-01-01", amount: 1100 },
      ]),
    ).toBeCloseTo(10, 4);
  });
});
