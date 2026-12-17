import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { analyseScheme, parseCas } from "@/lib/cas";
import { casHealth, REVIEW_MESSAGE, reviewMessage } from "@/lib/cas-health";
import {
  buildReportDoc,
  EXPLAIN,
  groupObservations,
  observations,
  overviewFacts,
  scoreSummary,
} from "@/lib/cas-summary";
import { findProhibited } from "@/lib/compliance";
import { inr } from "@/lib/finance";
import { portfolioPdfBytes } from "@/lib/portfolio-pdf";
import { HEAVY, LINES, MIXED } from "./cas-samples";

const reportsOf = (lines: string[]) => parseCas(lines).map((s) => analyseScheme(s));
const healthOf = (lines: string[]) => casHealth(reportsOf(lines), "2025-12-10");
const docOf = (lines: string[], investor = "") =>
  buildReportDoc({
    health: healthOf(lines),
    reports: reportsOf(lines),
    nav: null,
    investor,
    today: "2025-12-10",
    registration: "AMFI Registered Mutual Fund Distributor (ARN-180148)",
    contact: "+91 00000 00000 | hello@example.com",
  });
const SAMPLES = { LINES, HEAVY, MIXED };

describe("score wording", () => {
  it("leads with earned points and coverage, and calls a thin scaled score unreliable", () => {
    const s = scoreSummary({ earned: 5, coverage: 5, score: 100, band: null });
    expect(s.earned).toBe("5 of 5 assessable points earned");
    expect(s.coverage).toBe("Assessment coverage: 5%");
    expect(s.unassessed).toContain("95% of the assessment remains unassessed");
    expect(s.unassessed).toContain("not counted as zero");
    expect(s.scaled).toBe("Preliminary score, scaled to 100: 100 / 100");
    expect(s.caution).toContain("not a reliable overall measure of portfolio health");
  });

  it("shows no score, and no weakness, when nothing could be assessed", () => {
    const s = scoreSummary({ earned: 0, coverage: 0, score: null, band: null });
    expect(s.scaled).toBeNull();
    expect(s.big).toBe("–");
    expect(s.caution).toContain("Missing data is not evidence of a weak portfolio");
  });
});

describe("personalised observations", () => {
  it("sorts every observation into one of three groups, each with a reason and a way to clarify it", () => {
    for (const lines of Object.values(SAMPLES)) {
      const list = observations(healthOf(lines));
      const groups = groupObservations(list);
      expect(groups.positive.length + groups.attention.length + groups.review.length).toBe(list.length);
      for (const o of list) {
        expect(o.found.length).toBeGreaterThan(20);
        expect(o.why.length).toBeGreaterThan(20);
        expect(o.clarify.length).toBeGreaterThan(20);
      }
    }
  });

  it("puts what a statement cannot support under closer review, never under attention as a weakness", () => {
    for (const lines of Object.values(SAMPLES)) {
      const groups = groupObservations(observations(healthOf(lines)));
      expect(groups.review.map((o) => o.key)).toEqual(["overlap", "quality", "cost", "goals"]);
    }
  });

  it("differs between statements, following their own facts", () => {
    const keys = (lines: string[]) => observations(healthOf(lines)).map((o) => `${o.group}:${o.key}`);
    expect(keys(LINES)).toContain("attention:kyc");
    expect(keys(HEAVY)).toContain("positive:kyc");
    expect(keys(HEAVY)).toContain("attention:sip-repeat");
    expect(keys(MIXED)).toContain("positive:sip");
  });

  it("does not report one scheme held in two folios as two schemes of a category", () => {
    const h = healthOf(MIXED);
    expect(h.facts.holdings).toBeGreaterThan(h.facts.schemes);
    expect(observations(h).map((o) => o.key)).not.toContain("category");
  });

  it("gives no instruction and uses no prohibited wording", () => {
    for (const lines of Object.values(SAMPLES)) {
      const text = observations(healthOf(lines))
        .map((o) => `${o.title} ${o.found} ${o.why} ${o.clarify}`)
        .join(" ");
      expect(findProhibited(text)).toEqual([]);
      expect(text).not.toMatch(/\b(buy|sell|switch|redeem|exit|stop your|should|must|recommend)\b/i);
    }
    const explained = Object.values(EXPLAIN)
      .map((e) => `${e.means} ${e.matters ?? ""}`)
      .join(" ");
    expect(findProhibited(explained)).toEqual([]);
  });
});

describe("report file", () => {
  it("prints the same figures as the screen", () => {
    for (const lines of Object.values(SAMPLES)) {
      const h = healthOf(lines);
      const doc = docOf(lines);
      expect(doc.overview).toEqual(overviewFacts(h.facts));
      expect(doc.overview[0]?.value).toBe(inr(h.facts.total));
      expect(doc.score).toEqual(scoreSummary(h));
      expect(doc.groups).toEqual(groupObservations(observations(h)));
      expect(doc.parts.map((p) => p.status)).toEqual(h.parts.map((p) => p.status));
      expect(doc.funds).toHaveLength(reportsOf(lines).filter((r) => r.scheme.value > 0).length);
    }
  });

  it("never scores a part without data as zero", () => {
    for (const p of docOf(LINES).parts)
      if (p.status === "Not assessed") expect(p.points).toMatch(/^Not assessed \(\d+ points left out\)$/);
  });

  it("carries the name typed in the form only, and the distributor disclosures", () => {
    expect(docOf(LINES).investor).toBe("");
    const doc = docOf(LINES, "  Asha K  ");
    expect(doc.investor).toBe("Asha K");
    const text = doc.disclosures.join(" ");
    expect(text).toContain("AMFI Registered Mutual Fund Distributor (ARN-180148)");
    expect(text).toContain("not a SEBI Registered Investment Adviser");
    expect(text).toContain("Direct Plan, with a lower expense ratio");
    expect(text).toContain("commission");
    expect(text).toContain("not a SEBI rating");
    expect(findProhibited(JSON.stringify(doc))).toEqual([]);
  });

  it("builds an A4 file for complete and incomplete statements", async () => {
    for (const lines of Object.values(SAMPLES)) {
      const bytes = await portfolioPdfBytes(docOf(lines, "Asha K"));
      expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
      const pdf = await PDFDocument.load(bytes);
      expect(pdf.getPageCount()).toBeGreaterThan(1);
      const { width, height } = pdf.getPage(0).getSize();
      expect([Math.round(width), Math.round(height)]).toEqual([595, 842]);
    }
  });
});

describe("optional educational updates", () => {
  it("is off unless ticked, and adds nothing but a fixed sentence", () => {
    const h = { earned: 3, coverage: 5, score: 60 };
    expect(reviewMessage(h, ["Scheme concentration"])).not.toContain("Educational updates");
    const message = reviewMessage(h, ["Scheme concentration"], true);
    expect(message.endsWith("Topics to discuss: Scheme concentration. Educational updates: yes.")).toBe(true);
    expect(REVIEW_MESSAGE.test(message)).toBe(true);
    expect(REVIEW_MESSAGE.test(`${message} Call 9876543210.`)).toBe(false);
  });
});
