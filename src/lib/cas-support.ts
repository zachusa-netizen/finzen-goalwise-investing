// Decides whether a file the reader went through may be shown at all. The reader itself (cas.ts) is unchanged;
// this only refuses a document that is not a supported consolidated statement, so no partial figures appear.
import type { CasScheme } from "./cas";

export const UNSUPPORTED_STATEMENT =
  "This file is not a supported statement, so no figures are shown. The Portfolio Health Check currently accepts a detailed Consolidated Account Statement (CAS) PDF covering all your mutual fund folios, such as the one from MF Central. A single-folio account statement from one fund house or registrar is not currently supported.";

export const INCOMPLETE_STATEMENT =
  "This file could only be read in part, so no figures are shown, as they could be misleading. The Portfolio Health Check currently accepts a detailed Consolidated Account Statement (CAS) PDF, such as the one from MF Central. A single-folio account statement or a summary statement is not currently supported.";

/** Null when every scheme found has its code and closing valuation; otherwise the message to show instead of any figures. */
export function statementProblem(schemes: readonly CasScheme[]): string | null {
  if (schemes.length === 0) return UNSUPPORTED_STATEMENT;
  const complete = schemes.every(
    (s) => s.isin !== "" && /^\d{4}-\d{2}-\d{2}$/.test(s.asOn) && Number.isFinite(s.value),
  );
  return complete ? null : INCOMPLETE_STATEMENT;
}
