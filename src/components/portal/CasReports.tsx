import { useMemo, useState, type ReactNode } from "react";
import { FileUp, Printer } from "lucide-react";
import { Card, Note } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  analyseScheme,
  casOpportunities,
  casScore,
  gainsByFy,
  guessKind,
  KIND_LABEL,
  parseCas,
  type AssetKind,
  type CasScheme,
} from "@/lib/cas";
import { PdfPasswordError, readPdfLines } from "@/lib/cas-pdf";
import { inr } from "@/lib/finance";
import { TAX } from "@/lib/tax-config";

const KINDS = Object.keys(KIND_LABEL) as AssetKind[];
const keyOf = (s: CasScheme) => `${s.folio}|${s.isin}`;
const units = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 3 });
const signed = (n: number) => (n < 0 ? `-${inr(-n)}` : inr(n));
const day = (iso: string) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

const th = "px-3 py-2 text-left font-semibold";
const td = "px-3 py-2 align-top tabular-nums";

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-muted">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className={th}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_tr]:border-t [&_tr]:border-border">{children}</tbody>
      </table>
    </div>
  );
}

/**
 * Reads a mutual fund statement on the visitor's device and shows a checkup score and, when `full`,
 * holdings, capital-gains and tax reports. Nothing from the statement is uploaded or saved.
 */
export function CasReports({
  full,
  after,
}: {
  full: boolean;
  /** Receives the score and the names of the topics to discuss; never any statement data. */
  after?: (score: number, topics: string[]) => ReactNode;
}) {
  const [schemes, setSchemes] = useState<CasScheme[] | null>(null);
  const [kinds, setKinds] = useState<Record<string, AssetKind>>({});
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [locked, setLocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const read = async (f: File, pw?: string) => {
    setBusy(true);
    setError("");
    try {
      const found = parseCas(await readPdfLines(f, pw));
      if (found.length === 0) {
        setSchemes(null);
        setError(
          "We could not find mutual fund holdings in this file. Please choose a detailed Consolidated Account Statement (PDF) from MF Central, CAMS or KFintech.",
        );
      } else {
        setSchemes(found);
        setKinds({});
        setLocked(false);
        setPassword("");
      }
    } catch (e) {
      if (e instanceof PdfPasswordError) {
        setLocked(true);
        if (pw) setError("That password did not open the file. Please check it and try again.");
      } else setError("We could not read this file. Please check that it is a PDF statement.");
    }
    setBusy(false);
  };

  const reports = useMemo(
    () => (schemes ?? []).map((s) => analyseScheme(s, kinds[keyOf(s)] ?? guessKind(s.name))),
    [schemes, kinds],
  );
  const score = useMemo(() => casScore(reports), [reports]);
  const topics = useMemo(() => casOpportunities(score.parts, score.sipNote), [score]);
  const fy = useMemo(() => gainsByFy(reports), [reports]);

  const total = reports.reduce((s, r) => s + r.scheme.value, 0);
  const known = reports.filter((r) => r.costHeld !== null);
  const knownCost = known.reduce((s, r) => s + (r.costHeld ?? 0), 0);
  const knownGain = known.reduce((s, r) => s + (r.gain ?? 0), 0);
  const partial = known.length < reports.length;
  const asOn = reports.map((r) => r.scheme.asOn).sort().pop() ?? "";
  const mix = KINDS.map((k) => ({
    k,
    value: reports.filter((r) => r.kind === k).reduce((s, r) => s + r.scheme.value, 0),
  })).filter((m) => m.value > 0);
  const elss: Record<string, number> = {};
  for (const r of reports)
    for (const [y, amt] of Object.entries(r.elssByFy)) elss[y] = (elss[y] ?? 0) + amt;
  const lockedElss = reports.filter((r) => r.lockedUnits > 0.0005);
  const verdict =
    score.score >= 80
      ? "In good shape"
      : score.score >= 60
        ? "A few things to look at"
        : "Worth a closer look";

  return (
    <div className="space-y-6">
      <Card className="no-print">
        <h2 className="text-xl font-bold">Choose your statement</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Use a detailed Consolidated Account Statement (CAS) in PDF, which you can request free
          from{" "}
          <a
            href="https://www.mfcentral.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            MF Central
          </a>{" "}
          or{" "}
          <a
            href="https://www.camsonline.com/Investors/Statements/Consolidated-Account-Statement"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            CAMS
          </a>
          . For complete figures, ask for it from the date of your first investment.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <Label htmlFor="cas-file" className="mb-1.5 block">
              Statement (PDF)
            </Label>
            <Input
              id="cas-file"
              type="file"
              accept="application/pdf,.pdf"
              className="h-11 max-w-xs rounded-xl bg-background"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setFile(f);
                setLocked(false);
                if (f) void read(f);
              }}
            />
          </div>
          {locked && file && (
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                void read(file, password);
              }}
            >
              <div>
                <Label htmlFor="cas-pw" className="mb-1.5 block">
                  Password of this PDF file
                </Label>
                <Input
                  id="cas-pw"
                  type="password"
                  autoComplete="off"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-xl bg-background"
                />
              </div>
              <Button type="submit" className="rounded-full" disabled={busy}>
                <FileUp /> Open statement
              </Button>
            </form>
          )}
        </div>
        {locked && (
          <p className="mt-2 text-sm text-muted-foreground">
            This file is locked with the password you chose when you requested it. It is used only
            on this device to open the file and is never sent to Finzen.
          </p>
        )}
        {busy && (
          <p role="status" className="mt-3 text-sm">
            Reading your statement…
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          Your statement is read on your own device. It is not uploaded to Finzen and is not kept;
          PAN, address and contact details in it are ignored. Never share OTP, PIN or bank
          passwords.
        </p>
      </Card>

      {schemes && (
        <>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="bg-ink text-lime">
              <p className="text-sm font-semibold uppercase tracking-wider">
                Portfolio checkup score
              </p>
              <p className="mt-3 font-display text-6xl font-bold tabular-nums">
                {score.score}
                <span className="text-2xl font-semibold text-lime/70"> / 100</span>
              </p>
              <p className="mt-2 text-lg font-semibold">{verdict}</p>
              <p className="mt-3 text-xs text-lime/80">
                An observation for discussion, not a rating or investment advice. It looks at the
                shape and upkeep of your holdings, not at the quality or future returns of any
                scheme.
              </p>
            </Card>
            <Card className="lg:col-span-2">
              <h2 className="text-lg font-bold">What makes up the score</h2>
              <ul className="mt-4 space-y-3">
                {score.parts.map((p) => (
                  <li key={p.key}>
                    <div className="flex justify-between gap-3 text-sm font-medium">
                      <span>{p.label}</span>
                      <span className="tabular-nums">
                        {p.points} / {p.max}
                      </span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-muted" aria-hidden>
                      <div
                        className="h-2 rounded-full bg-lime"
                        style={{ width: `${(p.points / p.max) * 100}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{p.tip}</p>
                  </li>
                ))}
              </ul>
              {score.sipNote && (
                <p
                  data-testid="sip-note"
                  className="mt-4 rounded-md border border-border bg-muted/50 p-3 text-xs text-muted-foreground"
                >
                  <span className="font-semibold text-foreground">Please confirm (not scored): </span>
                  {score.sipNote}
                </p>
              )}
            </Card>
          </div>

          <Card>
            <h2 className="text-lg font-bold">Worth talking through</h2>
            {topics.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Nothing in this statement stands out as a topic to discuss.
              </p>
            ) : (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {topics.map((o) => (
                  <li key={o.tag} className="border-l-4 border-lime pl-3">
                    <p className="font-semibold">{o.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{o.tip}</p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-xs text-muted-foreground">
              These are observations from the statement, to talk through with your distributor.
              They are not investment advice.
            </p>
          </Card>

          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <p className="text-sm text-muted-foreground">Value on {day(asOn)}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">{inr(total)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {reports.length} scheme{reports.length === 1 ? "" : "s"}
              </p>
            </Card>
            <Card>
              <p className="text-sm text-muted-foreground">Cost of units held</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">{inr(knownCost)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {partial
                  ? `For ${known.length} of ${reports.length} schemes; the rest began before this statement.`
                  : "All schemes"}
              </p>
            </Card>
            <Card>
              <p className="text-sm text-muted-foreground">Gain so far on those units</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">{signed(knownGain)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Past performance may or may not be sustained in future.
              </p>
            </Card>
          </div>

          <Card>
            <h2 className="text-lg font-bold">Where the money is</h2>
            <ul className="mt-4 space-y-3">
              {mix.map((m) => (
                <li key={m.k}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="font-medium">{KIND_LABEL[m.k]}</span>
                    <span className="tabular-nums">
                      {inr(m.value)} ({total > 0 ? Math.round((m.value / total) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-muted" aria-hidden>
                    <div
                      className="h-2 rounded-full bg-ink dark:bg-lime"
                      style={{ width: `${total > 0 ? (m.value / total) * 100 : 0}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              Asset types are estimated from scheme names
              {full ? "; you can correct them in the holdings table below." : "."}
            </p>
          </Card>

          {after?.(
            score.score,
            topics.map((o) => o.title),
          )}

          {full && (
            <>
              <section aria-labelledby="rep-holdings" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 id="rep-holdings" className="text-xl font-bold">
                    Portfolio report
                  </h2>
                  <Button
                    variant="outline"
                    className="no-print rounded-full"
                    onClick={() => window.print()}
                  >
                    <Printer /> Print or save as PDF
                  </Button>
                </div>
                <Table
                  head={["Scheme", "Type", "Units", "Value", "Cost", "Gain", "Yearly return (XIRR)"]}
                >
                  {reports.map((r) => (
                    <tr key={keyOf(r.scheme)}>
                      <td className="px-3 py-2 align-top">
                        <span className="font-medium">{r.scheme.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          {r.scheme.amc} · Folio {r.scheme.folio}
                        </span>
                      </td>
                      <td className={td}>
                        <select
                          aria-label={`Asset type of ${r.scheme.name}`}
                          className="no-print rounded-lg border border-input bg-background px-2 py-1"
                          value={r.kind}
                          onChange={(e) =>
                            setKinds((k) => ({
                              ...k,
                              [keyOf(r.scheme)]: e.target.value as AssetKind,
                            }))
                          }
                        >
                          {KINDS.map((k) => (
                            <option key={k} value={k}>
                              {KIND_LABEL[k]}
                            </option>
                          ))}
                        </select>
                        <span className="print-only">{KIND_LABEL[r.kind]}</span>
                      </td>
                      <td className={td}>{units(r.scheme.closingUnits)}</td>
                      <td className={td}>{inr(r.scheme.value)}</td>
                      <td className={td}>{r.costHeld === null ? "Not in statement" : inr(r.costHeld)}</td>
                      <td className={td}>{r.gain === null ? "–" : signed(r.gain)}</td>
                      <td className={td}>{r.xirr === null ? "–" : `${r.xirr.toFixed(1)}%`}</td>
                    </tr>
                  ))}
                </Table>
                {partial && (
                  <Note>
                    Some schemes held units before this statement begins, so their cost and return
                    cannot be worked out. A statement starting from your first investment gives
                    complete figures.
                  </Note>
                )}
              </section>

              <section aria-labelledby="rep-gains" className="space-y-3">
                <h2 id="rep-gains" className="text-xl font-bold">
                  Capital-gains report
                </h2>
                <h3 className="font-semibold">Units you still hold, if sold at the latest NAV</h3>
                <Table
                  head={[
                    "Scheme",
                    "Short-term units",
                    "Short-term gain",
                    "Long-term units",
                    "Long-term gain",
                    "Units without cost",
                  ]}
                >
                  {reports.map((r) => (
                    <tr key={keyOf(r.scheme)}>
                      <td className="px-3 py-2 align-top font-medium">{r.scheme.name}</td>
                      <td className={td}>{units(r.heldSt.units)}</td>
                      <td className={td}>{signed(r.heldSt.gain)}</td>
                      <td className={td}>{units(r.heldLt.units)}</td>
                      <td className={td}>{signed(r.heldLt.gain)}</td>
                      <td className={td}>{units(r.heldUnknownUnits)}</td>
                    </tr>
                  ))}
                </Table>
                <h3 className="pt-2 font-semibold">Units sold, by financial year</h3>
                {fy.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No redemptions or switches appear in this statement, so there are no realised
                    capital gains for this period.
                  </p>
                ) : (
                  <Table
                    head={[
                      "Financial year",
                      "Equity short-term",
                      "Equity long-term",
                      "Other short-term",
                      "Other long-term",
                      "Estimated tax",
                    ]}
                  >
                    {fy.map((g) => (
                      <tr key={g.fy}>
                        <td className={td}>{g.fy}</td>
                        <td className={td}>{signed(g.equitySt)}</td>
                        <td className={td}>{signed(g.equityLt)}</td>
                        <td className={td}>{signed(g.otherSt)}</td>
                        <td className={td}>{signed(g.otherLt)}</td>
                        <td className={td}>
                          {inr(g.estTax)}
                          {g.otherSt > 0 && (
                            <span className="block text-xs text-muted-foreground">
                              plus slab-rate tax on other short-term gains
                            </span>
                          )}
                          {g.unknownUnits > 0.0005 && (
                            <span className="block text-xs text-muted-foreground">
                              excludes {units(g.unknownUnits)} units without cost
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </Table>
                )}
              </section>

              <section aria-labelledby="rep-tax" className="space-y-3">
                <h2 id="rep-tax" className="text-xl font-bold">
                  Tax report
                </h2>
                {Object.keys(elss).length > 0 ? (
                  <>
                    <h3 className="font-semibold">ELSS (tax-saving fund) purchases</h3>
                    <Table head={["Financial year", "Invested in ELSS", "Section 80C limit"]}>
                      {Object.entries(elss)
                        .sort(([a], [b]) => b.localeCompare(a))
                        .map(([y, amt]) => (
                          <tr key={y}>
                            <td className={td}>{y}</td>
                            <td className={td}>{inr(amt)}</td>
                            <td className={td}>{inr(TAX.sec80cLimit)}</td>
                          </tr>
                        ))}
                    </Table>
                    <p className="text-sm text-muted-foreground">
                      ELSS purchases count towards Section 80C only under the old tax regime, within
                      the yearly limit shared with other eligible items. Each purchase is locked in
                      for {TAX.elssLockInYears} years.
                      {lockedElss.map((r) => (
                        <span key={keyOf(r.scheme)}>
                          {" "}
                          {units(r.lockedUnits)} units of {r.scheme.name} are still locked in.
                        </span>
                      ))}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No ELSS (tax-saving fund) purchases appear in this statement.
                  </p>
                )}
                <Note>
                  Tax figures are estimates using today&apos;s rates as per the Income-tax Act as
                  amended up to {TAX.asAmendedUpTo}: equity-oriented funds at{" "}
                  {TAX.equity.stcgRate * 100}% short-term and {TAX.equity.ltcgRate * 100}% long-term
                  above {inr(TAX.equity.ltcgExemption)} a year; other long-term gains at{" "}
                  {TAX.otherFunds.ltcgRate * 100}%; debt-oriented funds bought from 1 April 2023 at
                  your slab rate. Cess is included; surcharge, earlier years&apos; rates, set-off of
                  losses and gains outside this statement are not. Hybrid funds are treated as
                  equity-oriented unless you change their type. Please consult a tax professional
                  before filing.
                </Note>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
