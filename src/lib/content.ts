export const SERVICES = [
  {
    id: "mf-distribution",
    title: "Mutual Fund distribution",
    short:
      "SIP, Lumpsum, STP and SWP across equity, hybrid, debt, liquid, index/ETF and solution-oriented categories.",
    who: "Individuals and families who want help investing in mutual funds through Regular plans.",
    how: "We help you complete the paperwork, place transactions with the AMC and stay on top of your folios.",
  },
  {
    id: "goal-planning",
    title: "Goal-based planning assistance",
    short:
      "Education, retirement, marriage, home and wealth creation goals, explained and mapped to a time horizon.",
    who: "Anyone who wants to put numbers and dates to their goals.",
    how: "We walk you through calculators and educational material so you can decide how much to set aside. This is planning assistance and education, not investment advice.",
  },
  {
    id: "portfolio-review",
    title: "Portfolio tracking & review meetings",
    short: "Consolidated Account Statement (CAS) review and periodic review meetings.",
    who: "Existing investors with folios across several AMCs.",
    how: "We help you read your statements and meet periodically to check progress against your goals.",
  },
  {
    id: "onboarding",
    title: "KYC & paperless onboarding assistance",
    short: "KYC, nominee, bank mandate (e-NACH / UPI AutoPay) and paperless onboarding.",
    who: "First-time investors and anyone updating their records.",
    how: "We guide you through each step. Payments always go directly to the AMC.",
  },
  {
    id: "elss",
    title: "Tax-saving ELSS investment assistance",
    short: "Help investing in ELSS schemes eligible under Section 80C (old regime).",
    who: "Taxpayers under the old regime who are comfortable with a three-year lock-in and market risk.",
    how: "We explain how ELSS works and help you place the investment you choose.",
  },
  {
    id: "retirees",
    title: "STP / SWP planning for retirees",
    short: "Systematic Transfer and Withdrawal set-up for regular cash flows.",
    who: "Retirees and those close to retirement.",
    how: "We illustrate options with our calculators and help you set up the instructions with the AMC.",
  },
  {
    id: "nri",
    title: "NRI investment assistance",
    short: "FEMA / FATCA / KYC guidance, subject to AMC acceptance.",
    who: "Non-resident Indians investing in Indian mutual funds.",
    how: "We help with documentation and NRE/NRO mandates. Acceptance depends on each AMC and your country of residence.",
  },
  {
    id: "corporate",
    title: "Corporate / HNI / Trust / HUF assistance",
    short: "Onboarding and transaction support for non-individual investors.",
    who: "Companies, trusts, HUFs and high-net-worth families.",
    how: "We assist with board resolutions, authorised signatory lists and treasury transactions.",
  },
  {
    id: "minor",
    title: "Minor / child investment assistance",
    short: "Folios in a child's name with a parent or guardian.",
    who: "Parents and guardians investing for children.",
    how: "We help with guardian KYC, proof of relationship and the change of status at 18.",
  },
  {
    id: "workshops",
    title: "Investor education workshops & webinars",
    short: "Sessions for offices, associations and communities.",
    who: "Employers, resident associations and groups.",
    how: "We run plain-language sessions on SIPs, goals and investor safety.",
  },
  {
    id: "service",
    title: "Folio service support",
    short: "Folio consolidation, mobile/email updation, transmission and nomination support.",
    who: "Existing investors who need records updated.",
    how: "We prepare the forms and follow up with the AMC or RTA for you.",
  },
] as const;

export const STEPS = [
  { title: "Discover your goals", text: "We listen first: what you are saving for and by when." },
  {
    title: "KYC & risk profile",
    text: "One-time KYC and a questionnaire to understand your comfort with risk.",
  },
  {
    title: "Goal-based fund selection from AMC offerings",
    text: "We show you scheme categories and documents so you can choose.",
  },
  {
    title: "Invest (SIP / Lumpsum)",
    text: "You pay the AMC directly through a mandate or net banking.",
  },
  {
    title: "Periodic review & support",
    text: "Review meetings and help with every service request.",
  },
];

export const FAQS = [
  {
    q: "What is an ARN?",
    a: "An ARN (AMFI Registration Number) is issued by the Association of Mutual Funds in India to registered mutual fund distributors. You can verify any distributor's ARN on amfiindia.com.",
  },
  {
    q: "What is the difference between Regular and Direct plans?",
    a: "Both invest in the same portfolio. A Regular plan is bought through a distributor and its expense ratio includes distributor commission. A Direct plan is bought from the AMC, has no distributor commission and a lower expense ratio. You are free to choose either.",
  },
  {
    q: "How is Finzen paid?",
    a: "Finzen receives commission from Asset Management Companies for distributing Regular plans. We do not charge you a fee for distribution. Commission details are available on request and on AMC websites.",
  },
  {
    q: "Is KYC needed to invest?",
    a: "Yes. KYC is a one-time process required for all mutual fund investors. We help you complete it.",
  },
  {
    q: "How do I start a SIP?",
    a: "Complete KYC, choose a scheme after reading its documents, and register a bank mandate (e-NACH or UPI AutoPay). The amount is then debited on your chosen date and paid directly to the AMC.",
  },
  {
    q: "How do I raise a complaint?",
    a: "Write to us first; we respond within 2 working days. If unresolved you can approach the AMC, AMFI, SEBI SCORES and the SEBI Smart ODR portal. See our Grievance Redressal page for the full escalation matrix.",
  },
];

export const MYTHS = [
  {
    q: "Myth: You need a lot of money to start.",
    a: "Many schemes accept SIPs of a few hundred rupees a month.",
  },
  {
    q: "Myth: Mutual funds are only about shares.",
    a: "There are debt, liquid, hybrid and other categories, each with a different risk level.",
  },
  {
    q: "Myth: A SIP protects you from losses.",
    a: "A SIP averages your purchase cost over time but does not remove market risk.",
  },
  {
    q: "Myth: A lower NAV means a cheaper scheme.",
    a: "NAV only shows the per-unit value. It does not tell you whether a scheme is cheap or expensive.",
  },
  {
    q: "Myth: Past returns tell you future returns.",
    a: "Past performance may or may not be sustained in the future.",
  },
];

export const GLOSSARY = [
  ["AMC", "Asset Management Company: the company that manages a mutual fund's schemes."],
  ["ARN", "AMFI Registration Number given to registered mutual fund distributors."],
  ["CAS", "Consolidated Account Statement showing your holdings across mutual funds."],
  ["ELSS", "Equity Linked Savings Scheme: a tax-saving category with a three-year lock-in."],
  [
    "EUIN",
    "Employee Unique Identification Number of the person who assisted with your transaction.",
  ],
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

export const POST_CATEGORIES = [
  "Basics",
  "SIP",
  "Tax",
  "Retirement",
  "Goal Planning",
  "Debt Funds",
  "Market Myths",
  "Regulatory Updates",
] as const;

export const QUICK_LINKS = [
  ["Check KYC status (KRA)", "https://www.cvlkra.com/"],
  [
    "CAMS statement request",
    "https://www.camsonline.com/Investors/Statements/Consolidated-Account-Statement",
  ],
  ["KFintech investor services", "https://mfs.kfintech.com/investor/"],
  ["MF Central", "https://www.mfcentral.com/"],
  ["NAV on AMFI", "https://www.amfiindia.com/net-asset-value"],
  ["SEBI SCORES", "https://scores.sebi.gov.in/"],
  ["SEBI Smart ODR", "https://smartodr.in/"],
] as const;

// Planning process modelled on the 7-step financial planning framework used by CFP professionals.
// Wording is kept distributor-compliant: education and assistance, not investment advice.
export const CFP_STEPS = [
  {
    title: "Understand your situation",
    text: "Income, expenses, assets, liabilities, family and your comfort with risk.",
    ta: [
      "உங்கள் நிலையைப் புரிந்துகொள்ளுதல்",
      "வருமானம், செலவுகள், சொத்துகள், கடன்கள், குடும்பம் மற்றும் இடர் குறித்த உங்கள் வசதி நிலை.",
    ],
    hi: ["आपकी स्थिति को समझना", "आय, खर्च, संपत्ति, देनदारियाँ, परिवार और जोखिम के प्रति आपकी सहजता।"],
  },
  {
    title: "Identify your goals",
    text: "Education, home, retirement, family milestones. Each gets an amount and a date.",
    ta: [
      "உங்கள் இலக்குகளைக் கண்டறிதல்",
      "கல்வி, வீடு, ஓய்வு, குடும்ப நிகழ்வுகள். ஒவ்வொன்றுக்கும் ஒரு தொகையும் தேதியும்.",
    ],
    hi: [
      "अपने लक्ष्य पहचानना",
      "शिक्षा, घर, रिटायरमेंट, पारिवारिक अवसर। हर लक्ष्य की राशि और तारीख तय होती है।",
    ],
  },
  {
    title: "Analyse where you stand",
    text: "Compare today's course with what each goal needs, and look at alternatives.",
    ta: [
      "நீங்கள் எங்கே இருக்கிறீர்கள் என ஆராய்தல்",
      "இன்றைய பாதையை ஒவ்வொரு இலக்கின் தேவையுடன் ஒப்பிட்டு, மாற்று வழிகளையும் பார்க்கிறோம்.",
    ],
    hi: ["आप कहाँ हैं, इसका विश्लेषण", "आज की दिशा की तुलना हर लक्ष्य की ज़रूरत से करें और विकल्प देखें।"],
  },
  {
    title: "Build your plan",
    text: "Map each goal to scheme categories and an investing approach that suits your time horizon.",
    ta: [
      "உங்கள் திட்டத்தை உருவாக்குதல்",
      "ஒவ்வொரு இலக்கையும் திட்ட வகைகளுடனும், உங்கள் கால அளவுக்கு ஏற்ற முதலீட்டு அணுகுமுறையுடனும் இணைக்கிறோம்.",
    ],
    hi: ["आपकी योजना बनाना", "हर लक्ष्य को स्कीम श्रेणियों और आपकी समय-सीमा के अनुरूप निवेश तरीके से जोड़ें।"],
  },
  {
    title: "Present it clearly",
    text: "A plain-language walkthrough with scheme documents, so you decide with full information.",
    ta: [
      "தெளிவாக முன்வைத்தல்",
      "எளிய மொழியில் விளக்கமும் திட்ட ஆவணங்களும், முழுத் தகவலுடன் நீங்களே முடிவெடுக்க.",
    ],
    hi: [
      "स्पष्ट रूप से प्रस्तुत करना",
      "सरल भाषा में समझाइश और स्कीम दस्तावेज़, ताकि आप पूरी जानकारी से निर्णय लें।",
    ],
  },
  {
    title: "Implement with ease",
    text: "Paperless KYC, mandates and SIPs set up. You pay the AMC directly.",
    ta: [
      "எளிதாகச் செயல்படுத்துதல்",
      "காகிதமில்லா KYC, மேண்டேட், SIP அமைப்பு. நீங்கள் நேரடியாக AMC-க்கு செலுத்துகிறீர்கள்.",
    ],
    hi: ["आसानी से लागू करना", "पेपरलेस KYC, मैंडेट और SIP सेट-अप। भुगतान सीधे AMC को।"],
  },
  {
    title: "Monitor and update",
    text: "Periodic reviews as your life, goals and markets change. A lifelong partnership.",
    ta: [
      "கண்காணித்து புதுப்பித்தல்",
      "உங்கள் வாழ்க்கை, இலக்குகள், சந்தை மாறும்போது அவ்வப்போது மறுஆய்வு. வாழ்நாள் துணை.",
    ],
    hi: ["निगरानी और अपडेट", "जीवन, लक्ष्य और बाज़ार बदलने पर समय-समय पर समीक्षा। जीवन भर का साथ।"],
  },
] as const;

export const WHY = [
  {
    title: "Goal first, product second",
    text: "Every investment is tied to a purpose and a date, so you always know why you are investing.",
  },
  {
    title: "Open about how we are paid",
    text: "We earn commission from AMCs on Regular plans. We explain Direct plans too, and the choice is always yours.",
  },
  {
    title: "You pay the AMC directly",
    text: "Your money goes to the Asset Management Company, never to Finzen or any individual.",
  },
  {
    title: "A partner for the long run",
    text: "Reviews, service requests and changes of plan are handled long after the first SIP starts.",
  },
] as const;

export const CHECKLISTS = [
  {
    id: "kyc",
    title: "KYC documents checklist",
    note: "Share documents only through a verified KYC channel. This website never collects PAN, Aadhaar, bank details or OTPs.",
    items: [
      "PAN card (name should match your bank and KYC records)",
      "Officially valid document for identity and address proof, as per current KYC norms",
      "A recent passport-size photograph, if asked",
      "Cancelled cheque or bank statement showing your name and account details",
      "Your own mobile number and email ID (not a relative's or an intermediary's)",
      "Your signature, for forms that need one",
    ],
  },
  {
    id: "nomination",
    title: "Nomination guide",
    note: "Check the AMC's current rules for the number of nominees and the form to use.",
    items: [
      "Decide whether to nominate, or sign an opt-out declaration",
      "Name each nominee exactly as on their identity document",
      "Note the relationship, date of birth and address of each nominee",
      "If you name more than one nominee, set each one's share so it totals 100%",
      "For a minor nominee, add the guardian's details",
      "Tell your family where your investment records are kept",
      "Review nominations after marriage, a birth or any big life change",
    ],
  },
  {
    id: "sip",
    title: "SIP starter guide",
    note: "Illustrations are hypothetical and not indicative of actual returns. Mutual fund investments are subject to market risks.",
    items: [
      "Keep an emergency fund aside first",
      "Write down the goal, the amount needed and the date",
      "Choose a monthly amount you can continue comfortably",
      "Complete your one-time KYC",
      "Read the scheme documents (SID/KIM) before choosing",
      "Choose between Regular and Direct plans knowingly",
      "Register an e-NACH or UPI AutoPay mandate",
      "Pay only to the AMC, never to an individual",
      "Review once a year, and when your goals change",
    ],
  },
] as const;
