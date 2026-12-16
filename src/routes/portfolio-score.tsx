import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CasReports } from "@/components/portal/CasReports";
import { Card, Note, PageHero, Section } from "@/components/site/Bits";
import { SmartForm } from "@/components/site/SmartForm";
import { Button } from "@/components/ui/button";
import { leadSchema } from "@/lib/form-schemas";
import { submitLead } from "@/lib/forms.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/portfolio-score")({
  head: () => ({
    meta: seo(
      "Portfolio health score",
      "Check the health of your mutual fund holdings from your account statement. Read on your device, never uploaded. Indicative and educational only.",
    ),
    links: [{ rel: "canonical", href: "/portfolio-score" }],
  }),
  component: PortfolioScore,
});

function PortfolioScore() {
  const send = useServerFn(submitLead);
  return (
    <>
      <PageHero
        eyebrow="Free check"
        title="Portfolio health score"
        intro="Choose your mutual fund account statement and see, in a minute, how your holdings are spread and kept up. The file stays on your device."
      />
      <Section>
        <CasReports
          full={false}
          after={(score, topics) => (
            <div className="no-print grid gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="text-lg font-bold">Talk through your score</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Leave your details and Finzen will call you to go over what the score means. Only
                  the score and the topic names above are sent with your request, not your statement
                  or holdings.
                </p>
                <div className="mt-4">
                  <SmartForm
                    schema={leadSchema}
                    extra={{
                      kind: "contact",
                      interest: "Portfolio health score",
                      message: `Portfolio checkup score: ${score} / 100. Topics to discuss: ${topics.join(", ") || "none"}.`,
                    }}
                    fields={[
                      { name: "name", label: "Name", required: true, autoComplete: "name" },
                      { name: "mobile", label: "Mobile", type: "tel", required: true },
                      {
                        name: "email",
                        label: "Email",
                        type: "email",
                        required: true,
                        autoComplete: "email",
                      },
                      { name: "city", label: "City", autoComplete: "address-level2" },
                    ]}
                    onSubmit={(data) => send({ data })}
                    submitLabel="Request a call"
                    success="Thank you. Finzen will call you to talk through your score."
                  />
                </div>
              </Card>
              <Card>
                <h2 className="text-lg font-bold">See the full reports</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Sign in to the investor portal for scheme-wise holdings, capital-gains and tax
                  reports, goal planning and a net-worth dashboard.
                </p>
                <Button asChild className="mt-4 rounded-full">
                  <Link to="/auth">Sign in or create an account</Link>
                </Button>
              </Card>
            </div>
          )}
        />
        <div className="mt-8">
          <Note>
            The score is an observation for discussion and for education only. It is not a rating
            of you or of any scheme, does not reflect future returns and is not investment advice. Mutual Fund investments are subject
            to market risks, read all scheme related documents carefully.
          </Note>
        </div>
      </Section>
    </>
  );
}
