import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "ta" | "hi";
export const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: "en", label: "EN", name: "English" },
  { code: "ta", label: "த", name: "தமிழ்" },
  { code: "hi", label: "हि", name: "हिन्दी" },
];

// Each entry: [English, Tamil, Hindi]
const DICT = {
  "nav.home": ["Home", "முகப்பு", "होम"],
  "nav.about": ["About", "எங்களைப் பற்றி", "हमारे बारे में"],
  "nav.services": ["Services", "சேவைகள்", "सेवाएँ"],
  "nav.calculators": ["Calculators", "கணிப்பான்கள்", "कैलकुलेटर"],
  "nav.learn": ["Learn", "கற்க", "सीखें"],
  "nav.testimonials": ["Testimonials", "வாடிக்கையாளர் கருத்துகள்", "ग्राहक अनुभव"],
  "nav.contact": ["Contact", "தொடர்பு", "संपर्क"],
  "nav.invest": ["Invest Online", "ஆன்லைனில் முதலீடு", "ऑनलाइन निवेश"],
  "nav.menu": ["Menu", "பட்டி", "मेनू"],
  "cta.call": ["Book a Free Call", "இலவச அழைப்பை முன்பதிவு செய்க", "निःशुल्क कॉल बुक करें"],
  "cta.consult": [
    "Book a Free Consultation",
    "இலவச கலந்துரையாடலை முன்பதிவு செய்க",
    "निःशुल्क परामर्श बुक करें",
  ],
  "cta.sip": ["Try our SIP Calculator", "SIP கணிப்பானை முயற்சிக்கவும்", "SIP कैलकुलेटर आज़माएँ"],
  "cta.invest": ["Start Investing", "முதலீட்டைத் தொடங்குங்கள்", "निवेश शुरू करें"],
  "cta.enquire": ["Enquire", "விசாரிக்க", "पूछताछ करें"],
  "cta.viewAll": ["View all", "அனைத்தையும் காண்க", "सभी देखें"],
  "arn.registered": [
    "AMFI Registered Mutual Fund Distributor",
    "AMFI பதிவு பெற்ற மியூச்சுவல் ஃபண்ட் விநியோகஸ்தர்",
    "AMFI पंजीकृत म्यूचुअल फंड वितरक",
  ],
  "arn.sif": ["and SIF Distributor (SIFD)", "மற்றும் SIF விநியோகஸ்தர் (SIFD)", "और SIF वितरक (SIFD)"],
  "arn.valid": ["ARN valid till", "ARN செல்லுபடியாகும் நாள்", "ARN वैधता"],
  "arn.verify": ["Verify my ARN", "ARN-ஐ சரிபார்க்க", "ARN सत्यापित करें"],
  "hero.title": [
    "Plan Your Goals. Invest with Discipline.",
    "உங்கள் இலக்குகளைத் திட்டமிடுங்கள். ஒழுக்கத்துடன் முதலீடு செய்யுங்கள்.",
    "अपने लक्ष्य तय करें। अनुशासन से निवेश करें।",
  ],
  "hero.sub": [
    "Finzen helps you invest in mutual funds around the goals that matter to you: your child's education, a home, retirement. One steady step at a time.",
    "குழந்தைகளின் கல்வி, வீடு, ஓய்வுக்காலம் போன்ற உங்களுக்கு முக்கியமான இலக்குகளை மையமாகக் கொண்டு மியூச்சுவல் ஃபண்டுகளில் முதலீடு செய்ய Finzen உதவுகிறது.",
    "बच्चों की शिक्षा, घर, सेवानिवृत्ति जैसे आपके महत्वपूर्ण लक्ष्यों के अनुसार म्यूचुअल फंड में निवेश करने में Finzen आपकी सहायता करता है।",
  ],
  "hero.tag": ["Lifelong financial partner", "வாழ்நாள் நிதித் துணை", "जीवन भर का वित्तीय साथी"],
  "risk.line": [
    "Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
    "மியூச்சுவல் ஃபண்ட் முதலீடுகள் சந்தை அபாயங்களுக்கு உட்பட்டவை, திட்டம் தொடர்பான அனைத்து ஆவணங்களையும் கவனமாகப் படிக்கவும்.",
    "म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना संबंधी सभी दस्तावेजों को ध्यान से पढ़ें।",
  ],
  "aware.title": ["Investor awareness", "முதலீட்டாளர் விழிப்புணர்வு", "निवेशक जागरूकता"],
  "aware.text": [
    "KYC is one-time; invest only through registered intermediaries; do not share OTP/passwords; verify your distributor's ARN on amfiindia.com.",
    "KYC ஒருமுறை மட்டுமே; பதிவு பெற்ற இடைத்தரகர்கள் மூலம் மட்டுமே முதலீடு செய்யுங்கள்; OTP/கடவுச்சொற்களைப் பகிர வேண்டாம்; உங்கள் விநியோகஸ்தரின் ARN-ஐ amfiindia.com-இல் சரிபார்க்கவும்.",
    "KYC एक बार की प्रक्रिया है; केवल पंजीकृत मध्यस्थों के माध्यम से निवेश करें; OTP/पासवर्ड साझा न करें; अपने वितरक का ARN amfiindia.com पर सत्यापित करें।",
  ],
  "sec.stats": ["Finzen in numbers", "எண்களில் Finzen", "आँकड़ों में Finzen"],
  "sec.services": ["How we help", "நாங்கள் எவ்வாறு உதவுகிறோம்", "हम कैसे मदद करते हैं"],
  "sec.how": ["How we work", "நாங்கள் செயல்படும் முறை", "हमारी कार्यप्रणाली"],
  "sec.calcs": [
    "Plan with our calculators",
    "எங்கள் கணிப்பான்களுடன் திட்டமிடுங்கள்",
    "हमारे कैलकुलेटर से योजना बनाएँ",
  ],
  "sec.testimonials": [
    "What clients say about our service",
    "எங்கள் சேவை பற்றி வாடிக்கையாளர்கள்",
    "हमारी सेवा के बारे में ग्राहक",
  ],
  "sec.partners": ["AMC partners", "AMC கூட்டாளர்கள்", "AMC भागीदार"],
  "sec.learn": ["Investor education", "முதலீட்டாளர் கல்வி", "निवेशक शिक्षा"],
  "sec.faq": ["Frequently asked questions", "அடிக்கடி கேட்கப்படும் கேள்விகள்", "अक्सर पूछे जाने वाले प्रश्न"],
  "sec.cta": [
    "Ready to talk about your goals?",
    "உங்கள் இலக்குகளைப் பற்றிப் பேசத் தயாரா?",
    "अपने लक्ष्यों पर बात करने के लिए तैयार हैं?",
  ],
  "foot.quick": ["Quick links", "விரைவு இணைப்புகள்", "त्वरित लिंक"],
  "foot.legal": [
    "Legal & investor protection",
    "சட்டம் & முதலீட்டாளர் பாதுகாப்பு",
    "कानूनी और निवेशक सुरक्षा",
  ],
  "foot.reach": ["Reach us", "எங்களைத் தொடர்பு கொள்ள", "हमसे संपर्क करें"],
  "foot.cookies": ["Cookie settings", "குக்கீ அமைப்புகள்", "कुकी सेटिंग्स"],
  "float.whatsapp": ["Chat on WhatsApp", "WhatsApp-இல் அரட்டை", "WhatsApp पर चैट करें"],
  "float.call": ["Call us", "எங்களை அழைக்க", "हमें कॉल करें"],
  "cookie.title": ["Your privacy choices", "உங்கள் தனியுரிமைத் தேர்வுகள்", "आपकी गोपनीयता पसंद"],
  "cookie.text": [
    "We count visits without identifying you. If you accept, we also measure clicks and may use analytics and advertising cookies. This helps us improve the site and measure our advertising.",
    "உங்களை அடையாளம் காணாமல் வருகைகளை எண்ணுகிறோம். நீங்கள் ஏற்றால், கிளிக்குகளையும் அளவிடுவோம்; பகுப்பாய்வு மற்றும் விளம்பர குக்கீகளைப் பயன்படுத்தலாம். இது தளத்தை மேம்படுத்தவும் எங்கள் விளம்பரங்களை அளவிடவும் உதவுகிறது.",
    "हम आपकी पहचान किए बिना विज़िट गिनते हैं। यदि आप स्वीकार करते हैं, तो हम क्लिक भी मापते हैं और एनालिटिक्स व विज्ञापन कुकीज़ का उपयोग कर सकते हैं। इससे हमें साइट सुधारने और अपने विज्ञापन मापने में मदद मिलती है।",
  ],
  "cookie.accept": ["Accept all", "அனைத்தையும் ஏற்க", "सभी स्वीकार करें"],
  "cookie.reject": ["Reject all", "அனைத்தையும் நிராகரி", "सभी अस्वीकार करें"],
  "cookie.settings": ["Cookie settings", "குக்கீ அமைப்புகள்", "कुकी सेटिंग्स"],
  "cookie.save": ["Save choices", "தேர்வுகளைச் சேமி", "पसंद सहेजें"],
  "cookie.policy": ["Privacy Policy", "தனியுரிமைக் கொள்கை", "गोपनीयता नीति"],
  "cfp.title": [
    "Our 7-step, CFP-style planning process",
    "எங்கள் 7 படி, CFP பாணி திட்டமிடல் செயல்முறை",
    "हमारी 7-चरणीय, CFP-शैली योजना प्रक्रिया",
  ],
  "cfp.intro": [
    "Most people start with a product. We start with you. Every family we work with follows the same disciplined seven steps used in professional financial planning.",
    "பெரும்பாலானோர் ஒரு தயாரிப்புடன் தொடங்குவார்கள். நாங்கள் உங்களிடமிருந்து தொடங்குகிறோம். தொழில்முறை நிதித் திட்டமிடலில் பயன்படுத்தப்படும் அதே ஏழு படிகளை ஒவ்வொரு குடும்பத்துடனும் பின்பற்றுகிறோம்.",
    "ज़्यादातर लोग किसी प्रोडक्ट से शुरू करते हैं। हम आपसे शुरू करते हैं। हर परिवार के साथ हम वही सात चरण अपनाते हैं जो पेशेवर वित्तीय योजना में इस्तेमाल होते हैं।",
  ],
  "cfp.tag": [
    "Plan first. Invest second.",
    "முதலில் திட்டமிடுங்கள். பிறகு முதலீடு செய்யுங்கள்.",
    "पहले योजना बनाएँ। फिर निवेश करें।",
  ],
  "cfp.cta": ["Start with step 1", "படி 1-இலிருந்து தொடங்குங்கள்", "चरण 1 से शुरू करें"],
  "cfp.step": ["Step", "படி", "चरण"],
  "cfp.note": [
    "This is a planning process modelled on the 7-step framework used by CFP professionals. Finzen is an AMFI Registered Mutual Fund Distributor and this is general education and assistance, not investment advice.",
    "இது CFP நிபுணர்கள் பயன்படுத்தும் 7 படி கட்டமைப்பை அடிப்படையாகக் கொண்ட திட்டமிடல் செயல்முறை. Finzen ஒரு AMFI பதிவு பெற்ற மியூச்சுவல் ஃபண்ட் விநியோகஸ்தர்; இது பொதுக் கல்வி மற்றும் உதவி மட்டுமே, முதலீட்டு ஆலோசனை அல்ல.",
    "यह CFP पेशेवरों द्वारा इस्तेमाल किए जाने वाले 7-चरणीय ढाँचे पर आधारित योजना प्रक्रिया है। Finzen AMFI पंजीकृत म्यूचुअल फंड वितरक है और यह सामान्य शिक्षा व सहायता है, निवेश सलाह नहीं।",
  ],
  "hero.usp": ["7-step CFP-style planning", "7 படி CFP பாணி திட்டமிடல்", "7-चरणीय CFP-शैली योजना"],
} as const satisfies Record<string, readonly [string, string, string]>;

export type TKey = keyof typeof DICT;
const INDEX: Record<Lang, 0 | 1 | 2> = { en: 0, ta: 1, hi: 2 };

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string };
const LangContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (k) => DICT[k][0] });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("finzen-lang");
      if (saved === "ta" || saved === "hi") setLangState(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("finzen-lang", l);
    } catch {
      /* storage unavailable */
    }
  }, []);
  const value = useMemo<Ctx>(
    () => ({ lang, setLang, t: (k) => DICT[k][INDEX[lang]] }),
    [lang, setLang],
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useT = () => useContext(LangContext);
