import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { useState } from "react";
import { CasReports } from "@/components/portal/CasReports";
import { Card, Note, PageHero, Section } from "@/components/site/Bits";
import { SmartForm } from "@/components/site/SmartForm";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { reviewMessage, type Health } from "@/lib/cas-health";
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

/** Shown once the request is sent: the report file, made on this device with the name just typed. */
function ReportDownload({ save }: { save: () => Promise<void> }) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  return (
    <div className="space-y-3">
      <p>Thank you. Finzen will call you at your preferred time to discuss your portfolio.</p>
      <p>
        Your report is ready. It is made on this device from what is on your screen and is not
        sent to Finzen.
      </p>
      <Button
        className="rounded-full"
        disabled={state === "busy"}
        onClick={() => {
          setState("busy");
          save().then(
            () => setState("idle"),
            () => setState("failed"),
          );
        }}
      >
        <Download /> {state === "busy" ? "Preparing your report…" : "Download Report PDF"}
      </Button>
      {state === "failed" && (
        <p role="alert" className="text-destructive">
          The report could not be prepared. Please try again.
        </p>
      )}
    </div>
  );
}

/** Section 7: an optional request for a conversation. Only the score and topic names go with it. */
function ReviewRequest({
  health,
  topics,
  saveReport,
}: {
  health: Health;
  topics: string[];
  saveReport: (investor: string) => Promise<void>;
}) {
  const send = useServerFn(submitReview);
  const [open, setOpen] = useState(false);
  const [updates, setUpdates] = useState(false);
  const [investor, setInvestor] = useState("");
  return (
    <section aria-labelledby="hc-next" className="no-print grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <h2 id="hc-next" className="text-xl font-bold">
          <span className="mr-2 text-muted-foreground tabular-nums">7.</span>
          Your portfolio deserves a closer look.
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This report provides an initial view based on the information available in your mutual
          fund statement. A more complete review can examine fund suitability, underlying portfolio
          overlap, investment costs, asset allocation and alignment with your financial goals.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Speak with Finzen to understand what your portfolio is doing well, where further review
          may be useful, and whether it remains aligned with your investment objectives.
        </p>
        {!open ? (
          <>
            <Button className="mt-4 rounded-full" size="lg" onClick={() => setOpen(true)}>
              Request a Personal Portfolio Review
            </Button>
            <p className="mt-2 text-sm text-muted-foreground">
              A report file (PDF) of this check can be downloaded once the request is sent.
            </p>
          </>
        ) : (
          <div className="mt-5">
            <p className="mb-4 rounded-md border border-border bg-muted/50 p-3 text-sm">
              Your statement and its figures stay on this device. Only your contact details, the
              points earned, the assessment coverage and the topic names from &ldquo;What needs
              attention&rdquo; are sent. The report file is made on this device and is not sent.
            </p>
            <SmartForm
              schema={reviewSchema}
              extra={{
                kind: "contact",
                interest: "Portfolio Health Check",
                message: reviewMessage(health, topics, updates),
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
              onSubmit={async (data) => {
                const res = await send({ data });
                if (res.ok) setInvestor(data.name);
                return res;
              }}
              submitLabel="Request a Personal Portfolio Review"
              success={<ReportDownload save={() => saveReport(investor)} />}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  id="review-updates"
                  checked={updates}
                  onCheckedChange={(v) => setUpdates(v === true)}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="review-updates"
                  className="text-sm font-normal leading-relaxed text-muted-foreground"
                >
                  Optional: I would also like to receive educational updates from Finzen. This is
                  separate from the request and can be left unticked.
                </Label>
              </div>
            </SmartForm>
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
        intro="Choose your mutual fund Consolidated Account Statement (CAS) to see a snapshot of your existing holdings, an executive summary, a health score with its reasons, and what may be worth a conversation. The file stays on your device and no form stands in the way."
      />
      <Section>
        <CasReports
          full={false}
          after={(health, topics, saveReport) => (
            <ReviewRequest health={health} topics={topics} saveReport={saveReport} />
          )}
        />
        <div className="mt-8 space-y-3">
          <Note>
            The Portfolio Health Check is an educational observation of the holdings in your
            statement. It is not a SEBI rating, a rating of you or of any scheme, or a guarantee of
            returns, and it is not investment advice. It does not tell you to buy, sell or switch
            any scheme. Mutual Fund investments are subject to market risks, read all scheme related
            documents carefully.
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
