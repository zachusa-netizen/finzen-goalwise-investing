import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck } from "lucide-react";
import hero from "@/assets/finzen-hero.jpg.asset.json";
import { Card, Counter, CtaBand, Note, Section } from "@/components/site/Bits";
import { AmcStrip } from "@/components/site/AmcStrip";
import { CfpProcess } from "@/components/site/CfpProcess";
import { ReachSection } from "@/components/site/ReachSection";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { CALCULATORS } from "@/lib/calculators";
import { FAQS, SERVICES, STEPS, WHY } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { getHomeData } from "@/lib/public.functions";
import { seo } from "@/lib/seo";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/")({
  loader: () => getHomeData(),
  head: () => ({
    meta: seo(
      "Plan Your Goals. Invest with Discipline",
      "Finzen is an AMFI Registered Mutual Fund Distributor helping families invest in mutual funds around their goals.",
    ),
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FinancialService",
          name: "Finzen",
          slogan: "Lifelong financial partner",
          founder: { "@type": "Person", name: "John Zachariah John Abraham" },
          areaServed: [
            "India",
            "United States",
            "Canada",
            "Spain",
            "Netherlands",
            "Germany",
            "United Arab Emirates",
            "Oman",
            "Australia",
            "Kuwait",
          ].map((name) => ({ "@type": "Country", name })),
          address: {
            "@type": "PostalAddress",
            streetAddress: "2/431 Kumaran Nagar, Subbulapuram, KV Nallur",
            postalCode: "627753",
            addressRegion: "Tamil Nadu",
            addressCountry: "IN",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { t } = useT();
  const site = useSite();
  const { testimonials, posts } = Route.useLoaderData();
  const { stats, trust, compliance } = site;
  const badges = [
    trust.arn && compliance.arn,
    trust.amfi && "AMFI Registered",
    trust.nism && "NISM certified",
    trust.experience && stats.years > 0 && `${stats.years}+ years of experience`,
    trust.kyd && "KYD compliant",
  ].filter((b): b is string => Boolean(b));
  // Figures with no value yet are hidden rather than shown as "[X]".
  const figures: [string, number, string, string][] = (
    [
      ["Assets Under Distribution (AUM)", stats.aum_cr, "₹", "+ Cr"],
      ["Monthly SIP inflow", stats.sip_inflow, "₹", "+"],
      ["Purchase inflow", stats.purchase_inflow, "₹", "+"],
      ["Active SIPs", stats.sips, "", "+"],
      ["Active Clients", stats.clients, "", "+"],
      ["Active Folios", stats.folios, "", ""],
      ["Years in Business", stats.years, "", "+"],
      ["AMC Partners", stats.amcs, "", ""],
    ] as [string, number, string, string][]
  ).filter(([, value]) => value > 0);

  return (
    <>
      <section className="bg-lime-soft">
        <div className="container-page grid items-center gap-10 py-12 md:py-20 lg:grid-cols-2">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <p className="inline-block rounded-full bg-ink px-3 py-1 text-xs font-semibold uppercase tracking-wider text-lime">
                {t("hero.tag")}
              </p>
              <a
                href="#process"
                className="inline-block rounded-full border-2 border-ink px-3 py-1 text-xs font-semibold uppercase tracking-wider hover:bg-ink hover:text-lime"
              >
                {t("hero.usp")} →
              </a>
              <a
                href="#reach"
                className="inline-block rounded-full border-2 border-ink px-3 py-1 text-xs font-semibold uppercase tracking-wider hover:bg-ink hover:text-lime"
              >
                {t("hero.reach")} →
              </a>
            </div>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">{t("hero.title")}</h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">{t("hero.sub")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full">
                <Link to="/portfolio-score">{t("cta.health")}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/calculators/$slug" params={{ slug: "sip" }}>
                  {t("cta.sip")}
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="rounded-full">
                <Link to="/contact">
                  {t("cta.consult")} <ArrowRight />
                </Link>
              </Button>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">{t("risk.line")}</p>
          </div>
          <img
            src={hero.url}
            alt="A couple reviewing their goals together at home"
            width={1200}
            height={900}
            fetchPriority="high"
            className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-soft"
          />
        </div>
        <ul className="container-page flex flex-wrap gap-2 pb-10" aria-label="Registrations">
          {badges.map((b) => (
            <li
              key={b}
              className="flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-sm font-medium text-gold-foreground"
            >
              <BadgeCheck className="size-4" aria-hidden /> {b}
            </li>
          ))}
        </ul>
      </section>

      <Section title="Why families choose Finzen">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => (
            <li key={w.title} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <BadgeCheck className="size-6" aria-hidden />
              <h3 className="mt-3 font-semibold">{w.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{w.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <CfpProcess />

      <ReachSection />

      <Section title={t("sec.stats")} className="bg-muted">
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {figures.map(([label, value, pre, suf]) => (
            <Card key={label} className="p-5">
              <dd className="text-2xl font-bold md:text-3xl">
                <Counter value={value} prefix={pre} suffix={suf} />
              </dd>
              <dt className="mt-1 text-sm text-muted-foreground">
                {label}
                {label.startsWith("Assets") ? ` as on ${stats.as_on}` : ""}
              </dt>
            </Card>
          ))}
        </dl>
        <p className="mt-4 text-xs text-muted-foreground">
          Figures are as per RTA (CAMS/KFintech) records for {compliance.arn} as on the date stated
          and are unaudited.
        </p>
      </Section>

      <Section title={t("sec.services")} className="bg-muted">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.slice(0, 6).map((s) => (
            <Card key={s.id}>
              <h3 className="text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.short}</p>
            </Card>
          ))}
        </div>
        <Button asChild variant="outline" className="mt-6 rounded-full">
          <Link to="/services">
            {t("cta.viewAll")} <ArrowRight />
          </Link>
        </Button>
      </Section>

      <Section title={t("sec.how")}>
        <ol className="grid gap-4 md:grid-cols-5">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-3xl border border-border bg-card p-5">
              <span className="flex size-9 items-center justify-center rounded-full bg-lime font-bold text-ink">
                {i + 1}
              </span>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={t("sec.calcs")} className="bg-muted">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CALCULATORS.filter((c) => c.featured).map((c) => (
            <Link
              key={c.slug}
              to="/calculators/$slug"
              params={{ slug: c.slug }}
              className="rounded-3xl border border-border bg-card p-6 transition-colors hover:border-ink"
            >
              <h3 className="font-semibold">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.blurb}</p>
            </Link>
          ))}
        </div>
        <Button asChild variant="outline" className="mt-6 rounded-full">
          <Link to="/calculators">
            {t("cta.viewAll")} <ArrowRight />
          </Link>
        </Button>
        <Button asChild className="ml-3 mt-6 rounded-full">
          <Link to="/portfolio-score">{t("nav.score")}</Link>
        </Button>
      </Section>

      <Section title={t("sec.testimonials")}>
        {testimonials.length === 0 ? (
          <p className="text-muted-foreground">
            Client feedback appears here once it has been shared with consent and approved.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {testimonials.slice(0, 3).map((x) => (
              <Card key={x.id}>
                <blockquote className="leading-relaxed">“{x.quote}”</blockquote>
                <p className="mt-4 text-sm font-medium">
                  {x.name}
                  {x.city ? `, ${x.city}` : ""}
                </p>
              </Card>
            ))}
          </div>
        )}
        <Button asChild variant="outline" className="mt-6 rounded-full">
          <Link to="/testimonials">
            {t("nav.testimonials")} <ArrowRight />
          </Link>
        </Button>
      </Section>

      <Section title={t("sec.partners")} className="bg-muted">
        <AmcStrip />
        <p className="mt-4 text-xs text-muted-foreground">
          Names and logos are property of the respective AMCs. Finzen is not affiliated with,
          endorsed by or an agent of any single AMC unless stated.
        </p>
      </Section>

      <Section title={t("sec.learn")}>
        <div className="grid gap-4 md:grid-cols-3">
          {posts.map((p) => (
            <Link
              key={p.id}
              to="/learn/$slug"
              params={{ slug: p.slug }}
              className="rounded-3xl border border-border bg-card p-6 transition-colors hover:border-ink"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {p.category} · {p.reading_minutes} min
              </p>
              <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section title={t("sec.faq")} className="bg-muted">
        <Accordion type="single" collapsible className="max-w-3xl">
          {FAQS.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-left text-base">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-6 max-w-3xl">
          <Note>
            Information on this website is for general education only and is not investment advice.
          </Note>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
