# ARSelNel Phase 4.3.4 — Kotak ARSELNEL TV Final Technical Architecture & Production Release Report

## 1. Production Release Metadata
- **Release Version:** ARSELNEL TV Natural-Image WebAR + Markerless 3DoF Lab + Marker-Aligned Notes & Lifecycle (`v4.3.7` / `kotak_arselnel.mind` cache `v=4.3.3-tv-cells`)
- **Production Branch:** `main`
- **Production Merge Commit SHA (Phase 4.3.7):** `cb63a224e528825a778a6d6999d7a93f6a52b578` (`cb63a22`) + Toast CSS Hotfix `498ab61f48f0f5c2e71531309785b14e4872b37a` (`498ab61`)
- **Release Branch & Approved Commit SHA:** `hotfix/phase437-marker-tracking-lifecycle` (`999e389`)
- **Previous Production Backup References:**
  - Pre-4.3.7: `be1bed8` (`backup/pre-phase437-release`, GitHub tag `checkpoint-pre-phase437-release`)
  - Pre-4.3.5/4.3.6: `dabb6c7` (`backup/pre-phase435-436-release`, GitHub tag `checkpoint-pre-phase435-436-release`)
  - Pre-ARSELNEL TV: `77e43dd` (`backup/pre-arselnel-tv-release`, GitHub tag `checkpoint-pre-arselnel-tv-release`)
- **Vercel Production Deployment ID (Phase 4.3.7):** `Ch7qPbn5ET5NuBkDsVnVaEXJRHiQ` (initial merge: `6bfr7eHuRLgVhj5EfBbHvfdy8VvH`)
- **Previous Vercel Production Deployment IDs:** `A2mUu2ZJHTGANDmaK5q44GWrJCzV` (Phase 4.3.5 + 4.3.6), `8gT6SSD8Zq3AY4g6HSDujxUiDMBX` (Phase 4.3.4)
- **Deployment Date:** 2027-01-02 (UTC+8)
- **Official ARSELNEL Website URL:** https://arselnel-seven.vercel.app
- **Official CellQuest Page URL:** https://arselnel-seven.vercel.app/cellquest/code.html
- **Official Direct Markerless 3DoF Laboratory URL:** https://arselnel-seven.vercel.app/cellquest/adventure.html?mode=lab3d&from=cellquest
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

## 6. Phase 4.3.5 & Phase 4.3.6 Production Enhancements (Merged in `d9a99c8`, Deployment `A2mUu2ZJHTGANDmaK5q44GWrJCzV`)
- **Phase 4.3.5 (Marker Synchronisation, Notes Optimisation, Borderless Focus & Resize Parity):**
  - Synchronised all active marker interfaces (`cellquest/code.html` Print Modal, `assets/js/kotak-marker-modal.js`, `kotak_arselnel/marker-print.html`, `kotak-panduan.js`, `kotak-panduan-demo.js`) to the exact 5 natural-image 16:9 cards (`Video 01`, `Nota`, `Video 02`, `Sel Haiwan`, `Sel Tumbuhan`) at `160 × 90 mm`.
  - Added early `PDF.js` worker setup, in-flight request deduplication, `disableStream: true` + `rangeChunkSize: 262144`, single-rasterisation `<1ms` bitmap copy to secondary canvas (reducing cold-cache CDN Page 1 render from `2,964 ms` → `2,056 ms`, `0 ms` warm reuse), and a compact dark ARSelNel loading pill.
  - Fixed `#floating-ar-anchor` missing `.ars-nota-has-pdf` class for true borderless 16:9 Notes presentation in Automatic Focus Mode.
  - Implemented immediate native drag-to-resize parity (`50%–300%` proportional scaling, `44×44px` bottom-right handle) upon Automatic Focus Mode entry without requiring `Alih Arah`, plus live `ArselnelI18n.getLang()` BM/EN synchronisation.
- **Phase 4.3.6 (Direct Markerless 3DoF Laboratory Access):**
  - Added the **`Makmal Eksplorasi 3D` (`Tanpa Marker • 3DoF`) / `3D Exploration Lab` (`Markerless • 3DoF`)** button directly beneath **Imbas Kotak ARSELNEL** on `cellquest/code.html` and updated the Kotak hero description/pills to match the 5 active natural-image modules.
  - Enabled direct markerless entry via `cellquest/adventure.html?mode=lab3d&from=cellquest` (and alias `kotak_arselnel/code.html?mode=lab3d` redirecting before MindAR loads), reusing the original 8-station Three.js laboratory and native W3C Quaternion `modAGyro` 3DoF engine with a localized iOS Safari `DeviceOrientationEvent.requestPermission()` gate and honest touch-fallback handling.
- **Final Automated & Live Production Verification:**
  - **21/21 regression suites passed (179/179 tests, 0 failures)** including `test_phase435_production_hotfix.js` (`20/20`) and `test_phase436_markerless_3dof_lab.js` (`22/22`).
  - Live production Chrome smoke test on `https://arselnel-seven.vercel.app` verified CellQuest hero, Direct Markerless 3DoF Lab (`8` stations, `gyroActive: true`, `mindarLoaded: false`), Kotak ARSELNEL Scanner (`1,507` CSS rules, all 4 controllers, `0` JS errors), Marker Print (5 natural-image cards), 7/7 SHA-256 binary parity, and existing platform modules (Homepage, Video Pembelajaran, Nota Pembelajaran, SelBot AI, Kuiz Interaktif).
  - **Production Evidence Screenshots:** `tests/screenshots/phase436_prod_evidence/01_prod_cellquest_hero.png`, `02_prod_markerless_lab.png`, `03_prod_kotak_scanner.png`, `04_prod_marker_print.png`.
  - **Remaining Technical Limitations:** Rotational 3DoF only (not positional 6DoF/plane detection); Supabase Storage cross-origin CORS omits `Accept-Ranges` so cold-cache first PDF load transfers the full `47.14 MiB` file unless a web-optimised PDF derivative is authorised separately; automated software tests verify technical functionality and do not constitute formal FYP usability or student learning-effectiveness evaluation.

## 7. Phase 4.3.7 Production Enhancements (Merged in `cb63a22` + Toast Specificity Fix `498ab61`, Deployment `Ch7qPbn5ET5NuBkDsVnVaEXJRHiQ`)
- **True Marker-Aligned Notes Homography:** Upgraded `kotak_arselnel/arselnel-tv-notes-controller.js` to project the tracked `16:9` Notes marker (`targetIndex: 1`) directly onto the cover-cropped WebGL canvas rect using CSS `matrix3d(...)` 4-corner perspective homography (matching the proven ARSELNEL TV video alignment), while preserving native `Kunci Pandangan` 3DoF POV Lock, immediate drag-to-resize, and all 21 genuine PDF pages.
- **Authoritative Per-Module Tracking Lifecycle & Target-Loss Cleanup:** Implemented `MARKER_TRACKED` → `MARKER_LOST` (`550ms` grace) → `POV_LOCKED` state enforcement for Interactive Notes, Animal Cell 3D, and Plant Cell 3D. When a marker is removed while unlocked, the PDF/3D model, `< 1 / 21 >` page nav, `#ars-focus-bar`, Exploded View dock, `SEDANG MENGAWAL`, `Alih Arah`, `Kunci Pandangan`, and touch-capture layers hide cleanly without discarding cached PDF pages or GLB models for instant re-detection.
- **Native POV Lock Synchronisation:** Locking any module via `Kunci Pandangan` retains the content and controls when the physical card is removed; unlocking when no marker is visible hides the module immediately and returns cleanly to the scanner state.
- **AR Card Terminology & Top Safe-Lane Notifications:** Replaced legacy `QR Aktif` / `Active QR` labels and `qr_code_2` icons with `Kad AR Aktif` / `Active AR Card(s)` and `Imbas Kad AR` / `Scan AR Card` (`style` icon), excluded confirmed-lost unlocked modules from the active card counter, and moved `#ar-toast` (including `body.cellquest-active #ar-toast`) to the top safe lane (`bottom: auto !important; height: auto !important; pointer-events: none !important`) so notifications never overlap `SEDANG MENGAWAL` or stretch vertically.
- **Pre-Release Regression & Live Production Verification:**
  - **22/22 automated regression suites passed (211/211 tests, 0 failures)** including `test_phase437_marker_tracking_lifecycle.js` (`32/32`).
  - **Live Production Verification (`https://arselnel-seven.vercel.app`, Deployment `Ch7qPbn5ET5NuBkDsVnVaEXJRHiQ`):** 7/7 binary marker & MindAR `.mind` SHA-256 checksums matched byte-for-byte; real-Chrome production smoke test confirmed `projOk: true`, `pdfPages: 21`, `aligned: true`, `notesClean: true`, `cellHidden: true`, `plantPovSurvived: true`, `plantUnlockHidden: true`, `msLabel: "0 Kad AR Aktif"`, `enLabel: "0 Active AR Cards"`, compact top-lane `#ar-toast` (`toastTop: "116px"`, `pointer-events: none`), Markerless 3DoF Lab (`8` stations, `gyroActive: true`, `mindarLoaded: false`), and `0` JS errors.
  - **Production Evidence Screenshots:** `tests/screenshots/phase437_prod_evidence/01_prod_p437_clean_scanner.png`, `02_prod_p437_lab3d.png`.
  - **Remaining Technical Limitations:** Automated browser smoke tests verify live production assets, DOM/CSS geometry, PDF rendering, and simulated tracking lifecycles; physical iPhone Safari optical tracking with printed paper markers under real lighting remains a separate physical-device check.
