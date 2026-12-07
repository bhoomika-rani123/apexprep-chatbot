/**
 * ApexPrep AI Chatbot - UI Controller & Persistence
 */
(function () {
  const STORAGE_KEYS = {
    CUSTOM_KB: "apexprep_custom_kb_v1",
    SETTINGS: "apexprep_ai_settings_v1"
  };

  function safeStorageGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  // Merge built-in KB with user-added custom entries
  function getActiveKB() {
    const base = window.APEXPREP_KB;
    const customEntries = safeStorageGet(STORAGE_KEYS.CUSTOM_KB, []);
    return { ...base, customEntries };
  }

  const engine = new window.ApexChatbotEngine(getActiveKB);
  let aiSettings = safeStorageGet(STORAGE_KEYS.SETTINGS, {
    mode: "local",
    apiKey: "",
    model: "gemini-2.5-flash"
  });

  // DOM Elements
  const chatMessages = document.getElementById("chatMessages");
  const chatForm = document.getElementById("chatForm");
  const userInput = document.getElementById("userInput");
  const suggestionBar = document.getElementById("suggestionBar");
  const btnResetChat = document.getElementById("btnResetChat");
  const engineBadgeText = document.getElementById("engineBadgeText");

  // Context Sidebar Elements
  const ctxProgram = document.getElementById("ctxProgram");
  const ctxUniversity = document.getElementById("ctxUniversity");
  const ctxDuration = document.getElementById("ctxDuration");
  const ctxAnswerStyle = document.getElementById("ctxAnswerStyle");
  const recommendedServices = document.getElementById("recommendedServices");

  // Profile Editor
  const btnToggleEditProfile = document.getElementById("btnToggleEditProfile");
  const profileEditForm = document.getElementById("profileEditForm");
  const btnCancelProfile = document.getElementById("btnCancelProfile");
  const editProgramSelect = document.getElementById("editProgramSelect");
  const editUniversityInput = document.getElementById("editUniversityInput");
  const editDurationInput = document.getElementById("editDurationInput");

  // Modals
  const kbModal = document.getElementById("kbModal");
  const settingsModal = document.getElementById("settingsModal");
  const btnOpenKB = document.getElementById("btnOpenKB");
  const btnOpenSettings = document.getElementById("btnOpenSettings");
  const kbTabContent = document.getElementById("kbTabContent");

  // Settings form
  const settingsForm = document.getElementById("settingsForm");
  const settingMode = document.getElementById("settingMode");
  const settingApiKey = document.getElementById("settingApiKey");
  const settingModel = document.getElementById("settingModel");
  const geminiFields = document.getElementById("geminiFields");

  // Escape HTML before safe inline markdown formatting
  function escapeHtml(str) {
    return (str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(line) {
    return escapeHtml(line)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
  }

  function renderMarkdownSafe(text) {
    const lines = (text || "").split(/\r?\n/);
    let html = "";
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) {
        html += "</ul>";
        inUl = false;
      }
      if (inOl) {
        html += "</ol>";
        inOl = false;
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        closeLists();
        continue;
      }
      if (line === "---") {
        closeLists();
        html += "<hr />";
        continue;
      }
      const ulMatch = line.match(/^(?:•|-)\s+(.*)$/);
      if (ulMatch) {
        if (inOl) {
          html += "</ol>";
          inOl = false;
        }
        if (!inUl) {
          html += "<ul>";
          inUl = true;
        }
        html += `<li>${formatInline(ulMatch[1])}</li>`;
        continue;
      }
      const olMatch = line.match(/^\d+\.\s+(.*)$/);
      if (olMatch) {
        if (inUl) {
          html += "</ul>";
          inUl = false;
        }
        if (!inOl) {
          html += "<ol>";
          inOl = true;
        }
        html += `<li>${formatInline(olMatch[1])}</li>`;
        continue;
      }
      closeLists();
      html += `<p>${formatInline(line)}</p>`;
    }
    closeLists();
    return html;
  }

  function appendMessage(role, text, metaText = "") {
    const row = document.createElement("div");
    row.className = `msg-row ${role}`;

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = role === "bot" ? "AI" : "You";

    const contentWrap = document.createElement("div");
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    if (role === "bot") {
      bubble.innerHTML = renderMarkdownSafe(text);
    } else {
      bubble.innerHTML = `<p>${escapeHtml(text).replace(/\n/g, "<br />")}</p>`;
    }
    contentWrap.appendChild(bubble);

    if (metaText) {
      const meta = document.createElement("div");
      meta.className = "msg-meta";
      meta.textContent = metaText;
      contentWrap.appendChild(meta);
    }

    row.appendChild(avatar);
    row.appendChild(contentWrap);
    chatMessages.appendChild(row);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function renderSuggestions(items) {
    suggestionBar.innerHTML = "";
    (items || []).forEach((label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.textContent = label;
      btn.addEventListener("click", () => handleUserMessage(label));
      suggestionBar.appendChild(btn);
    });
  }

  function syncSidebar() {
    const kb = getActiveKB();
    const ctx = engine.context;

    if (ctx.programName) {
      ctxProgram.textContent = ctx.programName;
      ctxProgram.classList.remove("unfilled");
    } else {
      ctxProgram.textContent = "Not specified yet";
      ctxProgram.classList.add("unfilled");
    }

    if (ctx.universityName) {
      ctxUniversity.textContent = ctx.universityName;
      ctxUniversity.classList.remove("unfilled");
    } else {
      ctxUniversity.textContent = "Not specified yet";
      ctxUniversity.classList.add("unfilled");
    }

    if (ctx.durationMinutes) {
      ctxDuration.textContent = `${ctx.durationMinutes} minutes`;
      ctxDuration.classList.remove("unfilled");
    } else {
      ctxDuration.textContent = "Not specified yet";
      ctxDuration.classList.add("unfilled");
    }

    // Answer style pill
    ctxAnswerStyle.className = "style-pill";
    if (!ctx.durationProfileKey) {
      ctxAnswerStyle.textContent = "Standard (Default)";
      ctxAnswerStyle.classList.add("style-neutral");
    } else {
      const prof = kb.durationProfiles[ctx.durationProfileKey];
      ctxAnswerStyle.textContent = prof.answerStyle;
      ctxAnswerStyle.classList.add(`style-${ctx.durationProfileKey}`);
    }

    // Recommended Services
    const activeProg = ctx.programId ? kb.programs.find((p) => p.id === ctx.programId) : null;
    if (activeProg) {
      recommendedServices.innerHTML = `
        <span class="service-tag">${escapeHtml(activeProg.shortName)}</span>
        <ul>
          ${activeProg.recommendedServices.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
        </ul>
        <p class="card-hint" style="margin-top:8px;">Includes 1 free 45-min diagnostic test &amp; counseling session.</p>
      `;
    } else {
      recommendedServices.innerHTML = `
        <p class="card-hint">Tell me your target program to see tailored prep courses and mock packages.</p>
      `;
    }

    // Engine badge
    if (aiSettings.mode === "gemini" && aiSettings.apiKey) {
      engineBadgeText.textContent = `Gemini Live AI (${aiSettings.model})`;
    } else {
      engineBadgeText.textContent = "KB Semantic Engine";
    }
  }

  function startWelcomeConversation() {
    chatMessages.innerHTML = "";
    engine.reset();
    syncSidebar();

    const kb = getActiveKB();
    const welcomeText =
      `Welcome to **${kb.businessInfo.name}**! I am your AI Admissions & Test Preparation Assistant.\n\n` +
      `I can help you with **available courses, entry test programs, admission requirements, fee structures, batch schedules, registration procedures, and FAQs**.\n\n` +
      `To give you the most accurate guidance, please tell me:\n` +
      `1. **Which program** are you applying for? *(so I can provide related test information)*\n` +
      `2. **Which university name** are you applying to?\n` +
      `3. **What is the question paper time duration?** *(in minutes or hours — so I know how short or detailed my answers and pacing strategy should be)*`;

    appendMessage("bot", welcomeText, "ApexPrep KB Assistant · Ready");
    renderSuggestions([
      "Computer Science at NUST, 180 mins",
      "MBBS at Aga Khan University, 180 mins",
      "BBA at LUMS, 134 mins",
      "Show available programs"
    ]);
  }

  let isBusy = false;
  async function handleUserMessage(rawText) {
    const text = (rawText || "").trim();
    if (!text || isBusy) return;

    isBusy = true;
    userInput.value = "";
    appendMessage("user", text);

    try {
      const result = await engine.respond(text, aiSettings);
      syncSidebar();

      const metaParts = [result.engineUsed || "KB Semantic Engine"];
      if (engine.context.durationMinutes) {
        metaParts.push(`${engine.context.durationMinutes}m ${engine.getDurationProfile().answerStyle}`);
      }
      if (result.warning) {
        metaParts.push(result.warning);
      }

      appendMessage("bot", result.reply, metaParts.join(" · "));
      renderSuggestions(result.suggestions || engine.getContextualSuggestions());
    } finally {
      isBusy = false;
      userInput.focus();
    }
  }

  // Event Listeners
  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleUserMessage(userInput.value);
  });

  userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleUserMessage(userInput.value);
    }
  });

  btnResetChat.addEventListener("click", startWelcomeConversation);

  document.querySelectorAll(".topic-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = btn.getAttribute("data-prompt");
      if (prompt) handleUserMessage(prompt);
    });
  });

  // Populate Program Dropdown in Profile Editor
  function populateProgramSelect() {
    const kb = getActiveKB();
    editProgramSelect.innerHTML = `<option value="">-- Select Program --</option>`;
    kb.programs.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      editProgramSelect.appendChild(opt);
    });
  }

  btnToggleEditProfile.addEventListener("click", () => {
    populateProgramSelect();
    editProgramSelect.value = engine.context.programId || "";
    editUniversityInput.value = engine.context.universityName || "";
    editDurationInput.value = engine.context.durationMinutes || "";
    profileEditForm.classList.toggle("hidden");
  });

  btnCancelProfile.addEventListener("click", () => {
    profileEditForm.classList.add("hidden");
  });

  profileEditForm.addEventListener("submit", (e) => {
    e.preventDefault();
    engine.setProfileManual({
      programId: editProgramSelect.value,
      universityName: editUniversityInput.value,
      durationMinutes: editDurationInput.value ? Number(editDurationInput.value) : null
    });
    profileEditForm.classList.add("hidden");
    syncSidebar();

    const summary = [
      engine.context.programName ? `Program: **${engine.context.programName}**` : null,
      engine.context.universityName ? `University: **${engine.context.universityName}**` : null,
      engine.context.durationMinutes
        ? `Paper Duration: **${engine.context.durationMinutes} mins** (*${engine.getDurationProfile().answerStyle}*)`
        : null
    ].filter(Boolean);

    if (summary.length > 0) {
      appendMessage(
        "bot",
        `Profile updated — ${summary.join(" · ")}.\n${engine.buildDurationCalibrationNote() || ""}`,
        "Profile Context Synced"
      );
      renderSuggestions(engine.getContextualSuggestions());
    }
  });

  // Modals Open/Close
  function openModal(modal) {
    modal.classList.remove("hidden");
  }
  function closeModal(modalId) {
    document.getElementById(modalId)?.classList.add("hidden");
  }

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.getAttribute("data-close")));
  });

  // Knowledge Base Explorer
  function renderKBTab(tabName) {
    const kb = getActiveKB();
    if (tabName === "programs") {
      kbTabContent.innerHTML = kb.programs
        .map(
          (p) => `
        <div class="kb-card">
          <h3>${escapeHtml(p.name)}</h3>
          <p><strong>Tests Covered:</strong> ${escapeHtml(p.testsCovered.join(", "))}</p>
          <p><strong>Subjects:</strong> ${escapeHtml(p.subjects.join(", "))}</p>
          <p><strong>Typical Paper Duration:</strong> ${escapeHtml(p.typicalPaperDuration)}</p>
          <p><strong>Standard Fee:</strong> ${escapeHtml(p.fee.standard)}</p>
          <p><strong>Schedules:</strong> ${escapeHtml(p.schedule.batches)}</p>
        </div>`
        )
        .join("");
    } else if (tabName === "universities") {
      kbTabContent.innerHTML = kb.universities
        .map(
          (u) => `
        <div class="kb-card">
          <h3>${escapeHtml(u.name)}</h3>
          <p><strong>Accepted Tests:</strong> ${escapeHtml(u.acceptedTests.join(", "))}</p>
          <p><strong>Programs:</strong> ${escapeHtml(u.programs.join(", "))}</p>
          <p><strong>Typical Duration:</strong> ${escapeHtml(u.typicalDuration)}</p>
          <p><strong>Requirements:</strong> ${escapeHtml(u.requirementsSummary)}</p>
        </div>`
        )
        .join("");
    } else if (tabName === "fees") {
      kbTabContent.innerHTML = `
        <div class="kb-card">
          <h3>Fee Overview, Scholarships &amp; Refund Policy</h3>
          <p>${escapeHtml(kb.feesOverview.summary)}</p>
          <ul>${kb.feesOverview.discountsAndAid.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>
          <p><strong>Refund Policy:</strong> ${escapeHtml(kb.feesOverview.refundPolicy)}</p>
        </div>
        <div class="kb-card">
          <h3>Registration Procedure</h3>
          <ul>${kb.registrationProcedure.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
          <p><strong>Documents Required:</strong> ${escapeHtml(kb.registrationProcedure.documentsRequired.join("; "))}</p>
          <p><em>${escapeHtml(kb.registrationProcedure.officialExamNote)}</em></p>
        </div>`;
    } else if (tabName === "faqs") {
      kbTabContent.innerHTML = kb.faqs
        .map(
          (f) => `
        <div class="kb-card">
          <h3>${escapeHtml(f.q)}</h3>
          <p>${escapeHtml(f.a)}</p>
        </div>`
        )
        .join("");
    } else if (tabName === "custom") {
      const customEntries = kb.customEntries || [];
      kbTabContent.innerHTML = `
        <form id="customKbForm" class="custom-kb-form">
          <label>
            Entry Title (e.g., "Cambridge STEP Math Prep" or "Fall Scholarship Deadline")
            <input id="customTitle" type="text" required placeholder="Enter topic or course title" />
          </label>
          <label>
            Knowledge Base Content
            <textarea id="customContent" rows="4" required placeholder="Enter full details (fees, dates, eligibility, etc.)..."></textarea>
          </label>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">Add to Knowledge Base</button>
            <button type="button" id="btnClearCustomKB" class="btn btn-secondary">Clear Custom Entries</button>
          </div>
        </form>
        <div style="margin-top:14px;">
          <h3 style="font-size:13px;margin:0 0 8px;">Your Custom Entries (${customEntries.length})</h3>
          ${
            customEntries.length === 0
              ? `<p class="card-hint">No custom entries added yet.</p>`
              : customEntries
                  .map(
                    (c) => `
              <div class="kb-card">
                <h3>${escapeHtml(c.title)}</h3>
                <p>${escapeHtml(c.content)}</p>
              </div>`
                  )
                  .join("")
          }
        </div>`;

      document.getElementById("customKbForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("customTitle").value.trim();
        const content = document.getElementById("customContent").value.trim();
        if (!title || !content) return;
        const list = safeStorageGet(STORAGE_KEYS.CUSTOM_KB, []);
        list.push({ title, content });
        safeStorageSet(STORAGE_KEYS.CUSTOM_KB, list);
        renderKBTab("custom");
      });

      document.getElementById("btnClearCustomKB").addEventListener("click", () => {
        safeStorageSet(STORAGE_KEYS.CUSTOM_KB, []);
        renderKBTab("custom");
      });
    }
  }

  document.querySelectorAll(".kb-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".kb-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderKBTab(tab.getAttribute("data-tab"));
    });
  });

  btnOpenKB.addEventListener("click", () => {
    renderKBTab("programs");
    document.querySelectorAll(".kb-tab").forEach((t) => t.classList.toggle("active", t.getAttribute("data-tab") === "programs"));
    openModal(kbModal);
  });

  // Settings Modal
  function syncSettingsVisibility() {
    geminiFields.classList.toggle("hidden", settingMode.value !== "gemini");
  }

  settingMode.addEventListener("change", syncSettingsVisibility);

  btnOpenSettings.addEventListener("click", () => {
    settingMode.value = aiSettings.mode || "local";
    settingApiKey.value = aiSettings.apiKey || "";
    settingModel.value = aiSettings.model || "gemini-2.5-flash";
    syncSettingsVisibility();
    openModal(settingsModal);
  });

  settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    aiSettings = {
      mode: settingMode.value,
      apiKey: settingApiKey.value.trim(),
      model: settingModel.value
    };
    safeStorageSet(STORAGE_KEYS.SETTINGS, aiSettings);
    syncSidebar();
    closeModal("settingsModal");
  });

  // Initialize App
  startWelcomeConversation();
})();
