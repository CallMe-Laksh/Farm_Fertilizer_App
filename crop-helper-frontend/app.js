(function () {
  "use strict";

  const API_BASE_URL = "https://spruce-backend-b0f6d302.deployxa.online/";
  const HISTORY_STORAGE_KEY = "crophelper_scan_history_v1";
  const MAX_HISTORY_ITEMS = 15;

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
    navTabs: document.querySelectorAll(".nav-tab[data-tab]"),
    panelCheck: document.getElementById("panelCheck"),
    panelGuide: document.getElementById("panelGuide"),
    panelHistory: document.getElementById("panelHistory"),
    photoInput: document.getElementById("photoInput"),
    previewImage: document.getElementById("previewImage"),
    previewPlaceholder: document.getElementById("previewPlaceholder"),
    statusMessage: document.getElementById("statusMessage"),
    analyzeBtn: document.getElementById("analyzeBtn"),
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
    guideSearchInput: document.getElementById("guideSearchInput"),
    guideFilters: document.getElementById("guideFilters"),
    guideContent: document.getElementById("guideContent"),
    historyList: document.getElementById("historyList"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  };

  function t(key) {
    const dict = TRANSLATIONS[state.language] || TRANSLATIONS.en;
    return dict[key] || TRANSLATIONS.en[key] || key;
  }

  function closeMoreLangMenu() {
    el.moreLangMenu.classList.add("hidden");
    el.moreLangBtn.setAttribute("aria-expanded", "false");
  }

  function switchTab(tabName) {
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

    if (el.chatBox.children.length === 1 && el.chatBox.firstElementChild.dataset.role === "welcome") {
      el.chatBox.firstElementChild.textContent = t("chatWelcome");
    }

    renderFertilizerGuide();
    renderHistory();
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

  function setPreview(src) {
    state.previewDataUrl = src;
    el.previewImage.src = src;
    el.previewImage.classList.remove("hidden");
    el.previewPlaceholder.classList.add("hidden");
  }

  function setAnalyzingState(isLoading) {
    state.isAnalyzing = isLoading;
    el.analyzeBtn.disabled = isLoading;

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
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      state.history = Array.isArray(parsed) ? parsed : [];
    } catch {
      state.history = [];
    }
  }

  function persistHistory() {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state.history));
    } catch {
      while (state.history.length > 1) {
        state.history.pop();
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state.history));
          return;
        } catch {
          continue;
        }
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

  async function saveScanToHistory(diagnosis) {
    const thumb = await compressThumbnail(state.previewDataUrl);
    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      savedAt: new Date().toISOString(),
      thumbnail: thumb,
      diagnosis: {
        language: diagnosis.language || state.language,
        crop_name: diagnosis.crop_name || "",
        issue_detected: diagnosis.issue_detected || "",
        recommended_fertilizer: diagnosis.recommended_fertilizer || "",
        application_tip: diagnosis.application_tip || "",
        simple_explanation: diagnosis.simple_explanation || "",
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
      return new Date(isoString).toLocaleDateString(state.language, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return isoString.slice(0, 10);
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
        img.alt = entry.diagnosis.crop_name || "Saved crop photo";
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
        if (entry.thumbnail) {
          setPreview(entry.thumbnail);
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

    clearStatus();
    state.selectedFile = file;

    const reader = new FileReader();
    reader.onload = function (loadEvent) {
      setPreview(loadEvent.target.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleAnalyzeCrop() {
    if (!state.selectedFile) {
      showStatus(t("errorNoPhoto"), "error");
      return;
    }

    clearStatus();
    setAnalyzingState(true);

    try {
      const formData = new FormData();
      formData.append("image", state.selectedFile);
      formData.append("language", state.language);

      const response = await fetch(`${API_BASE_URL}/analyze-crop`, {
        method: "POST",
        body: formData,
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.detail || payload.error || "Analysis request failed.");
      }

      renderDiagnosis(payload);
      await saveScanToHistory(payload);
    } catch (error) {
      showStatus(error.message || "Could not reach backend server.", "error");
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

  async function askHelper(questionText) {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    appendChatMessage(trimmed, "user");
    const thinkingBubble = appendChatMessage(t("thinkingMsg"), "bot");

    try {
      let diagnosisPayload = null;
      if (state.lastDiagnosis) {
        diagnosisPayload = {
          language: state.lastDiagnosis.language || state.language,
          crop_name: state.lastDiagnosis.crop_name || "",
          issue_detected: state.lastDiagnosis.issue_detected || "",
          recommended_fertilizer: state.lastDiagnosis.recommended_fertilizer || "",
          application_tip: state.lastDiagnosis.application_tip || "",
          simple_explanation: state.lastDiagnosis.simple_explanation || "",
        };
      }

      const response = await fetch(`${API_BASE_URL}/ask-helper`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: state.language,
          question: trimmed,
          diagnosis: diagnosisPayload,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.detail || payload.error || "Helper request failed.");
      }

      thinkingBubble.textContent = payload.answer || "";
    } catch (error) {
      thinkingBubble.textContent = error.message || "Could not reach backend server.";
    }
  }

  function init() {
    loadHistory();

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

    el.navTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        if (tab) switchTab(tab);
      });
    });

    el.photoInput.addEventListener("change", handlePhotoSelected);
    el.analyzeBtn.addEventListener("click", handleAnalyzeCrop);

    el.quickChips.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip");
      if (!chip) return;
      askHelper(chip.textContent);
    });

    el.chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const question = el.chatInput.value;
      if (!question.trim()) return;
      el.chatInput.value = "";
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
