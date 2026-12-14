# AGENTS.md — ARSelNel Permanent Development Guardrails

This file defines mandatory engineering, scientific, UX, and safety guardrails for all AI agents and contributors working on **ARSelNel** (Interactive Form 1 KSSM / DLP Science AR Learning Platform).

---

## 1. Project Identity & Architecture
- **Product:** ARSelNel — Web-based Interactive AR & 3D Science Learning Platform for Form 1 KSSM (BM default) and DLP (English).
- **Stack:** Vanilla HTML5, CSS3, ES6+ JavaScript, Three.js, MindAR (image-target WebAR), Supabase (Auth, Postgres CMS, Storage), Vercel static hosting.
- **Brand Names (NEVER translate or alter):** `ARSelNel`, `CellQuest`, `SelBot AI`, `Kotak ARSelNel`.
- **Main Repository / Branch:** ARSelNel Original (`main`). Do NOT migrate frameworks, add heavy npm/runtime dependencies, or upgrade Three.js / MindAR automatically without explicit user approval.

---

## 2. Accepted & LOCKED Baseline Features (Phase 4.2.8)
The following features are user-accepted and **LOCKED**. Do NOT redesign, regress, or remove them:
1. **Kotak ARSelNel (`kotak_arselnel/code.html`):**
   - 5 MindAR image markers + printable AR cards (`kotak_arselnel/marker-print.html`).
   - Independent 3DoF POV Lock, Unlock View, Reposition (`Alih Arah`), drag, free resize, and Immersive Mode (150%–300%).
   - Simultaneous 4-module AR (Video Pembelajaran, Nota Interaktif, Sel Haiwan 3D, Sel Tumbuhan 3D) + `+ Tambah Imbasan Baharu` (`+ Add New Scan`).
   - Camera toggle (`Tutup/Buka Kamera`) always reachable.
2. **Immersive Cell Experience (CellQuest 3D & Kotak ARSelNel):**
   - **Exploded View** (`explodedView: true`) — starts at 0% Normal View, cohesive organelle grouping, dynamic projected labels.
   - **Individual Organelle Inspection** (`organelleInspection: true`) — true `(0,0,0)` pivot focus, cutaway priority (Nucleus, Mitochondrion cristae, 53-mesh Chloroplast grana/thylakoids), Exterior/Cutaway variant toggle where real variants exist.
   - **Living Cell Guided Scientific Animations** (`livingCell: true`) — 11 organelles, 46 guided steps, Guided Mode default (no autoplay), optional Auto Mode & Web Speech narration, 3-state mobile bottom sheet (`Compact` / `Expanded` / `Focus`), dynamic organelle gradient borders.
   - **Anatomical SVG Icons** (`assets/js/organelle-icons.js`) — unified across CellQuest 3D, Kotak ARSelNel, and Inspection UI.
3. **Core Learning Modules:**
   - **CellQuest 3D** (`cellquest/code.html`) & **Makmal Eksplorasi 3D Maya** (`cellquest/adventure.html` — 8 organelle stations, quiz, autosave/resume, digital certificate).
   - **Nota Interaktif** (`nota_pembelajaran/code.html`, `butiran_nota/code.html`), **Pustaka Video** (`perpustakaan_video/code.html`, `pemain_video/code.html`), **SelBot AI** (`selbot_ai/code.html`), **Kuiz Interaktif** (`kuiz_interaktif/code.html`), **Hab Permainan & 4 Science Games** (`games/labelkan-organel.html`, `games/klasifikasi-sel.html`, `games/organisasi-kehidupan.html`, `games/misi-makmal-sains.html`).
   - **Global Bilingual System (`assets/js/arselnel-i18n.js`)**, **Guided Tour**, **Auth / Profile / Settings**, **Teacher & Admin Portal**.

---

## 3. Explicitly Cancelled Features (DO NOT RESTORE)
The user explicitly tested and **CANCELLED** the following features. Do **NOT** re-implement, restore, or re-enable them unless explicitly instructed by the user:
- **Phase 4.3 — AR Cell Organisation** (`ar-cell-organisation.js`, `cellOrganisation` flag, `test_phase43_cell_organisation.js` — **RETIRED**). *(Note: Original Form 1 KSSM organisation notes, quizzes, and `games/organisasi-kehidupan.html` MUST remain intact.)*
- **Phase 4.4 — Journey Inside the Cell** (`ar-journey-inside-cell.js`, `journeyInsideCell` flag, `test_phase44_journey_inside_cell.js` — **RETIRED**).
- **Legacy Experimental AR Modes:** AR Orientasi Dunia, Radar, Treasure Hunt, Mod B, Mod C.

---

## 4. Scientific Accuracy Requirements
- All learning content must align with **Form 1 KSSM & DLP Science**.
- Distinguish clearly between real GLB anatomy, conceptual visualisations, and enrichment content.
- **Nucleus:** Controls cell activities via genetic information (DNA → conceptual mRNA messenger) — NEVER depict electrical pulses.
- **Mitochondrion:** Site of aerobic respiration / ATP production (note glycolysis occurs in cytoplasm; do not claim intact glucose directly enters mitochondrion).
- **Cell Membrane:** Selective permeability — do not claim particle size alone determines permeability.
- **Golgi Apparatus:** Modifies, sorts, and packages proteins — do NOT claim it synthesizes proteins.
- **Animal vs Plant:** Never display plant-only organelles (cell wall, chloroplast, large central vacuole) in the animal cell model. Never fabricate internal GLB geometry that does not exist in `models/animal_cell_final.glb` or `models/plant_cell_arselnel.glb`.

---

## 5. Mobile-First, Accessibility & Bilingual Rules
- **Required Test Viewports (Portrait & Landscape):** `320×568`, `375×667`, `390×844`, `430×932`, `768×1024`, `1180×820`, `1440×900`.
- Zero unintended horizontal overflow (`scrollWidth <= innerWidth + 1`), proper `env(safe-area-inset-*)` and dynamic viewport handling.
- Target **WCAG 2.2 AA** for all HTML/UI controls (colour contrast, visible `:focus-visible` states, keyboard navigation, accessible names/`aria-label`, `prefers-reduced-motion`). Always disclose WebGL/AR accessibility limitations transparently.
- **BM/EN (`ArselnelI18n`):** Bahasa Melayu is default; English supports DLP. Switching language must happen live without page reload and must NEVER reset AR camera, MindAR tracking, 3DoF POV Lock, video playback time, PDF page, quiz progress, or user-entered text/chat history.

---

## 6. AR Interaction Lifecycle & WebGL Resource Ownership Rules
- **Bounded Gesture Layers:** Any inspection/AR gesture layer MUST sit strictly below interactive HUD z-index and MUST be set to `display: none; pointer-events: none` immediately on exit. Always verify HUD buttons (`cq-btn-pov`, `cq-btn-drag`, `btn-add-scan`) with real `document.elementFromPoint` hit-testing.
- **MindAR Camera Protection:** NEVER attach `OrbitControls` to the MindAR camera. NEVER auto-display both animal and plant cells simultaneously; users scan and lock each module manually.
- **WebGL Ownership:** Reuse existing WebGLRenderer and render loops (no uncontrolled extra `requestAnimationFrame` loops or second WebGL contexts on mobile). Share loaded GLB geometries/materials; NEVER dispose shared GLB assets; strictly track and dispose all controller-owned geometries, materials, and CanvasTextures (verify 0 GPU leak over 20× cycles).

---

## 7. Feature Flag Policy
- Active centralized flags in `assets/js/arselnel-feature-flags.js`:
  - `explodedView: true` (`?ff_exploded=0/1`)
  - `organelleInspection: true` (`?ff_inspect=0/1`)
  - `livingCell: true` (`?ff_living=0/1`)
  - Emergency `MASTER_KILL_SWITCH = false` (overrides all query params & `localStorage`).
- Feature flags control UI/3D rollout ONLY — NEVER use feature flags as authorization or API security.

---

## 8. Regression Testing, Repo Size & Production Safety Rules
- **Baseline Regression:** All 27 baseline suites (Phase 2.9–4.2.8, 345 test cases) + Phase 5.0/5.1 suite must pass with 0 failures before requesting commit approval.
- **Never** weaken or rewrite test assertions just to obtain a PASS.
- **Repository Size Limit:** Keep Git-tracked repository size strictly under **330 MB** (currently ~317.6 MB). Do NOT duplicate GLB models, add heavy media/dependencies, or commit temporary `.tmp_*` test profiles. *(Note: do NOT delete `.tmp_browser_1793815689505` as it is Git-tracked.)*
- **Manual Commit & Deployment Policy:** NEVER run `git commit`, `git push`, `vercel --prod`, `git reset --hard`, or force push without explicit user instruction. The user commits and pushes manually via GitHub Desktop after reviewing the final report.
- **Prohibited Without Explicit Approval:** Modifying Supabase schema/RLS/Auth/CMS data, environment variables, GLB files, framework migration, installing MCP servers/paid services, or merging experimental branches.
