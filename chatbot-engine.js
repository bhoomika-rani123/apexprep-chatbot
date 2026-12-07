/**
 * ApexPrep AI Chatbot Engine
 * - Extracts Program, University, and Question Paper Duration from natural language
 * - Dynamically calibrates answer length (Short / Balanced / Detailed) to paper duration
 * - Maintains multi-turn conversational context & slot state
 * - Performs weighted keyword + synonym BM25-style retrieval across the Custom KB
 * - Gracefully handles unknown/unsupported questions and guides users to relevant services
 * - Optionally connects to Gemini API with strict KB RAG grounding
 */
(function () {
  const STOP_WORDS = new Set([
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "am",
    "i", "me", "my", "we", "our", "you", "your", "he", "she", "it", "they",
    "this", "that", "these", "those", "to", "for", "of", "in", "on", "at",
    "by", "with", "from", "as", "about", "into", "or", "and", "but", "if",
    "what", "which", "who", "whom", "whose", "when", "where", "why", "how",
    "can", "could", "would", "should", "will", "do", "does", "did", "have",
    "has", "had", "please", "tell", "give", "know", "want", "need", "looking",
    "applying", "apply", "test", "exam", "paper", "prep", "preparation"
  ]);

  const SYNONYMS = {
    fee: ["fees", "cost", "price", "tuition", "charges", "payment", "installment", "discount", "scholarship", "refund", "how much"],
    schedule: ["schedules", "timing", "timings", "time", "batch", "batches", "date", "dates", "start", "when", "calendar", "deadline", "morning", "evening", "weekend"],
    requirements: ["requirement", "eligibility", "eligible", "criteria", "percentage", "gpa", "cgpa", "marks", "documents", "prerequisite", "qualify"],
    registration: ["register", "enroll", "enrollment", "admission", "sign up", "signup", "join", "form", "application", "procedure", "steps", "how to apply"],
    duration: ["minutes", "minute", "mins", "min", "hours", "hour", "hrs", "hr", "length", "time limit", "time allowed"],
    program: ["course", "courses", "program", "programs", "degree", "major", "field", "track", "syllabus", "subjects", "pattern"],
    faq: ["online", "recorded", "recording", "calculator", "guarantee", "miss", "missed", "mock", "mocks", "diagnostic", "counseling", "campus", "contact", "phone", "email"]
  };

  function normalizeText(text) {
    return (text || "")
      .toLowerCase()
      .replace(/[^\w\s.+/-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokenize(text) {
    return normalizeText(text)
      .split(/\s+/)
      .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
  }

  class ApexChatbotEngine {
    constructor(kbProvider) {
      this.getKB = kbProvider;
      this.reset();
    }

    reset() {
      this.context = {
        programId: null,
        programName: null,
        universityName: null,
        universityObj: null,
        universityKnown: false,
        durationMinutes: null,
        durationProfileKey: null,
        lastIntent: null,
        awaitingSlot: "program", // Tracks what we most recently asked for
        turnCount: 0,
        history: []
      };
    }

    setProfileManual({ programId, universityName, durationMinutes }) {
      const kb = this.getKB();
      if (programId !== undefined) {
        if (!programId) {
          this.context.programId = null;
          this.context.programName = null;
        } else {
          const prog = kb.programs.find((p) => p.id === programId);
          if (prog) {
            this.context.programId = prog.id;
            this.context.programName = prog.name;
          }
        }
      }
      if (universityName !== undefined) {
        const cleanUni = (universityName || "").trim();
        if (!cleanUni) {
          this.context.universityName = null;
          this.context.universityObj = null;
          this.context.universityKnown = false;
        } else {
          const matchedUni = this.findUniversityMatch(cleanUni);
          if (matchedUni) {
            this.context.universityName = matchedUni.name;
            this.context.universityObj = matchedUni;
            this.context.universityKnown = true;
          } else {
            this.context.universityName = cleanUni;
            this.context.universityObj = null;
            this.context.universityKnown = false;
          }
        }
      }
      if (durationMinutes !== undefined) {
        if (!durationMinutes || isNaN(Number(durationMinutes))) {
          this.context.durationMinutes = null;
          this.context.durationProfileKey = null;
        } else {
          const mins = Math.max(10, Math.min(600, Math.round(Number(durationMinutes))));
          this.context.durationMinutes = mins;
          this.context.durationProfileKey = this.classifyDuration(mins);
        }
      }
    }

    classifyDuration(minutes) {
      if (minutes <= 60) return "short";
      if (minutes <= 120) return "medium";
      return "long";
    }

    getDurationProfile() {
      const kb = this.getKB();
      const key = this.context.durationProfileKey || "medium";
      return kb.durationProfiles[key];
    }

    getMissingSlots() {
      const missing = [];
      if (!this.context.programId) missing.push("program");
      if (!this.context.universityName) missing.push("university");
      if (!this.context.durationMinutes) missing.push("duration");
      return missing;
    }

    findProgramMatch(text) {
      const kb = this.getKB();
      const norm = normalizeText(text);
      let bestProg = null;
      let bestScore = 0;

      for (const prog of kb.programs) {
        let score = 0;
        if (norm.includes(prog.name.toLowerCase())) score += 10;
        if (norm.includes(prog.shortName.toLowerCase())) score += 8;
        for (const alias of prog.aliases) {
          const regex = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
          if (regex.test(norm)) {
            score += alias.length > 4 ? 5 : 3;
          }
        }
        for (const testName of prog.testsCovered) {
          const lowerTest = testName.toLowerCase();
          if (norm.includes(lowerTest)) score += 6;
        }
        if (score > bestScore) {
          bestScore = score;
          bestProg = prog;
        }
      }
      return bestScore >= 3 ? bestProg : null;
    }

    findUniversityMatch(text) {
      const kb = this.getKB();
      const norm = normalizeText(text);
      for (const uni of kb.universities) {
        if (norm.includes(uni.name.toLowerCase())) return uni;
        for (const alias of uni.aliases) {
          const regex = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
          if (regex.test(norm)) return uni;
        }
      }
      return null;
    }

    extractCustomUniversity(text) {
      const raw = (text || "").trim();
      if (!raw) return null;

      // Pattern 1: "applying to/for <University>" or "university is <University>"
      const explicitPatterns = [
        /(?:applying (?:to|for)|target university(?: is)?|university(?: name)?(?: is|:)?|admission (?:to|at|in)|for)\s+([A-Z][A-Za-z0-9&.,' -]{2,55}?)(?=\s+(?:and|with|for|program|test|exam|paper|duration|is|on|,|\.|$))/i,
        /\b(?:university of|college of|institute of)\s+[A-Za-z0-9&.,' -]{2,45}/i
      ];

      for (const pat of explicitPatterns) {
        const m = raw.match(pat);
        if (m) {
          const candidate = (m[1] || m[0]).trim().replace(/[.,!?]+$/, "");
          // Avoid capturing generic words as university names
          const lower = candidate.toLowerCase();
          const nonUniWords = ["engineering", "medical", "mbbs", "bba", "computer science", "cs", "ms", "phd", "mba", "test", "program", "fee", "fees", "schedule", "registration", "my", "the", "a", "which"];
          if (candidate.length >= 2 && !nonUniWords.includes(lower) && !/^\d/.test(candidate)) {
            return candidate;
          }
        }
      }

      // Pattern 2: If engine specifically asked for university last turn and user gave a short plain reply
      if (this.context.awaitingSlot === "university" && raw.length <= 60 && !/\?/.test(raw)) {
        const intentCheck = this.detectIntent(raw);
        if (intentCheck === "general" && !this.extractDurationMinutes(raw) && !this.findProgramMatch(raw)) {
          const cleaned = raw.replace(/^(it'?s|it is|i am applying (to|for)|my university is)\s+/i, "").replace(/[.,!?]+$/, "").trim();
          if (cleaned.length >= 2 && cleaned.length <= 55) {
            return cleaned;
          }
        }
      }
      return null;
    }

    extractDurationMinutes(text) {
      const norm = normalizeText(text);
      let totalMinutes = 0;
      let matched = false;

      // Match "2 hours 30 minutes" or "1 hr 45 mins"
      const comboMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\s*(?:and\s*)?(\d+)\s*(?:minutes?|mins?|m)\b/);
      if (comboMatch) {
        totalMinutes = Math.round(parseFloat(comboMatch[1]) * 60 + parseInt(comboMatch[2], 10));
        matched = true;
      } else {
        const hourMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|hr)\b/);
        const minMatch = norm.match(/(\d+)\s*(?:minutes?|mins?|min|m)\b/);
        if (hourMatch) {
          totalMinutes += Math.round(parseFloat(hourMatch[1]) * 60);
          matched = true;
        }
        if (minMatch) {
          totalMinutes += parseInt(minMatch[1], 10);
          matched = true;
        }
      }

      // If we specifically asked for duration and user just typed a bare number like "90" or "120"
      if (!matched && this.context.awaitingSlot === "duration") {
        const bareNum = norm.match(/^(\d{2,3})$/);
        if (bareNum) {
          totalMinutes = parseInt(bareNum[1], 10);
          matched = true;
        }
      }

      if (matched && totalMinutes >= 10 && totalMinutes <= 600) {
        return totalMinutes;
      }
      return null;
    }

    extractEntities(text) {
      const updates = {};

      const prog = this.findProgramMatch(text);
      if (prog) {
        this.context.programId = prog.id;
        this.context.programName = prog.name;
        updates.program = prog.name;
      }

      const knownUni = this.findUniversityMatch(text);
      if (knownUni) {
        this.context.universityName = knownUni.name;
        this.context.universityObj = knownUni;
        this.context.universityKnown = true;
        updates.university = knownUni.name;
        // Infer program if user didn't state one yet and university suggests a primary prep track
        if (!this.context.programId && knownUni.prepTrackId && !/business|bba/i.test(text)) {
          // Only suggest/note it rather than assuming blindly if ambiguous, unless program wasn't mentioned
        }
      } else {
        const customUni = this.extractCustomUniversity(text);
        if (customUni) {
          this.context.universityName = customUni;
          this.context.universityObj = null;
          this.context.universityKnown = false;
          updates.university = customUni;
        }
      }

      const mins = this.extractDurationMinutes(text);
      if (mins) {
        this.context.durationMinutes = mins;
        this.context.durationProfileKey = this.classifyDuration(mins);
        updates.durationMinutes = mins;
      }

      return updates;
    }

    detectIntent(text) {
      const norm = normalizeText(text);
      if (/^(hi|hello|hey|assalam|salam|good morning|good afternoon|good evening)\b/.test(norm) && norm.split(" ").length <= 5) {
        return "greeting";
      }
      if (/^(thanks|thank you|thx|ok|okay|got it|great|awesome|cool)\b/.test(norm) && norm.split(" ").length <= 5) {
        return "acknowledgement";
      }

      const scores = { fee: 0, schedule: 0, requirements: 0, registration: 0, program: 0, faq: 0 };
      for (const [intent, words] of Object.entries(SYNONYMS)) {
        if (!scores.hasOwnProperty(intent)) continue;
        for (const w of words) {
          if (norm.includes(w)) {
            scores[intent] += w.includes(" ") ? 3 : 2;
          }
        }
      }

      // Check explicit question phrases
      if (/how (do i|to) (apply|register|enroll|join)/.test(norm)) scores.registration += 4;
      if (/how much|tuition|fee structure|discount|installment|refund/.test(norm)) scores.fee += 4;
      if (/when|batch|schedule|timing|start date|deadline/.test(norm)) scores.schedule += 4;
      if (/eligib|criteria|require|document|percentage|gpa|marks/.test(norm)) scores.requirements += 4;
      if (/what (tests|courses|programs|subjects)|syllabus|pattern|tell me about/.test(norm)) scores.program += 3;

      let topIntent = "general";
      let topScore = 0;
      for (const [k, v] of Object.entries(scores)) {
        if (v > topScore) {
          topScore = v;
          topIntent = k;
        }
      }
      return topScore >= 2 ? topIntent : "general";
    }

    checkOutOfScope(text) {
      const kb = this.getKB();
      const norm = normalizeText(text);
      for (const rule of kb.outOfScopeRules) {
        for (const kw of rule.keywords) {
          const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
          if (regex.test(norm)) {
            return rule;
          }
        }
      }
      return null;
    }

    searchKnowledgeBase(query) {
      const kb = this.getKB();
      const qTokens = tokenize(query);
      if (qTokens.length === 0) return [];

      // Expand query tokens with synonyms
      const expanded = new Set(qTokens);
      for (const t of qTokens) {
        for (const [group, words] of Object.entries(SYNONYMS)) {
          if (group === t || words.includes(t)) {
            expanded.add(group);
            words.forEach((w) => expanded.add(w));
          }
        }
      }

      const docs = [];

      // Index programs
      for (const p of kb.programs) {
        docs.push({
          type: "program",
          id: p.id,
          title: p.name,
          text: `${p.name} ${p.shortName} ${p.aliases.join(" ")} ${p.testsCovered.join(" ")} ${p.overview} ${p.subjects.join(" ")} ${p.admissionRequirements.join(" ")} ${Object.values(p.fee).join(" ")} ${Object.values(p.schedule).join(" ")}`,
          data: p
        });
      }

      // Index FAQs
      kb.faqs.forEach((f, idx) => {
        docs.push({
          type: "faq",
          id: `faq-${idx}`,
          title: f.q,
          text: `${f.q} ${f.a}`,
          data: f
        });
      });

      // Index Universities
      kb.universities.forEach((u, idx) => {
        docs.push({
          type: "university",
          id: `uni-${idx}`,
          title: u.name,
          text: `${u.name} ${u.aliases.join(" ")} ${u.acceptedTests.join(" ")} ${u.programs.join(" ")} ${u.requirementsSummary}`,
          data: u
        });
      });

      // Index Custom User KB entries if present
      if (Array.isArray(kb.customEntries)) {
        kb.customEntries.forEach((c, idx) => {
          docs.push({
            type: "custom",
            id: `custom-${idx}`,
            title: c.title,
            text: `${c.title} ${c.category || ""} ${c.content}`,
            data: c
          });
        });
      }

      // Score documents
      const scored = docs
        .map((doc) => {
          const docNorm = normalizeText(doc.text);
          let score = 0;
          for (const tok of expanded) {
            if (docNorm.includes(tok)) {
              score += qTokens.includes(tok) ? 3 : 1;
            }
          }
          // Boost if matches active context program
          if (this.context.programId && doc.type === "program" && doc.id === this.context.programId) {
            score += 2;
          }
          return { ...doc, score };
        })
        .filter((d) => d.score > 0)
        .sort((a, b) => b.score - a.score);

      return scored;
    }

    formatByDuration(sections) {
      // sections: { short: string[], medium: string[], long: string[] }
      const key = this.context.durationProfileKey || "medium";
      const lines = sections[key] || sections.medium;
      return lines.join("\n");
    }

    buildNextSlotPrompt() {
      const missing = this.getMissingSlots();
      if (missing.length === 0) {
        this.context.awaitingSlot = null;
        return "";
      }

      const next = missing[0];
      this.context.awaitingSlot = next;

      if (next === "program") {
        return "\n\n---\n**To give you exact test details, which program are you applying for?** *(e.g., Engineering/CS, Medical/MBBS, BBA/Business, MS/PhD/MBA, IELTS/Study Abroad, or CSS/Competitive Exams)*";
      }
      if (next === "university") {
        return "\n\n---\n**Which university name are you applying to?** *(e.g., NUST, LUMS, FAST, AKU, IBA, UET, MIT, Oxford, or your target institution)*";
      }
      if (next === "duration") {
        return "\n\n---\n**What is your question paper time duration?** *(e.g., 60 minutes, 90 minutes, 120 minutes, or 180 minutes / 3 hours)* — knowing the paper duration lets me tailor how concise or detailed my answers and pacing tips should be!";
      }
      return "";
    }

    buildDurationCalibrationNote() {
      if (!this.context.durationMinutes) return "";
      const profile = this.getDurationProfile();
      const mins = this.context.durationMinutes;
      if (profile.key === "short") {
        return `**Answer Mode (${mins} min paper — Concise):** Kept brief and high-yield to match your fast-paced ${mins}-minute exam.`;
      }
      if (profile.key === "medium") {
        return `**Answer Mode (${mins} min paper — Balanced):** Structured key details with sectional time guidance for your ${mins}-minute paper.`;
      }
      return `**Answer Mode (${mins} min paper — Detailed):** Expanded breakdown with thorough requirements, prep roadmap, and pacing for your ${mins}-minute paper.`;
    }

    generateLocalResponse(userText) {
      const kb = this.getKB();
      this.context.turnCount += 1;

      // 1. Out-of-scope check first
      const oos = this.checkOutOfScope(userText);
      if (oos) {
        return {
          reply: `${oos.response}\n\n**How I can help instead:**\n• Explore prep programs (SAT, GRE, GMAT, IELTS, NET, ECAT, MDCAT, CSS)\n• Check fees, batch schedules, admission requirements & registration steps\n• Take a free 45-minute diagnostic assessment with an ApexPrep advisor${this.buildNextSlotPrompt()}`,
          intent: "out_of_scope",
          confidence: "handled_unsupported",
          suggestions: ["Show available programs", "What are the fees?", "How do I register?"]
        };
      }

      // 2. Extract context updates (Program, University, Duration)
      const updates = this.extractEntities(userText);
      const intent = this.detectIntent(userText);
      if (intent !== "general" && intent !== "greeting" && intent !== "acknowledgement") {
        this.context.lastIntent = intent;
      }

      const activeProg = this.context.programId
        ? kb.programs.find((p) => p.id === this.context.programId)
        : null;
      const activeUni = this.context.universityObj;
      const customUniName = !activeUni ? this.context.universityName : null;

      // Search KB for FAQ / Custom / Program hits
      const searchHits = this.searchKnowledgeBase(userText);
      const topHit = searchHits[0];

      // 3. Pure greeting
      if (intent === "greeting" && Object.keys(updates).length === 0) {
        return {
          reply:
            `Welcome to **${kb.businessInfo.name}**! I can help you with entry test prep courses, university admission requirements, fee structures, batch schedules, and registration steps.\n\n` +
            `Before we dive in, please share three quick details so I can personalize everything for you:\n` +
            `1. **Which program** are you applying for?\n` +
            `2. **Which university name** are you targeting?\n` +
            `3. **What is the question paper time duration** (in minutes/hours) so I know how short or detailed my answers should be?`,
          intent: "greeting",
          confidence: "high",
          suggestions: ["Computer Science at NUST, 180 mins", "MBBS at AKU, 180 minutes", "MBA GRE prep, 120 mins"]
        };
      }

      // 4. Pure slot update (e.g. user replied "NUST", "180 minutes", or "Computer Science at NUST, 180 mins")
      const justUpdatedSlotsOnly =
        Object.keys(updates).length > 0 &&
        intent === "general" &&
        userText.split(/\s+/).length <= 14 &&
        (!topHit || topHit.score < 5 || updates.program || updates.university || updates.durationMinutes);

      if (justUpdatedSlotsOnly && !/\?/.test(userText)) {
        const ackParts = [];
        if (updates.program) ackParts.push(`Program set to **${updates.program}**`);
        if (updates.university) ackParts.push(`University set to **${updates.university}**`);
        if (updates.durationMinutes) {
          const prof = this.getDurationProfile();
          ackParts.push(`Paper duration set to **${updates.durationMinutes} minutes** (*${prof.answerStyle}* mode)`);
        }

        let body = `Got it! ${ackParts.join(" · ")}.\n`;

        // If we have program or university info, immediately surface helpful test guidance calibrated by duration!
        if (activeProg) {
          body += "\n" + this.renderProgramSummary(activeProg, activeUni, customUniName);
        } else if (activeUni) {
          body += `\n**${activeUni.name}** accepts: ${activeUni.acceptedTests.join(", ")}. ${activeUni.requirementsSummary}`;
        } else if (customUniName) {
          body += `\nI have noted **${customUniName}** as your target university. Note that specific internal cutoffs for ${customUniName} are not listed in our local directory, so once I know your program and paper duration, I will match the right test prep track and answer style.`;
        }

        const missing = this.getMissingSlots();
        if (missing.length === 0) {
          body += `\n\n${this.buildDurationCalibrationNote()}\n\nAsk me anything about **fees**, **schedules**, **admission requirements**, **registration**, or **exam strategy**!`;
        } else {
          body += this.buildNextSlotPrompt();
        }

        return {
          reply: body,
          intent: "slot_update",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      // 5. Custom KB entry hit (user-added entries)
      if (topHit && topHit.type === "custom" && topHit.score >= 4) {
        return {
          reply: `**${topHit.data.title}**\n${topHit.data.content}${this.buildNextSlotPrompt()}`,
          intent: "custom_kb",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      // 6. Strong FAQ match
      if (topHit && topHit.type === "faq" && topHit.score >= 5 && (intent === "faq" || intent === "general")) {
        const dur = this.context.durationProfileKey || "medium";
        let faqReply = `**${topHit.data.q}**\n${topHit.data.a}`;
        if (dur === "long") {
          faqReply += `\n\n**Extra Guidance:** ${kb.businessInfo.freeDiagnosticInfo} Reach us at ${kb.businessInfo.counselingHours} (${kb.businessInfo.phone}).`;
        }
        return {
          reply: `${faqReply}${this.buildNextSlotPrompt()}`,
          intent: "faq",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      // 7. Specific intents using active context (or overview across programs)
      if (intent === "fee") {
        return {
          reply: `${this.renderFeeResponse(activeProg)}${this.buildNextSlotPrompt()}`,
          intent: "fee",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      if (intent === "schedule") {
        return {
          reply: `${this.renderScheduleResponse(activeProg)}${this.buildNextSlotPrompt()}`,
          intent: "schedule",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      if (intent === "requirements") {
        return {
          reply: `${this.renderRequirementsResponse(activeProg, activeUni, customUniName)}${this.buildNextSlotPrompt()}`,
          intent: "requirements",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      if (intent === "registration") {
        return {
          reply: `${this.renderRegistrationResponse(activeProg)}${this.buildNextSlotPrompt()}`,
          intent: "registration",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      if (intent === "program" || (topHit && topHit.type === "program" && topHit.score >= 4)) {
        const targetProg = activeProg || (topHit && topHit.type === "program" ? topHit.data : null);
        if (targetProg) {
          return {
            reply: `${this.renderProgramSummary(targetProg, activeUni, customUniName)}${this.buildNextSlotPrompt()}`,
            intent: "program",
            confidence: "high",
            suggestions: this.getContextualSuggestions()
          };
        }
        return {
          reply: `${this.renderAllProgramsOverview()}${this.buildNextSlotPrompt()}`,
          intent: "program_list",
          confidence: "high",
          suggestions: ["Engineering & CS (NET/ECAT)", "Medical (MDCAT/AKU)", "Graduate (GRE/GMAT)", "IELTS / TOEFL"]
        };
      }

      if (intent === "faq") {
        const faqList = kb.faqs.slice(0, this.context.durationProfileKey === "short" ? 3 : 6)
          .map((f) => `• **${f.q}** — ${f.a}`)
          .join("\n");
        return {
          reply: `**Frequently Asked Questions:**\n${faqList}${this.buildNextSlotPrompt()}`,
          intent: "faq",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      if (intent === "acknowledgement") {
        return {
          reply: `You're welcome! Let me know if you want to check **fees**, **batch schedules**, **eligibility requirements**, or **registration steps**${activeProg ? ` for ${activeProg.shortName}` : ""}.${this.buildNextSlotPrompt()}`,
          intent: "acknowledgement",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      // 8. University hit directly
      if (topHit && topHit.type === "university" && topHit.score >= 4) {
        const u = topHit.data;
        const matchedTrack = kb.programs.find((p) => p.id === u.prepTrackId);
        return {
          reply: this.formatByDuration({
            short: [
              `**${u.name}**`,
              `• **Accepted Tests:** ${u.acceptedTests.join(", ")}`,
              `• **Typical Duration:** ${u.typicalDuration}`,
              `• **Key Requirement:** ${u.requirementsSummary}`
            ],
            medium: [
              `**${u.name} — Admission & Test Overview**`,
              `• **Programs:** ${u.programs.join(", ")}`,
              `• **Accepted Tests:** ${u.acceptedTests.join(", ")}`,
              `• **Typical Paper Duration:** ${u.typicalDuration}`,
              `• **Requirements:** ${u.requirementsSummary}`,
              matchedTrack ? `• **Recommended ApexPrep Track:** ${matchedTrack.name} (${matchedTrack.fee.standard})` : ""
            ].filter(Boolean),
            long: [
              `**${u.name} — Comprehensive Admission & Prep Guide**`,
              `• **Available Programs:** ${u.programs.join(", ")}`,
              `• **Accepted Entrance Tests:** ${u.acceptedTests.join(", ")}`,
              `• **Typical Paper Duration:** ${u.typicalDuration}`,
              `• **Eligibility & Weightage:** ${u.requirementsSummary}`,
              matchedTrack ? `• **Recommended Prep Track:** ${matchedTrack.name}\n  - *Subjects:* ${matchedTrack.subjects.join(", ")}\n  - *Fee:* ${matchedTrack.fee.standard}\n  - *Schedules:* ${matchedTrack.schedule.batches}` : "",
              `• **Next Step:** ${kb.businessInfo.freeDiagnosticInfo}`
            ].filter(Boolean)
          }) + this.buildNextSlotPrompt(),
          intent: "university",
          confidence: "high",
          suggestions: this.getContextualSuggestions()
        };
      }

      // 9. Unknown / Unsupported Query Fallback
      return {
        reply:
          `I couldn't find verified information for **"${userText.trim()}"** in the ApexPrep knowledge base, so I don't want to guess.\n\n` +
          `**What I can reliably help you with:**\n` +
          `• **Test Prep Programs:** NET, ECAT, MDCAT, AKU, Digital SAT, LCAT, IBA, GRE, GMAT, GAT, IELTS, TOEFL, CSS/PMS\n` +
          `• **Admissions & Requirements:** Eligibility criteria, required documents, and accepted university tests\n` +
          `• **Fees, Schedules & Registration:** Tuition plans, installment/scholarship options, batch timings, and enrollment steps\n\n` +
          `**Need specialized help?** Contact our admissions desk at **${kb.businessInfo.phone}** or **${kb.businessInfo.email}** (${kb.businessInfo.counselingHours}) to speak with a test counselor.` +
          this.buildNextSlotPrompt(),
        intent: "unknown",
        confidence: "low",
        suggestions: ["Show available programs", "Fee structure & scholarships", "Registration procedure", "Upcoming batch schedule"]
      };
    }

    renderProgramSummary(prog, uniObj, customUniName) {
      const durMins = this.context.durationMinutes;
      const pacingNote = durMins
        ? durMins <= 60
          ? `Rapid ${durMins}-min pace: prioritize 45–60 sec/question, skip bottlenecks immediately, and drill high-yield formulas.`
          : durMins <= 120
            ? `Balanced ${durMins}-min pace: allocate 2 checkpoints (at 50% and 90% time) and reserve 8–10 mins for review.`
            : `Extended ${durMins}-min pace: break the paper into 30–40 min endurance blocks, secure easy marks first, and reserve 15 mins for verification.`
        : `Typical duration: ${prog.typicalPaperDuration}.`;

      const uniLine = uniObj
        ? `• **${uniObj.name} Fit:** Accepts ${uniObj.acceptedTests.join(", ")}. ${uniObj.requirementsSummary}`
        : customUniName
          ? `• **Target University (${customUniName}):** Confirm whether ${customUniName} accepts ${prog.testsCovered.slice(0, 2).join(" / ")}; specific ${customUniName} cutoffs are not in our local KB, so our counselor can verify them for you.`
          : "";

      return this.formatByDuration({
        short: [
          `**${prog.shortName}** *(Concise View${durMins ? ` · ${durMins}m paper` : ""})*`,
          `• **Tests:** ${prog.testsCovered.slice(0, 3).join(", ")}`,
          `• **Core Subjects:** ${prog.subjects.slice(0, 3).join(", ")}`,
          uniLine,
          `• **Pacing Strategy:** ${pacingNote}`,
          `• **Fee:** ${prog.fee.standard}`
        ].filter(Boolean),
        medium: [
          `**${prog.name}**`,
          `${prog.overview}`,
          `• **Tests Covered:** ${prog.testsCovered.join(", ")}`,
          `• **Key Subjects:** ${prog.subjects.join(", ")}`,
          uniLine,
          `• **Pacing & Strategy:** ${pacingNote}`,
          `• **Standard Fee:** ${prog.fee.standard} | **Mock Series:** ${prog.fee.mockSeriesOnly}`,
          `• **Schedules:** ${prog.schedule.batches}`
        ].filter(Boolean),
        long: [
          `**${prog.name} — Detailed Program & Exam Guide**`,
          `${prog.overview}`,
          `• **Tests Covered:** ${prog.testsCovered.join(", ")}`,
          `• **Syllabus & Subjects:** ${prog.subjects.join(", ")}`,
          uniLine,
          `• **Eligibility & Requirements:**\n  - ${prog.admissionRequirements.join("\n  - ")}`,
          `• **Fee Options:**\n  - Regular: ${prog.fee.standard}\n  - Fast-Track / Alternate: ${prog.fee.fastTrack || prog.fee.gatTrack || prog.fee.screeningBatch}\n  - Mocks Only: ${prog.fee.mockSeriesOnly}`,
          `• **Batch Schedule:** ${prog.schedule.batches} (${prog.schedule.upcomingStarts})`,
          `• **Exam Pacing Strategy:** ${pacingNote}`,
          `• **Recommended ApexPrep Services:** ${prog.recommendedServices.join(" | ")}`
        ].filter(Boolean)
      });
    }

    renderAllProgramsOverview() {
      const kb = this.getKB();
      return this.formatByDuration({
        short: [
          `**ApexPrep Programs (Quick List):**`,
          ...kb.programs.map((p) => `• **${p.shortName}:** ${p.testsCovered.slice(0, 3).join(", ")} — ${p.fee.standard.split(" for ")[0]}`)
        ],
        medium: [
          `**Available Test Preparation Programs:**`,
          ...kb.programs.map((p) => `• **${p.name}** — Tests: ${p.testsCovered.join(", ")} (${p.schedule.duration})`)
        ],
        long: [
          `**ApexPrep Complete Program Catalog:**`,
          ...kb.programs.map(
            (p) =>
              `• **${p.name}**\n  - *Tests:* ${p.testsCovered.join(", ")}\n  - *Duration & Schedule:* ${p.schedule.duration} (${p.schedule.upcomingStarts})\n  - *Fee:* ${p.fee.standard}`
          ),
          `\n${kb.businessInfo.freeDiagnosticInfo}`
        ]
      });
    }

    renderFeeResponse(prog) {
      const kb = this.getKB();
      if (prog) {
        const altFee = prog.fee.fastTrack || prog.fee.gatTrack || prog.fee.screeningBatch;
        return this.formatByDuration({
          short: [
            `**${prog.shortName} Fees:**`,
            `• **Regular:** ${prog.fee.standard}`,
            `• **Fast-Track / Alt:** ${altFee}`,
            `• **Mocks Only:** ${prog.fee.mockSeriesOnly}`,
            `• **Aid:** 10% early-bird & up to 50% merit scholarship available.`
          ],
          medium: [
            `**Fee Structure — ${prog.name}**`,
            `• **Regular Batch:** ${prog.fee.standard}`,
            `• **Fast-Track / Alternate:** ${altFee}`,
            `• **Mock Test Series Only:** ${prog.fee.mockSeriesOnly}`,
            `• **Discounts & Installments:** ${kb.feesOverview.discountsAndAid.join(" | ")}`
          ],
          long: [
            `**Complete Fee Structure & Aid — ${prog.name}**`,
            `• **Regular Comprehensive Batch:** ${prog.fee.standard}`,
            `• **Fast-Track / Specialized Batch:** ${altFee}`,
            `• **Standalone Mock Test Series:** ${prog.fee.mockSeriesOnly}`,
            `\n**Scholarships, Discounts & Payment Plans:**\n• ${kb.feesOverview.discountsAndAid.join("\n• ")}`,
            `\n**Refund Policy:** ${kb.feesOverview.refundPolicy}`
          ]
        });
      }

      return this.formatByDuration({
        short: [
          `**ApexPrep Fee Summary:**`,
          ...kb.programs.map((p) => `• **${p.shortName}:** ${p.fee.standard.split(" for ")[0]} (Mocks: ${p.fee.mockSeriesOnly.split(" for ")[0]})`),
          `• 2-installment 0% plan & merit scholarships available.`
        ],
        medium: [
          `**ApexPrep Fee Structures Across Programs:**`,
          ...kb.programs.map((p) => `• **${p.shortName}:** ${p.fee.standard}`),
          `\n**Discounts & Installments:** ${kb.feesOverview.discountsAndAid.join(" | ")}`
        ],
        long: [
          `**Complete Fee Structures & Financial Aid:**`,
          ...kb.programs.map(
            (p) => `• **${p.name}:**\n  - Regular: ${p.fee.standard}\n  - Mocks Only: ${p.fee.mockSeriesOnly}`
          ),
          `\n**Discounts & Scholarships:**\n• ${kb.feesOverview.discountsAndAid.join("\n• ")}`,
          `\n**Refund Policy:** ${kb.feesOverview.refundPolicy}`
        ]
      });
    }

    renderScheduleResponse(prog) {
      const kb = this.getKB();
      if (prog) {
        return this.formatByDuration({
          short: [
            `**${prog.shortName} Schedules:**`,
            `• **Timings:** ${prog.schedule.batches}`,
            `• **Next Starts:** ${prog.schedule.upcomingStarts}`
          ],
          medium: [
            `**Schedules & Batches — ${prog.name}**`,
            `• **Class Timings:** ${prog.schedule.batches}`,
            `• **Upcoming Intakes:** ${prog.schedule.upcomingStarts}`,
            `• **Course Length:** ${prog.schedule.duration}`,
            `• **Formats:** On-Campus, Live Online, or Hybrid (recordings uploaded within 2 hrs).`
          ],
          long: [
            `**Detailed Schedule & Batch Calendar — ${prog.name}**`,
            `• **Available Time Slots:** ${prog.schedule.batches}`,
            `• **Upcoming Batch Starts:** ${prog.schedule.upcomingStarts}`,
            `• **Total Program Length:** ${prog.schedule.duration}`,
            `• **Delivery Modes:** Attend On-Campus (${kb.businessInfo.campuses.join(", ")}), Live Online, or switch flexibly via Hybrid mode.`,
            `• **Missed-Class Policy:** HD recordings + annotated notes appear on the LMS within 2 hours of every session.`
          ]
        });
      }

      return this.formatByDuration({
        short: [
          `**General Batch Timings:** Morning (8:30–11:30 AM), Evening (4:30–8:30 PM), Weekend (Sat–Sun).`,
          `New cohorts open every 2–4 weeks across Engineering, Medical, SAT/Business, GRE/GMAT, IELTS & CSS.`
        ],
        medium: [
          `**ApexPrep Class Schedules:**`,
          ...kb.programs.map((p) => `• **${p.shortName}:** ${p.schedule.batches} (*Starts:* ${p.schedule.upcomingStarts})`)
        ],
        long: [
          `**Complete Batch Schedules & Upcoming Intakes:**`,
          ...kb.programs.map(
            (p) => `• **${p.name} (${p.schedule.duration}):**\n  - Timings: ${p.schedule.batches}\n  - Intakes: ${p.schedule.upcomingStarts}`
          ),
          `\n**Counseling Hours:** ${kb.businessInfo.counselingHours}`
        ]
      });
    }

    renderRequirementsResponse(prog, uniObj, customUniName) {
      const kb = this.getKB();
      const uniNote = uniObj
        ? `• **${uniObj.name} Specifics:** ${uniObj.requirementsSummary} (Accepted tests: ${uniObj.acceptedTests.join(", ")})`
        : customUniName
          ? `• **${customUniName} Note:** Exact internal cutoffs for ${customUniName} aren't stored in our local KB; please verify their latest prospectus or consult our advisor.`
          : "";

      if (prog) {
        return this.formatByDuration({
          short: [
            `**${prog.shortName} Requirements:**`,
            ...prog.admissionRequirements.map((r) => `• ${r}`),
            uniNote
          ].filter(Boolean),
          medium: [
            `**Admission & Eligibility Requirements — ${prog.name}**`,
            ...prog.admissionRequirements.map((r) => `• ${r}`),
            uniNote,
            `• **ApexPrep Enrollment Docs:** ${kb.registrationProcedure.documentsRequired.join("; ")}`
          ].filter(Boolean),
          long: [
            `**Full Admission & Registration Requirements — ${prog.name}**`,
            ...prog.admissionRequirements.map((r) => `• ${r}`),
            uniNote,
            `\n**Documents Needed to Enroll at ApexPrep:**\n• ${kb.registrationProcedure.documentsRequired.join("\n• ")}`,
            `\n**Official Exam Body Note:** ${kb.registrationProcedure.officialExamNote}`
          ].filter(Boolean)
        });
      }

      return this.formatByDuration({
        short: [
          `**General Requirements:** Minimum 60%–70% prior academic score (UG) or 16-year degree with 2.5+ CGPA (Grad), plus valid ID/Passport.`,
          uniNote
        ].filter(Boolean),
        medium: [
          `**Admission Requirements Overview:**`,
          ...kb.programs.map((p) => `• **${p.shortName}:** ${p.admissionRequirements[0]}`),
          uniNote
        ].filter(Boolean),
        long: [
          `**Detailed Requirements by Program Track:**`,
          ...kb.programs.map((p) => `• **${p.name}:**\n  - ${p.admissionRequirements.join("\n  - ")}`),
          uniNote,
          `\n**Documents for ApexPrep Registration:**\n• ${kb.registrationProcedure.documentsRequired.join("\n• ")}`
        ].filter(Boolean)
      });
    }

    renderRegistrationResponse(prog) {
      const kb = this.getKB();
      const target = prog ? ` for ${prog.shortName}` : "";
      return this.formatByDuration({
        short: [
          `**How to Register${target}:**`,
          `1. Take our free 45-min diagnostic test.`,
          `2. Pick your batch & submit the 3-min online/campus form with ID + transcript.`,
          `3. Pay full fee or 50% installment to unlock your LMS portal within 24 hrs.`
        ],
        medium: [
          `**Registration Procedure${target}:**`,
          ...kb.registrationProcedure.steps.map((s) => `• ${s}`),
          `• **Required Docs:** ${kb.registrationProcedure.documentsRequired.join(", ")}`
        ],
        long: [
          `**Step-by-Step Registration Procedure${target}:**`,
          ...kb.registrationProcedure.steps.map((s) => `• ${s}`),
          `\n**Documents Required:**\n• ${kb.registrationProcedure.documentsRequired.join("\n• ")}`,
          `\n**Important Note:** ${kb.registrationProcedure.officialExamNote}`,
          `\n**Need Help Enrolling?** Call ${kb.businessInfo.phone} or email ${kb.businessInfo.email}.`
        ]
      });
    }

    getContextualSuggestions() {
      const missing = this.getMissingSlots();
      if (missing.includes("program")) {
        return ["Engineering / CS", "Medical / MBBS", "Business / SAT", "MS / GRE / GMAT"];
      }
      if (missing.includes("university")) {
        return ["NUST", "LUMS", "Aga Khan University", "MIT / Oxford"];
      }
      if (missing.includes("duration")) {
        return ["60 minutes (Short)", "120 minutes (Standard)", "180 minutes (Extended)"];
      }
      return ["Fee structure & discounts", "Upcoming batch schedule", "Admission requirements", "How to register?"];
    }

    /**
     * Main entry point: uses Live Gemini API if configured, otherwise local KB engine.
     */
    async respond(userText, aiConfig = {}) {
      this.context.history.push({ role: "user", text: userText });

      // Always extract entities & update slots deterministically first so UI stays synced!
      const localResult = this.generateLocalResponse(userText);

      if (aiConfig.mode === "gemini" && aiConfig.apiKey && aiConfig.apiKey.trim()) {
        try {
          const llmReply = await this.callGeminiWithRAG(userText, aiConfig);
          this.context.history.push({ role: "assistant", text: llmReply });
          return {
            ...localResult,
            reply: llmReply,
            engineUsed: "Gemini Live AI (KB-Grounded)"
          };
        } catch (err) {
          console.warn("Gemini API fallback to local KB engine:", err);
          this.context.history.push({ role: "assistant", text: localResult.reply });
          return {
            ...localResult,
            engineUsed: "KB Semantic Engine (API fallback)",
            warning: `Live API unavailable (${err.message}); answered using local Knowledge Base.`
          };
        }
      }

      this.context.history.push({ role: "assistant", text: localResult.reply });
      return {
        ...localResult,
        engineUsed: "KB Semantic Engine"
      };
    }

    async callGeminiWithRAG(userText, aiConfig) {
      const kb = this.getKB();
      const hits = this.searchKnowledgeBase(userText).slice(0, 4);
      const missing = this.getMissingSlots();
      const prof = this.getDurationProfile();

      const kbSnapshot = {
        businessInfo: kb.businessInfo,
        matchedContext: hits.map((h) => ({ title: h.title, type: h.type, data: h.data })),
        feesOverview: kb.feesOverview,
        registrationProcedure: kb.registrationProcedure,
        programsSummary: kb.programs.map((p) => ({
          name: p.name, tests: p.testsCovered, fee: p.fee, schedule: p.schedule, requirements: p.admissionRequirements
        }))
      };

      const systemPrompt = [
        `You are the AI Admissions & Test Prep Advisor for ${kb.businessInfo.name}.`,
        `STRICT RULES:`,
        `1. Answer ONLY using the provided Custom Knowledge Base JSON below. If information is missing or unsupported, state honestly that it is unavailable in the knowledge base and guide the user to relevant ApexPrep services or counselor contact (${kb.businessInfo.phone}).`,
        `2. Track these 3 mandatory student details:`,
        `   - Program applying for: ${this.context.programName || "NOT YET PROVIDED"}`,
        `   - University name: ${this.context.universityName || "NOT YET PROVIDED"}`,
        `   - Question paper time duration: ${this.context.durationMinutes ? this.context.durationMinutes + " minutes" : "NOT YET PROVIDED"}`,
        missing.length > 0
          ? `3. Politely ask the user for the missing detail(s): ${missing.join(", ")}. Explain that knowing the program gives relevant test info, knowing the university tailors requirements, and knowing the question paper time duration lets you know how long or short your answers should be.`
          : `3. Calibrate your answer length to the user's ${this.context.durationMinutes}-minute paper duration (${prof.answerStyle}: ${prof.description}).`,
        `4. Keep formatting clean with Markdown bolding and bullets.`,
        `\nKNOWLEDGE BASE:\n${JSON.stringify(kbSnapshot)}`
      ].join("\n");

      const model = aiConfig.model || "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(aiConfig.apiKey.trim())}`;

      const contents = this.context.history.slice(-8).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text }]
      }));

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: this.context.durationProfileKey === "short" ? 260 : this.context.durationProfileKey === "long" ? 900 : 520
          }
        })
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`HTTP ${res.status}: ${errText.slice(0, 120)}`);
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Empty response from Gemini API");
      return text;
    }
  }

  window.ApexChatbotEngine = ApexChatbotEngine;
})();
