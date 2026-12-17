import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, CircleAlert, Info } from "lucide-react";
import { useMemo } from "react";
import { ExecutiveSummary, Explain } from "@/components/portal/ExecutiveSummary";
import { Card } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import type { SchemeReport } from "@/lib/cas";
import {
  diversificationMeasures,
  fundQuality,
  HEALTH_LIMITS,
  MEASURE_NEEDS,
  OVERLAP_TEXT,
  overlapMatrix,
  QUALITY_MEASURES,
  SIP_STATUS,
  THRESHOLD_NOTE,
  verifyPlan,
  type Health,
} from "@/lib/cas-health";
import { EXPLAIN, type NavLookup } from "@/lib/cas-summary";
import { getFundMeasures } from "@/lib/fund-data.functions";
import { inr } from "@/lib/finance";

export const signed = (n: number) => (n < 0 ? `-${inr(-n)}` : inr(n));
export const day = (iso: string) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";
const pct = (share: number) => `${Math.round(share * 100)}%`;
const rate = (n: number) => `${n.toFixed(1)}%`;

function Heading({ n, children }: { n: number; children: string }) {
  return (
    <h2 className="text-xl font-bold">
      <span className="mr-2 text-muted-foreground tabular-nums">{n}.</span>
      {children}
    </h2>
  );
}

function Fact({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-xl font-bold tabular-nums">{value}</dd>
      {sub && <dd className="mt-1 text-xs text-muted-foreground">{sub}</dd>}
    </div>
  );
}

const badge = "rounded-full border border-border px-2 py-0.5 text-xs font-medium";

/** Sections 1 to 6 of the Portfolio Health Check, built from the statement already read on this device. */
export function HealthCheck({
  reports,
  health,
  today,
  onNav,
}: {
  reports: SchemeReport[];
  health: Health;
  today: string;
  /** Told when published fund measures arrive, so the report file can print the same ones. */
  onNav?: (nav: NavLookup) => void;
}) {
  const f = health.facts;
  const funds = useMemo(() => fundQuality(reports), [reports]);
  const pairs = useMemo(() => overlapMatrix(reports), [reports]);
  const measured = pairs.filter((p) => p.status === "done");
  const measures = useMemo(() => diversificationMeasures(f, pairs), [f, pairs]);
  const preliminary = health.score !== null && health.band === null;
  const source = `Source: your account statement, valued on ${day(f.asOn)}${
    f.firstDate ? `; period ${day(f.firstDate)} to ${day(f.asOn)}` : ""
  }.`;
  const fresh =
    f.ageDays === null
      ? ""
      : f.ageDays <= 31
        ? "Recent"
        : f.ageDays <= HEALTH_LIMITS.staleDays
          ? "A few weeks old"
          : "Older than three months";

  const load = useServerFn(getFundMeasures);
  const nav = useMutation({
    mutationFn: () => load({ data: { isins: [...new Set(funds.map((x) => x.isin))].slice(0, 25) } }),
    onSuccess: (d) => {
      if (d.ok) onNav?.({ source: d.source, funds: d.funds });
    },
  });
  const navData = nav.data?.ok ? nav.data : null;
  const navError = nav.isError
    ? "The lookup did not complete. Please try again."
    : nav.data && !nav.data.ok
      ? nav.data.error
      : "";

  return (
    <div className="space-y-8">
      <ExecutiveSummary health={health} today={today} />
      <section aria-labelledby="hc-snapshot" className="space-y-4">
        <div id="hc-snapshot">
          <Heading n={1}>Portfolio snapshot</Heading>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Fact label="Current value" value={inr(f.total)} sub={`Valued on ${day(f.asOn)}`} />
          <Fact
            label="Invested amount"
            value={f.costComplete ? inr(f.cost) : "Not fully available"}
            sub={
              f.costComplete
                ? "Cost of the units you hold"
                : `Cost is known for ${f.knownSchemes} of ${f.holdings} holdings (${inr(f.cost)}); the rest began before this statement.`
            }
          />
          <Fact
            label="Unrealised gain or loss"
            value={f.costComplete ? signed(f.gain) : "Not fully available"}
            sub={
              f.costComplete
                ? "Past performance may or may not be sustained in future."
                : `${signed(f.gain)} on the schemes whose cost is known.`
            }
          />
          <Fact
            label="Data freshness"
            value={fresh || day(f.asOn)}
            sub={f.ageDays === null ? "" : `Statement valued ${f.ageDays} days ago`}
          />
          <Fact
            label="Schemes"
            value={String(f.schemes)}
            {...(f.holdings > f.schemes
              ? { sub: `Held as ${f.holdings} holdings: a scheme in two folios is counted once.` }
              : {})}
          />
          <Fact label="Fund houses (AMCs)" value={f.amcs === null ? "Not read" : String(f.amcs)} />
          <Fact
            label="Recurring purchases identified"
            value={String(f.sipInstalments)}
            sub={`SIP-labelled purchases in ${f.sipSchemes} holding${f.sipSchemes === 1 ? "" : "s"}. ${SIP_STATUS}`}
          />
          <div className="rounded-2xl border border-border bg-background p-4">
            <dt className="text-sm text-muted-foreground">Asset allocation</dt>
            <dd className="mt-2 space-y-1.5">
              {f.mix.map((m) => (
                <div key={m.kind}>
                  <div className="flex justify-between gap-2 text-sm">
                    <span>{m.label}</span>
                    <span className="tabular-nums">{pct(m.share)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted" aria-hidden>
                    <div className="h-1.5 rounded-full bg-ink dark:bg-lime" style={{ width: pct(m.share) }} />
                  </div>
                </div>
              ))}
            </dd>
            <dd className="mt-2 text-xs text-muted-foreground">Estimated from scheme names.</dd>
          </div>
        </dl>
        <p className="text-xs text-muted-foreground">{source}</p>
      </section>

      <section aria-labelledby="hc-score" className="space-y-4">
        <div id="hc-score">
          <Heading n={2}>Portfolio health score</Heading>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="bg-ink text-lime">
            <p className="text-sm font-semibold uppercase tracking-wider">Finzen Portfolio Health Score</p>
            <p className="mt-3 text-sm font-semibold">Points earned, of the points that could be assessed</p>
            <p data-testid="health-earned" className="font-display text-6xl font-bold tabular-nums">
              {health.score === null ? "–" : health.earned}
              <span className="text-2xl font-semibold text-lime/70"> / {health.coverage}</span>
            </p>
            <dl className="mt-4 space-y-3 border-t border-lime/30 pt-4">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider">Assessment coverage</dt>
                <dd data-testid="health-coverage" className="mt-1 text-2xl font-bold tabular-nums">
                  {health.coverage}%
                  <span className="text-base font-semibold text-lime/70">
                    {" "}
                    ({health.coverage} of 100 points)
                  </span>
                </dd>
                <dd data-testid="health-coverage-note" className="mt-1 text-sm">
                  {health.score === null
                    ? "None of the 100 points could be assessed from this statement because supporting data is unavailable."
                    : `The remaining ${100 - health.coverage} points could not be assessed because supporting data is unavailable.`}
                </dd>
              </div>
              {health.score !== null && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider">
                    {preliminary ? "Preliminary score, scaled to 100" : "Score, scaled to 100"}
                  </dt>
                  <dd data-testid="health-score" className="mt-1 text-base font-semibold tabular-nums">
                    {health.score} / 100{preliminary ? " (preliminary)" : ""}
                  </dd>
                  <dd className="mt-1 text-sm">
                    {preliminary
                      ? `This is ${health.earned} of ${health.coverage} points scaled up. It is not a score for the whole portfolio, and no health band is shown until at least ${HEALTH_LIMITS.bandCoverage} points can be assessed.`
                      : health.band}
                  </dd>
                </div>
              )}
            </dl>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-semibold">How the score is worked out</summary>
              <p className="mt-2">
                Each of the eight parts has a fixed number of points. A part earns points only when
                the statement holds what is needed to assess it; otherwise it is &ldquo;Not
                assessed&rdquo; and its points are left out, not counted as zero. The number of
                schemes or fund houses you hold earns or loses no points.
              </p>
            </details>
            <p className="mt-3 text-xs text-lime/80">
              An educational portfolio observation. It is not a SEBI rating, a rating of any scheme
              or a guarantee of returns, and it is not investment advice.
            </p>
          </Card>
          <Card className="lg:col-span-2">
            <h3 className="text-lg font-bold">What makes up the score</h3>
            <ul className="mt-4 divide-y divide-border">
              {health.parts.map((p) => (
                <li key={p.key} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">{p.label}</span>
                    <span className="flex flex-wrap items-center gap-2 text-sm">
                      <span className={badge}>{p.status}</span>
                      <span className={badge}>Confidence: {p.confidence}</span>
                      <span className="font-semibold tabular-nums">
                        {p.points === null ? "–" : p.points} / {p.max}
                      </span>
                    </span>
                  </div>
                  {p.points !== null && (
                    <div className="mt-2 h-2 rounded-full bg-muted" aria-hidden>
                      <div
                        className="h-2 rounded-full bg-lime"
                        style={{ width: `${(p.points / p.max) * 100}%` }}
                      />
                    </div>
                  )}
                  <p className="mt-2 text-sm text-muted-foreground">
                    {p.status === "Partly assessed" &&
                      `${p.assessedMax} of ${p.max} points could be assessed. `}
                    {p.reason}
                  </p>
                  <Explain text={EXPLAIN[p.key]} className="mt-2" />
                  <ul className="mt-2 space-y-1 text-sm">
                    {p.positives.map((t) => (
                      <li key={t} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0" aria-label="Positive observation" />
                        {t}
                      </li>
                    ))}
                    {p.issues.map((t) => (
                      <li key={t} className="flex gap-2">
                        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-label="Issue identified" />
                        {t}
                      </li>
                    ))}
                    {p.missing.map((t) => (
                      <li key={t} className="flex gap-2 text-muted-foreground">
                        <Info className="mt-0.5 size-4 shrink-0" aria-label="Missing data" />
                        Missing: {t}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            {health.sipNote && (
              <p
                data-testid="sip-note"
                className="mt-4 rounded-md border border-border bg-muted/50 p-3 text-xs text-muted-foreground"
              >
                <span className="font-semibold text-foreground">Please confirm (not scored): </span>
                {health.sipNote}
              </p>
            )}
          </Card>
        </div>
        <Card>
          <h3 className="text-lg font-bold">SIP records in this statement</h3>
          <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-semibold">Recurring purchases identified</dt>
              <dd className="mt-1 text-muted-foreground">
                {f.sipInstalments === 0
                  ? "None in the period this statement covers."
                  : `${f.sipInstalments} SIP-labelled purchase${f.sipInstalments === 1 ? "" : "s"} in ${f.sipSchemes} holding${f.sipSchemes === 1 ? "" : "s"}; the latest on ${day(f.lastSip ?? "")}. ${f.recentSips} holding${f.recentSips === 1 ? " has" : "s have"} one in the ${HEALTH_LIMITS.activeSipDays} days before the statement date.`}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Inferred frequency</dt>
              <dd className="mt-1 text-muted-foreground">
                {f.sipFrequencies.length === 0
                  ? "Nothing to infer."
                  : `${f.sipFrequencies.map((q) => `${q.label} (${q.count} holding${q.count === 1 ? "" : "s"})`).join(", ")}. Inferred from the gaps between past purchase dates; it is not a mandate record.`}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Active mandate</dt>
              <dd data-testid="sip-status" className="mt-1 font-semibold">
                {SIP_STATUS}
              </dd>
              <dd className="mt-1 text-muted-foreground">
                {f.sipRegistered + f.sipCeased === 0
                  ? "No SIP registration or cancellation line is printed in this statement."
                  : `The statement prints a SIP registration line in ${f.sipRegistered} holding${f.sipRegistered === 1 ? "" : "s"} and a cancellation or cessation line in ${f.sipCeased}.`}{" "}
                A statement records the past up to its date. Whether a mandate is active today can
                be confirmed only with the fund house or your bank.
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">{source}</p>
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="hc-working">
          <Card className="h-full">
            <div id="hc-working">
              <Heading n={3}>What is working well?</Heading>
            </div>
            {health.working.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Nothing could be confirmed as a strength from this statement alone.
              </p>
            ) : (
              <ul className="mt-4 space-y-3 text-sm">
                {health.working.map((t) => (
                  <li key={t} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
        <section aria-labelledby="hc-attention">
          <Card className="h-full">
            <div id="hc-attention">
              <Heading n={4}>What needs attention?</Heading>
            </div>
            <ul className="mt-4 space-y-3 text-sm">
              {health.attention.map((a) => (
                <li key={a.text} className="border-l-4 border-lime pl-3">
                  <p className="font-semibold">{a.topic}</p>
                  <p className="text-muted-foreground">{a.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              Observations to talk through, not instructions to buy, sell or switch any scheme.
            </p>
          </Card>
        </section>
      </div>

      <section aria-labelledby="hc-quality" className="space-y-4">
        <div id="hc-quality">
          <Heading n={5}>Fund quality</Heading>
        </div>
        <p className="text-sm text-muted-foreground">
          Only the schemes already in your statement are listed. A scheme is not judged on a short
          period, on your own return or against funds of another category.
        </p>
        <Card className="no-print">
          <h3 className="font-bold">Add published fund measures</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Rolling returns, standard deviation and maximum drawdown can be worked out from each
            scheme&apos;s published daily NAV, and the plan held can be checked by ISIN against
            AMFI&apos;s scheme list. To fetch it, only the scheme codes (ISINs) of your
            holdings are sent. Your name, PAN, folio numbers, units and amounts are not sent, and
            nothing is saved.
          </p>
          {navData ? (
            <p role="status" className="mt-4 text-sm font-semibold">
              Published NAV measures are shown under each scheme below.
            </p>
          ) : (
            <Button className="mt-4 rounded-full" disabled={nav.isPending} onClick={() => nav.mutate()}>
              {nav.isPending ? "Fetching NAV history…" : "Fetch NAV history for my schemes"}
            </Button>
          )}
          {navError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {navError}
            </p>
          )}
        </Card>
        <ul className="grid gap-4 lg:grid-cols-2">
          {funds.map((x) => {
            const m = navData?.funds.find((n) => n.isin === x.isin);
            const plan = verifyPlan(x.plan, !m ? undefined : m.schemeName === null ? null : { plan: m.plan });
            return (
              <li key={x.id}>
                <Card className="h-full">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-bold">{x.name}</h3>
                    <span className={badge}>{x.label}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{x.amc}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Category</dt>
                      <dd>{m?.category ?? x.category ?? "Not stated in the name"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Plan held</dt>
                      <dd>
                        {plan.plan} · {x.option}
                        <span className={`ml-2 ${badge}`}>{plan.status}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {plan.basis}
                          {plan.status !== "Verified" && x.planSupport ? ` ${x.planSupport}` : ""}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Share of your portfolio</dt>
                      <dd className="tabular-nums">{pct(x.share)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Held since</dt>
                      <dd>{x.heldSince ? day(x.heldSince) : "Before this statement"}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">Your own yearly return (XIRR)</dt>
                      <dd>
                        {x.ownReturn === null ? "Not available from this statement" : rate(x.ownReturn)}
                        <span className="text-muted-foreground"> · depends on when you invested</span>
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-sm text-muted-foreground">{x.reason}</p>
                  {m?.measures && (
                    <div className="mt-4 border-t border-border pt-3 text-sm">
                      <p className="font-semibold">From published NAV history</p>
                      <table className="mt-2 w-full text-left tabular-nums">
                        <thead className="text-xs text-muted-foreground">
                          <tr>
                            <th scope="col" className="py-1 font-medium">Rolling return</th>
                            <th scope="col" className="py-1 font-medium">Average</th>
                            <th scope="col" className="py-1 font-medium">Lowest</th>
                            <th scope="col" className="py-1 font-medium">Highest</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[1, 3, 5, 7].map((y) => {
                            const r = m.measures?.rolling.find((q) => q.years === y);
                            return (
                              <tr key={y} className="border-t border-border">
                                <th scope="row" className="py-1 font-normal">{y}-year</th>
                                {r ? (
                                  <>
                                    <td>{rate(r.average)}</td>
                                    <td>{rate(r.lowest)}</td>
                                    <td>{rate(r.highest)}</td>
                                  </>
                                ) : (
                                  <td colSpan={3} className="text-muted-foreground">
                                    Not enough history
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      <p className="mt-2">
                        Standard deviation:{" "}
                        {m.measures.volatility
                          ? `${rate(m.measures.volatility.value)} a year (${day(m.measures.volatility.from)} to ${day(m.measures.volatility.to)})`
                          : "Not enough history"}
                      </p>
                      <p>
                        Maximum drawdown:{" "}
                        {m.measures.drawdown
                          ? `${rate(m.measures.drawdown.value)} (${day(m.measures.drawdown.peak)} to ${day(m.measures.drawdown.trough)})`
                          : "None in this period"}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Source: {navData?.source}. Latest NAV dated {day(m.measures.to)}; period{" "}
                        {day(m.measures.from)} to {day(m.measures.to)}. Rolling returns are yearly
                        rates over every period of that length in the history. Past performance may
                        or may not be sustained in future.
                      </p>
                      <details className="mt-2">
                        <summary className="cursor-pointer font-medium underline-offset-2 hover:underline">
                          What these measures mean
                        </summary>
                        <p className="mt-1 text-muted-foreground">{EXPLAIN.rolling.means}</p>
                        <p className="mt-1 text-muted-foreground">{EXPLAIN.volatility.means}</p>
                        <p className="mt-1 text-muted-foreground">{EXPLAIN.drawdown.means}</p>
                      </details>
                    </div>
                  )}
                  {m && !m.measures && m.note && (
                    <p className="mt-3 text-sm text-muted-foreground">Cannot be assessed: {m.note}</p>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
        <details className="rounded-2xl border border-border bg-card p-4 text-sm">
          <summary className="cursor-pointer font-semibold">
            What a quality assessment looks at, and what could be assessed here
          </summary>
          <ul className="mt-3 space-y-1.5">
            {QUALITY_MEASURES.map((q) => (
              <li key={q.name} className="grid gap-x-3 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
                <span className="font-medium">{q.name}</span>
                <span className="text-muted-foreground">
                  {q.needs === "nav" && navData
                    ? "Shown above for schemes with enough NAV history."
                    : MEASURE_NEEDS[q.needs]}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">{source}</p>
        </details>
      </section>

      <section aria-labelledby="hc-diversification" className="space-y-4">
        <div id="hc-diversification">
          <Heading n={6}>Diversification check</Heading>
        </div>
        <Card>
          <h3 className="text-lg font-bold">Are you holding too many mutual funds?</h3>
          <p className="mt-2 text-sm">
            You hold {f.schemes} scheme{f.schemes === 1 ? "" : "s"}
            {f.amcs === null ? "" : ` from ${f.amcs} fund house${f.amcs === 1 ? "" : "s"}`}. The
            number alone does not answer the question: several schemes can own the same companies,
            and a few schemes can be widely spread. What matters is how much the schemes hold in
            common, which needs each scheme&apos;s published stock holdings. A statement does not
            carry them.
          </p>
          <p
            data-testid="overlap-status"
            className="mt-4 rounded-md border border-border bg-muted/50 p-3 text-sm font-semibold"
          >
            {pairs.length === 0
              ? "Overlap analysis incomplete: fewer than two equity or hybrid schemes to compare."
              : measured.length === pairs.length
                ? "Overlap analysis complete"
                : `Overlap analysis incomplete: holdings are missing for ${pairs.length - measured.length} of ${pairs.length} scheme pairs.`}
          </p>
          <h4 className="mt-5 font-bold">Five separate measures</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            Each is reported on its own. A spread across fund houses or schemes does not establish
            that the underlying holdings are diversified.
          </p>
          <ul data-testid="div-measures" className="mt-3 divide-y divide-border rounded-2xl border border-border">
            {measures.map((m) => (
              <li key={m.key} className="grid gap-x-4 gap-y-1 p-3 text-sm sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
                <div>
                  <p className="font-semibold">{m.name}</p>
                  <span className={badge}>{m.status}</span>
                </div>
                <div>
                  <p>{m.value}</p>
                  {m.threshold && <p className="mt-1 text-muted-foreground">Threshold used: {m.threshold}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">{m.note}</p>
                  <Explain text={EXPLAIN[m.key]} className="mt-2" />
                </div>
              </li>
            ))}
          </ul>
          <p data-testid="threshold-note" className="mt-3 text-sm font-medium">
            {THRESHOLD_NOTE}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {f.sameCategory.length > 0 && (
              <li>
                Schemes with the same category wording in their names: {f.sameCategory.join(", ")}.
                This is not a measure of overlap.
              </li>
            )}
            <li>
              Holdings with a recurring purchase in the {HEALTH_LIMITS.activeSipDays} days before the
              statement date: {f.recentSips}
              {f.smallSips > 0 &&
                `, of which ${f.smallSips} ${f.smallSips === 1 ? "is" : "are"} of ${inr(HEALTH_LIMITS.smallSip)} or less an instalment`}
              . {SIP_STATUS}
            </li>
            <li>
              Also not assessed: unique underlying stocks, common stocks and investment style. These
              need portfolio disclosures.
            </li>
          </ul>
          {pairs.length > 0 && (
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-semibold">
                Overlap matrix ({pairs.length} scheme pair{pairs.length === 1 ? "" : "s"})
              </summary>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-border">
                <table className="w-full min-w-[640px] text-left">
                  <thead className="bg-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-semibold">Scheme pair</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Overlap</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Shared holdings</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr]:border-t [&_tr]:border-border">
                    {pairs.map((p) => (
                      <tr key={`${p.a}|${p.b}`}>
                        <td className="px-3 py-2 align-top">
                          {p.a}
                          <span className="block text-muted-foreground">with {p.b}</span>
                        </td>
                        {p.status === "done" ? (
                          <>
                            <td className="px-3 py-2 align-top">
                              <span className="font-semibold">{p.cls}</span> – {rate(p.percent)}
                              <span className="block text-muted-foreground">{OVERLAP_TEXT[p.cls]}</span>
                            </td>
                            <td className="px-3 py-2 align-top">
                              {p.common} common: {p.shared.join(", ")}
                              <span className="block text-muted-foreground">Holdings as on {day(p.asOn)}</span>
                            </td>
                          </>
                        ) : (
                          <td colSpan={2} className="px-3 py-2 align-top text-muted-foreground">
                            Overlap analysis incomplete: holdings data is not available for this pair.
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            {source} Nothing here is a suggestion to redeem or stop any scheme.
          </p>
        </Card>
      </section>
    </div>
  );
}
