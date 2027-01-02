# ARSelNel Phase 4.3.4 — Kotak ARSELNEL TV Final Technical Architecture & Verification Report

## 1. Architecture Overview
Kotak ARSELNEL TV upgrades ARSelNel's Form 1 KSSM/DLP Science WebAR experience to **five natural-image 16:9 targets** compiled into a single real MindAR `.mind` database (`v=4.3.3-tv-cells`, `3.60 MB`), while strictly preserving the original Kotak ARSelNel spatial architecture (`kotak-arselnel.js`, `kotak-adaptive-ui.js`, `kotak-pov-stabilizer.js`).

Three lightweight, modular controllers coordinate the natural-image lifecycle without duplicating WebGL renderers, PDF renderers, or replacing native `Pandangan 360°` (`Kunci Pandangan`, `Alih Arah`, `Keluar Pandangan`):
- **Dual Video TV (`arselnel-tv-controller.js`):** Perspective-aligned CSS `matrix3d(...)` homography over `renderer.domElement.getBoundingClientRect()`, automatic Focus Mode, single-audible-video audio policy, `900ms` tracking-loss grace window preserving iframe DOM & playback position, and 5-state scanning UI suppression.
- **Interactive Notes Adapter (`arselnel-tv-notes-controller.js`):** Maps Target Index `1` strictly by stable content ID (`slide_1792769024465`) into the original `selectNote()` + `PDF.js` renderer (HTTP `206 Partial Content` Range streaming via Supabase CDN with automatic genuine local mirror fallback, `disableAutoFetch: true`), invokes original Notes Focus Mode once, and hosts consolidated `?ff_inspect=1` runtime diagnostics.
- **3D Cell Emergence Adapter (`arselnel-tv-cells-controller.js`):** Integrates Targets `3` & `4` directly with `CellQuestARController` reusing `/models/animal_cell_final.glb` (`2.70 MB`) and `/models/plant_cell_arselnel.glb` (`12.84 MB`), plays a restrained `520ms` `+Z` emergence animation once per cell (respecting `prefers-reduced-motion`), activates minimal Cell Focus Mode once, and yields automatically for simultaneous dual-cell side-by-side tracking.

## 2. Authoritative MindAR Target Mapping (`target-manifest.json`, `v=4.3.3-tv-cells`)
| Index | Module | Asset | Resolution | Tracking Points | Matching Keypoints |
|---|---|---|---|---:|---:|
| `0` | ARSELNEL TV Video 01 (`vid_1792767977048`) | `marker-video-01.png` | `1280×720` | `103` | `3,781` |
| `1` | Interactive Notes (`slide_1792769024465`, 21-page PDF) | `marker-nota.png` | `1280×720` | `61` | `2,315` |
| `2` | ARSELNEL TV Video 02 (`vid_1792768015582`) | `marker-video-02.png` | `1280×720` | `80` | `2,517` |
| `3` | Animal Cell 3D (`animal_cell_final.glb`) | `marker-sel-haiwan.png` | `1280×720` | `67` | `2,242` |
| `4` | Plant Cell 3D (`plant_cell_arselnel.glb`) | `marker-sel-tumbuhan.png` | `1280×720` | `69` | `2,440` |
| `5` | Legacy Makmal Eksplorasi 3D *(backward compatible)* | `marker-jelajah3d.png` | `1000×1000` | `32` | `2,896` |

## 3. Multi-Target Capacity & Coexistence
- MindAR is configured with `maxTrack: 2`, enabling **all 10 pairwise combinations** simultaneously in live camera tracking.
- **3 to 5 modules** can coexist simultaneously within one AR session by locking panels with native **Kunci Pandangan (3DoF POV Lock)** and scanning additional cards.

## 4. Verification Scope (Software Verification vs. User Usability Evaluation)
- Software verification encompasses automated CDP integration tests, real WebGL GLB loading, real `PDF.js` 21-page rendering, live HTTP `206 Partial Content` Range checks, and repeatable endurance cycles.
- Physical-device verification on iPhone 15 Pro Max Safari & Android Chrome is tracked separately from formal FYP user usability evaluation.
