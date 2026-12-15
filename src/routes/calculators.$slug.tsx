import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CalcView, QuizView } from "@/components/site/CalcView";
import { CashflowCalc } from "@/components/site/CashflowCalc";
import { PageHero, Section } from "@/components/site/Bits";
import { findCalc } from "@/lib/calculators";
import { findQuiz } from "@/lib/quizzes";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/calculators/$slug")({
  loader: ({ params }) => {
    const item = findCalc(params.slug) ?? findQuiz(params.slug);
    if (!item) throw notFound();
    return { title: item.title, blurb: item.blurb };
  },
  head: ({ params, loaderData }) => ({
    meta: loaderData ? seo(loaderData.title, `${loaderData.blurb} Illustrative only.`) : [{ title: "Calculator | Finzen" }, { name: "robots", content: "noindex" }],
    links: [{ rel: "canonical", href: `/calculators/${params.slug}` }],
  }),
  notFoundComponent: () => (
    <Section title="Calculator not found"><Link to="/calculators" className="underline">See all calculators</Link></Section>
  ),
  component: Page,
});

function Page() {
  const { slug } = Route.useParams();
  const calc = findCalc(slug);
  const quiz = findQuiz(slug);
  const item = calc ?? quiz;
  if (!item) return null;
  return (
    <>
      <PageHero eyebrow="Calculator" title={item.title} intro={item.blurb} />
      <Section>
        {calc?.custom === "cashflows" ? (
          <CashflowCalc calc={calc} />
        ) : calc ? (
          <CalcView key={slug} calc={calc} />
        ) : quiz ? (
          <QuizView key={slug} quiz={quiz} />
        ) : null}
      </Section>
    </>
  );
}
