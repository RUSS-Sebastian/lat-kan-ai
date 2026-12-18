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
| Mobile-first Burmese Plum UI, bilingual (`MY`/`EN`) toggle, Online/Offline detector | **Implemented** | Active in `src/App.jsx`, `src/index.css`, and `src/hooks/useOnlineStatus.js` |
| Stage 1: Discover (5 photo categories, 18 items, offline Burmese audio pronunciation, continuous voice custom skill, 2-choice comfort level, Save for Later) | **Implemented** | `src/components/discover/DiscoverFlow.jsx`, `src/data/discoverCatalog.js`, `src/services/speechPlayer.js`, `src/hooks/useSpeechInput.js` |
| Smart Tap-vs-Voice Router & `/api/ai` (`gemini-3.5-flash-lite` + 503 auto-retry) | **Implemented** | Predefined taps load instant researched cards with photos (24 researched in Crops & Sweets + Bamboo & Crafts); Voice/Custom calls live Gemini online with automatic offline fallback |
| Stage 2: 1-Question-Per-Screen Fair Price Builder (Banknote cost + Break-even floor + 3 plain village price tiers + Loss Shield) | **Implemented** | `src/components/create/CreateFlow.jsx` — replaces risky hardcoded MMK prices |
| Stage 2: Pure-JS Binary JPEG EXIF/GPS Parser & 0-Byte Canvas Privacy Stripper | **Implemented** | `src/services/exifPrivacy.js` — detects real GPS/EXIF bytes locally and re-verifies 0 bytes after Canvas re-encode |
| Stage 2: Care-Time Pickup Window, 3-Tone Editable Captions (`action: "copy"`), Selling Picture PNG & Stateless Order QR (`#order=...`) | **Implemented** | `src/services/posterCanvas.js`, `src/services/orderQr.js`, `api/ai.js` |
| Stage 3: Stateless Buyer Quick-Order Card (`#order=...` QR scan + Viber/SMS/Copy) | **Implemented** | `src/components/sell/BuyerOrderView.jsx` |
| Stage 3: 4-Digit PIN Private Sales Ledger (`SHA-256` salted hash, zero-typing 2-Picture Recovery Key, Change PIN, non-destructive Forgot PIN reset, `localStorage`, Today/Total/Profit, CSV/Copy export, Top-Seller Restock Tip) | **Implemented** | `src/components/sell/SellLedgerFlow.jsx`, `src/components/sell/PinSecurityControls.jsx`, `src/services/salesLedger.js` |
| Synthetic GPS-tagged demo JPEG photo & 3 synthetic sample sales rows | **Simulated / Demo** | Clearly labeled with `Demo` UI badges; 100% synthetic data for safe stage demos |
| Expanded researched finished-product photos for remaining 3 categories (Savory/Delta, Yarn/Fabric, Village Specialties) | **Planned (Post-MVP)** | Currently uses 11 curated starter cards with item photos (0 broken assets) |
| Optional opt-in encrypted cloud backup for multi-device ledger recovery | **Planned (Next Milestone)** | Currently on-device `localStorage` with clear user disclaimer |

---

## 4. Feasibility, Costs & Scalability

- **Estimated Operating Cost:** **$0/month** on Vercel Free Hobby Tier + Gemini API Free Tier + 100% client-side EXIF stripping, Canvas posters, Stateless QR, and `localStorage` ledger (zero database server cost).
- **Key Dependencies:** Browser support for HTML5 Canvas & Web Crypto (standard on modern Android Chrome), optional Gemini API key for online AI features (non-blocking thanks to Offline Fallback).
- **Potential Local Partners:** Rural women's self-help groups, village micro-enterprise NGOs/CBOs (e.g., local livelihoods trainers), and community digital-literacy facilitators.
- **Maintenance & Next Milestone:** Conduct a small township usability pilot with 10–15 rural women sellers to validate Myanmar copy readability, test low-end Android performance, and add optional encrypted cloud backup for multi-device recovery.
