# Finzen Goalwise Investing

Build a premium, fast, mobile-first, bilingual (English + Tamil toggle) website for "Finzen", an AMFI-registered Mutual Fund Distributor in India. Tone: trustworthy, calm, educational, modern. Finzen is a DISTRIBUTOR, NOT a SEBI Registered Investment Adviser — never use language like "we advise", "our recommendation", "best fund", "guaranteed", "assured returns", "risk-free", "top-performing fund". Use "we help you invest / distribute / assist" instead.

TECH STACK
React + Vite + TypeScript + Tailwind + shadcn/ui, React Router, Framer Motion (subtle), Recharts for charts. Supabase for database, auth (admin only) and edge functions. Fully responsive, WCAG 2.1 AA accessible, Lighthouse 90+, lazy-loaded images, clean SEO (title/meta/OG tags, JSON-LD FinancialService + LocalBusiness + FAQPage schema, sitemap, robots.txt).

DESIGN
Palette: deep navy (#0B1F3A), emerald/teal accent (#10B981), warm off-white background, gold highlight for trust badges. Typography: Inter / Poppins; Noto Sans Devanagari for Hindi. Rounded cards, generous whitespace, clear CTAs. Light + dark mode. Use placeholder images from Unsplash-style neutral Indian family/professional imagery; no stock photos of celebrities.

GLOBAL COMPONENTS
1. Sticky header: Logo, nav (Home, About, Services, Calculators, Learn, Testimonials, Contact), language toggle, "Book a Free Call" CTA button.
2. Sticky ARN strip below header, on every page: "Finzen | AMFI Registered Mutual Fund Distributor (ARN-XXXXXX) | EUIN: EXXXXXX | ARN valid till DD/MM/YYYY". (Make the text configurable from an admin settings table. Add a switch to change it to "AMFI Registered Mutual Fund Distributor (ARN) and SIF Distributor (SIFD)" if SIF is distributed.) Link "Verify my ARN" to the AMFI website's ARN lookup.
3. Floating WhatsApp button and click-to-call button.
4. Footer with: registered office address, email, phone, working hours, Google Maps embed, social links, quick links, full regulatory disclaimer (below), links to Privacy Policy, Terms, Disclaimer, Commission Disclosure, Grievance Redressal, Cookie Policy, Investor Charter, Sitemap.
5. Cookie/consent banner (accept / reject / customize) – analytics (GA4) and marketing scripts load ONLY after consent, per DPDP Act 2023.
6. Mandatory disclaimer block repeated in footer of every page:
"Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Past performance may or may not be sustained in the future and is not a guarantee of future returns. Finzen is an AMFI Registered Mutual Fund Distributor (ARN-XXXXXX) and is not a SEBI Registered Investment Adviser or Research Analyst. Finzen receives commission from Asset Management Companies for distribution of Regular Plans; investors may also invest directly in Direct Plans of any scheme, which have lower expense ratios and no distributor commission. Information on this website is for general education only and is not investment advice. Please consult scheme documents (SID/SAI/KIM) and your own advisers before investing. Calculators show illustrative figures only."
Also an "Investor Awareness" strip: "KYC is one-time; invest only through registered intermediaries; do not share OTP/passwords; verify your distributor's ARN on amfiindia.com."

PAGES

1. HOME
 - Hero: headline like "Plan Your Goals. Invest with Discipline." Sub-line on goal-based mutual fund investing. CTAs: "Book a Free Consultation", "Try our SIP Calculator", "Start Investing" (links to partner transaction platform/MF Utility/AMC link configured in admin).
 - Trust bar: ARN badge, AMFI Registered, NISM certified, years of experience, KYD compliant (only show items that are true – make each toggleable in admin).
 - AUM & Achievements section (animated counters, data from admin table): "Assets Under Distribution (AUM): ₹[X] Cr as on [DD-MMM-YYYY]", "Active Clients: [X]", "Active SIPs: [X]", "Monthly SIP Book: ₹[X] Lakh", "Years in Business: [X]", "AMC Partners: [X]", "Cities served: [X]". Footnote beneath: "Figures are as per RTA (CAMS/KFintech) records for ARN-XXXXXX as on the date stated and are unaudited." Admin can edit values and the "as on" date. 
 - Services overview cards (see Services page).
 - "How we work" 5-step timeline: Discover your goals → KYC & risk profile → Goal-based fund selection from AMC offerings → Invest (SIP / Lumpsum) → Periodic review & support.
 - Featured calculators (SIP, Goal planner, Retirement, Step-up SIP).
 - Testimonials carousel (see below).
 - AMC partner logos strip (text/logo placeholders; note "Logos are property of respective AMCs. Finzen is not affiliated with, endorsed by or an agent of any single AMC unless stated.")
 - Investor education preview (3 latest articles).
 - FAQ accordion (what is ARN, regular vs direct plans, how are you paid, is KYC needed, how to start SIP, how to complain).
 - CTA band with scheduler.

2. ABOUT
 - Founder/team profiles with photo, qualification, NISM certification, ARN/EUIN, experience (placeholder text).
 - Mission, values, philosophy (long-term, goal-based, discipline).
 - Credentials & registrations block (ARN, EUIN, KYD, NISM certificate no., Registered with AMFI since year, GSTIN/PAN optional).
 - Timeline of company milestones.

3. SERVICES (card grid, each with detail section & "Enquire" button)
 [Replace with my exact list below; keep the compliant wording]
 • Mutual Fund distribution — SIP, Lumpsum, STP, SWP (all categories: equity, hybrid, debt, liquid, index/ETF, solution-oriented)
 • Goal-based investment planning support (education, retirement, marriage, home, wealth creation) – phrased as "planning assistance/education", not advice
 • Portfolio tracking & consolidated statement (CAS) review and periodic review meetings
 • KYC, nominee, bank mandate (e-NACH/UPI AutoPay) & paperless onboarding assistance
 • Tax-saving ELSS investment assistance
 • Systematic Transfer / Withdrawal planning for retirees
 • NRI investment assistance (FEMA/FATCA/KYC guidance, subject to AMC acceptance)
 • Corporate / HNI / trust / HUF investment assistance
 • Minor/child investment assistance
 • Investor education workshops and webinars
 • Folio consolidation, mobile/email updation, transmission/nomination support
 • [Optional, toggle only if applicable and separately registered/licensed: SIF distribution (SIFD), PMS/AIF distribution (APRN / SEBI norms), Insurance (IRDAI POSP/corporate agent), Bonds, FDs] — each with its own registration number field and disclaimer; hidden by default.
 Each service card: short description, "Who is it for", "How it works", CTA.

4. CALCULATORS HUB (/calculators) – clean card grid + individual pages with interactive sliders, charts (Recharts), PDF/print summary and "Share on WhatsApp" and "Discuss this with us" CTA that prefills the contact form. Every calculator must display: "Illustrative only. Assumed returns are hypothetical and not guaranteed; they do not represent any scheme's performance." All assumptions editable by user. Do NOT mention specific scheme names or promise returns. Build:
 1. SIP Calculator
 2. Step-up SIP Calculator (annual increase %)
 3. Lumpsum Calculator
 4. SIP Delay Cost Calculator
 5. SWP Calculator
 6. STP Calculator
 7. Goal Planner (child education, marriage, home, car, vacation, custom) with inflation adjustment and required monthly SIP
 8. Retirement Planner (current age, retirement age, expenses, inflation, corpus needed, SIP required, safe withdrawal)
 9. Inflation / Future Value of Money Calculator
 10. Emergency Fund Calculator
 11. Asset Allocation / Risk Profile Questionnaire (10 questions → Conservative/Moderate/Aggressive profile with generic allocation education – no scheme names; disclaimer that profile is indicative)
 12. Mutual Fund Return Calculator (CAGR / XIRR from dates and cash flows)
 13. Regular vs Direct Plan Cost Impact Calculator (expense ratio difference over time – transparent and honest)
 14. ELSS / Tax Saving Calculator (Section 80C under old regime)
 15. Capital Gains Tax Estimator for MFs (equity vs debt, holding period; make all tax rates and thresholds configurable constants in a single config file with "as per Income-tax Act as amended up to [date]" label; show a warning to consult a tax professional)
 16. Income Tax Calculator – Old vs New regime (current FY slabs in config)
 17. FIRE / Financial Independence Calculator
 18. Net worth & Cash-flow (budget) tracker
 19. Loan EMI & Prepayment calculator
 20. FD vs Debt MF comparison (illustrative)
 21. PPF / NPS / EPF / Sukanya Samriddhi calculators
 22. Insurance Needs (human life value) estimator (education only)
 Also a "Financial Health Score" quiz (8–10 questions → score & improvement tips, then CTA to schedule a call). Collect lead only with explicit consent checkbox.

5. LEARN / BLOG (investor education)
 - Admin-managed CMS in Supabase (title, slug, category, body, author, date, reading time, SEO fields). Categories: Basics, SIP, Tax, Retirement, Goal Planning, Debt Funds, Market Myths, Regulatory Updates.
 - Glossary (A–Z), Video section (YouTube embeds, privacy-enhanced), "Mutual Funds Sahi Hai" style myth-busting FAQ, downloadable checklists (KYC documents checklist, nomination guide, SIP starter guide) as lead magnets.
 - Every article shows author, "Educational content, not investment advice" disclaimer, and date.
 - Do not embed scheme-wise return tables or "best funds" lists.

6. TESTIMONIALS (/testimonials + home carousel)
 - Admin-managed table: client first name + initial, city, photo (optional), relationship duration, quote, consent_received (boolean), date_of_consent, approved (boolean). Only show entries where consent_received = true AND approved = true.
 - Cards with star-less design (no star ratings to avoid implied performance claims), plus Google reviews link placeholder.
 - Mandatory note under testimonials: "Testimonials reflect individual client experiences with Finzen's service and may not be representative of all clients. They do not refer to, and are not an indication of, investment performance or returns of any scheme. No compensation was paid for these testimonials [admin-editable]. Mutual Fund investments are subject to market risks, read all scheme related documents carefully."
 - Validation: block publishing quotes containing words like "guaranteed", "assured", "double", "high returns", "best fund", "risk-free", "profit" unless admin overrides with a warning.
 - Include a "Submit your feedback" form (with consent) feeding the admin approval queue.

7. CONTACT & SCHEDULE (/contact)
 - Embedded scheduling: build a native booking system (or Cal.com/Calendly embed if easier) with 30-minute slots, working-hours/holidays config, timezone IST, mode choice (Video call / Phone / In-person office visit), purpose dropdown, email + SMS/WhatsApp confirmation, reschedule/cancel links, and .ics calendar file attachment. Store bookings in Supabase; admin dashboard to approve/manage.
 - Contact form: name, mobile (+91 validation), email, city, interest (SIP, Goal planning, Tax saving, NRI, Corporate, Other), message, preferred time. Consent checkbox (unticked by default): "I agree to be contacted by Finzen via call/WhatsApp/email regarding my enquiry and have read the Privacy Policy." Add hCaptcha/Turnstile, rate limiting, honeypot, email OTP/mobile OTP validation optional.
 - Display: address, Google Map, phone, WhatsApp, email, business hours, and the ARN strip.
 - Also an "Existing client? Get service help" tab: statement request, nominee update, SIP pause, KYC update — creates a support ticket.
 - Do NOT collect PAN, Aadhaar, bank details, passwords, or OTPs on this website. Add a visible note: "Never share OTP, PIN or passwords. Finzen never asks for these."

8. INVEST ONLINE / CLIENT ZONE
 - A page with buttons that DEEP-LINK to the official transaction platform(s) (e.g., MF Utility, AMC portals, or my partner platform) – configurable URLs. Clear notice: "Payments are made directly to the Asset Management Company/ its designated bank account – never to Finzen or any individual. Cheques/UPI must be in favour of the scheme name only."
 - Quick links: Check KYC status (KRA), CAMS/KFintech statement request, MF Central, Download forms, NAV via AMFI, SEBI SCORES.
 - Steps to start investing (KYC → folio → SIP mandate).

9. INVESTOR PROTECTION & GRIEVANCES (/grievance)
 - Grievance redressal process with escalation matrix: (1) Finzen support (name, email, phone, response in 2 working days), (2) AMC / RTA, (3) AMFI, (4) SEBI SCORES (scores.sebi.gov.in) and (5) SEBI Smart ODR online dispute resolution portal. Include the Principal Officer/Compliance contact (placeholder).
 - Investor Charter content for MF distributors (rights & responsibilities).
 - Code of Conduct for MFDs summary, Commission Disclosure page: explain Regular vs Direct plans, that Finzen earns trail/upfront commission from AMCs, and that full commission details are available on request/at the AMC website, as per SEBI/AMFI norms.
 - Do-s & Don'ts for investors (aligned with AMFI/SEBI investor awareness).

10. LEGAL PAGES
 - Privacy Policy (DPDP Act 2023 + IT Act 2000 + SPDI Rules compliant: purposes, consent, data principal rights – access, correction, erasure, grievance, nominate; retention; third-party processors; breach notification; Data Protection contact/Grievance Officer name, email).
 - Terms of Use, Disclaimer, Cookie Policy, Refund n/a note, Anti-money-laundering note (PMLA/KYC), Intellectual property, Jurisdiction (Indian law; courts at [City]).
 - Accessibility statement.

ADMIN PANEL (/admin, Supabase auth, role-based)
 - Edit: ARN/EUIN/validity, AUM & stats with "as on" date, services, team, testimonials with consent & approval workflow, blog posts, FAQs, calculator constants (tax rates, default return assumptions), AMC links, banners, SEO fields.
 - Leads & bookings inbox, export to CSV, status tracking (New / Contacted / Converted), email notifications to me.
 - Audit log of edits to compliance-sensitive fields (ARN, disclaimers, AUM, testimonials) with timestamp and user.
 - Compliance helper: a "Content Checker" that flags prohibited terms in any content before publishing (guaranteed, assured, risk-free, best fund, top-performing, double your money, no risk, tax-free returns, etc.).
 - A footer/ARN presence checker – blocks publishing any page that lacks the disclaimer and ARN strip.

INTEGRATIONS
 - GA4 + Meta Pixel (post-consent only), Google Search Console meta, Google Business Profile link, WhatsApp Business click-to-chat, email via Resend/SMTP, optional SMS/WhatsApp API for booking confirmations, YouTube embeds (nocookie), newsletter signup (double opt-in, unsubscribe link, consent record).
 - Newsletter/market-commentary emails must carry ARN, disclaimer, and unsubscribe.

DATA & SECURITY
 - HTTPS, secure headers, RLS on all Supabase tables, input validation (zod), spam protection, no PII in URLs/logs, encrypted at rest, automatic backups, 'delete my data' request form (DPDP rights).
 - Keep all lead data in India region if possible; list processors in Privacy Policy.

CONTENT RULES (apply to all copy you generate)
 - Always accompany any return illustration with: "Hypothetical illustration; not indicative of actual returns."
 - No performance charts or return tables for specific schemes, no scheme rankings, star ratings, or "recommended fund" lists on public pages.
 - No claims of rebates/cashback/"zero commission".
 - No comparison

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://finzen-goalwise-investing.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a3367f23-cc6f-40a4-91a3-9f16df8174c3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
