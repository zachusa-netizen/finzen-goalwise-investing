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
  "nav.login": ["Investor login", "முதலீட்டாளர் உள்நுழைவு", "निवेशक लॉगिन"],
  "nav.portal": ["My portal", "எனது போர்டல்", "मेरा पोर्टल"],
  "nav.score": [
    "Portfolio health score",
    "போர்ட்ஃபோலியோ ஆரோக்கிய மதிப்பெண்",
    "पोर्टफोलियो हेल्थ स्कोर",
  ],
  "foot.channel": [
    "Follow our WhatsApp Channel",
    "எங்கள் WhatsApp சேனலைப் பின்தொடருங்கள்",
    "हमारा WhatsApp चैनल फ़ॉलो करें",
  ],
  "cta.call": ["Book a Free Call", "இலவச கால் புக் செய்யுங்கள்", "फ्री कॉल बुक करें"],
  "cta.consult": ["Book a Free Consultation", "இலவச உரையாடலுக்கு புக் செய்யுங்கள்", "मुफ़्त बातचीत बुक करें"],
  "cta.health": [
    "Check Portfolio Health",
    "போர்ட்ஃபோலியோ ஆரோக்கியத்தைச் சரிபார்க்கவும்",
    "पोर्टफोलियो हेल्थ जाँचें",
  ],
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
  "about.title": [
    "A lifelong financial partner for your family's goals",
    "உங்கள் குடும்பத்தின் இலக்குகளுக்கு வாழ்நாள் நிதித் துணை",
    "आपके परिवार के लक्ष्यों के लिए जीवन भर का वित्तीय साथी",
  ],
  "about.intro": [
    "Finzen helps families invest in mutual funds patiently, with clear information and steady support.",
    "தெளிவான தகவலுடனும் தொடர்ந்த ஆதரவுடனும், பொறுமையாக மியூச்சுவல் ஃபண்டில் முதலீடு செய்ய Finzen குடும்பங்களுக்கு உதவுகிறது.",
    "Finzen परिवारों को साफ़ जानकारी और लगातार सहयोग के साथ धैर्य से म्यूचुअल फंड में निवेश करने में मदद करता है।",
  ],
  "about.mission": [
    "Mission, values and philosophy",
    "எங்கள் நோக்கம், மதிப்புகள், அணுகுமுறை",
    "हमारा मिशन, मूल्य और सोच",
  ],
  "about.v1.t": ["Long-term", "நீண்ட காலம்", "लंबी अवधि"],
  "about.v1.d": [
    "Goals take years. We help you stay the course through market ups and downs.",
    "இலக்குகள் அடைய வருடங்கள் ஆகும். சந்தை ஏற்ற இறக்கங்களிலும் நீங்கள் பாதையில் நிலைத்திருக்க உதவுகிறோம்.",
    "लक्ष्य पूरे होने में सालों लगते हैं। बाज़ार के उतार-चढ़ाव में हम आपको अपने रास्ते पर टिके रहने में मदद करते हैं।",
  ],
  "about.v2.t": ["Goal-based", "இலக்கை அடிப்படையாகக் கொண்டது", "लक्ष्य-आधारित"],
  "about.v2.d": [
    "Every rupee has a purpose and a date. We help you map investments to goals.",
    "ஒவ்வொரு ரூபாய்க்கும் ஒரு நோக்கமும் தேதியும் உண்டு. முதலீடுகளை இலக்குகளுடன் இணைக்க உதவுகிறோம்.",
    "हर रुपये का एक मकसद और तारीख होती है। हम निवेश को लक्ष्यों से जोड़ने में मदद करते हैं।",
  ],
  "about.v3.t": ["Discipline", "ஒழுக்கம்", "अनुशासन"],
  "about.v3.d": [
    "Regular investing and periodic reviews matter more than timing the market.",
    "சந்தையின் நேரத்தைக் கணிப்பதை விட, தொடர்ந்து முதலீடு செய்வதும் அவ்வப்போது மறுபார்வை செய்வதுமே முக்கியம்.",
    "बाज़ार का सही समय पकड़ने से ज़्यादा ज़रूरी है नियमित निवेश और समय-समय पर समीक्षा।",
  ],
  "about.meet": [
    "Meet your partner",
    "உங்கள் நிதித் துணையைச் சந்தியுங்கள்",
    "अपने फाइनेंशियल पार्टनर से मिलिए",
  ],
  "about.founder": ["Founder, Finzen", "நிறுவனர், Finzen", "संस्थापक, Finzen"],
  "about.hl": ["Highlights", "முக்கிய அம்சங்கள்", "मुख्य बातें"],
  "about.h1": [
    "13+ years in tax filing · India & USA",
    "13+ ஆண்டுகள் வரி தாக்கல் அனுபவம் · இந்தியா & அமெரிக்கா",
    "13+ साल का टैक्स फाइलिंग अनुभव · भारत और अमेरिका",
  ],
  "about.h2": ["IRS VITA Quality Reviewer", "IRS VITA தர மதிப்பாய்வாளர்", "IRS VITA क्वालिटी रिव्यूअर"],
  "about.h3": [
    "NISM Series V-A certified",
    "NISM சீரிஸ் V-A சான்றிதழ் பெற்றவர்",
    "NISM सीरीज़ V-A प्रमाणित",
  ],
  "about.h4": [
    "Pursuing CFP · Bryant University",
    "CFP படிக்கிறார் · Bryant University",
    "CFP की पढ़ाई जारी · Bryant University",
  ],
  "about.h5": [
    "B.E. Electrical & Electronics",
    "B.E. மின்னியல் & மின்னணுவியல்",
    "B.E. इलेक्ट्रिकल और इलेक्ट्रॉनिक्स",
  ],
  "about.p1": [
    "John brings 13+ years of income tax filing experience across India and the USA. In the United States he serves as a Quality Reviewer in the IRS VITA (Volunteer Income Tax Assistance) programme. He holds a B.E. in Electrical and Electronics Engineering (2007–2011) and is currently pursuing CFP education at Bryant University.",
    "இந்தியா மற்றும் அமெரிக்காவில் 13+ ஆண்டுகள் வருமான வரி தாக்கல் அனுபவம் ஜானுக்கு உண்டு. அமெரிக்காவில் IRS VITA (Volunteer Income Tax Assistance) திட்டத்தில் தர மதிப்பாய்வாளராகப் (Quality Reviewer) பணியாற்றுகிறார். மின்னியல் மற்றும் மின்னணுப் பொறியியலில் B.E. (2007–2011) பட்டம் பெற்றுள்ளார்; தற்போது Bryant University-இல் CFP படிப்பைத் தொடர்கிறார்.",
    "जॉन के पास भारत और अमेरिका में 13+ साल का इनकम टैक्स फाइलिंग का अनुभव है। अमेरिका में वे IRS VITA (Volunteer Income Tax Assistance) कार्यक्रम में क्वालिटी रिव्यूअर के रूप में सेवा देते हैं। उन्होंने इलेक्ट्रिकल और इलेक्ट्रॉनिक्स इंजीनियरिंग में B.E. (2007–2011) किया है और इस समय Bryant University से CFP की पढ़ाई कर रहे हैं।",
  ],
  "about.p2": [
    "At Finzen, John focuses on creating sustainable wealth for families in India and abroad. His approach is holistic and 360-degree: tax, investments and the goals that matter to each family, planned together so that money supports the life you want.",
    "Finzen-இல் ஜான், இந்தியாவிலும் வெளிநாடுகளிலும் உள்ள குடும்பங்களுக்கு நிலையான செல்வத்தை உருவாக்குவதில் கவனம் செலுத்துகிறார். அவரது அணுகுமுறை முழுமையானது, 360 டிகிரி பார்வை கொண்டது: வரி, முதலீடு, ஒவ்வொரு குடும்பத்துக்கும் முக்கியமான இலக்குகள் எல்லாவற்றையும் சேர்த்துத் திட்டமிடுகிறார்; பணம் நீங்கள் விரும்பும் வாழ்க்கைக்குத் துணை நிற்க வேண்டும் என்பதே நோக்கம்.",
    "Finzen में जॉन भारत और विदेश में बसे परिवारों के लिए टिकाऊ संपत्ति बनाने पर ध्यान देते हैं। उनका तरीका समग्र और 360-डिग्री है: टैक्स, निवेश और हर परिवार के ज़रूरी लक्ष्य, सब एक साथ प्लान किए जाते हैं ताकि पैसा आपकी चाही हुई ज़िंदगी में काम आए।",
  ],
  "about.p3": [
    "John is NISM Series V-A certified for Mutual Fund Distributors (valid until 11 June 2027) and works as an AMFI Registered Mutual Fund Distributor.",
    "ஜான் மியூச்சுவல் ஃபண்ட் விநியோகஸ்தர்களுக்கான NISM சீரிஸ் V-A சான்றிதழ் பெற்றவர் (11 ஜூன் 2027 வரை செல்லுபடியாகும்); AMFI பதிவு பெற்ற மியூச்சுவல் ஃபண்ட் விநியோகஸ்தராகச் செயல்படுகிறார்.",
    "जॉन म्यूचुअल फंड डिस्ट्रीब्यूटर के लिए NISM सीरीज़ V-A प्रमाणित हैं (11 जून 2027 तक वैध) और AMFI पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर के रूप में काम करते हैं।",
  ],
  "about.p4": [
    "Away from work, John loves serving his community and spending time with family and friends. He is supported every step of the way by his wife and son. Helping families move towards financial freedom and plan their taxes well is what he enjoys most.",
    "வேலைக்கு வெளியே, சமூகத்துக்குச் சேவை செய்வதும் குடும்பத்தினர், நண்பர்களுடன் நேரம் செலவிடுவதும் ஜானுக்குப் பிடிக்கும். அவரது மனைவியும் மகனும் ஒவ்வொரு அடியிலும் துணை நிற்கிறார்கள். குடும்பங்கள் நிதிச் சுதந்திரத்தை நோக்கி நகரவும் வரியைச் சிறப்பாகத் திட்டமிடவும் உதவுவதே அவருக்கு மிகவும் மகிழ்ச்சி தருகிறது.",
    "काम के बाहर जॉन को समाज की सेवा करना और परिवार व दोस्तों के साथ समय बिताना पसंद है। उनकी पत्नी और बेटा हर कदम पर उनका साथ देते हैं। परिवारों को आर्थिक आज़ादी की ओर बढ़ने और टैक्स की अच्छी प्लानिंग करने में मदद करना उन्हें सबसे ज़्यादा पसंद है।",
  ],
  "about.give.title": ["Giving back", "சமூகத்துக்குத் திருப்பித் தருதல்", "समाज को लौटाना"],
  "about.give.h": [
    "Priceless Pricing for income tax return filing",
    "வருமான வரி தாக்கலுக்கான 'Priceless Pricing'",
    "इनकम टैक्स रिटर्न फाइलिंग के लिए 'Priceless Pricing'",
  ],
  "about.give.t": [
    "John created Priceless Pricing for income tax return filing in India. The proceeds go to charity, supporting students from rural and deprived communities. Good financial habits and a good education both start with someone showing up to help.",
    "இந்தியாவில் வருமான வரி தாக்கலுக்காக ஜான் 'Priceless Pricing' முறையை உருவாக்கினார். அதன் வருமானம் தொண்டு நோக்கத்துக்குச் செல்கிறது; கிராமப்புற மற்றும் பின்தங்கிய சமூகங்களைச் சேர்ந்த மாணவர்களுக்கு உதவுகிறது. நல்ல நிதிப் பழக்கமும் நல்ல கல்வியும் உதவ யாரோ ஒருவர் முன்வருவதிலிருந்தே தொடங்குகின்றன.",
    "जॉन ने भारत में इनकम टैक्स रिटर्न फाइलिंग के लिए 'Priceless Pricing' शुरू की। इससे होने वाली आमदनी चैरिटी को जाती है, जो ग्रामीण और वंचित समुदायों के विद्यार्थियों की मदद करती है। अच्छी आर्थिक आदतें और अच्छी शिक्षा, दोनों की शुरुआत किसी के मदद के लिए आगे आने से होती है।",
  ],
  "about.creds": ["Credentials & registrations", "சான்றுகளும் பதிவுகளும்", "योग्यताएँ और पंजीकरण"],
  "about.c.name": ["Name", "பெயர்", "नाम"],
  "about.c.nism": ["NISM certification", "NISM சான்றிதழ்", "NISM प्रमाणन"],
  "about.c.since": [
    "Registered with AMFI since",
    "AMFI-இல் பதிவு பெற்ற ஆண்டு",
    "AMFI में पंजीकरण का वर्ष",
  ],
  "about.c.done": ["Completed", "முடிந்தது", "पूरा"],
} as const satisfies Record<string, readonly [string, string, string]>;

export type TKey = keyof typeof DICT;
const INDEX: Record<Lang, 0 | 1 | 2> = { en: 0, ta: 1, hi: 2 };

/** Page text keyed by its English wording: [Tamil, Hindi]. Loaded only when a visitor leaves English. */
export type PageText = Record<string, readonly [string, string]>;
const NUM = /\d+(?:[.,]\d+)*/g;

/** Looks up page text by its English wording; wording with numbers also matches an entry that has # in their place. */
export function translate(dict: PageText | null, lang: Lang, s: string): string {
  if (lang === "en" || !dict) return s;
  const i = lang === "ta" ? 0 : 1;
  const exact = Object.hasOwn(dict, s) ? dict[s] : undefined;
  if (exact) return exact[i];
  const nums = s.match(NUM);
  const key = s.replace(NUM, "#");
  const tpl = nums && Object.hasOwn(dict, key) ? dict[key] : undefined;
  if (!tpl || !nums) return s;
  let n = 0;
  return tpl[i].replace(/#/g, () => nums[n++] ?? "");
}

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: TKey) => string;
  tx: (s: string) => string;
};
const LangContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: (k) => DICT[k][0],
  tx: (s) => s,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [pages, setPages] = useState<PageText | null>(null);
  useEffect(() => {
    if (lang === "en" || pages) return;
    let live = true;
    void import("./i18n-pages").then((m) => {
      if (live) setPages(m.PAGE_TEXT);
    });
    return () => {
      live = false;
    };
  }, [lang, pages]);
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
    () => ({
      lang,
      setLang,
      t: (k) => DICT[k][INDEX[lang]],
      tx: (s) => translate(pages, lang, s),
    }),
    [lang, setLang, pages],
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useT = () => useContext(LangContext);
