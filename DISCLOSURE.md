# DISCLOSURE.md — AI Usage, Libraries, Licenses & Work Attribution

> Prepared in accordance with **APTYPS 2026 Hackathon Responsible AI & Disclosure Rules**.

---

## 1. AI Tools Used & Roles

| AI Tool | Role in Development | Human Oversight |
|---|---|---|
| **Antigravity (Google Deepmind AI Coding Assistant)** | Brainstorming refinement, system-flow structuring, scaffolding folder structure, writing modular React/Vite/Tailwind code, and drafting documentation. | Team selected the target user group, finalized the Lat-Kan AI concept, approved the system flow and tech stack, reviewed generated outputs, and conducts all testing & live demo verification. |
| **Google Gemini API (`gemini-3.5-flash-lite`)** *(In-Product AI — Implemented across Stages 1–3 with Offline Fallback)* | Powers online custom product ideation when the seller speaks or types an unlisted item/skill (Stage 1), plus Burmese/English sales copywriting (Stage 2) and optional sales restock tips (Stage 3). Predefined tap-only selections use our instant researched local catalog directly. | Strict human-in-the-loop confirmation before posting; visible source badges (`Researched Guide` / `AI Match` / `Offline Guide`); automatic 503 retry + deterministic offline fallback. |

---

## 2. Open-Source Libraries & Assets

| Package / Asset | Version | Source | License | Purpose |
|---|---|---|---|---|
| `react` / `react-dom` | `^18.3.1` | npm (Meta) | MIT | Component UI framework |
| `vite` | `^6.0.7` | npm | MIT | Fast build tool & dev server |
| `@vitejs/plugin-react` | `^4.3.4` | npm | MIT | Vite React fast refresh & JSX transform |
| `tailwindcss` | `^3.4.17` | npm | MIT | Utility-first mobile-responsive CSS |
| `postcss` / `autoprefixer` | `^8.4.49` / `^10.4.20` | npm | MIT | CSS processing |
| `lucide-react` | `^0.469.0` | npm | ISC | Accessible vector UI icons |
| `qrcode` | `^1.5.4` | npm | MIT | Client-side Order QR generation |
| `heic2any` | `^0.0.4` | npm (`alexcorvi/heic2any`) | MIT | Lazy-loaded client-side iPhone `.HEIC`/`.HEIF` photo decoding in Chrome/Edge |
| `Noto Sans Myanmar` | Webfont (optional online) | Google Fonts | OFL 1.1 | Clean Myanmar Unicode rendering (falls back to system fonts offline) |

---

## 3. Data & Synthetic Samples
- **Zero real personal data** is included anywhere in this repository.
- All demo seller names, phone numbers (`09-000-000-000`), sample sales records, and demo GPS-tagged JPEG photos are **100% synthetic**.
- The Home hero artwork (`public/images/hero-woman.jpg`) was adapted from team-provided brand artwork; the 3 Home editorial card illustrations (`public/images/home-*.jpg`), 5 category thumbnails (`public/images/cat-*.jpg`), 18 sub-item thumbnails (`public/images/item-*.jpg`), and 24 finished-product photos (`public/images/prod-*.jpg`) were generated with Nano Banana (Google image generation) specifically for this project and compressed locally for offline-first rural Android performance.
- The 23 bundled offline Burmese voice pronunciation clips (`public/audio/my/*.mp3`) were generated via Google Translate TTS (`tl=my`) for reliable offline Burmese audio accessibility on low-end Android devices that lack system Burmese TTS voices.

---

## 4. Pre-Existing vs. New Work
- **Pre-Existing:** Only the standard open-source libraries listed in Section 2 and public hackathon briefing materials.
- **New Work (Built During Hackathon):** All application architecture, `SYSTEM_FLOW.md`, bilingual copy, EXIF/GPS Privacy Shield logic, Canvas Poster & Stateless QR modules, PIN Sales Ledger, Offline Fallback catalog, and documentation were authored newly for APTYPS 2026.
