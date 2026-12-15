import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CtaBand, Note, PageHero, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { optionalServices, SERVICES } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: seo(
      "Services",
      "Mutual fund distribution, goal-based planning assistance, onboarding and service support from Finzen.",
    ),
    links: [{ rel: "canonical", href: "/services" }],
  }),
  component: Services,
});

function Services() {
  const { t, tx } = useT();
  const others = optionalServices(useSite());
  return (
    <>
      <PageHero
        eyebrow={t("nav.services")}
        title="How Finzen helps you invest"
        intro="We are a distributor: we help you invest in mutual fund schemes and assist with everything around them. We do not provide investment advice."
      />
      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          {SERVICES.map((s) => (
            <Card key={s.id}>
              <h2 id={s.id} className="text-xl font-semibold">
                {tx(s.title)}
              </h2>
              <p className="mt-2 text-muted-foreground">{tx(s.short)}</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="font-semibold">{tx("Who is it for")}</dt>
                  <dd className="text-muted-foreground">{tx(s.who)}</dd>
                </div>
                <div>
                  <dt className="font-semibold">{tx("How it works")}</dt>
                  <dd className="text-muted-foreground">{tx(s.how)}</dd>
                </div>
              </dl>
              <Button asChild className="mt-5 rounded-full">
                <Link to="/contact" search={{ topic: s.title }}>
                  {t("cta.enquire")}
                </Link>
              </Button>
            </Card>
          ))}
        </div>
      </Section>
      {others.length > 0 && (
        <Section
          id="other-services"
          title="Other services"
          intro="These are separate from mutual fund distribution. Each one has its own registration, rules and risks."
          className="bg-muted"
        >
          <div className="grid gap-5 md:grid-cols-2">
            {others.map((s) => (
              <Card key={s.id}>
                <h3 id={s.id} className="text-xl font-semibold">
                  {tx(s.title)}
                </h3>
                <p className="mt-2 text-muted-foreground">{tx(s.short)}</p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="font-semibold">{tx("Who is it for")}</dt>
                    <dd className="text-muted-foreground">{tx(s.who)}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">{tx("How it works")}</dt>
                    <dd className="text-muted-foreground">{tx(s.how)}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">{tx(s.regLabel)}</dt>
                    <dd className="text-muted-foreground">{s.reg}</dd>
                  </div>
                </dl>
                <div className="mt-4">
                  <Note>{tx(s.notice)}</Note>
                </div>
                <Button asChild className="mt-5 rounded-full">
                  <Link to="/contact" search={{ topic: s.title }}>
                    {t("cta.enquire")}
                  </Link>
                </Button>
              </Card>
            ))}
          </div>
        </Section>
      )}
      <CtaBand />
    </>
  );
}
