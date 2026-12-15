import {
  cagr,
  emi,
  incomeTax,
  inr,
  lumpsumFV,
  pct,
  requiredSip,
  sipFV,
  stepUpSip,
} from "./finance";
import { TAX } from "./tax-config";

export type Field = {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  def: number;
  unit?: string;
  options?: { label: string; value: number }[];
};
export type Row = { label: string; value: string; strong?: boolean };
export type Result = {
  rows: Row[];
  chart?: Record<string, number | string>[];
  series?: string[];
  note?: string;
};
export type Calc = {
  slug: string;
  title: string;
  blurb: string;
  group: "Investing" | "Goals" | "Tax" | "Savings schemes" | "Money basics";
  featured?: boolean;
  /** Calculators that need their own inputs instead of sliders. */
  custom?: "cashflows";
  fields: Field[];
  compute: (g: (k: string) => number) => Result;
};

const D = TAX.defaults;
const F = (
  key: string,
  label: string,
  min: number,
  max: number,
  step: number,
  def: number,
  unit = "",
): Field => ({ key, label, min, max, step, def, unit });
const rate = (
  def: number = D.equityReturn,
  key = "rate",
  label = "Assumed annual return (hypothetical)",
) => F(key, label, 1, 20, 0.5, def, "%");
const years = (def = 15, max = 40, label = "Time period") =>
  F("years", label, 1, max, 1, def, "yrs");
const infl = () => F("inflation", "Assumed inflation", 0, 12, 0.5, D.inflation, "%");
const slab = (): Field => ({
  key: "slab",
  label: "Your income-tax slab rate",
  min: 0,
  max: 30,
  step: 5,
  def: 30,
  unit: "%",
  options: [0, 5, 10, 15, 20, 25, 30].map((v) => ({ label: `${v}%`, value: v })),
});
const yrs = (n: number, fn: (t: number) => Record<string, number>) =>
  Array.from({ length: Math.max(1, Math.round(n)) }, (_, i) => ({
    name: `Yr ${i + 1}`,
    ...fn(i + 1),
  }));
const R = Math.round;

export const CALCULATORS: Calc[] = [
  {
    slug: "sip",
    title: "SIP Calculator",
    group: "Investing",
    featured: true,
    blurb: "See how a regular monthly investment could add up over time.",
    fields: [F("monthly", "Monthly investment", 500, 200000, 500, 10000, "₹"), rate(), years()],
    compute: (g) => {
      const m = g("monthly"),
        r = g("rate"),
        y = g("years");
      const fv = sipFV(m, r, y),
        inv = m * 12 * y;
      return {
        rows: [
          { label: "Amount invested", value: inr(inv) },
          { label: "Illustrative gain", value: inr(fv - inv) },
          { label: "Illustrative value", value: inr(fv), strong: true },
        ],
        chart: yrs(y, (t) => ({ Invested: m * 12 * t, Value: R(sipFV(m, r, t)) })),
        series: ["Invested", "Value"],
      };
    },
  },
  {
    slug: "step-up-sip",
    title: "Step-up SIP Calculator",
    group: "Investing",
    featured: true,
    blurb: "Increase your SIP every year and see the illustrative difference.",
    fields: [
      F("monthly", "Starting monthly investment", 500, 200000, 500, 10000, "₹"),
      F("step", "Annual increase", 0, 25, 1, 10, "%"),
      rate(),
      years(),
    ],
    compute: (g) => {
      const m = g("monthly"),
        r = g("rate"),
        y = g("years"),
        s = g("step");
      const up = stepUpSip(m, r, y, s),
        flat = sipFV(m, r, y);
      return {
        rows: [
          { label: "Amount invested", value: inr(up.invested) },
          { label: "Illustrative value with step-up", value: inr(up.value), strong: true },
          { label: "Illustrative value without step-up", value: inr(flat) },
        ],
        chart: yrs(y, (t) => ({
          "With step-up": R(stepUpSip(m, r, t, s).value),
          "Without step-up": R(sipFV(m, r, t)),
        })),
        series: ["Without step-up", "With step-up"],
      };
    },
  },
  {
    slug: "lumpsum",
    title: "Lumpsum Calculator",
    group: "Investing",
    blurb: "Illustrate how a one-time investment could grow.",
    fields: [
      F("amount", "One-time investment", 5000, 10000000, 5000, 500000, "₹"),
      rate(),
      years(10),
    ],
    compute: (g) => {
      const a = g("amount"),
        r = g("rate"),
        y = g("years"),
        fv = lumpsumFV(a, r, y);
      return {
        rows: [
          { label: "Amount invested", value: inr(a) },
          { label: "Illustrative gain", value: inr(fv - a) },
          { label: "Illustrative value", value: inr(fv), strong: true },
        ],
        chart: yrs(y, (t) => ({ Invested: a, Value: R(lumpsumFV(a, r, t)) })),
        series: ["Invested", "Value"],
      };
    },
  },
  {
    slug: "sip-delay",
    title: "SIP Delay Cost Calculator",
    group: "Investing",
    blurb: "Understand the illustrative cost of starting a SIP later.",
    fields: [
      F("monthly", "Monthly investment", 500, 200000, 500, 10000, "₹"),
      rate(),
      years(20),
      F("delay", "Delay in starting", 1, 15, 1, 3, "yrs"),
    ],
    compute: (g) => {
      const m = g("monthly"),
        r = g("rate"),
        y = g("years"),
        d = Math.min(g("delay"), y - 1);
      const now = sipFV(m, r, y),
        later = sipFV(m, r, y - d);
      return {
        rows: [
          { label: "Illustrative value if you start today", value: inr(now) },
          { label: `Illustrative value if you start after ${d} yr`, value: inr(later) },
          { label: "Illustrative cost of delay", value: inr(now - later), strong: true },
        ],
        chart: [
          { name: "Start today", Value: R(now) },
          { name: "Start later", Value: R(later) },
        ],
        series: ["Value"],
      };
    },
  },
  {
    slug: "swp",
    title: "SWP Calculator",
    group: "Investing",
    blurb: "Illustrate regular withdrawals from an invested amount.",
    fields: [
      F("corpus", "Invested amount", 100000, 50000000, 50000, 5000000, "₹"),
      F("withdraw", "Monthly withdrawal", 1000, 500000, 1000, 30000, "₹"),
      rate(D.debtReturn + 1.5),
      years(20),
    ],
    compute: (g) => {
      const w = g("withdraw"),
        i = g("rate") / 1200,
        y = g("years");
      let bal = g("corpus"),
        paid = 0,
        lasted = 0;
      const chart: Record<string, number | string>[] = [];
      for (let mth = 1; mth <= y * 12; mth++) {
        if (bal > 0) {
          bal = bal * (1 + i);
          const out = Math.min(w, bal);
          bal -= out;
          paid += out;
          if (out > 0) lasted = mth;
        }
        if (mth % 12 === 0) chart.push({ name: `Yr ${mth / 12}`, Balance: R(bal) });
      }
      return {
        rows: [
          { label: "Total withdrawn", value: inr(paid) },
          {
            label: "Withdrawals last for",
            value: `${Math.floor(lasted / 12)} yr ${lasted % 12} mo`,
          },
          { label: "Illustrative balance at the end", value: inr(bal), strong: true },
        ],
        chart,
        series: ["Balance"],
      };
    },
  },
  {
    slug: "stp",
    title: "STP Calculator",
    group: "Investing",
    blurb: "Illustrate moving money gradually from one scheme category to another.",
    fields: [
      F("amount", "Amount in source scheme", 50000, 20000000, 10000, 1000000, "₹"),
      F("transfer", "Monthly transfer", 1000, 1000000, 1000, 50000, "₹"),
      rate(D.debtReturn, "srcRate", "Assumed return of source (hypothetical)"),
      rate(D.equityReturn, "tgtRate", "Assumed return of target (hypothetical)"),
      years(3, 15),
    ],
    compute: (g) => {
      const t = g("transfer"),
        is = g("srcRate") / 1200,
        it = g("tgtRate") / 1200,
        y = g("years");
      let src = g("amount"),
        tgt = 0;
      const chart: Record<string, number | string>[] = [];
      for (let mth = 1; mth <= y * 12; mth++) {
        src *= 1 + is;
        const out = Math.min(t, src);
        src -= out;
        tgt = (tgt + out) * (1 + it);
        if (mth % 12 === 0) chart.push({ name: `Yr ${mth / 12}`, Source: R(src), Target: R(tgt) });
      }
      return {
        rows: [
          { label: "Illustrative value in source", value: inr(src) },
          { label: "Illustrative value in target", value: inr(tgt) },
          { label: "Illustrative total value", value: inr(src + tgt), strong: true },
        ],
        chart,
        series: ["Source", "Target"],
      };
    },
  },
  {
    slug: "goal-planner",
    title: "Goal Planner",
    group: "Goals",
    featured: true,
    blurb:
      "Child's education, marriage, home, car, vacation or your own goal: estimate the monthly SIP it may need.",
    fields: [
      F("cost", "Cost of the goal today", 50000, 50000000, 50000, 2500000, "₹"),
      years(12, 30, "Years to the goal"),
      infl(),
      rate(),
      F("saved", "Already set aside for this goal", 0, 20000000, 10000, 0, "₹"),
    ],
    compute: (g) => {
      const y = g("years"),
        future = lumpsumFV(g("cost"), g("inflation"), y),
        have = lumpsumFV(g("saved"), g("rate"), y);
      const sip = requiredSip(future - have, g("rate"), y);
      return {
        rows: [
          { label: "Estimated cost at the goal date", value: inr(future) },
          { label: "Illustrative value of existing savings", value: inr(have) },
          { label: "Illustrative monthly SIP needed", value: inr(sip), strong: true },
        ],
        chart: yrs(y, (t) => ({
          "Goal cost": R(lumpsumFV(g("cost"), g("inflation"), t)),
          "Savings path": R(lumpsumFV(g("saved"), g("rate"), t) + sipFV(sip, g("rate"), t)),
        })),
        series: ["Goal cost", "Savings path"],
      };
    },
  },
  {
    slug: "retirement",
    title: "Retirement Planner",
    group: "Goals",
    featured: true,
    blurb: "Estimate the amount you may need at retirement and the SIP towards it.",
    fields: [
      F("age", "Current age", 18, 65, 1, 32, "yrs"),
      F("retAge", "Retirement age", 40, 75, 1, 60, "yrs"),
      F("life", "Plan until age", 70, 100, 1, 85, "yrs"),
      F("expense", "Monthly expenses today", 10000, 500000, 5000, 50000, "₹"),
      infl(),
      rate(D.equityReturn, "pre", "Assumed return before retirement (hypothetical)"),
      rate(D.debtReturn + 0.5, "post", "Assumed return after retirement (hypothetical)"),
    ],
    compute: (g) => {
      const n = Math.max(1, g("retAge") - g("age")),
        d = Math.max(1, g("life") - g("retAge"));
      const first = lumpsumFV(g("expense") * 12, g("inflation"), n);
      const rr = (1 + g("post") / 100) / (1 + g("inflation") / 100) - 1;
      const corpus =
        Math.abs(rr) < 1e-6 ? first * d : ((first * (1 - Math.pow(1 + rr, -d))) / rr) * (1 + rr);
      const sip = requiredSip(corpus, g("pre"), n);
      return {
        rows: [
          { label: "Yearly expenses at retirement", value: inr(first) },
          { label: "Estimated amount needed at retirement", value: inr(corpus), strong: true },
          { label: "Illustrative monthly SIP needed", value: inr(sip), strong: true },
          {
            label: "First-year withdrawal as a share of that amount",
            value: pct((first / corpus) * 100),
          },
        ],
        chart: yrs(n, (t) => ({ "Savings path": R(sipFV(sip, g("pre"), t)) })),
        series: ["Savings path"],
      };
    },
  },
  {
    slug: "inflation",
    title: "Inflation Calculator",
    group: "Money basics",
    blurb: "See what today's money may be worth in the future.",
    fields: [F("amount", "Amount today", 1000, 10000000, 1000, 100000, "₹"), infl(), years(10)],
    compute: (g) => {
      const a = g("amount"),
        y = g("years"),
        f = lumpsumFV(a, g("inflation"), y);
      return {
        rows: [
          { label: `Cost of the same things after ${y} yr`, value: inr(f), strong: true },
          { label: `What ${inr(a)} will buy then, in today's terms`, value: inr((a * a) / f) },
        ],
        chart: yrs(y, (t) => ({ Cost: R(lumpsumFV(a, g("inflation"), t)) })),
        series: ["Cost"],
      };
    },
  },
  {
    slug: "emergency-fund",
    title: "Emergency Fund Calculator",
    group: "Money basics",
    blurb: "Work out a cushion for unexpected months.",
    fields: [
      F("expense", "Essential monthly expenses", 5000, 500000, 1000, 40000, "₹"),
      F("months", "Months of cover", 3, 12, 1, 6, "mo"),
      F("have", "Already set aside", 0, 5000000, 5000, 50000, "₹"),
    ],
    compute: (g) => {
      const target = g("expense") * g("months");
      return {
        rows: [
          { label: "Emergency fund target", value: inr(target), strong: true },
          { label: "Already set aside", value: inr(g("have")) },
          { label: "Gap to fill", value: inr(Math.max(0, target - g("have"))) },
        ],
      };
    },
  },
  {
    slug: "returns",
    title: "Mutual Fund Return Calculator (CAGR)",
    group: "Investing",
    blurb: "Work out the annualised return of your own investment from its start and end value.",
    fields: [
      F("start", "Amount invested", 1000, 50000000, 1000, 200000, "₹"),
      F("end", "Current value", 1000, 100000000, 1000, 320000, "₹"),
      F("years", "Holding period", 0.5, 40, 0.5, 5, "yrs"),
    ],
    compute: (g) => ({
      rows: [
        {
          label: "Annualised return (CAGR)",
          value: pct(cagr(g("start"), g("end"), g("years"))),
          strong: true,
        },
        { label: "Absolute return", value: pct(((g("end") - g("start")) / g("start")) * 100) },
        { label: "Gain or loss", value: inr(g("end") - g("start")) },
      ],
      note: "This uses the figures you enter. It does not represent any scheme's performance.",
    }),
  },
  {
    slug: "xirr",
    title: "XIRR Calculator (your own cash flows)",
    group: "Investing",
    blurb:
      "Work out the annualised return of your own investment when money went in and out on different dates.",
    custom: "cashflows",
    fields: [],
    compute: () => ({ rows: [] }),
  },
  {
    slug: "regular-vs-direct",
    title: "Regular vs Direct Plan Cost Impact",
    group: "Investing",
    blurb: "A transparent illustration of how the expense ratio difference adds up.",
    fields: [
      F("monthly", "Monthly investment", 500, 200000, 500, 10000, "₹"),
      years(20),
      rate(11, "gross", "Assumed return before expenses (hypothetical)"),
      F("regTer", "Regular plan expense ratio", 0.1, 2.5, 0.05, 1.6, "%"),
      F("dirTer", "Direct plan expense ratio", 0.05, 2, 0.05, 0.7, "%"),
    ],
    compute: (g) => {
      const m = g("monthly"),
        y = g("years"),
        reg = sipFV(m, g("gross") - g("regTer"), y),
        dir = sipFV(m, g("gross") - g("dirTer"), y);
      return {
        rows: [
          { label: "Illustrative value in Regular plan", value: inr(reg) },
          { label: "Illustrative value in Direct plan", value: inr(dir) },
          { label: "Illustrative cost difference", value: inr(dir - reg), strong: true },
        ],
        chart: yrs(y, (t) => ({
          Regular: R(sipFV(m, g("gross") - g("regTer"), t)),
          Direct: R(sipFV(m, g("gross") - g("dirTer"), t)),
        })),
        series: ["Regular", "Direct"],
        note: "In a Regular plan the higher expense ratio includes the commission paid to your distributor, who assists you with transactions and service. You are free to choose either plan.",
      };
    },
  },
  {
    slug: "elss-tax",
    title: "ELSS / Tax Saving Calculator",
    group: "Tax",
    blurb: "Estimate the tax saved under Section 80C in the old tax regime.",
    fields: [F("invest", "80C investment this year", 0, 300000, 5000, 150000, "₹"), slab()],
    compute: (g) => {
      const eligible = Math.min(g("invest"), TAX.sec80cLimit);
      return {
        rows: [
          { label: "Amount eligible under Section 80C", value: inr(eligible) },
          {
            label: "Estimated tax saved (incl. cess)",
            value: inr(eligible * (g("slab") / 100) * (1 + TAX.cess)),
            strong: true,
          },
        ],
        note: `Applies only under the old tax regime. ELSS has a three-year lock-in and carries market risk. As per Income-tax Act as amended up to ${TAX.asAmendedUpTo}. Please consult a tax professional.`,
      };
    },
  },
  {
    slug: "capital-gains",
    title: "Capital Gains Tax Estimator",
    group: "Tax",
    blurb: "A rough estimate of tax on mutual fund gains for equity and debt-oriented schemes.",
    fields: [
      {
        key: "type",
        label: "Scheme type",
        min: 0,
        max: 1,
        step: 1,
        def: 1,
        options: [
          { label: "Equity-oriented", value: 1 },
          { label: "Debt-oriented", value: 0 },
        ],
      },
      F("gain", "Capital gain", 0, 20000000, 5000, 300000, "₹"),
      F("months", "Holding period", 1, 120, 1, 18, "mo"),
      slab(),
    ],
    compute: (g) => {
      const gain = g("gain"),
        E = TAX.equity;
      let tax: number, basis: string;
      if (g("type") === 1) {
        if (g("months") > E.longTermMonths) {
          tax = Math.max(0, gain - E.ltcgExemption) * E.ltcgRate;
          basis = `Long-term: ${E.ltcgRate * 100}% above ${inr(E.ltcgExemption)} a year`;
        } else {
          tax = gain * E.stcgRate;
          basis = `Short-term: ${E.stcgRate * 100}%`;
        }
      } else {
        tax = gain * (g("slab") / 100);
        basis = "Taxed at your slab rate (units bought on or after 1 April 2023)";
      }
      return {
        rows: [
          { label: "Basis", value: basis },
          { label: "Estimated tax (incl. cess)", value: inr(tax * (1 + TAX.cess)), strong: true },
          { label: "Gain after estimated tax", value: inr(gain - tax * (1 + TAX.cess)) },
        ],
        note: `Simplified estimate; surcharge and special cases are not covered. As per Income-tax Act as amended up to ${TAX.asAmendedUpTo}. Please consult a tax professional before acting on this.`,
      };
    },
  },
  {
    slug: "income-tax",
    title: "Income Tax: Old vs New Regime",
    group: "Tax",
    blurb: "Compare an estimate of your tax under both regimes.",
    fields: [
      F("income", "Annual salary income", 300000, 20000000, 50000, 1500000, "₹"),
      F(
        "deductions",
        "Deductions under the old regime (80C, 80D, HRA...)",
        0,
        1500000,
        10000,
        250000,
        "₹",
      ),
    ],
    compute: (g) => {
      const o = incomeTax(g("income"), "old", g("deductions")),
        n = incomeTax(g("income"), "new");
      return {
        rows: [
          { label: "Estimated tax, old regime", value: inr(o) },
          { label: "Estimated tax, new regime", value: inr(n) },
          {
            label: "Lower estimate",
            value: `${o < n ? "Old" : "New"} regime by ${inr(Math.abs(o - n))}`,
            strong: true,
          },
        ],
        chart: [
          { name: "Old regime", Tax: R(o) },
          { name: "New regime", Tax: R(n) },
        ],
        series: ["Tax"],
        note: `Includes standard deduction, rebate and cess; surcharge and marginal relief are not modelled. As per Income-tax Act as amended up to ${TAX.asAmendedUpTo}. Please consult a tax professional.`,
      };
    },
  },
  {
    slug: "fire",
    title: "FIRE / Financial Independence Calculator",
    group: "Goals",
    blurb: "Estimate the amount at which your investments could cover your expenses.",
    fields: [
      F("expense", "Yearly expenses today", 100000, 10000000, 50000, 800000, "₹"),
      F("wr", "Withdrawal rate", 2, 6, 0.5, 4, "%"),
      infl(),
      years(15, 40, "Years to financial independence"),
      F("have", "Invested so far", 0, 50000000, 50000, 1000000, "₹"),
      rate(),
    ],
    compute: (g) => {
      const y = g("years"),
        target = lumpsumFV(g("expense"), g("inflation"), y) / (g("wr") / 100),
        have = lumpsumFV(g("have"), g("rate"), y);
      return {
        rows: [
          { label: "Estimated amount needed", value: inr(target), strong: true },
          { label: "Illustrative value of current investments", value: inr(have) },
          {
            label: "Illustrative monthly SIP needed",
            value: inr(requiredSip(target - have, g("rate"), y)),
            strong: true,
          },
        ],
      };
    },
  },
  {
    slug: "net-worth",
    title: "Net Worth & Cash-flow Tracker",
    group: "Money basics",
    blurb: "A quick picture of what you own, owe, earn and spend.",
    fields: [
      F("income", "Monthly income", 0, 2000000, 5000, 100000, "₹"),
      F("expense", "Monthly expenses", 0, 2000000, 5000, 60000, "₹"),
      F("emis", "Monthly EMIs", 0, 1000000, 1000, 15000, "₹"),
      F("assets", "Total assets", 0, 200000000, 50000, 3000000, "₹"),
      F("loans", "Total loans outstanding", 0, 100000000, 50000, 1200000, "₹"),
    ],
    compute: (g) => {
      const surplus = g("income") - g("expense") - g("emis");
      return {
        rows: [
          { label: "Net worth", value: inr(g("assets") - g("loans")), strong: true },
          { label: "Monthly surplus", value: inr(surplus), strong: true },
          {
            label: "Savings rate",
            value: pct(g("income") > 0 ? (surplus / g("income")) * 100 : 0),
          },
          {
            label: "EMIs as a share of income",
            value: pct(g("income") > 0 ? (g("emis") / g("income")) * 100 : 0),
          },
        ],
        chart: [
          { name: "Assets", Amount: g("assets") },
          { name: "Loans", Amount: g("loans") },
        ],
        series: ["Amount"],
      };
    },
  },
  {
    slug: "emi",
    title: "Loan EMI & Prepayment Calculator",
    group: "Money basics",
    blurb: "Work out your EMI and what a regular prepayment changes.",
    fields: [
      F("loan", "Loan amount", 50000, 50000000, 50000, 4000000, "₹"),
      F("rate", "Interest rate", 5, 20, 0.1, 8.5, "%"),
      years(20, 30, "Loan tenure"),
      F("extra", "Extra payment every month", 0, 500000, 1000, 5000, "₹"),
    ],
    compute: (g) => {
      const e = emi(g("loan"), g("rate"), g("years")),
        i = g("rate") / 1200;
      const run = (pay: number) => {
        let bal = g("loan"),
          interest = 0,
          n = 0;
        while (bal > 0.5 && n < 1200) {
          const int = bal * i;
          interest += int;
          bal = bal + int - pay;
          n++;
        }
        return { interest, n };
      };
      const base = run(e),
        pre = run(e + g("extra"));
      return {
        rows: [
          { label: "Monthly EMI", value: inr(e), strong: true },
          { label: "Total interest", value: inr(base.interest) },
          {
            label: "Interest saved with prepayment",
            value: inr(base.interest - pre.interest),
            strong: true,
          },
          {
            label: "Loan closes earlier by",
            value: `${Math.floor((base.n - pre.n) / 12)} yr ${(base.n - pre.n) % 12} mo`,
          },
        ],
      };
    },
  },
  {
    slug: "fd-vs-debt-mf",
    title: "FD vs Debt Mutual Fund (Illustrative)",
    group: "Investing",
    blurb:
      "Compare illustrative post-tax outcomes. Debt funds carry market and credit risk; bank FDs are a different product.",
    fields: [
      F("amount", "Amount", 10000, 20000000, 10000, 500000, "₹"),
      years(3, 15),
      F("fd", "FD interest rate", 3, 10, 0.1, 7, "%"),
      rate(D.debtReturn, "mf", "Assumed debt fund return (hypothetical)"),
      slab(),
    ],
    compute: (g) => {
      const a = g("amount"),
        y = g("years"),
        s = g("slab") / 100;
      const fd = lumpsumFV(a, g("fd") * (1 - s), y),
        mf = a + (lumpsumFV(a, g("mf"), y) - a) * (1 - s);
      return {
        rows: [
          { label: "FD value after tax (taxed each year)", value: inr(fd) },
          { label: "Illustrative debt fund value after tax (taxed on redemption)", value: inr(mf) },
        ],
        chart: [
          { name: "FD", Value: R(fd) },
          { name: "Debt fund", Value: R(mf) },
        ],
        series: ["Value"],
        note: "FD interest is fixed for the term; debt fund returns are not fixed and the value can fall. Both are taxed at your slab rate here.",
      };
    },
  },
  {
    slug: "ppf",
    title: "PPF Calculator",
    group: "Savings schemes",
    blurb: "Estimate the maturity value of Public Provident Fund deposits.",
    fields: [
      F("deposit", "Yearly deposit", 500, 150000, 500, 150000, "₹"),
      F("rate", "Interest rate", 5, 10, 0.1, D.ppfRate, "%"),
      years(15, 40),
    ],
    compute: (g) => {
      let bal = 0;
      const chart = yrs(g("years"), () => {
        bal = (bal + g("deposit")) * (1 + g("rate") / 100);
        return { Balance: R(bal) };
      });
      return {
        rows: [
          { label: "Total deposited", value: inr(g("deposit") * g("years")) },
          { label: "Estimated maturity value", value: inr(bal), strong: true },
        ],
        chart,
        series: ["Balance"],
        note: "The PPF rate is set by the Government and can change every quarter.",
      };
    },
  },
  {
    slug: "nps",
    title: "NPS Calculator",
    group: "Savings schemes",
    blurb: "Illustrate a National Pension System balance at age 60.",
    fields: [
      F("monthly", "Monthly contribution", 500, 200000, 500, 10000, "₹"),
      F("age", "Current age", 18, 59, 1, 30, "yrs"),
      rate(9),
      F("annuity", "Share used to buy an annuity", 40, 100, 5, 40, "%"),
    ],
    compute: (g) => {
      const y = Math.max(1, 60 - g("age")),
        fv = sipFV(g("monthly"), g("rate"), y);
      return {
        rows: [
          { label: "Illustrative balance at 60", value: inr(fv), strong: true },
          { label: "Lump sum withdrawal", value: inr(fv * (1 - g("annuity") / 100)) },
          { label: "Amount used for annuity", value: inr((fv * g("annuity")) / 100) },
        ],
        chart: yrs(y, (t) => ({ Balance: R(sipFV(g("monthly"), g("rate"), t)) })),
        series: ["Balance"],
      };
    },
  },
  {
    slug: "epf",
    title: "EPF Calculator",
    group: "Savings schemes",
    blurb: "Estimate your Employees' Provident Fund balance.",
    fields: [
      F("basic", "Monthly basic salary + DA", 5000, 500000, 1000, 40000, "₹"),
      F("growth", "Yearly salary increase", 0, 15, 1, 6, "%"),
      F("rate", "Interest rate", 5, 10, 0.05, D.epfRate, "%"),
      years(25, 40, "Years to retirement"),
      F("have", "Current EPF balance", 0, 20000000, 10000, 200000, "₹"),
    ],
    compute: (g) => {
      let bal = g("have"),
        basic = g("basic");
      const chart = yrs(g("years"), () => {
        bal = bal * (1 + g("rate") / 100) + basic * 0.1567 * 12 * (1 + g("rate") / 200);
        basic *= 1 + g("growth") / 100;
        return { Balance: R(bal) };
      });
      return {
        rows: [{ label: "Estimated EPF balance", value: inr(bal), strong: true }],
        chart,
        series: ["Balance"],
        note: "Assumes 12% employee and 3.67% employer contribution to EPF. The EPF rate is declared each year.",
      };
    },
  },
  {
    slug: "sukanya-samriddhi",
    title: "Sukanya Samriddhi Calculator",
    group: "Savings schemes",
    blurb: "Estimate the maturity value of a Sukanya Samriddhi account.",
    fields: [
      F("deposit", "Yearly deposit", 250, 150000, 250, 100000, "₹"),
      F("rate", "Interest rate", 5, 10, 0.1, D.ssyRate, "%"),
    ],
    compute: (g) => {
      let bal = 0;
      const chart = yrs(21, (t) => {
        bal = (bal + (t <= 15 ? g("deposit") : 0)) * (1 + g("rate") / 100);
        return { Balance: R(bal) };
      });
      return {
        rows: [
          { label: "Total deposited over 15 years", value: inr(g("deposit") * 15) },
          { label: "Estimated value after 21 years", value: inr(bal), strong: true },
        ],
        chart,
        series: ["Balance"],
        note: "The rate is set by the Government and can change every quarter.",
      };
    },
  },
  {
    slug: "insurance-needs",
    title: "Insurance Needs Estimator (Human Life Value)",
    group: "Money basics",
    blurb: "An educational estimate of life cover based on income your family depends on.",
    fields: [
      F("income", "Yearly income", 200000, 20000000, 50000, 1200000, "₹"),
      F("self", "Share spent on yourself", 10, 60, 5, 30, "%"),
      years(25, 40, "Working years left"),
      F("disc", "Discount rate", 3, 10, 0.5, 6, "%"),
      F("loans", "Loans outstanding", 0, 50000000, 50000, 2000000, "₹"),
      F("cover", "Existing life cover", 0, 50000000, 100000, 0, "₹"),
    ],
    compute: (g) => {
      const net = g("income") * (1 - g("self") / 100),
        r = g("disc") / 100,
        hlv = (net * (1 - Math.pow(1 + r, -g("years")))) / r;
      return {
        rows: [
          { label: "Human life value", value: inr(hlv) },
          { label: "Plus loans outstanding", value: inr(g("loans")) },
          {
            label: "Estimated additional cover to consider",
            value: inr(Math.max(0, hlv + g("loans") - g("cover"))),
            strong: true,
          },
        ],
        note: "For education only. Insurance is a separate product; please speak to a licensed insurance intermediary.",
      };
    },
  },
];

export const findCalc = (slug: string) => CALCULATORS.find((c) => c.slug === slug);
