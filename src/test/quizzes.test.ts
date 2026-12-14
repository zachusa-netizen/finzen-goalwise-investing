import { describe, expect, it } from "vitest";
import { findProhibited } from "@/lib/compliance";
import { QUIZZES } from "@/lib/quizzes";

describe("questionnaires", () => {
  it.each(QUIZZES.map((q) => [q.slug, q] as const))("%s uses no prohibited wording", (_slug, quiz) => {
    expect(findProhibited(JSON.stringify(quiz))).toEqual([]);
  });

  it.each(QUIZZES.map((q) => [q.slug, q] as const))("%s has a result for the highest score", (_slug, quiz) => {
    const max = quiz.questions.reduce((sum, q) => sum + q.options.length - 1, 0);
    expect(quiz.bands.at(-1)?.upTo).toBeGreaterThanOrEqual(max);
  });
});
