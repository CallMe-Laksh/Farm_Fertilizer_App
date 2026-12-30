(function () {
  "use strict";

  const API_BASE_URL = "https://spruce-backend-b0f6d302.deployxa.online";
  const SHARE_SITE_URL = "https://spruceai.xyz/";
  const WEATHER_GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
  const WEATHER_FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
  const HISTORY_STORAGE_KEY = "crophelper_scan_history_v1";
  const MAX_HISTORY_ITEMS = 15;
  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
  const MIN_SPEECH_CONFIDENCE = 0.6;
  const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
  const SUPPORTED_LANGUAGES = new Set(["en", "hi", "ne", "ta", "ar", "fil"]);
  const MAX_HISTORY_TEXT = 2000;
  const MAX_QUESTION_LENGTH = 1000;
  const MAX_DIAGNOSIS_FIELD = 4000;
  const AI_REQUEST_TIMEOUT_MS = 75000;

  const VOICE_LANG = {
    en: "en-IN",
    hi: "hi-IN",
    ne: "ne-NP",
    ta: "ta-IN",
    ar: "ar-SA",
    fil: "fil-PH",
  };

  const VOICE_NAME_HINTS = {
    en: /english/i,
    hi: /hindi|हिंदी|हिन्दी/i,
    ne: /nepali|नेपाली/i,
    ta: /tamil|தமிழ்/i,
    ar: /arabic|العربية/i,
    fil: /filipino|tagalog/i,
    tl: /tagalog|filipino/i,
  };

  const VOICE_LANG_ALIASES = {
    fil: ["tl"],
  };

  const SpeechRecognitionApi =
    window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const hasSpeechSynthesis = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

  const state = {
    language: "en",
    activeTab: "check",
    selectedFile: null,
    previewDataUrl: "",
    lastDiagnosis: null,
    isAnalyzing: false,
    guideFilter: "all",
    guideSearch: "",
    history: [],
    activeSpeakBtn: null,
    activeRecognition: null,
    currentUtterance: null,
    speakStartTimer: null,
    cachedVoices: [],
    weather: null,
    weatherLoading: false,
    weatherStatusKey: "",
    weatherStatusType: "info",
    weatherRequestId: 0,
    photoReadToken: 0,
    photoReading: false,
    analysisToken: 0,
    statusKey: "",
    statusRaw: "",
    statusType: "error",
    statusSuggestGuide: false,
  };

  const PRIMARY_LANGS = new Set(["en", "hi"]);
  const EXTRA_LANG_LABELS = {
    ne: "NE +",
    ta: "TA +",
    ar: "AR +",
    fil: "FIL +",
  };

  const ERROR_CODE_KEYS = {
    image_too_small: "errImageTooSmall",
    image_too_dark: "errImageTooDark",
    image_too_bright: "errImageTooBright",
    image_blurry: "errImageBlurry",
    image_blank: "errImageBlank",
    image_too_large: "errImageTooLarge",
    unsupported_format: "errUnsupportedFormat",
    invalid_image: "errInvalidImage",
    empty_image: "errInvalidImage",
    rate_limited: "errRateLimited",
    quota_exceeded: "errQuotaExceeded",
    service_unavailable: "errServiceUnavailable",
  };

  const GUIDE_SUGGEST_CODES = new Set([
    "rate_limited",
    "quota_exceeded",
    "service_unavailable",
  ]);

  const el = {
    langButtons: document.querySelectorAll(".lang-btn[data-lang]"),
    moreLangBtn: document.getElementById("moreLangBtn"),
    moreLangLabel: document.getElementById("moreLangLabel"),
    moreLangMenu: document.getElementById("moreLangMenu"),
    moreLangItems: document.querySelectorAll(".lang-menu-item[data-lang]"),
    navTabs: document.querySelectorAll(".nav-tab[data-tab]"),
    panelCheck: document.getElementById("panelCheck"),
    panelGuide: document.getElementById("panelGuide"),
    panelHistory: document.getElementById("panelHistory"),
    photoInput: document.getElementById("photoInput"),
    photoLabel: document.querySelector('label[for="photoInput"]'),
    previewImage: document.getElementById("previewImage"),
    previewPlaceholder: document.getElementById("previewPlaceholder"),
    statusMessage: document.getElementById("statusMessage"),
    openGuideBtn: document.getElementById("openGuideBtn"),
    analyzeBtn: document.getElementById("analyzeBtn"),
    resultCard: document.getElementById("resultCard"),
    speakResultBtn: document.getElementById("speakResultBtn"),
    speakResultLabel: document.getElementById("speakResultLabel"),
    shareResultBtn: document.getElementById("shareResultBtn"),
    resultVoiceStatus: document.getElementById("resultVoiceStatus"),
    unclearImageBanner: document.getElementById("unclearImageBanner"),
    resCropName: document.getElementById("resCropName"),
    resIssueDetected: document.getElementById("resIssueDetected"),
    resFertilizer: document.getElementById("resFertilizer"),
    resApplicationTip: document.getElementById("resApplicationTip"),
    resSimpleExplanation: document.getElementById("resSimpleExplanation"),
    weatherPanel: document.getElementById("weatherPanel"),
    weatherLocateBtn: document.getElementById("weatherLocateBtn"),
    weatherSearchForm: document.getElementById("weatherSearchForm"),
    weatherCityInput: document.getElementById("weatherCityInput"),
    weatherCheckBtn: document.getElementById("weatherCheckBtn"),
    weatherStatus: document.getElementById("weatherStatus"),
    weatherResult: document.getElementById("weatherResult"),
    weatherAdvice: document.getElementById("weatherAdvice"),
    weatherPlace: document.getElementById("weatherPlace"),
    weatherDays: document.getElementById("weatherDays"),
    weatherFallback: document.getElementById("weatherFallback"),
    quickChips: document.getElementById("quickChips"),
    chatBox: document.getElementById("chatBox"),
    chatForm: document.getElementById("chatForm"),
    chatInput: document.getElementById("chatInput"),
    micBtn: document.getElementById("micBtn"),
    voiceStatus: document.getElementById("voiceStatus"),
    chatGuideBtn: document.getElementById("chatGuideBtn"),
    guideSearchInput: document.getElementById("guideSearchInput"),
    guideFilters: document.getElementById("guideFilters"),
    guideContent: document.getElementById("guideContent"),
    historyList: document.getElementById("historyList"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  };

  function t(key, lang) {
    const dict = TRANSLATIONS[lang || state.language] || TRANSLATIONS.en;
    return dict[key] || TRANSLATIONS.en[key] || key;
  }

  function createSpeakerIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const poly = document.createElementNS(ns, "polygon");
    poly.setAttribute("points", "11 5 6 9 2 9 2 15 6 15 11 19 11 5");
    svg.appendChild(poly);

    const path1 = document.createElementNS(ns, "path");
    path1.setAttribute("d", "M15.54 8.46a5 5 0 0 1 0 7.07");
    svg.appendChild(path1);

    return svg;
  }

  function createWhatsAppIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const path1 = document.createElementNS(ns, "path");
    path1.setAttribute("d", "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z");
    svg.appendChild(path1);

    const path2 = document.createElementNS(ns, "path");
    path2.setAttribute("d", "M9.5 9.2c.3 1.4 1.2 2.8 2.4 3.9 1.1 1 2.2 1.6 3.1 1.8.4.1.8-.1 1-.5l.3-.5c.1-.3 0-.6-.2-.8l-1.3-.9c-.2-.1-.5-.1-.7 0l-.5.4c-.2.1-.5.1-.7 0a7.6 7.6 0 0 1-2.1-2.1c-.1-.2-.1-.5 0-.7l.4-.5c.1-.2.1-.5 0-.7l-.9-1.3c-.2-.2-.5-.3-.8-.2l-.5.3c-.4.2-.6.6-.5 1z");
    svg.appendChild(path2);

    return svg;
  }

  function buildWhatsAppShareUrl(text) {
    const shareText = `${(text || "").trim()}\n\n${SHARE_SITE_URL}`;
    return `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  }

  function setSpeakButtonState(btn, isSpeaking) {
    if (!btn) return;
    btn.classList.toggle("speaking", isSpeaking);
    btn.setAttribute("aria-pressed", String(isSpeaking));
    if (btn === el.speakResultBtn) {
      btn.setAttribute("aria-label", isSpeaking ? t("stopAudioBtn") : t("speakResultLabel"));
    }
    const labelEl = btn.querySelector("[data-speak-label]") || (btn === el.speakResultBtn ? el.speakResultLabel : null);
    if (labelEl) {
      labelEl.textContent = isSpeaking ? t("stopAudioBtn") : t("listenBtn");
    }
  }

  function clearSpeakStartTimer() {
    if (state.speakStartTimer) {
      window.clearTimeout(state.speakStartTimer);
      state.speakStartTimer = null;
    }
  }

  function stopSpeaking() {
    clearSpeakStartTimer();
    if (hasSpeechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
      }
    }
    state.currentUtterance = null;
    if (state.activeSpeakBtn) {
      setSpeakButtonState(state.activeSpeakBtn, false);
      state.activeSpeakBtn = null;
    }
  }

  function normalizeLang(lang) {
    return String(lang || "").toLowerCase().replace(/_/g, "-");
  }

  function getAvailableVoices() {
    if (!hasSpeechSynthesis) return [];
    const voices = window.speechSynthesis.getVoices() || [];
    if (voices.length) {
      state.cachedVoices = voices;
      return voices;
    }
    return state.cachedVoices || [];
  }

  function pickVoice(langTag) {
    const voices = getAvailableVoices();
    const target = normalizeLang(langTag);
    const base = target.split("-")[0];
    const bases = [base].concat(VOICE_LANG_ALIASES[base] || []);
    const exact = voices.find((v) => normalizeLang(v.lang) === target);
    if (exact) return exact;
    const sameLanguage = voices.find((v) => bases.includes(normalizeLang(v.lang).split("-")[0]));
    if (sameLanguage) return sameLanguage;
    const hints = bases.map((b) => VOICE_NAME_HINTS[b]).filter(Boolean);
    const hinted = voices.find((v) => hints.some((hint) => hint.test(v.name || "")));
    return hinted || null;
  }

  function getVoiceStatusTarget(triggerBtn) {
    return triggerBtn === el.speakResultBtn ? el.resultVoiceStatus : el.voiceStatus;
  }

  function showTtsStatus(message, type, triggerBtn) {
    showVoiceStatus(message, type, getVoiceStatusTarget(triggerBtn));
  }

  function speakText(text, triggerBtn, language) {
    if (!hasSpeechSynthesis) {
      showTtsStatus(t("ttsUnsupported"), "warn", triggerBtn);
      return;
    }
    const clean = (text || "").trim();
    if (!clean) return;

    if (state.activeSpeakBtn && state.activeSpeakBtn === triggerBtn) {
      stopSpeaking();
      return;
    }

    stopSpeaking();

    const speechLanguage = language || state.language;
    const langTag = VOICE_LANG[speechLanguage] || "en-IN";
    const voices = getAvailableVoices();
    const voice = pickVoice(langTag);
    const statusTarget = getVoiceStatusTarget(triggerBtn);
    setVoiceStatusNode(statusTarget, "");

    if (voices.length > 0 && !voice) {
      showTtsStatus(t("ttsVoiceMissing"), "warn", triggerBtn);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = langTag;
    utterance.rate = 0.95;

    if (voice) {
      utterance.voice = voice;
    }

    state.currentUtterance = utterance;
    state.activeSpeakBtn = triggerBtn || null;
    if (triggerBtn) {
      setSpeakButtonState(triggerBtn, true);
    }

    let started = false;
    const startedAt = Date.now();

    const resetSpeakState = () => {
      clearSpeakStartTimer();
      if (state.currentUtterance === utterance) {
        state.currentUtterance = null;
      }
      if (state.activeSpeakBtn === triggerBtn) {
        setSpeakButtonState(triggerBtn, false);
        state.activeSpeakBtn = null;
      }
    };

    if (triggerBtn) {
      state.speakStartTimer = window.setTimeout(() => {
        if (!started && state.currentUtterance === utterance && state.activeSpeakBtn === triggerBtn) {
          try {
            window.speechSynthesis.cancel();
          } catch {
          }
          resetSpeakState();
          showTtsStatus(t("ttsPlaybackFailed"), "warn", triggerBtn);
        }
      }, 2500);
    }

    utterance.onstart = () => {
      if (state.currentUtterance !== utterance) return;
      started = true;
      clearSpeakStartTimer();
    };

    utterance.onend = () => {
      if (state.currentUtterance !== utterance) return;
      const endedTooFast = !started || (clean.length >= 20 && Date.now() - startedAt < 450);
      resetSpeakState();
      if (endedTooFast) {
        showTtsStatus(t("ttsVoiceMissing"), "warn", triggerBtn);
      }
    };

    utterance.onerror = (event) => {
      if (state.currentUtterance !== utterance) return;
      resetSpeakState();
      const err = event && event.error ? event.error : "";
      if (err === "canceled" || err === "interrupted") return;
      showTtsStatus(t("ttsPlaybackFailed"), "warn", triggerBtn);
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      resetSpeakState();
      showTtsStatus(t("ttsPlaybackFailed"), "warn", triggerBtn);
    }
  }

  function setVoiceStatusNode(node, message, type = "info") {
    if (!node) return;
    if (!message) {
      node.textContent = "";
      node.classList.add("hidden");
      node.classList.remove("warn", "error");
      return;
    }
    node.textContent = message;
    node.classList.remove("hidden", "warn", "error");
    if (type === "warn") {
      node.classList.add("warn");
    } else if (type === "error") {
      node.classList.add("error");
    }
  }

  function showVoiceStatus(message, type = "info", target) {
    if (!message) {
      clearVoiceStatus();
      return;
    }
    setVoiceStatusNode(target || el.voiceStatus, message, type);
  }

  function clearVoiceStatus() {
    setVoiceStatusNode(el.voiceStatus, "");
    setVoiceStatusNode(el.resultVoiceStatus, "");
  }

  function setMicListeningUi(isListening) {
    el.micBtn.classList.toggle("listening", isListening);
    el.micBtn.setAttribute("aria-pressed", String(isListening));
    const label = isListening ? t("micStopLabel") : t("micStartLabel");
    el.micBtn.setAttribute("aria-label", label);
    el.micBtn.setAttribute("title", label);
  }

  function stopListening() {
    if (state.activeRecognition) {
      const rec = state.activeRecognition;
      state.activeRecognition = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      rec.onnomatch = null;
      try {
        rec.abort();
      } catch {
      }
    }
    setMicListeningUi(false);
  }

  function startListening() {
    if (!SpeechRecognitionApi) return;

    stopSpeaking();
    stopListening();
    clearVoiceStatus();
    el.chatGuideBtn.classList.add("hidden");

    const recognition = new SpeechRecognitionApi();
    state.activeRecognition = recognition;
    recognition.lang = VOICE_LANG[state.language] || "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;

    recognition.onresult = (event) => {
      if (state.activeRecognition !== recognition) return;
      const resultList = event.results && event.results[0];
      const top = resultList && resultList[0];
      const transcript = top && top.transcript ? top.transcript.trim() : "";
      const confidence = top && typeof top.confidence === "number" ? top.confidence : 0;

      state.activeRecognition = null;
      setMicListeningUi(false);

      if (!transcript) {
        showVoiceStatus(t("voiceNoSpeech"), "warn");
        return;
      }

      const isLowConfidence = confidence > 0 && confidence < MIN_SPEECH_CONFIDENCE;
      const isTooShort = transcript.length < 2;

      el.chatInput.value = transcript;

      if (isLowConfidence || isTooShort) {
        showVoiceStatus(t("voiceUnclear"), "warn");
        el.chatInput.focus();
        return;
      }

      clearVoiceStatus();
      askHelper(transcript);
      el.chatInput.value = "";
    };

    recognition.onnomatch = () => {
      if (state.activeRecognition !== recognition) return;
      state.activeRecognition = null;
      setMicListeningUi(false);
      showVoiceStatus(t("voiceUnclear"), "warn");
      el.chatInput.focus();
    };

    recognition.onerror = (event) => {
      if (state.activeRecognition !== recognition) return;
      state.activeRecognition = null;
      setMicListeningUi(false);

      const err = event && event.error ? event.error : "";
      if (err === "aborted") {
        clearVoiceStatus();
        return;
      }
      if (err === "no-speech") {
        showVoiceStatus(t("voiceNoSpeech"), "warn");
        return;
      }
      if (err === "audio-capture") {
        showVoiceStatus(t("voiceNoMic"), "error");
        return;
      }
      if (err === "not-allowed" || err === "service-not-allowed") {
        showVoiceStatus(t("voicePermissionDenied"), "error");
        return;
      }
      if (err === "language-not-supported") {
        showVoiceStatus(t("voiceLangUnsupported"), "error");
        return;
      }
      if (err === "network") {
        showVoiceStatus(t("voiceNetworkError"), "error");
        return;
      }
      showVoiceStatus(t("voiceGenericError"), "warn");
    };

    recognition.onend = () => {
      if (state.activeRecognition === recognition) {
        state.activeRecognition = null;
        setMicListeningUi(false);
        showVoiceStatus(t("voiceNoSpeech"), "warn");
      }
    };

    setMicListeningUi(true);
    showVoiceStatus(t("voiceListening"), "info");

    try {
      recognition.start();
    } catch {
      state.activeRecognition = null;
      setMicListeningUi(false);
      showVoiceStatus(t("voiceGenericError"), "error");
    }
  }

  function mapBackendError(status, payload, fallbackMessage) {
    const code = payload && typeof payload.error_code === "string" ? payload.error_code : "";
    if (code && ERROR_CODE_KEYS[code]) {
      const key = ERROR_CODE_KEYS[code];
      return {
        key,
        message: t(key),
        suggestGuide: GUIDE_SUGGEST_CODES.has(code),
      };
    }
    if (status === 429) {
      return { key: "errRateLimited", message: t("errRateLimited"), suggestGuide: true };
    }
    if (status === 413) {
      return { key: "errImageTooLarge", message: t("errImageTooLarge"), suggestGuide: false };
    }
    if (status === 415) {
      return { key: "errUnsupportedFormat", message: t("errUnsupportedFormat"), suggestGuide: false };
    }
    if (status === 502 || status === 503) {
      return { key: "errServiceUnavailable", message: t("errServiceUnavailable"), suggestGuide: true };
    }
    const detail = payload && typeof payload.detail === "string" ? payload.detail.trim() : "";
    const fallback = fallbackMessage || t("errServiceUnavailable");
    return {
      key: detail ? "" : "errServiceUnavailable",
      message: detail || fallback,
      suggestGuide: false,
    };
  }

  function closeMoreLangMenu() {
    el.moreLangMenu.classList.add("hidden");
    el.moreLangBtn.setAttribute("aria-expanded", "false");
  }

  function switchTab(tabName) {
    stopSpeaking();
    stopListening();
    state.activeTab = tabName;

    el.panelCheck.classList.toggle("hidden", tabName !== "check");
    el.panelGuide.classList.toggle("hidden", tabName !== "guide");
    el.panelHistory.classList.toggle("hidden", tabName !== "history");

    el.navTabs.forEach((btn) => {
      const active = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (tabName === "guide") {
      renderFertilizerGuide();
    } else if (tabName === "history") {
      renderHistory();
    }

    window.scrollTo(0, 0);
  }

  function applyTranslations() {
    stopSpeaking();
    stopListening();
    clearVoiceStatus();
    document.documentElement.lang = state.language;
    document.documentElement.dir = state.language === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (key === "analyzeBtn" && state.isAnalyzing) {
        node.textContent = t("analyzingBtn");
      } else {
        node.textContent = t(key);
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const key = node.getAttribute("data-i18n-placeholder");
      node.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
      node.setAttribute("aria-label", t(node.getAttribute("data-i18n-aria-label")));
    });

    document.querySelectorAll("[data-i18n-title]").forEach((node) => {
      node.setAttribute("title", t(node.getAttribute("data-i18n-title")));
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((node) => {
      node.setAttribute("alt", t(node.getAttribute("data-i18n-alt")));
    });

    el.speakResultBtn.setAttribute("aria-label", t("speakResultLabel"));
    setSpeakButtonState(el.speakResultBtn, false);
    setMicListeningUi(false);

    document.querySelectorAll("[data-speak-label]").forEach((node) => {
      node.textContent = t("listenBtn");
    });
    document.querySelectorAll("[data-share-label]").forEach((node) => {
      node.textContent = t("shareWhatsappShort");
    });
    renderWeather();
    updateShareResultLink();
    renderStatus();
    el.chatBox.querySelectorAll('.chat-msg[data-role="thinking"] .chat-msg-text').forEach((node) => {
      node.textContent = t("thinkingMsg");
    });
    el.chatBox.querySelectorAll('.chat-msg[data-role="error"][data-error-key] .chat-msg-text').forEach((node) => {
      const key = node.parentElement.getAttribute("data-error-key");
      if (key) node.textContent = t(key);
    });

    el.langButtons.forEach((btn) => {
      const isActive = btn.getAttribute("data-lang") === state.language;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    const isExtraActive = !PRIMARY_LANGS.has(state.language);
    el.moreLangBtn.classList.toggle("active", isExtraActive);
    el.moreLangBtn.classList.toggle("has-extra", isExtraActive);
    el.moreLangLabel.textContent = isExtraActive
      ? (EXTRA_LANG_LABELS[state.language] || "+")
      : "+";

    el.moreLangItems.forEach((item) => {
      const isActive = item.getAttribute("data-lang") === state.language;
      item.classList.toggle("active", isActive);
    });

    const welcomeNode = el.chatBox.querySelector('[data-role="welcome"] .chat-msg-text');
    if (welcomeNode && el.chatBox.children.length === 1) {
      welcomeNode.textContent = t("chatWelcome");
    }

    renderFertilizerGuide();
    renderHistory();
  }

  function renderStatus() {
    const message = state.statusRaw || (state.statusKey ? t(state.statusKey) : "");
    if (!message) {
      el.statusMessage.textContent = "";
      el.statusMessage.classList.add("hidden");
      el.statusMessage.classList.remove("info");
      el.openGuideBtn.classList.add("hidden");
      return;
    }
    el.statusMessage.textContent = message;
    el.statusMessage.classList.remove("hidden", "info");
    if (state.statusType === "info") {
      el.statusMessage.classList.add("info");
    }
    el.openGuideBtn.classList.toggle("hidden", !state.statusSuggestGuide);
  }

  function showStatus(key, type = "error", suggestGuide = false, rawText = "") {
    state.statusKey = key || "";
    state.statusRaw = rawText || "";
    state.statusType = type;
    state.statusSuggestGuide = Boolean(suggestGuide);
    renderStatus();
  }

  function clearStatus() {
    state.statusKey = "";
    state.statusRaw = "";
    state.statusType = "error";
    state.statusSuggestGuide = false;
    renderStatus();
  }

  function setPreview(src) {
    state.previewDataUrl = src;
    el.previewImage.src = src;
    el.previewImage.classList.remove("hidden");
    el.previewPlaceholder.classList.add("hidden");
  }

  function clearPreview() {
    state.previewDataUrl = "";
    el.previewImage.classList.add("hidden");
    el.previewImage.removeAttribute("src");
    el.previewPlaceholder.classList.remove("hidden");
  }

  function resetPhotoInput() {
    try {
      el.photoInput.value = "";
    } catch {
    }
  }

  function syncPhotoControls() {
    const locked = state.isAnalyzing || state.photoReading;
    el.analyzeBtn.disabled = locked;
    el.photoInput.disabled = locked;
    el.photoLabel.classList.toggle("disabled", locked);
    el.photoLabel.setAttribute("aria-disabled", String(locked));
  }

  function setAnalyzingState(isLoading) {
    state.isAnalyzing = isLoading;
    syncPhotoControls();

    const labelSpan = el.analyzeBtn.querySelector(".btn-label");
    if (labelSpan) {
      labelSpan.textContent = isLoading ? t("analyzingBtn") : t("analyzeBtn");
    }
  }

  function endSentence(value) {
    const text = String(value || "").trim();
    if (!text) return "";
    return /[.!?।؟]$/.test(text) ? text : `${text}.`;
  }

  function buildDiagnosisSpeechText(data) {
    const language = data.language || state.language;
    const parts = [];
    if (data.is_image_clear === false) {
      parts.push(t("unclearImageBanner", language));
    }
    if (data.crop_name) {
      parts.push(`${t("labelCropName", language)}: ${endSentence(data.crop_name)}`);
    }
    if (data.issue_detected) {
      parts.push(`${t("labelIssueDetected", language)}: ${endSentence(data.issue_detected)}`);
    }
    if (data.recommended_fertilizer) {
      parts.push(`${t("labelRecommendedFertilizer", language)}: ${endSentence(data.recommended_fertilizer)}`);
    }
    if (data.application_tip) {
      parts.push(`${t("labelApplicationTip", language)}: ${endSentence(data.application_tip)}`);
    }
    const weatherAdvice = getWeatherAdvice(state.weather, language);
    if (weatherAdvice && weatherAdvice.text) {
      parts.push(weatherAdvice.text);
    }
    if (data.simple_explanation) {
      parts.push(data.simple_explanation);
    }
    return parts.join(" ");
  }

  function buildDiagnosisShareText(data) {
    const language = data.language || state.language;
    const parts = [`${t("resultTitle", language)} — Spruce`];
    if (data.is_image_clear === false) {
      parts.push(t("unclearImageBanner", language));
    }
    if (data.crop_name) {
      parts.push(`${t("labelCropName", language)}: ${data.crop_name}`);
    }
    if (data.issue_detected) {
      parts.push(`${t("labelIssueDetected", language)}: ${data.issue_detected}`);
    }
    if (data.recommended_fertilizer) {
      parts.push(`${t("labelRecommendedFertilizer", language)}: ${data.recommended_fertilizer}`);
    }
    if (data.application_tip) {
      parts.push(`${t("labelApplicationTip", language)}: ${data.application_tip}`);
    }
    const weatherAdvice = getWeatherAdvice(state.weather, language);
    if (weatherAdvice && weatherAdvice.text) {
      parts.push(`${t("weatherTitle", language)}: ${weatherAdvice.text}`);
    }
    if (data.simple_explanation) {
      parts.push(data.simple_explanation);
    }
    parts.push(t("footerNote", language));
    return parts.join("\n");
  }

  function updateShareResultLink() {
    if (!el.shareResultBtn) return;
    const shareText = state.lastDiagnosis
      ? buildDiagnosisShareText(state.lastDiagnosis)
      : `${t("resultTitle")} — Spruce\n${t("footerNote")}`;
    el.shareResultBtn.href = buildWhatsAppShareUrl(shareText);
  }

  function formatTemplate(template, vars) {
    return String(template || "").replace(/\{(\w+)\}/g, (match, key) => {
      return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : match;
    });
  }

  function hasNumericValue(value) {
    if (typeof value === "number") return Number.isFinite(value);
    if (typeof value === "string" && value.trim() !== "") return Number.isFinite(Number(value));
    return false;
  }

  function toFiniteNumber(value, fallback = 0) {
    return hasNumericValue(value) ? Number(value) : fallback;
  }

  function clampNumber(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function formatRainAmount(amount) {
    const value = Math.max(0, toFiniteNumber(amount, 0));
    if (value >= 10) return String(Math.round(value));
    const rounded = Math.round(value * 10) / 10;
    if (rounded === 0 && value > 0) return "<0.1";
    return String(rounded);
  }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      return await fetch(url, Object.assign({}, options || {}, controller ? { signal: controller.signal } : {}));
    } finally {
      if (timer) {
        window.clearTimeout(timer);
      }
    }
  }

  async function fetchJsonWithTimeout(url, timeoutMs) {
    const response = await fetchWithTimeout(url, {}, timeoutMs);
    if (!response.ok) {
      throw new Error("request_failed");
    }
    return await response.json();
  }

  function buildHourlyIndex(hourly) {
    const times = hourly && Array.isArray(hourly.time) ? hourly.time : [];
    const index = {};
    times.forEach((time, position) => {
      if (typeof time !== "string" || time.length < 13) return;
      const date = time.slice(0, 10);
      const hour = parseInt(time.slice(11, 13), 10);
      if (Number.isNaN(hour)) return;
      if (!index[date]) index[date] = {};
      index[date][hour] = position;
    });
    return index;
  }

  function evaluateWeatherWindow(hourly, hourIndex, date, windowName) {
    const bounds = windowName === "morning" ? [6, 10] : [16, 20];
    const startHour = bounds[0];
    const endHour = bounds[1];
    const rainEndHour = Math.min(endHour + 3, 23);
    const dayIndex = hourIndex[date] || {};
    const temperatures = Array.isArray(hourly.temperature_2m) ? hourly.temperature_2m : [];
    const precipProb = Array.isArray(hourly.precipitation_probability) ? hourly.precipitation_probability : [];
    const precip = Array.isArray(hourly.precipitation) ? hourly.precipitation : [];
    const wind = Array.isArray(hourly.wind_speed_10m) ? hourly.wind_speed_10m : [];

    let tempMax = -Infinity;
    let windMax = 0;
    let rainProbMax = 0;
    let rainSum = 0;
    let usableWindowHours = 0;

    for (let hour = startHour; hour <= rainEndHour; hour += 1) {
      const position = dayIndex[hour];
      if (typeof position !== "number") continue;
      const hasMetrics =
        hasNumericValue(temperatures[position]) ||
        hasNumericValue(wind[position]) ||
        hasNumericValue(precipProb[position]) ||
        hasNumericValue(precip[position]);
      if (!hasMetrics) continue;
      if (hour <= endHour) {
        usableWindowHours += 1;
        tempMax = Math.max(tempMax, toFiniteNumber(temperatures[position], -Infinity));
        windMax = Math.max(windMax, toFiniteNumber(wind[position], 0));
      }
      rainProbMax = Math.max(rainProbMax, toFiniteNumber(precipProb[position], 0));
      rainSum += Math.max(0, toFiniteNumber(precip[position], 0));
    }

    if (!Number.isFinite(tempMax)) tempMax = 0;

    const roundedTemp = Math.round(tempMax);
    const roundedWind = Math.round(windMax);
    const roundedProb = Math.round(clampNumber(rainProbMax, 0, 100));
    const roundedRainSum = Math.round(rainSum * 10) / 10;
    const rainLevel = roundedProb >= 65 || roundedRainSum >= 4 ? 2 : roundedProb >= 35 || roundedRainSum >= 1 ? 1 : 0;
    const windLevel = roundedWind >= 25 ? 2 : roundedWind >= 18 ? 1 : 0;
    const heatLevel = roundedTemp >= 40 ? 2 : roundedTemp >= 36 ? 1 : 0;

    return {
      window: windowName,
      valid: usableWindowHours > 0,
      rain: rainLevel,
      wind: windLevel,
      heat: heatLevel,
      penalty: rainLevel * rainLevel + windLevel * windLevel + heatLevel * heatLevel,
      tempMax,
      windMax,
      rainProbMax,
      rainSum,
    };
  }

  function parseWeatherForecast(payload, meta) {
    const daily = payload && typeof payload === "object" && payload.daily ? payload.daily : {};
    const hourly = payload && typeof payload === "object" && payload.hourly ? payload.hourly : {};
    const rawDates = Array.isArray(daily.time) ? daily.time.slice(0, 3) : [];
    const hourIndex = buildHourlyIndex(hourly);
    const days = rawDates
      .map((date, position) => {
        if (typeof date !== "string" || !date.trim()) return null;
        const slots = ["morning", "evening"]
          .map((windowName) => evaluateWeatherWindow(hourly, hourIndex, date, windowName))
          .filter((slot) => slot.valid);
        return {
          date: date.trim(),
          tempMax: Math.round(toFiniteNumber(daily.temperature_2m_max && daily.temperature_2m_max[position], 0)),
          tempMin: Math.round(toFiniteNumber(daily.temperature_2m_min && daily.temperature_2m_min[position], 0)),
          rainProb: Math.round(
            clampNumber(toFiniteNumber(daily.precipitation_probability_max && daily.precipitation_probability_max[position], 0), 0, 100)
          ),
          rainSum: Math.max(0, toFiniteNumber(daily.precipitation_sum && daily.precipitation_sum[position], 0)),
          windMax: Math.round(
            Math.max(0, toFiniteNumber(daily.wind_speed_10m_max && daily.wind_speed_10m_max[position], 0))
          ),
          slots,
        };
      })
      .filter(Boolean);
    if (!days.length || !days.some((day) => day.slots.length > 0)) {
      throw new Error("invalid_forecast");
    }
    return {
      placeName: meta && meta.placeName ? meta.placeName : "",
      placeKey: meta && meta.placeKey ? meta.placeKey : "",
      latitude: toFiniteNumber(meta && meta.latitude, 0),
      longitude: toFiniteNumber(meta && meta.longitude, 0),
      days,
      fetchedAt: Date.now(),
    };
  }

  function fetchWeatherForecast(latitude, longitude) {
    const lat = Number(latitude);
    const lon = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return Promise.reject(new Error("invalid_coordinates"));
    }
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max",
      hourly: "temperature_2m,precipitation_probability,precipitation,wind_speed_10m",
      timezone: "auto",
      forecast_days: "3",
    });
    return fetchJsonWithTimeout(`${WEATHER_FORECAST_URL}?${params.toString()}`, 12000);
  }

  function buildWeatherPlaceName(place) {
    const parts = [];
    [place && place.name, place && place.admin1, place && place.country].forEach((part) => {
      const value = typeof part === "string" ? part.trim() : "";
      if (value && !parts.includes(value)) parts.push(value);
    });
    return parts.join(", ");
  }

  function getWeatherDayName(dateStr, dayIndex, language) {
    const lang = language || state.language;
    if (dayIndex === 0) return t("weatherDayToday", lang);
    if (dayIndex === 1) return t("weatherDayTomorrow", lang);
    try {
      const date = new Date(`${dateStr}T12:00:00`);
      if (!Number.isNaN(date.getTime())) {
        const names = t("weatherWeekdays", lang).split(",");
        const name = names[date.getDay()];
        if (name && name.trim()) return name.trim();
      }
    } catch {
    }
    return dateStr;
  }

  function pickBestWeatherSlot(weather) {
    let best = null;
    if (!weather || !Array.isArray(weather.days)) return null;
    weather.days.forEach((day, dayIndex) => {
      (day.slots || []).forEach((slot) => {
        if (!best || slot.penalty < best.slot.penalty) {
          best = { dayIndex, slot, date: day.date };
        }
      });
    });
    return best;
  }

  function getWeatherAdvice(weather, language) {
    const lang = language || state.language;
    const best = pickBestWeatherSlot(weather);
    if (!best || !best.slot) return null;
    const slot = best.slot;
    const worst = Math.max(slot.rain, slot.wind, slot.heat);
    if (worst === 2) {
      let key = "weatherAdviceWaitRain";
      if (slot.rain === 2) key = "weatherAdviceWaitRain";
      else if (slot.wind === 2) key = "weatherAdviceWaitWind";
      else key = "weatherAdviceWaitHeat";
      return { text: t(key, lang), level: "wait" };
    }
    const dayName = getWeatherDayName(best.date, best.dayIndex, lang);
    const windowKey = slot.window === "morning" ? "weatherWindowMorning" : "weatherWindowEvening";
    const vars = { day: dayName, window: t(windowKey, lang) };
    if (worst === 1) {
      let reasonKey = "weatherReasonHeat";
      if (slot.rain === 1) reasonKey = "weatherReasonRain";
      else if (slot.wind === 1) reasonKey = "weatherReasonWind";
      vars.reason = t(reasonKey, lang);
      return { text: formatTemplate(t("weatherAdviceCaution", lang), vars), level: "caution" };
    }
    return { text: formatTemplate(t("weatherAdviceGood", lang), vars), level: "good" };
  }

  function getWeatherPlaceLabel(weather, language) {
    if (!weather) return "";
    if (weather.placeName) return weather.placeName;
    return t(weather.placeKey || "weatherYourLocation", language || state.language);
  }

  function setWeatherStatus(key, type) {
    state.weatherStatusKey = key || "";
    state.weatherStatusType = type || "info";
  }

  function renderWeather() {
    if (!el.weatherResult) return;
    const weather = state.weather;

    el.weatherLocateBtn.disabled = state.weatherLoading;
    el.weatherCheckBtn.disabled = state.weatherLoading;
    el.weatherLocateBtn.setAttribute("aria-busy", String(state.weatherLoading));
    el.weatherCheckBtn.setAttribute("aria-busy", String(state.weatherLoading));

    if (state.weatherStatusKey) {
      setVoiceStatusNode(el.weatherStatus, t(state.weatherStatusKey), state.weatherStatusType);
    } else {
      setVoiceStatusNode(el.weatherStatus, "");
    }

    el.weatherFallback.classList.toggle("hidden", Boolean(weather));
    el.weatherResult.classList.toggle("hidden", !weather);

    if (!weather) {
      el.weatherAdvice.textContent = "";
      el.weatherAdvice.classList.remove("caution", "wait");
      el.weatherPlace.textContent = "";
      el.weatherDays.innerHTML = "";
      return;
    }

    const advice = getWeatherAdvice(weather, state.language);
    el.weatherAdvice.textContent = advice ? advice.text : "";
    el.weatherAdvice.classList.toggle("caution", Boolean(advice && advice.level === "caution"));
    el.weatherAdvice.classList.toggle("wait", Boolean(advice && advice.level === "wait"));
    el.weatherPlace.textContent = getWeatherPlaceLabel(weather, state.language);
    el.weatherDays.innerHTML = "";

    weather.days.forEach((day, position) => {
      const row = document.createElement("div");
      row.className = "weather-day";

      const head = document.createElement("div");
      head.className = "weather-day-head";

      const name = document.createElement("span");
      name.className = "weather-day-name";
      name.textContent = getWeatherDayName(day.date, position, state.language);

      const temp = document.createElement("span");
      temp.className = "weather-day-temp";
      temp.setAttribute("dir", "ltr");
      temp.textContent = `${day.tempMax}° / ${day.tempMin}°`;

      head.appendChild(name);
      head.appendChild(temp);

      const meta = document.createElement("div");
      meta.className = "weather-day-meta";

      const rain = document.createElement("span");
      rain.className = "weather-day-item";
      const rainLabel = document.createElement("span");
      rainLabel.className = "weather-meta-label";
      rainLabel.textContent = `${t("weatherRainLabel")}: `;
      rain.appendChild(rainLabel);
      const rainValue = document.createElement("span");
      rainValue.className = "weather-day-value";
      rainValue.setAttribute("dir", "ltr");
      rainValue.textContent = `${day.rainProb}% · ${formatRainAmount(day.rainSum)} mm`;
      rain.appendChild(rainValue);

      const wind = document.createElement("span");
      wind.className = "weather-day-item";
      const windLabel = document.createElement("span");
      windLabel.className = "weather-meta-label";
      windLabel.textContent = `${t("weatherWindLabel")}: `;
      wind.appendChild(windLabel);
      const windValue = document.createElement("span");
      windValue.className = "weather-day-value";
      windValue.setAttribute("dir", "ltr");
      windValue.textContent = `${day.windMax} km/h`;
      wind.appendChild(windValue);

      meta.appendChild(rain);
      meta.appendChild(wind);

      row.appendChild(head);
      row.appendChild(meta);
      el.weatherDays.appendChild(row);
    });
  }

  async function checkWeatherForCity(rawQuery) {
    const query = (rawQuery || "").trim();
    const requestId = ++state.weatherRequestId;
    if (!query) {
      state.weatherLoading = false;
      setWeatherStatus("weatherEnterCity", "warn");
      renderWeather();
      el.weatherCityInput.focus();
      return;
    }

    state.weather = null;
    state.weatherLoading = true;
    setWeatherStatus("weatherLoading", "info");
    renderWeather();
    updateShareResultLink();

    try {
      const geocodeParams = new URLSearchParams({
        name: query,
        count: "1",
        language: state.language,
        format: "json",
      });
      const geocode = await fetchJsonWithTimeout(`${WEATHER_GEOCODE_URL}?${geocodeParams.toString()}`, 10000);
      if (requestId !== state.weatherRequestId) return;

      const place = geocode && Array.isArray(geocode.results) && geocode.results.length ? geocode.results[0] : null;
      if (!place) {
        state.weatherLoading = false;
        setWeatherStatus("weatherCityNotFound", "warn");
        renderWeather();
        return;
      }

      const forecast = await fetchWeatherForecast(place.latitude, place.longitude);
      if (requestId !== state.weatherRequestId) return;

      state.weather = parseWeatherForecast(forecast, {
        placeName: buildWeatherPlaceName(place),
        placeKey: "weatherYourLocation",
        latitude: place.latitude,
        longitude: place.longitude,
      });
      state.weatherLoading = false;
      setWeatherStatus("", "info");
      renderWeather();
      updateShareResultLink();
    } catch {
      if (requestId !== state.weatherRequestId) return;
      state.weatherLoading = false;
      setWeatherStatus("weatherError", "error");
      renderWeather();
    }
  }

  function checkWeatherForLocation() {
    const requestId = ++state.weatherRequestId;
    if (!navigator.geolocation) {
      state.weather = null;
      state.weatherLoading = false;
      setWeatherStatus("weatherGeoUnsupported", "warn");
      renderWeather();
      updateShareResultLink();
      return;
    }

    state.weather = null;
    state.weatherLoading = true;
    setWeatherStatus("weatherLoading", "info");
    renderWeather();
    updateShareResultLink();

    const onSuccess = async (position) => {
      if (requestId !== state.weatherRequestId) return;
      try {
        const coords = position && position.coords ? position.coords : {};
        const forecast = await fetchWeatherForecast(coords.latitude, coords.longitude);
        if (requestId !== state.weatherRequestId) return;

        state.weather = parseWeatherForecast(forecast, {
          placeName: "",
          placeKey: "weatherYourLocation",
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        state.weatherLoading = false;
        setWeatherStatus("", "info");
        renderWeather();
        updateShareResultLink();
      } catch {
        if (requestId !== state.weatherRequestId) return;
        state.weatherLoading = false;
        setWeatherStatus("weatherError", "error");
        renderWeather();
      }
    };

    const onError = (error) => {
      if (requestId !== state.weatherRequestId) return;
      state.weatherLoading = false;
      const code = error && typeof error.code === "number" ? error.code : 0;
      const key = code === 1 ? "weatherGeoDenied" : code === 3 ? "weatherGeoTimeout" : "weatherGeoUnavailable";
      setWeatherStatus(key, "warn");
      renderWeather();
    };

    try {
      navigator.geolocation.getCurrentPosition(onSuccess, onError, {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      });
    } catch {
      if (requestId !== state.weatherRequestId) return;
      state.weatherLoading = false;
      setWeatherStatus("weatherGeoUnavailable", "warn");
      renderWeather();
    }
  }

  function renderDiagnosis(data) {
    stopSpeaking();
    setVoiceStatusNode(el.resultVoiceStatus, "");
    state.lastDiagnosis = data;
    updateShareResultLink();
    const isUnclear = data.is_image_clear === false;

    el.unclearImageBanner.classList.toggle("hidden", !isUnclear);
    el.resCropName.textContent = data.crop_name || "—";
    el.resIssueDetected.textContent = data.issue_detected || "—";
    el.resFertilizer.textContent = data.recommended_fertilizer || "—";
    el.resApplicationTip.textContent = data.application_tip || "—";
    el.resSimpleExplanation.textContent = data.simple_explanation || "—";

    el.resultCard.classList.remove("hidden");
  }

  function sanitizeHistoryText(value) {
    if (typeof value !== "string") return "";
    return value.trim().slice(0, MAX_HISTORY_TEXT);
  }

  function sanitizeHistoryEntry(raw) {
    if (!raw || typeof raw !== "object" || !raw.diagnosis || typeof raw.diagnosis !== "object") {
      return null;
    }
    const d = raw.diagnosis;
    const crop = sanitizeHistoryText(d.crop_name);
    const issue = sanitizeHistoryText(d.issue_detected);
    const fert = sanitizeHistoryText(d.recommended_fertilizer);
    const tip = sanitizeHistoryText(d.application_tip);
    const explanation = sanitizeHistoryText(d.simple_explanation);
    if (!crop && !issue && !fert && !tip && !explanation) return null;

    const savedDate = typeof raw.savedAt === "string" ? new Date(raw.savedAt) : null;
    const savedAt =
      savedDate && !Number.isNaN(savedDate.getTime())
        ? raw.savedAt
        : new Date().toISOString();
    const thumbnail =
      typeof raw.thumbnail === "string" && /^data:image\/(?:jpeg|png|webp);base64,/i.test(raw.thumbnail)
        ? raw.thumbnail
        : "";
    const id =
      typeof raw.id === "string" && raw.id.trim()
        ? raw.id.trim().slice(0, 64)
        : `saved-${savedAt}-${Math.random().toString(36).slice(2, 8)}`;

    return {
      id,
      savedAt,
      thumbnail,
      diagnosis: {
        is_image_clear: d.is_image_clear !== false,
        language: SUPPORTED_LANGUAGES.has(d.language) ? d.language : "en",
        crop_name: crop,
        issue_detected: issue,
        recommended_fertilizer: fert,
        application_tip: tip,
        simple_explanation: explanation,
      },
    };
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) {
        state.history = [];
        return;
      }
      const seenIds = new Set();
      const clean = [];
      parsed.forEach((entry) => {
        const normalized = sanitizeHistoryEntry(entry);
        if (!normalized) return;
        if (seenIds.has(normalized.id)) {
          normalized.id = `saved-${normalized.savedAt}-${Math.random().toString(36).slice(2, 8)}`;
        }
        seenIds.add(normalized.id);
        clean.push(normalized);
      });
      state.history = clean.slice(0, MAX_HISTORY_ITEMS);
    } catch {
      state.history = [];
    }
  }

  function persistHistory() {
    let items = state.history.slice(0, MAX_HISTORY_ITEMS);
    while (true) {
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
        state.history = items;
        return true;
      } catch {
        if (items.length === 0) return false;
        items = items.slice(0, -1);
      }
    }
  }

  function compressThumbnail(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve("");
        return;
      }
      const img = new Image();
      img.onload = function () {
        try {
          const maxSize = 180;
          const scale = Math.min(1, maxSize / Math.max(img.width || maxSize, img.height || maxSize));
          const w = Math.max(1, Math.round((img.width || maxSize) * scale));
          const h = Math.max(1, Math.round((img.height || maxSize) * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve("");
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.65));
        } catch {
          resolve("");
        }
      };
      img.onerror = function () {
        resolve("");
      };
      img.src = src;
    });
  }

  async function saveScanToHistory(diagnosis, previewSrc) {
    const thumb = await compressThumbnail(previewSrc !== undefined ? previewSrc : state.previewDataUrl);
    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      savedAt: new Date().toISOString(),
      thumbnail: thumb,
      diagnosis: {
        is_image_clear: diagnosis.is_image_clear !== false,
        language: SUPPORTED_LANGUAGES.has(diagnosis.language) ? diagnosis.language : state.language,
        crop_name: sanitizeHistoryText(diagnosis.crop_name),
        issue_detected: sanitizeHistoryText(diagnosis.issue_detected),
        recommended_fertilizer: sanitizeHistoryText(diagnosis.recommended_fertilizer),
        application_tip: sanitizeHistoryText(diagnosis.application_tip),
        simple_explanation: sanitizeHistoryText(diagnosis.simple_explanation),
      },
    };

    state.history.unshift(entry);
    if (state.history.length > MAX_HISTORY_ITEMS) {
      state.history = state.history.slice(0, MAX_HISTORY_ITEMS);
    }
    persistHistory();
    renderHistory();
  }

  function formatDate(isoString) {
    try {
      const date = new Date(isoString);
      if (Number.isNaN(date.getTime())) throw new Error("invalid_date");
      return date.toLocaleDateString(state.language, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return typeof isoString === "string" ? isoString.slice(0, 10) : "";
    }
  }

  function renderHistory() {
    el.historyList.innerHTML = "";
    el.clearHistoryBtn.classList.toggle("hidden", state.history.length === 0);

    if (state.history.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = t("historyEmpty");
      el.historyList.appendChild(empty);
      return;
    }

    state.history.forEach((entry) => {
      const card = document.createElement("article");
      card.className = "history-card";

      if (entry.thumbnail) {
        const img = document.createElement("img");
        img.className = "history-thumb";
        img.src = entry.thumbnail;
        img.alt = entry.diagnosis.crop_name || t("savedCropPhotoAlt");
        card.appendChild(img);
      }

      const body = document.createElement("div");
      body.className = "history-body";

      const metaRow = document.createElement("div");
      metaRow.className = "history-meta-row";

      const dateEl = document.createElement("span");
      dateEl.className = "history-date";
      dateEl.textContent = formatDate(entry.savedAt);
      metaRow.appendChild(dateEl);

      const cropEl = document.createElement("p");
      cropEl.className = "history-crop";
      cropEl.textContent = entry.diagnosis.crop_name || "—";

      const issueEl = document.createElement("p");
      issueEl.className = "history-issue";
      issueEl.textContent = entry.diagnosis.issue_detected || "—";

      const fertEl = document.createElement("p");
      fertEl.className = "history-fert";
      fertEl.textContent = entry.diagnosis.recommended_fertilizer || "—";

      const actions = document.createElement("div");
      actions.className = "history-actions";

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "btn btn-secondary btn-sm";
      viewBtn.textContent = t("historyOpen");
      viewBtn.addEventListener("click", () => {
        state.photoReadToken += 1;
        state.photoReading = false;
        state.analysisToken += 1;
        if (state.isAnalyzing) {
          setAnalyzingState(false);
        }
        state.selectedFile = null;
        syncPhotoControls();
        resetPhotoInput();
        if (entry.thumbnail) {
          setPreview(entry.thumbnail);
        } else {
          clearPreview();
        }
        renderDiagnosis(entry.diagnosis);
        switchTab("check");
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger-outline btn-sm";
      delBtn.textContent = t("historyDelete");
      delBtn.addEventListener("click", () => {
        state.history = state.history.filter((item) => item.id !== entry.id);
        persistHistory();
        renderHistory();
      });

      actions.appendChild(viewBtn);
      actions.appendChild(delBtn);

      body.appendChild(metaRow);
      body.appendChild(cropEl);
      body.appendChild(issueEl);
      body.appendChild(fertEl);
      body.appendChild(actions);

      card.appendChild(body);
      el.historyList.appendChild(card);
    });
  }

  function renderFertilizerGuide() {
    if (typeof FERTILIZER_GROUPS === "undefined") return;

    const query = state.guideSearch.trim().toLowerCase();
    const lang = state.language;
    el.guideContent.innerHTML = "";

    let renderedCount = 0;

    FERTILIZER_GROUPS.forEach((group) => {
      if (state.guideFilter !== "all" && group.id !== state.guideFilter) {
        return;
      }

      const groupTitle = group.title[lang] || group.title.en;
      const groupSymptoms = group.symptoms[lang] || group.symptoms.en;

      const matchedItems = group.items.filter((item) => {
        if (!query) return true;
        const haystack = [
          item.grade,
          item.name[lang],
          item.name.en,
          item.bestFor[lang],
          item.bestFor.en,
          item.note[lang],
          item.note.en,
          groupTitle,
          group.title.en,
          groupSymptoms,
          group.symptoms.en,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });

      if (matchedItems.length === 0) return;

      renderedCount += matchedItems.length;

      const section = document.createElement("section");
      section.className = "guide-group";

      const title = document.createElement("h3");
      title.className = "guide-group-title";
      title.textContent = groupTitle;
      section.appendChild(title);

      if (groupSymptoms) {
        const symptoms = document.createElement("p");
        symptoms.className = "guide-symptoms";
        const strong = document.createElement("strong");
        strong.textContent = t("guideSymptomsLabel") + ": ";
        symptoms.appendChild(strong);
        symptoms.appendChild(document.createTextNode(groupSymptoms));
        section.appendChild(symptoms);
      }

      const itemsWrap = document.createElement("div");
      itemsWrap.className = "guide-items";

      matchedItems.forEach((item) => {
        const card = document.createElement("article");
        card.className = "fert-card";

        const head = document.createElement("div");
        head.className = "fert-head";

        const name = document.createElement("h4");
        name.className = "fert-name";
        name.textContent = item.name[lang] || item.name.en;

        const grade = document.createElement("span");
        grade.className = "fert-grade";
        grade.textContent = item.grade;

        head.appendChild(name);
        head.appendChild(grade);

        const bestFor = document.createElement("p");
        bestFor.className = "fert-meta";
        const bestLabel = document.createElement("strong");
        bestLabel.textContent = t("guideBestForLabel") + ": ";
        bestFor.appendChild(bestLabel);
        bestFor.appendChild(document.createTextNode(item.bestFor[lang] || item.bestFor.en));

        const note = document.createElement("p");
        note.className = "fert-note";
        note.textContent = item.note[lang] || item.note.en;

        card.appendChild(head);
        card.appendChild(bestFor);
        card.appendChild(note);
        itemsWrap.appendChild(card);
      });

      section.appendChild(itemsWrap);
      el.guideContent.appendChild(section);
    });

    if (renderedCount === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = t("guideEmpty");
      el.guideContent.appendChild(empty);
    }
  }

  function handlePhotoSelected(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const readToken = ++state.photoReadToken;
    clearStatus();

    if (file.size > MAX_IMAGE_BYTES) {
      state.selectedFile = null;
      state.photoReading = false;
      syncPhotoControls();
      clearPreview();
      resetPhotoInput();
      showStatus("errImageTooLarge", "error", false);
      return;
    }

    if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      state.selectedFile = null;
      state.photoReading = false;
      syncPhotoControls();
      clearPreview();
      resetPhotoInput();
      showStatus("errUnsupportedFormat", "error", false);
      return;
    }

    state.selectedFile = file;
    state.photoReading = true;
    clearPreview();
    syncPhotoControls();

    const finishRead = (result) => {
      if (readToken !== state.photoReadToken) return;
      state.photoReading = false;
      syncPhotoControls();
      if (typeof result !== "string" || !result) {
        state.selectedFile = null;
        clearPreview();
        resetPhotoInput();
        showStatus("errInvalidImage", "error", false);
        return;
      }
      setPreview(result);
    };

    const reader = new FileReader();
    reader.onload = function (loadEvent) {
      finishRead(loadEvent.target && loadEvent.target.result);
    };
    reader.onerror = function () {
      finishRead("");
    };
    reader.readAsDataURL(file);
  }

  async function handleAnalyzeCrop() {
    if (state.photoReading) return;

    if (!state.selectedFile) {
      showStatus("errorNoPhoto", "error", false);
      return;
    }

    if (state.selectedFile.size > MAX_IMAGE_BYTES) {
      showStatus("errImageTooLarge", "error", false);
      return;
    }

    clearStatus();
    stopSpeaking();
    stopListening();
    const analysisToken = ++state.analysisToken;
    setAnalyzingState(true);

    try {
      const requestLanguage = state.language;
      const previewAtRequest = state.previewDataUrl;
      const fileAtRequest = state.selectedFile;
      const formData = new FormData();
      formData.append("image", fileAtRequest);
      formData.append("language", requestLanguage);

      const response = await fetchWithTimeout(
        `${API_BASE_URL}/analyze-crop`,
        { method: "POST", body: formData },
        AI_REQUEST_TIMEOUT_MS
      );

      const payload = await response.json().catch(() => null);
      if (analysisToken !== state.analysisToken) return;
      if (!response.ok) {
        const mapped = mapBackendError(response.status, payload, t("errServiceUnavailable"));
        showStatus(mapped.key, "error", mapped.suggestGuide, mapped.key ? "" : mapped.message);
        return;
      }

      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        showStatus("errServiceUnavailable", "error", true);
        return;
      }

      const textField = (key) =>
        typeof payload[key] === "string" ? payload[key].trim().slice(0, MAX_DIAGNOSIS_FIELD) : "";
      const diagnosis = {
        is_image_clear: payload.is_image_clear !== false,
        language: SUPPORTED_LANGUAGES.has(payload.language) ? payload.language : requestLanguage,
        crop_name: textField("crop_name"),
        issue_detected: textField("issue_detected"),
        recommended_fertilizer: textField("recommended_fertilizer"),
        application_tip: textField("application_tip"),
        simple_explanation: textField("simple_explanation"),
      };

      if (
        !diagnosis.crop_name &&
        !diagnosis.issue_detected &&
        !diagnosis.recommended_fertilizer &&
        !diagnosis.application_tip &&
        !diagnosis.simple_explanation
      ) {
        showStatus("errServiceUnavailable", "error", true);
        return;
      }

      renderDiagnosis(diagnosis);
      if (diagnosis.is_image_clear !== false) {
        await saveScanToHistory(diagnosis, previewAtRequest);
      }
    } catch {
      if (analysisToken === state.analysisToken) {
        showStatus("errServiceUnavailable", "error", true);
      }
    } finally {
      if (analysisToken === state.analysisToken) {
        setAnalyzingState(false);
      }
    }
  }

  function addSpeakButtonToBubble(bubble, textNode, language, includeShare) {
    let actions = null;
    const getActions = () => {
      if (!actions) {
        actions = document.createElement("div");
        actions.className = "chat-msg-actions";
        bubble.appendChild(actions);
      }
      return actions;
    };

    if (hasSpeechSynthesis) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chat-msg-speak";
      btn.setAttribute("aria-pressed", "false");
      btn.appendChild(createSpeakerIcon());

      const label = document.createElement("span");
      label.dataset.speakLabel = "true";
      label.textContent = t("listenBtn");
      btn.appendChild(label);

      btn.addEventListener("click", () => {
        speakText(textNode.textContent, btn, language || state.language);
      });

      getActions().appendChild(btn);
    }

    if (includeShare) {
      const link = document.createElement("a");
      link.className = "chat-msg-whatsapp";
      link.href = buildWhatsAppShareUrl(textNode.textContent);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.appendChild(createWhatsAppIcon());

      const label = document.createElement("span");
      label.dataset.shareLabel = "true";
      label.textContent = t("shareWhatsappShort");
      link.appendChild(label);

      getActions().appendChild(link);
    }
  }

  function appendChatMessage(text, sender, role) {
    const bubble = document.createElement("div");
    bubble.className = `chat-msg ${sender}`;

    const textNode = document.createElement("p");
    textNode.className = "chat-msg-text";
    textNode.textContent = text;
    bubble.appendChild(textNode);

    if (role) {
      bubble.dataset.role = role;
    }

    if (sender === "bot" && role === "welcome") {
      addSpeakButtonToBubble(bubble, textNode);
    }

    el.chatBox.appendChild(bubble);
    el.chatBox.scrollTop = el.chatBox.scrollHeight;
    return { bubble, textNode };
  }

  async function askHelper(questionText) {
    const trimmed = String(questionText || "").trim().slice(0, MAX_QUESTION_LENGTH);
    if (!trimmed) return;

    stopSpeaking();
    stopListening();
    el.chatGuideBtn.classList.add("hidden");
    const requestLanguage = state.language;

    appendChatMessage(trimmed, "user");
    const { bubble, textNode } = appendChatMessage(t("thinkingMsg"), "bot", "thinking");

    try {
      let diagnosisPayload = null;
      if (state.lastDiagnosis) {
        const diagField = (key) =>
          typeof state.lastDiagnosis[key] === "string"
            ? state.lastDiagnosis[key].slice(0, MAX_DIAGNOSIS_FIELD)
            : "";
        diagnosisPayload = {
          language: SUPPORTED_LANGUAGES.has(state.lastDiagnosis.language) ? state.lastDiagnosis.language : requestLanguage,
          crop_name: diagField("crop_name"),
          issue_detected: diagField("issue_detected"),
          recommended_fertilizer: diagField("recommended_fertilizer"),
          application_tip: diagField("application_tip"),
          simple_explanation: diagField("simple_explanation"),
        };
      }

      const response = await fetchWithTimeout(
        `${API_BASE_URL}/ask-helper`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: requestLanguage,
            question: trimmed,
            diagnosis: diagnosisPayload,
          }),
        },
        AI_REQUEST_TIMEOUT_MS
      );

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const mapped = mapBackendError(response.status, payload, t("errServiceUnavailable"));
        textNode.textContent = mapped.message;
        bubble.dataset.role = "error";
        if (mapped.key) {
          bubble.dataset.errorKey = mapped.key;
        }
        el.chatGuideBtn.classList.toggle("hidden", !mapped.suggestGuide);
        return;
      }

      const answer = payload && typeof payload.answer === "string" ? payload.answer.trim() : "";
      if (!answer) {
        textNode.textContent = t("errServiceUnavailable");
        bubble.dataset.role = "error";
        bubble.dataset.errorKey = "errServiceUnavailable";
        el.chatGuideBtn.classList.remove("hidden");
        return;
      }

      textNode.textContent = answer;
      bubble.dataset.role = "answer";
      addSpeakButtonToBubble(bubble, textNode, requestLanguage, true);
      el.chatBox.scrollTop = el.chatBox.scrollHeight;
    } catch {
      textNode.textContent = t("errServiceUnavailable");
      bubble.dataset.role = "error";
      bubble.dataset.errorKey = "errServiceUnavailable";
      el.chatGuideBtn.classList.remove("hidden");
    }
  }

  function init() {
    loadHistory();

    if (SpeechRecognitionApi) {
      el.micBtn.classList.remove("hidden");
    }

    if (!hasSpeechSynthesis) {
      el.speakResultBtn.classList.add("hidden");
    } else {
      state.cachedVoices = window.speechSynthesis.getVoices() || [];
      window.speechSynthesis.onvoiceschanged = function () {
        state.cachedVoices = window.speechSynthesis.getVoices() || [];
      };
    }

    el.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang && TRANSLATIONS[nextLang]) {
          state.language = nextLang;
          closeMoreLangMenu();
          applyTranslations();
        }
      });
    });

    el.moreLangBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const isHidden = el.moreLangMenu.classList.contains("hidden");
      el.moreLangMenu.classList.toggle("hidden", !isHidden);
      el.moreLangBtn.setAttribute("aria-expanded", String(isHidden));
    });

    el.moreLangItems.forEach((item) => {
      item.addEventListener("click", () => {
        const nextLang = item.getAttribute("data-lang");
        if (nextLang && TRANSLATIONS[nextLang]) {
          state.language = nextLang;
          closeMoreLangMenu();
          applyTranslations();
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".lang-more")) {
        closeMoreLangMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMoreLangMenu();
        if (state.activeRecognition) {
          stopListening();
          clearVoiceStatus();
        }
      }
    });

    el.navTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        if (tab) switchTab(tab);
      });
    });

    el.openGuideBtn.addEventListener("click", () => switchTab("guide"));
    el.chatGuideBtn.addEventListener("click", () => switchTab("guide"));

    el.photoInput.addEventListener("change", handlePhotoSelected);
    el.photoInput.addEventListener("focus", () => el.photoLabel.classList.add("focus-ring"));
    el.photoInput.addEventListener("blur", () => el.photoLabel.classList.remove("focus-ring"));
    el.analyzeBtn.addEventListener("click", handleAnalyzeCrop);

    el.weatherSearchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      checkWeatherForCity(el.weatherCityInput.value);
    });

    el.weatherLocateBtn.addEventListener("click", () => {
      checkWeatherForLocation();
    });

    el.speakResultBtn.addEventListener("click", () => {
      if (!state.lastDiagnosis) return;
      const language = state.lastDiagnosis.language || state.language;
      speakText(buildDiagnosisSpeechText(state.lastDiagnosis), el.speakResultBtn, language);
    });

    el.micBtn.addEventListener("click", () => {
      if (state.activeRecognition) {
        stopListening();
        clearVoiceStatus();
      } else {
        startListening();
      }
    });

    el.quickChips.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip");
      if (!chip) return;
      clearVoiceStatus();
      askHelper(chip.textContent);
    });

    el.chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const question = el.chatInput.value;
      if (!question.trim()) return;
      el.chatInput.value = "";
      clearVoiceStatus();
      askHelper(question);
    });

    el.guideSearchInput.addEventListener("input", (event) => {
      state.guideSearch = event.target.value;
      renderFertilizerGuide();
    });

    el.guideFilters.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-filter]");
      if (!btn) return;
      state.guideFilter = btn.getAttribute("data-filter");
      el.guideFilters.querySelectorAll("[data-filter]").forEach((chip) => {
        chip.classList.toggle("active", chip === btn);
      });
      renderFertilizerGuide();
    });

    el.clearHistoryBtn.addEventListener("click", () => {
      if (window.confirm(t("historyConfirmClear"))) {
        state.history = [];
        persistHistory();
        renderHistory();
      }
    });

    appendChatMessage(t("chatWelcome"), "bot", "welcome");
    applyTranslations();
  }

  init();
})();
