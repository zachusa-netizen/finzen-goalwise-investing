import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, PageHero, Section } from "@/components/site/Bits";
import { useT } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/grievance")({
  head: () => ({
    meta: seo(
      "Grievance redressal",
      "How to raise a complaint with Finzen and escalate it to the AMC, AMFI and SEBI.",
    ),
    links: [{ rel: "canonical", href: "/grievance" }],
  }),
  component: Page,
});

const DO = [
  "Read scheme related documents before investing.",
  "Deal only with registered intermediaries and verify the ARN.",
  "Pay only to the AMC's designated account.",
  "Keep your nominee, mobile and email updated.",
  "Check your account statements regularly.",
];
const DONT = [
  "Don't share OTP, PIN or passwords with anyone.",
  "Don't sign blank forms or cheques.",
  "Don't pay cash or transfer money to any individual.",
  "Don't rely on promises of returns from anyone.",
  "Don't invest on tips or rumours.",
];

function Page() {
  const { contact } = useSite();
  const { tx } = useT();
  const levels = [
    [
      tx("Finzen support"),
      `${contact.support_name}, ${contact.email}, ${contact.phone}. ${tx("We respond within 2 working days.")}`,
    ],
    [
      "AMC / RTA",
      tx("Write to the investor service desk of the Asset Management Company or its Registrar (CAMS / KFintech)."),
    ],
    [
      "AMFI",
      tx("Raise a complaint about a distributor with the Association of Mutual Funds in India (amfiindia.com)."),
    ],
    ["SEBI SCORES", tx("Lodge a complaint on scores.sebi.gov.in.")],
    ["SEBI Smart ODR", tx("Use the online dispute resolution portal at smartodr.in.")],
  ];
  return (
    <>
      <PageHero
        eyebrow="Investor protection"
        title="Grievance redressal"
        intro="If something is not right, tell us. This is how a complaint moves, step by step."
      />
      <Section title="Escalation matrix">
        <ol className="max-w-3xl space-y-3">
          {levels.map(([h, p], i) => (
            <li
              key={h}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-4"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-lime font-bold text-ink">
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold">{h}</h3>
                <p className="text-sm text-muted-foreground">{p}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted-foreground">
          {tx("Principal Officer / Compliance contact:")} {contact.officer_name}, {contact.email}.
        </p>
      </Section>
      <Section title="Do's and don'ts for investors" className="bg-muted">
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["Do", DO],
              ["Don't", DONT],
            ] as const
          ).map(([h, items]) => (
            <Card key={h}>
              <h3 className="font-semibold">{tx(h)}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {items.map((x) => (
                  <li key={x}>{tx(x)}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
        <p className="mt-6 text-sm">
          {tx("See also:")}{" "}
          <Link to="/legal/$page" params={{ page: "investor-charter" }} className="underline">
            {tx("Investor Charter and Code of Conduct summary")}
          </Link>
          {" · "}
          <Link to="/legal/$page" params={{ page: "commission-disclosure" }} className="underline">
            {tx("Commission Disclosure")}
          </Link>
        </p>
      </Section>
    </>
  );
}
