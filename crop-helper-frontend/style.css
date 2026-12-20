/* ==========================================================================
   CropHelper Frontend Styles — Mobile-First, High-Contrast for Outdoor Use
   Minimum touch target: 48px on all interactive buttons, chips, and inputs.
   ========================================================================== */

:root {
  --bg: #f3f6f0;
  --surface: #ffffff;
  --surface-alt: #ebf1e6;
  --primary: #1b4d2e;
  --primary-hover: #143b23;
  --primary-soft: #e2efe5;
  --accent-bg: #fff8e5;
  --accent-border: #d99b1e;
  --accent-text: #5f4200;
  --text: #16201a;
  --text-muted: #46544b;
  --border: #bfccba;
  --error-bg: #fdecec;
  --error-border: #c93b3b;
  --error-text: #7d1d1d;
  --shadow: 0 2px 10px rgba(22, 32, 26, 0.08);
  --radius-sm: 10px;
  --radius-md: 14px;
  --radius-lg: 18px;
  --font-stack: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans",
    "Noto Sans Devanagari", "Noto Sans Tamil", "Noto Sans Arabic", sans-serif;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  font-size: 16px;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  font-family: var(--font-stack);
  background-color: var(--bg);
  color: var(--text);
  line-height: 1.5;
}

.hidden {
  display: none !important;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* App Shell */
.app-shell {
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Header & Language Switcher */
.app-header {
  background-color: var(--primary);
  color: #ffffff;
  padding: 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background-color: rgba(255, 255, 255, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.brand-title {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 800;
  line-height: 1.15;
}

.brand-subtitle {
  margin: 2px 0 0;
  font-size: 0.9rem;
  color: #dcebd9;
}

.lang-switcher {
  display: flex;
  gap: 6px;
  width: 100%;
}

.lang-btn {
  flex: 1;
  min-height: 44px;
  padding: 8px 10px;
  border: 2px solid rgba(255, 255, 255, 0.45);
  border-radius: var(--radius-sm);
  background-color: transparent;
  color: #ffffff;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.lang-btn:hover,
.lang-btn:focus-visible {
  background-color: rgba(255, 255, 255, 0.18);
  outline: 3px solid #ffd166;
  outline-offset: 2px;
}

.lang-btn.active {
  background-color: #ffffff;
  color: var(--primary);
  border-color: #ffffff;
}

/* More Languages "+" Dropdown */
.lang-more {
  position: relative;
  flex: 1;
  display: flex;
}

.lang-more-btn {
  width: 100%;
  font-size: 1.2rem;
  line-height: 1;
}

.lang-more-btn.has-extra {
  font-size: 0.95rem;
}

.lang-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 185px;
  background-color: var(--surface);
  border: 2px solid var(--primary);
  border-radius: var(--radius-sm);
  box-shadow: 0 8px 20px rgba(22, 32, 26, 0.22);
  padding: 6px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lang-menu-item {
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border: none;
  border-radius: 8px;
  background-color: transparent;
  color: var(--text);
  font-family: inherit;
  font-size: 0.96rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.lang-menu-item:hover,
.lang-menu-item:focus-visible {
  background-color: var(--primary-soft);
  color: var(--primary);
  outline: 2px solid #d99b1e;
  outline-offset: -2px;
}

.lang-menu-item.active {
  background-color: var(--primary);
  color: #ffffff;
}

/* RTL adjustments when Arabic is selected */
[dir="rtl"] .lang-menu {
  right: auto;
  left: 0;
}

[dir="rtl"] .lang-menu-item {
  text-align: right;
}

[dir="rtl"] .sample-badge {
  right: auto;
  left: 10px;
}

/* Main Content */
.app-main {
  flex: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  background-color: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 18px;
  box-shadow: var(--shadow);
}

.section-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.section-head h2 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--text);
}

.step-badge {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background-color: var(--primary);
  color: #ffffff;
  font-weight: 800;
  font-size: 0.95rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.step-badge-success {
  background-color: #1c6b3a;
}

.section-hint {
  margin: 0 0 14px;
  font-size: 0.96rem;
  color: var(--text-muted);
}

/* Preview Frame */
.preview-frame {
  position: relative;
  width: 100%;
  min-height: 220px;
  border: 2px dashed var(--border);
  border-radius: var(--radius-md);
  background-color: var(--surface-alt);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-bottom: 14px;
}

.preview-placeholder {
  text-align: center;
  padding: 20px;
  color: var(--text-muted);
}

.preview-placeholder p {
  margin: 8px 0 0;
  font-weight: 600;
  font-size: 0.98rem;
}

.preview-img {
  width: 100%;
  max-height: 320px;
  object-fit: cover;
  display: block;
}

.sample-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(27, 77, 46, 0.92);
  color: #ffffff;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.01em;
}

/* Status / Validation Alert */
.status-message {
  margin: 0 0 14px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  font-size: 0.96rem;
  font-weight: 600;
  border: 1.5px solid var(--error-border);
  background-color: var(--error-bg);
  color: var(--error-text);
}

.status-message.info {
  border-color: var(--primary);
  background-color: var(--primary-soft);
  color: var(--primary);
}

/* Buttons */
.button-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn {
  min-height: 48px;
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  font-family: inherit;
  font-size: 1rem;
  font-weight: 700;
  text-align: center;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 2px solid transparent;
  transition: background-color 0.15s ease, transform 0.08s ease;
  text-decoration: none;
}

.btn:active {
  transform: scale(0.99);
}

.btn:focus-visible {
  outline: 3px solid #d99b1e;
  outline-offset: 2px;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-primary {
  background-color: var(--primary);
  color: #ffffff;
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--primary-hover);
}

.btn-secondary {
  background-color: var(--primary-soft);
  color: var(--primary);
  border-color: var(--primary);
}

.btn-secondary:hover:not(:disabled) {
  background-color: #d2e6d6;
}

.btn-outline {
  background-color: var(--surface);
  color: var(--text);
  border-color: var(--border);
}

.btn-outline:hover:not(:disabled) {
  background-color: var(--surface-alt);
}

/* Spinner */
.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Diagnosis Result Card */
.result-card {
  border-color: var(--primary);
  border-width: 2px;
}

.result-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-top: 12px;
  margin-bottom: 14px;
}

.result-item {
  background-color: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 12px;
}

.result-label {
  display: block;
  font-size: 0.82rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.result-value {
  margin: 0;
  font-size: 1.12rem;
  font-weight: 800;
  color: var(--text);
}

.result-issue {
  color: #8f2d14;
}

.highlight-box {
  background-color: var(--primary-soft);
  border: 2px solid var(--primary);
  border-radius: var(--radius-md);
  padding: 14px;
  margin-bottom: 14px;
}

.highlight-value {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--primary);
}

.info-block {
  padding-top: 10px;
  border-top: 1px solid var(--border);
  margin-top: 10px;
}

.info-heading {
  margin: 0 0 4px;
  font-size: 1rem;
  font-weight: 800;
  color: var(--text);
}

.info-text {
  margin: 0;
  font-size: 0.98rem;
  color: var(--text);
}

/* Quick-Question Chips */
.chip-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.chip {
  min-height: 44px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1.5px solid var(--primary);
  background-color: var(--surface);
  color: var(--primary);
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.chip:hover,
.chip:focus-visible {
  background-color: var(--primary-soft);
  outline: 3px solid #d99b1e;
  outline-offset: 1px;
}

/* Chat Area */
.chat-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 280px;
  overflow-y: auto;
  padding: 12px;
  background-color: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  margin-bottom: 12px;
}

.chat-msg {
  max-width: 90%;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  font-size: 0.96rem;
  line-height: 1.45;
}

.chat-msg.user {
  align-self: flex-end;
  background-color: var(--primary);
  color: #ffffff;
  border-bottom-right-radius: 4px;
}

.chat-msg.bot {
  align-self: flex-start;
  background-color: var(--surface);
  color: var(--text);
  border: 1.5px solid var(--border);
  border-bottom-left-radius: 4px;
}

.chat-form {
  display: flex;
  gap: 8px;
}

.chat-input {
  flex: 1;
  min-width: 0;
  min-height: 48px;
  padding: 10px 14px;
  border: 2px solid var(--border);
  border-radius: var(--radius-sm);
  font-family: inherit;
  font-size: 1rem;
  color: var(--text);
  background-color: var(--surface);
}

.chat-input:focus {
  border-color: var(--primary);
  outline: none;
  box-shadow: 0 0 0 3px rgba(27, 77, 46, 0.2);
}

.chat-send-btn {
  flex-shrink: 0;
  padding: 10px 18px;
}

/* Disclaimer */
.disclaimer {
  background-color: var(--accent-bg);
  border: 2px solid var(--accent-border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  color: var(--accent-text);
  font-size: 0.94rem;
  line-height: 1.45;
}

.app-footer {
  padding: 12px 16px 24px;
  text-align: center;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.app-footer p {
  margin: 0;
}

/* Larger Screens */
@media (min-width: 480px) {
  .lang-switcher {
    width: auto;
  }

  .lang-btn {
    min-width: 66px;
  }

  .result-grid {
    grid-template-columns: 1fr 1fr;
  }

  .button-stack {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .button-stack .btn-primary {
    grid-column: 1 / -1;
  }
}
