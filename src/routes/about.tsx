import { createFileRoute } from "@tanstack/react-router";
import { Card, CtaBand, PageHero, Section } from "@/components/site/Bits";
import { CfpProcess } from "@/components/site/CfpProcess";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: seo(
      "About Finzen",
      "Who we are, how we work and our registrations as an AMFI Registered Mutual Fund Distributor.",
    ),
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

const HIGHLIGHTS = ["about.h1", "about.h2", "about.h3", "about.h4", "about.h5"] as const;

function About() {
  const { compliance: c } = useSite();
  const { t } = useT();
  const creds = [
    [t("about.c.name"), c.holder],
    ["ARN", c.arn],
    ["EUIN", c.euin],
    [t("arn.valid"), c.valid_till],
    [t("about.c.nism"), c.nism_cert],
    [t("about.c.since"), c.amfi_since],
    ["KYD", t("about.c.done")],
  ];
  return (
    <>
      <PageHero eyebrow={t("nav.about")} title={t("about.title")} intro={t("about.intro")} />
      <Section title={t("about.mission")}>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["about.v1.t", "about.v1.d"],
            ["about.v2.t", "about.v2.d"],
            ["about.v3.t", "about.v3.d"],
          ].map(([h, p]) => (
            <Card key={h}>
              <h3 className="text-lg font-semibold">{t(h as "about.v1.t")}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(p as "about.v1.d")}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section title={t("about.meet")} className="bg-muted">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <figure>
            <img
              src="/brand/john-abraham.jpg"
              alt={`${c.holder}, founder of Finzen`}
              width={480}
              height={480}
              loading="lazy"
              className="aspect-square w-full max-w-xs rounded-[2rem] border-4 border-lime object-cover shadow-soft"
            />
            <figcaption className="mt-3 text-sm text-muted-foreground">
              <strong className="text-foreground">{c.holder}</strong>
              <br />
              {t("about.founder")} · {c.arn} · EUIN {c.euin}
            </figcaption>
          </figure>
          <div>
            <ul className="mb-5 flex flex-wrap gap-2" aria-label={t("about.hl")}>
              {HIGHLIGHTS.map((h) => (
                <li
                  key={h}
                  className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-sm font-semibold text-ink"
                >
                  {t(h)}
                </li>
              ))}
            </ul>
            <div className="max-w-2xl space-y-4 leading-relaxed text-muted-foreground">
              <p>{t("about.p1")}</p>
              <p>{t("about.p2")}</p>
              <p>{t("about.p3")}</p>
              <p>{t("about.p4")}</p>
            </div>
          </div>
        </div>
      </Section>
      <Section title={t("about.give.title")}>
        <div className="rounded-[2rem] bg-ink p-8 text-background md:p-10">
          <h3 className="font-display text-2xl font-bold text-lime md:text-3xl">
            {t("about.give.h")}
          </h3>
          <p className="mt-3 max-w-2xl text-background/85">{t("about.give.t")}</p>
        </div>
      </Section>
      <CfpProcess withCta={false} />
      <Section title={t("about.creds")}>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {creds.map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-border bg-card p-4">
              <dt className="text-sm text-muted-foreground">{k}</dt>
              <dd className="mt-1 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <CtaBand />
    </>
  );
}
