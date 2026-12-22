(function () {
  "use strict";

  const API_BASE_URL = "";

  const state = {
    language: "en",
    selectedFile: null,
    selectedSampleIndex: -1,
    isUsingSample: false,
    lastDiagnosis: null,
    lastDiagnosisSampleIdx: 0,
    isAnalyzing: false,
  };

  const PRIMARY_LANGS = new Set(["en", "hi"]);
  const EXTRA_LANG_LABELS = {
    ne: "NE +",
    ta: "TA +",
    ar: "AR +",
    fil: "FIL +",
  };

  const el = {
    langButtons: document.querySelectorAll(".lang-btn[data-lang]"),
    moreLangBtn: document.getElementById("moreLangBtn"),
    moreLangLabel: document.getElementById("moreLangLabel"),
    moreLangMenu: document.getElementById("moreLangMenu"),
    moreLangItems: document.querySelectorAll(".lang-menu-item[data-lang]"),
    photoInput: document.getElementById("photoInput"),
    previewImage: document.getElementById("previewImage"),
    previewPlaceholder: document.getElementById("previewPlaceholder"),
    sampleBadge: document.getElementById("sampleBadge"),
    statusMessage: document.getElementById("statusMessage"),
    trySampleBtn: document.getElementById("trySampleBtn"),
    analyzeBtn: document.getElementById("analyzeBtn"),
    analyzeSpinner: document.getElementById("analyzeSpinner"),
    resultCard: document.getElementById("resultCard"),
    resCropName: document.getElementById("resCropName"),
    resIssueDetected: document.getElementById("resIssueDetected"),
    resFertilizer: document.getElementById("resFertilizer"),
    resApplicationTip: document.getElementById("resApplicationTip"),
    resSimpleExplanation: document.getElementById("resSimpleExplanation"),
    quickChips: document.getElementById("quickChips"),
    chatBox: document.getElementById("chatBox"),
    chatForm: document.getElementById("chatForm"),
    chatInput: document.getElementById("chatInput"),
  };

  function t(key) {
    const dict = TRANSLATIONS[state.language] || TRANSLATIONS.en;
    return dict[key] || TRANSLATIONS.en[key] || key;
  }

  function closeMoreLangMenu() {
    el.moreLangMenu.classList.add("hidden");
    el.moreLangBtn.setAttribute("aria-expanded", "false");
  }

  function applyTranslations() {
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

    if (state.lastDiagnosis && !el.resultCard.classList.contains("hidden")) {
      const mockItem = MOCK_DIAGNOSES[state.lastDiagnosisSampleIdx];
      if (mockItem && state.lastDiagnosis._isMock) {
        renderDiagnosis({
          ...mockItem.data[state.language],
          _isMock: true,
        });
      }
    }

    if (el.chatBox.children.length === 1 && el.chatBox.firstElementChild.dataset.role === "welcome") {
      el.chatBox.firstElementChild.textContent = t("chatWelcome");
    }
  }

  function showStatus(message, type = "error") {
    el.statusMessage.textContent = message;
    el.statusMessage.classList.remove("hidden", "info");
    if (type === "info") {
      el.statusMessage.classList.add("info");
    }
  }

  function clearStatus() {
    el.statusMessage.textContent = "";
    el.statusMessage.classList.add("hidden");
    el.statusMessage.classList.remove("info");
  }

  function setPreview(src, isSample) {
    el.previewImage.src = src;
    el.previewImage.classList.remove("hidden");
    el.previewPlaceholder.classList.add("hidden");
    el.sampleBadge.classList.toggle("hidden", !isSample);
  }

  function setAnalyzingState(isLoading) {
    state.isAnalyzing = isLoading;
    el.analyzeBtn.disabled = isLoading;
    el.trySampleBtn.disabled = isLoading;
    el.analyzeSpinner.classList.toggle("hidden", !isLoading);

    const labelSpan = el.analyzeBtn.querySelector(".btn-label");
    if (labelSpan) {
      labelSpan.textContent = isLoading ? t("analyzingBtn") : t("analyzeBtn");
    }
  }

  function renderDiagnosis(data) {
    state.lastDiagnosis = data;
    el.resCropName.textContent = data.crop_name || "—";
    el.resIssueDetected.textContent = data.issue_detected || "—";
    el.resFertilizer.textContent = data.recommended_fertilizer || "—";
    el.resApplicationTip.textContent = data.application_tip || "—";
    el.resSimpleExplanation.textContent = data.simple_explanation || "—";

    el.resultCard.classList.remove("hidden");
    el.resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function handlePhotoSelected(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    clearStatus();
    state.selectedFile = file;
    state.isUsingSample = false;

    const reader = new FileReader();
    reader.onload = function (loadEvent) {
      setPreview(loadEvent.target.result, false);
    };
    reader.readAsDataURL(file);
  }

  function handleTrySample() {
    clearStatus();
    state.selectedSampleIndex = (state.selectedSampleIndex + 1) % MOCK_DIAGNOSES.length;
    const sample = MOCK_DIAGNOSES[state.selectedSampleIndex];

    state.selectedFile = null;
    state.isUsingSample = true;
    el.photoInput.value = "";

    setPreview(sample.sampleImage, true);

    const label = sample.sampleLabel[state.language] || sample.sampleLabel.en;
    showStatus(t("sampleLoadedMsg").replace("{label}", label), "info");
  }

  async function handleAnalyzeCrop() {
    if (!state.selectedFile && !state.isUsingSample) {
      showStatus(t("errorNoPhoto"), "error");
      return;
    }

    clearStatus();
    setAnalyzingState(true);

    try {

      void API_BASE_URL;

      await new Promise((resolve) => setTimeout(resolve, 650));

      const mockIdx = state.isUsingSample && state.selectedSampleIndex >= 0
        ? state.selectedSampleIndex
        : 0;
      state.lastDiagnosisSampleIdx = mockIdx;

      const localizedResult = {
        ...MOCK_DIAGNOSES[mockIdx].data[state.language],
        _isMock: true,
      };
      renderDiagnosis(localizedResult);
    } finally {
      setAnalyzingState(false);
    }
  }

  function appendChatMessage(text, sender, role) {
    const bubble = document.createElement("div");
    bubble.className = `chat-msg ${sender}`;
    bubble.textContent = text;
    if (role) {
      bubble.dataset.role = role;
    }
    el.chatBox.appendChild(bubble);
    el.chatBox.scrollTop = el.chatBox.scrollHeight;
    return bubble;
  }

  async function askHelper(questionText, topicKey) {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    appendChatMessage(trimmed, "user");
    const thinkingBubble = appendChatMessage(t("thinkingMsg"), "bot");

    await new Promise((resolve) => setTimeout(resolve, 350));

    const replySet = resolveMockReply(trimmed, topicKey);
    thinkingBubble.textContent = replySet[state.language] || replySet.en;
  }

  function resolveMockReply(questionText, topicKey) {
    if (topicKey && MOCK_HELPER_REPLIES[topicKey]) {
      return MOCK_HELPER_REPLIES[topicKey];
    }

    const q = questionText.toLowerCase();
    if (q.includes("when") || q.includes("time") || q.includes("कब") || q.includes("कहिले") || q.includes("எப்போது") || q.includes("متى") || q.includes("kailan")) {
      return MOCK_HELPER_REPLIES.when_to_apply;
    }
    if (q.includes("organic") || q.includes("compost") || q.includes("जैविक") || q.includes("இயற்கை") || q.includes("عضوي") || q.includes("organiko")) {
      return MOCK_HELPER_REPLIES.organic_option;
    }
    if (q.includes("how much") || q.includes("dose") || q.includes("amount") || q.includes("मात्रा") || q.includes("எவ்வளவு") || q.includes("الكمية") || q.includes("gaano")) {
      return MOCK_HELPER_REPLIES.dosage;
    }
    if (q.includes("water") || q.includes("irriga") || q.includes("पानी") || q.includes("தண்ணீர்") || q.includes("الري") || q.includes("ماء") || q.includes("tubig") || q.includes("dilig")) {
      return MOCK_HELPER_REPLIES.watering;
    }

    return MOCK_HELPER_REPLIES.fallback;
  }

  function init() {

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
      }
    });

    el.photoInput.addEventListener("change", handlePhotoSelected);

    el.trySampleBtn.addEventListener("click", handleTrySample);

    el.analyzeBtn.addEventListener("click", handleAnalyzeCrop);

    el.quickChips.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip");
      if (!chip) return;
      const topic = chip.getAttribute("data-topic");
      askHelper(chip.textContent, topic);
    });

    el.chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const question = el.chatInput.value;
      if (!question.trim()) return;
      el.chatInput.value = "";
      askHelper(question, null);
    });

    appendChatMessage(t("chatWelcome"), "bot", "welcome");
    applyTranslations();
  }

  init();
})();
