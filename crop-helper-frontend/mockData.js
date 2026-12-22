/**
 * Offline mock data & local SVG sample leaf photos for CropHelper MVP.
 * No external URLs are used so the app works 100% offline.
 */

// Helper to build a safe inline SVG data URL
function svgToDataUrl(svgString) {
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svgString.trim());
}

// Local SVG illustration: Maize leaf with V-shaped nitrogen deficiency yellowing
const MAIZE_SAMPLE_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">
  <defs>
    <linearGradient id="bgMaize" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#dfe8d8"/>
      <stop offset="100%" stop-color="#b9cbb0"/>
    </linearGradient>
    <linearGradient id="leafMaize" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#2e6f35"/>
      <stop offset="48%" stop-color="#5d943c"/>
      <stop offset="72%" stop-color="#d7c24a"/>
      <stop offset="100%" stop-color="#c99c28"/>
    </linearGradient>
    <linearGradient id="midribYellow" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#76aa46"/>
      <stop offset="45%" stop-color="#e5d062"/>
      <stop offset="100%" stop-color="#b87f1e"/>
    </linearGradient>
  </defs>
  <rect width="640" height="420" fill="url(#bgMaize)"/>
  <circle cx="520" cy="80" r="120" fill="#eef4e7" opacity="0.5"/>
  <!-- Maize Leaf Blade -->
  <path d="M-20 310 C120 220, 290 140, 610 115 C460 220, 290 295, -20 370 Z"
        fill="url(#leafMaize)" stroke="#234d25" stroke-width="4"/>
  <!-- Characteristic V-shaped yellowing along tip and midrib -->
  <path d="M260 205 C360 165, 480 138, 608 117 C510 168, 410 212, 290 232 Z"
        fill="url(#midribYellow)" opacity="0.88"/>
  <!-- Central Midrib -->
  <path d="M-15 338 C165 260, 360 182, 606 118"
        fill="none" stroke="#f0e49e" stroke-width="5" stroke-linecap="round"/>
  <!-- Dry tip edge -->
  <path d="M515 130 C555 123, 588 119, 610 115 C575 142, 540 162, 500 175 Z"
        fill="#a36d21" opacity="0.82"/>
  <rect x="20" y="20" width="210" height="40" rx="20" fill="#1b4d2e" opacity="0.88"/>
  <text x="125" y="46" font-family="system-ui, sans-serif" font-size="18" font-weight="700"
        fill="#ffffff" text-anchor="middle">Maize Leaf Sample</text>
</svg>
`);

// Local SVG illustration: Tomato leaf with interveinal yellowing (chlorosis)
const TOMATO_SAMPLE_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">
  <defs>
    <linearGradient id="bgTomato" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e3eadc"/>
      <stop offset="100%" stop-color="#c1d1b8"/>
    </linearGradient>
    <radialGradient id="leafSpot" cx="55%" cy="48%" r="48%">
      <stop offset="0%" stop-color="#e5cf52"/>
      <stop offset="55%" stop-color="#9ab83f"/>
      <stop offset="100%" stop-color="#3c7a38"/>
    </radialGradient>
  </defs>
  <rect width="640" height="420" fill="url(#bgTomato)"/>
  <!-- Stem -->
  <path d="M320 390 C320 320, 318 220, 320 85" fill="none" stroke="#36652c" stroke-width="10" stroke-linecap="round"/>
  <!-- Left leaflet -->
  <path d="M316 250 C250 220, 175 230, 130 275 C180 315, 250 320, 316 270 Z"
        fill="url(#leafSpot)" stroke="#265023" stroke-width="3.5"/>
  <!-- Right leaflet -->
  <path d="M324 250 C390 220, 465 230, 510 275 C460 315, 390 320, 324 270 Z"
        fill="url(#leafSpot)" stroke="#265023" stroke-width="3.5"/>
  <!-- Center leaflet -->
  <path d="M320 225 C235 205, 200 135, 320 52 C440 135, 405 205, 320 225 Z"
        fill="url(#leafSpot)" stroke="#265023" stroke-width="3.5"/>
  <!-- Green veins standing out against yellowed tissue -->
  <g stroke="#2f6629" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M320 220 L320 75"/>
    <path d="M320 175 L268 145"/>
    <path d="M320 175 L372 145"/>
    <path d="M320 135 L278 108"/>
    <path d="M320 135 L362 108"/>
    <path d="M314 260 L165 274"/>
    <path d="M326 260 L475 274"/>
  </g>
  <!-- Small brown edge flecks -->
  <circle cx="242" cy="162" r="6" fill="#8b5a2b" opacity="0.7"/>
  <circle cx="436" cy="278" r="7" fill="#8b5a2b" opacity="0.65"/>
  <rect x="20" y="20" width="220" height="40" rx="20" fill="#1b4d2e" opacity="0.88"/>
  <text x="130" y="46" font-family="system-ui, sans-serif" font-size="18" font-weight="700"
        fill="#ffffff" text-anchor="middle">Tomato Leaf Sample</text>
</svg>
`);

/**
 * MOCK_DIAGNOSES
 * Matches the backend response schema:
 * { language, crop_name, issue_detected, recommended_fertilizer, application_tip, simple_explanation }
 */
const MOCK_DIAGNOSES = [
  {
    id: "maize_nitrogen",
    sampleImage: MAIZE_SAMPLE_SVG,
    sampleLabel: {
      en: "Maize — Yellowing leaf tip",
      hi: "मक्का — पीली होती पत्ती की नोक",
      ne: "मकै — पहेँलो हुँदै गरेको पातको टुप्पो",
      ta: "மக்காச்சோளம் — மஞ்சளாகும் இலை நுனி",
      ar: "الذرة — اصفرار طرف الورقة",
      fil: "Mais — Naninilaw na dulo ng dahon",
    },
    data: {
      en: {
        language: "en",
        crop_name: "Maize (Corn)",
        issue_detected: "Possible Nitrogen Deficiency",
        recommended_fertilizer: "Urea (46% N) or Well-rotted Vermicompost",
        application_tip:
          "Side-dress a light band of urea 5–7 cm away from the plant stem on moist soil, then water gently. Avoid dropping granules directly inside the leaf whorl.",
        simple_explanation:
          "Older lower leaves turn pale yellow starting from the tip in a V-shape along the middle vein. Maize needs nitrogen to build strong green leaves and healthy cobs.",
      },
      hi: {
        language: "hi",
        crop_name: "मक्का",
        issue_detected: "नाइट्रोजन की संभावित कमी",
        recommended_fertilizer: "यूरिया (46% N) या अच्छी सड़ी हुई वर्मीकम्पोस्ट",
        application_tip:
          "नम मिट्टी में पौधे के तने से 5–7 सेमी दूर हल्की पट्टी में यूरिया डालें और फिर हल्की सिंचाई करें। दाने सीधे पत्तियों के बीच के हिस्से में न गिरने दें।",
        simple_explanation:
          "पुरानी निचली पत्तियां नोक से बीच की नस तक V-आकार में पीली पड़ रही हैं। मजबूत हरी पत्तियों और अच्छे भुट्टों के लिए मक्के को नाइट्रोजन की जरूरत होती है।",
      },
      ne: {
        language: "ne",
        crop_name: "मकै",
        issue_detected: "नाइट्रोजनको सम्भावित कमी",
        recommended_fertilizer: "युरिया (46% N) वा राम्ररी पाकेको भर्मीकम्पोस्ट",
        application_tip:
          "चिसो माटोमा बिरुवाको डाँठबाट 5–7 से.मि. टाढा हल्का धर्कोमा युरिया छरेर हल्का सिँचाइ गर्नुहोस्। दाना सिधै पातको गुभोमा नपरोस्।",
        simple_explanation:
          "पुराना तल्ला पातहरू टुप्पोबाट बीचको नसा हुँदै V-आकारमा पहेँला भइरहेका छन्। बलिया हरिया पात र राम्रो घोगाका लागि मकैलाई नाइट्रोजन चाहिन्छ।",
      },
      ta: {
        language: "ta",
        crop_name: "மக்காச்சோளம்",
        issue_detected: "சாத்தியமான தழைச்சத்து (Nitrogen) குறைபாடு",
        recommended_fertilizer: "யூரியா (46% N) அல்லது நன்கு மக்கிய மண்புழு உரம்",
        application_tip:
          "ஈரமான மண்ணில் தண்டிலிருந்து 5–7 செ.மீ தள்ளி யூரியாவை இட்டு, பின்னர் மெதுவாக நீர் பாய்ச்சவும். துகள்கள் நேரடியாக இலைக் குருத்தில் விழாமல் பார்த்துக் கொள்ளவும்.",
        simple_explanation:
          "பழைய கீழ் இலைகள் நுனியிலிருந்து நடு நரம்பு வழியாக V-வடிவில் மஞ்சள் நிறமாக மாறுகின்றன. ஆரோக்கியமான இலைகள் மற்றும் கதிர்களுக்கு மக்காச்சோளத்திற்கு தழைச்சத்து தேவை.",
      },
      ar: {
        language: "ar",
        crop_name: "الذرة",
        issue_detected: "نقص محتمل في النيتروجين",
        recommended_fertilizer: "يوريا (46% N) أو سماد دود الأرض المتحلل جيداً",
        application_tip:
          "ضع كمية خفيفة من اليوريا على بعد 5–7 سم من الساق في تربة رطبة ثم اسقها برفق. تجنب سقوط الحبيبات داخل قلب الورقة.",
        simple_explanation:
          "تتحول الأوراق السفلية القديمة إلى اللون الأصفر الفاتح على شكل حرف V من الطرف نحو العرق الأوسط. تحتاج الذرة إلى النيتروجين لنمو أوراق خضراء قوية وكيزان سليمة.",
      },
      fil: {
        language: "fil",
        crop_name: "Mais",
        issue_detected: "Posibleng Kakulangan sa Nitrogen",
        recommended_fertilizer: "Urea (46% N) o Maayos na Nabulok na Vermicompost",
        application_tip:
          "Maglagay ng kaunting urea 5–7 cm ang layo mula sa tangkay sa mamasa-masang lupa, pagkatapos ay diligan nang banayad. Iwasang malaglag ang butil sa loob ng ubod ng dahon.",
        simple_explanation:
          "Ang mga lumang dahon sa ibaba ay naninilaw mula sa dulo pababa sa gitnang ugat na hugis-V. Kailangan ng mais ang nitrogen para sa malakas at berdeng dahon at malusog na puso.",
      },
    },
  },
  {
    id: "tomato_yellowing",
    sampleImage: TOMATO_SAMPLE_SVG,
    sampleLabel: {
      en: "Tomato — Yellowing between veins",
      hi: "टमाटर — नसों के बीच पीलापन",
      ne: "गोलभेंडा — नसाको बीचमा पहेँलोपन",
      ta: "தக்காளி — நரம்புகளுக்கு இடையில் மஞ்சள் நிறம்",
      ar: "الطماطم — اصفرار بين العروق",
      fil: "Kamatis — Paninilaw sa pagitan ng mga ugat",
    },
    data: {
      en: {
        language: "en",
        crop_name: "Tomato",
        issue_detected: "Possible Magnesium / Nitrogen Deficiency",
        recommended_fertilizer: "Balanced NPK (19-19-19) + Epsom Salt (Magnesium Sulfate)",
        application_tip:
          "Apply balanced NPK at the root zone in the cool evening. For fast recovery, spray a mild Epsom salt solution (1 teaspoon per liter of water) under the leaves once.",
        simple_explanation:
          "When leaf tissue turns yellow while the veins stay green, the plant may be short on magnesium or steady nutrients. Check soil drainage as well, because soggy roots block nutrient uptake.",
      },
      hi: {
        language: "hi",
        crop_name: "टमाटर",
        issue_detected: "मैग्नीशियम या नाइट्रोजन की संभावित कमी",
        recommended_fertilizer: "संतुलित NPK (19-19-19) + एप्सम सॉल्ट (मैग्नीशियम सल्फेट)",
        application_tip:
          "शाम के ठंडे समय में जड़ क्षेत्र के पास संतुलित NPK डालें। तेज सुधार के लिए 1 लीटर पानी में 1 छोटा चम्मच एप्सम सॉल्ट मिलाकर पत्तियों पर एक बार हल्का छिड़काव करें।",
        simple_explanation:
          "जब पत्ती की नसें हरी रहें और बीच का हिस्सा पीला पड़े, तो पौधे में मैग्नीशियम या संतुलित पोषक तत्वों की कमी हो सकती है। जलभराव न हो, इसका भी ध्यान रखें।",
      },
      ne: {
        language: "ne",
        crop_name: "गोलभेंडा",
        issue_detected: "म्याग्नेसियम वा नाइट्रोजनको सम्भावित कमी",
        recommended_fertilizer: "सन्तुलित NPK (19-19-19) + एप्सम साल्ट (म्याग्नेसियम सल्फेट)",
        application_tip:
          "साँझको चिसो समयमा जरा नजिक सन्तुलित NPK हाल्नुहोस्। छिटो सुधारका लागि 1 लिटर पानीमा 1 सानो चम्चा एप्सम साल्ट घोलेर पातमा एकपटक हल्का छर्कनुहोस्।",
        simple_explanation:
          "पातको नसा हरियो रहिरहँदा बीचको भाग पहेँलो हुन्छ भने बिरुवामा म्याग्नेसियम वा पोषक तत्वको कमी हुन सक्छ। माटोमा पानी नजमोस् भन्ने कुरामा पनि ध्यान दिनुहोस्।",
      },
      ta: {
        language: "ta",
        crop_name: "தக்காளி",
        issue_detected: "சாத்தியமான மெக்னீசியம் / தழைச்சத்து குறைபாடு",
        recommended_fertilizer: "சமச்சீர் NPK (19-19-19) + எப்சம் உப்பு (மெக்னீசியம் சல்பேட்)",
        application_tip:
          "மாலையில் குளிர்ந்த நேரத்தில் வேர்ப் பகுதியில் சமச்சீர் NPK இடவும். விரைவான முன்னேற்றத்திற்கு 1 லிட்டர் தண்ணீரில் 1 டீஸ்பூன் எப்சம் உப்பு கலந்து இலைகளின் மீது ஒருமுறை லேசாகத் தெளிக்கவும்.",
        simple_explanation:
          "இலை நரம்புகள் பச்சையாக இருந்து இடைப்பகுதி மஞ்சளாக மாறினால், மெக்னீசியம் அல்லது ஊட்டச்சத்து குறைபாடு இருக்கலாம். மண்ணில் தண்ணீர் தேங்காமல் இருப்பதையும் உறுதி செய்யவும்.",
      },
      ar: {
        language: "ar",
        crop_name: "الطماطم",
        issue_detected: "نقص محتمل في المغنيسيوم أو النيتروجين",
        recommended_fertilizer: "سماد NPK متوازن (19-19-19) + ملح إبسوم (كبريتات المغنيسيوم)",
        application_tip:
          "ضع سماد NPK المتوازن عند منطقة الجذور في المساء المعتدل. ولتحسن أسرع، رش محلولاً خفيفاً من ملح إبسوم (ملعقة صغيرة لكل لتر ماء) على الأوراق مرة واحدة.",
        simple_explanation:
          "عندما يصفر نسيج الورقة مع بقاء العروق خضراء، قد يعاني النبات من نقص المغنيسيوم أو العناصر المتوازنة. تأكد أيضاً من تصريف التربة الجيد لأن تشبع الجذور بالماء يمنع الامتصاص.",
      },
      fil: {
        language: "fil",
        crop_name: "Kamatis",
        issue_detected: "Posibleng Kakulangan sa Magnesium / Nitrogen",
        recommended_fertilizer: "Balanseng NPK (19-19-19) + Epsom Salt (Magnesium Sulfate)",
        application_tip:
          "Maglagay ng balanseng NPK malapit sa ugat sa malamig na hapon. Para sa mabilis na paggaling, mag-spray nang isang beses ng banayad na solusyon ng Epsom salt (1 kutsarita bawat litro ng tubig) sa ilalim ng dahon.",
        simple_explanation:
          "Kapag naninilaw ang dahon habang nananatiling berde ang mga ugat, maaaring kulang ito sa magnesium o balanseng sustansya. Suriin din ang daluyan ng tubig dahil ang sobrang basa ay nakahahadlang sa pagsipsip ng ugat.",
      },
    },
  },
];

/**
 * MOCK_HELPER_REPLIES
 * Keyed by quick-question topic so follow-up help works offline without a backend.
 */
const MOCK_HELPER_REPLIES = {
  when_to_apply: {
    en: "Apply fertilizer in the early morning or cool evening when soil is slightly moist. Avoid applying during hot midday sun or right before heavy rain.",
    hi: "उर्वरक सुबह जल्दी या शाम के ठंडे समय में हल्की नम मिट्टी में डालें। तेज दोपहर की धूप में या भारी बारिश से ठीक पहले खाद न डालें।",
    ne: "माटो हल्का चिसो हुँदा बिहान सबेरै वा साँझको चिसो समयमा मल हाल्नुहोस्। दिउँसोको चर्को घाममा वा भारी वर्षाको ठीक अघि मल नहाल्नुहोस्।",
    ta: "மண் சற்று ஈரமாக இருக்கும்போது அதிகாலை அல்லது மாலை குளிர்ந்த நேரத்தில் உரம் இடவும். உச்சி வெயிலிலோ அல்லது கனமழைக்கு முன்போ உரம் இட வேண்டாம்.",
    ar: "ضع السماد في الصباح الباكر أو المساء البارد عندما تكون التربة رطبة قليلاً. تجنب التسميد وقت الظهيرة الحار أو قبل المطر الغزير مباشرة.",
    fil: "Maglagay ng pataba sa maagang umaga o malamig na hapon kapag bahagyang mamasa-masa ang lupa. Iwasan ito sa matinding init ng tanghali o bago ang malakas na ulan.",
  },
  organic_option: {
    en: "Good organic options include well-rotted farmyard manure (FYM), vermicompost, or neem cake mixed gently into the topsoil. For quick boost, compost tea or diluted liquid seaweed works well.",
    hi: "अच्छे जैविक विकल्पों में अच्छी सड़ी गोबर की खाद, वर्मीकम्पोस्ट या नीम खली शामिल हैं। इन्हें ऊपरी मिट्टी में हल्के से मिलाएं। जल्दी असर के लिए जीवामृत या कम्पोस्ट टी का उपयोग कर सकते हैं।",
    ne: "राम्रो जैविक विकल्पमा राम्ररी पाकेको गोबर मल, भर्मीकम्पोस्ट वा निम पिना माथिल्लो माटोमा हल्का मिसाउनु पर्छ। छिटो असरका लागि कम्पोस्ट झोल प्रयोग गर्न सकिन्छ।",
    ta: "நன்கு மக்கிய தொழு உரம், மண்புழு உரம் அல்லது வேப்பம் புண்ணாக்கு ஆகியவற்றை மேல் மண்ணில் மெதுவாகக் கலக்கலாம். விரைவான ஊட்டத்திற்கு கம்போஸ்ட் தேநீர் அல்லது கடற்பாசி திரவ உரம் உதவும்.",
    ar: "تشمل الخيارات العضوية الجيدة السماد البلدي المتحلل جيداً أو سماد دود الأرض أو كسب النيم ممزوجاً برفق في التربة السطحية. ولدفعة سريعة يمكن استخدام شاي الكومبوست.",
    fil: "Magandang organikong opsyon ang maayos na nabulok na dumi ng hayop, vermicompost, o neem cake na marahang ihalo sa ibabaw ng lupa. Para sa mabilis na tulong, maaaring gumamit ng compost tea.",
  },
  dosage: {
    en: "Always start with a small, measured dose according to your crop age and packet instructions. Over-applying urea can burn roots and leaves. A soil test gives the exact dose for your field.",
    hi: "हमेशा फसल की उम्र और पैकेट पर लिखे निर्देश के अनुसार कम व मापी गई मात्रा ही डालें। अधिक यूरिया से जड़ें और पत्तियां झुलस सकती हैं। सटीक मात्रा के लिए मिट्टी जांच कराएं।",
    ne: "सधैं बालीको उमेर र प्याकेटको निर्देशन अनुसार थोरै र नापेको मात्रा मात्र हाल्नुहोस्। धेरै युरियाले जरा र पात डढ्न सक्छ। सही मात्राका लागि माटो परीक्षण गराउनुहोस्।",
    ta: "பயிரின் வயது மற்றும் பாக்கெட் வழிமுறைகளின்படி எப்போதும் குறைந்த அளவிலேயே தொடங்கவும். அதிக யூரியா வேர்களையும் இலைகளையும் எரிக்கும். துல்லியமான அளவிற்கு மண் பரிசோதனை செய்யவும்.",
    ar: "ابدأ دائماً بجرعة صغيرة ومقاسة حسب عمر المحصول وتعليمات العبوة. الإفراط في اليوريا قد يحرق الجذور والأوراق. تحليل التربة يعطيك الجرعة الدقيقة لحقلك.",
    fil: "Laging magsimula sa maliit at sukat na dami ayon sa edad ng pananim at nakasulat sa pakete. Ang sobrang urea ay maaaring makasunog ng ugat at dahon. Magpa-soil test para sa eksaktong dami.",
  },
  watering: {
    en: "Give a light, gentle watering soon after applying dry fertilizer so nutrients move down to the roots. Avoid heavy flooding, which washes fertilizer away.",
    hi: "सूखी खाद डालने के तुरंत बाद हल्का पानी दें ताकि पोषक तत्व जड़ों तक पहुंच सकें। बहुत ज्यादा पानी न भरें, इससे खाद बह सकती है।",
    ne: "सुख्खा मल हालेपछि पोषक तत्व जरासम्म पुगोस् भनेर हल्का सिँचाइ गर्नुहोस्। धेरै पानी नचलाउनुहोस्, यसले मल बगाउन सक्छ।",
    ta: "உலர்ந்த உரம் இட்ட உடனே ஊட்டச்சத்துக்கள் வேர்களுக்குச் செல்ல லேசாகத் தண்ணீர் ஊற்றவும். அதிகமாகத் தண்ணீர் நிரப்பினால் உரம் அடித்துச் செல்லப்படும்.",
    ar: "قم بسقي خفيف وهادئ بعد وضع السماد الجاف مباشرة لتصل العناصر الغذائية إلى الجذور. تجنب الغمر الشديد بالماء لأنه يجرف السماد بعيداً.",
    fil: "Magdilig nang banayad pagkatapos maglagay ng tuyong pataba upang bumaba ang sustansya sa mga ugat. Iwasan ang pagbaha ng tubig na nagtatangay ng pataba.",
  },
  fallback: {
    en: "Good question! Based on the mock demo data, keep soil moist (not waterlogged), apply small split doses of fertilizer, and check with your local agriculture officer or a soil test for exact farm advice.",
    hi: "अच्छा प्रश्न है! डेमो सलाह के अनुसार, मिट्टी में हल्की नमी रखें (जलभराव न हो), खाद थोड़ी-थोड़ी मात्रा में बांटकर डालें, और सटीक जानकारी के लिए स्थानीय कृषि अधिकारी या मिट्टी जांच की मदद लें।",
    ne: "राम्रो प्रश्न! डेमो सल्लाह अनुसार माटोमा हल्का चिस्यान राख्नुहोस् (पानी नजमोस्), मल थोरै-थोरै गरी हाल्नुहोस् र सही सल्लाहका लागि स्थानीय कृषि अधिकारी वा माटो परीक्षणको सहयोग लिनुहोस्।",
    ta: "நல்ல கேள்வி! டெமோ தரவின்படி மண்ணை ஈரமாக வைத்திருங்கள் (தண்ணீர் தேங்காமல்), உரத்தைச் சிறிய அளவுகளில் பிரித்து இடவும், துல்லியமான ஆலோசனைக்கு உள்ளூர் வேளாண் அலுவலரை அணுகவும்.",
    ar: "سؤال جيد! بناءً على البيانات التجريبية، حافظ على رطوبة التربة (دون غمر)، وضع السماد على جرعات صغيرة متفرقة، واستشر المرشد الزراعي المحلي أو قم بتحليل التربة للحصول على نصيحة دقيقة.",
    fil: "Magandang tanong! Batay sa halimbawang datos, panatilihing mamasa-masa ang lupa (hindi baha), maglagay ng maliit na hati-hating dami ng pataba, at kumonsulta sa lokal na agricultural officer o magpa-soil test para sa eksaktong payo.",
  },
};
