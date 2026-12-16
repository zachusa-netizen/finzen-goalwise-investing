// The plain-English layer over the Portfolio Health Check: explanations, personalised observations and the
// model of the downloadable report. Everything is built from the Health object and the scheme list already
// worked out. No figure is new, nothing is scored here, and no text tells the investor to buy, sell or switch.
import { SIP_NOTE, type SchemeReport } from "./cas";
import {
  diversificationMeasures,
  fundQuality,
  HEALTH_LIMITS,
  overlapMatrix,
  SIP_STATUS,
  THRESHOLD_NOTE,
  verifyPlan,
  type DiversificationMeasure,
  type Health,
  type HealthKey,
  type PartStatus,
  type PortfolioFacts,
} from "./cas-health";
import { inr } from "./finance";
import type { NavMeasures } from "./nav-metrics";

export const day = (iso: string) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";
const pct = (share: number) => `${Math.round(share * 100)}%`;
const rate = (n: number) => `${n.toFixed(1)}%`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export type Explanation = { means: string; matters?: string };
type ExplainKey =
  | HealthKey
  | DiversificationMeasure["key"]
  | "coverage"
  | "rolling"
  | "volatility"
  | "drawdown"
  | "plan"
  | "ownReturn";

/** "What this means" and "Why it matters" for every section of the report. */
export const EXPLAIN: Record<ExplainKey, Explanation> = {
  coverage: {
    means:
      "Assessment coverage is the share of the 100 points that this statement could support. Parts without supporting data are left out. They are not counted as zero and are not treated as weak.",
    matters:
      "A result built on a small share of the points describes only that small share, however high or low it looks.",
  },
  quality: {
    means:
      "Fund quality looks at how a scheme has behaved over several years next to its benchmark and to similar schemes, together with its costs and how it is managed.",
    matters:
      "One strong or weak year says little. A fair view needs long periods and like-for-like comparisons, which a statement does not carry.",
  },
  diversification: {
    means:
      "Diversification is about what your schemes own underneath: the companies, sectors and company sizes.",
    matters:
      "Different mutual funds can hold the same companies or sectors. Looking at the underlying holdings helps determine whether multiple schemes genuinely diversify your investments.",
  },
  allocation: {
    means:
      "Asset allocation is how your money is divided between equity, debt, hybrid and other funds. Here it is estimated from scheme names.",
    matters:
      "The mix shapes how much the value may rise and fall. Whether a mix suits you depends on your goals, time horizon and risk profile.",
  },
  risk: {
    means: "Risk and volatility describe how much a scheme's value has moved up and down in the past.",
    matters:
      "Larger swings can be harder to stay invested through. Past movement helps illustrate risk but does not predict future falls.",
  },
  goals: {
    means:
      "Goal suitability asks whether each investment matches what it is meant for and when the money is needed.",
    matters: "The same scheme can fit a goal many years away and be unsuitable for money needed soon.",
  },
  sip: {
    means:
      "Recurring purchases in your statement suggest an investment pattern. However, transaction history alone cannot confirm that your SIP mandates are currently active.",
    matters:
      "Investing at regular intervals spreads purchases over time. Only the fund house or your bank can confirm what is running today.",
  },
  cost: {
    means:
      "Mutual fund expenses affect the amount of return retained by investors over time. A proper comparison needs the applicable plan, expense ratio and relevant category context.",
    matters:
      "Every scheme has a Regular Plan, whose expense ratio includes distributor commission, and a Direct Plan with a lower expense ratio. Knowing the plan you hold and its expense ratio shows what you pay.",
  },
  concentration: {
    means: "Concentration is how much of your money depends on a small number of holdings.",
    matters:
      "Real concentration sits in the stocks and sectors inside the schemes, so the scheme and fund-house figures are shown as observations and carry no points.",
  },
  scheme: {
    means:
      "This shows how much of your portfolio's value sits in your largest mutual fund scheme. A large share does not automatically mean the portfolio is unsuitable, but it makes it important to understand the underlying investments and whether the schemes overlap.",
  },
  amc: {
    means:
      "This indicates how much of your portfolio is invested through a particular mutual fund company. It is useful to understand, but it does not independently establish portfolio risk.",
  },
  overlap: {
    means:
      "Different mutual funds can hold the same companies or sectors. Looking at the underlying holdings helps determine whether multiple schemes genuinely diversify your investments.",
  },
  sector: {
    means:
      "Sector allocation shows how much of the underlying holdings sits in industries such as banking, technology or healthcare.",
    matters: "A portfolio leaning on one sector moves closely with that sector.",
  },
  marketCap: {
    means:
      "Market-cap allocation shows the split between large, mid-sized and small companies in the underlying holdings.",
    matters: "Smaller companies have historically moved more sharply in both directions than large ones.",
  },
  rolling: {
    means:
      "Rolling returns show how a fund performed across multiple overlapping investment periods. They help illustrate consistency rather than relying on one starting and ending date.",
  },
  volatility: {
    means:
      "Standard deviation measures how widely a fund's returns have varied around their average. A higher figure means the value has moved up and down more. It describes the past and does not predict future movement.",
  },
  drawdown: {
    means:
      "This measures the largest historical fall from a previous peak during the period examined. It helps illustrate historical downside risk, but does not predict future losses.",
  },
  plan: {
    means:
      "Each scheme is offered as a Regular Plan, whose expense ratio includes distributor commission, and a Direct Plan, which has a lower expense ratio and no distributor commission. The report states the plan you already hold.",
  },
  ownReturn: {
    means:
      "XIRR is the yearly rate of return on your own purchases and sales in a scheme. It depends on when you invested, so it describes your experience and is not a measure of the fund's quality.",
  },
};

export type ScoreSummary = {
  /** "5 of 5", or a dash when nothing could be assessed. */
  big: string;
  earned: string;
  coverage: string;
  /** Coverage as a share, 0 to 1, for the bar. */
  covered: number;
  unassessed: string;
  scaled: string | null;
  caution: string;
};

/** The score in words. The scaled figure is always secondary, and unreliable below the band coverage. */
export function scoreSummary(h: Pick<Health, "earned" | "coverage" | "score" | "band">): ScoreSummary {
  const none = h.score === null;
  const preliminary = !none && h.band === null;
  return {
    big: none ? "–" : `${h.earned} of ${h.coverage}`,
    earned: none ? "No points could be assessed" : `${h.earned} of ${h.coverage} assessable points earned`,
    coverage: `Assessment coverage: ${h.coverage}%`,
    covered: h.coverage / 100,
    unassessed: none
      ? "None of the assessment could be completed from this statement because supporting data is unavailable."
      : `${100 - h.coverage}% of the assessment remains unassessed because supporting data is unavailable. Unassessed parts are left out; they are not counted as zero.`,
    scaled: none ? null : `${preliminary ? "Preliminary score" : "Score"}, scaled to 100: ${h.score} / 100`,
    caution: none
      ? "No score is shown. Missing data is not evidence of a weak portfolio."
      : preliminary
        ? `With ${h.coverage}% coverage, the preliminary scaled score is not a reliable overall measure of portfolio health. No health band is given until at least ${HEALTH_LIMITS.bandCoverage} of the 100 points can be assessed.`
        : (h.band ?? ""),
  };
}

export type ObservationGroup = "positive" | "attention" | "review";
export const GROUPS: Record<ObservationGroup, { title: string; lead: string; empty: string }> = {
  positive: {
    title: "What looks positive",
    lead: "Supported by the data in your statement.",
    empty: "Nothing could be confirmed as a strength from this statement alone.",
  },
  attention: {
    title: "What deserves attention",
    lead: "Observations and data limits found in your statement.",
    empty: "Nothing in the statement stood out for attention.",
  },
  review: {
    title: "What needs a closer review",
    lead: "Important areas that cannot yet be assessed reliably.",
    empty: "Nothing further was identified.",
  },
};
export const GROUP_ORDER = ["positive", "attention", "review"] as const;

export type Observation = {
  key: string;
  group: ObservationGroup;
  title: string;
  /** What the report found. */
  found: string;
  /** Why an investor might care. */
  why: string;
  /** What additional information or review could clarify it. */
  clarify: string;
};

/** Observations worked out from the statement's own facts; none is fixed text about a particular portfolio. */
export function observations(h: Health): Observation[] {
  const f = h.facts;
  if (f.schemes === 0) return [];
  const out: Observation[] = [];
  const add = (group: ObservationGroup, key: string, title: string, found: string, why: string, clarify: string) =>
    out.push({ key, group, title, found, why, clarify });
  const kycWhy = "Purchases, redemptions and other requests can be held up when KYC is incomplete.";

  if (f.kycOk)
    add("positive", "kyc", "KYC status", "KYC shows as OK on every folio in the statement.", kycWhy,
      "Nothing further is needed here unless your details have changed since the statement date.");
  else
    add("attention", "kyc", "KYC status", "KYC does not show as OK on every folio in the statement.", kycWhy,
      "The fund house or a KYC registration agency can confirm what is pending on the folio.");

  if (f.costComplete)
    add("positive", "cost-records", "Cost records",
      `The statement covers every purchase of the units you hold: invested amount ${inr(f.cost)}, unrealised ${f.gain < 0 ? "loss" : "gain"} ${inr(Math.abs(f.gain))}.`,
      "Complete cost records allow gains, yearly returns and capital-gains estimates to be worked out for every holding. Past performance may or may not be sustained in future.",
      "A review can set these figures against your goals and the time you have for each.");
  else
    add("attention", "cost-records", "Cost records",
      `Cost records are incomplete: cost is known for ${f.knownSchemes} of ${plural(f.holdings, "holding")}, so the total invested amount and the overall unrealised gain or loss cannot be confirmed.`,
      "Without the full purchase history, gains, yearly returns and capital-gains estimates cover only part of the portfolio.",
      "A statement requested from the date of your first investment would complete these figures.");

  if (f.sipAgeDays !== null) {
    const steady = f.sipAgeDays <= HEALTH_LIMITS.activeSipDays && f.missed === 0;
    add(steady ? "positive" : "attention", "sip", "Recurring purchases (SIP)",
      `Recurring purchases are visible: ${plural(f.sipInstalments, "SIP-labelled purchase")} in ${plural(f.sipSchemes, "holding")}, the latest ${plural(f.sipAgeDays, "day")} before the statement date. ${
        f.missed === 0
          ? "No instalment went unpaid in the last 12 months."
          : `${plural(f.missed, "instalment")} ${f.missed === 1 ? "was" : "were"} not paid in the last 12 months.`
      } ${SIP_STATUS}`,
      "Investing at regular intervals spreads purchases over time. A statement lists past purchases only, so it cannot show whether a mandate is active today.",
      "The fund house or your bank can confirm which SIP mandates are currently active, with their amounts and dates.");
  }
  if (f.repeatedSips > 0)
    add("attention", "sip-repeat", "SIP instalment numbers", SIP_NOTE,
      "A repeated instalment number can mean two separate SIPs in one scheme, or one entry printed twice.",
      "Your SIP registration details with the fund house would confirm which it is.");

  const mix = f.mix.map((m) => `${m.label} ${pct(m.share)}`).join(", ");
  if (f.mix.length > 1)
    add("positive", "mix", "Asset mix",
      `Your holdings span ${f.mix.length} asset types (${mix}), estimated from scheme names.`,
      "Asset types tend to behave differently from one another, which shapes how the portfolio's value moves.",
      "Whether this mix suits you depends on your goals, time horizon and risk profile, which a statement does not hold.");

  const spread = `${plural(f.schemes, "scheme")}${f.amcs === null ? "" : ` across ${plural(f.amcs, "fund house")}`}`;
  if (f.schemes > 1 && f.topSchemeShare !== null && f.topSchemeShare > HEALTH_LIMITS.schemeShare[1])
    add("attention", "scheme", "Scheme concentration",
      `The largest scheme represents approximately ${pct(f.topSchemeShare)} of the portfolio, which has ${spread}.`,
      "A large share in one scheme does not automatically mean the portfolio is unsuitable, but more of the outcome then depends on what that one scheme holds.",
      "That scheme's published portfolio would show how widely it is spread across stocks and sectors, and whether it overlaps with your other schemes.");
  if (f.schemes > 1 && f.topAmcShare !== null && f.topAmcShare > HEALTH_LIMITS.amcShare[1])
    add("attention", "amc", "Fund-house concentration",
      `The largest fund house holds approximately ${pct(f.topAmcShare)} of the portfolio.`,
      "It shows how much is invested through one mutual fund company. It is useful to understand, but it does not independently establish portfolio risk.",
      "The holdings of the schemes underneath show more than the name of the fund house does.");
  if (f.sameCategory.length > 0)
    add("attention", "category", "Similar scheme categories",
      `Two or more schemes carry the same category wording in their names (${f.sameCategory.join(", ")}).`,
      "Schemes of one category may hold similar companies, though names alone do not show it.",
      "Comparing the published holdings of those schemes would show how much they have in common.");
  if (f.ageDays !== null && f.ageDays > HEALTH_LIMITS.staleDays)
    add("attention", "stale", "Statement date", `This statement was valued ${f.ageDays} days ago.`,
      "Values, holdings and SIP records may have changed since then.",
      "A newer statement gives a current picture.");

  add("review", "overlap", "Stock and sector overlap",
    f.schemes > 1
      ? "Underlying stock and sector overlap between your schemes cannot currently be established."
      : "How widely your scheme is spread across stocks and sectors cannot be established from a statement.",
    EXPLAIN.overlap.means,
    "Each scheme's published portfolio disclosure, compared side by side.");
  add("review", "quality", "Fund quality and risk",
    "Fund quality and risk have not been scored: a statement shows what you hold, not how each fund has done against its benchmark and similar schemes.",
    "One period of returns says little about a fund. A fair view needs several years, like-for-like comparisons and the fund's risk measures.",
    "Rolling returns against the benchmark and the scheme category, risk measures and the fund's portfolio disclosures.");
  add("review", "cost", "Costs",
    `Cost efficiency cannot be assessed because expense ratios are not printed in a statement. Going by scheme names, ${plural(f.regular, "holding")} ${f.regular === 1 ? "is" : "are"} in the Regular plan and ${f.direct} in the Direct plan${f.planNotStated ? `; the plan of ${f.planNotStated} is not printed` : ""}.`,
    EXPLAIN.cost.means,
    "The expense ratio of the plan you hold in each scheme, from the fund house's factsheet, read alongside its category.");
  add("review", "goals", "Goals and asset mix",
    f.mix.length > 1
      ? "Whether your investments suit your goals cannot be judged from a statement."
      : `All holdings in the statement are ${f.mix[0]?.label ?? "of one type"}, going by scheme names. Whether that suits your goals cannot be judged from a statement.`,
    EXPLAIN.goals.matters ?? "",
    "Your goals, the amount and date for each, your risk profile and money held outside this statement.");
  return out;
}

export const groupObservations = (list: readonly Observation[]) =>
  Object.fromEntries(GROUP_ORDER.map((g) => [g, list.filter((o) => o.group === g)])) as Record<
    ObservationGroup,
    Observation[]
  >;

export type Labelled = { label: string; value: string };

/** The headline facts of the executive summary. */
export function overviewFacts(f: PortfolioFacts): Labelled[] {
  return [
    { label: "Current value", value: inr(f.total) },
    { label: "Portfolio valued on", value: day(f.asOn) || "Not stated" },
    {
      label: "Schemes",
      value: f.holdings > f.schemes ? `${f.schemes} (in ${f.holdings} folio holdings)` : String(f.schemes),
    },
    { label: "Fund houses (AMCs)", value: f.amcs === null ? "Not read" : String(f.amcs) },
    { label: "Invested amount", value: f.costComplete ? inr(f.cost) : "Not fully available" },
    {
      label: "Unrealised gain or loss",
      value: f.costComplete ? (f.gain < 0 ? `-${inr(-f.gain)}` : inr(f.gain)) : "Not fully available",
    },
  ];
}
export const ALLOCATION_NOTE = "Estimated from scheme names.";

/** The three SIP records, kept apart: what was identified, what is inferred, and what is not verified. */
export function sipRecords(f: PortfolioFacts): (Labelled & { lead?: string })[] {
  return [
    {
      label: "Recurring purchases identified",
      value:
        f.sipInstalments === 0
          ? "None in the period this statement covers."
          : `${plural(f.sipInstalments, "SIP-labelled purchase")} in ${plural(f.sipSchemes, "holding")}; the latest on ${day(f.lastSip ?? "")}. ${f.recentSips} holding${f.recentSips === 1 ? " has" : "s have"} one in the ${HEALTH_LIMITS.activeSipDays} days before the statement date.`,
    },
    {
      label: "Inferred frequency",
      value:
        f.sipFrequencies.length === 0
          ? "Nothing to infer."
          : `${f.sipFrequencies.map((q) => `${q.label} (${plural(q.count, "holding")})`).join(", ")}. Inferred from the gaps between past purchase dates; it is not a mandate record.`,
    },
    {
      label: "Active mandate",
      lead: SIP_STATUS,
      value: `${
        f.sipRegistered + f.sipCeased === 0
          ? "No SIP registration or cancellation line is printed in this statement."
          : `The statement prints a SIP registration line in ${plural(f.sipRegistered, "holding")} and a cancellation or cessation line in ${f.sipCeased}.`
      } A statement records the past up to its date. Whether a mandate is active today can be confirmed only with the fund house or your bank.`,
    },
  ];
}

/** What a lookup of published fund data returned for one scheme code. */
export type FundLookup = {
  isin: string;
  schemeName: string | null;
  category: string | null;
  plan: "Regular" | "Direct" | null;
  measures: NavMeasures | null;
  note: string | null;
};
export type NavLookup = { source: string; funds: readonly FundLookup[] };

export type FundRow = { name: string; amc: string; label: string; facts: Labelled[]; nav: string[] };

/** One block for each holding, with published NAV measures when the visitor fetched them. */
export function fundRows(reports: readonly SchemeReport[], total: number, nav: NavLookup | null): FundRow[] {
  return fundQuality(reports).map((x) => {
    const m = nav?.funds.find((n) => n.isin === x.isin);
    const plan = verifyPlan(x.plan, !m ? undefined : m.schemeName === null ? null : { plan: m.plan });
    const lines: string[] = [];
    if (m?.measures) {
      const rolling = m.measures.rolling
        .map((r) => `${r.years}-year ${rate(r.average)} (${rate(r.lowest)} to ${rate(r.highest)})`)
        .join("; ");
      lines.push(
        `Rolling returns, average (lowest to highest): ${rolling || "not enough history"}.`,
        `Standard deviation: ${m.measures.volatility ? `${rate(m.measures.volatility.value)} a year (${day(m.measures.volatility.from)} to ${day(m.measures.volatility.to)})` : "not enough history"}.`,
        `Maximum drawdown: ${m.measures.drawdown ? `${rate(m.measures.drawdown.value)} (${day(m.measures.drawdown.peak)} to ${day(m.measures.drawdown.trough)})` : "none in this period"}.`,
        `Source: ${nav?.source ?? ""}. Period ${day(m.measures.from)} to ${day(m.measures.to)}. Past performance may or may not be sustained in future.`,
      );
    } else if (m?.note) lines.push(`Published NAV measures cannot be assessed: ${m.note}`);
    else if (!nav) lines.push("Published NAV measures were not fetched for this report.");
    return {
      name: x.name,
      amc: x.amc,
      label: x.label,
      facts: [
        { label: "Category", value: m?.category ?? x.category ?? "Not stated in the name" },
        { label: "Plan held", value: `${plan.plan}, ${x.option} option (${plan.status})` },
        { label: "Share of portfolio", value: pct(x.share) },
        { label: "Current value", value: inr(x.share * total) },
        { label: "Held since", value: x.heldSince ? day(x.heldSince) : "Before this statement" },
        {
          label: "Your own yearly return (XIRR)",
          value: x.ownReturn === null ? "Not available from this statement" : rate(x.ownReturn),
        },
      ],
      nav: lines,
    };
  });
}

export type ReportDoc = {
  investor: string;
  generatedOn: string;
  valuedOn: string;
  overview: Labelled[];
  allocation: { label: string; share: number }[];
  score: ScoreSummary;
  statusCounts: Record<PartStatus, number>;
  groups: Record<ObservationGroup, Observation[]>;
  parts: { label: string; status: PartStatus; points: string; reason: string; explain: Explanation }[];
  funds: FundRow[];
  measures: { name: string; status: string; value: string; explain: Explanation }[];
  sip: (Labelled & { lead?: string })[];
  terms: { title: string; text: string }[];
  disclosures: string[];
  /** Registration line and contact details for the foot of every page. */
  footer: string[];
};

/**
 * Everything the downloadable report prints, as text already worded. It is made on the visitor's device from
 * the analysis on screen and is never sent anywhere.
 */
export function buildReportDoc(input: {
  health: Health;
  reports: readonly SchemeReport[];
  nav: NavLookup | null;
  /** The name the investor typed in the request form; the statement's own name is never read. */
  investor: string;
  today: string;
  registration: string;
  contact: string;
}): ReportDoc {
  const { health, reports, nav } = input;
  const f = health.facts;
  const measures = diversificationMeasures(f, overlapMatrix(reports));
  const count = (s: PartStatus) => health.parts.filter((p) => p.status === s).length;
  return {
    investor: input.investor.trim(),
    generatedOn: day(input.today),
    valuedOn: day(f.asOn),
    overview: overviewFacts(f),
    allocation: f.mix.map((m) => ({ label: m.label, share: m.share })),
    score: scoreSummary(health),
    statusCounts: {
      Assessed: count("Assessed"),
      "Partly assessed": count("Partly assessed"),
      "Not assessed": count("Not assessed"),
    },
    groups: groupObservations(observations(health)),
    parts: health.parts.map((p) => ({
      label: p.label,
      status: p.status,
      points: p.points === null ? `Not assessed (${p.max} points left out)` : `${p.points} of ${p.assessedMax} points`,
      reason: p.reason,
      explain: EXPLAIN[p.key],
    })),
    funds: fundRows(reports, f.total, nav),
    measures: measures.map((m) => ({ name: m.name, status: m.status, value: m.value, explain: EXPLAIN[m.key] })),
    sip: sipRecords(f),
    terms: [
      { title: "Assessment coverage", text: EXPLAIN.coverage.means },
      { title: "Rolling returns", text: EXPLAIN.rolling.means },
      { title: "Standard deviation", text: EXPLAIN.volatility.means },
      { title: "Maximum drawdown", text: EXPLAIN.drawdown.means },
      { title: "XIRR (your own yearly return)", text: EXPLAIN.ownReturn.means },
      { title: "Regular Plan and Direct Plan", text: EXPLAIN.plan.means },
      { title: "SIP (Systematic Investment Plan)", text: EXPLAIN.sip.means },
      { title: "AMC (Asset Management Company)", text: "The mutual fund company that runs a scheme, also called the fund house." },
    ],
    disclosures: [
      "This report is an educational observation of the mutual fund holdings in the statement you chose. It is not a SEBI rating, a rating of any scheme or a personalised investment recommendation, and it does not tell you to buy, sell or switch any scheme.",
      "The score does not predict future performance and makes no promise about returns. Past performance may or may not be sustained in future.",
      `Finzen is an ${input.registration} and is not a SEBI Registered Investment Adviser.`,
      "Finzen receives commission from Asset Management Companies for distribution of Regular Plans. Every scheme also has a Direct Plan, with a lower expense ratio and no distributor commission, which you may invest in by approaching the AMC yourself.",
      "Anything proposed for a particular scheme is assessed separately with you, with the scheme documents, the applicable disclosures and your consent.",
      THRESHOLD_NOTE,
      `Figures come from your account statement valued on ${day(f.asOn)}. Asset allocation is estimated from scheme names.${nav ? ` Published fund measures: ${nav.source}.` : ""}`,
      "This report was prepared on your own device. Your statement was not uploaded to Finzen and is not kept.",
      "Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
    ],
    footer: [input.registration, input.contact],
  };
}
