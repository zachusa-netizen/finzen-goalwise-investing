import type { SiteSettings } from "./site";

type Section = { h: string; p: string[] };
export type LegalDoc = {
  title: string;
  description: string;
  sections: (s: SiteSettings) => Section[];
};

export const LEGAL: Record<string, LegalDoc> = {
  privacy: {
    title: "Privacy Policy",
    description: "How Finzen collects, uses and protects personal data under the DPDP Act 2023.",
    sections: (s) => [
      {
        h: "Who we are",
        p: [
          `Finzen is an AMFI Registered Mutual Fund Distributor (${s.compliance.arn}). This policy explains how we handle personal data under the Digital Personal Data Protection Act 2023, the Information Technology Act 2000 and the SPDI Rules 2011.`,
        ],
      },
      {
        h: "What we collect and why",
        p: [
          "When you send an enquiry, book a call, raise a service request or share feedback, we collect your name, mobile number, email, city and the message you write. We use it only to respond to you, schedule calls and service your request.",
          "We do not collect PAN, Aadhaar, bank details, passwords, PINs or OTPs on this website. Never share OTP, PIN or passwords. Finzen never asks for these.",
          "If you create an investor account, we keep your sign-in email, the name, mobile number and city you save, and the goals and net-worth figures you enter, so that you can see them again. You can change or remove them in the portal, or ask us to erase your account.",
          "When you choose a Consolidated Account Statement for the Portfolio Health Check or reports, the file is read inside your own browser. It is not uploaded to Finzen and is not kept; the PAN, address and contact details in it are not read into any record. If the file is password-protected, the password is used only on your device to open it. If you ask the Portfolio Health Check to fetch published fund data, only the scheme codes (ISINs) of your holdings are sent, to look up each scheme's published NAV history from AMFI data; your name, PAN, folio numbers, units and amounts are not sent, and the codes are not kept. If you request a portfolio review, only your contact details, the score and the topic names shown are sent. If you tick the separate, optional box for educational updates, that choice is sent with the request. The report file offered after a review request is made on your own device from what is on your screen; it is not sent to Finzen and is not kept.",
          "Requests about fixed deposits or unlisted shares are stored as enquiries with the same details as any other enquiry.",
        ],
      },
      {
        h: "Consent",
        p: [
          "We contact you only when you tick the consent box on a form. You can withdraw consent at any time by writing to us; withdrawal does not affect anything done before it.",
        ],
      },
      {
        h: "Your rights as a Data Principal",
        p: [
          "You may ask for access to your data, correction, erasure, and grievance redressal, and you may nominate another person to exercise your rights. Use the 'Delete or access my data' form on the Contact page or write to the Grievance Officer below.",
        ],
      },
      {
        h: "Retention",
        p: [
          "Enquiry data is kept for as long as needed to respond and for the period required by law, and is then deleted.",
        ],
      },
      {
        h: "Processors we use",
        p: [
          "Lovable (website hosting, database and analytics), Google (maps and, with your consent, Google Analytics), Meta (advertising measurement, only with your consent), WhatsApp (when you choose to message us) and YouTube (videos, in privacy-enhanced mode). Each receives only what it needs to provide its service.",
        ],
      },
      {
        h: "Visit statistics",
        p: [
          "We use Lovable's analytics. It uses no cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify visitors. Lovable collects this data for us. Lovable's privacy policy (https://lovable.dev/privacy) explains how it handles it.",
          "It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and clicks on buttons and links. Detailed data is kept for 90 days and daily summaries for a year.",
          "We record clicks only after you accept on our cookie banner. If your browser sends a Global Privacy Control signal, we never record them. Your choice is saved in your browser for 6 months after you reject and 12 months after you accept.",
          "We count basic visit statistics for every visitor, whatever you choose on our cookie banner: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.",
        ],
      },
      {
        h: "Cookies",
        p: [
          "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.",
          "Google Analytics and advertising tags, where we use them, set cookies only after you accept them on the cookie banner. The embedded Google map may set Google's own cookies when it loads.",
        ],
      },
      {
        h: "Security and breaches",
        p: [
          "Data is transmitted over HTTPS and stored encrypted at rest with access limited to authorised Finzen staff. If a personal data breach occurs, we will notify the Data Protection Board of India and affected persons as the law requires.",
        ],
      },
      {
        h: "Grievance Officer / Data Protection contact",
        p: [
          `${s.contact.officer_name}, Finzen, ${s.contact.address}. Email: ${s.contact.email}. Phone: ${s.contact.phone}.`,
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    description: "Terms governing the use of the Finzen website.",
    sections: (s) => [
      {
        h: "Use of this website",
        p: [
          "This website provides general information and education about mutual funds and Finzen's distribution services. Nothing here is investment advice, an offer or a solicitation.",
        ],
      },
      {
        h: "No transactions or payments on this website",
        p: [
          "Investments are made on the platforms of AMCs or their authorised transaction platforms. Payments are made directly to the Asset Management Company and never to Finzen or any individual. As Finzen collects no payment, no refund policy applies.",
        ],
      },
      {
        h: "Calculators",
        p: [
          "Calculators show illustrative figures based on assumptions you enter. Assumed returns are hypothetical and not guaranteed.",
        ],
      },
      {
        h: "KYC and anti-money-laundering",
        p: [
          "Investors must complete KYC and comply with the Prevention of Money Laundering Act 2002 and related rules. AMCs may reject or report transactions as the law requires.",
        ],
      },
      {
        h: "Intellectual property",
        p: [
          "Content on this website belongs to Finzen unless stated. AMC names and logos are the property of the respective AMCs.",
        ],
      },
      {
        h: "Jurisdiction",
        p: [
          `These terms are governed by Indian law. Courts at ${s.contact.city} have exclusive jurisdiction.`,
        ],
      },
    ],
  },
  disclaimer: {
    title: "Disclaimer",
    description: "Regulatory disclaimer for the Finzen website.",
    sections: (s) => [
      {
        h: "Market risk",
        p: [
          "Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Past performance may or may not be sustained in the future and is not a guarantee of future returns.",
        ],
      },
      {
        h: "Our role",
        p: [
          `Finzen is an AMFI Registered Mutual Fund Distributor (${s.compliance.arn}) and is not a SEBI Registered Investment Adviser or Research Analyst. Information on this website is for general education only and is not investment advice.`,
        ],
      },
      {
        h: "Commission",
        p: [
          "Finzen receives commission from Asset Management Companies for distribution of Regular Plans. Investors may also invest directly in Direct Plans of any scheme, which have lower expense ratios and no distributor commission.",
        ],
      },
      {
        h: "Before investing",
        p: [
          "Please consult scheme documents (SID/SAI/KIM) and your own advisers before investing. Calculators show illustrative figures only.",
        ],
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    description: "Which cookies the Finzen website uses and how to control them.",
    sections: () => [
      {
        h: "Strictly necessary",
        p: [
          "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days. Your language, theme and cookie choices are saved in your browser's storage.",
        ],
      },
      {
        h: "Analytics",
        p: [
          "With your consent we measure clicks and, where configured, use Google Analytics, which sets cookies. Without consent we only count basic visit statistics that use no cookies and don't identify you.",
        ],
      },
      {
        h: "Advertising",
        p: [
          "With your consent we may use advertising measurement tags, which set cookies. They stay off unless you accept.",
        ],
      },
      {
        h: "Changing your choice",
        p: ["Use the 'Cookie settings' link in the footer of any page at any time."],
      },
    ],
  },
  accessibility: {
    title: "Accessibility Statement",
    description: "Finzen's commitment to an accessible website.",
    sections: (s) => [
      {
        h: "Our aim",
        p: [
          "We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA: keyboard access, visible focus, sufficient contrast, text alternatives and content in English, Tamil and Hindi.",
        ],
      },
      {
        h: "Tell us about a problem",
        p: [
          `If something is hard to use, write to ${s.contact.email} or call ${s.contact.phone}. We will try to help within 2 working days.`,
        ],
      },
    ],
  },
  "investor-charter": {
    title: "Investor Charter",
    description: "Rights and responsibilities of investors dealing with a Mutual Fund Distributor.",
    sections: () => [
      {
        h: "Your rights",
        p: [
          "To receive clear information about schemes and their risks before investing.",
          "To know that your distributor earns commission from the AMC, and to ask for its details.",
          "To choose between Regular and Direct plans.",
          "To receive account statements from the AMC/RTA and to have your service requests handled promptly.",
          "To have grievances heard and escalated.",
        ],
      },
      {
        h: "Your responsibilities",
        p: [
          "Read scheme related documents carefully before investing.",
          "Complete KYC and keep your contact details, bank account and nominee up to date.",
          "Pay only to the AMC's designated account; never to any individual.",
          "Never share OTP, PIN or passwords, and never sign blank forms.",
          "Check your statements and report discrepancies quickly.",
        ],
      },
      {
        h: "Code of Conduct for Mutual Fund Distributors (summary)",
        p: [
          "Distributors must act in the investor's interest, disclose commissions, avoid misleading statements or promises of returns, protect investor data, not offer rebates or pass-backs, and not handle investor money.",
        ],
      },
    ],
  },
  "commission-disclosure": {
    title: "Commission Disclosure",
    description: "How Finzen is paid for distributing mutual funds.",
    sections: () => [
      {
        h: "How Finzen earns",
        p: [
          "Finzen earns trail commission, and where applicable other permitted commission, from Asset Management Companies for distributing Regular plans of their schemes. This commission is part of the scheme's expense ratio; you do not pay it to us separately.",
        ],
      },
      {
        h: "Regular and Direct plans",
        p: [
          "Every scheme has a Direct plan with a lower expense ratio and no distributor commission. You may invest in Direct plans by approaching the AMC yourself. Our Regular vs Direct calculator illustrates the cost difference.",
        ],
      },
      {
        h: "Details on request",
        p: [
          "Commission rates differ by AMC and scheme. Full commission details for any scheme we distribute are available on request and on the AMC's website, as per SEBI and AMFI norms.",
        ],
      },
    ],
  },
};
