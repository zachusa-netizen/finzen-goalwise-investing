import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { Card, Note, PageHero, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { QUICK_LINKS } from "@/lib/content";
import { seo } from "@/lib/seo";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/invest")({
  head: () => ({ meta: seo("Invest online", "Links to official transaction platforms and investor services. Payments go directly to the AMC."), links: [{ rel: "canonical", href: "/invest" }] }),
  component: Invest,
});

function Invest() {
  const { links } = useSite();
  return (
    <>
      <PageHero eyebrow="Client zone" title="Invest online" intro="You transact on official platforms. Finzen never handles your money.">
        <Button asChild size="lg" className="mt-6 rounded-full"><a href={links.invest_url} target="_blank" rel="noopener noreferrer">Go to the transaction platform <ExternalLink /></a></Button>
      </PageHero>
      <Section>
        <Note>Payments are made directly to the Asset Management Company/ its designated bank account – never to Finzen or any individual. Cheques/UPI must be in favour of the scheme name only.</Note>
        <h2 className="mt-10 text-2xl font-bold">Steps to start investing</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {[["Complete KYC", "A one-time identity check, online or on paper."], ["Open a folio", "Choose a scheme after reading its documents; the AMC creates your folio."], ["Set up a SIP mandate", "Register e-NACH or UPI AutoPay so instalments go straight to the AMC."]].map(([h, p], i) => (
            <li key={h}><Card><span className="flex size-9 items-center justify-center rounded-full bg-lime font-bold text-ink">{i + 1}</span><h3 className="mt-3 font-semibold">{h}</h3><p className="mt-1 text-sm text-muted-foreground">{p}</p></Card></li>
          ))}
        </ol>
        <h2 className="mt-10 text-2xl font-bold">Quick links</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map(([label, href]) => (
            <li key={href}><a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 font-medium hover:border-ink">{label}<ExternalLink className="size-4 shrink-0" aria-hidden /></a></li>
          ))}
        </ul>
      </Section>
    </>
  );
}
