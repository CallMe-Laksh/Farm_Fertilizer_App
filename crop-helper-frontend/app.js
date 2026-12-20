/**
 * CropHelper Frontend MVP — Main Application Logic
 * =========================================================================
 * EXPECTED PYTHON BACKEND JSON SCHEMAS (Gemini API integration)
 *
 * 1) POST /analyze-crop  (multipart/form-data)
 *    Request fields:
 *      - image: File (leaf photo uploaded by user)
 *      - language: "en" | "hi" | "kn"
 *    Expected JSON Response:
 *      {
 *        "language": "en",
 *        "crop_name": "Maize (Corn)",
 *        "issue_detected": "Possible Nitrogen Deficiency",
 *        "recommended_fertilizer": "Urea (46% N) or Well-rotted Vermicompost",
 *        "application_tip": "Side-dress 5-7 cm from stem on moist soil...",
 *        "simple_explanation": "Older lower leaves turn pale yellow..."
 *      }
 *
 * 2) POST /ask-helper  (application/json)
 *    Request body:
 *      {
 *        "language": "en" | "hi" | "kn",
 *        "question": "When should I apply?",
 *        "diagnosis": { ...last diagnosis JSON or null }
 *      }
 *    Expected JSON Response:
 *      {
 *        "language": "en",
 *        "answer": "Apply fertilizer in the early morning or cool evening..."
 *      }
 * =========================================================================
 */

(function () {
  "use strict";

  // Set this to your FastAPI / Flask server base URL once ready (e.g., "http://localhost:8000")
  const API_BASE_URL = "";

  // Central app state
  const state = {
    language: "en",
    selectedFile: null,       // File object when user uploads/captures a photo
    selectedSampleIndex: -1,  // Index into MOCK_DIAGNOSES when using "Try Sample Photo"
    isUsingSample: false,
    lastDiagnosis: null,      // Stores last diagnosis object for helper context
    lastDiagnosisSampleIdx: 0,
    isAnalyzing: false,
  };

  // DOM References
  const el = {
    langButtons: document.querySelectorAll(".lang-btn"),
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

  // Translation helper
  function t(key) {
    const dict = TRANSLATIONS[state.language] || TRANSLATIONS.en;
    return dict[key] || TRANSLATIONS.en[key] || key;
  }

  // Update all text and placeholders based on state.language
  function applyTranslations() {
    document.documentElement.lang = state.language;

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

    // If a diagnosis card is currently visible and comes from mock data, re-render in new language
    if (state.lastDiagnosis && !el.resultCard.classList.contains("hidden")) {
      const mockItem = MOCK_DIAGNOSES[state.lastDiagnosisSampleIdx];
      if (mockItem && state.lastDiagnosis._isMock) {
        renderDiagnosis({
          ...mockItem.data[state.language],
          _isMock: true,
        });
      }
    }

    // Update welcome message if chat only has the initial welcome bubble
    if (el.chatBox.children.length === 1 && el.chatBox.firstElementChild.dataset.role === "welcome") {
      el.chatBox.firstElementChild.textContent = t("chatWelcome");
    }
  }

  // Show inline status / validation banner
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

  // Display image inside the preview frame
  function setPreview(src, isSample) {
    el.previewImage.src = src;
    el.previewImage.classList.remove("hidden");
    el.previewPlaceholder.classList.add("hidden");
    el.sampleBadge.classList.toggle("hidden", !isSample);
  }

  // Toggle loading state on the "Analyze Crop" button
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

  // Render Diagnosis Result Card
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

  // Handle real photo upload / camera capture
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

  // Handle "Try Sample Photo" click (cycles through available offline samples)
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

  // Handle "Analyze Crop" click
  async function handleAnalyzeCrop() {
    if (!state.selectedFile && !state.isUsingSample) {
      showStatus(t("errorNoPhoto"), "error");
      return;
    }

    clearStatus();
    setAnalyzingState(true);

    try {
      // TODO: Replace this mock block with a real backend call when Python API is ready:
      //
      // if (API_BASE_URL && state.selectedFile) {
      //   const formData = new FormData();
      //   formData.append("image", state.selectedFile);
      //   formData.append("language", state.language);
      //
      //   const response = await fetch(`${API_BASE_URL}/analyze-crop`, {
      //     method: "POST",
      //     body: formData,
      //   });
      //   if (!response.ok) throw new Error("Analysis request failed");
      //   const result = await response.json();
      //   renderDiagnosis(result);
      //   return;
      // }

      // Keep API_BASE_URL referenced cleanly so linter/devs know where to configure it
      void API_BASE_URL;

      // Simulate short network delay for realistic loading UX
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

  // Append a message bubble to the helper chat box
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

  // Ask the Crop Helper (either via quick-question chip or custom input)
  async function askHelper(questionText, topicKey) {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    appendChatMessage(trimmed, "user");
    const thinkingBubble = appendChatMessage(t("thinkingMsg"), "bot");

    // TODO: Replace this mock block with a real backend call when Python API is ready:
    //
    // if (API_BASE_URL) {
    //   const response = await fetch(`${API_BASE_URL}/ask-helper`, {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({
    //       language: state.language,
    //       question: trimmed,
    //       diagnosis: state.lastDiagnosis,
    //     }),
    //   });
    //   if (!response.ok) throw new Error("Helper request failed");
    //   const data = await response.json();
    //   thinkingBubble.textContent = data.answer;
    //   return;
    // }

    await new Promise((resolve) => setTimeout(resolve, 350));

    const replySet = resolveMockReply(trimmed, topicKey);
    thinkingBubble.textContent = replySet[state.language] || replySet.en;
  }

  // Match quick-question topic or simple keywords for offline testing
  function resolveMockReply(questionText, topicKey) {
    if (topicKey && MOCK_HELPER_REPLIES[topicKey]) {
      return MOCK_HELPER_REPLIES[topicKey];
    }

    const q = questionText.toLowerCase();
    if (q.includes("when") || q.includes("time") || q.includes("कब") || q.includes("ಯಾವಾಗ")) {
      return MOCK_HELPER_REPLIES.when_to_apply;
    }
    if (q.includes("organic") || q.includes("compost") || q.includes("जैविक") || q.includes("ಸಾವಯವ")) {
      return MOCK_HELPER_REPLIES.organic_option;
    }
    if (q.includes("how much") || q.includes("dose") || q.includes("amount") || q.includes("मात्रा") || q.includes("ಪ್ರಮಾಣ")) {
      return MOCK_HELPER_REPLIES.dosage;
    }
    if (q.includes("water") || q.includes("irriga") || q.includes("पानी") || q.includes("ನೀರು")) {
      return MOCK_HELPER_REPLIES.watering;
    }

    return MOCK_HELPER_REPLIES.fallback;
  }

  // Wire up event listeners
  function init() {
    // Language switcher
    el.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang && TRANSLATIONS[nextLang]) {
          state.language = nextLang;
          applyTranslations();
        }
      });
    });

    // Photo capture/upload
    el.photoInput.addEventListener("change", handlePhotoSelected);

    // Sample photo button
    el.trySampleBtn.addEventListener("click", handleTrySample);

    // Analyze button
    el.analyzeBtn.addEventListener("click", handleAnalyzeCrop);

    // Quick-question chips
    el.quickChips.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip");
      if (!chip) return;
      const topic = chip.getAttribute("data-topic");
      askHelper(chip.textContent, topic);
    });

    // Custom question form
    el.chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const question = el.chatInput.value;
      if (!question.trim()) return;
      el.chatInput.value = "";
      askHelper(question, null);
    });

    // Initial welcome bubble & translations
    appendChatMessage(t("chatWelcome"), "bot", "welcome");
    applyTranslations();
  }

  init();
})();
