import { describe, expect, it } from "vitest";
import { findProhibited } from "@/lib/compliance";
import {
  SUMMARY_INSTRUCTIONS,
  buildDigest,
  digestPrompt,
  redact,
  type LeadRow,
} from "@/lib/weekly-summary";

const NOW = new Date("2026-12-16T00:00:00Z");
const row = (p: Partial<LeadRow>): LeadRow => ({
  created_at: "2026-12-14T10:00:00Z",
  kind: "contact",
  city: "",
  interest: "",
  message: "",
  ...p,
});

describe("weekly summary digest", () => {
  it("counts only leads from the last 7 days", () => {
    const d = buildDigest(
      [row({}), row({ kind: "invest" }), row({ created_at: "2026-12-08T23:00:00Z" })],
      NOW,
    );
    expect(d.total).toBe(2);
    expect(d.from).toBe("2026-12-09");
    expect(d.kinds).toEqual([
      { label: "contact", count: 1 },
      { label: "invest", count: 1 },
    ]);
  });

  it("counts checkup topics and averages the scores", () => {
    const d = buildDigest(
      [
        row({
          message:
            "Portfolio checkup score: 76 / 100. Topics to discuss: Money for emergencies, Confirm SIP details.",
        }),
        row({
          message:
            "Portfolio checkup: 3 of 5 assessed points, coverage 5%, preliminary score 60 / 100. Topics to discuss: Money for emergencies. Educational updates: yes.",
        }),
        row({ message: "Portfolio checkup score: 100 / 100. Topics to discuss: none." }),
      ],
      NOW,
    );
    expect(d.checkups).toBe(3);
    expect(d.averageScore).toBe(79);
    expect(d.topics).toEqual([
      { label: "Money for emergencies", count: 2 },
      { label: "Confirm SIP details", count: 1 },
    ]);
    expect(d.notes).toEqual([]);
  });

  it("masks contact details before anything reaches the model", () => {
    expect(redact("Call me on 98765 43210 or a.b@mail.com, PAN ABCDE1234F")).toBe(
      "Call me on [number] or [email], PAN [id]",
    );
    const text = digestPrompt(
      buildDigest([row({ message: "Ring 9876543210 about a SIP of 5000", city: "Chennai" })], NOW),
    );
    expect(text).not.toMatch(/9876543210/);
    expect(text).toContain("Chennai: 1");
  });

  it("the instructions themselves hold no promotional wording", () => {
    expect(findProhibited(SUMMARY_INSTRUCTIONS.replace(/never use the words.*$/s, ""))).toEqual([]);
  });
});
