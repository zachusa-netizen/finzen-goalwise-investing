import { createFileRoute, Link } from "@tanstack/react-router";
import { Note, PageHero, Section } from "@/components/site/Bits";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { GLOSSARY, MYTHS } from "@/lib/content";
import { listPosts } from "@/lib/public.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/learn/")({
  loader: () => listPosts(),
  head: () => ({ meta: seo("Learn", "Plain-language investor education on mutual funds, SIPs, tax and goal planning."), links: [{ rel: "canonical", href: "/learn" }] }),
  component: Learn,
});

function Learn() {
  const posts = Route.useLoaderData();
  return (
    <>
      <PageHero eyebrow="Investor education" title="Learn before you invest" intro="Short articles, a glossary and common myths, written in plain words." />
      <Section title="Articles">
        <div className="grid gap-4 md:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.id} to="/learn/$slug" params={{ slug: p.slug }} className="rounded-3xl border border-border bg-card p-6 transition-colors hover:border-ink">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{p.category} · {p.reading_minutes} min · {p.published_at}</p>
              <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
            </Link>
          ))}
        </div>
        <div className="mt-6"><Note>Educational content, not investment advice.</Note></div>
      </Section>
      <Section title="Myths and facts" className="bg-muted">
        <Accordion type="single" collapsible className="max-w-3xl">
          {MYTHS.map((m) => (
            <AccordionItem key={m.q} value={m.q}>
              <AccordionTrigger className="text-left text-base">{m.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{m.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
      <Section title="Glossary (A–Z)">
        <dl className="grid gap-3 md:grid-cols-2">
          {GLOSSARY.map(([term, def]) => (
            <div key={term} className="rounded-2xl border border-border bg-card p-4"><dt className="font-semibold">{term}</dt><dd className="mt-1 text-sm text-muted-foreground">{def}</dd></div>
          ))}
        </dl>
      </Section>
    </>
  );
}
