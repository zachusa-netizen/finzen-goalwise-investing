import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findProhibited } from "@/lib/compliance";

it("About page copy has no prohibited terms", () => {
  const src = readFileSync("src/routes/about.tsx", "utf8");
  expect(findProhibited(src.replace(/<[^>]+>/g, " "))).toEqual([]);
});
