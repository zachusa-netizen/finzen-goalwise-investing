export const SERVICES = [
  { id: "mf-distribution", title: "Mutual Fund distribution", short: "SIP, Lumpsum, STP and SWP across equity, hybrid, debt, liquid, index/ETF and solution-oriented categories.", who: "Individuals and families who want help investing in mutual funds through Regular plans.", how: "We help you complete the paperwork, place transactions with the AMC and stay on top of your folios." },
  { id: "goal-planning", title: "Goal-based planning assistance", short: "Education, retirement, marriage, home and wealth creation goals, explained and mapped to a time horizon.", who: "Anyone who wants to put numbers and dates to their goals.", how: "We walk you through calculators and educational material so you can decide how much to set aside. This is planning assistance and education, not investment advice." },
  { id: "portfolio-review", title: "Portfolio tracking & review meetings", short: "Consolidated Account Statement (CAS) review and periodic review meetings.", who: "Existing investors with folios across several AMCs.", how: "We help you read your statements and meet periodically to check progress against your goals." },
  { id: "onboarding", title: "KYC & paperless onboarding assistance", short: "KYC, nominee, bank mandate (e-NACH / UPI AutoPay) and paperless onboarding.", who: "First-time investors and anyone updating their records.", how: "We guide you through each step. Payments always go directly to the AMC." },
  { id: "elss", title: "Tax-saving ELSS investment assistance", short: "Help investing in ELSS schemes eligible under Section 80C (old regime).", who: "Taxpayers under the old regime who are comfortable with a three-year lock-in and market risk.", how: "We explain how ELSS works and help you place the investment you choose." },
  { id: "retirees", title: "STP / SWP planning for retirees", short: "Systematic Transfer and Withdrawal set-up for regular cash flows.", who: "Retirees and those close to retirement.", how: "We illustrate options with our calculators and help you set up the instructions with the AMC." },
  { id: "nri", title: "NRI investment assistance", short: "FEMA / FATCA / KYC guidance, subject to AMC acceptance.", who: "Non-resident Indians investing in Indian mutual funds.", how: "We help with documentation and NRE/NRO mandates. Acceptance depends on each AMC and your country of residence." },
  { id: "corporate", title: "Corporate / HNI / Trust / HUF assistance", short: "Onboarding and transaction support for non-individual investors.", who: "Companies, trusts, HUFs and high-net-worth families.", how: "We assist with board resolutions, authorised signatory lists and treasury transactions." },
  { id: "minor", title: "Minor / child investment assistance", short: "Folios in a child's name with a parent or guardian.", who: "Parents and guardians investing for children.", how: "We help with guardian KYC, proof of relationship and the change of status at 18." },
  { id: "workshops", title: "Investor education workshops & webinars", short: "Sessions for offices, associations and communities.", who: "Employers, resident associations and groups.", how: "We run plain-language sessions on SIPs, goals and investor safety." },
  { id: "service", title: "Folio service support", short: "Folio consolidation, mobile/email updation, transmission and nomination support.", who: "Existing investors who need records updated.", how: "We prepare the forms and follow up with the AMC or RTA for you." },
] as const;

export const STEPS = [
  { title: "Discover your goals", text: "We listen first: what you are saving for and by when." },
  { title: "KYC & risk profile", text: "One-time KYC and a questionnaire to understand your comfort with risk." },
  { title: "Goal-based fund selection from AMC offerings", text: "We show you scheme categories and documents so you can choose." },
  { title: "Invest (SIP / Lumpsum)", text: "You pay the AMC directly through a mandate or net banking." },
  { title: "Periodic review & support", text: "Review meetings and help with every service request." },
];

export const FAQS = [
  { q: "What is an ARN?", a: "An ARN (AMFI Registration Number) is issued by the Association of Mutual Funds in India to registered mutual fund distributors. You can verify any distributor's ARN on amfiindia.com." },
  { q: "What is the difference between Regular and Direct plans?", a: "Both invest in the same portfolio. A Regular plan is bought through a distributor and its expense ratio includes distributor commission. A Direct plan is bought from the AMC, has no distributor commission and a lower expense ratio. You are free to choose either." },
  { q: "How is Finzen paid?", a: "Finzen receives commission from Asset Management Companies for distributing Regular plans. We do not charge you a fee for distribution. Commission details are available on request and on AMC websites." },
  { q: "Is KYC needed to invest?", a: "Yes. KYC is a one-time process required for all mutual fund investors. We help you complete it." },
  { q: "How do I start a SIP?", a: "Complete KYC, choose a scheme after reading its documents, and register a bank mandate (e-NACH or UPI AutoPay). The amount is then debited on your chosen date and paid directly to the AMC." },
  { q: "How do I raise a complaint?", a: "Write to us first; we respond within 2 working days. If unresolved you can approach the AMC, AMFI, SEBI SCORES and the SEBI Smart ODR portal. See our Grievance Redressal page for the full escalation matrix." },
];

export const MYTHS = [
  { q: "Myth: You need a lot of money to start.", a: "Many schemes accept SIPs of a few hundred rupees a month." },
  { q: "Myth: Mutual funds are only about shares.", a: "There are debt, liquid, hybrid and other categories, each with a different risk level." },
  { q: "Myth: A SIP protects you from losses.", a: "A SIP averages your purchase cost over time but does not remove market risk." },
  { q: "Myth: A lower NAV means a cheaper scheme.", a: "NAV only shows the per-unit value. It does not tell you whether a scheme is cheap or expensive." },
  { q: "Myth: Past returns tell you future returns.", a: "Past performance may or may not be sustained in the future." },
];

export const GLOSSARY = [
  ["AMC", "Asset Management Company: the company that manages a mutual fund's schemes."],
  ["ARN", "AMFI Registration Number given to registered mutual fund distributors."],
  ["CAS", "Consolidated Account Statement showing your holdings across mutual funds."],
  ["ELSS", "Equity Linked Savings Scheme: a tax-saving category with a three-year lock-in."],
  ["EUIN", "Employee Unique Identification Number of the person who assisted with your transaction."],
  ["Exit load", "A charge some schemes apply if you redeem within a set period."],
  ["Expense ratio", "The yearly cost of running a scheme, as a percentage of its assets."],
  ["KYC", "Know Your Customer: one-time identity verification for investors."],
  ["NAV", "Net Asset Value: the per-unit value of a scheme."],
  ["RTA", "Registrar and Transfer Agent, such as CAMS or KFintech, that keeps investor records."],
  ["SIP", "Systematic Investment Plan: investing a fixed amount at regular intervals."],
  ["STP", "Systematic Transfer Plan: moving a fixed amount between schemes at regular intervals."],
  ["SWP", "Systematic Withdrawal Plan: withdrawing a fixed amount at regular intervals."],
  ["XIRR", "A way to calculate annualised return when money goes in and out on different dates."],
] as const;

export const POST_CATEGORIES = ["Basics", "SIP", "Tax", "Retirement", "Goal Planning", "Debt Funds", "Market Myths", "Regulatory Updates"] as const;

export const QUICK_LINKS = [
  ["Check KYC status (KRA)", "https://www.cvlkra.com/"],
  ["CAMS statement request", "https://www.camsonline.com/Investors/Statements/Consolidated-Account-Statement"],
  ["KFintech investor services", "https://mfs.kfintech.com/investor/"],
  ["MF Central", "https://www.mfcentral.com/"],
  ["NAV on AMFI", "https://www.amfiindia.com/net-asset-value"],
  ["SEBI SCORES", "https://scores.sebi.gov.in/"],
  ["SEBI Smart ODR", "https://smartodr.in/"],
] as const;

// Planning process modelled on the 7-step financial planning framework used by CFP professionals.
// Wording is kept distributor-compliant: education and assistance, not investment advice.
export const CFP_STEPS = [
  { title: "Understand your situation", text: "Income, expenses, assets, liabilities, family and your comfort with risk." },
  { title: "Identify your goals", text: "Education, home, retirement, family milestones. Each gets an amount and a date." },
  { title: "Analyse where you stand", text: "Compare today's course with what each goal needs, and look at alternatives." },
  { title: "Build your plan", text: "Map each goal to scheme categories and an investing approach that suits your time horizon." },
  { title: "Present it clearly", text: "A plain-language walkthrough with scheme documents, so you decide with full information." },
  { title: "Implement with ease", text: "Paperless KYC, mandates and SIPs set up. You pay the AMC directly." },
  { title: "Monitor and update", text: "Periodic reviews as your life, goals and markets change. A lifelong partnership." },
] as const;
