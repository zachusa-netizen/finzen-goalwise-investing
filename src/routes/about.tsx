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

const HIGHLIGHTS = [
  "13+ years in tax filing · India & USA",
  "IRS VITA Quality Reviewer",
  "NISM Series V-A certified",
  "Pursuing CFP · Bryant University",
  "B.E. Electrical & Electronics",
] as const;

function About() {
  const { compliance: c } = useSite();
  const creds = [
    ["Name", c.holder],
    ["ARN", c.arn],
    ["EUIN", c.euin],
    ["ARN valid till", c.valid_till],
    ["NISM certification", c.nism_cert],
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
      <Section title="Meet your partner" className="bg-muted">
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
              Founder, Finzen · {c.arn} · EUIN {c.euin}
            </figcaption>
          </figure>
          <div>
            <ul className="mb-5 flex flex-wrap gap-2" aria-label="Highlights">
              {HIGHLIGHTS.map((h) => (
                <li
                  key={h}
                  className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-sm font-semibold text-ink"
                >
                  {h}
                </li>
              ))}
            </ul>
            <div className="max-w-2xl space-y-4 leading-relaxed text-muted-foreground">
              <p>
                John brings{" "}
                <strong className="text-foreground">
                  13+ years of income tax filing experience across India and the USA
                </strong>
                . In the United States he serves as a Quality Reviewer in the IRS VITA (Volunteer
                Income Tax Assistance) programme. He holds a B.E. in Electrical and Electronics
                Engineering (2007–2011) and is currently pursuing CFP education at Bryant
                University.
              </p>
              <p>
                At Finzen, John focuses on creating sustainable wealth for families in India and
                abroad. His approach is holistic and 360-degree: tax, investments and the goals that
                matter to each family, planned together so that money supports the life you want.
              </p>
              <p>
                John is NISM Series V-A certified for Mutual Fund Distributors (valid until 11 June
                2027) and works as an AMFI Registered Mutual Fund Distributor.
              </p>
              <p>
                Away from work, John loves serving his community and spending time with family and
                friends. He is supported every step of the way by his wife and son. Helping families
                move towards financial freedom and plan their taxes well is what he enjoys most.
              </p>
            </div>
          </div>
        </div>
      </Section>
      <Section title="Giving back">
        <div className="rounded-[2rem] bg-ink p-8 text-background md:p-10">
          <h3 className="font-display text-2xl font-bold text-lime md:text-3xl">
            Priceless Pricing for income tax return filing
          </h3>
          <p className="mt-3 max-w-2xl text-background/85">
            John created Priceless Pricing for income tax return filing in India. The proceeds go to
            charity, supporting students from rural and deprived communities. Good financial habits
            and a good education both start with someone showing up to help.
          </p>
        </div>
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
      <CtaBand />
    </>
  );
}
