# TESTING.md — Verification Log, Known Limitations & Pre-Deployment Safety

---

## 1. Checks Performed & Observed Results

| Check # | Area | Test Case | Status | Observed Result |
|---|---|---|---|---|
| 1 | Environment | Node & npm availability | **Passed** | Node `v26.13.1`, npm `11.20.0` detected cleanly |
| 2 | Scaffold | Folder structure & config files (`vite`, `tailwind`, `vercel`, `.gitignore`, `.env.example`) | **Passed** | Created cleanly; `.env*` excluded in `.gitignore` |
| 3 | Dependencies | `npm install` | **Passed** | 160 packages installed, 0 vulnerabilities |
| 4 | Production Build | `npm run build` (Full MVP Stages 1–3) | **Passed** | Built cleanly with zero errors across Stage 1 (Discover), Stage 2 (Create), and Stage 3 (Sell) |
| 5 | Stage 1 Researched Catalog & Assets | 24 researched products (`Crops & Sweets` + `Bamboo & Crafts`) + 24 product photos + 23 category/item photos + 23 Burmese MP3 clips | **Passed** | Verified `58/58` image refs exist (`0` missing); Starter vs Experienced cleanly differentiates top cards across all 14 paths |
| 6 | Stage 1 Voice & Smart Router | Continuous voice input (6.5s start / 3.8s silence timeout) + Tap-vs-Voice router (`Tap -> Curated`, `Voice+Online -> Gemini 3.5 Flash-Lite`, `Voice+Offline -> Fallback`) | **Passed** | Verified Tap-Only returns `source: 'curated'` instantly; `/api/ai` auto-retries `503` once after 1.2s |
| 7 | Stage 2 Binary EXIF/GPS Privacy Shield & Order QR | Binary JPEG `APP1` GPS detection + synthetic GPS injection (`21.975° N, 96.0836° E`, `168 bytes`) + Canvas 0-byte strip + `#order=...` Burmese Unicode encode/decode | **Passed** | Verified in Node: binary parser detects `168 bytes` GPS EXIF and confirms `0 bytes` on clean JPEG; Order QR round-trips Burmese Unicode cleanly |
| 8 | Stage 3 Buyer Quick-Order & 4-Digit PIN Sales Ledger | `#order=...` auto-open, Viber/SMS/Copy pre-filled message, `SHA-256` salted PIN setup/verify/reset, `localStorage` ledger, CSV export, Top-Seller Restock Tip | **Passed** | Verified sales summary, CSV export, synthetic demo rows, and production bundle compile cleanly |
| 9 | Plain Burmese Comprehension & QR Clarity | Independent rural Burmese copy audit across catalog + Results cards; compact `#o=` catalog QR (`640px`, `356px` poster box, `imageSmoothingEnabled = false`) | **Passed** | Zero formal textbook terms, math ratios, or hardcoded MMK selling prices left; catalog QR shrunk to ~62 chars for crisp mobile scanning |
| 10 | Rural Mobile UX/UI Polish (Stages 1–3) | Explicit step counters (`အဆင့် X / Y`), audio hint, cost undo (`-၁,၀၀၀`) + zero-cost guard, plain Privacy Shield verdict, full-width `360px` inputs, `56px` (`h-14`) PIN keypad, 2-step PIN confirmation, zero-typing saved-product sale chips, 2-tap safe delete | **Passed** | `npm run build` passed cleanly (`110.14 kB` gzip, 0 warnings/errors) |
| 11 | Stage 3 Change PIN & Zero-Typing 2-Picture PIN Recovery | Salted `SHA-256` 2-picture recovery key setup/update, order-sensitive verification, duplicate/invalid pair rejection, non-destructive Forgot PIN reset preserving sales rows, 5-attempt 30s cooldown, Change PIN (current → new → confirm), last-resort full reset | **Passed** | Node assertions (`ALL_PIN_RECOVERY_TESTS_PASSED`) + `npm run build` passed cleanly (0 errors) |

---

## 2. Known Defects & Current Limitations
- **Remaining 3 categories in Stage 1** (`Savory/Delta`, `Yarn/Fabric`, `Village Specialties`) currently use 11 curated starter cards with item photos rather than expanded Starter/Experienced pairs (working cleanly with 0 missing assets; queued for post-MVP expansion).
- **`Sales Ledger`** stores records in browser `localStorage` on the user's device; clearing browser storage or losing the phone clears local records (clearly disclosed in UI and `README.md`).
- **Live AI (`/api/ai`)** requires `GEMINI_API_KEY` set on Vercel and runs on the deployed Vercel URL (local `npm run dev` runs Vite frontend only and intentionally falls back to Offline Guide). Google Free Tier `gemini-3.5-flash-lite` may occasionally return temporary `503` demand spikes, handled gracefully via 1-time retry + instant Offline Fallback.

---

## 3. Privacy, Consent, Retention & Access-Control Needs Before Real-World Deployment
1. **Informed Consent & Plain-Language Notices:** Keep concise Burmese helper notices explaining why a photo or contact number is requested and confirming that photos are processed locally for GPS stripping.
2. **Data Minimization & Retention:** Avoid storing personal addresses or national IDs. Keep product photos and sales records strictly on-device unless opt-in encrypted cloud backup is added with a clear deletion policy.
3. **Access Control on Shared Devices:** Maintain the 4-digit PIN lock (`SHA-256` salted hash) with quick-lock and auto-lock timeout for women sharing household phones.
4. **AI Output Verification (Safe Domain):** Before real rural deployment, conduct local Burmese language & food-safety review of AI prompt templates with local women entrepreneurs and community partners.
5. **Server Rate-Limiting:** Add per-IP rate limiting and request size caps on `/api/ai` before public launch to prevent free-tier quota abuse.
