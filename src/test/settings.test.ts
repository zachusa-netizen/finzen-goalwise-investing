import { describe, expect, it } from "vitest";
import { mergeSettings } from "@/lib/site";

describe("mergeSettings", () => {
  it("ignores seed placeholders so real defaults show", () => {
    const s = mergeSettings([
      {
        key: "compliance",
        value: { arn: "ARN-XXXXXX", euin: "EXXXXXX", valid_till: "DD/MM/YYYY" },
      },
      { key: "stats", value: { aum_cr: 0, clients: 0, as_on: "DD-MMM-YYYY" } },
    ]);
    expect(s.compliance.arn).toBe("ARN-180148");
    expect(s.compliance.euin).toBe("E363299");
    expect(s.stats.aum_cr).toBe(10);
    expect(s.stats.clients).toBe(120);
  });
  it("still lets real saved values win", () => {
    const s = mergeSettings([{ key: "stats", value: { aum_cr: 12, years: 0 } }]);
    expect(s.stats.aum_cr).toBe(12);
    expect(s.stats.years).toBe(0);
  });
});
