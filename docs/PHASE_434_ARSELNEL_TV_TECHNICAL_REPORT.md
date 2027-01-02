# ARSelNel Phase 4.3.4 — Kotak ARSELNEL TV Final Technical Architecture & Production Release Report

## 1. Production Release Metadata
- **Release Version:** ARSELNEL TV Natural-Image WebAR (`v4.3.4` / `kotak_arselnel.mind` cache `v=4.3.3-tv-cells`)
- **Production Branch:** `main`
- **Production Merge Commit SHA:** `02242086ea3116520ccd1cc10d450c937751fc4e` (`0224208`)
- **Release Branch & Commit SHA:** `release/arselnel-tv-natural-image` (`d459b4cd67bec722aa3c38ca2fd0b02d99123ab4`)
- **Previous Production Backup Reference:** `77e43dd62c5624dc0c52f671e74b490bbc4411e7` (local branch `backup/pre-arselnel-tv-release`, GitHub tag `checkpoint-pre-arselnel-tv-release`)
- **Vercel Production Deployment ID:** `8gT6SSD8Zq3AY4g6HSDujxUiDMBX`
- **Deployment Date:** 2027-01-02 (UTC+8)
- **Official ARSELNEL Website URL:** https://arselnel-seven.vercel.app
- **Official Kotak ARSELNEL Scanner URL:** https://arselnel-seven.vercel.app/kotak_arselnel/code.html
- **Official Marker Printing URL:** https://arselnel-seven.vercel.app/kotak_arselnel/marker-print.html

## 2. Architecture Overview
Kotak ARSELNEL TV upgrades ARSelNel's Form 1 KSSM/DLP Science WebAR experience to **five natural-image 16:9 targets** (plus one preserved legacy 1:1 target) compiled into a single real MindAR `.mind` database (`v=4.3.3-tv-cells`, `3,777,235 B` / `3.60 MB`), while strictly preserving the original Kotak ARSelNel spatial architecture (`kotak-arselnel.js`, `kotak-adaptive-ui.js`, `kotak-pov-stabilizer.js`).

Three lightweight, modular controllers coordinate the natural-image lifecycle without duplicating WebGL renderers, PDF renderers, or replacing native `Pandangan 360°` (`Kunci Pandangan`, `Alih Arah`, `Keluar Pandangan`):
- **Dual Video TV (`arselnel-tv-controller.js`):** Perspective-aligned CSS `matrix3d(...)` homography over `renderer.domElement.getBoundingClientRect()`, automatic Focus Mode, single-audible-video audio policy, `900ms` tracking-loss grace window preserving iframe DOM & playback position (`TV05` sync fix), and 5-state scanning UI suppression.
- **Interactive Notes Adapter (`arselnel-tv-notes-controller.js`):** Maps Target Index `1` strictly by stable content ID (`slide_1792769024465`) into the original `selectNote()` + `PDF.js` renderer (HTTP `206 Partial Content` Range streaming via Supabase CDN with automatic genuine local mirror fallback, `disableAutoFetch: true`), invokes original Notes Focus Mode once, and hosts consolidated `?ff_inspect=1` runtime diagnostics (disabled by default in production).
- **3D Cell Emergence Adapter (`arselnel-tv-cells-controller.js`):** Integrates Targets `3` & `4` directly with `CellQuestARController` reusing `/models/animal_cell_final.glb` (`2.70 MB`) and `/models/plant_cell_arselnel.glb` (`12.84 MB`), plays a restrained `520ms` `+Z` emergence animation once per cell (respecting `prefers-reduced-motion`), activates minimal Cell Focus Mode once, and yields automatically for simultaneous dual-cell side-by-side tracking.

## 3. Authoritative MindAR Target Mapping & Production SHA-256 Checksums (`v=4.3.3-tv-cells`)
| Index | Module | File | Resolution | Tracking Points | Matching Keypoints | Verified Production SHA-256 |
|---|---|---|---|---:|---:|---|
| **DB** | MindAR Compiled Database | `kotak_arselnel.mind` | — | — | — | `BD4CA2E34E5A0867EEE80A489FA5CE9BEB2BF5A33EDE98BF94B09D531EDB4E90` |
| `0` | ARSELNEL TV Video 01 (`vid_1792767977048`) | `marker-video-01.png` | `1280×720` | `103` | `3,781` | `CB17DA9E0F65C25B61A8DE9C8965A7AA0959796044C4A608D53281B64EF3AFD4` |
| `1` | Interactive Notes (`slide_1792769024465`, 21-page PDF) | `marker-nota.png` | `1280×720` | `61` | `2,315` | `C3E8D76DA6B4CC98FDE830E2ACE0AF2662ADA99D3A741AFA2FACD708E427B876` |
| `2` | ARSELNEL TV Video 02 (`vid_1792768015582`) | `marker-video-02.png` | `1280×720` | `80` | `2,517` | `8D66C98326599D8559EFC2BF01657897F9FC9B1776F38BB445B525655EE719DB` |
| `3` | Animal Cell 3D (`animal_cell_final.glb`) | `marker-sel-haiwan.png` | `1280×720` | `67` | `2,242` | `FDF1CFFA3FB9686AB1F6A7D3F5BD66A17DEDE63F04CEFA227CBD3D51C99B23EF` |
| `4` | Plant Cell 3D (`plant_cell_arselnel.glb`) | `marker-sel-tumbuhan.png` | `1280×720` | `69` | `2,440` | `39254B5889AD6637A351DC3C485E2FFACE43C0BF4DCFFBC0E0B666ED3FA9177E` |
| `5` | Legacy Makmal Eksplorasi 3D *(backward compatible)* | `marker-jelajah3d.png` | `1000×1000` | `32` | `2,896` | `2A869BC7B34E1997EEE3C9967FFDD969C4D895D521AD1B831A95D9E118532F33` |

*(Note: `marker-cellquest.png` is retained as a legacy byte-identical alias of `marker-sel-haiwan.png` for Target Index `3`; Target Index `5` maps exclusively to `marker-jelajah3d.png` in `target-manifest.json`, `compile_marker_mind.js`, and `kotak_arselnel.mind`.)*

## 4. Automated Regression & Live Production Smoke-Test Results
- **Pre-Release Automated Regression:** **19/19 suites passed, 137/137 tests passed, 0 failed, 0 skipped** (covering Phases 4.2.8–4.2.16 baseline, Phase 4.3.1 dual video, Phase 4.3.2.2–4.3.2.3 21-page real PDF rendering, Phase 4.3.3 real WebGL GLB dual-cell emergence, Phase 4.3.4 10 pairwise combos + 15× endurance stress, and Phase 4.3.4.1 real-Chrome asset loading).
- **Live Production Verification (`https://arselnel-seven.vercel.app`, Deployment `8gT6SSD8Zq3AY4g6HSDujxUiDMBX`):**
  - **All 23 production endpoints:** `HTTP 200 OK` with valid MIME types (`text/css`, `application/javascript`, `image/png`, `application/octet-stream`, `model/gltf-binary`).
  - **Live SHA-256 parity:** 7/7 binary assets (`kotak_arselnel.mind` + 5 natural-image markers + `marker-jelajah3d.png`) matched repository checksums byte-for-byte.
  - **Real Chrome CDP Mobile (`390×844`) & Desktop (`1280×800`) Scanner Smoke:** `kotak-arselnel.css` parsed `1,505` rules, all 4 controllers initialized (`KotakARSELNEL`, `ARSELNEL_TV`, `ARSELNEL_TV_NOTES`, `ARSELNEL_TV_CELLS`), `54/54` network assets loaded cleanly, `0` JS runtime errors, zero tunnel dependencies.
  - **Existing Platform Modules Verified Live (`0` JS errors, `ArselnelI18n` active):** Homepage (`/halaman_utama/code.html`), Video Pembelajaran (`/perpustakaan_video/code.html`), Nota Pembelajaran (`/nota_pembelajaran/code.html`), CellQuest (`/cellquest/code.html`), SelBot AI (`/selbot_ai/code.html`), Marker Print (`/kotak_arselnel/marker-print.html`).
  - **Captured Production Evidence Screenshots:** `tests/screenshots/phase4341_evidence/02_https_preview.png` (mobile scanner), `03_prod_desktop_kotak.png` (desktop scanner), `04_prod_marker_print.png` (marker print page), `05_prod_homepage_login.png` (homepage).

## 5. Physical-Device Verification & Known Technical Limitations
- **Physical-Device Acceptance:** User-completed physical-device acceptance testing approved the production release. Formal FYP usability evaluation, learning-gain measurement, and student participant testing remain separate academic study phases and are not claimed here.
- **MindAR `maxTrack: 2` Optical Tracking Limit:** MindAR optically tracks up to **2 physical markers simultaneously** (supporting all 10 pairwise combinations of the 5 active targets). Displaying **3 to 5 modules simultaneously** in one session is achieved by anchoring scanned modules with native **Kunci Pandangan (3DoF POV Lock)** and scanning additional cards.
- **Physical Print Conditions:** Natural-image tracking performs best when printed at `100%` actual scale on **matte paper** (minimising specular glare) while preserving the `16:9` aspect ratio.
