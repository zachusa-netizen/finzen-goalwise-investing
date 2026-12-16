import { describe, expect, it } from "vitest";
import { analyseScheme, parseCas, SIP_NOTE } from "@/lib/cas";
import {
  casHealth,
  categoryOf,
  fundQuality,
  HEALTH_WEIGHTS,
  overlapClass,
  overlapMatrix,
  overlapPct,
  planOf,
  REVIEW_MESSAGE,
  reviewMessage,
} from "@/lib/cas-health";
import { findProhibited } from "@/lib/compliance";
import { reviewSchema } from "@/lib/form-schemas";
import { HEAVY, LINES } from "./cas-samples";

const reportsOf = (lines: string[]) => parseCas(lines).map((s) => analyseScheme(s));
const points = (h: ReturnType<typeof casHealth>) =>
  Object.fromEntries(h.parts.map((p) => [p.key, [p.points, p.assessedMax, p.status]]));

describe("portfolio health score", () => {
  const sample = casHealth(reportsOf(LINES), "2025-12-10");
  const heavy = casHealth(reportsOf(HEAVY), "2026-06-01");

  it("weighs the eight parts 25, 20, 15, 15, 10, 5, 5, 5", () => {
    expect(Object.values(HEALTH_WEIGHTS)).toEqual([25, 20, 15, 15, 10, 5, 5, 5]);
    expect(sample.parts.reduce((s, p) => s + p.max, 0)).toBe(100);
  });

  it("marks what a statement cannot support as not assessed instead of guessing", () => {
    expect(points(sample)).toEqual({
      quality: [null, 0, "Not assessed"],
      diversification: [4, 6, "Partly assessed"], // two fund houses, the larger holds 62%
      allocation: [null, 0, "Not assessed"],
      risk: [null, 0, "Not assessed"],
      goals: [null, 0, "Not assessed"],
      sip: [3, 5, "Assessed"], // last instalment long ago, nothing unpaid in 12 months
      cost: [null, 0, "Not assessed"],
      concentration: [1, 5, "Assessed"], // largest scheme 62%
    });
    for (const p of sample.parts.filter((x) => x.status === "Not assessed")) {
      expect(p.confidence).toBe("None");
      expect(p.missing.length).toBeGreaterThan(0);
    }
  });

  it("scales the score to the assessed points and gives no band on thin coverage", () => {
    expect(sample.coverage).toBe(16);
    expect(sample.score).toBe(50); // 8 of 16
    expect(sample.band).toBeNull();
    expect(heavy.score).toBe(31); // 2 + 2 + 1 of 16
  });

  it("does not mark a single scheme down for being the only one", () => {
    const one = casHealth(reportsOf(LINES).slice(1));
    expect(one.parts.find((p) => p.key === "concentration")?.status).toBe("Not assessed");
    expect(one.parts.find((p) => p.key === "diversification")?.status).toBe("Not assessed");
    expect(one.score).toBeNull(); // no SIP rows either: nothing to score
  });

  it("lists at most three strengths and five things to look at, all from the statement", () => {
    expect(sample.working).toEqual([
      "No unpaid instalments in the last 12 months.",
      "Your holdings cover 2 asset types (Equity, Debt), going by scheme names.",
    ]);
    expect(heavy.working.length).toBeLessThanOrEqual(3);
    expect(heavy.working[0]).toBe("KYC shows as OK on every folio.");
    expect(heavy.attention).toHaveLength(5);
    expect(heavy.attention.map((a) => a.topic)).toEqual([
      "SIP details",
      "SIP details",
      "SIP details",
      "Concentration",
      "Fund house spread",
    ]);
    expect(heavy.sipNote).toBe(SIP_NOTE);
    expect(sample.attention.map((a) => a.topic)).toContain("KYC status");
  });

  it("flags an old statement only when today's date is known", () => {
    expect(sample.facts.ageDays).toBe(9);
    expect(casHealth(reportsOf(LINES)).facts.ageDays).toBeNull();
    expect(casHealth(reportsOf(LINES), "2026-06-01").attention.map((a) => a.topic)).toContain(
      "Statement date",
    );
  });

  it("keeps every observation neutral and free of instructions", () => {
    const text = [sample, heavy]
      .flatMap((h) => [
        ...h.parts.flatMap((p) => [p.reason, ...p.positives, ...p.issues, ...p.missing]),
        ...h.working,
        ...h.attention.map((a) => `${a.topic} ${a.text}`),
      ])
      .join(" ");
    expect(text).not.toMatch(/\b(best|guaranteed|redeem|sell|switch to|buy|should)\b/i);
    expect(findProhibited(text)).toEqual([]);
  });
});

describe("fund quality", () => {
  it("lists only schemes in the statement and gives no label without fund data", () => {
    const funds = fundQuality(reportsOf(LINES));
    expect(funds.map((f) => [f.category, f.plan, f.option, f.label])).toEqual([
      ["Flexi Cap", "Regular", "Growth", "Insufficient data"],
      ["Liquid", "Direct", "Growth", "Insufficient data"],
    ]);
    expect(funds[1]!.heldSince).toBeNull(); // units held before the statement begins
    expect(funds[0]!.share + funds[1]!.share).toBeCloseTo(1);
  });

  it("reads the plan and category wording from a name", () => {
    expect(planOf("ABC Large & Mid Cap Fund - Direct Plan - Growth")).toBe("Direct");
    expect(planOf("ABC Fund - Growth")).toBe("Not stated");
    expect(categoryOf("ABC Large & Mid Cap Fund")).toBe("Large & Mid Cap");
    expect(categoryOf("ABC Multi Asset Allocation Fund")).toBe("Multi Asset Allocation");
    expect(categoryOf("ABC Opportunities Fund")).toBeNull();
  });
});

describe("overlap between schemes", () => {
  const a = [
    { name: "Alpha Ltd", weight: 10 },
    { name: "Beta Ltd", weight: 5 },
    { name: "Gamma Ltd", weight: 4 },
  ];
  const b = [
    { name: "alpha ltd", weight: 6 },
    { name: "Beta Ltd", weight: 9 },
    { name: "Delta Ltd", weight: 7 },
  ];

  it("is the weight two portfolios hold in common", () => {
    expect(overlapPct(a, b)).toBe(11); // 6 of Alpha + 5 of Beta
    expect(overlapClass(11)).toBe("LOW OVERLAP");
    expect(overlapClass(20)).toBe("MODERATE OVERLAP");
    expect(overlapClass(50)).toBe("HIGH OVERLAP");
  });

  it("is incomplete without disclosed holdings, never worked out from names", () => {
    const two = [
      ...reportsOf(LINES).slice(0, 1),
      ...reportsOf(HEAVY).slice(1), // flexi cap and small cap
    ];
    expect(overlapMatrix(two)).toEqual([
      {
        a: "Sample Flexi Cap Fund - Regular - Growth",
        b: "Sample Small Cap Fund - Regular - Growth",
        status: "incomplete",
      },
    ]);
    const done = overlapMatrix(
      two,
      new Map([
        ["INF000A00001", { asOn: "2025-11-30", holdings: a }],
        ["INF000D00004", { asOn: "2025-10-31", holdings: b }],
      ]),
    )[0]!;
    expect(done).toMatchObject({
      status: "done",
      percent: 11,
      cls: "LOW OVERLAP",
      common: 2,
      shared: ["Alpha Ltd", "Beta Ltd"],
      asOn: "2025-10-31",
    });
  });
});

describe("review request", () => {
  const base = {
    kind: "contact",
    name: "Asha",
    mobile: "9876543210",
    email: "",
    interest: "Portfolio Health Check",
    preferred_time: "Any time",
    consent: true,
  };

  it("sends the score and topic names only", () => {
    const message = reviewMessage(50, ["SIP details", "SIP details", "Concentration"]);
    expect(message).toBe(
      "Portfolio checkup score: 50 / 100. Topics to discuss: SIP details, Concentration.",
    );
    expect(reviewMessage(null, [])).toBe("Portfolio review requested. Topics to discuss: none.");
    expect(reviewSchema.safeParse({ ...base, message }).success).toBe(true);
  });

  it("refuses a message carrying amounts or scheme names, and needs a mobile and consent", () => {
    expect(REVIEW_MESSAGE.test("Portfolio checkup score: 50 / 100. Topics to discuss: Rs 500000 in ABC Fund.")).toBe(false);
    const message = reviewMessage(50, ["Concentration"]);
    expect(reviewSchema.safeParse({ ...base, message, mobile: "" }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...base, message, consent: false }).success).toBe(false);
  });
});
