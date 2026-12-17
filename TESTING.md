# TESTING.md — Verification Log, Known Limitations & Pre-Deployment Safety

---

## 1. Checks Performed & Observed Results

| Check # | Area | Test Case | Status | Observed Result |
|---|---|---|---|---|
| 1 | Environment | Node & npm availability | **Passed** | Node `v26.13.1`, npm `11.20.0` detected cleanly |
| 2 | Scaffold | Folder structure & config files (`vite`, `tailwind`, `vercel`, `.gitignore`, `.env.example`) | **Passed** | Created cleanly; `.env*` excluded in `.gitignore` |
| 3 | Dependencies | `npm install` | **Passed** | 160 packages installed, 0 vulnerabilities |
| 4 | Production Build | `npm run build` (after Stage 1) | **Passed** | Built cleanly in 11.38s (`dist/assets/*.js`: 62.48 kB gzip, `*.css`: 3.95 kB gzip) |
| 5 | Stage 1 Offline Engine | `getOfflineDiscoverIdeas` (`peanuts+cooking`, `bamboo+weaving`, empty input, Burmese note `ငရုတ်`) | **Passed** | Returned 3 relevant bilingual ideas across all 4 test cases with zero errors |
| 6 | End-to-End Flow (Stages 2–3) | `Create (EXIF Shield + Poster + QR) → Sell (Buyer QR + PIN Ledger)` | **Pending** | Will test happy path, error states, offline mode, and `375px` mobile layout as Stages 2–3 are built |

---

## 2. Known Defects & Current Limitations
- Modules `Discover`, `Create`, and `Sell` are currently at the **scaffold stage** (next implementation step).
- `Sales Ledger` stores records in browser `localStorage` on the user's device; clearing browser storage or losing the phone clears local records (documented clearly for users and judges).
- Online AI features require `GEMINI_API_KEY` set in Vercel/server environment variables; otherwise the app intentionally operates in **Offline Fallback Mode**.

---

## 3. Privacy, Consent, Retention & Access-Control Needs Before Real-World Deployment
1. **Informed Consent & Plain-Language Notices:** Keep concise Burmese helper notices explaining why a photo or contact number is requested and confirming that photos are processed locally for GPS stripping.
2. **Data Minimization & Retention:** Avoid storing personal addresses or national IDs. Keep product photos and sales records strictly on-device unless opt-in encrypted cloud backup is added with a clear deletion policy.
3. **Access Control on Shared Devices:** Maintain the 4-digit PIN lock (`SHA-256` salted hash) with quick-lock and auto-lock timeout for women sharing household phones.
4. **AI Output Verification (Safe Domain):** Before real rural deployment, conduct local Burmese language & food-safety review of AI prompt templates with local women entrepreneurs and community partners.
5. **Server Rate-Limiting:** Add per-IP rate limiting and request size caps on `/api/ai` before public launch to prevent free-tier quota abuse.
