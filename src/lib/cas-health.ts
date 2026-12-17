// The Finzen Portfolio Health Check: an educational observation built only from what a statement holds.
// A part that the statement cannot support is marked "Not assessed"; nothing here is assumed or invented,
// and nothing recommends buying, selling or switching a scheme.
import { KIND_LABEL, SIP_NOTE, type AssetKind, type CasScheme, type SchemeReport } from "./cas";

/** Points for each part; change the weights here. They add up to 100. */
export const HEALTH_WEIGHTS = {
  quality: 25,
  diversification: 20,
  allocation: 15,
  risk: 15,
  goals: 10,
  sip: 5,
  cost: 5,
  concentration: 5,
} as const;
export type HealthKey = keyof typeof HEALTH_WEIGHTS;

export const HEALTH_LABELS: Record<HealthKey, string> = {
  quality: "Fund quality",
  diversification: "Diversification and overlap",
  allocation: "Asset allocation",
  risk: "Risk and volatility",
  goals: "Goal suitability",
  sip: "SIP consistency",
  cost: "Cost efficiency",
  concentration: "Concentration risk",
};

export const HEALTH_BANDS = [
  { min: 85, label: "Strong portfolio health" },
  { min: 70, label: "Good, with improvement opportunities" },
  { min: 55, label: "Needs attention" },
  { min: 40, label: "Requires detailed review" },
  { min: 0, label: "Comprehensive review recommended" },
] as const;

export const HEALTH_LIMITS = {
  /** A recurring purchase counts as recent when an instalment went through within this many days of the statement date. It does not show that a mandate is active. */
  activeSipDays: 45,
  lapsedSipDays: 120,
  /** Share of the value in the largest scheme: above the first it is noted, above the second flagged for discussion. No points. */
  schemeShare: [0.4, 0.6],
  /** Share of the value with the largest fund house. */
  amcShare: [0.5, 0.75],
  /** Below this share of assessed points the score is shown as preliminary, without a band. */
  bandCoverage: 50,
  smallSip: 1000,
  staleDays: 90,
  /** Overlap between two schemes, in percent of holdings: below the first is low, from the second is high. */
  overlap: [20, 50],
} as const;

export type Confidence = "High" | "Medium" | "Low" | "None";
export type PartStatus = "Assessed" | "Partly assessed" | "Not assessed";
export type HealthPart = {
  key: HealthKey;
  label: string;
  max: number;
  /** Points the statement can support; 0 when the part is not assessed. */
  assessedMax: number;
  points: number | null;
  status: PartStatus;
  confidence: Confidence;
  reason: string;
  positives: string[];
  issues: string[];
  missing: string[];
};

const pct = (share: number) => `${Math.round(share * 100)}%`;
const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export type Plan = "Regular" | "Direct" | "Not stated";
export const planOf = (name: string): Plan =>
  /\bdir(ect)?\b/i.test(name) ? "Direct" : /\breg(ular)?\b/i.test(name) ? "Regular" : "Not stated";
/**
 * The plan as printed in the statement's scheme name. A distributor code on the folio is kept only as
 * supporting evidence: it never decides the plan on its own.
 */
export function planHeld(s: Pick<CasScheme, "name" | "viaDistributor">): { plan: Plan; support: string | null } {
  return {
    plan: planOf(s.name),
    support:
      s.viaDistributor === true
        ? "A distributor code is printed on this folio. That is consistent with a Regular plan but does not establish it."
        : s.viaDistributor === false
          ? "This folio is marked DIRECT in the statement. That is consistent with a Direct plan but does not establish it."
          : null,
  };
}

export type PlanCheck = {
  plan: Plan | "Unable to verify";
  status: "Verified" | "As printed, not verified" | "Not stated" | "Unable to verify";
  basis: string;
};
/**
 * Checks the plan against a scheme master entry matched by ISIN. `master` is undefined before any lookup,
 * null when the ISIN is not in the master, else the plan the master records (null when it records none).
 * Disagreement or silence is reported as such; nothing is guessed.
 */
export function verifyPlan(printed: Plan, master?: { plan: "Regular" | "Direct" | null } | null): PlanCheck {
  if (master === undefined)
    return printed === "Not stated"
      ? { plan: "Not stated", status: "Not stated", basis: "The scheme name in the statement does not state the plan, and it has not been checked against AMFI's scheme list." }
      : { plan: printed, status: "As printed, not verified", basis: "As printed in the statement's scheme name; not yet checked against AMFI's scheme list." };
  if (master === null)
    return printed === "Not stated"
      ? { plan: "Unable to verify", status: "Unable to verify", basis: "The statement does not state the plan and this ISIN is not in AMFI's scheme list." }
      : { plan: printed, status: "As printed, not verified", basis: "As printed in the statement's scheme name; this ISIN is not in AMFI's scheme list." };
  if (master.plan === null)
    return printed === "Not stated"
      ? { plan: "Unable to verify", status: "Unable to verify", basis: "Neither the statement nor AMFI's scheme list states the plan for this ISIN." }
      : { plan: printed, status: "As printed, not verified", basis: "As printed in the statement's scheme name; AMFI's scheme list records no plan for this ISIN." };
  if (printed !== "Not stated" && printed !== master.plan)
    return { plan: "Unable to verify", status: "Unable to verify", basis: `The statement prints ${printed} but AMFI's scheme list records ${master.plan} for this ISIN.` };
  return { plan: master.plan, status: "Verified", basis: "ISIN matched in AMFI's scheme list." };
}

export const SIP_STATUS = "Current SIP status not verified.";
export type SipFrequency = "Weekly" | "Fortnightly" | "Monthly" | "Quarterly" | "Irregular";
/** The usual gap between paid instalments, as an inference from past dates; null with fewer than three. */
export function sipFrequency(dates: readonly string[]): SipFrequency | null {
  const d = [...new Set(dates)].sort();
  if (d.length < 3) return null;
  const gaps = d.slice(1).map((x, i) => days(d[i] ?? x, x)).sort((a, b) => a - b);
  const mid = gaps[Math.floor(gaps.length / 2)] ?? 0;
  if (mid >= 5 && mid <= 9) return "Weekly";
  if (mid >= 12 && mid <= 17) return "Fortnightly";
  if (mid >= 25 && mid <= 35) return "Monthly";
  if (mid >= 85 && mid <= 97) return "Quarterly";
  return "Irregular";
}
export const optionOf = (name: string): "Growth" | "IDCW" | "Not stated" =>
  /idcw|dividend|payout|re-?invest/i.test(name)
    ? "IDCW"
    : /growth/i.test(name)
      ? "Growth"
      : "Not stated";

const CATEGORIES: readonly [RegExp, string][] = [
  [/elss|tax sav/i, "ELSS"],
  [/large\s*(&|and)\s*mid/i, "Large & Mid Cap"],
  [/small\s*cap/i, "Small Cap"],
  [/mid\s*cap/i, "Mid Cap"],
  [/large\s*cap|bluechip/i, "Large Cap"],
  [/flexi\s*cap/i, "Flexi Cap"],
  [/multi\s*asset/i, "Multi Asset Allocation"],
  [/multi\s*cap/i, "Multi Cap"],
  [/focused/i, "Focused"],
  [/balanced advantage|dynamic asset/i, "Balanced Advantage"],
  [/arbitrage/i, "Arbitrage"],
  [/equity savings/i, "Equity Savings"],
  [/aggressive hybrid|equity hybrid/i, "Aggressive Hybrid"],
  [/overnight/i, "Overnight"],
  [/liquid/i, "Liquid"],
  [/gold/i, "Gold"],
  [/silver/i, "Silver"],
  [/index|nifty|sensex/i, "Index"],
];
/** The category wording printed in the scheme's name, or null when the name carries none. */
export const categoryOf = (name: string): string | null =>
  CATEGORIES.find(([re]) => re.test(name))?.[1] ?? null;

export type PortfolioFacts = ReturnType<typeof portfolioFacts>;

/** Plain facts read off the statement; every later observation is built from these. */
export function portfolioFacts(reports: readonly SchemeReport[], today?: string) {
  const held = reports.filter((r) => r.scheme.value > 0);
  const total = held.reduce((s, r) => s + r.scheme.value, 0);
  const asOn = held.map((r) => r.scheme.asOn).filter(Boolean).sort().pop() ?? "";
  const firstDate =
    reports.map((r) => r.scheme.txns[0]?.date).filter((d): d is string => !!d).sort()[0] ?? "";
  const amcKnown = held.length > 0 && held.every((r) => r.scheme.amc);
  const amcTotals = new Map<string, number>();
  for (const r of held) amcTotals.set(r.scheme.amc, (amcTotals.get(r.scheme.amc) ?? 0) + r.scheme.value);
  // The same scheme held in two folios is one scheme for concentration.
  const schemeTotals = new Map<string, number>();
  for (const r of held) {
    const id = r.scheme.isin || r.scheme.name;
    schemeTotals.set(id, (schemeTotals.get(id) ?? 0) + r.scheme.value);
  }
  const withSip = held.filter((r) => r.sipDates.length > 0);
  const frequencies = new Map<string, number>();
  for (const r of withSip) {
    const fq = sipFrequency(r.sipDates) ?? "Too few instalments to infer";
    frequencies.set(fq, (frequencies.get(fq) ?? 0) + 1);
  }
  const plans = held.map((r) => planHeld(r.scheme).plan);
  const kindShare = (k: AssetKind) =>
    total > 0 ? held.filter((r) => r.kind === k).reduce((s, r) => s + r.scheme.value, 0) / total : 0;
  const mix = (Object.keys(KIND_LABEL) as AssetKind[])
    .map((kind) => ({ kind, label: KIND_LABEL[kind], share: kindShare(kind) }))
    .filter((m) => m.share > 0);
  const lastSip = held.map((r) => r.lastSip).filter((d): d is string => !!d).sort().pop() ?? null;
  const activeSips = held
    .filter((r) => r.lastSip && asOn && days(r.lastSip, asOn) <= HEALTH_LIMITS.activeSipDays)
    .map((r) => {
      const paid = r.scheme.txns.filter((t) => t.date === r.lastSip && t.units > 0).pop();
      return paid?.amount ?? 0;
    });
  const known = held.filter((r) => r.costHeld !== null);
  // A scheme held in two folios is one scheme here too, so it is never reported as two of a category.
  const sameCategory = new Map<string, Set<string>>();
  for (const r of held) {
    const c = categoryOf(r.scheme.name);
    if (c) sameCategory.set(c, (sameCategory.get(c) ?? new Set()).add(r.scheme.isin || r.scheme.name));
  }
  return {
    /** Distinct schemes; `holdings` counts a scheme once for each folio it sits in. */
    schemes: schemeTotals.size,
    holdings: held.length,
    total,
    asOn,
    firstDate,
    ageDays: today && asOn ? Math.max(0, days(asOn, today)) : null,
    amcs: amcKnown ? amcTotals.size : null,
    topAmcShare: amcKnown && total > 0 ? Math.max(...amcTotals.values()) / total : null,
    topSchemeShare: total > 0 ? Math.max(...schemeTotals.values()) / total : null,
    mix,
    lastSip,
    sipAgeDays: lastSip && asOn ? days(lastSip, asOn) : null,
    /** Holdings with SIP-labelled purchases in the statement, and how many such purchases were paid. */
    sipSchemes: withSip.length,
    sipInstalments: withSip.reduce((s, r) => s + r.sipDates.length, 0),
    /** Of those, holdings with an instalment shortly before the statement date. Not a mandate status. */
    recentSips: activeSips.length,
    smallSips: activeSips.filter((a) => a > 0 && a <= HEALTH_LIMITS.smallSip).length,
    /** Inferred from the gaps between past instalment dates. */
    sipFrequencies: [...frequencies.entries()].map(([label, count]) => ({ label, count })),
    /** Holdings with a SIP registration or cessation line printed in the statement. */
    sipRegistered: held.filter((r) => r.sipRegistered).length,
    sipCeased: held.filter((r) => r.sipCeased).length,
    missed: held.reduce((s, r) => s + r.missed, 0),
    repeatedSips: held.reduce((s, r) => s + r.duplicateSips, 0),
    kycOk: held.length > 0 && held.every((r) => r.scheme.kycOk),
    costComplete: held.length > 0 && known.length === held.length,
    knownSchemes: known.length,
    cost: known.reduce((s, r) => s + (r.costHeld ?? 0), 0),
    gain: known.reduce((s, r) => s + (r.gain ?? 0), 0),
    regular: plans.filter((p) => p === "Regular").length,
    direct: plans.filter((p) => p === "Direct").length,
    planNotStated: plans.filter((p) => p === "Not stated").length,
    /** Category wordings carried by two or more schemes. A name is not a measure of overlap. */
    sameCategory: [...sameCategory.entries()].filter(([, ids]) => ids.size > 1).map(([c]) => c),
  };
}

/** Shown wherever a threshold is used. */
export const THRESHOLD_NOTE =
  "These are indicative screening thresholds chosen by Finzen for this check, not universal industry standards.";
const p100 = (share: number) => `${Math.round(share * 100)}%`;
export const THRESHOLDS = {
  scheme: `Largest scheme above ${p100(HEALTH_LIMITS.schemeShare[0])} of the value is noted; above ${p100(HEALTH_LIMITS.schemeShare[1])} it is raised for discussion. It carries no points.`,
  amc: `Largest fund house above ${p100(HEALTH_LIMITS.amcShare[0])} of the value is noted; above ${p100(HEALTH_LIMITS.amcShare[1])} it is raised for discussion. It carries no points.`,
  overlap: `Below ${HEALTH_LIMITS.overlap[0]}% low, ${HEALTH_LIMITS.overlap[0]}% to under ${HEALTH_LIMITS.overlap[1]}% moderate, ${HEALTH_LIMITS.overlap[1]}% or more high. Worked out only from disclosed stock holdings of both schemes.`,
} as const;

type Draft = {
  /** Share of the part's weight that the statement can support, 0 to 1. */
  coverage: number;
  /** How much of the supported share is earned, 0 to 1. */
  fraction: number;
  confidence: Confidence;
  reason: string;
  positives?: string[];
  issues?: string[];
  missing?: string[];
};
const notAssessed = (reason: string, missing: string[], issues: string[] = []): Draft => ({
  coverage: 0,
  fraction: 0,
  confidence: "None",
  reason,
  missing,
  issues,
});
const step = (value: number, [full, part]: readonly [number, number], low: number) =>
  value <= full ? 1 : value <= part ? 0.6 : low;

const ASSESS: Record<HealthKey, (f: PortfolioFacts) => Draft> = {
  quality: () =>
    notAssessed(
      "A statement shows what you hold, not how each fund has done. Published NAV history can add returns and volatility in section 5, but a quality score also needs each fund compared with its benchmark and category, its costs and its manager history. That data is not connected, so fund quality is not scored.",
      [
        "Rolling returns against the benchmark and the scheme category",
        "Risk measures such as standard deviation, Sharpe ratio and maximum drawdown",
        "Fund manager tenure, strategy and portfolio disclosures",
      ],
    ),
  diversification: (f) => {
    const missing = ["Stock-level holdings of each scheme, needed to measure overlap between schemes"];
    const similar = f.sameCategory.length
      ? [
          `Two or more schemes carry the same category wording (${f.sameCategory.join(", ")}). Whether they hold the same stocks cannot be told from a statement.`,
        ]
      : [];
    return notAssessed(
      f.schemes < 2
        ? "With one scheme in the statement there is nothing to compare. How diversified that scheme is inside depends on its own holdings."
        : "Diversification is about what the schemes hold underneath: stocks, sectors and company sizes. A statement does not carry those holdings, so this part is not scored. The number of fund houses is shown under Concentration risk and says nothing about the underlying holdings.",
      [...missing, "Sector and market-cap allocation of each scheme"],
      similar,
    );
  },
  allocation: (f) =>
    notAssessed(
      `Your holdings are ${f.mix.map((m) => `${m.label} ${pct(m.share)}`).join(", ") || "not valued in this statement"}, going by scheme names. Whether that mix suits you depends on your goals, time horizon and risk profile, which a statement does not hold.`,
      ["Your goals, time horizons and risk profile", "Money held outside this statement"],
    ),
  risk: () =>
    notAssessed(
      "Section 5 can show each scheme's standard deviation and drawdown from published NAVs. Whether that level of risk suits you depends on your risk profile, and a debt scheme is not assumed to be low risk without its credit quality and duration, so this part is not scored.",
      [
        "Your risk profile, and the downside capture of each scheme against its benchmark",
        "Credit quality and duration of debt schemes",
      ],
    ),
  goals: () =>
    notAssessed(
      "A statement does not say what each investment is for, so its fit with your goals cannot be judged.",
      ["The goal, amount and date each investment is meant for"],
    ),
  sip: (f) => {
    if (f.sipAgeDays === null)
      return notAssessed("No SIP instalment appears in the period this statement covers.", [
        "SIP instalments, if any, outside the statement period",
      ]);
    const recent = f.sipAgeDays <= HEALTH_LIMITS.activeSipDays;
    const recency = recent ? 3 : f.sipAgeDays <= HEALTH_LIMITS.lapsedSipDays ? 2 : 1;
    const onTime = f.missed === 0 ? 2 : f.missed <= 2 ? 1 : 0;
    const last = `The latest recurring purchase in the statement is ${plural(f.sipAgeDays, "day")} before the statement date.`;
    const unpaid = `${plural(f.missed, "instalment")} ${f.missed === 1 ? "was" : "were"} not paid in the last 12 months.`;
    return {
      coverage: 1,
      fraction: (recency + onTime) / 5,
      confidence: "Medium",
      reason: `Scored on past recurring purchases only: how recent the latest one is (within ${HEALTH_LIMITS.activeSipDays} days, within ${HEALTH_LIMITS.lapsedSipDays} days, or older) and unpaid instalments in the last 12 months. ${SIP_STATUS} A statement lists past purchases; it does not show whether a mandate is active today.`,
      positives: [
        ...(recent ? [last] : []),
        ...(f.missed === 0 ? ["No unpaid instalments in the last 12 months."] : []),
      ],
      issues: [...(recent ? [] : [last]), ...(f.missed > 0 ? [unpaid] : [])],
      missing: ["Confirmation of each SIP mandate's present status from the fund house or your bank"],
    };
  },
  cost: (f) =>
    notAssessed(
      `Expense ratios are not printed in a statement. As a fact read from the statement, ${plural(f.regular, "holding")} ${f.regular === 1 ? "is" : "are"} in the Regular plan and ${f.direct} in the Direct plan${f.planNotStated ? `; the plan of ${f.planNotStated} is not printed` : ""}.`,
      ["The expense ratio of the plan you hold in each scheme"],
    ),
  concentration: (f) => {
    if (f.schemes < 2 || f.topSchemeShare === null)
      return notAssessed(
        "With one scheme in the statement, concentration depends on what that scheme itself holds.",
        ["Stock and sector holdings of the scheme"],
      );
    // Not scored: a scheme-level share depends on how many schemes are held, so points here would reward
    // holding more schemes. Real concentration is in the stocks and sectors underneath.
    const raiseAt = HEALTH_LIMITS.schemeShare[1];
    const text = `Scheme concentration: your largest scheme holds ${pct(f.topSchemeShare)} of the value.`;
    const amc = f.topAmcShare !== null && f.amcs !== null;
    const house = amc
      ? `Fund-house concentration: your money is with ${plural(f.amcs ?? 0, "fund house")}; the largest holds ${pct(f.topAmcShare ?? 0)} of the value.`
      : "";
    const raised = [
      ...(f.topSchemeShare > raiseAt ? [text] : []),
      ...(amc && (f.topAmcShare ?? 0) > HEALTH_LIMITS.amcShare[1] ? [house] : []),
    ];
    return {
      coverage: 0,
      fraction: 0,
      confidence: "None",
      reason: `Not scored. ${text} ${house} These two figures are observations only: the share of one scheme depends on how many schemes you hold, and one scheme can itself be widely spread, so points for them would reward or penalise the number of schemes. Concentration risk is scored only from the stocks and sectors the schemes hold. ${THRESHOLDS.scheme} ${THRESHOLDS.amc} ${THRESHOLD_NOTE}`,
      issues: raised,
      missing: ["Stock and sector concentration inside each scheme"],
    };
  },
};

export type Attention = { topic: string; text: string };
export type Health = {
  /** Points earned on the assessed parts: the primary result, read against `coverage`. */
  earned: number;
  /** The same result scaled to 100, secondary and preliminary on thin coverage; null when nothing could be assessed. */
  score: number | null;
  /** Points out of 100 that the statement could support. */
  coverage: number;
  band: string | null;
  parts: HealthPart[];
  working: string[];
  attention: Attention[];
  sipNote: string | null;
  facts: PortfolioFacts;
};

/** The health score with its parts, three things working well and up to five that need attention. */
export function casHealth(reports: readonly SchemeReport[], today?: string): Health {
  const facts = portfolioFacts(reports, today);
  const parts = (Object.keys(HEALTH_WEIGHTS) as HealthKey[]).map((key): HealthPart => {
    const max = HEALTH_WEIGHTS[key];
    const d = facts.schemes === 0 ? notAssessed("No holdings were found in this statement.", []) : ASSESS[key](facts);
    const assessedMax = Math.round(max * d.coverage);
    return {
      key,
      label: HEALTH_LABELS[key],
      max,
      assessedMax,
      points: assessedMax > 0 ? Math.round(d.fraction * assessedMax) : null,
      status: assessedMax === 0 ? "Not assessed" : assessedMax < max ? "Partly assessed" : "Assessed",
      confidence: d.confidence,
      reason: d.reason,
      positives: d.positives ?? [],
      issues: d.issues ?? [],
      missing: d.missing ?? [],
    };
  });
  const coverage = parts.reduce((s, p) => s + p.assessedMax, 0);
  const earned = parts.reduce((s, p) => s + (p.points ?? 0), 0);
  const score = coverage > 0 ? Math.round((earned / coverage) * 100) : null;
  const band =
    score !== null && coverage >= HEALTH_LIMITS.bandCoverage
      ? (HEALTH_BANDS.find((b) => score >= b.min)?.label ?? null)
      : null;

  const working = [
    ...(facts.kycOk ? ["KYC shows as OK on every folio."] : []),
    ...parts.flatMap((p) => p.positives),
    ...(facts.costComplete
      ? ["The statement covers every purchase of the units you hold, so cost and gain figures are complete."]
      : []),
    ...(facts.mix.length > 1
      ? [`Your holdings cover ${facts.mix.length} asset types (${facts.mix.map((m) => m.label).join(", ")}), going by scheme names.`]
      : []),
  ].slice(0, 3);

  const part = (key: HealthKey) => parts.find((p) => p.key === key);
  const attention: Attention[] = [];
  const add = (topic: string, text: string | undefined) => {
    if (text) attention.push({ topic, text });
  };
  if (facts.schemes > 0 && !facts.kycOk)
    add("KYC status", "KYC does not show as OK on every folio. This can hold up future transactions.");
  for (const text of part("sip")?.issues ?? []) add("SIP details", text);
  if (facts.repeatedSips > 0) add("SIP details", SIP_NOTE);
  for (const text of part("concentration")?.issues ?? [])
    add(/^Fund-house/.test(text) ? "Fund house concentration" : "Scheme concentration", text);
  for (const text of part("diversification")?.issues ?? []) add("Similar schemes", text);
  if (facts.ageDays !== null && facts.ageDays > HEALTH_LIMITS.staleDays)
    add("Statement date", `This statement was valued ${facts.ageDays} days ago. A newer one gives a current picture.`);
  if (facts.schemes > 0 && !facts.costComplete)
    add("Cost records", "Some units were bought before this statement begins, so cost and gain figures are incomplete.");
  if (facts.schemes > 0)
    add("Fund quality and overlap", "Fund quality, overlap between schemes, costs and risk measures could not be assessed from a statement alone.");

  return {
    earned,
    score,
    coverage,
    band,
    parts,
    working,
    attention: attention.slice(0, 5),
    sipNote: facts.repeatedSips > 0 ? SIP_NOTE : null,
    facts,
  };
}

export const QUALITY_LABELS = [
  "Strong fundamentals",
  "Satisfactory",
  "Requires monitoring",
  "Underperformance to investigate",
  "Insufficient data",
] as const;
export type QualityLabel = (typeof QUALITY_LABELS)[number];

/** What a quality assessment of one fund rests on, and where each measure has to come from. */
export const QUALITY_MEASURES: readonly { name: string; needs: "nav" | "benchmark" | "rate" | "factsheet" }[] = [
  { name: "1, 3, 5 and 7-year rolling returns", needs: "nav" },
  { name: "Standard deviation", needs: "nav" },
  { name: "Maximum drawdown", needs: "nav" },
  { name: "Performance against its benchmark", needs: "benchmark" },
  { name: "Performance against its scheme category", needs: "benchmark" },
  { name: "Downside capture", needs: "benchmark" },
  { name: "Sharpe ratio", needs: "rate" },
  { name: "Sortino ratio", needs: "rate" },
  { name: "Fund manager tenure and changes", needs: "factsheet" },
  { name: "Investment strategy consistency", needs: "factsheet" },
  { name: "Portfolio concentration", needs: "factsheet" },
  { name: "Sector allocation", needs: "factsheet" },
  { name: "Market-cap allocation", needs: "factsheet" },
  { name: "Expense ratio of the plan held", needs: "factsheet" },
  { name: "Overlap with your other funds", needs: "factsheet" },
];
export const MEASURE_NEEDS = {
  nav: "Needs the fund's published NAV history.",
  benchmark: "Cannot be assessed: no benchmark or category data source is connected.",
  rate: "Cannot be assessed: needs a risk-free rate from a published source.",
  factsheet: "Cannot be assessed: needs the fund's factsheet and portfolio disclosure.",
} as const;

export type FundAssessment = {
  id: string;
  isin: string;
  name: string;
  amc: string;
  category: string | null;
  plan: Plan;
  /** Supporting evidence from the folio (a distributor code or a DIRECT mark); never the basis of the plan. */
  planSupport: string | null;
  option: ReturnType<typeof optionOf>;
  share: number;
  /** First purchase in the statement; null when units were held before it begins. */
  heldSince: string | null;
  /** The investor's own yearly return on this scheme from their cash flows; not a measure of fund quality. */
  ownReturn: number | null;
  label: QualityLabel;
  reason: string;
};

/**
 * One entry for each scheme already held. Without fund data every scheme is "Insufficient data":
 * a label is never worked out from the investor's own return or from a short period.
 */
export function fundQuality(reports: readonly SchemeReport[]): FundAssessment[] {
  const held = reports.filter((r) => r.scheme.value > 0);
  const total = held.reduce((s, r) => s + r.scheme.value, 0);
  return held.map((r) => ({
    id: `${r.scheme.folio}|${r.scheme.isin}`,
    isin: r.scheme.isin,
    name: r.scheme.name,
    amc: r.scheme.amc,
    category: categoryOf(r.scheme.name),
    plan: planHeld(r.scheme).plan,
    planSupport: planHeld(r.scheme).support,
    option: optionOf(r.scheme.name),
    share: total > 0 ? r.scheme.value / total : 0,
    heldSince: r.scheme.openingUnits > 0 ? null : (r.scheme.txns.find((t) => t.units > 0)?.date ?? null),
    ownReturn: r.xirr,
    label: "Insufficient data",
    reason: "A label needs the fund compared with its benchmark and scheme category over several years, together with its costs and portfolio. That data is not connected, so no label is given.",
  }));
}

export type FundHolding = { name: string; weight: number };
export type FundDisclosure = { asOn: string; holdings: readonly FundHolding[] };
export type OverlapClass = "LOW OVERLAP" | "MODERATE OVERLAP" | "HIGH OVERLAP";
export const OVERLAP_TEXT: Record<OverlapClass, string> = {
  "LOW OVERLAP": "Distinct investment exposure.",
  "MODERATE OVERLAP": "Some common holdings, but potentially different investment approaches.",
  "HIGH OVERLAP": "Substantial similarity requiring review.",
};

/** Overlap of two disclosed portfolios: the weight they hold in common, in percent. */
export function overlapPct(a: readonly FundHolding[], b: readonly FundHolding[]): number {
  const other = new Map(b.map((h) => [h.name.trim().toLowerCase(), h.weight]));
  return a.reduce((s, h) => s + Math.min(h.weight, other.get(h.name.trim().toLowerCase()) ?? 0), 0);
}
export const overlapClass = (percent: number): OverlapClass =>
  percent < HEALTH_LIMITS.overlap[0]
    ? "LOW OVERLAP"
    : percent < HEALTH_LIMITS.overlap[1]
      ? "MODERATE OVERLAP"
      : "HIGH OVERLAP";

export type OverlapPair = {
  a: string;
  b: string;
} & (
  | { status: "incomplete" }
  | { status: "done"; percent: number; cls: OverlapClass; common: number; shared: string[]; asOn: string }
);

/**
 * Every pair of equity and hybrid schemes held. A pair is measured only from disclosed holdings of both
 * schemes (keyed by ISIN); otherwise it is "incomplete". Names and categories are never used to measure overlap.
 */
export function overlapMatrix(
  reports: readonly SchemeReport[],
  disclosures: ReadonlyMap<string, FundDisclosure> = new Map(),
): OverlapPair[] {
  const seen = new Set<string>();
  // One entry for each scheme: the same scheme in two folios is not compared with itself.
  const held = reports.filter((r) => {
    if (r.scheme.value <= 0 || (r.kind !== "equity" && r.kind !== "hybrid")) return false;
    const id = r.scheme.isin || r.scheme.name;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const pairs: OverlapPair[] = [];
  held.forEach((x, i) => {
    for (const y of held.slice(i + 1)) {
      const dx = disclosures.get(x.scheme.isin);
      const dy = disclosures.get(y.scheme.isin);
      const names = { a: x.scheme.name, b: y.scheme.name };
      if (!dx || !dy) {
        pairs.push({ ...names, status: "incomplete" });
        continue;
      }
      const percent = overlapPct(dx.holdings, dy.holdings);
      const inY = new Set(dy.holdings.map((h) => h.name.trim().toLowerCase()));
      const shared = [...dx.holdings]
        .filter((h) => inY.has(h.name.trim().toLowerCase()))
        .sort((p, q) => q.weight - p.weight);
      pairs.push({
        ...names,
        status: "done",
        percent,
        cls: overlapClass(percent),
        common: shared.length,
        shared: shared.slice(0, 5).map((h) => h.name),
        asOn: dx.asOn < dy.asOn ? dx.asOn : dy.asOn,
      });
    }
  });
  return pairs;
}

export type DiversificationMeasure = {
  key: "scheme" | "amc" | "overlap" | "sector" | "marketCap";
  name: string;
  status: "Measured" | "Not assessed";
  value: string;
  /** The screening threshold used, when there is one. */
  threshold: string | null;
  note: string;
};

/**
 * Five separate measures. Each stands alone: the fund-house figure is never used as a stand-in for
 * what the schemes hold, and stock overlap is given only when holdings of every pair were disclosed.
 */
export function diversificationMeasures(f: PortfolioFacts, pairs: readonly OverlapPair[]): DiversificationMeasure[] {
  const done = pairs.filter((x): x is Extract<OverlapPair, { status: "done" }> => x.status === "done");
  const complete = pairs.length > 0 && done.length === pairs.length;
  const needs = "Needs each scheme's published portfolio disclosure, which a statement does not carry.";
  return [
    {
      key: "scheme",
      name: "Scheme concentration",
      status: f.topSchemeShare !== null && f.schemes > 1 ? "Measured" : "Not assessed",
      value:
        f.topSchemeShare !== null && f.schemes > 1
          ? `Largest scheme: ${pct(f.topSchemeShare)} of the value`
          : "One scheme in the statement; nothing to compare",
      threshold: THRESHOLDS.scheme,
      note: "Source: value of each holding in your statement.",
    },
    {
      key: "amc",
      name: "Fund-house concentration",
      status: f.topAmcShare !== null ? "Measured" : "Not assessed",
      value:
        f.topAmcShare !== null && f.amcs !== null
          ? `${plural(f.amcs, "fund house")}; the largest holds ${pct(f.topAmcShare)} of the value`
          : "Fund houses could not be read from this statement",
      threshold: THRESHOLDS.amc,
      note: "Source: your statement. Holding schemes from several fund houses does not show that the underlying stocks differ.",
    },
    {
      key: "overlap",
      name: "Stock overlap between schemes",
      status: complete ? "Measured" : "Not assessed",
      value: complete
        ? `Highest overlap between two schemes: ${Math.max(...done.map((x) => x.percent)).toFixed(1)}%`
        : pairs.length === 0
          ? "Fewer than two equity or hybrid schemes to compare"
          : "Not calculated: stock holdings of the schemes are not available",
      threshold: THRESHOLDS.overlap,
      note: complete ? `Holdings as on ${done.map((x) => x.asOn).sort()[0] ?? ""}.` : needs,
    },
    {
      key: "sector",
      name: "Sector allocation",
      status: "Not assessed",
      value: "Not available",
      threshold: null,
      note: needs,
    },
    {
      key: "marketCap",
      name: "Market-cap allocation",
      status: "Not assessed",
      value: "Not available",
      threshold: null,
      note: `${needs} A category word in a scheme name is not a measure of its large, mid and small-cap holdings.`,
    },
  ];
}

/** The line sent with a review request: points earned, coverage and topic names only; never statement data. */
export const REVIEW_MESSAGE =
  /^Portfolio (checkup: \d{1,3} of \d{1,3} assessed points, coverage \d{1,3}%, (preliminary )?score \d{1,3} \/ 100|review requested)\. Topics to discuss: [A-Za-z ,]{1,300}\.( Educational updates: yes\.)?$/;
/** `updates` is the separate, optional agreement to receive educational updates. */
export function reviewMessage(
  h: Pick<Health, "score" | "earned" | "coverage">,
  topics: readonly string[],
  updates = false,
): string {
  const head =
    h.score === null
      ? "Portfolio review requested"
      : `Portfolio checkup: ${h.earned} of ${h.coverage} assessed points, coverage ${h.coverage}%, ${h.coverage < HEALTH_LIMITS.bandCoverage ? "preliminary " : ""}score ${h.score} / 100`;
  return `${head}. Topics to discuss: ${[...new Set(topics)].join(", ") || "none"}.${updates ? " Educational updates: yes." : ""}`;
}
