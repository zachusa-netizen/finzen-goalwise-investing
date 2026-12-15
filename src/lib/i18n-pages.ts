// Page text in Tamil and Hindi, keyed by the English wording used in the pages: [Tamil, Hindi].
// Loaded on demand by i18n.tsx when a visitor switches language. A # stands for any number.
import { CALC_TEXT } from "./i18n-calcs";
import type { PageText } from "./i18n";

const RISK = [
  "மியூச்சுவல் ஃபண்ட் முதலீடுகள் சந்தை ரிஸ்க்குக்கு உட்பட்டவை. திட்டம் தொடர்பான எல்லா ஆவணங்களையும் கவனமாகப் படியுங்கள்.",
  "म्यूचुअल फंड निवेश बाज़ार जोखिमों के अधीन हैं। योजना से जुड़े सभी दस्तावेज़ ध्यान से पढ़ें।",
] as const;

const SITE_TEXT: PageText = {
  // ---- shared
  "Mutual Fund investments are subject to market risks, read all scheme related documents carefully.": RISK,
  "30 minutes by video, phone or at our office. No charge, no obligation.": [
    "வீடியோ, போன் அல்லது எங்கள் அலுவலகத்தில் 30 நிமிடங்கள். கட்டணம் இல்லை, எந்தக் கட்டாயமும் இல்லை.",
    "वीडियो, फ़ोन या हमारे दफ़्तर में 30 मिनट। कोई शुल्क नहीं, कोई बाध्यता नहीं।",
  ],
  "Select…": ["தேர்ந்தெடுக்கவும்…", "चुनें…"],
  "Privacy Policy": ["தனியுரிமைக் கொள்கை", "प्राइवेसी पॉलिसी"],
  "Never share OTP, PIN or passwords. Finzen never asks for these.": [
    "OTP, PIN, பாஸ்வேர்டை யாருடனும் பகிராதீர்கள். Finzen இவற்றை ஒருபோதும் கேட்காது.",
    "OTP, PIN या पासवर्ड कभी साझा न करें। Finzen ये कभी नहीं माँगता।",
  ],
  "I agree to be contacted by Finzen via call/WhatsApp/email regarding my enquiry and have read the": [
    "என் விசாரணை தொடர்பாக Finzen என்னை அழைப்பு/WhatsApp/மின்னஞ்சல் மூலம் தொடர்புகொள்ள ஒப்புக்கொள்கிறேன்; இதையும் படித்துள்ளேன்:",
    "मैं सहमत हूँ कि Finzen मेरी पूछताछ के बारे में मुझसे कॉल/WhatsApp/ईमेल से संपर्क करे, और मैंने यह पढ़ लिया है:",
  ],
  "Something went wrong. Please try again.": [
    "ஏதோ தவறு நடந்துவிட்டது. மீண்டும் முயற்சிக்கவும்.",
    "कुछ गड़बड़ हो गई। कृपया दोबारा कोशिश करें।",
  ],
  "Sending…": ["அனுப்பப்படுகிறது…", "भेजा जा रहा है…"],
  "Please enter your name": ["உங்கள் பெயரை உள்ளிடவும்", "कृपया अपना नाम लिखें"],
  "Enter a 10-digit Indian mobile number": [
    "10 இலக்க இந்திய மொபைல் எண்ணை உள்ளிடவும்",
    "10 अंकों का भारतीय मोबाइल नंबर लिखें",
  ],
  "Enter a valid email": ["சரியான மின்னஞ்சலை உள்ளிடவும்", "सही ईमेल लिखें"],
  "Please tick the consent box to continue": [
    "தொடர, ஒப்புதல் பெட்டியில் டிக் செய்யவும்",
    "आगे बढ़ने के लिए सहमति बॉक्स पर टिक करें",
  ],
  "Please choose an option.": ["ஒன்றைத் தேர்ந்தெடுக்கவும்.", "कृपया एक विकल्प चुनें।"],
  "Please write at least a sentence": [
    "குறைந்தது ஒரு வாக்கியமாவது எழுதுங்கள்",
    "कृपया कम से कम एक वाक्य लिखें",
  ],
  "Enter the amount in rupees, digits only": [
    "தொகையை ரூபாயில், எண்களில் மட்டும் உள்ளிடவும்",
    "रकम रुपयों में, सिर्फ़ अंकों में लिखें",
  ],
  "We could not save your request. Please try again.": [
    "உங்கள் கோரிக்கையைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    "हम आपका अनुरोध सेव नहीं कर पाए। कृपया दोबारा कोशिश करें।",
  ],
  "That time is not available. Please pick another slot.": [
    "அந்த நேரம் கிடைக்கவில்லை. வேறு நேரத்தைத் தேர்ந்தெடுக்கவும்.",
    "वह समय उपलब्ध नहीं है। कृपया दूसरा स्लॉट चुनें।",
  ],
  "That slot was just taken. Please pick another one.": [
    "அந்த நேரம் இப்போதுதான் பதிவாகிவிட்டது. வேறொன்றைத் தேர்ந்தெடுக்கவும்.",
    "वह स्लॉट अभी-अभी भर गया। कृपया दूसरा चुनें।",
  ],
  "We could not save your booking. Please try again.": [
    "உங்கள் பதிவைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    "हम आपकी बुकिंग सेव नहीं कर पाए। कृपया दोबारा कोशिश करें।",
  ],
  "We could not save your feedback. Please try again.": [
    "உங்கள் கருத்தைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    "हम आपकी राय सेव नहीं कर पाए। कृपया दोबारा कोशिश करें।",
  ],
  Name: ["பெயர்", "नाम"],
  Mobile: ["மொபைல் எண்", "मोबाइल"],
  Email: ["மின்னஞ்சல்", "ईमेल"],
  City: ["ஊர்", "शहर"],
  Other: ["மற்றவை", "अन्य"],
  Yes: ["ஆம்", "हाँ"],
  No: ["இல்லை", "नहीं"],
  "Send enquiry": ["விசாரணையை அனுப்பு", "पूछताछ भेजें"],

  // ---- services
  "How Finzen helps you invest": [
    "முதலீடு செய்ய Finzen உங்களுக்கு எப்படி உதவுகிறது",
    "निवेश में Finzen आपकी कैसे मदद करता है",
  ],
  "We are a distributor: we help you invest in mutual fund schemes and assist with everything around them. We do not provide investment advice.": [
    "நாங்கள் ஒரு விநியோகஸ்தர்: மியூச்சுவல் ஃபண்ட் திட்டங்களில் முதலீடு செய்யவும் அதைச் சார்ந்த எல்லா வேலைகளிலும் உதவுகிறோம். நாங்கள் முதலீட்டு ஆலோசனை வழங்குவதில்லை.",
    "हम एक डिस्ट्रीब्यूटर हैं: म्यूचुअल फंड योजनाओं में निवेश करने और उससे जुड़े हर काम में आपकी मदद करते हैं। हम निवेश सलाह नहीं देते।",
  ],
  "Who is it for": ["யாருக்கானது", "यह किसके लिए है"],
  "How it works": ["எப்படிச் செயல்படுகிறது", "यह कैसे काम करता है"],
  "Other services": ["பிற சேவைகள்", "अन्य सेवाएँ"],
  "These are separate from mutual fund distribution. Each one has its own registration, rules and risks.": [
    "இவை மியூச்சுவல் ஃபண்ட் விநியோகத்திலிருந்து தனிப்பட்டவை. ஒவ்வொன்றுக்கும் தனிப் பதிவு, விதிகள், ரிஸ்க்குகள் உண்டு.",
    "ये म्यूचुअल फंड डिस्ट्रीब्यूशन से अलग हैं। हर एक का अपना पंजीकरण, नियम और जोखिम हैं।",
  ],
  "Mutual Fund distribution": ["மியூச்சுவல் ஃபண்ட் விநியோகம்", "म्यूचुअल फंड डिस्ट्रीब्यूशन"],
  "SIP, Lumpsum, STP and SWP across equity, hybrid, debt, liquid, index/ETF and solution-oriented categories.": [
    "ஈக்விட்டி, ஹைப்ரிட், டெட், லிக்விட், இன்டெக்ஸ்/ETF மற்றும் தீர்வு சார்ந்த வகைகளில் SIP, லம்ப்சம், STP, SWP.",
    "इक्विटी, हाइब्रिड, डेट, लिक्विड, इंडेक्स/ETF और सॉल्यूशन-ओरिएंटेड श्रेणियों में SIP, लंपसम, STP और SWP।",
  ],
  "Individuals and families who want help investing in mutual funds through Regular plans.": [
    "ரெகுலர் பிளான் மூலம் மியூச்சுவல் ஃபண்டில் முதலீடு செய்ய உதவி தேவைப்படும் தனிநபர்களும் குடும்பங்களும்.",
    "वे व्यक्ति और परिवार जो रेगुलर प्लान के ज़रिए म्यूचुअल फंड में निवेश के लिए मदद चाहते हैं।",
  ],
  "We help you complete the paperwork, place transactions with the AMC and stay on top of your folios.": [
    "படிவங்களை நிரப்பவும், AMC-யிடம் பரிவர்த்தனைகளைச் சமர்ப்பிக்கவும், உங்கள் ஃபோலியோக்களைக் கவனித்துக்கொள்ளவும் உதவுகிறோம்.",
    "हम कागज़ी काम पूरा करने, AMC के पास लेन-देन दर्ज कराने और आपके फोलियो पर नज़र रखने में मदद करते हैं।",
  ],
  "Goal-based planning assistance": ["இலக்கு சார்ந்த திட்டமிடல் உதவி", "लक्ष्य-आधारित योजना में सहायता"],
  "Education, retirement, marriage, home and wealth creation goals, explained and mapped to a time horizon.": [
    "படிப்பு, ஓய்வுக்காலம், திருமணம், வீடு, செல்வம் சேர்த்தல் போன்ற இலக்குகளை விளக்கி, ஒவ்வொன்றையும் ஒரு கால அளவுடன் இணைக்கிறோம்.",
    "पढ़ाई, रिटायरमेंट, शादी, घर और संपत्ति बनाने जैसे लक्ष्यों को समझाकर हर एक को समय-सीमा से जोड़ते हैं।",
  ],
  "Anyone who wants to put numbers and dates to their goals.": [
    "தங்கள் இலக்குகளுக்குத் தொகையும் தேதியும் நிர்ணயிக்க விரும்பும் யாரும்.",
    "जो भी अपने लक्ष्यों की रकम और तारीख तय करना चाहता है।",
  ],
  "We walk you through calculators and educational material so you can decide how much to set aside. This is planning assistance and education, not investment advice.": [
    "எவ்வளவு ஒதுக்க வேண்டும் என்பதை நீங்களே முடிவு செய்ய, கால்குலேட்டர்களையும் கல்வித் தகவல்களையும் விளக்குகிறோம். இது திட்டமிடல் உதவியும் கல்வியும் மட்டுமே; முதலீட்டு ஆலோசனை அல்ல.",
    "हम कैलकुलेटर और शिक्षा सामग्री समझाते हैं ताकि आप खुद तय कर सकें कि कितना अलग रखना है। यह योजना में सहायता और शिक्षा है, निवेश सलाह नहीं।",
  ],
  "Portfolio tracking & review meetings": [
    "போர்ட்ஃபோலியோ கண்காணிப்பு & மறுபார்வைக் கூட்டங்கள்",
    "पोर्टफोलियो ट्रैकिंग और समीक्षा बैठकें",
  ],
  "Consolidated Account Statement (CAS) review and periodic review meetings.": [
    "ஒருங்கிணைந்த கணக்கு அறிக்கை (CAS) பார்வையும் அவ்வப்போது மறுபார்வைக் கூட்டங்களும்.",
    "कंसोलिडेटेड अकाउंट स्टेटमेंट (CAS) की समीक्षा और समय-समय पर समीक्षा बैठकें।",
  ],
  "Existing investors with folios across several AMCs.": [
    "பல AMC-களில் ஃபோலியோ வைத்திருக்கும் தற்போதைய முதலீட்டாளர்கள்.",
    "वे मौजूदा निवेशक जिनके फोलियो कई AMC में हैं।",
  ],
  "We help you read your statements and meet periodically to check progress against your goals.": [
    "உங்கள் அறிக்கைகளைப் புரிந்துகொள்ள உதவுகிறோம்; இலக்குகளை நோக்கிய முன்னேற்றத்தைப் பார்க்க அவ்வப்போது சந்திக்கிறோம்.",
    "हम आपके स्टेटमेंट समझने में मदद करते हैं और लक्ष्यों की ओर प्रगति देखने के लिए समय-समय पर मिलते हैं।",
  ],
  "KYC & paperless onboarding assistance": [
    "KYC & பேப்பர் இல்லாத சேர்க்கை உதவி",
    "KYC और पेपरलेस ऑनबोर्डिंग में सहायता",
  ],
  "KYC, nominee, bank mandate (e-NACH / UPI AutoPay) and paperless onboarding.": [
    "KYC, நாமினி, வங்கி மேண்டேட் (e-NACH / UPI AutoPay), பேப்பர் இல்லாத சேர்க்கை.",
    "KYC, नॉमिनी, बैंक मैंडेट (e-NACH / UPI AutoPay) और पेपरलेस ऑनबोर्डिंग।",
  ],
  "First-time investors and anyone updating their records.": [
    "முதல்முறை முதலீட்டாளர்களும், தங்கள் பதிவுகளைப் புதுப்பிப்பவர்களும்.",
    "पहली बार निवेश करने वाले और अपने रिकॉर्ड अपडेट कराने वाले लोग।",
  ],
  "We guide you through each step. Payments always go directly to the AMC.": [
    "ஒவ்வொரு படியிலும் வழிகாட்டுகிறோம். பணம் எப்போதும் நேரடியாக AMC-க்கே செல்லும்.",
    "हम हर कदम पर आपका मार्गदर्शन करते हैं। भुगतान हमेशा सीधे AMC को जाता है।",
  ],
  "Tax-saving ELSS investment assistance": ["வரி சேமிப்பு ELSS முதலீட்டு உதவி", "टैक्स बचत ELSS निवेश में सहायता"],
  "Help investing in ELSS schemes eligible under Section 80C (old regime).": [
    "பிரிவு 80C-இன் கீழ் (பழைய வரி முறை) தகுதியுள்ள ELSS திட்டங்களில் முதலீடு செய்ய உதவி.",
    "धारा 80C (पुरानी कर व्यवस्था) के तहत पात्र ELSS योजनाओं में निवेश में मदद।",
  ],
  "Taxpayers under the old regime who are comfortable with a three-year lock-in and market risk.": [
    "பழைய வரி முறையில் உள்ள, மூன்று ஆண்டு லாக்-இன் மற்றும் சந்தை ரிஸ்க்கை ஏற்கத் தயாராக உள்ள வரி செலுத்துவோர்.",
    "पुरानी कर व्यवस्था के वे करदाता जो तीन साल के लॉक-इन और बाज़ार जोखिम के साथ सहज हैं।",
  ],
  "We explain how ELSS works and help you place the investment you choose.": [
    "ELSS எப்படிச் செயல்படுகிறது என்பதை விளக்கி, நீங்கள் தேர்ந்தெடுக்கும் முதலீட்டைச் செய்ய உதவுகிறோம்.",
    "हम समझाते हैं कि ELSS कैसे काम करता है और आपके चुने हुए निवेश को करने में मदद करते हैं।",
  ],
  "STP / SWP planning for retirees": ["ஓய்வுபெற்றோருக்கான STP / SWP திட்டமிடல்", "रिटायर लोगों के लिए STP / SWP योजना"],
  "Systematic Transfer and Withdrawal set-up for regular cash flows.": [
    "தொடர்ச்சியான பண வரவுக்காக சிஸ்டமேட்டிக் டிரான்ஸ்ஃபர் மற்றும் வித்டிராயல் அமைப்பு.",
    "नियमित नकदी प्रवाह के लिए सिस्टमैटिक ट्रांसफ़र और विदड्रॉल की व्यवस्था।",
  ],
  "Retirees and those close to retirement.": [
    "ஓய்வுபெற்றவர்களும் ஓய்வை நெருங்குபவர்களும்.",
    "रिटायर हो चुके और रिटायरमेंट के क़रीब पहुँचे लोग।",
  ],
  "We illustrate options with our calculators and help you set up the instructions with the AMC.": [
    "எங்கள் கால்குலேட்டர்கள் மூலம் வழிகளை விளக்கி, AMC-யிடம் வழிமுறைகளை அமைக்க உதவுகிறோம்.",
    "हम अपने कैलकुलेटर से विकल्प समझाते हैं और AMC के पास निर्देश दर्ज कराने में मदद करते हैं।",
  ],
  "NRI investment assistance": ["NRI முதலீட்டு உதவி", "NRI निवेश में सहायता"],
  "FEMA / FATCA / KYC guidance, subject to AMC acceptance.": [
    "FEMA / FATCA / KYC வழிகாட்டல்; AMC ஏற்றுக்கொள்வதைப் பொறுத்தது.",
    "FEMA / FATCA / KYC पर मार्गदर्शन, AMC की स्वीकृति के अधीन।",
  ],
  "Non-resident Indians in the USA, Canada, Spain, the Netherlands, Germany, the UAE, Oman, Australia, Kuwait and other countries investing in Indian mutual funds.": [
    "அமெரிக்கா, கனடா, ஸ்பெயின், நெதர்லாந்து, ஜெர்மனி, UAE, ஓமன், ஆஸ்திரேலியா, குவைத் மற்றும் பிற நாடுகளில் இருந்து இந்திய மியூச்சுவல் ஃபண்டுகளில் முதலீடு செய்யும் வெளிநாடு வாழ் இந்தியர்கள்.",
    "अमेरिका, कनाडा, स्पेन, नीदरलैंड, जर्मनी, UAE, ओमान, ऑस्ट्रेलिया, कुवैत और अन्य देशों से भारतीय म्यूचुअल फंड में निवेश करने वाले प्रवासी भारतीय।",
  ],
  "We help with documentation and NRE/NRO mandates. Acceptance depends on each AMC and your country of residence.": [
    "ஆவணங்கள் மற்றும் NRE/NRO மேண்டேட்களில் உதவுகிறோம். ஏற்றுக்கொள்வது ஒவ்வொரு AMC மற்றும் நீங்கள் வசிக்கும் நாட்டைப் பொறுத்தது.",
    "हम दस्तावेज़ों और NRE/NRO मैंडेट में मदद करते हैं। स्वीकृति हर AMC और आपके निवास देश पर निर्भर करती है।",
  ],
  "Corporate / HNI / Trust / HUF assistance": ["நிறுவனம் / HNI / அறக்கட்டளை / HUF உதவி", "कॉरपोरेट / HNI / ट्रस्ट / HUF सहायता"],
  "Onboarding and transaction support for non-individual investors.": [
    "தனிநபர் அல்லாத முதலீட்டாளர்களுக்குச் சேர்க்கை மற்றும் பரிவர்த்தனை உதவி.",
    "गैर-व्यक्तिगत निवेशकों के लिए ऑनबोर्डिंग और लेन-देन में सहायता।",
  ],
  "Companies, trusts, HUFs and high-net-worth families.": [
    "நிறுவனங்கள், அறக்கட்டளைகள், HUF-கள் மற்றும் அதிக சொத்து மதிப்புள்ள குடும்பங்கள்.",
    "कंपनियाँ, ट्रस्ट, HUF और अधिक संपत्ति वाले परिवार।",
  ],
  "We assist with board resolutions, authorised signatory lists and treasury transactions.": [
    "போர்டு தீர்மானங்கள், அங்கீகரிக்கப்பட்ட கையொப்பதாரர் பட்டியல், கருவூலப் பரிவர்த்தனைகளில் உதவுகிறோம்.",
    "हम बोर्ड प्रस्ताव, अधिकृत हस्ताक्षरकर्ताओं की सूची और ट्रेज़री लेन-देन में सहायता करते हैं।",
  ],
  "Minor / child investment assistance": ["மைனர் / குழந்தைக்கான முதலீட்டு உதவி", "नाबालिग / बच्चे के निवेश में सहायता"],
  "Folios in a child's name with a parent or guardian.": [
    "பெற்றோர் அல்லது பாதுகாவலருடன் குழந்தையின் பெயரில் ஃபோலியோ.",
    "माता-पिता या अभिभावक के साथ बच्चे के नाम पर फोलियो।",
  ],
  "Parents and guardians investing for children.": [
    "குழந்தைகளுக்காக முதலீடு செய்யும் பெற்றோரும் பாதுகாவலர்களும்.",
    "बच्चों के लिए निवेश करने वाले माता-पिता और अभिभावक।",
  ],
  "We help with guardian KYC, proof of relationship and the change of status at 18.": [
    "பாதுகாவலரின் KYC, உறவுச் சான்று, 18 வயதில் நிலை மாற்றம் ஆகியவற்றில் உதவுகிறோம்.",
    "हम अभिभावक के KYC, रिश्ते के प्रमाण और 18 वर्ष पर स्थिति बदलने में मदद करते हैं।",
  ],
  "Investor education workshops & webinars": [
    "முதலீட்டாளர் கல்விப் பட்டறைகள் & வெபினார்கள்",
    "निवेशक शिक्षा कार्यशालाएँ और वेबिनार",
  ],
  "Sessions for offices, associations and communities.": [
    "அலுவலகங்கள், சங்கங்கள், சமூகக் குழுக்களுக்கான வகுப்புகள்.",
    "दफ़्तरों, संघों और समुदायों के लिए सत्र।",
  ],
  "Employers, resident associations and groups.": [
    "நிறுவனங்கள், குடியிருப்போர் சங்கங்கள், குழுக்கள்.",
    "नियोक्ता, रेज़िडेंट एसोसिएशन और समूह।",
  ],
  "We run plain-language sessions on SIPs, goals and investor safety.": [
    "SIP, இலக்குகள், முதலீட்டாளர் பாதுகாப்பு பற்றி எளிய மொழியில் வகுப்புகள் நடத்துகிறோம்.",
    "हम SIP, लक्ष्यों और निवेशक सुरक्षा पर सरल भाषा में सत्र चलाते हैं।",
  ],
  "Folio service support": ["ஃபோலியோ சேவை உதவி", "फोलियो सेवा सहायता"],
  "Folio consolidation, mobile/email updation, transmission and nomination support.": [
    "ஃபோலியோ ஒருங்கிணைப்பு, மொபைல்/மின்னஞ்சல் புதுப்பிப்பு, டிரான்ஸ்மிஷன், நாமினேஷன் உதவி.",
    "फोलियो एकीकरण, मोबाइल/ईमेल अपडेट, ट्रांसमिशन और नॉमिनेशन में सहायता।",
  ],
  "Existing investors who need records updated.": [
    "பதிவுகளைப் புதுப்பிக்க வேண்டிய தற்போதைய முதலீட்டாளர்கள்.",
    "वे मौजूदा निवेशक जिन्हें रिकॉर्ड अपडेट कराने हैं।",
  ],
  "We prepare the forms and follow up with the AMC or RTA for you.": [
    "படிவங்களைத் தயார் செய்து, உங்களுக்காக AMC அல்லது RTA-விடம் தொடர்ந்து கேட்கிறோம்.",
    "हम फ़ॉर्म तैयार करते हैं और आपकी ओर से AMC या RTA से फ़ॉलो-अप करते हैं।",
  ],

  // ---- optional services
  "Specialised Investment Funds (SIF)": ["ஸ்பெஷலைஸ்டு இன்வெஸ்ட்மென்ட் ஃபண்டுகள் (SIF)", "स्पेशलाइज़्ड इन्वेस्टमेंट फंड (SIF)"],
  "Investment strategies offered by mutual fund houses for investors who can put in ₹10 lakh or more.": [
    "₹10 லட்சம் அல்லது அதற்கு மேல் முதலீடு செய்யக்கூடியவர்களுக்கு மியூச்சுவல் ஃபண்ட் நிறுவனங்கள் வழங்கும் முதலீட்டு உத்திகள்.",
    "₹10 लाख या उससे अधिक लगा सकने वाले निवेशकों के लिए म्यूचुअल फंड घरानों की निवेश रणनीतियाँ।",
  ],
  "Experienced investors who understand the higher risk and the minimum investment of ₹10 lakh.": [
    "அதிக ரிஸ்க்கையும் குறைந்தபட்ச முதலீடான ₹10 லட்சத்தையும் புரிந்துகொண்ட அனுபவமுள்ள முதலீட்டாளர்கள்.",
    "वे अनुभवी निवेशक जो अधिक जोखिम और ₹10 लाख के न्यूनतम निवेश को समझते हैं।",
  ],
  "We share the strategy documents and help you with the paperwork. You pay the AMC directly.": [
    "உத்தி ஆவணங்களைப் பகிர்ந்து, படிவ வேலைகளில் உதவுகிறோம். பணத்தை நீங்களே நேரடியாக AMC-க்குச் செலுத்துகிறீர்கள்.",
    "हम रणनीति के दस्तावेज़ साझा करते हैं और कागज़ी काम में मदद करते हैं। भुगतान आप सीधे AMC को करते हैं।",
  ],
  "ARN (SIF Distributor)": ["ARN (SIF விநியோகஸ்தர்)", "ARN (SIF डिस्ट्रीब्यूटर)"],
  "Investments in Specialised Investment Funds involve relatively higher risk including potential loss of capital, liquidity risk and market volatility. Please read all investment strategy related documents carefully before making the investment decision.": [
    "ஸ்பெஷலைஸ்டு இன்வெஸ்ட்மென்ட் ஃபண்டுகளில் முதலீடு செய்வதில் ஒப்பீட்டளவில் அதிக ரிஸ்க் உண்டு; முதலீட்டுத் தொகையை இழக்கும் வாய்ப்பு, பணமாக்கும் சிரமம், சந்தை ஏற்ற இறக்கம் ஆகியவை இதில் அடங்கும். முதலீட்டு முடிவெடுக்கும் முன், முதலீட்டு உத்தி தொடர்பான எல்லா ஆவணங்களையும் கவனமாகப் படியுங்கள்.",
    "स्पेशलाइज़्ड इन्वेस्टमेंट फंड में निवेश में अपेक्षाकृत अधिक जोखिम होता है, जिसमें पूँजी की संभावित हानि, लिक्विडिटी जोखिम और बाज़ार की अस्थिरता शामिल है। निवेश का निर्णय लेने से पहले निवेश रणनीति से जुड़े सभी दस्तावेज़ ध्यान से पढ़ें।",
  ],
  "Portfolio Management Services and AIFs": ["போர்ட்ஃபோலியோ மேனேஜ்மென்ட் சேவைகள் மற்றும் AIF-கள்", "पोर्टफोलियो मैनेजमेंट सर्विसेज़ और AIF"],
  "Introductions to SEBI-registered portfolio managers and Alternative Investment Funds.": [
    "SEBI பதிவு பெற்ற போர்ட்ஃபோலியோ மேலாளர்களையும் ஆல்டர்நேட்டிவ் இன்வெஸ்ட்மென்ட் ஃபண்டுகளையும் அறிமுகப்படுத்துகிறோம்.",
    "SEBI-पंजीकृत पोर्टफोलियो मैनेजरों और अल्टरनेटिव इन्वेस्टमेंट फंड से परिचय।",
  ],
  "Investors who meet the regulatory minimum: ₹50 lakh for PMS and ₹1 crore for most AIFs.": [
    "விதிமுறைப்படியான குறைந்தபட்சத் தொகையை நிறைவு செய்யும் முதலீட்டாளர்கள்: PMS-க்கு ₹50 லட்சம், பெரும்பாலான AIF-களுக்கு ₹1 கோடி.",
    "वे निवेशक जो नियामकीय न्यूनतम पूरा करते हैं: PMS के लिए ₹50 लाख और अधिकतर AIF के लिए ₹1 करोड़।",
  ],
  "We introduce you to the provider and help with the onboarding papers. You sign the agreement with the provider and pay the provider directly.": [
    "சேவை வழங்குநரை அறிமுகப்படுத்தி, சேர்க்கை ஆவணங்களில் உதவுகிறோம். ஒப்பந்தத்தில் நீங்கள் வழங்குநருடன் கையெழுத்திட்டு, பணத்தை நேரடியாக அவர்களுக்கே செலுத்துகிறீர்கள்.",
    "हम आपको प्रदाता से मिलवाते हैं और ऑनबोर्डिंग के कागज़ों में मदद करते हैं। अनुबंध आप प्रदाता के साथ करते हैं और भुगतान सीधे प्रदाता को करते हैं।",
  ],
  "APMI registration (APRN)": ["APMI பதிவு (APRN)", "APMI पंजीकरण (APRN)"],
  "Portfolio Management Services and Alternative Investment Funds are not mutual funds and are outside Finzen's AMFI registration as a Mutual Fund Distributor. They carry market risk and can lose value; fees, lock-ins and exit terms are set by the provider. Read the disclosure document or placement memorandum before you decide.": [
    "போர்ட்ஃபோலியோ மேனேஜ்மென்ட் சேவைகளும் ஆல்டர்நேட்டிவ் இன்வெஸ்ட்மென்ட் ஃபண்டுகளும் மியூச்சுவல் ஃபண்டுகள் அல்ல; மியூச்சுவல் ஃபண்ட் விநியோகஸ்தராக Finzen பெற்றுள்ள AMFI பதிவுக்கு வெளியே உள்ளவை. இவற்றில் சந்தை ரிஸ்க் உண்டு; மதிப்பு குறையலாம். கட்டணம், லாக்-இன், வெளியேறும் விதிகளை வழங்குநரே நிர்ணயிக்கிறார். முடிவெடுக்கும் முன் டிஸ்க்ளோஷர் ஆவணம் அல்லது பிளேஸ்மென்ட் மெமோராண்டத்தைப் படியுங்கள்.",
    "पोर्टफोलियो मैनेजमेंट सर्विसेज़ और अल्टरनेटिव इन्वेस्टमेंट फंड म्यूचुअल फंड नहीं हैं और म्यूचुअल फंड डिस्ट्रीब्यूटर के रूप में Finzen के AMFI पंजीकरण के दायरे से बाहर हैं। इनमें बाज़ार जोखिम है और मूल्य घट सकता है; शुल्क, लॉक-इन और निकासी की शर्तें प्रदाता तय करता है। फ़ैसला लेने से पहले डिस्क्लोज़र दस्तावेज़ या प्लेसमेंट मेमोरेंडम पढ़ें।",
  ],
  "Life and health insurance": ["ஆயுள் மற்றும் உடல்நலக் காப்பீடு", "जीवन और स्वास्थ्य बीमा"],
  "Term life and health cover from licensed insurers.": [
    "உரிமம் பெற்ற காப்பீட்டு நிறுவனங்களின் டெர்ம் ஆயுள் மற்றும் உடல்நலக் காப்பீடு.",
    "लाइसेंस प्राप्त बीमा कंपनियों का टर्म लाइफ़ और स्वास्थ्य कवर।",
  ],
  "Families who want cover for income, health costs or loans.": [
    "வருமானம், மருத்துவச் செலவு அல்லது கடன்களுக்குக் காப்பீடு தேவைப்படும் குடும்பங்கள்.",
    "वे परिवार जो आमदनी, इलाज के खर्च या कर्ज़ के लिए कवर चाहते हैं।",
  ],
  "We explain the features of each policy and help you complete the proposal form. Premiums are paid to the insurer directly.": [
    "ஒவ்வொரு பாலிசியின் அம்சங்களை விளக்கி, முன்மொழிவுப் படிவத்தை நிரப்ப உதவுகிறோம். பிரீமியம் நேரடியாகக் காப்பீட்டு நிறுவனத்துக்கே செலுத்தப்படும்.",
    "हम हर पॉलिसी की विशेषताएँ समझाते हैं और प्रस्ताव फ़ॉर्म भरने में मदद करते हैं। प्रीमियम सीधे बीमा कंपनी को दिया जाता है।",
  ],
  "IRDAI registration": ["IRDAI பதிவு", "IRDAI पंजीकरण"],
  "Insurance is the subject matter of solicitation. Insurance is not a mutual fund and is outside Finzen's AMFI registration as a Mutual Fund Distributor. Read the policy wording, exclusions and waiting periods carefully before concluding a sale. Premiums are paid only to the insurer.": [
    "காப்பீடு என்பது கோரிக்கையின் (solicitation) பொருளாகும். காப்பீடு மியூச்சுவல் ஃபண்ட் அல்ல; மியூச்சுவல் ஃபண்ட் விநியோகஸ்தராக Finzen பெற்றுள்ள AMFI பதிவுக்கு வெளியே உள்ளது. வாங்கும் முன் பாலிசி விதிகள், விலக்குகள், காத்திருப்புக் காலங்களைக் கவனமாகப் படியுங்கள். பிரீமியம் காப்பீட்டு நிறுவனத்துக்கு மட்டுமே செலுத்தப்படும்.",
    "बीमा आग्रह की विषय-वस्तु है। बीमा म्यूचुअल फंड नहीं है और म्यूचुअल फंड डिस्ट्रीब्यूटर के रूप में Finzen के AMFI पंजीकरण के दायरे से बाहर है। ख़रीद पूरी करने से पहले पॉलिसी की शर्तें, अपवाद और प्रतीक्षा अवधि ध्यान से पढ़ें। प्रीमियम केवल बीमा कंपनी को दिया जाता है।",
  ],
  "Bonds and debentures": ["பாண்டுகளும் டிபெஞ்சர்களும்", "बॉन्ड और डिबेंचर"],
  "Government securities, corporate bonds and debentures through a SEBI-registered platform.": [
    "SEBI பதிவு பெற்ற தளம் மூலம் அரசுப் பத்திரங்கள், கார்ப்பரேட் பாண்டுகள், டிபெஞ்சர்கள்.",
    "SEBI-पंजीकृत प्लेटफ़ॉर्म के ज़रिए सरकारी प्रतिभूतियाँ, कॉरपोरेट बॉन्ड और डिबेंचर।",
  ],
  "Investors who want fixed-income instruments and can hold them until maturity.": [
    "நிலையான வருமானப் பத்திரங்களை விரும்பி, முதிர்வு வரை வைத்திருக்கக்கூடிய முதலீட்டாளர்கள்.",
    "वे निवेशक जो फ़िक्स्ड-इनकम साधन चाहते हैं और उन्हें मैच्योरिटी तक रख सकते हैं।",
  ],
  "We introduce you to the registered platform or broker. You buy through your own demat account and pay through the platform.": [
    "பதிவு பெற்ற தளம் அல்லது புரோக்கரை அறிமுகப்படுத்துகிறோம். உங்கள் சொந்த டீமேட் கணக்கு மூலம் வாங்கி, தளத்தின் வழியாகவே பணம் செலுத்துகிறீர்கள்.",
    "हम आपको पंजीकृत प्लेटफ़ॉर्म या ब्रोकर से मिलवाते हैं। आप अपने डीमैट खाते से ख़रीदते हैं और प्लेटफ़ॉर्म के ज़रिए भुगतान करते हैं।",
  ],
  "Registration of the platform or broker": ["தளம் அல்லது புரோக்கரின் பதிவு", "प्लेटफ़ॉर्म या ब्रोकर का पंजीकरण"],
  "Bonds are not mutual funds and are outside Finzen's AMFI registration as a Mutual Fund Distributor. They carry credit, interest-rate and liquidity risk; the issuer may delay or miss payments and prices can fall before maturity. Read the offer document and credit rating before you decide.": [
    "பாண்டுகள் மியூச்சுவல் ஃபண்டுகள் அல்ல; மியூச்சுவல் ஃபண்ட் விநியோகஸ்தராக Finzen பெற்றுள்ள AMFI பதிவுக்கு வெளியே உள்ளவை. இவற்றில் கடன் ரிஸ்க், வட்டி விகித ரிஸ்க், பணமாக்கும் ரிஸ்க் உண்டு; வெளியிடுபவர் பணம் செலுத்தத் தாமதிக்கலாம் அல்லது தவறலாம்; முதிர்வுக்கு முன் விலை குறையலாம். முடிவெடுக்கும் முன் ஆஃபர் ஆவணத்தையும் கிரெடிட் ரேட்டிங்கையும் படியுங்கள்.",
    "बॉन्ड म्यूचुअल फंड नहीं हैं और म्यूचुअल फंड डिस्ट्रीब्यूटर के रूप में Finzen के AMFI पंजीकरण के दायरे से बाहर हैं। इनमें क्रेडिट, ब्याज-दर और लिक्विडिटी जोखिम है; जारीकर्ता भुगतान में देरी या चूक कर सकता है और मैच्योरिटी से पहले कीमत गिर सकती है। फ़ैसला लेने से पहले ऑफ़र दस्तावेज़ और क्रेडिट रेटिंग पढ़ें।",
  ],

  // ---- learn
  "Investor education": ["முதலீட்டாளர் கல்வி", "निवेशक शिक्षा"],
  "Learn before you invest": ["முதலீடு செய்யும் முன் தெரிந்துகொள்ளுங்கள்", "निवेश से पहले जानिए"],
  "Short articles, a glossary and common myths, written in plain words.": [
    "எளிய வார்த்தைகளில் சிறு கட்டுரைகள், சொற்களஞ்சியம், பொதுவான தவறான நம்பிக்கைகள்.",
    "सरल शब्दों में छोटे लेख, शब्दावली और आम ग़लतफ़हमियाँ।",
  ],
  Articles: ["கட்டுரைகள்", "लेख"],
  "Educational content, not investment advice.": [
    "இது கல்வித் தகவல்; முதலீட்டு ஆலோசனை அல்ல.",
    "यह शिक्षा सामग्री है, निवेश सलाह नहीं।",
  ],
  "Checklists to download": ["பதிவிறக்கக்கூடிய சரிபார்ப்புப் பட்டியல்கள்", "डाउनलोड करने योग्य चेकलिस्ट"],
  "Short guides to keep handy. Download one, or print them all and tick them off on paper.": [
    "கையில் வைத்துக்கொள்ளச் சிறு வழிகாட்டிகள். ஒன்றைப் பதிவிறக்குங்கள், அல்லது எல்லாவற்றையும் அச்சிட்டு காகிதத்தில் டிக் செய்யுங்கள்.",
    "पास रखने लायक छोटी गाइड। कोई एक डाउनलोड करें, या सब प्रिंट करके काग़ज़ पर टिक लगाएँ।",
  ],
  "Download PDF": ["PDF பதிவிறக்கு", "PDF डाउनलोड करें"],
  "Print checklists": ["பட்டியல்களை அச்சிடு", "चेकलिस्ट प्रिंट करें"],
  "We could not prepare the file. Please try again.": [
    "கோப்பைத் தயாரிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    "फ़ाइल तैयार नहीं हो पाई। कृपया दोबारा कोशिश करें।",
  ],
  "Myths and facts": ["தவறான நம்பிக்கைகளும் உண்மைகளும்", "ग़लतफ़हमियाँ और सच"],
  "Glossary (A–Z)": ["சொற்களஞ்சியம் (A–Z)", "शब्दावली (A–Z)"],
  "KYC documents checklist": ["KYC ஆவணங்கள் பட்டியல்", "KYC दस्तावेज़ चेकलिस्ट"],
  "Share documents only through a verified KYC channel. This website never collects PAN, Aadhaar, bank details or OTPs.": [
    "சரிபார்க்கப்பட்ட KYC வழி மூலம் மட்டுமே ஆவணங்களைப் பகிருங்கள். இந்த இணையதளம் PAN, ஆதார், வங்கி விவரங்கள், OTP எதையும் ஒருபோதும் சேகரிக்காது.",
    "दस्तावेज़ केवल सत्यापित KYC माध्यम से ही साझा करें। यह वेबसाइट PAN, आधार, बैंक विवरण या OTP कभी नहीं लेती।",
  ],
  "PAN card (name should match your bank and KYC records)": [
    "PAN அட்டை (பெயர் உங்கள் வங்கி மற்றும் KYC பதிவுகளுடன் பொருந்த வேண்டும்)",
    "PAN कार्ड (नाम आपके बैंक और KYC रिकॉर्ड से मिलना चाहिए)",
  ],
  "Officially valid document for identity and address proof, as per current KYC norms": [
    "தற்போதைய KYC விதிகளின்படி, அடையாளம் மற்றும் முகவரிச் சான்றுக்கு அதிகாரப்பூர்வமாகச் செல்லுபடியாகும் ஆவணம்",
    "मौजूदा KYC नियमों के अनुसार पहचान और पते के प्रमाण के लिए आधिकारिक रूप से मान्य दस्तावेज़",
  ],
  "A recent passport-size photograph, if asked": [
    "கேட்டால், சமீபத்திய பாஸ்போர்ட் அளவு புகைப்படம்",
    "माँगे जाने पर हाल की पासपोर्ट आकार की फ़ोटो",
  ],
  "Cancelled cheque or bank statement showing your name and account details": [
    "உங்கள் பெயரும் கணக்கு விவரங்களும் உள்ள ரத்து செய்யப்பட்ட காசோலை அல்லது வங்கி அறிக்கை",
    "आपके नाम और खाते के विवरण वाला रद्द किया हुआ चेक या बैंक स्टेटमेंट",
  ],
  "Your own mobile number and email ID (not a relative's or an intermediary's)": [
    "உங்கள் சொந்த மொபைல் எண்ணும் மின்னஞ்சலும் (உறவினர் அல்லது இடைத்தரகருடையது அல்ல)",
    "आपका अपना मोबाइल नंबर और ईमेल आईडी (किसी रिश्तेदार या मध्यस्थ का नहीं)",
  ],
  "Your signature, for forms that need one": [
    "கையொப்பம் தேவைப்படும் படிவங்களுக்கு உங்கள் கையொப்பம்",
    "जिन फ़ॉर्म में ज़रूरी हो, उनके लिए आपके हस्ताक्षर",
  ],
  "Nomination guide": ["நாமினேஷன் வழிகாட்டி", "नॉमिनेशन गाइड"],
  "Check the AMC's current rules for the number of nominees and the form to use.": [
    "நாமினிகளின் எண்ணிக்கை மற்றும் பயன்படுத்த வேண்டிய படிவம் பற்றி AMC-யின் தற்போதைய விதிகளைச் சரிபாருங்கள்.",
    "नॉमिनी की संख्या और इस्तेमाल होने वाले फ़ॉर्म के लिए AMC के मौजूदा नियम देख लें।",
  ],
  "Decide whether to nominate, or sign an opt-out declaration": [
    "நாமினி நியமிப்பதா, அல்லது விலகல் (opt-out) உறுதிமொழியில் கையெழுத்திடுவதா என முடிவு செய்யுங்கள்",
    "तय करें कि नॉमिनी बनाना है या ऑप्ट-आउट घोषणा पर हस्ताक्षर करने हैं",
  ],
  "Name each nominee exactly as on their identity document": [
    "ஒவ்வொரு நாமினியின் பெயரையும் அவர்களின் அடையாள ஆவணத்தில் உள்ளபடியே எழுதுங்கள்",
    "हर नॉमिनी का नाम ठीक वैसा ही लिखें जैसा उनके पहचान दस्तावेज़ में है",
  ],
  "Note the relationship, date of birth and address of each nominee": [
    "ஒவ்வொரு நாமினியின் உறவுமுறை, பிறந்த தேதி, முகவரியைக் குறித்துக்கொள்ளுங்கள்",
    "हर नॉमिनी का रिश्ता, जन्म तिथि और पता लिख लें",
  ],
  "If you name more than one nominee, set each one's share so it totals 100%": [
    "ஒன்றுக்கு மேற்பட்ட நாமினி இருந்தால், மொத்தம் 100% வருமாறு ஒவ்வொருவரின் பங்கையும் நிர்ணயியுங்கள்",
    "एक से ज़्यादा नॉमिनी हों तो हर एक का हिस्सा ऐसे तय करें कि कुल 100% हो",
  ],
  "For a minor nominee, add the guardian's details": [
    "மைனர் நாமினி என்றால், பாதுகாவலரின் விவரங்களைச் சேருங்கள்",
    "नाबालिग नॉमिनी के लिए अभिभावक का विवरण जोड़ें",
  ],
  "Tell your family where your investment records are kept": [
    "உங்கள் முதலீட்டுப் பதிவுகள் எங்கே உள்ளன என்பதைக் குடும்பத்தினரிடம் சொல்லுங்கள்",
    "परिवार को बताएँ कि आपके निवेश के रिकॉर्ड कहाँ रखे हैं",
  ],
  "Review nominations after marriage, a birth or any big life change": [
    "திருமணம், குழந்தை பிறப்பு அல்லது வாழ்க்கையில் பெரிய மாற்றத்துக்குப் பிறகு நாமினேஷனை மறுபார்வை செய்யுங்கள்",
    "शादी, बच्चे के जन्म या जीवन के किसी बड़े बदलाव के बाद नॉमिनेशन दोबारा देखें",
  ],
  "SIP starter guide": ["SIP தொடக்க வழிகாட்டி", "SIP शुरुआती गाइड"],
  "Illustrations are hypothetical and not indicative of actual returns. Mutual fund investments are subject to market risks.": [
    "எடுத்துக்காட்டுகள் கற்பனையானவை; உண்மையான வருமானத்தைக் குறிப்பவை அல்ல. மியூச்சுவல் ஃபண்ட் முதலீடுகள் சந்தை ரிஸ்க்குக்கு உட்பட்டவை.",
    "उदाहरण काल्पनिक हैं और वास्तविक रिटर्न का संकेत नहीं हैं। म्यूचुअल फंड निवेश बाज़ार जोखिमों के अधीन हैं।",
  ],
  "Keep an emergency fund aside first": ["முதலில் அவசரகால நிதியை ஒதுக்கி வையுங்கள்", "सबसे पहले इमरजेंसी फंड अलग रखें"],
  "Write down the goal, the amount needed and the date": [
    "இலக்கு, தேவையான தொகை, தேதி ஆகியவற்றை எழுதி வையுங்கள்",
    "लक्ष्य, ज़रूरी रकम और तारीख लिख लें",
  ],
  "Choose a monthly amount you can continue comfortably": [
    "சிரமமின்றித் தொடரக்கூடிய மாதத் தொகையைத் தேர்ந்தெடுங்கள்",
    "ऐसी मासिक रकम चुनें जिसे आप आराम से जारी रख सकें",
  ],
  "Complete your one-time KYC": ["ஒருமுறை செய்ய வேண்டிய KYC-ஐ முடியுங்கள்", "अपना एक बार का KYC पूरा करें"],
  "Read the scheme documents (SID/KIM) before choosing": [
    "தேர்ந்தெடுக்கும் முன் திட்ட ஆவணங்களை (SID/KIM) படியுங்கள்",
    "चुनने से पहले योजना के दस्तावेज़ (SID/KIM) पढ़ें",
  ],
  "Choose between Regular and Direct plans knowingly": [
    "ரெகுலர், டைரக்ட் பிளான்களுக்கு இடையே தெரிந்து தேர்ந்தெடுங்கள்",
    "रेगुलर और डायरेक्ट प्लान में सोच-समझकर चुनाव करें",
  ],
  "Register an e-NACH or UPI AutoPay mandate": [
    "e-NACH அல்லது UPI AutoPay மேண்டேட்டைப் பதிவு செய்யுங்கள்",
    "e-NACH या UPI AutoPay मैंडेट रजिस्टर करें",
  ],
  "Pay only to the AMC, never to an individual": [
    "AMC-க்கு மட்டுமே பணம் செலுத்துங்கள்; தனிநபருக்கு ஒருபோதும் வேண்டாம்",
    "भुगतान केवल AMC को करें, किसी व्यक्ति को कभी नहीं",
  ],
  "Review once a year, and when your goals change": [
    "ஆண்டுக்கு ஒருமுறையும், இலக்குகள் மாறும்போதும் மறுபார்வை செய்யுங்கள்",
    "साल में एक बार और लक्ष्य बदलने पर समीक्षा करें",
  ],
  "Myth: You need a lot of money to start.": [
    "தவறான நம்பிக்கை: தொடங்க நிறையப் பணம் வேண்டும்.",
    "ग़लतफ़हमी: शुरू करने के लिए बहुत पैसा चाहिए।",
  ],
  "Many schemes accept SIPs of a few hundred rupees a month.": [
    "பல திட்டங்கள் மாதம் சில நூறு ரூபாய் SIP-ஐயும் ஏற்கின்றன.",
    "कई योजनाएँ महीने के कुछ सौ रुपये की SIP भी स्वीकार करती हैं।",
  ],
  "Myth: Mutual funds are only about shares.": [
    "தவறான நம்பிக்கை: மியூச்சுவல் ஃபண்ட் என்றால் பங்குகள் மட்டும்தான்.",
    "ग़लतफ़हमी: म्यूचुअल फंड सिर्फ़ शेयरों के बारे में हैं।",
  ],
  "There are debt, liquid, hybrid and other categories, each with a different risk level.": [
    "டெட், லிக்விட், ஹைப்ரிட் எனப் பல வகைகள் உண்டு; ஒவ்வொன்றின் ரிஸ்க் அளவும் வேறு.",
    "डेट, लिक्विड, हाइब्रिड और अन्य श्रेणियाँ भी हैं, हर एक का जोखिम स्तर अलग है।",
  ],
  "Myth: A SIP protects you from losses.": [
    "தவறான நம்பிக்கை: SIP உங்களை நஷ்டத்திலிருந்து காக்கும்.",
    "ग़लतफ़हमी: SIP आपको नुकसान से बचाती है।",
  ],
  "A SIP averages your purchase cost over time but does not remove market risk.": [
    "SIP காலப்போக்கில் உங்கள் வாங்கும் விலையைச் சராசரியாக்குகிறது; ஆனால் சந்தை ரிஸ்க்கை நீக்காது.",
    "SIP समय के साथ आपकी ख़रीद लागत का औसत बनाती है, लेकिन बाज़ार जोखिम ख़त्म नहीं करती।",
  ],
  "Myth: A lower NAV means a cheaper scheme.": [
    "தவறான நம்பிக்கை: NAV குறைவாக இருந்தால் திட்டம் மலிவு.",
    "ग़लतफ़हमी: कम NAV का मतलब सस्ती योजना।",
  ],
  "NAV only shows the per-unit value. It does not tell you whether a scheme is cheap or expensive.": [
    "NAV ஒரு யூனிட்டின் மதிப்பை மட்டுமே காட்டுகிறது. திட்டம் மலிவா விலை அதிகமா என்பதை அது சொல்லாது.",
    "NAV केवल प्रति यूनिट मूल्य दिखाता है। इससे यह पता नहीं चलता कि योजना सस्ती है या महँगी।",
  ],
  "Myth: Past returns tell you future returns.": [
    "தவறான நம்பிக்கை: கடந்த கால வருமானம் எதிர்கால வருமானத்தைச் சொல்லும்.",
    "ग़लतफ़हमी: पिछले रिटर्न से भविष्य के रिटर्न पता चलते हैं।",
  ],
  "Past performance may or may not be sustained in the future.": [
    "கடந்த காலச் செயல்பாடு எதிர்காலத்தில் தொடரலாம், தொடராமலும் போகலாம்.",
    "पिछला प्रदर्शन भविष्य में बना रह भी सकता है और नहीं भी।",
  ],
  "Asset Management Company: the company that manages a mutual fund's schemes.": [
    "அசெட் மேனேஜ்மென்ட் கம்பெனி: மியூச்சுவல் ஃபண்டின் திட்டங்களை நிர்வகிக்கும் நிறுவனம்.",
    "एसेट मैनेजमेंट कंपनी: वह कंपनी जो म्यूचुअल फंड की योजनाएँ चलाती है।",
  ],
  "AMFI Registration Number given to registered mutual fund distributors.": [
    "பதிவு பெற்ற மியூச்சுவல் ஃபண்ட் விநியோகஸ்தர்களுக்கு வழங்கப்படும் AMFI பதிவு எண்.",
    "पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर को दिया जाने वाला AMFI पंजीकरण नंबर।",
  ],
  "Consolidated Account Statement showing your holdings across mutual funds.": [
    "எல்லா மியூச்சுவல் ஃபண்டுகளிலும் உள்ள உங்கள் முதலீடுகளைக் காட்டும் ஒருங்கிணைந்த கணக்கு அறிக்கை.",
    "सभी म्यूचुअल फंड में आपकी होल्डिंग दिखाने वाला कंसोलिडेटेड अकाउंट स्टेटमेंट।",
  ],
  "Equity Linked Savings Scheme: a tax-saving category with a three-year lock-in.": [
    "ஈக்விட்டி லிங்க்டு சேவிங்ஸ் ஸ்கீம்: மூன்று ஆண்டு லாக்-இன் கொண்ட வரி சேமிப்பு வகை.",
    "इक्विटी लिंक्ड सेविंग्स स्कीम: तीन साल के लॉक-इन वाली टैक्स बचत श्रेणी।",
  ],
  "Employee Unique Identification Number of the person who assisted with your transaction.": [
    "உங்கள் பரிவர்த்தனையில் உதவிய நபரின் தனித்துவ அடையாள எண் (Employee Unique Identification Number).",
    "आपके लेन-देन में सहायता करने वाले व्यक्ति का एम्प्लॉयी यूनीक आइडेंटिफ़िकेशन नंबर।",
  ],
  "A charge some schemes apply if you redeem within a set period.": [
    "குறிப்பிட்ட காலத்துக்குள் பணத்தைத் திரும்பப் பெற்றால் சில திட்டங்கள் விதிக்கும் கட்டணம்.",
    "तय अवधि के भीतर रिडीम करने पर कुछ योजनाओं द्वारा लिया जाने वाला शुल्क।",
  ],
  "The yearly cost of running a scheme, as a percentage of its assets.": [
    "ஒரு திட்டத்தை நடத்துவதற்கான ஆண்டுச் செலவு, அதன் சொத்து மதிப்பின் சதவீதமாக.",
    "योजना चलाने का सालाना खर्च, उसकी संपत्ति के प्रतिशत के रूप में।",
  ],
  "Know Your Customer: one-time identity verification for investors.": [
    "Know Your Customer: முதலீட்டாளர்களுக்கான ஒருமுறை அடையாளச் சரிபார்ப்பு.",
    "Know Your Customer: निवेशकों के लिए एक बार की पहचान जाँच।",
  ],
  "Net Asset Value: the per-unit value of a scheme.": [
    "நெட் அசெட் வேல்யூ: ஒரு திட்டத்தின் ஒரு யூனிட் மதிப்பு.",
    "नेट एसेट वैल्यू: योजना का प्रति यूनिट मूल्य।",
  ],
  "Registrar and Transfer Agent, such as CAMS or KFintech, that keeps investor records.": [
    "முதலீட்டாளர் பதிவுகளைப் பராமரிக்கும் ரெஜிஸ்ட்ரார் மற்றும் டிரான்ஸ்ஃபர் ஏஜென்ட் (CAMS, KFintech போன்றவை).",
    "रजिस्ट्रार और ट्रांसफ़र एजेंट, जैसे CAMS या KFintech, जो निवेशकों के रिकॉर्ड रखते हैं।",
  ],
  "Systematic Investment Plan: investing a fixed amount at regular intervals.": [
    "சிஸ்டமேட்டிக் இன்வெஸ்ட்மென்ட் பிளான்: குறிப்பிட்ட இடைவெளியில் நிலையான தொகையை முதலீடு செய்வது.",
    "सिस्टमैटिक इन्वेस्टमेंट प्लान: नियमित अंतराल पर तय रकम का निवेश।",
  ],
  "Systematic Transfer Plan: moving a fixed amount between schemes at regular intervals.": [
    "சிஸ்டமேட்டிக் டிரான்ஸ்ஃபர் பிளான்: குறிப்பிட்ட இடைவெளியில் ஒரு திட்டத்திலிருந்து மற்றொன்றுக்கு நிலையான தொகையை மாற்றுவது.",
    "सिस्टमैटिक ट्रांसफ़र प्लान: नियमित अंतराल पर एक योजना से दूसरी में तय रकम भेजना।",
  ],
  "Systematic Withdrawal Plan: withdrawing a fixed amount at regular intervals.": [
    "சிஸ்டமேட்டிக் வித்டிராயல் பிளான்: குறிப்பிட்ட இடைவெளியில் நிலையான தொகையை எடுப்பது.",
    "सिस्टमैटिक विदड्रॉल प्लान: नियमित अंतराल पर तय रकम निकालना।",
  ],
  "A way to calculate annualised return when money goes in and out on different dates.": [
    "வெவ்வேறு தேதிகளில் பணம் போடப்பட்டும் எடுக்கப்பட்டும் இருக்கும்போது ஆண்டு வருமான விகிதத்தைக் கணக்கிடும் முறை.",
    "जब पैसा अलग-अलग तारीखों पर लगाया और निकाला जाए, तब सालाना रिटर्न निकालने का तरीका।",
  ],

  // ---- testimonials
  Testimonials: ["வாடிக்கையாளர் அனுபவம்", "ग्राहकों के अनुभव"],
  "What clients say about our service": [
    "எங்கள் சேவை பற்றி வாடிக்கையாளர்கள் சொல்வது",
    "हमारी सेवा के बारे में ग्राहक क्या कहते हैं",
  ],
  "Client feedback appears here once it has been shared with consent and approved.": [
    "ஒப்புதலுடன் பகிரப்பட்டு அங்கீகரிக்கப்பட்ட பிறகு வாடிக்கையாளர் கருத்துகள் இங்கே தோன்றும்.",
    "सहमति से साझा होकर स्वीकृत होने के बाद ग्राहकों की राय यहाँ दिखेगी।",
  ],
  "Client for": ["வாடிக்கையாளராக உள்ள காலம்:", "ग्राहक अवधि:"],
  "Read our Google reviews": ["எங்கள் Google மதிப்புரைகளைப் படியுங்கள்", "हमारी Google समीक्षाएँ पढ़ें"],
  "Testimonials reflect individual client experiences with Finzen's service and may not be representative of all clients. They do not refer to, and are not an indication of, investment performance or returns of any scheme.": [
    "இந்தக் கருத்துகள் Finzen சேவை குறித்த தனிப்பட்ட வாடிக்கையாளர்களின் அனுபவங்களே; எல்லா வாடிக்கையாளர்களின் அனுபவத்தையும் பிரதிபலிக்காமல் இருக்கலாம். இவை எந்தத் திட்டத்தின் முதலீட்டுச் செயல்பாட்டையோ வருமானத்தையோ குறிப்பிடவில்லை; அதற்கான அறிகுறியும் அல்ல.",
    "ये अनुभव Finzen की सेवा को लेकर अलग-अलग ग्राहकों के निजी अनुभव हैं और ज़रूरी नहीं कि सभी ग्राहकों का प्रतिनिधित्व करें। ये किसी योजना के निवेश प्रदर्शन या रिटर्न का उल्लेख या संकेत नहीं हैं।",
  ],
  "Submit your feedback": ["உங்கள் கருத்தைப் பகிருங்கள்", "अपनी राय भेजें"],
  "Tell us about your experience of our service. Please do not mention returns or scheme names.": [
    "எங்கள் சேவை குறித்த உங்கள் அனுபவத்தைச் சொல்லுங்கள். வருமானம் அல்லது திட்டப் பெயர்களைக் குறிப்பிட வேண்டாம்.",
    "हमारी सेवा के अपने अनुभव के बारे में बताएँ। कृपया रिटर्न या योजनाओं के नाम न लिखें।",
  ],
  "First name and initial": ["பெயரும் இனிஷியலும்", "पहला नाम और इनिशियल"],
  "Client for how long?": ["எவ்வளவு காலமாக வாடிக்கையாளர்?", "कब से ग्राहक हैं?"],
  "Your feedback": ["உங்கள் கருத்து", "आपकी राय"],
  "I consent to Finzen publishing this feedback with my first name, initial and city on its website after review.": [
    "மறுபார்வைக்குப் பிறகு இந்தக் கருத்தை என் பெயர், இனிஷியல், ஊர் ஆகியவற்றுடன் Finzen தன் இணையதளத்தில் வெளியிட ஒப்புக்கொள்கிறேன்.",
    "मैं सहमत हूँ कि समीक्षा के बाद Finzen यह राय मेरे पहले नाम, इनिशियल और शहर के साथ अपनी वेबसाइट पर प्रकाशित करे।",
  ],
  "Send feedback": ["கருத்தை அனுப்பு", "राय भेजें"],
  "Thank you. Your feedback has been received and will be reviewed before it is published.": [
    "நன்றி. உங்கள் கருத்து கிடைத்தது; வெளியிடும் முன் அது மறுபார்வை செய்யப்படும்.",
    "धन्यवाद। आपकी राय मिल गई है और प्रकाशित होने से पहले उसकी समीक्षा की जाएगी।",
  ],

  // ---- contact
  Contact: ["தொடர்புக்கு", "संपर्क"],
  "Talk to Finzen": ["Finzen-உடன் பேசுங்கள்", "Finzen से बात करें"],
  "Book a free 30-minute call, send an enquiry, or get help with an existing investment.": [
    "30 நிமிட இலவச அழைப்பைப் பதிவு செய்யுங்கள், விசாரணை அனுப்புங்கள், அல்லது ஏற்கனவே உள்ள முதலீட்டுக்கு உதவி பெறுங்கள்.",
    "30 मिनट की मुफ़्त कॉल बुक करें, पूछताछ भेजें, या मौजूदा निवेश के लिए मदद लें।",
  ],
  "Book a call": ["அழைப்பைப் பதிவு செய்", "कॉल बुक करें"],
  "Send an enquiry": ["விசாரணை அனுப்பு", "पूछताछ भेजें"],
  "Existing client? Get service help": [
    "ஏற்கனவே வாடிக்கையாளரா? சேவை உதவி பெறுங்கள்",
    "पहले से ग्राहक हैं? सेवा सहायता लें",
  ],
  "My data": ["என் தகவல்கள்", "मेरा डेटा"],
  Mode: ["முறை", "माध्यम"],
  Purpose: ["நோக்கம்", "उद्देश्य"],
  "Request this slot": ["இந்த நேரத்தைக் கோரு", "यह स्लॉट माँगें"],
  "Date (India time)": ["தேதி (இந்திய நேரம்)", "तारीख (भारतीय समय)"],
  "We are closed on that day. Please choose another date.": [
    "அன்று எங்களுக்கு விடுமுறை. வேறு தேதியைத் தேர்ந்தெடுக்கவும்.",
    "उस दिन हम बंद रहते हैं। कृपया दूसरी तारीख चुनें।",
  ],
  "30-minute slots (IST)": ["30 நிமிட நேரங்கள் (IST)", "30 मिनट के स्लॉट (IST)"],
  "We have received your request for this slot:": [
    "இந்த நேரத்துக்கான உங்கள் கோரிக்கை கிடைத்தது:",
    "इस स्लॉट के लिए आपका अनुरोध मिल गया है:",
  ],
  "We will confirm it with you. Keep the link below to change or cancel this call.": [
    "அதை உங்களிடம் உறுதிப்படுத்துவோம். இந்த அழைப்பை மாற்றவோ ரத்து செய்யவோ கீழே உள்ள இணைப்பை வைத்துக்கொள்ளுங்கள்.",
    "हम आपसे इसकी पुष्टि करेंगे। इस कॉल को बदलने या रद्द करने के लिए नीचे दिया लिंक सँभालकर रखें।",
  ],
  "Manage or cancel this booking": ["இந்தப் பதிவை மாற்று அல்லது ரத்து செய்", "यह बुकिंग बदलें या रद्द करें"],
  "Add to calendar (.ics)": ["காலண்டரில் சேர் (.ics)", "कैलेंडर में जोड़ें (.ics)"],
  "Video call": ["வீடியோ அழைப்பு", "वीडियो कॉल"],
  Phone: ["போன்", "फ़ोन"],
  "In-person office visit": ["அலுவலகத்துக்கு நேரில் வருகை", "दफ़्तर में आमने-सामने मुलाक़ात"],
  "Start a SIP": ["SIP தொடங்க", "SIP शुरू करना"],
  "Goal planning assistance": ["இலக்குத் திட்டமிடல் உதவி", "लक्ष्य योजना में सहायता"],
  "Tax saving (ELSS)": ["வரி சேமிப்பு (ELSS)", "टैक्स बचत (ELSS)"],
  "Portfolio review meeting": ["போர்ட்ஃபோலியோ மறுபார்வைக் கூட்டம்", "पोर्टफोलियो समीक्षा बैठक"],
  "NRI investing": ["NRI முதலீடு", "NRI निवेश"],
  SIP: ["SIP", "SIP"],
  "Goal planning": ["இலக்குத் திட்டமிடல்", "लक्ष्य योजना"],
  "Tax saving": ["வரி சேமிப்பு", "टैक्स बचत"],
  NRI: ["NRI", "NRI"],
  Corporate: ["நிறுவனம்", "कॉरपोरेट"],
  Interest: ["எதில் ஆர்வம்", "रुचि"],
  "Preferred time to reach you": ["உங்களைத் தொடர்புகொள்ள வசதியான நேரம்", "आपसे संपर्क का सही समय"],
  Message: ["செய்தி", "संदेश"],
  "Thank you. We have received your enquiry and will get in touch.": [
    "நன்றி. உங்கள் விசாரணை கிடைத்தது; விரைவில் தொடர்புகொள்வோம்.",
    "धन्यवाद। आपकी पूछताछ मिल गई है, हम आपसे संपर्क करेंगे।",
  ],
  "What do you need?": ["உங்களுக்கு என்ன தேவை?", "आपको क्या चाहिए?"],
  "Statement request": ["அறிக்கை கோரிக்கை", "स्टेटमेंट का अनुरोध"],
  "Nominee update": ["நாமினி புதுப்பிப்பு", "नॉमिनी अपडेट"],
  "SIP pause": ["SIP இடைநிறுத்தம்", "SIP रोकना"],
  "KYC update": ["KYC புதுப்பிப்பு", "KYC अपडेट"],
  "Other service request": ["பிற சேவைக் கோரிக்கை", "अन्य सेवा अनुरोध"],
  "Details (do not include PAN, bank details or passwords)": [
    "விவரங்கள் (PAN, வங்கி விவரங்கள், பாஸ்வேர்டு எதையும் எழுத வேண்டாம்)",
    "विवरण (PAN, बैंक विवरण या पासवर्ड न लिखें)",
  ],
  "Create service request": ["சேவைக் கோரிக்கையைப் பதிவு செய்", "सेवा अनुरोध दर्ज करें"],
  "Your service request has been created. We will contact you about the next steps.": [
    "உங்கள் சேவைக் கோரிக்கை பதிவாகிவிட்டது. அடுத்த படிகள் குறித்து உங்களைத் தொடர்புகொள்வோம்.",
    "आपका सेवा अनुरोध दर्ज हो गया है। अगले कदमों के लिए हम आपसे संपर्क करेंगे।",
  ],
  "Under the DPDP Act 2023 you can ask us to give you, correct or delete the personal data we hold about you.": [
    "DPDP சட்டம் 2023-இன் கீழ், உங்களைப் பற்றி எங்களிடம் உள்ள தனிப்பட்ட தகவல்களைத் தரவோ, திருத்தவோ, நீக்கவோ நீங்கள் கேட்கலாம்.",
    "DPDP अधिनियम 2023 के तहत आप हमसे अपना व्यक्तिगत डेटा देने, सुधारने या हटाने को कह सकते हैं।",
  ],
  "Email you used with us": ["எங்களிடம் நீங்கள் பயன்படுத்திய மின்னஞ்சல்", "वह ईमेल जो आपने हमारे साथ इस्तेमाल किया"],
  "What would you like us to do? (access, correct or delete)": [
    "நாங்கள் என்ன செய்ய வேண்டும்? (பார்க்க, திருத்த அல்லது நீக்க)",
    "आप हमसे क्या चाहते हैं? (देखना, सुधारना या हटाना)",
  ],
  "I confirm this request is about my own personal data and agree to be contacted to verify it.": [
    "இந்தக் கோரிக்கை என் சொந்தத் தனிப்பட்ட தகவல்கள் பற்றியது என உறுதியளிக்கிறேன்; அதைச் சரிபார்க்க என்னைத் தொடர்புகொள்ள ஒப்புக்கொள்கிறேன்.",
    "मैं पुष्टि करता/करती हूँ कि यह अनुरोध मेरे अपने व्यक्तिगत डेटा के बारे में है और इसकी जाँच के लिए मुझसे संपर्क किए जाने पर सहमत हूँ।",
  ],
  "Send data request": ["தகவல் கோரிக்கையை அனுப்பு", "डेटा अनुरोध भेजें"],
  "We have received your request and will contact you to verify it.": [
    "உங்கள் கோரிக்கை கிடைத்தது; அதைச் சரிபார்க்க உங்களைத் தொடர்புகொள்வோம்.",
    "आपका अनुरोध मिल गया है, इसकी जाँच के लिए हम आपसे संपर्क करेंगे।",
  ],
  "Reach us directly": ["நேரடியாகத் தொடர்புகொள்ள", "हमसे सीधे संपर्क करें"],
  "Follow our WhatsApp Channel": ["எங்கள் WhatsApp சேனலைப் பின்தொடருங்கள்", "हमारा WhatsApp चैनल फ़ॉलो करें"],
  "Never share OTP, PIN or passwords. Finzen never asks for these. We do not collect PAN, Aadhaar or bank details on this website.": [
    "OTP, PIN, பாஸ்வேர்டை யாருடனும் பகிராதீர்கள். Finzen இவற்றை ஒருபோதும் கேட்காது. இந்த இணையதளத்தில் PAN, ஆதார், வங்கி விவரங்களை நாங்கள் சேகரிப்பதில்லை.",
    "OTP, PIN या पासवर्ड कभी साझा न करें। Finzen ये कभी नहीं माँगता। इस वेबसाइट पर हम PAN, आधार या बैंक विवरण नहीं लेते।",
  ],

  // ---- invest
  "Client zone": ["வாடிக்கையாளர் பகுதி", "ग्राहक क्षेत्र"],
  "Invest online": ["ஆன்லைனில் முதலீடு", "ऑनलाइन निवेश"],
  "You transact on official platforms. Finzen never handles your money.": [
    "பரிவர்த்தனைகளை நீங்கள் அதிகாரப்பூர்வத் தளங்களில் செய்கிறீர்கள். Finzen உங்கள் பணத்தை ஒருபோதும் கையாளாது.",
    "लेन-देन आप आधिकारिक प्लेटफ़ॉर्म पर करते हैं। Finzen आपका पैसा कभी नहीं सँभालता।",
  ],
  "Go to the transaction platform": ["பரிவர்த்தனைத் தளத்துக்குச் செல்", "ट्रांज़ैक्शन प्लेटफ़ॉर्म पर जाएँ"],
  "Mutual funds": ["மியூச்சுவல் ஃபண்டுகள்", "म्यूचुअल फंड"],
  "Fixed deposits": ["ஃபிக்ஸட் டெபாசிட்கள்", "फ़िक्स्ड डिपॉज़िट"],
  "Pre-IPO shares": ["Pre-IPO பங்குகள்", "Pre-IPO शेयर"],
  "Start a SIP or lumpsum": ["SIP அல்லது லம்ப்சம் தொடங்குங்கள்", "SIP या लंपसम शुरू करें"],
  "Tell us what you would like to start. Finzen will help you with KYC, scheme documents and the mandate; you place the order yourself on the official platform.": [
    "நீங்கள் எதைத் தொடங்க விரும்புகிறீர்கள் என்று சொல்லுங்கள். KYC, திட்ட ஆவணங்கள், மேண்டேட் ஆகியவற்றில் Finzen உதவும்; ஆர்டரை அதிகாரப்பூர்வத் தளத்தில் நீங்களே செய்கிறீர்கள்.",
    "बताइए आप क्या शुरू करना चाहते हैं। KYC, योजना के दस्तावेज़ और मैंडेट में Finzen मदद करेगा; ऑर्डर आप खुद आधिकारिक प्लेटफ़ॉर्म पर देते हैं।",
  ],
  "How would you like to invest?": ["எப்படி முதலீடு செய்ய விரும்புகிறீர்கள்?", "आप कैसे निवेश करना चाहेंगे?"],
  "SIP (every month)": ["SIP (ஒவ்வொரு மாதமும்)", "SIP (हर महीने)"],
  "Lumpsum (one time)": ["லம்ப்சம் (ஒரே முறை)", "लंपसम (एक बार)"],
  Both: ["இரண்டும்", "दोनों"],
  "Fund category (optional)": ["ஃபண்ட் வகை (விருப்பம்)", "फंड श्रेणी (वैकल्पिक)"],
  Equity: ["ஈக்விட்டி", "इक्विटी"],
  Hybrid: ["ஹைப்ரிட்", "हाइब्रिड"],
  Debt: ["டெட்", "डेट"],
  "Index / ETF": ["இன்டெக்ஸ் / ETF", "इंडेक्स / ETF"],
  "Not sure yet": ["இன்னும் முடிவு செய்யவில்லை", "अभी तय नहीं"],
  "Amount in rupees (optional)": ["தொகை ரூபாயில் (விருப்பம்)", "रकम रुपयों में (वैकल्पिक)"],
  "Anything else we should know?": ["வேறு ஏதாவது சொல்ல விரும்புகிறீர்களா?", "और कुछ जो हमें जानना चाहिए?"],
  "Send request": ["கோரிக்கையை அனுப்பு", "अनुरोध भेजें"],
  "Your request has reached Finzen.": ["உங்கள் கோரிக்கை Finzen-க்குக் கிடைத்தது.", "आपका अनुरोध Finzen तक पहुँच गया है।"],
  "You can continue on the official platform now. Payments go directly to the Asset Management Company, never to Finzen.": [
    "இப்போது அதிகாரப்பூர்வத் தளத்தில் தொடரலாம். பணம் நேரடியாக அசெட் மேனேஜ்மென்ட் கம்பெனிக்கே செல்லும்; Finzen-க்கு ஒருபோதும் அல்ல.",
    "अब आप आधिकारिक प्लेटफ़ॉर्म पर आगे बढ़ सकते हैं। भुगतान सीधे एसेट मैनेजमेंट कंपनी को जाता है, Finzen को कभी नहीं।",
  ],
  "Payments are made directly to the Asset Management Company/ its designated bank account – never to Finzen or any individual. Cheques/UPI must be in favour of the scheme name only.": [
    "பணம் நேரடியாக அசெட் மேனேஜ்மென்ட் கம்பெனிக்கு/ அதன் நியமிக்கப்பட்ட வங்கிக் கணக்குக்கு மட்டுமே செலுத்தப்படும் – Finzen-க்கோ எந்தத் தனிநபருக்கோ ஒருபோதும் அல்ல. காசோலை/UPI திட்டத்தின் பெயரில் மட்டுமே இருக்க வேண்டும்.",
    "भुगतान सीधे एसेट मैनेजमेंट कंपनी/ उसके निर्धारित बैंक खाते में किया जाता है – Finzen या किसी व्यक्ति को कभी नहीं। चेक/UPI केवल योजना के नाम पर होना चाहिए।",
  ],
  "Finzen distributes Regular Plans and receives commission from Asset Management Companies. You may also invest in Direct Plans of any scheme, which have lower expense ratios and no distributor commission.": [
    "Finzen ரெகுலர் பிளான்களை விநியோகிக்கிறது; அசெட் மேனேஜ்மென்ட் கம்பெனிகளிடமிருந்து கமிஷன் பெறுகிறது. எந்தத் திட்டத்தின் டைரக்ட் பிளானிலும் நீங்கள் முதலீடு செய்யலாம்; அவற்றில் செலவு விகிதம் குறைவு, விநியோகஸ்தர் கமிஷன் இல்லை.",
    "Finzen रेगुलर प्लान वितरित करता है और एसेट मैनेजमेंट कंपनियों से कमीशन पाता है। आप किसी भी योजना के डायरेक्ट प्लान में भी निवेश कर सकते हैं, जिनका एक्सपेंस रेशियो कम होता है और डिस्ट्रीब्यूटर कमीशन नहीं होता।",
  ],
  "Already investing?": ["ஏற்கனவே முதலீடு செய்கிறீர்களா?", "पहले से निवेश कर रहे हैं?"],
  "Check the health of your holdings from your account statement.": [
    "உங்கள் கணக்கு அறிக்கையிலிருந்து உங்கள் முதலீடுகளின் ஆரோக்கியத்தைப் பாருங்கள்.",
    "अपने अकाउंट स्टेटमेंट से अपनी होल्डिंग की सेहत जाँचें।",
  ],
  "Fixed deposit enquiry": ["ஃபிக்ஸட் டெபாசிட் விசாரணை", "फ़िक्स्ड डिपॉज़िट पूछताछ"],
  "Ask about fixed deposits offered by banks and companies. This is an enquiry only: Finzen shares the issuer's current terms with you, and any deposit is made by you directly with the bank or company.": [
    "வங்கிகளும் நிறுவனங்களும் வழங்கும் ஃபிக்ஸட் டெபாசிட்கள் பற்றிக் கேளுங்கள். இது விசாரணை மட்டுமே: வெளியிடுபவரின் தற்போதைய விதிமுறைகளை Finzen உங்களுடன் பகிரும்; டெபாசிட்டை நீங்களே நேரடியாக வங்கி அல்லது நிறுவனத்திடம் செய்கிறீர்கள்.",
    "बैंकों और कंपनियों के फ़िक्स्ड डिपॉज़िट के बारे में पूछें। यह केवल पूछताछ है: Finzen जारीकर्ता की मौजूदा शर्तें आपको बताता है, और जमा आप सीधे बैंक या कंपनी के पास करते हैं।",
  ],
  "Tenure you have in mind": ["நீங்கள் நினைக்கும் கால அளவு", "आपके मन में कितनी अवधि है"],
  "Up to 1 year": ["1 ஆண்டு வரை", "1 साल तक"],
  "1 to 3 years": ["1 முதல் 3 ஆண்டுகள்", "1 से 3 साल"],
  "3 to 5 years": ["3 முதல் 5 ஆண்டுகள்", "3 से 5 साल"],
  "Over 5 years": ["5 ஆண்டுகளுக்கு மேல்", "5 साल से ज़्यादा"],
  "Thank you. Finzen will contact you with the issuer's current terms.": [
    "நன்றி. வெளியிடுபவரின் தற்போதைய விதிமுறைகளுடன் Finzen உங்களைத் தொடர்புகொள்ளும்.",
    "धन्यवाद। Finzen जारीकर्ता की मौजूदा शर्तों के साथ आपसे संपर्क करेगा।",
  ],
  "Fixed deposits are not mutual funds and are outside Finzen's AMFI registration as a Mutual Fund Distributor. Company fixed deposits are unsecured and are not covered by deposit insurance; bank deposits are insured by DICGC only up to ₹5 lakh per depositor per bank. Interest rates are set by the issuer and can change, interest is taxable, and early withdrawal may carry a penalty. Read the issuer's terms and credit rating before you decide. Finzen never accepts deposit money.": [
    "ஃபிக்ஸட் டெபாசிட்கள் மியூச்சுவல் ஃபண்டுகள் அல்ல; மியூச்சுவல் ஃபண்ட் விநியோகஸ்தராக Finzen பெற்றுள்ள AMFI பதிவுக்கு வெளியே உள்ளவை. நிறுவன ஃபிக்ஸட் டெபாசிட்களுக்குப் பிணையம் இல்லை; டெபாசிட் காப்பீடும் இல்லை. வங்கி டெபாசிட்களுக்கு DICGC காப்பீடு, ஒரு வங்கியில் ஒரு டெபாசிட்தாரருக்கு ₹5 லட்சம் வரை மட்டுமே. வட்டி விகிதத்தை வெளியிடுபவரே நிர்ணயிக்கிறார், அது மாறலாம்; வட்டிக்கு வரி உண்டு; முன்கூட்டியே எடுத்தால் அபராதம் இருக்கலாம். முடிவெடுக்கும் முன் வெளியிடுபவரின் விதிமுறைகளையும் கிரெடிட் ரேட்டிங்கையும் படியுங்கள். Finzen டெபாசிட் பணத்தை ஒருபோதும் பெறாது.",
    "फ़िक्स्ड डिपॉज़िट म्यूचुअल फंड नहीं हैं और म्यूचुअल फंड डिस्ट्रीब्यूटर के रूप में Finzen के AMFI पंजीकरण के दायरे से बाहर हैं। कंपनी फ़िक्स्ड डिपॉज़िट असुरक्षित होते हैं और जमा बीमा के दायरे में नहीं आते; बैंक जमा पर DICGC बीमा प्रति बैंक प्रति जमाकर्ता केवल ₹5 लाख तक है। ब्याज दर जारीकर्ता तय करता है और बदल सकती है, ब्याज पर टैक्स लगता है, और समय से पहले निकासी पर जुर्माना लग सकता है। फ़ैसला लेने से पहले जारीकर्ता की शर्तें और क्रेडिट रेटिंग पढ़ें। Finzen जमा की रकम कभी नहीं लेता।",
  ],
  "Pre-IPO (unlisted) shares enquiry": ["Pre-IPO (பட்டியலிடப்படாத) பங்குகள் விசாரணை", "Pre-IPO (अनलिस्टेड) शेयर पूछताछ"],
  "Ask about shares of companies that are not yet listed on a stock exchange. This is an enquiry only and not an offer or a recommendation to buy any share.": [
    "பங்குச் சந்தையில் இன்னும் பட்டியலிடப்படாத நிறுவனங்களின் பங்குகள் பற்றிக் கேளுங்கள். இது விசாரணை மட்டுமே; எந்தப் பங்கையும் வாங்குவதற்கான சலுகையோ பரிந்துரையோ அல்ல.",
    "उन कंपनियों के शेयरों के बारे में पूछें जो अभी स्टॉक एक्सचेंज पर लिस्ट नहीं हुई हैं। यह केवल पूछताछ है, किसी शेयर को ख़रीदने का प्रस्ताव या सिफ़ारिश नहीं।",
  ],
  "Have you bought unlisted shares before?": [
    "இதற்கு முன் பட்டியலிடப்படாத பங்குகளை வாங்கியிருக்கிறீர்களா?",
    "क्या आपने पहले अनलिस्टेड शेयर ख़रीदे हैं?",
  ],
  "Thank you. Finzen will contact you about your enquiry.": [
    "நன்றி. உங்கள் விசாரணை குறித்து Finzen உங்களைத் தொடர்புகொள்ளும்.",
    "धन्यवाद। आपकी पूछताछ के बारे में Finzen आपसे संपर्क करेगा।",
  ],
  "Unlisted shares are not mutual funds and are outside Finzen's AMFI registration as a Mutual Fund Distributor. They are high-risk and hard to sell: there is no exchange price, an IPO may be delayed or may never happen, the listing price can be lower than what you paid, and shares bought before an IPO are locked in for six months after listing. You can lose part or all of your money. Any purchase is made by you directly with the seller through your own demat account; Finzen never holds your money or shares.": [
    "பட்டியலிடப்படாத பங்குகள் மியூச்சுவல் ஃபண்டுகள் அல்ல; மியூச்சுவல் ஃபண்ட் விநியோகஸ்தராக Finzen பெற்றுள்ள AMFI பதிவுக்கு வெளியே உள்ளவை. இவை அதிக ரிஸ்க் கொண்டவை, விற்பதும் கடினம்: சந்தை விலை இல்லை; IPO தாமதமாகலாம் அல்லது நடக்காமலே போகலாம்; பட்டியலிடப்படும் விலை நீங்கள் கொடுத்த விலையை விடக் குறைவாக இருக்கலாம்; IPO-வுக்கு முன் வாங்கிய பங்குகள் பட்டியலிட்ட பிறகு ஆறு மாதங்கள் லாக்-இன் ஆகும். உங்கள் பணத்தில் ஒரு பகுதியையோ முழுவதையுமோ இழக்க நேரிடலாம். வாங்குவதை நீங்களே உங்கள் சொந்த டீமேட் கணக்கு மூலம் விற்பவரிடம் நேரடியாகச் செய்கிறீர்கள்; Finzen உங்கள் பணத்தையோ பங்குகளையோ ஒருபோதும் வைத்திருக்காது.",
    "अनलिस्टेड शेयर म्यूचुअल फंड नहीं हैं और म्यूचुअल फंड डिस्ट्रीब्यूटर के रूप में Finzen के AMFI पंजीकरण के दायरे से बाहर हैं। इनमें जोखिम बहुत ज़्यादा है और इन्हें बेचना मुश्किल है: एक्सचेंज का कोई भाव नहीं होता, IPO में देरी हो सकती है या वह कभी न आए, लिस्टिंग का भाव आपकी चुकाई कीमत से कम हो सकता है, और IPO से पहले ख़रीदे शेयर लिस्टिंग के बाद छह महीने लॉक-इन रहते हैं। आप अपना कुछ या पूरा पैसा गँवा सकते हैं। ख़रीद आप अपने डीमैट खाते से सीधे विक्रेता के साथ करते हैं; Finzen आपका पैसा या शेयर कभी अपने पास नहीं रखता।",
  ],
  "Steps to start investing": ["முதலீட்டைத் தொடங்கும் படிகள்", "निवेश शुरू करने के कदम"],
  "Complete KYC": ["KYC-ஐ முடியுங்கள்", "KYC पूरा करें"],
  "A one-time identity check, online or on paper.": [
    "ஒருமுறை மட்டும் செய்யும் அடையாளச் சரிபார்ப்பு; ஆன்லைனிலோ காகிதத்திலோ.",
    "एक बार की पहचान जाँच, ऑनलाइन या काग़ज़ पर।",
  ],
  "Open a folio": ["ஃபோலியோ தொடங்குங்கள்", "फोलियो खोलें"],
  "Choose a scheme after reading its documents; the AMC creates your folio.": [
    "ஆவணங்களைப் படித்த பிறகு ஒரு திட்டத்தைத் தேர்ந்தெடுங்கள்; AMC உங்கள் ஃபோலியோவை உருவாக்கும்.",
    "दस्तावेज़ पढ़कर योजना चुनें; AMC आपका फोलियो बनाती है।",
  ],
  "Set up a SIP mandate": ["SIP மேண்டேட்டை அமையுங்கள்", "SIP मैंडेट सेट करें"],
  "Register e-NACH or UPI AutoPay so instalments go straight to the AMC.": [
    "தவணைகள் நேரடியாக AMC-க்குச் செல்ல e-NACH அல்லது UPI AutoPay-ஐப் பதிவு செய்யுங்கள்.",
    "e-NACH या UPI AutoPay रजिस्टर करें ताकि किस्तें सीधे AMC को जाएँ।",
  ],
  "Check KYC status (KRA)": ["KYC நிலையைப் பார்க்க (KRA)", "KYC स्थिति देखें (KRA)"],
  "CAMS statement request": ["CAMS அறிக்கை கோரிக்கை", "CAMS स्टेटमेंट अनुरोध"],
  "KFintech investor services": ["KFintech முதலீட்டாளர் சேவைகள்", "KFintech निवेशक सेवाएँ"],
  "MF Central": ["MF Central", "MF Central"],
  "NAV on AMFI": ["AMFI-இல் NAV", "AMFI पर NAV"],
  "SEBI SCORES": ["SEBI SCORES", "SEBI SCORES"],
  "SEBI Smart ODR": ["SEBI Smart ODR", "SEBI Smart ODR"],

  // ---- grievance
  "Investor protection": ["முதலீட்டாளர் பாதுகாப்பு", "निवेशक सुरक्षा"],
  "Grievance redressal": ["குறை தீர்ப்பு", "शिकायत निवारण"],
  "If something is not right, tell us. This is how a complaint moves, step by step.": [
    "ஏதாவது சரியில்லை என்றால் எங்களிடம் சொல்லுங்கள். ஒரு புகார் படிப்படியாக எப்படி நகர்கிறது என்பது இங்கே.",
    "कुछ ठीक न लगे तो हमें बताएँ। शिकायत कदम-दर-कदम ऐसे आगे बढ़ती है।",
  ],
  "Escalation matrix": ["மேல்முறையீட்டுப் படிநிலை", "एस्केलेशन मैट्रिक्स"],
  "Finzen support": ["Finzen உதவி", "Finzen सहायता"],
  "We respond within 2 working days.": [
    "2 வேலை நாட்களுக்குள் பதிலளிக்கிறோம்.",
    "हम 2 कार्य दिवसों के भीतर जवाब देते हैं।",
  ],
  "Write to the investor service desk of the Asset Management Company or its Registrar (CAMS / KFintech).": [
    "அசெட் மேனேஜ்மென்ட் கம்பெனி அல்லது அதன் ரெஜிஸ்ட்ராரின் (CAMS / KFintech) முதலீட்டாளர் சேவைப் பிரிவுக்கு எழுதுங்கள்.",
    "एसेट मैनेजमेंट कंपनी या उसके रजिस्ट्रार (CAMS / KFintech) की निवेशक सेवा डेस्क को लिखें।",
  ],
  "Raise a complaint about a distributor with the Association of Mutual Funds in India (amfiindia.com).": [
    "விநியோகஸ்தர் மீதான புகாரை Association of Mutual Funds in India-விடம் (amfiindia.com) பதிவு செய்யுங்கள்.",
    "डिस्ट्रीब्यूटर के बारे में शिकायत Association of Mutual Funds in India (amfiindia.com) के पास दर्ज करें।",
  ],
  "Lodge a complaint on scores.sebi.gov.in.": [
    "scores.sebi.gov.in-இல் புகார் பதிவு செய்யுங்கள்.",
    "scores.sebi.gov.in पर शिकायत दर्ज करें।",
  ],
  "Use the online dispute resolution portal at smartodr.in.": [
    "smartodr.in-இல் உள்ள ஆன்லைன் தகராறு தீர்வுத் தளத்தைப் பயன்படுத்துங்கள்.",
    "smartodr.in पर ऑनलाइन विवाद समाधान पोर्टल का इस्तेमाल करें।",
  ],
  "Principal Officer / Compliance contact:": [
    "முதன்மை அதிகாரி / இணக்கத் தொடர்பு:",
    "प्रधान अधिकारी / अनुपालन संपर्क:",
  ],
  "Do's and don'ts for investors": [
    "முதலீட்டாளர்கள் செய்ய வேண்டியவையும் செய்யக்கூடாதவையும்",
    "निवेशकों के लिए क्या करें और क्या न करें",
  ],
  Do: ["செய்யுங்கள்", "क्या करें"],
  "Don't": ["செய்யாதீர்கள்", "क्या न करें"],
  "Read scheme related documents before investing.": [
    "முதலீடு செய்யும் முன் திட்டம் தொடர்பான ஆவணங்களைப் படியுங்கள்.",
    "निवेश से पहले योजना से जुड़े दस्तावेज़ पढ़ें।",
  ],
  "Deal only with registered intermediaries and verify the ARN.": [
    "பதிவு பெற்ற இடைத்தரகர்களிடம் மட்டுமே தொடர்பு வையுங்கள்; ARN-ஐச் சரிபாருங்கள்.",
    "केवल पंजीकृत मध्यस्थों से ही लेन-देन करें और ARN जाँचें।",
  ],
  "Pay only to the AMC's designated account.": [
    "AMC-யின் நியமிக்கப்பட்ட கணக்குக்கு மட்டுமே பணம் செலுத்துங்கள்.",
    "भुगतान केवल AMC के निर्धारित खाते में करें।",
  ],
  "Keep your nominee, mobile and email updated.": [
    "நாமினி, மொபைல், மின்னஞ்சல் விவரங்களைப் புதுப்பித்து வையுங்கள்.",
    "अपना नॉमिनी, मोबाइल और ईमेल अपडेट रखें।",
  ],
  "Check your account statements regularly.": [
    "உங்கள் கணக்கு அறிக்கைகளைத் தவறாமல் பாருங்கள்.",
    "अपने अकाउंट स्टेटमेंट नियमित रूप से देखें।",
  ],
  "Don't share OTP, PIN or passwords with anyone.": [
    "OTP, PIN, பாஸ்வேர்டை யாருடனும் பகிராதீர்கள்.",
    "OTP, PIN या पासवर्ड किसी से साझा न करें।",
  ],
  "Don't sign blank forms or cheques.": [
    "வெற்றுப் படிவங்களிலோ காசோலைகளிலோ கையெழுத்திடாதீர்கள்.",
    "खाली फ़ॉर्म या चेक पर हस्ताक्षर न करें।",
  ],
  "Don't pay cash or transfer money to any individual.": [
    "எந்தத் தனிநபருக்கும் ரொக்கம் கொடுக்கவோ பணம் அனுப்பவோ வேண்டாம்.",
    "किसी व्यक्ति को नकद न दें और न ही पैसे ट्रांसफ़र करें।",
  ],
  "Don't rely on promises of returns from anyone.": [
    "வருமானம் குறித்து யார் தரும் வாக்குறுதியையும் நம்பாதீர்கள்.",
    "रिटर्न के किसी के भी वादों पर भरोसा न करें।",
  ],
  "Don't invest on tips or rumours.": [
    "டிப்ஸ் அல்லது வதந்திகளை நம்பி முதலீடு செய்யாதீர்கள்.",
    "टिप्स या अफ़वाहों पर निवेश न करें।",
  ],
  "See also:": ["இவற்றையும் பாருங்கள்:", "यह भी देखें:"],
  "Investor Charter and Code of Conduct summary": [
    "முதலீட்டாளர் சாசனம் மற்றும் நடத்தை விதிகள் சுருக்கம்",
    "निवेशक चार्टर और आचार संहिता का सार",
  ],
  "Commission Disclosure": ["கமிஷன் வெளிப்படுத்தல்", "कमीशन का खुलासा"],
};

export const PAGE_TEXT: PageText = { ...SITE_TEXT, ...CALC_TEXT };
