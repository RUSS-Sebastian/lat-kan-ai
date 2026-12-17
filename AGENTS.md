# AGENTS.md — AI Agent Rules (APTYPS 2026 Hackathon)

> **Theme:** *"Innovative Digital Solutions to Empower Women"* (SDG 5)  
> **Agent Role:** Research, brainstorm winning ideas, write/test code, and keep repo docs submission-ready.

---

## 1. Project Context (Locked — System Flow Approved)
- **Project Name:** **Lat-Kan AI (လက်ကမ်း AI)** — *From Local Skills to Digital Markets*
- **Target User Group:** Adult rural Myanmar women with low-end Android phones, limited digital/typing confidence, unpaid household care schedules, shared family phones, and unstable village internet.
- **Barrier & Empowerment Outcome:** Reduces low-margin raw-material sales, typing/design friction, online GPS/doxxing risk, messy chat orders, and shared-phone income invisibility → women independently turn local skills/resources into privacy-safe digital sales and privately tracked personal income.
- **Core End-to-End Journey:** **Discover** (local resources + skills → 3 AI/offline product ideas → pick 1) → **Create** (photo + automatic EXIF/GPS Privacy Shield → zero-typing price & care-time pickup window → AI/offline 3-tone captions + 1 packaging tip → Poster PNG + Stateless Order QR) → **Sell** (FB/Viber share → Buyer QR Quick-Order card → pre-filled Viber/SMS order → 4-digit PIN Private Sales Ledger + top-seller tip).
- **Tech Stack (Locked):** React 18 + Vite + Tailwind CSS + Lucide Icons; Vercel Serverless Function (`/api/ai`) calling Gemini API (`gemini-2.5-flash`) with automatic client-side Offline Fallback; custom pure-JS Binary JPEG EXIF/GPS Parser & HTML5 Canvas 0-byte Stripper; HTML5 Canvas Poster PNG + `qrcode` Stateless Order QR (`#order=...`); `localStorage` + Web Crypto `SHA-256` 4-digit PIN Private Sales Ledger; optional Web Speech API voice input; hosted on Vercel.

---

## 2. Optimize for the 100-Point Judging Rubric
Every idea, architecture choice, and feature must target these weights:
- **Innovation & Creativity (20 pts):** Original, suitable approach; meaningful tech with clear added value.
- **Impact on Women (20 pts):** Plausible, credible benefit with evidence/reasoned logic and measurable outcomes.
- **Relevance to Theme (15 pts):** Genuine problem for a specific group of women; clear empowerment context.
- **Technical Implementation (15 pts):** Working end-to-end journey, sound architecture, integration, testing, explainable code.
- **Feasibility & Scalability (10 pts):** Realistic scope, likely costs, partners, dependencies, maintenance, and next milestone.
- **User Experience & Design (10 pts):** Usability, accessibility, mobile/local-context fit.
- **Presentation & Demonstration (10 pts):** Smooth live demo and honest separation of limitations.

---

## 3. Research & Brainstorming Rules
1. **Start with a Person, Not a Technology:** Define **Who benefits** -> **Which barrier** -> **What changes** (concrete feature-to-benefit pathway). Never claim broad social impact without tracing how the feature delivers it.
2. **Strict Honesty (No Hallucinated Evidence):** Base insights on credible research or reasoned explanation. **NEVER invent survey results, statistics, or user interviews.** Explicitly label any unvalidated claim as `[Assumption]`.
3. **High-Scoring Scope:** Prioritize ideas that are original, immediately demonstrable in one manageable workflow, sustainable after the event, and free of paid APIs.
4. **Safe Domain Check:** If an idea touches **health, legal, financial, safeguarding, or emergency support**, flag expert-review and verification requirements and include visible prototype disclaimers.

---

## 4. Coding & Architecture Rules
Follow the **6-step workflow**: clarify user need -> plan small understandable step -> implement incrementally -> explain logic clearly -> run & test -> fix & log limitations.

1. **One Complete Journey First:** Build one working start-to-finish flow with a visible empowerment outcome before adding secondary features.
2. **Live-Web Deployable + Offline-Safe:** Final submission requires a **Live Website** AND **GitHub repo**, while live demos must survive bad Wi-Fi. Build lightweight web apps that deploy easily (e.g., static build) and run locally/offline on pre-seeded synthetic data with zero paid or fragile external APIs.
3. **Honest Feature Labels:** Separate **Implemented**, **Simulated/Mocked** (add subtle `Demo / Simulated` UI badges where mocked), and **Planned** features. Never fake mocked logic as real.
4. **Context-Aware UX:**
   - Mobile-first, readable layout, high contrast, accessible controls (keyboard/ARIA, clear labels).
   - Plain, low-friction language suitable for limited digital confidence; clean UTF-8 / Myanmar Unicode support where relevant.
   - Always implement clear **empty**, **loading**, and **error** states.
   - On every form/input, state **what is requested and why it is needed**.
5. **Explainable Code (Q&A Ready):** Keep code simple, modular, and readable. Add concise "why" comments on core logic and mocks so teammates can explain any function to judges. After edits, briefly explain what changed and what is real vs. mocked.

---

## 5. Privacy, Security & Verification
- **Synthetic Data Only:** Strictly synthetic or anonymized data in seeds, tests, and UI. Never include real names, stories, contacts, or precise locations.
- **Zero Secrets:** Never hardcode, log, or commit API keys, tokens, passwords, or `.env` files. Keep `.env*` in `.gitignore`.
- **Data Minimization:** Collect only fields strictly required for the user journey.
- **AI-in-Product Guardrail:** If the app itself uses AI, document its role, add fallback UI for wrong/failed outputs, and note pre-release validation needs.
- **Test Every Feature:** Before moving on, test: (1) happy-path end-to-end journey, (2) failure cases (empty/invalid input, offline/error state), (3) mobile layout and console errors.

---

## 6. Repo Docs to Keep Updated
Proactively update these whenever packages, mocks, or tests change:
- **`README.md`:** Project overview, target user/problem/evidence vs. assumptions, one-command setup, **Implemented / Simulated / Planned** table, feasibility (costs, partners, dependencies, maintenance, next milestone).
- **`DISCLOSURE.md`:** AI tools & roles, all libraries/templates/icons/datasets with source & license, pre-existing vs. new work.
- **`TESTING.md`:** Checks performed, observed results, known defects, privacy/consent/retention/access-control needs before real deployment.
