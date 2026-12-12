import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CtaBand, PageHero, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services")({
  head: () => ({ meta: seo("Services", "Mutual fund distribution, goal-based planning assistance, onboarding and service support from Finzen."), links: [{ rel: "canonical", href: "/services" }] }),
  component: Services,
});

function Services() {
  const { t } = useT();
  return (
    <>
      <PageHero eyebrow={t("nav.services")} title="How Finzen helps you invest" intro="We are a distributor: we help you invest in mutual fund schemes and assist with everything around them. We do not provide investment advice." />
      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          {SERVICES.map((s) => (
            <Card key={s.id}>
              <h2 id={s.id} className="text-xl font-semibold">{s.title}</h2>
              <p className="mt-2 text-muted-foreground">{s.short}</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div><dt className="font-semibold">Who is it for</dt><dd className="text-muted-foreground">{s.who}</dd></div>
                <div><dt className="font-semibold">How it works</dt><dd className="text-muted-foreground">{s.how}</dd></div>
              </dl>
              <Button asChild className="mt-5 rounded-full"><Link to="/contact" search={{ topic: s.title }}>{t("cta.enquire")}</Link></Button>
            </Card>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
