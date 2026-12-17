import { useCallback, useMemo, useState, type ReactNode } from "react";
import { FileUp, Printer } from "lucide-react";
import { HealthCheck, signed } from "@/components/portal/HealthCheck";
import { Card, Note } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  analyseScheme,
  gainsByFy,
  guessKind,
  KIND_LABEL,
  parseCas,
  type AssetKind,
  type CasScheme,
} from "@/lib/cas";
import { casHealth, type Health } from "@/lib/cas-health";
import { buildReportDoc, type NavLookup } from "@/lib/cas-summary";
import { PdfPasswordError, readPdfLines } from "@/lib/cas-pdf";
import { statementProblem } from "@/lib/cas-support";
import { deliverFile } from "@/lib/download";
import { inr } from "@/lib/finance";
import { arnLine } from "@/lib/site";
import { TAX } from "@/lib/tax-config";
import { useSite } from "@/lib/use-site";

const KINDS = Object.keys(KIND_LABEL) as AssetKind[];
const keyOf = (s: CasScheme) => `${s.folio}|${s.isin}`;
const units = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 3 });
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
 * Reads a mutual fund statement on the visitor's device and shows the Portfolio Health Check and, when `full`,
 * holdings, capital-gains and tax reports. Nothing from the statement is uploaded or saved.
 */
export function CasReports({
  full,
  after,
}: {
  full: boolean;
  /**
   * Receives the score (null when nothing could be assessed), topic names and a way to save the report file,
   * which is made on this device with the name given; never any statement data.
   */
  after?: (health: Health, topics: string[], saveReport: (investor: string) => Promise<void>) => ReactNode;
}) {
  const { compliance, contact } = useSite();
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const [nav, setNav] = useState<NavLookup | null>(null);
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
    // Figures from an earlier file never stay on screen beside a message about a new one.
    setSchemes(null);
    setNav(null);
    try {
      const found = parseCas(await readPdfLines(f, pw));
      const problem = statementProblem(found);
      if (problem) {
        setError(problem);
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
      } else
        setError(
          "We could not read this file, so no figures are shown. Please check that it is a detailed Consolidated Account Statement (CAS) in PDF.",
        );
    }
    setBusy(false);
  };

  const reports = useMemo(
    () => (schemes ?? []).map((s) => analyseScheme(s, kinds[keyOf(s)] ?? guessKind(s.name))),
    [schemes, kinds],
  );
  const health = useMemo(() => casHealth(reports, today), [reports, today]);
  // The report file prints what is on screen. It is built here and handed straight to the visitor.
  const saveReport = useCallback(
    async (investor: string) => {
      const { portfolioPdf } = await import("@/lib/portfolio-pdf");
      const doc = buildReportDoc({
        health,
        reports,
        nav,
        investor,
        today,
        registration: arnLine(compliance),
        contact: `${contact.phone} | ${contact.email}`,
      });
      await deliverFile(await portfolioPdf(doc), `finzen-portfolio-health-check-${today}.pdf`);
    },
    [health, reports, nav, today, compliance, contact],
  );
  const fy = useMemo(() => gainsByFy(reports), [reports]);

  const partial = reports.some((r) => r.costHeld === null);
  const elss: Record<string, number> = {};
  for (const r of reports)
    for (const [y, amt] of Object.entries(r.elssByFy)) elss[y] = (elss[y] ?? 0) + amt;
  const lockedElss = reports.filter((r) => r.lockedUnits > 0.0005);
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
        <p className="mt-2 text-sm text-muted-foreground" data-testid="supported-note">
          The Portfolio Health Check currently accepts supported consolidated mutual fund CAS PDFs;
          it has been checked with the MF Central detailed statement. A single-folio account
          statement from one fund house or registrar is not currently supported.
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
          PAN, address and contact details in it are ignored. Published fund data is fetched only if
          you ask for it, using scheme codes alone. Never share OTP, PIN or bank passwords.
        </p>
      </Card>

      {schemes && (
        <>
          <HealthCheck reports={reports} health={health} today={today} onNav={setNav} />

          {after?.(health, [...new Set(health.attention.map((x) => x.topic))], saveReport)}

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
                  head={[
                    "Scheme",
                    "Type",
                    "Units",
                    "Value",
                    "Cost",
                    "Gain",
                    "Yearly return (XIRR)",
                  ]}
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
                      <td className={td}>
                        {r.costHeld === null ? "Not in statement" : inr(r.costHeld)}
                      </td>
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
