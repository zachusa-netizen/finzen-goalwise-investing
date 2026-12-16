import { describe, expect, it } from "vitest";
import { parseCas } from "@/lib/cas";
import { INCOMPLETE_STATEMENT, statementProblem, UNSUPPORTED_STATEMENT } from "@/lib/cas-support";
import { HEAVY, LINES, MIXED } from "./cas-samples";

describe("supported statements", () => {
  it("accepts the consolidated samples", () => {
    for (const sample of [LINES, HEAVY, MIXED])
      expect(statementProblem(parseCas(sample))).toBeNull();
  });

  it("refuses a file with no holdings and names single-folio statements", () => {
    const found = parseCas([
      "Account Statement",
      "Folio Number 123",
      "01/04/2026 Purchase 5,000.00",
    ]);
    expect(statementProblem(found)).toBe(UNSUPPORTED_STATEMENT);
    expect(UNSUPPORTED_STATEMENT).toMatch(
      /single-folio account statement .* not currently supported/,
    );
    expect(UNSUPPORTED_STATEMENT).toMatch(/no figures are shown/);
  });

  it("refuses the whole file when any scheme lacks its closing valuation", () => {
    const found = parseCas(LINES);
    const first = found[0];
    if (!first) throw new Error("sample has no schemes");
    const broken = [{ ...first, asOn: "", value: 0 }, ...found.slice(1)];
    expect(statementProblem(broken)).toBe(INCOMPLETE_STATEMENT);
  });
});
