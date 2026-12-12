import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findProhibited } from "@/lib/compliance";

it("About page copy has no prohibited terms", () => {
  const src = readFileSync("src/lib/i18n.tsx", "utf8");
  const aboutLines = src.split("\n").filter((l) => l.includes('"about.'));
  expect(aboutLines.length).toBeGreaterThan(20);
  expect(findProhibited(aboutLines.join(" "))).toEqual([]);
});
