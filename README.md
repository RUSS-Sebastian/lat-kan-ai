# Lat-Kan AI (လက်ကမ်း AI) — *From Local Skills to Digital Markets*

> **APTYPS 2026 Digital Future Bootcamp & Vibe Coding Hackathon**  
> **Theme:** *"Innovative Digital Solutions to Empower Women"* (SDG 5 — Gender Equality)  
> **Tagline:** *Her Skills. Her Safety. Her Income.*

---

## 1. Overview & Target User

**Lat-Kan AI (လက်ကမ်း AI)** is a mobile-first, bilingual (**Burmese default + English toggle**) web application built for **adult rural Myanmar women** using low-end Android phones amid limited digital/typing confidence, unpaid household care schedules, shared family phones, and unreliable village internet.

### Core End-to-End Journey (`Discover → Create → Sell`)
1. **Discover:** Tap local resources (e.g., peanuts, bamboo, sesame, cotton) and existing skills (cooking, preserving, weaving, sewing) → AI (or built-in Offline Village Guide) suggests **3 value-added product ideas** with prep/packaging tips and estimated price ranges → 1-tap handoff to Create.
2. **Create:** Upload a product photo → **Client-Side Privacy Shield** detects hidden JPEG EXIF/GPS location metadata and strips it to **0 bytes** → zero-typing banknote price buttons & **Care-Time Pickup Window** → AI (or Offline Templates) drafts **3 Burmese/English captions + 1 packaging/photo tip** → seller confirms → exports **Poster PNG + Stateless Order QR**.
3. **Sell:** Share poster & caption to Facebook/Viber/SMS → buyer scans Order QR (or opens link) → picks quantity → sends pre-filled Viber/SMS order → seller logs completed sales privately inside a **4-Digit PIN Sales Ledger** with daily/total earnings and a top-seller restock tip.

### Evidence Base vs. Assumptions
- **Verified Context Evidence:**
  - *UNDP & UN Women (Uneven Burdens: Women in Myanmar's Crisis Economy):* ~42% of women in Myanmar have no personal income (nearly double men's rate); women carry nearly 2x men's daily unpaid care/domestic workload and increasingly turn to home-based social commerce (Facebook/Viber).
  - *FAO / ILO:* Rural women supply ~39–43% of agricultural labor and run home-based crafts yet often earn ~20–30% less and rely on low-margin raw-material sales.
  - *GSMA Connected Women & LIRNEasia (Myanmar):* Women are ~29% less likely to own a mobile phone than men, frequently share household phones, and benefit from icon-first, low-typing interfaces.
  - *UN Women & ITU (TFGBV):* Online harassment and location/privacy risks deter women from participating safely in digital spaces.
- **Explicit `[Assumption]` Items (To Validate in Field Pilot):**
  - `[Assumption]` Shifting raw rural crops (e.g., peanuts) into packaged home snacks can raise unit profit margins locally; actual margins vary by township ingredient and fuel costs.
  - `[Assumption]` Pre-filled QR order messages reduce seller chat-typing friction for local Viber/Facebook buyers.

---

## 2. One-Command Local Setup

```bash
npm install
npm run dev
```

To test **Live AI** locally, copy `.env.example` to `.env.local` and provide your own `GEMINI_API_KEY` (never commit `.env*` files). Without an API key or without internet, Lat-Kan AI automatically runs in **Offline Fallback Mode**.

### Production Build (Vercel / Static Web)
```bash
npm run build
```
Set `GEMINI_API_KEY` in Vercel Project Settings → Environment Variables so `/api/ai` runs securely server-side.

---

## 3. Feature Status: Implemented / Simulated / Planned

| Module / Feature | Status | Notes |
|---|---|---|
| Project scaffold, bilingual (`MY`/`EN`) header, Online/Offline detector | **Implemented** | Active in `src/App.jsx` & `src/hooks/useOnlineStatus.js` |
| `/api/ai` serverless Gemini proxy (`discover` action) + automatic offline fallback | **Implemented** | Live Gemini `2.5-flash` in `api/ai.js` when `GEMINI_API_KEY` is set; auto-switches to `src/data/discoverCatalog.js` offline |
| Stage 1: Discover (Zero-typing 2-tap Resources/Skills + optional Voice + 3 product cards + 1-tap handoff) | **Implemented** | Guided low-literacy flow in `src/components/discover/DiscoverFlow.jsx` |
| Stage 2: Binary JPEG EXIF/GPS Scanner & 0-Byte Stripper | **Planned (Next Step)** | Pure client-side binary parser + Canvas stripper |
| Stage 2: Banknote Price Setup, Care-Time Window, AI Copy, Poster PNG + Order QR | **Planned (Next Step)** | HTML5 Canvas + `qrcode` stateless `#order=...` payload |
| Stage 3: Stateless Buyer Quick-Order Card + 4-Digit PIN Sales Ledger | **Planned (Next Step)** | `localStorage` + Web Crypto `SHA-256` PIN lock |
| Pre-seeded demo seller, sample sales, and sample GPS-tagged JPEG photo | **Simulated / Demo** | Strictly synthetic data for safe stage demos |

---

## 4. Feasibility, Costs & Scalability

- **Estimated Operating Cost:** **$0/month** on Vercel Free Hobby Tier + Gemini API Free Tier + 100% client-side EXIF stripping, Canvas posters, Stateless QR, and `localStorage` ledger (zero database server cost).
- **Key Dependencies:** Browser support for HTML5 Canvas & Web Crypto (standard on modern Android Chrome), optional Gemini API key for online AI features (non-blocking thanks to Offline Fallback).
- **Potential Local Partners:** Rural women's self-help groups, village micro-enterprise NGOs/CBOs (e.g., local livelihoods trainers), and community digital-literacy facilitators.
- **Maintenance & Next Milestone:** Conduct a small township usability pilot with 10–15 rural women sellers to validate Myanmar copy readability, test low-end Android performance, and add optional encrypted cloud backup for multi-device recovery.
