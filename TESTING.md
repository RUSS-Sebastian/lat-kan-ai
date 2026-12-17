# TESTING.md — Verification Log, Known Limitations & Pre-Deployment Safety

---

## 1. Checks Performed & Observed Results

| Check # | Area | Test Case | Status | Observed Result |
|---|---|---|---|---|
| 1 | Environment | Node & npm availability | **Passed** | Node `v26.13.1`, npm `11.20.0` detected cleanly |
| 2 | Scaffold | Folder structure & config files (`vite`, `tailwind`, `vercel`, `.gitignore`, `.env.example`) | **Passed** | Created cleanly; `.env*` excluded in `.gitignore` |
| 3 | Dependencies | `npm install` | **Passed** | 160 packages installed, 0 vulnerabilities |
| 4 | Production Build | `npm run build` (after Stage 1 updates) | **Passed** | Built cleanly in 5.40s (`dist/assets/*.js`: 67.34 kB gzip, `*.css`: 4.75 kB gzip) |
| 5 | Stage 1 Offline Engine & Assets | 5-category offline matcher, 23 photo thumbnails (`5 cat + 18 item`), 23 Burmese MP3 audio clips + English Web Speech TTS | **Passed** | All 5 categories return 3 matched bilingual ideas; all 23 compressed images and 23 Burmese MP3 clips bundled cleanly in `dist/` |
| 6 | Stage 1 Step 3 Custom Skill Input | Preset skill buttons + optional voice/text `customSkill` input (Burmese & English offline matching + `/api/ai` pass-through) | **Passed** | Verified cotton + Burmese embroidery/sewing, peanuts + custom soap, and custom item + custom drying return 3 ranked ideas cleanly without overwriting Step 1 custom item |
| 7 | End-to-End Flow (Stages 2–3) | `Create (EXIF Shield + Poster + QR) → Sell (Buyer QR + PIN Ledger)` | **Pending** | Will test happy path, error states, offline mode, and `375px` mobile layout as Stages 2–3 are built |

---

## 2. Known Defects & Current Limitations
- Stage 1 (`Discover`) is complete and verified; Stages 2 (`Create`) and 3 (`Sell`) are currently placeholders (next implementation steps).
- `Sales Ledger` stores records in browser `localStorage` on the user's device; clearing browser storage or losing the phone clears local records (documented clearly for users and judges).
- Online AI features require `GEMINI_API_KEY` set in Vercel/server environment variables; otherwise the app intentionally operates in **Offline Fallback Mode**.

---

## 3. Privacy, Consent, Retention & Access-Control Needs Before Real-World Deployment
1. **Informed Consent & Plain-Language Notices:** Keep concise Burmese helper notices explaining why a photo or contact number is requested and confirming that photos are processed locally for GPS stripping.
2. **Data Minimization & Retention:** Avoid storing personal addresses or national IDs. Keep product photos and sales records strictly on-device unless opt-in encrypted cloud backup is added with a clear deletion policy.
3. **Access Control on Shared Devices:** Maintain the 4-digit PIN lock (`SHA-256` salted hash) with quick-lock and auto-lock timeout for women sharing household phones.
4. **AI Output Verification (Safe Domain):** Before real rural deployment, conduct local Burmese language & food-safety review of AI prompt templates with local women entrepreneurs and community partners.
5. **Server Rate-Limiting:** Add per-IP rate limiting and request size caps on `/api/ai` before public launch to prevent free-tier quota abuse.
