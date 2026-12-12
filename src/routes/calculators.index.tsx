import { createFileRoute, Link } from "@tanstack/react-router";
import { Note, PageHero, Section } from "@/components/site/Bits";
import { CALCULATORS } from "@/lib/calculators";
import { QUIZZES } from "@/lib/quizzes";
import { seo } from "@/lib/seo";
import { CALC_NOTE } from "@/lib/site";

export const Route = createFileRoute("/calculators/")({
  head: () => ({ meta: seo("Calculators", "SIP, goal, retirement, tax and other illustrative calculators from Finzen."), links: [{ rel: "canonical", href: "/calculators" }] }),
  component: Hub,
});

const GROUPS = ["Investing", "Goals", "Tax", "Savings schemes", "Money basics"] as const;
const cardCls = "rounded-3xl border border-border bg-card p-6 transition-colors hover:border-ink";

function Hub() {
  return (
    <>
      <PageHero eyebrow="Calculators" title="Put numbers to your plans" intro="Change every assumption yourself. Results are illustrations, not predictions." />
      <Section>
        <Note>{CALC_NOTE}</Note>
        {GROUPS.map((g) => (
          <div key={g} className="mt-10">
            <h2 className="text-2xl font-bold">{g}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CALCULATORS.filter((c) => c.group === g).map((c) => (
                <Link key={c.slug} to="/calculators/$slug" params={{ slug: c.slug }} className={cardCls}>
                  <h3 className="font-semibold">{c.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{c.blurb}</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
        <div className="mt-10">
          <h2 className="text-2xl font-bold">Questionnaires</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {QUIZZES.map((q) => (
              <Link key={q.slug} to="/calculators/$slug" params={{ slug: q.slug }} className={cardCls}>
                <h3 className="font-semibold">{q.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{q.blurb}</p>
              </Link>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
