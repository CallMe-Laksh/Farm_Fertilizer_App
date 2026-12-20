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
      kn: "ಮೆಕ್ಕೆಜೋಳ — ಹಳದಿಯಾಗುತ್ತಿರುವ ಎಲೆ ತುದಿ",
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
      kn: {
        language: "kn",
        crop_name: "ಮೆಕ್ಕೆಜೋಳ",
        issue_detected: "ಸಂಭಾವ್ಯ ಸಾರಜನಕ (Nitrogen) ಕೊರತೆ",
        recommended_fertilizer: "ಯೂರಿಯಾ (46% N) ಅಥವಾ ಚೆನ್ನಾಗಿ ಕಳಿತ ಎರೆಹುಳು ಗೊಬ್ಬರ",
        application_tip:
          "ತೇವಾಂಶವುಳ್ಳ ಮಣ್ಣಿನಲ್ಲಿ ಗಿಡದ ಕಾಂಡದಿಂದ 5–7 ಸೆಂ.ಮೀ ದೂರದಲ್ಲಿ ಯೂರಿಯಾವನ್ನು ಹಗುರವಾಗಿ ಹಾಕಿ, ನಂತರ ಸ್ವಲ್ಪ ನೀರು ಹಾಯಿಸಿ. ಕಾಳುಗಳು ನೇರವಾಗಿ ಎಲೆಗಳ ಮಧ್ಯಭಾಗದಲ್ಲಿ ಬೀಳದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.",
        simple_explanation:
          "ಹಳೆಯ ಕೆಳಗಿನ ಎಲೆಗಳು ತುದಿಯಿಂದ ಮಧ್ಯದ ನರದವರೆಗೆ V-ಆಕಾರದಲ್ಲಿ ಹಳದಿಯಾಗುತ್ತಿವೆ. ಬಲವಾದ ಹಸಿರು ಎಲೆಗಳು ಮತ್ತು ಉತ್ತಮ ತೆನೆಗಳಿಗಾಗಿ ಮೆಕ್ಕೆಜೋಳಕ್ಕೆ ಸಾರಜನಕ ಅಗತ್ಯವಿದೆ.",
      },
    },
  },
  {
    id: "tomato_yellowing",
    sampleImage: TOMATO_SAMPLE_SVG,
    sampleLabel: {
      en: "Tomato — Yellowing between veins",
      hi: "टमाटर — नसों के बीच पीलापन",
      kn: "ಟೊಮ್ಯಾಟೊ — ನರಗಳ ನಡುವೆ ಹಳದಿ ಬಣ್ಣ",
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
      kn: {
        language: "kn",
        crop_name: "ಟೊಮ್ಯಾಟೊ",
        issue_detected: "ಸಂಭಾವ್ಯ ಮೆಗ್ನೀಸಿಯಮ್ / ಸಾರಜನಕ ಕೊರತೆ",
        recommended_fertilizer: "ಸಮತೋಲಿತ NPK (19-19-19) + ಎಪ್ಸಮ್ ಸಾಲ್ಟ್ (ಮೆಗ್ನೀಸಿಯಮ್ ಸಲ್ಫೇಟ್)",
        application_tip:
          "ಸಂಜೆಯ ತಂಪಾದ ಸಮಯದಲ್ಲಿ ಬೇರಿನ ಬಳಿ ಸಮತೋಲಿತ NPK ಹಾಕಿ. ವೇಗದ ಚೇತರಿಕೆಗಾಗಿ 1 ಲೀಟರ್ ನೀರಿಗೆ 1 ಚಮಚ ಎಪ್ಸಮ್ ಸಾಲ್ಟ್ ಬೆರೆಸಿ ಎಲೆಗಳ ಮೇಲೆ ಒಮ್ಮೆ ಹಗುರವಾಗಿ ಸಿಂಪಡಿಸಿ.",
        simple_explanation:
          "ಎಲೆಯ ನರಗಳು ಹಸಿರಾಗಿಯೇ ಇದ್ದು ನಡುವಿನ ಭಾಗ ಹಳದಿಯಾದರೆ, ಗಿಡದಲ್ಲಿ ಮೆಗ್ನೀಸಿಯಮ್ ಅಥವಾ ಪೋಷಕಾಂಶಗಳ ಕೊರತೆ ಇರಬಹುದು. ಮಣ್ಣಿನಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ಗಮನಿಸಿ.",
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
    kn: "ಮಣ್ಣು ಸ್ವಲ್ಪ ತೇವವಾಗಿದ್ದಾಗ ಬೆಳಿಗ್ಗೆ ಬೇಗ ಅಥವಾ ಸಂಜೆಯ ತಂಪಾದ ಸಮಯದಲ್ಲಿ ಗೊಬ್ಬರ ಹಾಕಿ. ಮಧ್ಯಾಹ್ನದ ಬಿಸಿಲಿನಲ್ಲಿ ಅಥವಾ ಭಾರಿ ಮಳೆಯ ಮುಂಚೆ ಗೊಬ್ಬರ ಹಾಕಬೇಡಿ.",
  },
  organic_option: {
    en: "Good organic options include well-rotted farmyard manure (FYM), vermicompost, or neem cake mixed gently into the topsoil. For quick boost, compost tea or diluted liquid seaweed works well.",
    hi: "अच्छे जैविक विकल्पों में अच्छी सड़ी गोबर की खाद, वर्मीकम्पोस्ट या नीम खली शामिल हैं। इन्हें ऊपरी मिट्टी में हल्के से मिलाएं। जल्दी असर के लिए जीवामृत या कम्पोस्ट टी का उपयोग कर सकते हैं।",
    kn: "ಉತ್ತಮ ಸಾವಯವ ಆಯ್ಕೆಗಳಲ್ಲಿ ಚೆನ್ನಾಗಿ ಕಳಿತ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ, ಎರೆಹುಳು ಗೊಬ್ಬರ ಅಥವಾ ಬೇವಿನ ಹಿಂಡಿ ಸೇರಿವೆ. ಇವುಗಳನ್ನು ಮೇಲ್ಮಣ್ಣಿನಲ್ಲಿ ಹಗುರವಾಗಿ ಬೆರೆಸಿ. ತ್ವರಿತ ಪೋಷಣೆಗೆ ಕಾಂಪೋಸ್ಟ್ ದ್ರಾವಣ ಬಳಸಬಹುದು.",
  },
  dosage: {
    en: "Always start with a small, measured dose according to your crop age and packet instructions. Over-applying urea can burn roots and leaves. A soil test gives the exact dose for your field.",
    hi: "हमेशा फसल की उम्र और पैकेट पर लिखे निर्देश के अनुसार कम व मापी गई मात्रा ही डालें। अधिक यूरिया से जड़ें और पत्तियां झुलस सकती हैं। सटीक मात्रा के लिए मिट्टी जांच कराएं।",
    kn: "ಯಾವಾಗಲೂ ಬೆಳೆಯ ವಯಸ್ಸು ಮತ್ತು ಪ್ಯಾಕೆಟ್ ಮೇಲಿನ ಸೂಚನೆಯಂತೆ ಕಡಿಮೆ ಹಾಗೂ ಅಳತೆಯ ಪ್ರಮಾಣವನ್ನು ಮಾತ್ರ ಬಳಸಿ. ಹೆಚ್ಚು ಯೂರಿಯಾ ಹಾಕಿದರೆ ಬೇರುಗಳು ಮತ್ತು ಎಲೆಗಳು ಸುಡಬಹುದು. ನಿಖರ ಪ್ರಮಾಣಕ್ಕೆ ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ.",
  },
  watering: {
    en: "Give a light, gentle watering soon after applying dry fertilizer so nutrients move down to the roots. Avoid heavy flooding, which washes fertilizer away.",
    hi: "सूखी खाद डालने के तुरंत बाद हल्का पानी दें ताकि पोषक तत्व जड़ों तक पहुंच सकें। बहुत ज्यादा पानी न भरें, इससे खाद बह सकती है।",
    kn: "ಒಣ ಗೊಬ್ಬರ ಹಾಕಿದ ನಂತರ ಪೋಷಕಾಂಶಗಳು ಬೇರುಗಳಿಗೆ ತಲುಪಲು ಹಗುರವಾಗಿ ನೀರು ಹಾಯಿಸಿ. ಹೆಚ್ಚು ನೀರು ನಿಲ್ಲುವಂತೆ ಹಾಯಿಸಬೇಡಿ, ಇದರಿಂದ ಗೊಬ್ಬರ ಹರಿದುಹೋಗುತ್ತದೆ.",
  },
  fallback: {
    en: "Good question! Based on the mock demo data, keep soil moist (not waterlogged), apply small split doses of fertilizer, and check with your local agriculture officer or a soil test for exact farm advice.",
    hi: "अच्छा प्रश्न है! डेमो सलाह के अनुसार, मिट्टी में हल्की नमी रखें (जलभराव न हो), खाद थोड़ी-थोड़ी मात्रा में बांटकर डालें, और सटीक जानकारी के लिए स्थानीय कृषि अधिकारी या मिट्टी जांच की मदद लें।",
    kn: "ಒಳ್ಳೆಯ ಪ್ರಶ್ನೆ! ಡೆಮೊ ಸಲಹೆಯ ಪ್ರಕಾರ, ಮಣ್ಣಿನಲ್ಲಿ ಹಗುರವಾದ ತೇವಾಂಶ ಇರಲಿ (ನೀರು ನಿಲ್ಲದಿರಲಿ), ಗೊಬ್ಬರವನ್ನು ಕಡಿಮೆ ಪ್ರಮಾಣದಲ್ಲಿ ಹಂತ ಹಂತವಾಗಿ ಹಾಕಿ, ಮತ್ತು ನಿಖರ ಸಲಹೆಗಾಗಿ ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿ ಅಥವಾ ಮಣ್ಣಿನ ಪರೀಕ್ಷೆಯನ್ನು ಸಂಪರ್ಕಿಸಿ.",
  },
};
