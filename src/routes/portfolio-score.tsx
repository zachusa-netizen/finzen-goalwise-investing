import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { CasReports } from "@/components/portal/CasReports";
import { Card, Note, PageHero, Section } from "@/components/site/Bits";
import { SmartForm } from "@/components/site/SmartForm";
import { Button } from "@/components/ui/button";
import { reviewMessage } from "@/lib/cas-health";
import { CONTACT_TIMES, reviewSchema } from "@/lib/form-schemas";
import { submitReview } from "@/lib/forms.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/portfolio-score")({
  head: () => ({
    meta: seo(
      "Portfolio Health Check",
      "A free, educational health check of your existing mutual fund holdings from your account statement. Read on your device, not uploaded. Not a rating and not investment advice.",
    ),
    links: [{ rel: "canonical", href: "/portfolio-score" }],
  }),
  component: PortfolioScore,
});

/** Section 7: an optional request for a conversation. Only the score and topic names go with it. */
function ReviewRequest({
  score,
  topics,
  coverage,
}: {
  score: number | null;
  topics: string[];
  coverage: number;
}) {
  const send = useServerFn(submitReview);
  const [open, setOpen] = useState(false);
  return (
    <section aria-labelledby="hc-next" className="no-print grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <h2 id="hc-next" className="text-xl font-bold">
          <span className="mr-2 text-muted-foreground tabular-nums">7.</span>
          Would you like a professional review of your portfolio?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Get a complimentary portfolio discussion with Finzen to understand your existing
          investments, diversification and goal alignment.
        </p>
        {!open ? (
          <Button className="mt-4 rounded-full" size="lg" onClick={() => setOpen(true)}>
            Request My Portfolio Review
          </Button>
        ) : (
          <div className="mt-5">
            <p className="mb-4 rounded-md border border-border bg-muted/50 p-3 text-sm">
              Your statement and its figures stay on this device. Only your contact details, the
              score with its assessment coverage and the topic names from &ldquo;What needs
              attention&rdquo; are sent.
            </p>
            <SmartForm
              schema={reviewSchema}
              extra={{
                kind: "contact",
                interest: "Portfolio Health Check",
                message: reviewMessage(score, topics, coverage),
              }}
              fields={[
                { name: "name", label: "Name", required: true, autoComplete: "name" },
                { name: "mobile", label: "Mobile number", type: "tel", required: true },
                { name: "email", label: "Email (optional)", type: "email", autoComplete: "email" },
                {
                  name: "preferred_time",
                  label: "Preferred contact time",
                  type: "select",
                  options: CONTACT_TIMES,
                  required: true,
                },
              ]}
              onSubmit={(data) => send({ data })}
              submitLabel="Request My Portfolio Review"
              success="Thank you. Finzen will call you at your preferred time to discuss your portfolio."
            />
          </div>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          The discussion is with Finzen as a Mutual Fund Distributor. Anything proposed for a
          particular scheme is assessed separately with you, with the scheme documents, the
          applicable disclosures and your consent.
        </p>
      </Card>
      <Card>
        <h2 className="text-lg font-bold">See the full reports</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to the investor portal for scheme-wise holdings, capital-gains and tax reports,
          goal planning and a net-worth dashboard.
        </p>
        <Button asChild variant="outline" className="mt-4 rounded-full">
          <Link to="/auth">Sign in or create an account</Link>
        </Button>
      </Card>
    </section>
  );
}

function PortfolioScore() {
  return (
    <>
      <PageHero
        eyebrow="Free check"
        title="Portfolio Health Check"
        intro="Choose your mutual fund account statement to see a snapshot of your existing holdings, a health score with its reasons, and what may be worth a conversation. The file stays on your device and no form stands in the way."
      />
      <Section>
        <CasReports
          full={false}
          after={(score, topics, coverage) => (
            <ReviewRequest score={score} topics={topics} coverage={coverage} />
          )}
        />
        <div className="mt-8 space-y-3">
          <Note>
            The Portfolio Health Check is an educational observation of the holdings in your
            statement. It is not a SEBI rating, a rating of you or of any scheme, or a guarantee
            of returns, and it is not investment advice. It does not tell you to buy, sell or
            switch any scheme. Mutual Fund investments are subject to market risks, read all
            scheme related documents carefully.
          </Note>
          <Note>
            Finzen is an AMFI Registered Mutual Fund Distributor, not a SEBI Registered Investment
            Adviser, and receives commission from Asset Management Companies for distribution of
            Regular Plans. Every scheme also has a Direct Plan, with a lower expense ratio and no
            distributor commission, which you may invest in by approaching the AMC yourself.
          </Note>
        </div>
      </Section>
    </>
  );
}
