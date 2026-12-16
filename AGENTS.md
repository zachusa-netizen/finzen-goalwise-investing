<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Site settings (ARN, contact, stats, trust badges, links, booking hours) live in the `site_settings` table and reach pages through the root route loader (`useSite()`); never hard-code them. Why: admin-editable compliance data.
- Public forms submit through server functions in `src/lib/forms.functions.ts` (admin client insert, then `notifyOwner`); no anonymous insert policies. Why: visitors must never read or write tables directly.
- Calculators are data in `src/lib/calculators.ts`, rendered by one route; tax rates live only in `src/lib/tax-config.ts`. Why: one place to update when law changes.
- Header, footer, home and about strings are keyed entries in `src/lib/i18n.tsx` as [English, Tamil, Hindi]; all other page text stays English in the code and is wrapped in `tx("...")` (or passed to `PageHero`/`Section`/`Note`/`SmartForm`, which call it), with its [Tamil, Hindi] entry keyed by the English wording in `src/lib/i18n-pages.ts` or `i18n-calcs.ts`; `src/test/i18n-pages.test.ts` fails on a missing entry. Why: three-language toggle without loading translations for English visitors.
- Services outside mutual fund distribution are entries in `OPTIONAL_SERVICES` (`src/lib/content.ts`), shown only through `optionalServices()` when switched on in the `extras` (or `compliance.sif`) setting with a registration filled in, always with their notice. Why: each needs its own registration and risk wording.
- Checklist files are built in the browser by `src/lib/checklist-pdf.ts` (dynamic import, English only) with the registration line from settings. Why: the ARN must never be baked into a stored file.
- Prohibited-term checks use `findProhibited` in `src/lib/compliance.ts`. Why: distributor compliance wording.
- Admin signs in with Google through `lovable.auth.signInWithOAuth` on `/admin`; access comes from the `admin_emails` table via the signup trigger, never from client checks alone. Why: owner uses a Gmail account, no passwords to manage.
- Investors sign in on `/auth` (Google or email); their pages live under `src/routes/_authenticated/` and read/write `profiles`, `goals`, `net_worth_items` from the browser under owner-only RLS. Why: each investor sees only their own data.
- Account statements (CAS) are parsed in the browser only: `src/lib/cas-pdf.ts` (pdf.js, dynamic import) feeds text lines to the pure `src/lib/cas.ts`; never send the file, its text or PAN to a server or table (ISINs for the NAV lookup are the one exception). Why: owner decision "read, not kept".
- Invest requests and FD / Pre-IPO enquiries go to the `leads` table with kind `invest` via `submitInvest`; no order or payment code. Why: orders happen on the official platform.
- `booked_slots` is callable by the server only (admin client in `loadBookedSlots`); `has_role` answers only for the signed-in caller; a new `site_settings` key must be added to the public-read policies to reach visitors. Why: security scan fixes.
- The Portfolio Health Check is `src/lib/cas-health.ts` (weights in `HEALTH_WEIGHTS`, thresholds in `HEALTH_LIMITS`, their wording in `THRESHOLDS`), rendered by `HealthCheck.tsx` inside `CasReports`; a part the statement cannot support returns `notAssessed`, never a default value; scheme and fund-house shares are unscored observations and nothing may score the number of schemes held; the card leads with `earned` of `coverage`, the scaled `score` is secondary; SIP text describes past purchases and shows `SIP_STATUS`; the plan held comes from `verifyPlan` (ISIN in AMFI's list, distributor code as support only); no text may tell the investor to buy, sell or switch. Why: owner's rules against invented data, unfair scoring and guessed plans, and distributor compliance.
- A review request goes through `submitReview`, whose `reviewSchema` accepts only a message matching `REVIEW_MESSAGE` (points earned, coverage, scaled score, topic names from `Attention.topic`); never amounts, scheme names or other statement data. Why: CAS is read, not kept.
- Published fund data is fetched only on the visitor's click, through `getFundMeasures`, which receives ISINs alone and stores nothing; measures come from `src/lib/nav-metrics.ts` and each is shown with its source and dates. Why: owner chose public NAV history; the statement itself still never leaves the device.
- AI calls go through `@lovable.dev/ai-gateway` in `*.server.ts` only; the admin weekly summary (`src/lib/admin.server.ts`) checks `has_role` first and sends the model only the output of `digestPrompt` (counts plus `redact`-ed notes), never names, mobiles or emails. Why: lead contact details stay out of AI requests.
- A file the reader went through is shown only when `statementProblem` (`src/lib/cas-support.ts`) returns null; otherwise its message replaces all figures, and `cas.ts` parsing is not extended for other layouts without the owner's go-ahead. Why: an unsupported or partly read statement must never show misleading figures.
