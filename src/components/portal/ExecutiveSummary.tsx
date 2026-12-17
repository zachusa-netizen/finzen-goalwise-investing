import { Check, CircleAlert, Search } from "lucide-react";
import { useMemo } from "react";
import { Card } from "@/components/site/Bits";
import type { Health } from "@/lib/cas-health";
import {
  ALLOCATION_NOTE,
  day,
  EXPLAIN,
  GROUP_ORDER,
  GROUPS,
  groupObservations,
  observations,
  overviewFacts,
  scoreSummary,
  type Explanation,
} from "@/lib/cas-summary";

const ICON = { positive: Check, attention: CircleAlert, review: Search } as const;

/** "What this means" and "Why it matters", folded away until asked for. */
export function Explain({ text, className = "" }: { text: Explanation; className?: string }) {
  return (
    <details className={`text-sm ${className}`}>
      <summary className="cursor-pointer font-medium underline-offset-2 hover:underline">
        What this means
      </summary>
      <p className="mt-1 text-muted-foreground">{text.means}</p>
      {text.matters && (
        <p className="mt-1 text-muted-foreground">
          <span className="font-semibold text-foreground">Why it matters: </span>
          {text.matters}
        </p>
      )}
    </details>
  );
}

/** The first thing shown after a statement is read: the same summary that opens the report file. */
export function ExecutiveSummary({ health, today }: { health: Health; today: string }) {
  const f = health.facts;
  const s = scoreSummary(health);
  const groups = useMemo(() => groupObservations(observations(health)), [health]);
  const count = (status: string) => health.parts.filter((p) => p.status === status).length;
  return (
    <section aria-labelledby="hc-summary" data-testid="exec-summary">
      <Card className="space-y-6">
        <div>
          <h2 id="hc-summary" className="text-2xl font-bold">
            Executive summary
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Report date: {day(today)} · Portfolio valued on: {day(f.asOn) || "not stated"}
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-3">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {overviewFacts(f).map((x) => (
                <div key={x.label}>
                  <dt className="text-xs text-muted-foreground">{x.label}</dt>
                  <dd className="mt-0.5 font-bold tabular-nums">{x.value}</dd>
                </div>
              ))}
            </dl>
            <div>
              <p className="text-xs text-muted-foreground">
                Asset allocation · {ALLOCATION_NOTE}
              </p>
              <p className="mt-1 text-sm font-medium">
                {f.mix.map((m) => `${m.label} ${Math.round(m.share * 100)}%`).join(" · ")}
              </p>
            </div>
          </div>
          <div className="rounded-2xl bg-ink p-5 text-lime lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider">
              Portfolio health assessment
            </p>
            <p data-testid="summary-earned" className="mt-2 text-lg font-bold">
              {s.earned}
            </p>
            <p data-testid="summary-coverage" className="mt-1 font-semibold text-white">
              {s.coverage}
            </p>
            <div className="mt-2 h-1.5 rounded-full bg-lime/25" aria-hidden>
              <div className="h-1.5 rounded-full bg-lime" style={{ width: `${s.covered * 100}%` }} />
            </div>
            <p className="mt-3 text-sm text-white">{s.unassessed}</p>
            {s.scaled && <p className="mt-3 text-sm font-semibold">{s.scaled}</p>}
            <p className="mt-1 text-sm text-white">{s.caution}</p>
          </div>
        </div>
        <div>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {(["Assessed", "Partly assessed", "Not assessed"] as const).map((status) => (
              <span key={status}>
                <span className="font-semibold">{status}:</span> {count(status)} of{" "}
                {health.parts.length} parts
              </span>
            ))}
          </p>
          <Explain text={EXPLAIN.coverage} className="mt-2" />
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {GROUP_ORDER.map((g) => {
            const Icon = ICON[g];
            return (
              <div key={g} data-testid={`summary-${g}`}>
                <h3 className="flex items-center gap-2 font-bold">
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {GROUPS[g].title}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{GROUPS[g].lead}</p>
                {groups[g].length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">{GROUPS[g].empty}</p>
                ) : (
                  <ul className="mt-3 space-y-3 text-sm">
                    {groups[g].map((o) => (
                      <li key={o.key} className="border-l-4 border-lime pl-3">
                        <p className="font-semibold">{o.title}</p>
                        <p className="text-muted-foreground">{o.found}</p>
                        <details className="mt-1">
                          <summary className="cursor-pointer font-medium underline-offset-2 hover:underline">
                            Why it matters
                          </summary>
                          <p className="mt-1 text-muted-foreground">{o.why}</p>
                          <p className="mt-1 text-muted-foreground">
                            <span className="font-semibold text-foreground">
                              What could clarify it:{" "}
                            </span>
                            {o.clarify}
                          </p>
                        </details>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          An educational observation, not a SEBI rating or a personalised investment
          recommendation. It does not tell you to buy, sell or switch any scheme. The sections below
          explain the score and each observation.
        </p>
      </Card>
    </section>
  );
}
