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
  "nav.calculators": ["Calculators", "கால்குலேட்டர்கள்", "कैलकुलेटर"],
  "nav.learn": ["Learn", "கற்றுக்கொள்ள", "सीखें"],
  "nav.testimonials": ["Testimonials", "வாடிக்கையாளர் அனுபவம்", "ग्राहकों के अनुभव"],
  "nav.contact": ["Contact", "தொடர்புக்கு", "संपर्क करें"],
  "nav.invest": ["Invest Online", "ஆன்லைனில் முதலீடு", "ऑनलाइन निवेश"],
  "nav.menu": ["Menu", "மெனு", "मेन्यू"],
  "cta.call": ["Book a Free Call", "இலவச கால் புக் செய்யுங்கள்", "फ्री कॉल बुक करें"],
  "cta.consult": ["Book a Free Consultation", "இலவச உரையாடலுக்கு புக் செய்யுங்கள்", "मुफ़्त बातचीत बुक करें"],
  "cta.sip": ["Try our SIP Calculator", "SIP கால்குலேட்டரைப் பாருங்கள்", "SIP कैलकुलेटर आज़माएँ"],
  "cta.invest": ["Start Investing", "முதலீட்டைத் தொடங்குங்கள்", "निवेश शुरू करें"],
  "cta.enquire": ["Enquire", "விசாரிக்க", "पूछें"],
  "cta.viewAll": ["View all", "எல்லாவற்றையும் பாருங்கள்", "सब देखें"],
  "arn.registered": [
    "AMFI Registered Mutual Fund Distributor",
    "AMFI பதிவு பெற்ற மியூச்சுவல் ஃபண்ட் விநியோகஸ்தர்",
    "AMFI पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर",
  ],
  "arn.sif": [
    "and SIF Distributor (SIFD)",
    "மற்றும் SIF விநியோகஸ்தர் (SIFD)",
    "और SIF डिस्ट्रीब्यूटर (SIFD)",
  ],
  "arn.valid": ["ARN valid till", "ARN செல்லுபடியாகும் தேதி", "ARN की वैधता"],
  "arn.verify": ["Verify my ARN", "என் ARN-ஐ சரிபார்க்க", "मेरा ARN जाँचें"],
  "hero.title": [
    "Plan Your Goals. Invest with Discipline.",
    "உங்கள் இலக்குகளுக்குத் திட்டம் போடுங்கள். ஒழுங்காக முதலீடு செய்யுங்கள்.",
    "अपने लक्ष्यों की योजना बनाइए। अनुशासन से निवेश कीजिए।",
  ],
  "hero.sub": [
    "Finzen helps you invest in mutual funds around the goals that matter to you: your child's education, a home, retirement. One steady step at a time.",
    "பிள்ளைகளின் படிப்பு, சொந்த வீடு, ஓய்வுக்காலம் போன்ற உங்கள் முக்கிய இலக்குகளுக்காக மியூச்சுவல் ஃபண்டில் முதலீடு செய்ய Finzen உதவுகிறது. ஒவ்வொரு படியாக, நிதானமாக.",
    "बच्चों की पढ़ाई, अपना घर, रिटायरमेंट जैसे आपके ज़रूरी लक्ष्यों के लिए म्यूचुअल फंड में निवेश करने में Finzen आपकी मदद करता है। एक-एक कदम, आराम से।",
  ],
  "hero.tag": [
    "Lifelong financial partner",
    "வாழ்நாள் முழுவதும் உங்கள் நிதித் துணை",
    "ज़िंदगी भर का आपका फाइनेंशियल साथी",
  ],
  "risk.line": [
    "Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
    "மியூச்சுவல் ஃபண்ட் முதலீடுகள் சந்தை ரிஸ்க்குக்கு உட்பட்டவை. திட்டம் தொடர்பான எல்லா ஆவணங்களையும் கவனமாகப் படியுங்கள்.",
    "म्यूचुअल फंड निवेश बाज़ार जोखिमों के अधीन हैं। योजना से जुड़े सभी दस्तावेज़ ध्यान से पढ़ें।",
  ],
  "aware.title": ["Investor awareness", "முதலீட்டாளர் விழிப்புணர்வு", "निवेशक जागरूकता"],
  "aware.text": [
    "KYC is one-time; invest only through registered intermediaries; do not share OTP/passwords; verify your distributor's ARN on amfiindia.com.",
    "KYC ஒருமுறை செய்தால் போதும். பதிவு பெற்ற நபர்கள் மூலம் மட்டுமே முதலீடு செய்யுங்கள். OTP, பாஸ்வேர்டை யாருடனும் பகிராதீர்கள். உங்கள் விநியோகஸ்தரின் ARN-ஐ amfiindia.com-இல் சரிபார்த்துக் கொள்ளுங்கள்.",
    "KYC सिर्फ़ एक बार कराना होता है। केवल पंजीकृत व्यक्तियों के ज़रिए ही निवेश करें। OTP या पासवर्ड किसी से साझा न करें। अपने डिस्ट्रीब्यूटर का ARN amfiindia.com पर ज़रूर जाँचें।",
  ],
  "sec.stats": ["Finzen in numbers", "எண்களில் Finzen", "आँकड़ों में Finzen"],
  "sec.services": ["How we help", "நாங்கள் எப்படி உதவுகிறோம்", "हम कैसे मदद करते हैं"],
  "sec.how": ["How we work", "நாங்கள் எப்படிச் செயல்படுகிறோம்", "हम कैसे काम करते हैं"],
  "sec.calcs": [
    "Plan with our calculators",
    "கால்குலேட்டரில் கணக்கிட்டுப் பாருங்கள்",
    "हमारे कैलकुलेटर से हिसाब लगाइए",
  ],
  "sec.testimonials": [
    "What clients say about our service",
    "எங்கள் சேவை பற்றி வாடிக்கையாளர்கள் சொல்வது",
    "हमारी सेवा के बारे में ग्राहक क्या कहते हैं",
  ],
  "sec.partners": ["AMC partners", "AMC கூட்டாளர்கள்", "AMC पार्टनर"],
  "sec.learn": ["Investor education", "முதலீடு பற்றித் தெரிந்துகொள்ளுங்கள்", "निवेश के बारे में जानें"],
  "sec.faq": ["Frequently asked questions", "அடிக்கடி கேட்கப்படும் கேள்விகள்", "अक्सर पूछे जाने वाले सवाल"],
  "sec.cta": [
    "Ready to talk about your goals?",
    "உங்கள் இலக்குகள் பற்றிப் பேசலாமா?",
    "अपने लक्ष्यों पर बात करें?",
  ],
  "foot.quick": ["Quick links", "முக்கிய இணைப்புகள்", "ज़रूरी लिंक"],
  "foot.legal": [
    "Legal & investor protection",
    "சட்டம் & முதலீட்டாளர் பாதுகாப்பு",
    "कानूनी जानकारी और निवेशक सुरक्षा",
  ],
  "foot.reach": ["Reach us", "எங்களைத் தொடர்பு கொள்ள", "हमसे संपर्क करें"],
  "foot.cookies": ["Cookie settings", "குக்கீ அமைப்புகள்", "कुकी सेटिंग"],
  "float.whatsapp": ["Chat on WhatsApp", "WhatsApp-இல் பேசுங்கள்", "WhatsApp पर बात करें"],
  "float.call": ["Call us", "எங்களை அழையுங்கள்", "हमें कॉल करें"],
  "cookie.title": ["Your privacy choices", "உங்கள் தனியுரிமைத் தேர்வுகள்", "आपकी प्राइवेसी की पसंद"],
  "cookie.text": [
    "We count visits without identifying you. If you accept, we also measure clicks and may use analytics and advertising cookies. This helps us improve the site and measure our advertising.",
    "உங்களை அடையாளம் காணாமல் வருகை எண்ணிக்கையை மட்டும் கணக்கிடுகிறோம். நீங்கள் ஒப்புக்கொண்டால், கிளிக்குகளையும் அளவிடுவோம்; அனலிடிக்ஸ் மற்றும் விளம்பர குக்கீகளையும் பயன்படுத்தலாம். இது தளத்தை மேம்படுத்தவும் எங்கள் விளம்பரங்களை மதிப்பிடவும் உதவும்.",
    "हम आपकी पहचान किए बिना सिर्फ़ विज़िट गिनते हैं। आप मंज़ूरी दें तो हम क्लिक भी मापेंगे और एनालिटिक्स व विज्ञापन कुकीज़ इस्तेमाल कर सकते हैं। इससे साइट बेहतर बनाने और हमारे विज्ञापन परखने में मदद मिलती है।",
  ],
  "cookie.accept": ["Accept all", "எல்லாவற்றையும் ஏற்கிறேன்", "सब स्वीकार करें"],
  "cookie.reject": ["Reject all", "எல்லாவற்றையும் நிராகரி", "सब अस्वीकार करें"],
  "cookie.settings": ["Cookie settings", "குக்கீ அமைப்புகள்", "कुकी सेटिंग"],
  "cookie.save": ["Save choices", "தேர்வுகளைச் சேமி", "पसंद सेव करें"],
  "cookie.policy": ["Privacy Policy", "தனியுரிமைக் கொள்கை", "प्राइवेसी पॉलिसी"],
  "cfp.title": [
    "Our 7-step, CFP-style planning process",
    "எங்கள் 7 படி CFP பாணி திட்டமிடல் முறை",
    "हमारी 7-कदम की CFP-शैली योजना प्रक्रिया",
  ],
  "cfp.intro": [
    "Most people start with a product. We start with you. Every family we work with follows the same disciplined seven steps used in professional financial planning.",
    "பலர் ஒரு திட்டத்தோடு (product) தொடங்குவார்கள். நாங்கள் உங்களிடமிருந்து தொடங்குகிறோம். நிதித் திட்டமிடல் நிபுணர்கள் பின்பற்றும் அதே ஏழு படிகளை ஒவ்வொரு குடும்பத்துக்கும் பின்பற்றுகிறோம்.",
    "ज़्यादातर लोग किसी प्रोडक्ट से शुरू करते हैं, हम आपसे शुरू करते हैं। प्रोफ़ेशनल फाइनेंशियल प्लानिंग के वही सात कदम हम हर परिवार के साथ अपनाते हैं।",
  ],
  "cfp.tag": ["Plan first. Invest second.", "முதலில் திட்டம். பிறகு முதலீடு.", "पहले प्लान। फिर निवेश।"],
  "cfp.cta": ["Start with step 1", "படி 1-இல் இருந்து தொடங்குங்கள்", "कदम 1 से शुरू करें"],
  "cfp.step": ["Step", "படி", "कदम"],
  "cfp.note": [
    "This is a planning process modelled on the 7-step framework used by CFP professionals. Finzen is an AMFI Registered Mutual Fund Distributor and this is general education and assistance, not investment advice.",
    "இது CFP நிபுணர்கள் பின்பற்றும் 7 படி முறையை அடிப்படையாகக் கொண்ட திட்டமிடல் செயல்முறை. Finzen ஒரு AMFI பதிவு பெற்ற மியூச்சுவல் ஃபண்ட் விநியோகஸ்தர். இது பொதுவான தகவலும் உதவியும் மட்டுமே; முதலீட்டு ஆலோசனை அல்ல.",
    "यह CFP पेशेवरों के 7-कदम वाले ढाँचे पर आधारित योजना प्रक्रिया है। Finzen AMFI पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर है। यह सामान्य जानकारी और मदद है, निवेश सलाह नहीं।",
  ],
  "hero.usp": ["7-step CFP-style planning", "7 படி CFP பாணி திட்டமிடல்", "7-कदम CFP-शैली प्लानिंग"],
  "reach.title": [
    "Serving investors across India and around the world",
    "இந்தியா முழுவதும், உலகெங்கிலும் உள்ள முதலீட்டாளர்களுக்கு சேவை",
    "भारत और दुनिया भर के निवेशकों के लिए सेवा",
  ],
  "reach.india.title": ["PAN India service", "இந்தியா முழுவதும் சேவை", "पूरे भारत में सेवा"],
  "reach.india.text": [
    "Every state and city, fully online: paperless KYC, video or phone calls, and WhatsApp support in English, Tamil or Hindi.",
    "எல்லா மாநிலங்களிலும் நகரங்களிலும், முழுக்க ஆன்லைனில்: பேப்பர் இல்லாத KYC, வீடியோ/போன் அழைப்பு, தமிழ், ஆங்கிலம் அல்லது இந்தியில் WhatsApp உதவி.",
    "हर राज्य और शहर में, पूरी तरह ऑनलाइन: पेपरलेस KYC, वीडियो/फ़ोन कॉल और अंग्रेज़ी, तमिल या हिंदी में WhatsApp सहायता।",
  ],
  "reach.nri.title": [
    "NRI investing from anywhere",
    "வெளிநாட்டில் இருந்தும் NRI முதலீடு",
    "विदेश से भी NRI निवेश",
  ],
  "reach.nri.text": [
    "We help NRIs invest in Indian mutual funds from these countries and more. Acceptance depends on each AMC and your country of residence.",
    "இந்த நாடுகளிலிருந்தும் மற்றவற்றிலிருந்தும் NRI-கள் இந்திய மியூச்சுவல் ஃபண்டுகளில் முதலீடு செய்ய உதவுகிறோம். ஏற்றுக்கொள்வது ஒவ்வொரு AMC மற்றும் நீங்கள் வசிக்கும் நாட்டைப் பொறுத்தது.",
    "हम NRI को इन देशों और अन्य देशों से भारतीय म्यूचुअल फंड में निवेश करने में मदद करते हैं। स्वीकृति हर AMC और आपके निवास देश पर निर्भर करती है।",
  ],
  "reach.nri.more": ["and other countries", "மற்றும் பிற நாடுகள்", "और अन्य देश"],
  "reach.nri.cta": ["Ask about NRI investing", "NRI முதலீடு பற்றிக் கேளுங்கள்", "NRI निवेश के बारे में पूछें"],
  "hero.reach": [
    "PAN India · NRIs in 9+ countries",
    "இந்தியா முழுவதும் · 9+ நாடுகளில் NRI",
    "पूरे भारत में · 9+ देशों में NRI",
  ],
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
