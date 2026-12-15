export type SiteSettings = {
  compliance: {
    arn: string;
    euin: string;
    holder: string;
    valid_till: string;
    sif: boolean;
    amfi_since: string;
    nism_cert: string;
    compensation_note: string;
  };
  contact: {
    phone: string;
    whatsapp: string;
    whatsapp_channel: string;
    email: string;
    address: string;
    hours: string;
    map_query: string;
    city: string;
    support_name: string;
    officer_name: string;
    google_reviews_url: string;
    instagram: string;
    linkedin: string;
    youtube: string;
    facebook: string;
  };
  stats: {
    as_on: string;
    aum_cr: number;
    clients: number;
    sips: number;
    sip_book_lakh: number;
    sip_inflow: number;
    purchase_inflow: number;
    folios: number;
    years: number;
    amcs: number;
    cities: number;
  };
  trust: { arn: boolean; amfi: boolean; nism: boolean; experience: boolean; kyd: boolean };
  links: { invest_url: string; ga4_id: string; meta_pixel_id: string };
  booking: { start: string; end: string; days: number[]; holidays: string[] };
  // Services outside mutual fund distribution. Each shows only when switched on and its registration is filled in.
  extras: {
    pms: boolean;
    pms_reg: string;
    insurance: boolean;
    insurance_reg: string;
    bonds: boolean;
    bonds_reg: string;
  };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  compliance: {
    arn: "ARN-180148",
    euin: "E363299",
    holder: "John Zachariah John Abraham",
    valid_till: "11/06/2027",
    sif: false,
    amfi_since: "2021",
    nism_cert: "NISM Series V-A (valid until 11 June 2027)",
    compensation_note: "No compensation was paid for these testimonials.",
  },
  contact: {
    phone: "+91 89397 70244",
    whatsapp: "918939770244",
    whatsapp_channel: "https://whatsapp.com/channel/0029VbAqQmzGzzKJEsxSWq1C",
    email: "buildwealthfinzen@gmail.com",
    address: "2/431 Kumaran Nagar, Subbulapuram, KV Nallur – 627753, Tamil Nadu, India",
    hours: "Monday to Saturday, 10:00 AM – 6:00 PM IST",
    map_query: "Kumaran Nagar, Subbulapuram, KV Nallur, Tamil Nadu 627753, India",
    city: "KV Nallur",
    support_name: "John Zachariah John Abraham",
    officer_name: "John Zachariah John Abraham",
    google_reviews_url: "",
    instagram: "",
    linkedin: "",
    youtube: "",
    facebook: "",
  },
  stats: {
    as_on: "11-Dec-2026",
    aum_cr: 10,
    clients: 120,
    sips: 188,
    sip_book_lakh: 8,
    sip_inflow: 740710,
    purchase_inflow: 832500,
    folios: 150,
    years: 5,
    amcs: 38,
    cities: 50,
  },
  trust: { arn: true, amfi: true, nism: true, experience: false, kyd: true },
  links: { invest_url: "https://www.mfuonline.com/", ga4_id: "", meta_pixel_id: "" },
  booking: { start: "10:00", end: "18:00", days: [1, 2, 3, 4, 5, 6], holidays: [] },
  extras: {
    pms: false,
    pms_reg: "",
    insurance: false,
    insurance_reg: "",
    bonds: false,
    bonds_reg: "",
  },
};

export type SettingsKey = keyof SiteSettings;
export const SETTINGS_KEYS = Object.keys(DEFAULT_SETTINGS) as SettingsKey[];

// The database seed stored placeholders ("ARN-180148", "[City]", 10). Those must not hide real defaults,
// so placeholder strings, and 0 where the default is a positive number, are treated as "not set".
const PLACEHOLDER = /X{3,}|DD[-/]|YYYY|\[[^\]]*\]|0{5,}|\.example\b/;
function isUnset(value: unknown, fallback: unknown): boolean {
  if (typeof value === "string") return PLACEHOLDER.test(value);
  if (typeof value === "number") return value === 0 && typeof fallback === "number" && fallback > 0;
  return false;
}

export function mergeSettings(rows: { key: string; value: unknown }[]): SiteSettings {
  const out = structuredClone(DEFAULT_SETTINGS) as unknown as Record<
    string,
    Record<string, unknown>
  >;
  for (const row of rows) {
    const base = out[row.key];
    if (base && row.value && typeof row.value === "object") {
      const real = Object.fromEntries(
        Object.entries(row.value as Record<string, unknown>).filter(
          ([k, v]) => !isUnset(v, base[k]),
        ),
      );
      out[row.key] = { ...base, ...real };
    }
  }
  return out as unknown as SiteSettings;
}

export const WA_MESSAGE = "I would like to plan or start my Investment";

/** Opens WhatsApp with a ready-to-send message (wa.me needs digits only). */
export function waLink(number: string, text: string = WA_MESSAGE): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function arnLine(c: SiteSettings["compliance"]): string {
  return c.sif
    ? `AMFI Registered Mutual Fund Distributor (${c.arn}) and SIF Distributor (SIFD)`
    : `AMFI Registered Mutual Fund Distributor (${c.arn})`;
}

export const AMFI_ARN_LOOKUP = "https://www.amfiindia.com/locate-distributor";

export function fullDisclaimer(arn: string): string {
  return `Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Past performance may or may not be sustained in the future and is not a guarantee of future returns. Finzen is an AMFI Registered Mutual Fund Distributor (${arn}) and is not a SEBI Registered Investment Adviser or Research Analyst. Finzen receives commission from Asset Management Companies for distribution of Regular Plans; investors may also invest directly in Direct Plans of any scheme, which have lower expense ratios and no distributor commission. Information on this website is for general education only and is not investment advice. Please consult scheme documents (SID/SAI/KIM) and your own advisers before investing. Calculators show illustrative figures only.`;
}

export const CALC_NOTE =
  "Illustrative only. Assumed returns are hypothetical and not guaranteed; they do not represent any scheme's performance.";
export const HYPO_NOTE = "Hypothetical illustration; not indicative of actual returns.";
