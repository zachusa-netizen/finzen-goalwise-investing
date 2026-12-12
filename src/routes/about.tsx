import { createFileRoute } from "@tanstack/react-router";
import { Card, CtaBand, PageHero, Section } from "@/components/site/Bits";
import { CfpProcess } from "@/components/site/CfpProcess";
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

function About() {
  const { compliance: c } = useSite();
  const creds = [
    ["Name", c.holder],
    ["ARN", c.arn],
    ["EUIN", c.euin],
    ["ARN valid till", c.valid_till],
    ["NISM certificate no.", c.nism_cert],
    ["Registered with AMFI since", c.amfi_since],
    ["KYD", "Completed"],
  ];
  return (
    <>
      <PageHero
        eyebrow="About"
        title="A lifelong financial partner for your family's goals"
        intro="Finzen helps families invest in mutual funds patiently, with clear information and steady support."
      />
      <Section title="Mission, values and philosophy">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            [
              "Long-term",
              "Goals take years. We help you stay the course through market ups and downs.",
            ],
            [
              "Goal-based",
              "Every rupee has a purpose and a date. We help you map investments to goals.",
            ],
            [
              "Discipline",
              "Regular investing and periodic reviews matter more than timing the market.",
            ],
          ].map(([h, p]) => (
            <Card key={h}>
              <h3 className="text-lg font-semibold">{h}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section title="Founder" className="bg-muted">
        <Card className="grid max-w-3xl gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
          <img
            src="/brand/john-abraham.jpg"
            alt={`${c.holder}, founder of Finzen`}
            width={160}
            height={160}
            loading="lazy"
            className="size-32 rounded-3xl border-4 border-lime object-cover"
          />
          <div>
            <h3 className="text-lg font-semibold">{c.holder}</h3>
            <p className="text-sm text-muted-foreground">
              Founder · {c.arn} · EUIN {c.euin}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              John helps families turn money into a plan, following a structured, CFP-style process
              and a long-term, goal-first mindset. [Add qualifications, NISM certification and years
              of experience.]
            </p>
          </div>
        </Card>
      </Section>
      <CfpProcess withCta={false} />
      <Section title="Credentials & registrations">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {creds.map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-border bg-card p-4">
              <dt className="text-sm text-muted-foreground">{k}</dt>
              <dd className="mt-1 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Milestones" className="bg-muted">
        <ol className="max-w-2xl space-y-4 border-l-2 border-ink pl-6">
          {[
            "[Year]: Registered with AMFI",
            "[Year]: First office opened",
            "[Year]: [Milestone to be provided]",
          ].map((m) => (
            <li key={m} className="text-muted-foreground">
              {m}
            </li>
          ))}
        </ol>
      </Section>
      <CtaBand />
    </>
  );
}
