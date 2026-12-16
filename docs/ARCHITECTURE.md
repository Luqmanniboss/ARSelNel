# ARSelNel Architecture & Baseline Reference

## 1. Current System Architecture
ARSelNel is a static-hosted, multi-page vanilla web application deployed on **Vercel** (`https://arselnel-seven.vercel.app`) backed by **Supabase** (Authentication, Postgres CMS, Storage).

- **Core Shell & Styling:** `assets/css/student-shell.css`, `assets/css/app-theme.css`, `assets/js/student-shell.js`, `assets/js/auth-guard.js`
- **Global Bilingual Engine (BM/EN):** `assets/js/arselnel-i18n.js` + lazy-loaded dictionaries in `assets/js/locales/` + `kotak_arselnel/kotak-i18n-bridge.js`
- **Feature Flags:** `assets/js/arselnel-feature-flags.js` (`explodedView: true`, `organelleInspection: true`, `livingCell: true`, `MASTER_KILL_SWITCH: false`)
- **Immersive 3D/AR Modules (`assets/js/immersive/`):**
  - `cell-organelle-groups.js` — Cohesive organelle grouping & cutaway unit selection for `models/animal_cell_final.glb` (2.70 MB, 15 meshes) and `models/plant_cell_arselnel.glb` (12.84 MB, 155 meshes)
  - `ar-exploded-view.js` — Radial Box3-centroid organelle separation (0–100%) with exact transform/material restoration
  - `immersive-ui-dock.js` — Adaptive Exploded View dock (inline in CellQuest, compact dynamic HUD in Kotak ARSelNel)
  - `ar-organelle-inspector.js` — True `(0,0,0)` pivot individual organelle focus, bounded gesture layer, dynamic organelle gradient borders, and 3-state mobile sheet (`compact` / `expanded` / `focus`)
  - `ar-living-cell.js` — 11 organelle functional animations, 46 guided scientific steps, BM/EN, optional Web Speech narration
  - `assets/js/organelle-icons.js` — 13 anatomical inline SVG icons

## 2. Active Page Inventory
| Module | Active HTML Entry | Purpose |
|---|---|---|
| Landing / Auth | `index.html`, `auth/login.html`, `auth/register.html`, `auth/callback.html` | Welcome, sign-in, registration, OAuth callback |
| Student Dashboard | `halaman_utama/code.html` | Main student home, progress overview, guided tour |
| CellQuest 3D | `cellquest/code.html` | Interactive 3D Animal & Plant cells, Exploded View, Inspection, Living Cell |
| Kotak ARSelNel | `kotak_arselnel/code.html`, `kotak_arselnel/marker-print.html` | MindAR 5-marker WebAR hub (4 simultaneous modules, 3DoF POV Lock) & card print |
| Makmal Eksplorasi 3D Maya | `cellquest/adventure.html` | 8-station 3D virtual organelle lab, quiz, certificate |
| Nota Interaktif | `nota_pembelajaran/code.html`, `butiran_nota/code.html` | Form 1 KSSM/DLP interactive notes & PDF viewer |
| Pustaka Video | `perpustakaan_video/code.html`, `pemain_video/code.html` | Video library & player |
| SelBot AI | `selbot_ai/code.html` | AI science tutor (Gemini/OpenAI/Groq + Local Curriculum fallback) |
| Kuiz & Permainan | `kuiz_interaktif/code.html`, `hab_permainan/code.html`, `keputusan_permainan/code.html`, `games/labelkan-organel.html`, `games/klasifikasi-sel.html`, `games/organisasi-kehidupan.html`, `games/misi-makmal-sains.html` | Interactive quiz + 4 Form 1 Science games |
| Profil, Tetapan & Panduan | `profil/code.html`, `tetapan/code.html`, `manual_penggunaan/code.html`, `bantuan_maklumat/code.html` | Profile, language/settings, user manual & help |
| Teacher & Admin Portal | `admin/login.html`, `admin/dashboard.html`, `admin_dashboard/code.html` | CMS & student management |

## 3. Accepted Baseline & Retired Phases
- **Accepted Baseline Checkpoint:** `fabcba591430043d1810dbf50cadd57208e140c6` (Phase 4.2.8).
- **Retired Phases:** Phase 4.3 (`ar-cell-organisation.js`, `test_phase43_cell_organisation.js`) and Phase 4.4 (`ar-journey-inside-cell.js`, `test_phase44_journey_inside_cell.js`) were cancelled by user decision to avoid feature overlap.

## 4. Testing Workflow
- Automated tests live in `tests/` and run locally via **Node.js + Headless Chrome CDP** (zero external test framework bloat).
- **27 Baseline Suites (345 test cases):** `test_phase29_*` through `test_phase428_*` + `test_phase50_51_cleanup_and_ui_audit.js`.
- Always restore `kotak_arselnel/assets/manual/13_makmal_eksplorasi_3d.webp` and `14_kuiz_stesen_organel.webp` after running `test_phase29_restore_makmal_3d_maya.js`, and remove temporary `.tmp_p*` directories before commit.

## 5. Known Technical & Accessibility Limitations
- **WebGL / MindAR Canvas:** 3D organelle canvases and live camera AR overlays cannot be navigated natively by screen readers; HTML structure lists, ARIA-labeled controls, and text/voice Living Cell descriptions serve as the accessible equivalent.
- **Physical Device Verification:** Headless Chromium CDP validates layout, hit-testing, WebGL memory, and DOM accessibility, but real camera tracking, iOS Safari `DeviceOrientationEvent` gyroscope, and thermal GPU performance must be verified on physical iPhone/iPad/Android devices over HTTPS.

## 6. Production Deployment Checklist
1. Verify `git status --short` contains only intended files (no `.tmp_p*`, no credentials, no unintended GLB/SQL changes).
2. Confirm Git-tracked repo size `< 330 MB`.
3. Confirm all 27 baseline suites + current phase suite pass with 0 failures.
4. Commit & push manually via GitHub Desktop → verify Vercel Production build commit hash → run HTTPS smoke test on mobile & desktop.

## 5. Developer QA Notes & Superseded Tests (Phase 5.2.8.2)
- **Google OAuth Live Verification (Pending):** Lightweight post-login profile completion (flexible Form 1 class + gender) is implemented for new Google OAuth student sign-ups, while legacy accounts remain unaffected. Live production Google OAuth smoke testing remains pending final verification with OAuth credentials.
- **Superseded Legacy Test (`tests/test_phase215_makmal_direct_navigation.js`):** Obsolete because Phase 2.15 tested routing Index 5 directly to `/cellquest/code.html?mode=makmal3d` with zero Adventure text. That behaviour was intentionally superseded by **Phase 2.9 (`tests/test_phase29_restore_makmal_3d_maya.js`)**, which restored the full 8-station `Makmal Eksplorasi 3D Maya` (`/cellquest/adventure.html?mode=3d&from=kotak`, LOCKED in `AGENTS.md`). All 36 active test suites (435 test cases) pass.
