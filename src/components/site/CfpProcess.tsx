import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Note, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { CFP_STEPS } from "@/lib/content";

/** Our USP: a 7-step, CFP-style planning process. */
export function CfpProcess({ withCta = true }: { withCta?: boolean }) {
  return (
    <Section
      id="process"
      title="Our 7-step, CFP-style planning process"
      intro="Most people start with a product. We start with you. Every family we work with follows the same disciplined seven steps used in professional financial planning."
    >
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CFP_STEPS.map((s, i) => {
          const last = i === CFP_STEPS.length - 1;
          return (
            <li
              key={s.title}
              className={`group relative rounded-3xl border p-6 transition-all hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${last ? "border-ink bg-ink text-background lg:col-span-1" : "border-border bg-card hover:border-ink"}`}
            >
              <span className="flex size-10 items-center justify-center rounded-full border-2 border-ink bg-lime font-display text-lg font-bold text-ink" aria-hidden>
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className={`mt-2 text-sm ${last ? "text-background/80" : "text-muted-foreground"}`}>{s.text}</p>
            </li>
          );
        })}
        <li className="flex flex-col justify-center rounded-3xl bg-lime p-6 text-ink">
          <p className="font-display text-xl font-bold leading-snug">Plan first. Invest second.</p>
          {withCta && (
            <Button asChild className="mt-4 w-fit rounded-full">
              <Link to="/contact">Start with step 1 <ArrowRight /></Link>
            </Button>
          )}
        </li>
      </ol>
      <div className="mt-6 max-w-3xl">
        <Note>
          This is a planning process modelled on the 7-step framework used by CFP professionals. Finzen is an AMFI Registered Mutual Fund Distributor and
          this is general education and assistance, not investment advice.
        </Note>
      </div>
    </Section>
  );
}
