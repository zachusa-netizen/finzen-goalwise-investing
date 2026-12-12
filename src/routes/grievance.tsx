import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, PageHero, Section } from "@/components/site/Bits";
import { seo } from "@/lib/seo";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/grievance")({
  head: () => ({ meta: seo("Grievance redressal", "How to raise a complaint with Finzen and escalate it to the AMC, AMFI and SEBI."), links: [{ rel: "canonical", href: "/grievance" }] }),
  component: Page,
});

function Page() {
  const { contact } = useSite();
  const levels = [
    ["Finzen support", `${contact.support_name}, ${contact.email}, ${contact.phone}. We respond within 2 working days.`],
    ["AMC / RTA", "Write to the investor service desk of the Asset Management Company or its Registrar (CAMS / KFintech)."],
    ["AMFI", "Raise a complaint about a distributor with the Association of Mutual Funds in India (amfiindia.com)."],
    ["SEBI SCORES", "Lodge a complaint on scores.sebi.gov.in."],
    ["SEBI Smart ODR", "Use the online dispute resolution portal at smartodr.in."],
  ];
  return (
    <>
      <PageHero eyebrow="Investor protection" title="Grievance redressal" intro="If something is not right, tell us. This is how a complaint moves, step by step." />
      <Section title="Escalation matrix">
        <ol className="max-w-3xl space-y-3">
          {levels.map(([h, p], i) => (
            <li key={h} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-4">
              <span className="flex size-9 items-center justify-center rounded-full bg-lime font-bold text-ink">{i + 1}</span>
              <div><h3 className="font-semibold">{h}</h3><p className="text-sm text-muted-foreground">{p}</p></div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted-foreground">Principal Officer / Compliance contact: {contact.officer_name}, {contact.email}.</p>
      </Section>
      <Section title="Do's and don'ts for investors" className="bg-muted">
        <div className="grid gap-4 md:grid-cols-2">
          <Card><h3 className="font-semibold">Do</h3><ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground"><li>Read scheme related documents before investing.</li><li>Deal only with registered intermediaries and verify the ARN.</li><li>Pay only to the AMC's designated account.</li><li>Keep your nominee, mobile and email updated.</li><li>Check your account statements regularly.</li></ul></Card>
          <Card><h3 className="font-semibold">Don't</h3><ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground"><li>Don't share OTP, PIN or passwords with anyone.</li><li>Don't sign blank forms or cheques.</li><li>Don't pay cash or transfer money to any individual.</li><li>Don't rely on promises of returns from anyone.</li><li>Don't invest on tips or rumours.</li></ul></Card>
        </div>
        <p className="mt-6 text-sm">
          See also the <Link to="/legal/$page" params={{ page: "investor-charter" }} className="underline">Investor Charter and Code of Conduct summary</Link> and our <Link to="/legal/$page" params={{ page: "commission-disclosure" }} className="underline">Commission Disclosure</Link>.
        </p>
      </Section>
    </>
  );
}
