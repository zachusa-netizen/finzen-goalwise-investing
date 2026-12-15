import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODES, PURPOSES } from "@/lib/booking";
import { CALCULATORS } from "@/lib/calculators";
import { CHECKLISTS, GLOSSARY, MYTHS, OPTIONAL_SERVICES, QUICK_LINKS, SERVICES } from "@/lib/content";
import { INTERESTS, TICKET_TYPES } from "@/lib/form-schemas";
import { translate } from "@/lib/i18n";
import { PAGE_TEXT } from "@/lib/i18n-pages";
import { QUIZZES } from "@/lib/quizzes";
import { CALC_NOTE, HYPO_NOTE } from "@/lib/site";

const missing = (words: Iterable<string>) =>
  [...new Set(words)].filter(
    (s) => translate(PAGE_TEXT, "ta", s) === s || translate(PAGE_TEXT, "hi", s) === s,
  );

/** Everything a calculator shows: its name, inputs, result lines, chart labels and note. */
function calcWords() {
  const out: string[] = [CALC_NOTE, HYPO_NOTE];
  for (const c of CALCULATORS) {
    const defaults = new Map(c.fields.map((f) => [f.key, f.def]));
    const r = c.compute((k) => defaults.get(k) ?? 0);
    out.push(c.title, c.blurb, c.group, ...c.fields.map((f) => f.label));
    out.push(...r.rows.map((x) => x.label), ...(r.series ?? []), ...(r.note ? [r.note] : []));
    for (const f of c.fields) out.push(...(f.options ?? []).map((o) => o.label));
  }
  return out.filter((s) => !/^\d+%$/.test(s));
}

describe("Tamil and Hindi page text", () => {
  it("fills in numbers and leaves English and unknown wording alone", () => {
    const dict = { "Score # of #": ["மதிப்பெண்: # / #", "स्कोर: # / #"] } as const;
    expect(translate(dict, "hi", "Score 7 of 16")).toBe("स्कोर: 7 / 16");
    expect(translate(dict, "ta", "Score 7 of 16")).toBe("மதிப்பெண்: 7 / 16");
    expect(translate(dict, "en", "Score 7 of 16")).toBe("Score 7 of 16");
    expect(translate(dict, "ta", "Not in the list")).toBe("Not in the list");
    expect(translate(null, "ta", "Score 7 of 16")).toBe("Score 7 of 16");
  });

  it("covers services, checklists, myths, glossary and quick links", () => {
    const words = [
      ...SERVICES.flatMap((s) => [s.title, s.short, s.who, s.how]),
      ...OPTIONAL_SERVICES.flatMap((s) => [s.title, s.short, s.who, s.how, s.regLabel, s.notice]),
      ...CHECKLISTS.flatMap((c) => [c.title, c.note, ...c.items]),
      ...MYTHS.flatMap((m) => [m.q, m.a]),
      ...GLOSSARY.map(([, def]) => def),
      ...QUICK_LINKS.map(([label]) => label),
    ];
    expect(missing(words)).toEqual([]);
  });

  it("covers every calculator and questionnaire", () => {
    const quiz = QUIZZES.flatMap((q) => [
      q.title,
      q.blurb,
      q.disclaimer,
      ...q.questions.flatMap((x) => [x.q, ...x.options]),
      ...q.bands.flatMap((b) => [b.label, b.text, ...b.tips]),
    ]);
    expect(missing([...calcWords(), ...quiz])).toEqual([]);
  });

  it("covers form choices and the wording written in the pages", () => {
    const words: string[] = [...MODES, ...PURPOSES, ...INTERESTS, ...TICKET_TYPES];
    const files = [
      "routes/services",
      "routes/calculators.index",
      "routes/learn.index",
      "routes/testimonials",
      "routes/contact",
      "routes/invest",
      "routes/grievance",
      "components/site/Bits",
      "components/site/SmartForm",
      "components/site/CalcView",
      "components/site/CashflowCalc",
    ];
    for (const f of files) {
      const src = readFileSync(`src/${f}.tsx`, "utf8");
      for (const m of src.matchAll(/tx\(\s*"((?:[^"\\]|\\.)*)"/g)) words.push(m[1] ?? "");
      if (!f.startsWith("routes/")) continue;
      const props = /\b(?:eyebrow|title|intro|label|submitLabel|success|consentLabel)[=:]\s*"([^"]*)"/g;
      for (const m of src.matchAll(props)) words.push(m[1] ?? "");
    }
    // Brand and regulator names read the same in every language.
    const same = new Set(["SIP", "NRI", "MF Central", "SEBI SCORES", "SEBI Smart ODR"]);
    expect(missing(words.filter((s) => !same.has(s)))).toEqual([]);
  });
});
