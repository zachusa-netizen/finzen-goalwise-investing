import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink } from "lucide-react";
import { Card, Note, PageHero, Section } from "@/components/site/Bits";
import { SmartForm, type FieldDef } from "@/components/site/SmartForm";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QUICK_LINKS } from "@/lib/content";
import { investSchema } from "@/lib/form-schemas";
import { submitInvest } from "@/lib/forms.functions";
import { seo } from "@/lib/seo";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/invest")({
  head: () => ({
    meta: seo(
      "Invest online",
      "Start a mutual fund SIP or lumpsum request and continue on the official platform, or enquire about fixed deposits and Pre-IPO shares. Payments never go to Finzen.",
    ),
    links: [{ rel: "canonical", href: "/invest" }],
  }),
  component: Invest,
});

const WHO: FieldDef[] = [
  { name: "name", label: "Name", required: true, autoComplete: "name" },
  { name: "mobile", label: "Mobile", type: "tel", required: true },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
];
const AMOUNT: FieldDef = { name: "amount", label: "Amount in rupees (optional)" };
const NOTES: FieldDef = { name: "message", label: "Anything else we should know?", type: "textarea" };

function Invest() {
  const { links } = useSite();
  const send = useServerFn(submitInvest);
  const platform = (
    <Button asChild size="lg" className="rounded-full">
      <a href={links.invest_url} target="_blank" rel="noopener noreferrer">
        Go to the transaction platform <ExternalLink />
      </a>
    </Button>
  );
  return (
    <>
      <PageHero
        eyebrow="Client zone"
        title="Invest online"
        intro="You transact on official platforms. Finzen never handles your money."
      >
        <div className="mt-6">{platform}</div>
      </PageHero>
      <Section>
        <Tabs defaultValue="mf">
          <TabsList className="mb-6 h-auto flex-wrap justify-start gap-1 rounded-2xl">
            <TabsTrigger value="mf" className="rounded-xl">
              Mutual funds
            </TabsTrigger>
            <TabsTrigger value="fd" className="rounded-xl">
              Fixed deposits
            </TabsTrigger>
            <TabsTrigger value="preipo" className="rounded-xl">
              Pre-IPO shares
            </TabsTrigger>
          </TabsList>

          <TabsContent value="mf" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-5">
              <Card className="lg:col-span-3">
                <h2 className="text-xl font-bold">Start a SIP or lumpsum</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Tell us what you would like to start. Finzen will help you with KYC, scheme
                  documents and the mandate; you place the order yourself on the official platform.
                </p>
                <div className="mt-5">
                  <SmartForm
                    schema={investSchema}
                    extra={{ product: "Mutual fund" }}
                    fields={[
                      ...WHO,
                      {
                        name: "mode",
                        label: "How would you like to invest?",
                        type: "select",
                        options: ["SIP (every month)", "Lumpsum (one time)", "Both"],
                      },
                      {
                        name: "category",
                        label: "Fund category (optional)",
                        type: "select",
                        options: [
                          "Equity",
                          "Hybrid",
                          "Debt",
                          "Tax saving (ELSS)",
                          "Index / ETF",
                          "Not sure yet",
                        ],
                      },
                      AMOUNT,
                      NOTES,
                    ]}
                    onSubmit={(data) => send({ data })}
                    submitLabel="Send request"
                    success={
                      <>
                        <p className="font-medium">Your request has reached Finzen.</p>
                        <p className="mt-1">
                          You can continue on the official platform now. Payments go directly to
                          the Asset Management Company, never to Finzen.
                        </p>
                        <div className="mt-3">{platform}</div>
                      </>
                    }
                  />
                </div>
              </Card>
              <div className="space-y-4 lg:col-span-2">
                <Note>
                  Payments are made directly to the Asset Management Company/ its designated bank
                  account – never to Finzen or any individual. Cheques/UPI must be in favour of the
                  scheme name only.
                </Note>
                <Note>
                  Finzen distributes Regular Plans and receives commission from Asset Management
                  Companies. You may also invest in Direct Plans of any scheme, which have lower
                  expense ratios and no distributor commission. Mutual Fund investments are subject
                  to market risks, read all scheme related documents carefully.
                </Note>
                <Card>
                  <h3 className="font-semibold">Already investing?</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Check the health of your holdings from your account statement.
                  </p>
                  <Button asChild variant="outline" className="mt-3 rounded-full">
                    <Link to="/portfolio-score">Portfolio health score</Link>
                  </Button>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="fd" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-5">
              <Card className="lg:col-span-3">
                <h2 className="text-xl font-bold">Fixed deposit enquiry</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Ask about fixed deposits offered by banks and companies. This is an enquiry only:
                  Finzen shares the issuer&apos;s current terms with you, and any deposit is made by
                  you directly with the bank or company.
                </p>
                <div className="mt-5">
                  <SmartForm
                    schema={investSchema}
                    extra={{ product: "Fixed deposit" }}
                    fields={[
                      ...WHO,
                      {
                        name: "mode",
                        label: "Tenure you have in mind",
                        type: "select",
                        options: ["Up to 1 year", "1 to 3 years", "3 to 5 years", "Over 5 years"],
                      },
                      AMOUNT,
                      NOTES,
                    ]}
                    onSubmit={(data) => send({ data })}
                    submitLabel="Send enquiry"
                    success="Thank you. Finzen will contact you with the issuer's current terms."
                  />
                </div>
              </Card>
              <div className="lg:col-span-2">
                <Note>
                  Fixed deposits are not mutual funds and are outside Finzen&apos;s AMFI
                  registration as a Mutual Fund Distributor. Company fixed deposits are unsecured
                  and are not covered by deposit insurance; bank deposits are insured by DICGC only
                  up to ₹5 lakh per depositor per bank. Interest rates are set by the issuer and can
                  change, interest is taxable, and early withdrawal may carry a penalty. Read the
                  issuer&apos;s terms and credit rating before you decide. Finzen never accepts
                  deposit money.
                </Note>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="preipo" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-5">
              <Card className="lg:col-span-3">
                <h2 className="text-xl font-bold">Pre-IPO (unlisted) shares enquiry</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Ask about shares of companies that are not yet listed on a stock exchange. This is
                  an enquiry only and not an offer or a recommendation to buy any share.
                </p>
                <div className="mt-5">
                  <SmartForm
                    schema={investSchema}
                    extra={{ product: "Pre-IPO shares" }}
                    fields={[
                      ...WHO,
                      {
                        name: "mode",
                        label: "Have you bought unlisted shares before?",
                        type: "select",
                        options: ["Yes", "No"],
                      },
                      AMOUNT,
                      NOTES,
                    ]}
                    onSubmit={(data) => send({ data })}
                    submitLabel="Send enquiry"
                    success="Thank you. Finzen will contact you about your enquiry."
                  />
                </div>
              </Card>
              <div className="lg:col-span-2">
                <Note>
                  Unlisted shares are not mutual funds and are outside Finzen&apos;s AMFI
                  registration as a Mutual Fund Distributor. They are high-risk and hard to sell:
                  there is no exchange price, an IPO may be delayed or may never happen, the listing
                  price can be lower than what you paid, and shares bought before an IPO are locked
                  in for six months after listing. You can lose part or all of your money. Any
                  purchase is made by you directly with the seller through your own demat account;
                  Finzen never holds your money or shares.
                </Note>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <h2 className="mt-12 text-2xl font-bold">Steps to start investing</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            ["Complete KYC", "A one-time identity check, online or on paper."],
            [
              "Open a folio",
              "Choose a scheme after reading its documents; the AMC creates your folio.",
            ],
            [
              "Set up a SIP mandate",
              "Register e-NACH or UPI AutoPay so instalments go straight to the AMC.",
            ],
          ].map(([h, p], i) => (
            <li key={h}>
              <Card>
                <span className="flex size-9 items-center justify-center rounded-full bg-lime font-bold text-ink">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-semibold">{h}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p}</p>
              </Card>
            </li>
          ))}
        </ol>
        <h2 className="mt-10 text-2xl font-bold">Quick links</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map(([label, href]) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 font-medium hover:border-ink"
              >
                {label}
                <ExternalLink className="size-4 shrink-0" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
