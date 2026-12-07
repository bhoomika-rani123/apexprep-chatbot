# ApexPrep AI — Educational Testing & Admissions Chatbot

An interactive, AI-powered customer support and admissions advisor website for an educational testing and test-preparation service (**ApexPrep Testing & Admissions Academy**).

## Quick Start (File Explorer)
1. Open `C:\Users\ADMIN\.gemini\antigravity\scratch\apexprep-chatbot` in Windows File Explorer.
2. Double-click **`index.html`** to launch the chatbot directly in your default web browser (no server, Python, or Node.js installation required).

## Key Features
- **Custom Business Knowledge Base (`knowledge-base.js`)**:
  - Covers 6 test-prep tracks (Engineering & CS: NET/ECAT/FAST/GIKI/SAT; Medical: MDCAT/AKU/NUMS/MCAT; Business: SAT/LCAT/IBA; Graduate: GRE/GMAT/GAT; English Proficiency: IELTS/TOEFL/DET; Competitive Exams: CSS/PMS).
  - Includes university profiles, admission requirements, fee structures, scholarships, installment & refund policies, batch schedules, 5-step registration procedure, and FAQs.
  - Includes an in-app **Knowledge Base Explorer** where you can browse all data or add custom KB entries.
- **Guided Student Intake & Context Memory (`chatbot-engine.js`)**:
  - Proactively asks the user for:
    1. **Target Program** (to surface relevant test prep tracks)
    2. **University Name** (to tailor accepted tests & requirements)
    3. **Question Paper Time Duration** (to dynamically calibrate answer length — *Concise* for `<= 60 min`, *Balanced* for `61–120 min`, *Detailed* for `> 120 min` — plus exam pacing advice).
  - Maintains conversational context across follow-up turns (e.g., asking *"What is the fee?"* or *"How do I register?"* remembers your active program and university).
- **Unknown & Unsupported Query Handling**:
  - Refuses out-of-scope requests (e.g., leaked papers, visa/legal advice, unrelated trivia) and low-confidence queries without fabricating answers, guiding users to relevant prep services or admissions counseling.
- **Optional Live Gemini AI Mode**:
  - Works 100% offline using the built-in **KB Semantic Engine**, or connect a Gemini API key under **AI Settings** for KB-grounded RAG generation.

## Project Files
- `index.html` — Web application layout & modals
- `styles.css` — Responsive UI styling
- `knowledge-base.js` — Structured educational testing knowledge base
- `chatbot-engine.js` — Entity extraction, slot tracking, duration calibration, KB retrieval & optional Gemini RAG
- `app.js` — UI controller & persistence
