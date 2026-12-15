import { createFileRoute, Link } from "@tanstack/react-router";
import { Note, PageHero, Section } from "@/components/site/Bits";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Download, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CHECKLISTS, GLOSSARY, MYTHS } from "@/lib/content";
import { downloadBlob } from "@/lib/download";
import { useT } from "@/lib/i18n";
import { listPosts } from "@/lib/public.functions";
import { seo } from "@/lib/seo";
import { arnLine } from "@/lib/site";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/learn/")({
  loader: () => listPosts(),
  head: () => ({
    meta: seo(
      "Learn",
      "Plain-language investor education on mutual funds, SIPs, tax and goal planning.",
    ),
    links: [{ rel: "canonical", href: "/learn" }],
  }),
  component: Learn,
});

function Learn() {
  const posts = Route.useLoaderData();
  const { tx } = useT();
  const { compliance, contact } = useSite();
  // The file is built on the visitor's device, in English, with the current registration details.
  const download = async (c: (typeof CHECKLISTS)[number]) => {
    try {
      const { checklistPdf } = await import("@/lib/checklist-pdf");
      const blob = await checklistPdf({
        title: c.title,
        items: c.items,
        note: c.note,
        footer: [
          arnLine(compliance),
          "Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
          `${contact.phone} | ${contact.email}`,
        ],
      });
      downloadBlob(blob, `finzen-${c.id}-checklist.pdf`);
    } catch {
      toast.error(tx("We could not prepare the file. Please try again."));
    }
  };
  return (
    <>
      <PageHero
        eyebrow="Investor education"
        title="Learn before you invest"
        intro="Short articles, a glossary and common myths, written in plain words."
      />
      <Section title="Articles">
        <div className="grid gap-4 md:grid-cols-3">
          {posts.map((p) => (
            <Link
              key={p.id}
              to="/learn/$slug"
              params={{ slug: p.slug }}
              className="rounded-3xl border border-border bg-card p-6 transition-colors hover:border-ink"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {p.category} · {p.reading_minutes} min · {p.published_at}
              </p>
              <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
            </Link>
          ))}
        </div>
        <div className="mt-6">
          <Note>{tx("Educational content, not investment advice.")}</Note>
        </div>
      </Section>
      <Section
        title="Checklists to download"
        intro="Short guides to keep handy. Download one, or print them all and tick them off on paper."
        id="checklists"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {CHECKLISTS.map((c) => (
            <article
              key={c.id}
              className="rounded-3xl border border-border bg-card p-6 shadow-soft"
            >
              <h3 className="text-lg font-semibold">{tx(c.title)}</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {c.items.map((it) => (
                  <li key={it} className="flex gap-2">
                    <span
                      aria-hidden
                      className="mt-1 size-4 shrink-0 rounded border-2 border-ink"
                    />
                    <span>{tx(it)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">{tx(c.note)}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="no-print mt-4 rounded-full"
                aria-label={`${tx("Download PDF")}: ${tx(c.title)}`}
                onClick={() => void download(c)}
              >
                <Download /> {tx("Download PDF")}
              </Button>
            </article>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          className="no-print mt-6 rounded-full"
          onClick={() => window.print()}
        >
          <Printer /> {tx("Print checklists")}
        </Button>
      </Section>
      <Section title="Myths and facts" className="bg-muted">
        <Accordion type="single" collapsible className="max-w-3xl">
          {MYTHS.map((m) => (
            <AccordionItem key={m.q} value={m.q}>
              <AccordionTrigger className="text-left text-base">{tx(m.q)}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{tx(m.a)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
      <Section title="Glossary (A–Z)" className="bg-muted">
        <dl className="grid gap-3 md:grid-cols-2">
          {GLOSSARY.map(([term, def]) => (
            <div key={term} className="rounded-2xl border border-border bg-card p-4">
              <dt className="font-semibold">{term}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{tx(def)}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
