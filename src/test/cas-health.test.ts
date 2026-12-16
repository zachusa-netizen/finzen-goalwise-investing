import { describe, expect, it } from "vitest";
import { analyseScheme, parseCas, SIP_NOTE } from "@/lib/cas";
import {
  casHealth,
  categoryOf,
  diversificationMeasures,
  fundQuality,
  HEALTH_WEIGHTS,
  planHeld,
  verifyPlan,
  SIP_STATUS,
  sipFrequency,
  THRESHOLD_NOTE,
  overlapClass,
  overlapMatrix,
  overlapPct,
  planOf,
  REVIEW_MESSAGE,
  reviewMessage,
} from "@/lib/cas-health";
import { findProhibited } from "@/lib/compliance";
import { reviewSchema } from "@/lib/form-schemas";
import { HEAVY, LINES, MIXED } from "./cas-samples";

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
      diversification: [null, 0, "Not assessed"], // needs stock holdings; fund houses do not count here
      allocation: [null, 0, "Not assessed"],
      risk: [null, 0, "Not assessed"],
      goals: [null, 0, "Not assessed"],
      sip: [3, 5, "Assessed"], // last instalment long ago, nothing unpaid in 12 months
      cost: [null, 0, "Not assessed"],
      concentration: [null, 0, "Not assessed"], // scheme and fund-house shares are observations, not points
    });
    for (const p of sample.parts.filter((x) => x.status === "Not assessed")) {
      expect(p.confidence).toBe("None");
      expect(p.missing.length).toBeGreaterThan(0);
    }
  });

  it("scales the score to the assessed points and gives no band on thin coverage", () => {
    expect([sample.earned, sample.coverage, sample.score]).toEqual([3, 5, 60]);
    expect(sample.band).toBeNull();
    expect([heavy.earned, heavy.coverage, heavy.score]).toEqual([2, 5, 40]);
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
      "Scheme concentration",
      "Fund house concentration",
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

describe("score coverage", () => {
  it("never gives a band below 50 assessed points, whatever the scaled score", () => {
    const mixed = casHealth(reportsOf(MIXED), "2025-12-10");
    // 5 of 5 points scales to 100, which is why the scaled figure is secondary and carries no band.
    expect([mixed.earned, mixed.coverage, mixed.score, mixed.band]).toEqual([5, 5, 100, null]);
  });
});

describe("SIP records", () => {
  const facts = casHealth(reportsOf(MIXED), "2025-12-10").facts;

  it("keeps identified purchases, inferred frequency and mandate records apart", () => {
    expect([facts.sipInstalments, facts.sipSchemes, facts.recentSips]).toEqual([6, 1, 1]);
    expect(facts.sipFrequencies).toEqual([{ label: "Monthly", count: 1 }]);
    expect([facts.sipRegistered, facts.sipCeased]).toEqual([1, 1]); // lines printed in the statement
  });

  it("infers a frequency only from three or more instalment dates", () => {
    expect(sipFrequency(["2025-01-10", "2025-02-10"])).toBeNull();
    expect(sipFrequency(["2025-01-06", "2025-01-13", "2025-01-20"])).toBe("Weekly");
    expect(sipFrequency(["2025-01-10", "2025-04-10", "2025-07-10"])).toBe("Quarterly");
    expect(sipFrequency(["2025-01-10", "2025-03-01", "2025-09-10"])).toBe("Irregular");
  });

  it("does not call a SIP active, running or current from past purchases", () => {
    const sip = casHealth(reportsOf(MIXED), "2025-12-10").parts.find((p) => p.key === "sip")!;
    expect(sip.reason).toContain(SIP_STATUS);
    expect(sip.confidence).toBe("Medium");
    const text = [sip.reason, ...sip.positives, ...sip.issues].join(" ").replace(SIP_STATUS, "");
    expect(text).not.toMatch(/\b(active SIP|running SIP|SIP is active|ongoing)\b/i);
  });
});

describe("statements of different shapes", () => {
  const reports = reportsOf(MIXED);
  const facts = casHealth(reports, "2025-12-10").facts;

  it("counts a scheme held in two folios once, and leaves out a scheme sold in full", () => {
    expect([facts.schemes, facts.holdings, facts.amcs]).toEqual([4, 5, 3]);
    expect(facts.total).toBe(14000);
    expect(facts.topSchemeShare).toBeCloseTo(8800 / 14000); // both folios of the ELSS scheme together
    expect(fundQuality(reports).map((f) => f.id)).toHaveLength(new Set(fundQuality(reports).map((f) => f.id)).size);
  });

  it("reads Regular and Direct as facts, from the name or the folio's advisor entry", () => {
    // The ELSS folios carry a distributor code but no plan in the name: that alone never decides the plan.
    expect(fundQuality(reports).map((f) => [f.plan, f.option, f.planSupport !== null])).toEqual([
      ["Not stated", "Growth", true],
      ["Not stated", "Growth", true],
      ["Direct", "IDCW", true],
      ["Not stated", "Growth", false],
      ["Direct", "Growth", true],
    ]);
    expect([facts.regular, facts.direct, facts.planNotStated]).toEqual([0, 2, 3]);
    expect(planHeld({ name: "ABC Fund - Reg - Growth", viaDistributor: null }).plan).toBe("Regular");
    expect(planHeld({ name: "ABC Fund - Growth", viaDistributor: false }).plan).toBe("Not stated");
    expect(planHeld({ name: "ABC Fund - Growth", viaDistributor: true }).plan).toBe("Not stated");
  });

  it("verifies the plan by ISIN against the scheme master and never guesses", () => {
    expect(verifyPlan("Not stated")).toMatchObject({ plan: "Not stated", status: "Not stated" });
    expect(verifyPlan("Regular")).toMatchObject({ plan: "Regular", status: "As printed, not verified" });
    expect(verifyPlan("Not stated", { plan: "Regular" })).toMatchObject({ plan: "Regular", status: "Verified" });
    expect(verifyPlan("Direct", { plan: "Direct" })).toMatchObject({ plan: "Direct", status: "Verified" });
    expect(verifyPlan("Regular", { plan: "Direct" })).toMatchObject({ plan: "Unable to verify", status: "Unable to verify" });
    expect(verifyPlan("Not stated", { plan: null }).plan).toBe("Unable to verify");
    expect(verifyPlan("Not stated", null).plan).toBe("Unable to verify"); // ISIN not in the master
    expect(verifyPlan("Direct", null)).toMatchObject({ plan: "Direct", status: "As printed, not verified" });
  });

  it("sorts fund types by name and gives no cost where history is incomplete", () => {
    expect(reports.map((r) => r.kind)).toEqual(["equity", "equity", "hybrid", "debt", "equity", "equity"]);
    expect(facts.costComplete).toBe(false);
    expect(facts.knownSchemes).toBe(4);
    expect(reports[2]!.costHeld).toBeNull(); // 300 units held before the statement begins
    expect(reports[2]!.sales[0]!.unknownUnits).toBe(100);
    expect(casHealth(reports, "2025-12-10").attention.map((a) => a.topic)).toContain("Cost records");
  });
});

describe("separate diversification measures", () => {
  const reports = reportsOf(MIXED);
  const facts = casHealth(reports, "2025-12-10").facts;
  const measures = diversificationMeasures(facts, overlapMatrix(reports));

  it("reports five measures on their own, and measures only what a statement holds", () => {
    expect(measures.map((m) => [m.key, m.status])).toEqual([
      ["scheme", "Measured"],
      ["amc", "Measured"],
      ["overlap", "Not assessed"],
      ["sector", "Not assessed"],
      ["marketCap", "Not assessed"],
    ]);
    expect(measures[2]!.value).toMatch(/Not calculated/);
    expect(overlapMatrix(reports)).toHaveLength(3); // ELSS, balanced advantage, index; never a scheme with itself
  });

  it("gives no points for how many schemes or fund houses are held", () => {
    const score = (lines: string[]) => {
      const h = casHealth(reportsOf(lines), "2025-12-10");
      return [h.earned, h.coverage];
    };
    const oneFolio = MIXED.slice(0, 11); // the SIP scheme alone
    expect(score(oneFolio)).toEqual(score(MIXED)); // four more holdings change nothing
    const conc = casHealth(reports, "2025-12-10").parts.find((p) => p.key === "concentration")!;
    expect([conc.points, conc.assessedMax, conc.status]).toEqual([null, 0, "Not assessed"]);
  });

  it("gives no diversification points for a spread across fund houses", () => {
    const part = casHealth(reports, "2025-12-10").parts.find((p) => p.key === "diversification")!;
    expect([part.points, part.assessedMax]).toEqual([null, 0]);
    expect(measures[1]!.note).toMatch(/does not show that the underlying stocks differ/);
  });

  it("states the thresholds and labels them as indicative", () => {
    expect(measures[0]!.threshold).toMatch(/40%.*60%/);
    expect(measures[1]!.threshold).toMatch(/50%.*75%/);
    expect(measures[2]!.threshold).toMatch(/20%.*50%/);
    expect(THRESHOLD_NOTE).toMatch(/indicative screening thresholds.*not universal industry standards/);
    const conc = casHealth(reports, "2025-12-10").parts.find((p) => p.key === "concentration")!;
    expect(conc.reason).toContain(THRESHOLD_NOTE);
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
    const thin = { earned: 3, coverage: 5, score: 60 };
    const message = reviewMessage(thin, ["SIP details", "SIP details", "Scheme concentration"]);
    expect(message).toBe(
      "Portfolio checkup: 3 of 5 assessed points, coverage 5%, preliminary score 60 / 100. Topics to discuss: SIP details, Scheme concentration.",
    );
    expect(reviewMessage({ earned: 43, coverage: 60, score: 72 }, ["KYC status"])).toBe(
      "Portfolio checkup: 43 of 60 assessed points, coverage 60%, score 72 / 100. Topics to discuss: KYC status.",
    );
    expect(reviewMessage({ earned: 0, coverage: 0, score: null }, [])).toBe(
      "Portfolio review requested. Topics to discuss: none.",
    );
    expect(reviewSchema.safeParse({ ...base, message }).success).toBe(true);
  });

  it("refuses a message carrying amounts or scheme names, and needs a mobile and consent", () => {
    expect(REVIEW_MESSAGE.test("Portfolio checkup: 3 of 5 assessed points, coverage 5%, preliminary score 60 / 100. Topics to discuss: Rs 500000 in ABC Fund.")).toBe(false);
    const message = reviewMessage({ earned: 3, coverage: 5, score: 60 }, ["Scheme concentration"]);
    expect(reviewSchema.safeParse({ ...base, message, mobile: "" }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...base, message, consent: false }).success).toBe(false);
  });
});
