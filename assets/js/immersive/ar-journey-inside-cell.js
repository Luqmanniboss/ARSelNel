/**
 * ARSelNel Phase 4.4 — Journey Inside the Cell (Signature Immersive Experience)
 *
 * Strictly gated by Feature Flag `journeyInsideCell` (default OFF — opt-in via ?ff_journey=1).
 *
 * Architecture:
 *   - Dedicated lightweight interior chamber (`journeyScene` + `journeyCamera`) rendered inside the
 *     EXISTING CellQuest 3D or Kotak ARSelNel WebGLRenderer & render loop (0 extra WebGL contexts,
 *     0 extra requestAnimationFrame loops, 0 mutation of MindAR camera or OrbitControls!).
 *   - REUSES real high-detail GLB organelle geometries & materials directly from the loaded
 *     `animal_cell_final.glb` / `plant_cell_arselnel.glb` (prioritizing cutaway units: Nucleus,
 *     Mitochondrion cristae, 53-mesh Chloroplast grana/thylakoids, Golgi, ER, Vacuole, Lysosome,
 *     Centrioles). NEVER duplicates GLBs, NEVER disposes shared GLB geometries/materials.
 *   - Reuses existing `ArLivingCellAnimator` (11 animations / 46 guided steps) + `ArselnelOrganelleIcons`
 *     (anatomical SVG icons) + dynamic organelle gradient borders.
 *   - Guided waypoint navigation (collision-free viewpoints) + 360° drag/touch-to-look + optional
 *     user-initiated iOS-safe Gyroscope + controlled zoom + 3-state mobile bottom sheet (Compact /
 *     Expanded / Focus Mode with >= 70% clear 3D viewport).
 *   - Bounded gesture layer (z-index: 35, strictly below HUD z-index: 45, hidden on exit).
 */
(function (global) {
  'use strict';

  function getLang() {
    if (global.ArselnelI18n && typeof global.ArselnelI18n.getLang === 'function') {
      return global.ArselnelI18n.getLang() === 'en' ? 'en' : 'ms';
    }
    return (typeof document !== 'undefined' && document.documentElement.lang === 'en') ? 'en' : 'ms';
  }

  function prefersReducedMotion() {
    try {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  const ORGANELLE_THEMES = {
    nucleus:      { c1: '#A855F7', c2: '#6366F1', glow: 'rgba(168,85,247,0.40)', hex: 0xa855f7 },
    mitochondria: { c1: '#FB923C', c2: '#EA580C', glow: 'rgba(251,146,60,0.40)', hex: 0xfb923c },
    chloroplast:  { c1: '#22C55E', c2: '#10B981', glow: 'rgba(34,197,94,0.40)',  hex: 0x22c55e },
    membrane:     { c1: '#38BDF8', c2: '#0284C7', glow: 'rgba(56,189,248,0.40)', hex: 0x38bdf8 },
    vacuole:      { c1: '#22D3EE', c2: '#0EA5E9', glow: 'rgba(34,211,238,0.40)', hex: 0x22d3ee },
    cytoplasm:    { c1: '#C084FC', c2: '#9333EA', glow: 'rgba(192,132,252,0.38)',hex: 0xc084fc },
    wall:         { c1: '#10B981', c2: '#047857', glow: 'rgba(16,185,129,0.40)', hex: 0x10b981 },
    golgi:        { c1: '#FBBF24', c2: '#D97706', glow: 'rgba(251,191,36,0.40)', hex: 0xfbbf24 },
    er:           { c1: '#818CF8', c2: '#4F46E5', glow: 'rgba(129,140,248,0.40)',hex: 0x818cf8 },
    lysosome:     { c1: '#F472B6', c2: '#DB2777', glow: 'rgba(244,114,182,0.40)',hex: 0xf472b6 },
    centrioles:   { c1: '#F59E0B', c2: '#B45309', glow: 'rgba(245,158,11,0.40)', hex: 0xf59e0b }
  };

  // Scientifically accurate Form 1 KSSM + Enrichment Journey Stops
  const JOURNEY_STOPS = {
    animal: [
      {
        id: 'membrane', core: true, angleDeg: 0, elev: 0.15, isPanoramic: false,
        name: { ms: 'Membran Sel', en: 'Cell Membrane' },
        role: { ms: 'Pintu Sempadan Separa Telap', en: 'Selectively Permeable Boundary' },
        desc: {
          ms: 'Lapisan nipis separa telap yang mengelilingi sel haiwan dan mengawal pergerakan bahan masuk serta keluar dari sel.',
          en: 'A thin, selectively permeable layer surrounding the animal cell that regulates the movement of substances in and out.'
        },
        note: {
          ms: 'Skala & jarak dalam ruang ini adalah simulasi pembelajaran mikroskopik.',
          en: 'Scale and spacing in this chamber are a microscopic learning simulation.'
        }
      },
      {
        id: 'cytoplasm', core: true, angleDeg: 45, elev: 0.05, isPanoramic: true,
        name: { ms: 'Sitoplasma', en: 'Cytoplasm' },
        role: { ms: 'Medium Tindak Balas Kimia', en: 'Medium for Chemical Reactions' },
        desc: {
          ms: 'Medium seperti jeli di dalam sel tempat kebanyakan tindak balas kimia berlaku dan organel berada di sekeliling anda.',
          en: 'A jelly-like medium filling the cell interior where chemical reactions occur and organelles are suspended around you.'
        },
        note: {
          ms: 'Zarah halus melambangkan persekitaran berair sitoplasma secara konseptual.',
          en: 'Subtle particles conceptually represent the aqueous cytoplasmic environment.'
        }
      },
      {
        id: 'nucleus', core: true, angleDeg: 90, elev: 0.35, isPanoramic: false,
        name: { ms: 'Nukleus', en: 'Nucleus' },
        role: { ms: 'Pusat Kawalan Aktiviti Sel', en: 'Control Centre of Cell Activities' },
        desc: {
          ms: 'Organel utama yang menyimpan maklumat genetik (DNA) dan mengawal semua aktiviti sel haiwan.',
          en: 'The primary organelle that stores genetic information (DNA) and controls all activities of the animal cell.'
        },
        note: {
          ms: 'Memaparkan struktur keratan rentas sebenar daripada model 3D ARSelNel.',
          en: 'Displays the actual cutaway structure from the ARSelNel 3D model.'
        }
      },
      {
        id: 'mitochondria', core: true, angleDeg: 140, elev: 0.1, isPanoramic: false,
        name: { ms: 'Mitokondrion', en: 'Mitochondrion' },
        role: { ms: 'Penjana Tenaga Respirasi Sel', en: 'Site of Cellular Respiration' },
        desc: {
          ms: 'Menghasilkan tenaga (ATP) melalui respirasi aerob untuk kegunaan semua proses hidup sel.',
          en: 'Generates energy (ATP) through aerobic respiration to power cellular life processes.'
        },
        note: {
          ms: 'Perhatikan lipatan krista dalaman pada keratan rentas mitokondrion.',
          en: 'Observe the inner cristae folds on the mitochondrion cutaway.'
        }
      },
      {
        id: 'er', core: false, angleDeg: 190, elev: 0.25, isPanoramic: false,
        name: { ms: 'Retikulum Endoplasma', en: 'Endoplasmic Reticulum' },
        role: { ms: 'Jaringan Pengangkutan Protein & Lipid', en: 'Protein & Lipid Transport Network' },
        desc: {
          ms: 'Jaringan membran berlipat berhampiran nukleus yang membantu memproses dan mengangkut protein serta lipid.',
          en: 'A folded membrane network near the nucleus that helps process and transport proteins and lipids.'
        },
        note: {
          ms: 'Kandungan pengayaan untuk penerokaan mendalam struktur sel haiwan.',
          en: 'Enrichment content for deeper exploration of animal cell structures.'
        }
      },
      {
        id: 'golgi', core: false, angleDeg: 235, elev: 0.05, isPanoramic: false,
        name: { ms: 'Jasad Golgi', en: 'Golgi Apparatus' },
        role: { ms: 'Pengubahsuaian & Pembungkusan Bahan', en: 'Modification & Packaging Centre' },
        desc: {
          ms: 'Timbunan kantung sisterna pipih yang mengubah suai, mengisih dan membungkus protein ke dalam vesikel.',
          en: 'Stacks of flattened cisternae that modify, sort, and package proteins into transport vesicles.'
        },
        note: {
          ms: 'Kandungan pengayaan — Jasad Golgi tidak menghasilkan protein sendiri.',
          en: 'Enrichment content — the Golgi modifies and packages rather than synthesizing proteins.'
        }
      },
      {
        id: 'lysosome', core: false, angleDeg: 280, elev: -0.1, isPanoramic: false,
        name: { ms: 'Lisosom', en: 'Lysosome' },
        role: { ms: 'Pencernaan & Kitar Semula Sel', en: 'Cellular Digestion & Recycling' },
        desc: {
          ms: 'Mengandungi enzim pencernaan untuk menguraikan bahan buangan dan komponen sel yang rosak.',
          en: 'Contains digestive enzymes that break down waste materials and worn-out cell components.'
        },
        note: {
          ms: 'Kandungan pengayaan — membantu menjaga kebersihan persekitaran dalaman sel.',
          en: 'Enrichment content — helps recycle usable components inside the cell.'
        }
      },
      {
        id: 'centrioles', core: false, angleDeg: 320, elev: 0.2, isPanoramic: false,
        name: { ms: 'Sentriol', en: 'Centrioles' },
        role: { ms: 'Organisasi Pembahagian Sel', en: 'Cell Division Organisation' },
        desc: {
          ms: 'Pasangan struktur silinder dalam sel haiwan yang membantu menyusun gentian gelendong semasa pembahagian sel.',
          en: 'Paired cylindrical structures in animal cells that help organise spindle fibres during cell division.'
        },
        note: {
          ms: 'Kandungan pengayaan — lazim ditemui dalam sel haiwan.',
          en: 'Enrichment content — typically found in animal cells.'
        }
      }
    ],
    plant: [
      {
        id: 'wall', core: true, angleDeg: 0, elev: 0.12, isPanoramic: false,
        name: { ms: 'Dinding Sel', en: 'Cell Wall' },
        role: { ms: 'Sokongan & Bentuk Tetap Selulosa', en: 'Cellulose Support & Fixed Shape' },
        desc: {
          ms: 'Lapisan luar selulosa yang tegar bagi memberi sokongan, perlindungan dan mengekalkan bentuk tetap sel tumbuhan.',
          en: 'A rigid outer cellulose layer that provides structural support, protection, and a fixed shape to plant cells.'
        },
        note: {
          ms: 'Hanya terdapat pada sel tumbuhan, bukan sel haiwan.',
          en: 'Present in plant cells, absent in animal cells.'
        }
      },
      {
        id: 'membrane', core: true, angleDeg: 40, elev: 0.08, isPanoramic: false,
        name: { ms: 'Membran Sel', en: 'Cell Membrane' },
        role: { ms: 'Kawalan Pergerakan Bahan', en: 'Regulates Substance Movement' },
        desc: {
          ms: 'Terletak betul-betul di sebelah dalam dinding sel untuk mengawal bahan yang masuk dan keluar dari sel tumbuhan.',
          en: 'Located right inside the cell wall, regulating which substances enter and leave the plant cell.'
        },
        note: {
          ms: 'Bersifat separa telap seperti pada sel haiwan.',
          en: 'Selectively permeable, just like in animal cells.'
        }
      },
      {
        id: 'cytoplasm', core: true, angleDeg: 80, elev: 0.05, isPanoramic: true,
        name: { ms: 'Sitoplasma', en: 'Cytoplasm' },
        role: { ms: 'Medium Tindak Balas Kimia', en: 'Medium for Chemical Reactions' },
        desc: {
          ms: 'Medium seperti jeli yang mengisi ruang dalaman sel tumbuhan dan menempatkan organel di sekeliling anda.',
          en: 'A jelly-like medium inside the plant cell where chemical reactions occur and organelles reside.'
        },
        note: {
          ms: 'Skala dan jarak adalah simulasi pembelajaran mikroskopik.',
          en: 'Scale and spacing are a microscopic learning simulation.'
        }
      },
      {
        id: 'nucleus', core: true, angleDeg: 120, elev: 0.34, isPanoramic: false,
        name: { ms: 'Nukleus', en: 'Nucleus' },
        role: { ms: 'Pusat Kawalan Aktiviti Sel', en: 'Control Centre of Cell Activities' },
        desc: {
          ms: 'Menyimpan maklumat genetik (DNA) dan mengawal keseluruhan aktiviti hidup sel tumbuhan.',
          en: 'Stores genetic information (DNA) and controls all living activities of the plant cell.'
        },
        note: {
          ms: 'Memaparkan struktur nukleus dan nukleolus sebenar daripada model 3D.',
          en: 'Shows the real nucleus and nucleolus from the ARSelNel 3D model.'
        }
      },
      {
        id: 'chloroplast', core: true, angleDeg: 162, elev: 0.16, isPanoramic: false,
        name: { ms: 'Kloroplas', en: 'Chloroplast' },
        role: { ms: 'Tapak Fotosintesis', en: 'Site of Photosynthesis' },
        desc: {
          ms: 'Mengandungi klorofil untuk menyerap tenaga cahaya bagi menghasilkan glukosa dan oksigen melalui fotosintesis.',
          en: 'Contains chlorophyll to absorb light energy and produce glucose and oxygen through photosynthesis.'
        },
        note: {
          ms: 'Model keratan rentas 53-mesh menunjukkan timbunan grana dan tilakoid sebenar.',
          en: '53-mesh cutaway model reveals real stacked grana and thylakoid structures.'
        }
      },
      {
        id: 'vacuole', core: true, angleDeg: 205, elev: 0.2, isPanoramic: false,
        name: { ms: 'Vakuol', en: 'Vacuole' },
        role: { ms: 'Simpanan Sap Sel & Tekanan Segah', en: 'Cell Sap Storage & Turgor Support' },
        desc: {
          ms: 'Menyimpan sap sel (air dan bahan terlarut) serta menjana tekanan segah untuk menyokong kesegahan sel tumbuhan.',
          en: 'Stores cell sap (water and dissolved substances) and generates turgor pressure to keep the plant firm.'
        },
        note: {
          ms: 'Sel tumbuhan matang lazimnya mempunyai vakuol pusat yang besar.',
          en: 'Mature plant cells typically contain a large central vacuole.'
        }
      },
      {
        id: 'mitochondria', core: true, angleDeg: 248, elev: 0.1, isPanoramic: false,
        name: { ms: 'Mitokondrion', en: 'Mitochondrion' },
        role: { ms: 'Penjana Tenaga Respirasi Sel', en: 'Site of Cellular Respiration' },
        desc: {
          ms: 'Membebaskan tenaga (ATP) daripada glukosa melalui respirasi aerob — sel tumbuhan juga menjalankan respirasi.',
          en: 'Releases energy (ATP) from glucose via aerobic respiration — plant cells also perform respiration.'
        },
        note: {
          ms: 'Memaparkan keratan rentas membran luar dan lipatan krista dalaman.',
          en: 'Displays the cutaway outer membrane and inner cristae folds.'
        }
      },
      {
        id: 'er', core: false, angleDeg: 290, elev: 0.22, isPanoramic: false,
        name: { ms: 'Retikulum Endoplasma', en: 'Endoplasmic Reticulum' },
        role: { ms: 'Jaringan Pengangkutan Bahan', en: 'Intracellular Transport Network' },
        desc: {
          ms: 'Jaringan membran dalaman yang membantu memproses serta mengangkut protein dan lipid dalam sel tumbuhan.',
          en: 'An internal membrane network that assists in processing and transporting proteins and lipids.'
        },
        note: {
          ms: 'Kandungan pengayaan berdasarkan struktur tersedia dalam model sel tumbuhan.',
          en: 'Enrichment content based on structures present in the plant cell model.'
        }
      },
      {
        id: 'golgi', core: false, angleDeg: 326, elev: 0.05, isPanoramic: false,
        name: { ms: 'Jasad Golgi', en: 'Golgi Apparatus' },
        role: { ms: 'Pengubahsuaian & Rembesan', en: 'Modification & Secretion' },
        desc: {
          ms: 'Mengubah suai, mengisih dan membungkus protein serta bahan sel ke dalam vesikel pengangkutan.',
          en: 'Modifies, sorts, and packages proteins and cellular materials into transport vesicles.'
        },
        note: {
          ms: 'Kandungan pengayaan berdasarkan struktur tersedia dalam model sel tumbuhan.',
          en: 'Enrichment content based on structures present in the plant cell model.'
        }
      }
    ]
  };

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('arselnel-journey-style')) return;
    const s = document.createElement('style');
    s.id = 'arselnel-journey-style';
    s.textContent = `
      /* Hide surrounding AR/CellQuest HUD cleanly while Journey Inside the Cell is active */
      body.ars-journey-active #cellquest-ar-hud,
      body.ars-journey-active #cq-bottom-pov-dock,
      body.ars-journey-active #arselnel-exploded-dock,
      body.ars-journey-active #arselnel-inspect-bar,
      body.ars-journey-active #cq-organelle-card,
      body.ars-journey-active #cq-hint-pill,
      body.ars-journey-active #top-bar,
      body.ars-journey-active #active-modules-bar,
      body.ars-journey-active #btn-add-scan {
        display: none !important;
      }

      body.ars-journey-active {
        overflow: hidden !important;
      }

      /* Bounded 360° Gesture Layer (z-index: 9992 — strictly below HUD z-index: 9998, hidden on exit!) */
      .ars-jrn-gesture {
        position: fixed;
        inset: 0;
        z-index: 9992;
        touch-action: none;
        cursor: grab;
        background: transparent;
      }
      .ars-jrn-gesture:active { cursor: grabbing; }
      .ars-jrn-gesture.hidden { display: none !important; pointer-events: none !important; }

      /* Projected 3D Labels Container (non-blocking, individual pills clickable) */
      .ars-jrn-labels {
        position: fixed;
        inset: 0;
        z-index: 9995;
        pointer-events: none;
        overflow: hidden;
      }
      .ars-jrn-labels.hidden { display: none !important; }
      .ars-jrn-lbl {
        position: absolute;
        transform: translate(-50%, -50%);
        pointer-events: auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 9px;
        border-radius: 999px;
        border: 1.5px solid rgba(255,255,255,0.45);
        background: rgba(15, 23, 42, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        color: #f8fafc;
        font: 700 11px/1.15 system-ui, -apple-system, sans-serif;
        white-space: nowrap;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(0,0,0,0.38);
        transition: opacity 0.2s ease, transform 0.2s ease, border-color 0.2s ease;
      }
      .ars-jrn-lbl.active {
        border-color: var(--jrn-c1, #a855f7);
        background: rgba(15, 23, 42, 0.94);
        box-shadow: 0 0 0 2px rgba(255,255,255,0.2), 0 6px 18px var(--jrn-glow, rgba(168,85,247,0.45));
        transform: translate(-50%, -50%) scale(1.06);
        z-index: 2;
      }
      .ars-jrn-lbl.dimmed { opacity: 0.52; }
      .ars-jrn-lbl.hidden { display: none !important; }

      /* Journey Top Header & Bottom Sheet HUD (z-index: 9998 — ALWAYS above gesture layer & page chrome!) */
      .ars-jrn-hud {
        position: fixed;
        inset: 0;
        z-index: 9998;
        pointer-events: none;
        font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
        color: #f8fafc;
      }
      .ars-jrn-hud.hidden { display: none !important; }

      .ars-jrn-top {
        position: absolute;
        top: calc(env(safe-area-inset-top, 0px) + 10px);
        left: 10px;
        right: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        pointer-events: none;
      }
      .ars-jrn-top-pill {
        pointer-events: auto;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 6px 11px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.84);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255,255,255,0.22);
        box-shadow: 0 6px 20px rgba(0,0,0,0.34);
        font-size: 11.5px;
        font-weight: 800;
        max-width: 66vw;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ars-jrn-prog {
        padding: 2px 7px;
        border-radius: 999px;
        background: linear-gradient(135deg, var(--jrn-c1, #a855f7), var(--jrn-c2, #6366f1));
        color: #fff;
        font-size: 10px;
        font-weight: 800;
      }
      .ars-jrn-top-acts {
        pointer-events: auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .ars-jrn-icon-btn {
        min-height: 32px;
        padding: 5px 9px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.24);
        background: rgba(15, 23, 42, 0.84);
        backdrop-filter: blur(10px);
        color: #f8fafc;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .ars-jrn-icon-btn.active {
        background: linear-gradient(135deg, #0ea5e9, #2563eb);
        border-color: transparent;
      }
      .ars-jrn-exit-btn {
        min-height: 32px;
        padding: 5px 12px;
        border-radius: 999px;
        border: 1px solid rgba(248,113,113,0.45);
        background: rgba(185, 28, 28, 0.88);
        color: #fff;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(185,28,28,0.35);
      }

      /* Intro / Transition Banner (Stage 1 & 2) */
      .ars-jrn-intro {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: min(360px, calc(100vw - 28px));
        padding: 16px 18px;
        border-radius: 18px;
        background: rgba(15, 23, 42, 0.92);
        backdrop-filter: blur(16px);
        border: 1.5px solid rgba(168,85,247,0.55);
        box-shadow: 0 18px 46px rgba(0,0,0,0.55);
        text-align: center;
        pointer-events: auto;
      }
      .ars-jrn-intro.hidden { display: none !important; }
      .ars-jrn-intro-badge {
        display: inline-block;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(168,85,247,0.22);
        border: 1px solid rgba(192,132,252,0.45);
        color: #e9d5ff;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.04em;
        margin-bottom: 8px;
      }
      .ars-jrn-intro h3 { margin: 0 0 6px; font-size: 15px; font-weight: 800; color: #fff; }
      .ars-jrn-intro p { margin: 0 0 12px; font-size: 12px; line-height: 1.45; color: #cbd5e1; }
      .ars-jrn-skip-btn {
        padding: 7px 14px;
        border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.28);
        background: rgba(255,255,255,0.12);
        color: #fff;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }

      /* Bottom Adaptive Sheet with Dynamic Organelle Gradient Border */
      .ars-jrn-sheet {
        position: absolute;
        left: 50%;
        bottom: calc(env(safe-area-inset-bottom, 0px) + 10px);
        transform: translateX(-50%);
        width: min(500px, calc(100vw - 16px));
        border-radius: 16px;
        padding: 8px 11px;
        background:
          linear-gradient(rgba(15, 23, 42, 0.90), rgba(15, 23, 42, 0.90)) padding-box,
          linear-gradient(135deg, var(--jrn-c1, #a855f7), var(--jrn-c2, #6366f1)) border-box;
        border: 1.8px solid transparent;
        box-shadow: 0 10px 28px rgba(0,0,0,0.46), 0 0 18px var(--jrn-glow, rgba(168,85,247,0.32));
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        pointer-events: auto;
        box-sizing: border-box;
      }
      .ars-jrn-sheet.hidden { display: none !important; }

      .ars-jrn-sheet-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 5px;
      }
      .ars-jrn-org-title {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        font-size: 13px;
        font-weight: 800;
        color: #fff;
      }
      .ars-jrn-tier {
        font-size: 9.5px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 999px;
        background: rgba(16,185,129,0.22);
        color: #6ee7b7;
        border: 1px solid rgba(52,211,153,0.4);
        white-space: nowrap;
      }
      .ars-jrn-tier.enrich {
        background: rgba(245,158,11,0.22);
        color: #fcd34d;
        border-color: rgba(251,191,36,0.45);
      }
      .ars-jrn-sheet-acts { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
      .ars-jrn-mini {
        min-height: 24px;
        padding: 2px 7px;
        border-radius: 7px;
        border: 1px solid rgba(255,255,255,0.22);
        background: rgba(255,255,255,0.10);
        color: #f8fafc;
        font-size: 10px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .ars-jrn-mini.active {
        background: linear-gradient(135deg, var(--jrn-c1, #a855f7), var(--jrn-c2, #6366f1));
        border-color: transparent;
      }

      /* Destination Selector Strip */
      .ars-jrn-stops {
        display: flex;
        gap: 4px;
        overflow-x: auto;
        scrollbar-width: none;
        margin-bottom: 6px;
        padding-bottom: 2px;
      }
      .ars-jrn-stops::-webkit-scrollbar { display: none; }
      .ars-jrn-stop-pill {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 8px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.18);
        background: rgba(255,255,255,0.08);
        color: #e2e8f0;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .ars-jrn-stop-pill.active {
        background: linear-gradient(135deg, var(--jrn-c1, #a855f7), var(--jrn-c2, #6366f1));
        border-color: transparent;
        color: #fff;
      }

      .ars-jrn-desc { font-size: 11px; line-height: 1.38; color: #e2e8f0; margin-bottom: 5px; }
      .ars-jrn-note { font-size: 10px; color: #94a3b8; font-style: italic; margin-bottom: 6px; }

      /* Embedded Living Cell Guided Box inside Journey */
      .ars-jrn-living-box {
        margin: 5px 0 6px;
        padding: 7px 9px;
        border-radius: 10px;
        background: rgba(15, 118, 110, 0.24);
        border: 1px solid rgba(45, 212, 191, 0.45);
        font-size: 11px;
        line-height: 1.38;
      }
      .ars-jrn-living-box.hidden { display: none !important; }
      .ars-jrn-living-head {
        display: flex; justify-content: space-between; align-items: center;
        font-size: 10px; font-weight: 800; color: #5eead4; margin-bottom: 3px;
      }
      .ars-jrn-living-title { font-weight: 800; color: #fff; margin-bottom: 2px; }
      .ars-jrn-living-eq {
        margin-top: 4px; padding: 3px 7px; border-radius: 6px;
        background: rgba(6, 78, 59, 0.55); color: #a7f3d0; font-size: 10px; font-weight: 700;
      }
      .ars-jrn-living-ctrls { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }

      .ars-jrn-ctrls { display: flex; flex-wrap: nowrap; gap: 4px; }
      @media (max-width: 370px) {
        .ars-jrn-ctrls { flex-wrap: wrap; }
        .ars-jrn-btn { font-size: 10px; padding: 3px 5px; min-height: 26px; }
        .ars-jrn-top-pill { font-size: 10.5px; padding: 5px 8px; max-width: 56vw; }
        .ars-jrn-exit-btn { font-size: 10.5px; padding: 4px 8px; }
        .ars-jrn-icon-btn { padding: 4px 7px; font-size: 10px; }
      }
      .ars-jrn-btn {
        flex: 1 1 auto;
        min-height: 28px;
        padding: 4px 6px;
        border-radius: 8px;
        border: 1px solid rgba(255,255,255,0.20);
        background: rgba(255,255,255,0.10);
        color: #f8fafc;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .ars-jrn-btn.primary {
        background: linear-gradient(135deg, var(--jrn-c1, #a855f7), var(--jrn-c2, #6366f1));
        border-color: transparent;
        color: #fff;
      }
      .ars-jrn-btn.living {
        background: linear-gradient(135deg, #0d9488, #059669);
        border-color: transparent;
        color: #fff;
      }
      .ars-jrn-btn.hidden { display: none !important; }

      .ars-jrn-tools {
        display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px;
      }
      .ars-jrn-sheet:not([data-tools="1"]) .ars-jrn-tools { display: none !important; }

      /* 3-State Adaptive Bottom Sheet Modes */
      .ars-jrn-sheet[data-sheet-mode="compact"] .ars-jrn-note { display: none !important; }
      .ars-jrn-sheet[data-sheet-mode="compact"] .ars-jrn-desc {
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
      }
      .ars-jrn-sheet[data-sheet-mode="expanded"] {
        max-height: 50vh; overflow-y: auto; -webkit-overflow-scrolling: touch;
      }
      /* Focus Mode: >= 70% clear 3D viewport! */
      .ars-jrn-sheet[data-sheet-mode="focus"] .ars-jrn-stops,
      .ars-jrn-sheet[data-sheet-mode="focus"] .ars-jrn-desc,
      .ars-jrn-sheet[data-sheet-mode="focus"] .ars-jrn-note,
      .ars-jrn-sheet[data-sheet-mode="focus"] .ars-jrn-living-box { display: none !important; }
      .ars-jrn-sheet[data-sheet-mode="focus"] { padding: 6px 10px; }

      .ars-jrn-toast {
        position: absolute;
        left: 50%;
        top: calc(env(safe-area-inset-top, 0px) + 52px);
        transform: translateX(-50%);
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.88);
        border: 1px solid rgba(56, 189, 248, 0.45);
        color: #e0f2fe;
        font-size: 11px;
        font-weight: 700;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.25s ease;
      }
      .ars-jrn-toast.visible { opacity: 1; }
    `;
    document.head.appendChild(s);
  }

  function createMembraneDomeTexture(THREE, cellType) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      if (cellType === 'plant') {
        grad.addColorStop(0, '#0f3322');
        grad.addColorStop(0.5, '#194d34');
        grad.addColorStop(1, '#0c291b');
      } else {
        grad.addColorStop(0, '#27133a');
        grad.addColorStop(0.5, '#3b1d54');
        grad.addColorStop(1, '#1f1030');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);

      // Subtle organic membrane / cellulose wall texture (NOT outer space!)
      ctx.strokeStyle = cellType === 'plant' ? 'rgba(134, 239, 172, 0.16)' : 'rgba(216, 180, 254, 0.14)';
      ctx.lineWidth = 2;
      const step = cellType === 'plant' ? 42 : 34;
      for (let y = 0; y < 256; y += step) {
        for (let x = 0; x < 512; x += step) {
          ctx.beginPath();
          if (cellType === 'plant') {
            ctx.rect(x + 4, y + 4, step - 8, step - 8);
          } else {
            ctx.arc(x + step * 0.5, y + step * 0.5, step * 0.36, 0, Math.PI * 2);
          }
          ctx.stroke();
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(3, 2);
    tex.needsUpdate = true;
    return tex;
  }

  class ArJourneyInsideCellController {
    constructor(options) {
      this.context = (options && options.context) || 'cellquest';
      this.callbacks = (options && options.callbacks) || {};

      this.active = false;
      this.cellType = 'animal';
      this.phase = 'idle'; // 'idle' | 'transition' | 'exploring'
      this.stopIndex = 0;
      this.sheetMode = 'compact'; // 'compact' | 'expanded' | 'focus'
      this.toolsOpen = false;
      this.paused = false;

      // Dedicated lightweight Three.js Journey scene & camera (rendered on EXISTING WebGLRenderer!)
      this.THREE = null;
      this.scene = null;
      this.camera = null;
      this.stopsData = []; // [{ def, pivotGroup, centerPos, waypointPos, focusRing, labelEl, meshCount }]
      this.portalRing = null;
      this.particlesPoints = null;
      this.particleBasePositions = null;

      // Strict GPU Resource Ownership (NEVER includes shared GLB geometries or materials!)
      this.ownedGeometries = [];
      this.ownedMaterials = [];
      this.ownedTextures = [];

      // Camera & 360° Look State
      this.elapsed = 0;
      this.transitionT = 0;
      this.transitionDur = 2.0;
      this.camPos = null;
      this.camTargetPos = null;
      this.lookTarget = null;
      this.lookGoal = null;
      this.userYawOffset = 0;
      this.userPitchOffset = 0;
      this.fov = 52;
      this.targetFov = 52;
      this.camLerpSpeed = 4.2;

      // Gyroscope State
      this.gyroEnabled = false;
      this.gyroBaseAlpha = null;
      this.gyroBaseBeta = null;
      this._gyroHandler = null;

      // Living Cell Integration (reuses existing ArLivingCellAnimator!)
      this.livingAnimator = null;
      this.livingActive = false;

      // DOM elements
      this.gestureEl = null;
      this.labelsEl = null;
      this.hudEl = null;
      this.toastTimer = null;
      this._langHandler = null;
      this._resizeHandler = null;
      this._keyHandler = null;

      injectStyles();
      this._buildDOM();
      this._bindGestureEvents();
      this._bindGlobalEvents();
    }

    _ownGeo(g) { if (g) this.ownedGeometries.push(g); return g; }
    _ownMat(m) { if (m) this.ownedMaterials.push(m); return m; }
    _ownTex(t) { if (t) this.ownedTextures.push(t); return t; }

    _showToast(msg) {
      const t = this.hudEl && this.hudEl.querySelector('[data-jrn="toast"]');
      if (!t) return;
      t.textContent = msg;
      t.classList.add('visible');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => t.classList.remove('visible'), 2600);
    }

    _stopSpeech() {
      try {
        if (global.speechSynthesis && typeof global.speechSynthesis.cancel === 'function') {
          global.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    speakCurrent() {
      this._stopSpeech();
      if (!this.active) return;
      if (this.livingActive && this.livingAnimator) {
        this.livingAnimator.speakCurrentStep();
        return;
      }
      if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== 'function') return;
      const stop = this.stopsData[this.stopIndex];
      if (!stop) return;
      const lang = getLang();
      const text = `${stop.def.name[lang]}. ${stop.def.desc[lang]}`;
      try {
        const u = new global.SpeechSynthesisUtterance(text);
        u.lang = lang === 'en' ? 'en-GB' : 'ms-MY';
        u.rate = 0.96;
        global.speechSynthesis.speak(u);
      } catch (_) {}
    }

    _buildDOM() {
      if (typeof document === 'undefined') return;

      // 1. Bounded Gesture Layer (z-index: 35)
      this.gestureEl = document.createElement('div');
      this.gestureEl.id = 'arselnel-journey-gesture';
      this.gestureEl.className = 'ars-jrn-gesture hidden';
      document.body.appendChild(this.gestureEl);

      // 2. Projected 3D Labels Container (z-index: 40)
      this.labelsEl = document.createElement('div');
      this.labelsEl.id = 'arselnel-journey-labels';
      this.labelsEl.className = 'ars-jrn-labels hidden';
      document.body.appendChild(this.labelsEl);

      // 3. HUD Overlay (z-index: 45)
      this.hudEl = document.createElement('div');
      this.hudEl.id = 'arselnel-journey-hud';
      this.hudEl.className = 'ars-jrn-hud hidden';
      this.hudEl.innerHTML = `
        <div class="ars-jrn-top">
          <div class="ars-jrn-top-pill">
            <span data-jrn="cellTitle"></span>
            <span class="ars-jrn-prog" data-jrn="prog">1/8</span>
          </div>
          <div class="ars-jrn-top-acts">
            <button type="button" class="ars-jrn-icon-btn" data-jrn="gyroBtn" aria-label="Gyroscope">🧭</button>
            <button type="button" class="ars-jrn-icon-btn" data-jrn="pauseBtn" aria-label="Pause">⏸</button>
            <button type="button" class="ars-jrn-exit-btn" data-jrn="exitBtn">✕ Keluar</button>
          </div>
        </div>

        <div class="ars-jrn-toast" data-jrn="toast"></div>

        <div class="ars-jrn-intro hidden" data-jrn="introBox">
          <div class="ars-jrn-intro-badge" data-jrn="introBadge"></div>
          <h3 data-jrn="introTitle"></h3>
          <p data-jrn="introText"></p>
          <button type="button" class="ars-jrn-skip-btn" data-jrn="skipBtn"></button>
        </div>

        <section class="ars-jrn-sheet hidden" data-jrn="sheet" data-sheet-mode="compact" data-tools="0" aria-label="Journey Inside the Cell Controls">
          <div class="ars-jrn-sheet-head">
            <div class="ars-jrn-org-title">
              <span data-jrn="orgIcon"></span>
              <span data-jrn="orgName"></span>
              <span class="ars-jrn-tier" data-jrn="orgTier"></span>
            </div>
            <div class="ars-jrn-sheet-acts">
              <button type="button" class="ars-jrn-mini" data-jrn="expandBtn"></button>
              <button type="button" class="ars-jrn-mini" data-jrn="focusBtn"></button>
              <button type="button" class="ars-jrn-mini" data-jrn="toolsBtn" aria-label="View Tools">⚙</button>
            </div>
          </div>

          <div class="ars-jrn-stops" data-jrn="stopsStrip"></div>

          <div class="ars-jrn-desc" data-jrn="orgDesc"></div>
          <div class="ars-jrn-note" data-jrn="orgNote"></div>

          <div class="ars-jrn-living-box hidden" data-jrn="livingBox">
            <div class="ars-jrn-living-head">
              <span data-jrn="livingBadge"></span>
              <span data-jrn="livingStepCount"></span>
            </div>
            <div class="ars-jrn-living-title" data-jrn="livingTitle"></div>
            <div data-jrn="livingCore"></div>
            <div class="ars-jrn-living-eq hidden" data-jrn="livingEq"></div>
            <div class="ars-jrn-living-ctrls">
              <button type="button" class="ars-jrn-mini" data-jrn="livPrev">←</button>
              <button type="button" class="ars-jrn-mini active" data-jrn="livNext">→</button>
              <button type="button" class="ars-jrn-mini" data-jrn="livMode"></button>
              <button type="button" class="ars-jrn-mini" data-jrn="livReplay">↺</button>
              <button type="button" class="ars-jrn-mini" data-jrn="livClose">✕</button>
            </div>
          </div>

          <div class="ars-jrn-ctrls">
            <button type="button" class="ars-jrn-btn" data-jrn="prevBtn"></button>
            <button type="button" class="ars-jrn-btn primary" data-jrn="nextBtn"></button>
            <button type="button" class="ars-jrn-btn living" data-jrn="livingBtn"></button>
            <button type="button" class="ars-jrn-btn" data-jrn="voiceBtn" aria-label="Voice Narration">🔊</button>
          </div>

          <div class="ars-jrn-tools">
            <button type="button" class="ars-jrn-mini" data-jrn="zoomInBtn">＋</button>
            <button type="button" class="ars-jrn-mini" data-jrn="zoomOutBtn">－</button>
            <button type="button" class="ars-jrn-mini" data-jrn="recenterBtn"></button>
            <button type="button" class="ars-jrn-mini" data-jrn="resetViewBtn"></button>
          </div>
        </section>
      `;
      document.body.appendChild(this.hudEl);

      const q = (k) => this.hudEl.querySelector(`[data-jrn="${k}"]`);
      q('exitBtn').addEventListener('click', () => this.exit());
      q('skipBtn').addEventListener('click', () => this.skipTransition());
      q('prevBtn').addEventListener('click', () => this.goToStop(this.stopIndex - 1));
      q('nextBtn').addEventListener('click', () => this.goToStop(this.stopIndex + 1));
      q('voiceBtn').addEventListener('click', () => this.speakCurrent());
      q('pauseBtn').addEventListener('click', () => {
        this.paused = !this.paused;
        if (this.livingActive && this.livingAnimator) {
          if (this.paused) this.livingAnimator.pause(); else this.livingAnimator.resume();
        }
        this._syncUI();
      });
      q('gyroBtn').addEventListener('click', () => this.toggleGyroscope());
      q('expandBtn').addEventListener('click', () => {
        this.sheetMode = this.sheetMode === 'expanded' ? 'compact' : 'expanded';
        this._syncUI();
      });
      q('focusBtn').addEventListener('click', () => {
        this.sheetMode = this.sheetMode === 'focus' ? 'compact' : 'focus';
        this._syncUI();
      });
      q('toolsBtn').addEventListener('click', () => {
        this.toolsOpen = !this.toolsOpen;
        this._syncUI();
      });
      q('zoomInBtn').addEventListener('click', () => this.zoomBy(-6));
      q('zoomOutBtn').addEventListener('click', () => this.zoomBy(6));
      q('recenterBtn').addEventListener('click', () => this.recenter());
      q('resetViewBtn').addEventListener('click', () => this.resetView());
      q('livingBtn').addEventListener('click', () => {
        if (this.livingActive) this.stopLiving(); else this.startLiving();
      });
      q('livPrev').addEventListener('click', () => { if (this.livingAnimator) this.livingAnimator.prevStep(); });
      q('livNext').addEventListener('click', () => { if (this.livingAnimator) this.livingAnimator.nextStep(); });
      q('livMode').addEventListener('click', () => {
        if (!this.livingAnimator) return;
        const nextMode = this.livingAnimator.mode === 'auto' ? 'guided' : 'auto';
        this.livingAnimator.setMode(nextMode);
        this._syncLivingUI();
      });
      q('livReplay').addEventListener('click', () => { if (this.livingAnimator) this.livingAnimator.replay(); });
      q('livClose').addEventListener('click', () => this.stopLiving());
    }

    _bindGestureEvents() {
      if (!this.gestureEl) return;
      let dragging = false;
      let lastX = 0, lastY = 0;
      let pinchDist = 0;

      const onDown = (e) => {
        if (!this.active) return;
        if (e.touches && e.touches.length === 2) {
          dragging = false;
          pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          return;
        }
        dragging = true;
        const pt = e.touches ? e.touches[0] : e;
        lastX = pt.clientX;
        lastY = pt.clientY;
      };

      const onMove = (e) => {
        if (!this.active) return;
        if (e.touches && e.touches.length === 2) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          if (pinchDist > 0) this.zoomBy((pinchDist - d) * 0.08);
          pinchDist = d;
          return;
        }
        if (!dragging) return;
        const pt = e.touches ? e.touches[0] : e;
        const dx = pt.clientX - lastX;
        const dy = pt.clientY - lastY;
        lastX = pt.clientX;
        lastY = pt.clientY;
        this.userYawOffset -= dx * 0.0052;
        this.userPitchOffset = Math.max(-0.95, Math.min(0.95, this.userPitchOffset - dy * 0.0042));
      };

      const onUp = () => { dragging = false; pinchDist = 0; };
      const onWheel = (e) => {
        if (!this.active) return;
        e.preventDefault();
        this.zoomBy(e.deltaY > 0 ? 4 : -4);
      };

      this.gestureEl.addEventListener('mousedown', onDown);
      global.addEventListener('mousemove', onMove);
      global.addEventListener('mouseup', onUp);
      this.gestureEl.addEventListener('touchstart', onDown, { passive: true });
      this.gestureEl.addEventListener('touchmove', onMove, { passive: true });
      this.gestureEl.addEventListener('touchend', onUp, { passive: true });
      this.gestureEl.addEventListener('wheel', onWheel, { passive: false });
    }

    _bindGlobalEvents() {
      this._langHandler = () => {
        if (!this.active) return;
        this._syncUI();
        this._syncLivingUI();
      };
      global.addEventListener('arselnel:language-changed', this._langHandler);
      global.addEventListener('arselnel:langchange', this._langHandler);

      this._resizeHandler = () => {
        if (!this.active || !this.camera) return;
        const w = global.innerWidth || 1280;
        const h = global.innerHeight || 720;
        this.camera.aspect = w / Math.max(1, h);
        this.camera.updateProjectionMatrix();
      };
      global.addEventListener('resize', this._resizeHandler);

      this._keyHandler = (e) => {
        if (!this.active) return;
        if (e.key === 'Escape') this.exit();
        else if (e.key === 'ArrowRight') this.goToStop(this.stopIndex + 1);
        else if (e.key === 'ArrowLeft') this.goToStop(this.stopIndex - 1);
      };
      global.addEventListener('keydown', this._keyHandler);
    }

    async toggleGyroscope() {
      const lang = getLang();
      if (this.gyroEnabled) {
        this._disableGyroscope();
        this._showToast(lang === 'en' ? 'Gyroscope off (touch look active)' : 'Giroskop dimatikan (sentuhan aktif)');
        this._syncUI();
        return false;
      }
      if (typeof global.DeviceOrientationEvent === 'undefined') {
        this._showToast(lang === 'en' ? 'Gyroscope unavailable — touch look active' : 'Giroskop tidak tersedia — kawalan sentuhan aktif');
        return false;
      }
      try {
        if (typeof global.DeviceOrientationEvent.requestPermission === 'function') {
          const perm = await global.DeviceOrientationEvent.requestPermission();
          if (perm !== 'granted') {
            this._showToast(lang === 'en' ? 'Sensor permission denied — touch look active' : 'Kebenaran sensor ditolak — sentuhan aktif');
            return false;
          }
        }
      } catch (_) {
        this._showToast(lang === 'en' ? 'Gyroscope unavailable — touch look active' : 'Giroskop tidak tersedia — kawalan sentuhan aktif');
        return false;
      }

      this.gyroEnabled = true;
      this.gyroBaseAlpha = null;
      this.gyroBaseBeta = null;
      this._gyroHandler = (ev) => {
        if (!this.active || !this.gyroEnabled) return;
        if (typeof ev.alpha !== 'number' || typeof ev.beta !== 'number') return;
        if (this.gyroBaseAlpha === null) {
          this.gyroBaseAlpha = ev.alpha;
          this.gyroBaseBeta = ev.beta;
          return;
        }
        const dA = ((ev.alpha - this.gyroBaseAlpha + 540) % 360) - 180;
        const dB = Math.max(-45, Math.min(45, ev.beta - this.gyroBaseBeta));
        const targetYaw = (dA * Math.PI) / 180 * 0.7;
        const targetPitch = (dB * Math.PI) / 180 * 0.55;
        this.userYawOffset += (targetYaw - this.userYawOffset) * 0.14;
        this.userPitchOffset += (Math.max(-0.85, Math.min(0.85, targetPitch)) - this.userPitchOffset) * 0.14;
      };
      global.addEventListener('deviceorientation', this._gyroHandler, true);
      this._showToast(lang === 'en' ? 'Gyroscope enabled — tilt device to look' : 'Giroskop diaktifkan — gerakkan peranti');
      this._syncUI();
      return true;
    }

    _disableGyroscope() {
      this.gyroEnabled = false;
      if (this._gyroHandler) {
        global.removeEventListener('deviceorientation', this._gyroHandler, true);
        this._gyroHandler = null;
      }
    }

    zoomBy(deltaFov) {
      this.targetFov = Math.max(34, Math.min(64, this.targetFov + deltaFov));
    }

    recenter() {
      this.userYawOffset = 0;
      this.userPitchOffset = 0;
      this.gyroBaseAlpha = null;
      this.gyroBaseBeta = null;
    }

    resetView() {
      this.recenter();
      this.targetFov = 52;
      this._updateWaypointForStop(this.stopIndex);
    }

    skipTransition() {
      if (this.phase !== 'transition') return;
      this.phase = 'exploring';
      this.transitionT = 1;
      const introBox = this.hudEl && this.hudEl.querySelector('[data-jrn="introBox"]');
      const sheet = this.hudEl && this.hudEl.querySelector('[data-jrn="sheet"]');
      if (introBox) introBox.classList.add('hidden');
      if (sheet) sheet.classList.remove('hidden');
      if (this.labelsEl) this.labelsEl.classList.remove('hidden');
      this._updateWaypointForStop(this.stopIndex, true);
      this._syncUI();
    }

    _extractOrganelleClones(THREE, explodedCtrl, organelleId) {
      const reg = explodedCtrl && explodedCtrl.registry;
      if (!reg) return [];

      let srcMeshes = [];
      if (global.CellOrganelleGroups && typeof global.CellOrganelleGroups.selectPreferredGroup === 'function') {
        const chosen = global.CellOrganelleGroups.selectPreferredGroup(reg, organelleId, 'cutaway');
        if (chosen && Array.isArray(chosen.members) && chosen.members.length > 0) {
          srcMeshes = chosen.members.map((m) => m && m.node).filter(Boolean);
        }
      }
      if (!srcMeshes.length && Array.isArray(reg.groups)) {
        const matching = reg.groups.filter((g) => g.organelleId === organelleId && Array.isArray(g.members) && g.members.length > 0);
        if (matching.length) {
          matching.sort((a, b) => {
            const ca = a.isDetailedCutaway ? 1 : 0;
            const cb = b.isDetailedCutaway ? 1 : 0;
            if (cb !== ca) return cb - ca;
            return b.members.length - a.members.length;
          });
          srcMeshes = matching[0].members.map((m) => m && m.node).filter(Boolean);
        }
      }
      if (!srcMeshes.length) return [];

      const clones = [];
      srcMeshes.forEach((srcMesh) => {
        if (!srcMesh || !srcMesh.isMesh || !srcMesh.geometry) return;
        srcMesh.updateWorldMatrix(true, false);
        // Share exact geometry & material from loaded GLB — ZERO GPU duplication!
        const clone = new THREE.Mesh(srcMesh.geometry, srcMesh.material);
        clone.matrixAutoUpdate = true;
        clone.applyMatrix4(srcMesh.matrixWorld);
        clone.castShadow = false;
        clone.receiveShadow = false;
        clones.push(clone);
      });
      return clones;
    }

    _buildChamberScene(THREE, cellType, explodedCtrl) {
      this.scene = new THREE.Scene();
      const bgColor = cellType === 'plant' ? 0x102d1e : 0x241335;
      this.scene.background = new THREE.Color(bgColor);
      this.scene.fog = new THREE.FogExp2(bgColor, 0.042);

      const w = global.innerWidth || 1280;
      const h = global.innerHeight || 720;
      this.camera = new THREE.PerspectiveCamera(52, w / Math.max(1, h), 0.08, 60);

      // Dedicated Interior Lighting (owned by Journey scene — bright, even cutaway illumination)
      const hemi = new THREE.HemisphereLight(
        cellType === 'plant' ? 0xf0fdf4 : 0xfdf4ff,
        cellType === 'plant' ? 0x14532d : 0x3b0764,
        1.4
      );
      this.scene.add(hemi);
      const key = new THREE.DirectionalLight(0xffffff, 1.15);
      key.position.set(2.5, 5.5, 4.0);
      this.scene.add(key);
      const fill = new THREE.PointLight(cellType === 'plant' ? 0x86efac : 0xe9d5ff, 0.85, 24);
      fill.position.set(-2.5, -1.2, 2.0);
      this.scene.add(fill);

      // 1. Enclosing Biological Membrane / Cell Wall Interior Dome (BackSide — never culled inside!)
      const domeTex = this._ownTex(createMembraneDomeTexture(THREE, cellType));
      const domeGeo = this._ownGeo(new THREE.SphereGeometry(11.4, 32, 24));
      const domeMat = this._ownMat(new THREE.MeshBasicMaterial({
        map: domeTex,
        side: THREE.BackSide,
        depthWrite: false
      }));
      this.scene.add(new THREE.Mesh(domeGeo, domeMat));

      // 2. Luminous Membrane Entry Portal Ring (for Stage 2 Microscopic Shrinking Transition)
      const portalGeo = this._ownGeo(new THREE.TorusGeometry(2.2, 0.07, 14, 48));
      const portalMat = this._ownMat(new THREE.MeshBasicMaterial({
        color: cellType === 'plant' ? 0x4ade80 : 0xc084fc,
        transparent: true,
        opacity: 0.45
      }));
      this.portalRing = new THREE.Mesh(portalGeo, portalMat);
      this.portalRing.position.set(0, 0.25, 6.2);
      this.scene.add(this.portalRing);

      // 3. Subtle Cytoplasmic Micro-Particles (mobile-adaptive budget!)
      const isMobile = (global.innerWidth || 1280) <= 768;
      const pCount = isMobile ? 55 : 100;
      const positions = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const r = 1.6 + Math.random() * 7.2;
        positions[i * 3] = Math.cos(theta) * r;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 4.4;
        positions[i * 3 + 2] = Math.sin(theta) * r;
      }
      this.particleBasePositions = positions.slice();
      const pGeo = this._ownGeo(new THREE.BufferGeometry());
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const pMat = this._ownMat(new THREE.PointsMaterial({
        color: cellType === 'plant' ? 0xbbf7d0 : 0xf5d0fe,
        size: 0.09,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      }));
      this.particlesPoints = new THREE.Points(pGeo, pMat);
      this.scene.add(this.particlesPoints);

      // 4. Arrange REAL High-Detail GLB Organelles in a Spacious 360° Interior Ring (r = 4.5)
      const defs = JOURNEY_STOPS[cellType] || JOURNEY_STOPS.animal;
      this.stopsData = [];
      if (this.labelsEl) this.labelsEl.innerHTML = '';

      defs.forEach((def, idx) => {
        const rad = (def.angleDeg * Math.PI) / 180;
        const ringR = def.isPanoramic ? 0.0 : 4.5;
        const cx = Math.sin(rad) * ringR;
        const cz = -Math.cos(rad) * ringR;
        const cy = def.elev || 0.1;

        const pivotGroup = new THREE.Group();
        pivotGroup.name = 'JourneyStop_' + def.id;
        pivotGroup.position.set(cx, cy, cz);

        let meshCount = 0;
        if (!def.isPanoramic) {
          const clones = this._extractOrganelleClones(THREE, explodedCtrl, def.id);
          if (clones.length > 0) {
            const rawWrap = new THREE.Group();
            clones.forEach((c) => rawWrap.add(c));
            rawWrap.updateMatrixWorld(true);
            const box = new THREE.Box3().setFromObject(rawWrap);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(0.001, size.x, size.y, size.z);
            const desiredSize = (def.id === 'nucleus' || def.id === 'vacuole' || def.id === 'chloroplast') ? 1.65
              : (def.id === 'wall' || def.id === 'membrane') ? 1.9 : 1.45;
            const normScale = desiredSize / maxDim;

            const normGroup = new THREE.Group();
            rawWrap.position.copy(center).multiplyScalar(-1);
            normGroup.add(rawWrap);
            normGroup.scale.setScalar(normScale);
            if (def.id === 'chloroplast' || def.id === 'mitochondria') {
              normGroup.rotation.x = 0.42;
            }
            pivotGroup.add(normGroup);
            meshCount = clones.length;
          }
          // Face inward toward chamber center (0, cy, 0)
          pivotGroup.lookAt(0, cy, 0);
          this.scene.add(pivotGroup);

          // Soft Luminous Focus Ring around target organelle (owned by Journey)
          const theme = ORGANELLE_THEMES[def.id] || ORGANELLE_THEMES.nucleus;
          const ringGeo = this._ownGeo(new THREE.TorusGeometry(1.05, 0.032, 12, 48));
          const ringMat = this._ownMat(new THREE.MeshBasicMaterial({
            color: theme.hex,
            transparent: true,
            opacity: 0.75
          }));
          const focusRing = new THREE.Mesh(ringGeo, ringMat);
          focusRing.visible = false;
          pivotGroup.add(focusRing);

          // Collision-free camera waypoint: 2.55 units inward from organelle center toward (0, cy, 0)
          const dirToCenter = new THREE.Vector3(-cx, 0, -cz).normalize();
          const waypointPos = new THREE.Vector3(cx, cy + 0.16, cz).addScaledVector(dirToCenter, 2.65);

          // Projected 3D Screen-Space Label Pill
          const lbl = document.createElement('button');
          lbl.type = 'button';
          lbl.className = 'ars-jrn-lbl';
          lbl.dataset.stopIdx = String(idx);
          lbl.style.setProperty('--jrn-c1', theme.c1);
          lbl.style.setProperty('--jrn-glow', theme.glow);
          lbl.addEventListener('click', () => this.goToStop(idx));
          if (this.labelsEl) this.labelsEl.appendChild(lbl);

          this.stopsData.push({
            def, pivotGroup, centerPos: new THREE.Vector3(cx, cy, cz),
            waypointPos, focusRing, labelEl: lbl, meshCount
          });
        } else {
          // Cytoplasm panoramic central viewpoint
          this.scene.add(pivotGroup);
          this.stopsData.push({
            def, pivotGroup, centerPos: new THREE.Vector3(0, 0.25, -2.5),
            waypointPos: new THREE.Vector3(0, 0.25, 0.65),
            focusRing: null, labelEl: null, meshCount: 0
          });
        }
      });
    }

    _updateWaypointForStop(idx, immediate) {
      const stop = this.stopsData[idx];
      if (!stop || !this.THREE) return;
      const THREE = this.THREE;
      this.camTargetPos = stop.waypointPos.clone();
      this.lookGoal = stop.centerPos.clone();
      this.recenter();
      this.stopsData.forEach((s, i) => {
        if (s.focusRing) s.focusRing.visible = (i === idx);
      });
      if (immediate && this.camPos && this.lookTarget) {
        this.camPos.copy(this.camTargetPos);
        this.lookTarget.copy(this.lookGoal);
      }
    }

    enter(opts) {
      const THREE = (opts && opts.THREE) || global.THREE;
      if (!THREE) return false;
      if (this.active) this.exit();

      this.THREE = THREE;
      this.active = true;
      this.cellType = (opts && opts.cellType === 'plant') ? 'plant' : 'animal';
      this.stopIndex = 0;
      this.sheetMode = 'compact';
      this.toolsOpen = false;
      this.paused = false;
      this.elapsed = 0;
      this.fov = 52;
      this.targetFov = 52;
      this.recenter();

      this._buildChamberScene(THREE, this.cellType, opts && opts.explodedCtrl);

      // Start at exterior approach for Stage 2 Microscopic Shrinking Transition
      this.camPos = new THREE.Vector3(0, 0.75, 11.4);
      this.lookTarget = new THREE.Vector3(0, 0.2, -3.5);
      this.camTargetPos = this.stopsData[0].waypointPos.clone();
      this.lookGoal = this.stopsData[0].centerPos.clone();

      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.add('ars-journey-active');
      }
      if (this.gestureEl) this.gestureEl.classList.remove('hidden');
      if (this.hudEl) this.hudEl.classList.remove('hidden');

      const reduced = prefersReducedMotion() || !!(opts && opts.skipTransition);
      if (reduced) {
        this.phase = 'transition';
        this.skipTransition();
      } else {
        this.phase = 'transition';
        this.transitionT = 0;
        const introBox = this.hudEl && this.hudEl.querySelector('[data-jrn="introBox"]');
        const sheet = this.hudEl && this.hudEl.querySelector('[data-jrn="sheet"]');
        if (introBox) introBox.classList.remove('hidden');
        if (sheet) sheet.classList.add('hidden');
        if (this.labelsEl) this.labelsEl.classList.add('hidden');
        this._syncUI();
      }

      this._buildStopsStrip();
      this._syncUI();
      return true;
    }

    goToStop(nextIdx) {
      if (!this.active || !this.stopsData.length) return;
      const n = this.stopsData.length;
      this.stopIndex = ((nextIdx % n) + n) % n;
      this._stopSpeech();
      if (this.livingActive) this.stopLiving();
      if (this.phase === 'transition') this.skipTransition();
      else this._updateWaypointForStop(this.stopIndex, false);
      this._syncUI();
    }

    startLiving() {
      const stop = this.stopsData[this.stopIndex];
      if (!stop || !global.ArLivingCellAnimator) return false;
      this.stopLiving();
      if (!this.livingAnimator) {
        this.livingAnimator = new global.ArLivingCellAnimator({
          context: this.context,
          onStepChange: () => this._syncLivingUI(),
          onStateChange: () => this._syncLivingUI()
        });
      }
      const ok = this.livingAnimator.start({
        organelleId: stop.def.id,
        mountParent: stop.pivotGroup,
        centerLocal: new this.THREE.Vector3(0, 0, 0),
        radius: 0.82
      });
      this.livingActive = !!ok;
      if (this.livingActive && this.sheetMode === 'focus') this.sheetMode = 'compact';
      this._syncUI();
      this._syncLivingUI();
      return this.livingActive;
    }

    stopLiving() {
      if (this.livingAnimator && this.livingAnimator.active) {
        this.livingAnimator.stop();
      }
      this.livingActive = false;
      this._syncUI();
      this._syncLivingUI();
    }

    _buildStopsStrip() {
      const strip = this.hudEl && this.hudEl.querySelector('[data-jrn="stopsStrip"]');
      if (!strip) return;
      strip.innerHTML = '';
      const lang = getLang();
      this.stopsData.forEach((s, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ars-jrn-stop-pill' + (idx === this.stopIndex ? ' active' : '');
        b.dataset.stopIdx = String(idx);
        const iconHtml = (global.ArselnelOrganelleIcons && typeof global.ArselnelOrganelleIcons.render === 'function')
          ? global.ArselnelOrganelleIcons.render(s.def.id, { size: 15, lang, decorative: true })
          : '●';
        b.innerHTML = `${iconHtml} <span>${s.def.name[lang]}</span>`;
        b.addEventListener('click', () => this.goToStop(idx));
        strip.appendChild(b);
      });
    }

    _syncUI() {
      if (!this.hudEl || !this.stopsData.length) return;
      const lang = getLang();
      const stop = this.stopsData[this.stopIndex];
      const theme = ORGANELLE_THEMES[stop.def.id] || ORGANELLE_THEMES.nucleus;
      const q = (k) => this.hudEl.querySelector(`[data-jrn="${k}"]`);

      this.hudEl.style.setProperty('--jrn-c1', theme.c1);
      this.hudEl.style.setProperty('--jrn-c2', theme.c2);
      this.hudEl.style.setProperty('--jrn-glow', theme.glow);

      q('cellTitle').textContent = this.cellType === 'plant'
        ? (lang === 'en' ? '🌿 Journey: Plant Cell' : '🌿 Kembara: Sel Tumbuhan')
        : (lang === 'en' ? '🧬 Journey: Animal Cell' : '🧬 Kembara: Sel Haiwan');
      q('prog').textContent = `${this.stopIndex + 1}/${this.stopsData.length}`;
      q('exitBtn').textContent = this.context === 'kotak'
        ? (lang === 'en' ? '✕ Return to AR' : '✕ Kembali ke AR')
        : (lang === 'en' ? '✕ Exit' : '✕ Keluar');
      q('pauseBtn').textContent = this.paused ? '▶' : '⏸';
      q('gyroBtn').classList.toggle('active', this.gyroEnabled);

      // Intro box copy (Stage 1 & 2)
      q('introBadge').textContent = this.context === 'kotak'
        ? (lang === 'en' ? 'Transition: Marker AR → Virtual 3D Interior' : 'Peralihan: AR Marker → Simulasi Maya 3D')
        : (lang === 'en' ? 'Microscopic Scale Simulation' : 'Simulasi Skala Mikroskopik');
      q('introTitle').textContent = lang === 'en' ? 'Entering the Cell Interior...' : 'Memasuki Ruang Dalaman Sel...';
      q('introText').textContent = lang === 'en'
        ? 'You are about to enter a simulated microscopic world of the cell.'
        : 'Anda akan memasuki simulasi dunia mikroskopik sel.';
      q('skipBtn').textContent = lang === 'en' ? 'Skip Transition →' : 'Langkau Transisi →';

      // Bottom sheet state & content
      const sheet = q('sheet');
      sheet.setAttribute('data-sheet-mode', this.sheetMode);
      sheet.setAttribute('data-tools', this.toolsOpen ? '1' : '0');

      const iconHtml = (global.ArselnelOrganelleIcons && typeof global.ArselnelOrganelleIcons.render === 'function')
        ? global.ArselnelOrganelleIcons.render(stop.def.id, { size: 20, lang, decorative: true })
        : '';
      q('orgIcon').innerHTML = iconHtml;
      q('orgName').textContent = stop.def.name[lang];

      const tier = q('orgTier');
      tier.textContent = stop.def.core
        ? (lang === 'en' ? 'Form 1 Core' : 'Teras T1')
        : (lang === 'en' ? 'Enrichment' : 'Pengayaan');
      tier.classList.toggle('enrich', !stop.def.core);

      q('orgDesc').textContent = stop.def.desc[lang];
      q('orgNote').textContent = stop.def.note[lang];

      q('expandBtn').textContent = this.sheetMode === 'expanded'
        ? (lang === 'en' ? 'Compact' : 'Ringkas')
        : (lang === 'en' ? 'Details' : 'Lanjut');
      q('expandBtn').classList.toggle('active', this.sheetMode === 'expanded');
      q('focusBtn').textContent = this.sheetMode === 'focus'
        ? (lang === 'en' ? 'Show Panel' : 'Papar')
        : (lang === 'en' ? 'Focus' : 'Fokus');
      q('focusBtn').classList.toggle('active', this.sheetMode === 'focus');
      q('toolsBtn').classList.toggle('active', this.toolsOpen);

      q('prevBtn').textContent = lang === 'en' ? '← Prev' : '← Sebelum';
      q('nextBtn').textContent = lang === 'en' ? 'Next →' : 'Seterusnya →';
      q('livingBtn').textContent = this.livingActive
        ? (lang === 'en' ? '⏹ Stop Fx' : '⏹ Henti')
        : (lang === 'en' ? '✨ View Function' : '✨ Lihat Fungsi');
      q('recenterBtn').textContent = lang === 'en' ? '◎ Recenter' : '◎ Pusat';
      q('resetViewBtn').textContent = lang === 'en' ? '↺ Reset View' : '↺ Reset';

      // Sync destination pills & 3D labels language + active state
      const pills = this.hudEl.querySelectorAll('.ars-jrn-stop-pill');
      pills.forEach((p, idx) => {
        p.classList.toggle('active', idx === this.stopIndex);
        const span = p.querySelector('span');
        if (span && this.stopsData[idx]) span.textContent = this.stopsData[idx].def.name[lang];
      });
      this.stopsData.forEach((s, idx) => {
        if (!s.labelEl) return;
        s.labelEl.textContent = s.def.name[lang];
        s.labelEl.classList.toggle('active', idx === this.stopIndex);
        s.labelEl.classList.toggle('dimmed', idx !== this.stopIndex);
      });
    }

    _syncLivingUI() {
      if (!this.hudEl) return;
      const q = (k) => this.hudEl.querySelector(`[data-jrn="${k}"]`);
      const box = q('livingBox');
      if (!this.livingActive || !this.livingAnimator) {
        box.classList.add('hidden');
        return;
      }
      const info = this.livingAnimator.getCurrentStepInfo();
      if (!info) { box.classList.add('hidden'); return; }
      const lang = getLang();
      box.classList.remove('hidden');
      q('livingBadge').textContent = `${info.conceptualLabel} • ${info.processName}`;
      q('livingStepCount').textContent = `${info.stepIndex + 1}/${info.totalSteps}`;
      q('livingTitle').textContent = info.stepTitle;
      q('livingCore').textContent = info.coreText;
      const eqEl = q('livingEq');
      if (info.equationText) {
        eqEl.textContent = info.equationText;
        eqEl.classList.remove('hidden');
      } else {
        eqEl.classList.add('hidden');
      }
      q('livMode').textContent = this.livingAnimator.mode === 'auto'
        ? (lang === 'en' ? 'Auto' : 'Auto')
        : (lang === 'en' ? 'Guided' : 'Berpandu');
    }

    _projectLabels() {
      if (!this.active || this.phase !== 'exploring' || !this.camera || !this.THREE) return;
      const w = global.innerWidth || 1280;
      const h = global.innerHeight || 720;
      const v = new this.THREE.Vector3();
      const placed = [];

      this.stopsData.forEach((s) => {
        if (!s.labelEl) return;
        v.copy(s.centerPos);
        v.y += 1.02;
        v.project(this.camera);
        const behind = v.z > 1 || v.z < -1;
        const sx = (v.x * 0.5 + 0.5) * w;
        const sy = (-v.y * 0.5 + 0.5) * h;
        const outOfView = behind || sx < 24 || sx > w - 24 || sy < 56 || sy > h - 130;
        if (outOfView) {
          s.labelEl.classList.add('hidden');
          return;
        }
        // Simple vertical de-overlap
        let adjY = sy;
        for (let i = 0; i < placed.length; i++) {
          if (Math.abs(placed[i].x - sx) < 92 && Math.abs(placed[i].y - adjY) < 28) {
            adjY -= 30;
          }
        }
        placed.push({ x: sx, y: adjY });
        s.labelEl.classList.remove('hidden');
        s.labelEl.style.left = `${Math.round(sx)}px`;
        s.labelEl.style.top = `${Math.round(adjY)}px`;
      });
    }

    renderFrame(renderer, dt) {
      if (!this.active || !renderer || !this.scene || !this.camera || !this.THREE) return;
      const stepDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
      if (!this.paused) this.elapsed += stepDt;

      // 1. Stage 2 Cinematic Shrinking Transition (cubic ease-in-out through portal ring)
      if (this.phase === 'transition') {
        if (!this.paused) this.transitionT = Math.min(1, this.transitionT + stepDt / this.transitionDur);
        const t = this.transitionT;
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const startPos = new this.THREE.Vector3(0, 0.75, 11.4);
        this.camPos.lerpVectors(startPos, this.camTargetPos, ease);
        this.lookTarget.lerp(this.lookGoal, Math.min(1, stepDt * 3.5));
        this.fov = 58 - 6 * ease;
        this.camera.fov = this.fov;
        this.camera.updateProjectionMatrix();
        if (this.transitionT >= 1) {
          this.skipTransition();
        }
      } else {
        // 2. Stage 3 & 4 Guided Waypoint Glide + Smooth 360° Look Offset
        const alpha = Math.min(1, stepDt * this.camLerpSpeed);
        this.camPos.lerp(this.camTargetPos, alpha);
        this.lookTarget.lerp(this.lookGoal, alpha);
        if (Math.abs(this.camera.fov - this.targetFov) > 0.05) {
          this.camera.fov += (this.targetFov - this.camera.fov) * Math.min(1, stepDt * 8);
          this.camera.updateProjectionMatrix();
        }
      }

      // Apply 360° look rotation around camera position
      this.camera.position.copy(this.camPos);
      const baseDir = this.lookTarget.clone().sub(this.camPos);
      if (baseDir.lengthSq() < 0.0001) baseDir.set(0, 0, -1);
      baseDir.normalize();
      const qYaw = new this.THREE.Quaternion().setFromAxisAngle(new this.THREE.Vector3(0, 1, 0), this.userYawOffset);
      baseDir.applyQuaternion(qYaw);
      const right = new this.THREE.Vector3().crossVectors(baseDir, new this.THREE.Vector3(0, 1, 0)).normalize();
      if (right.lengthSq() > 0.0001) {
        const qPitch = new this.THREE.Quaternion().setFromAxisAngle(right, this.userPitchOffset);
        baseDir.applyQuaternion(qPitch);
      }
      this.camera.lookAt(this.camPos.clone().add(baseDir));

      // Gentle ambient life (portal ring, focus ring pulse, cytoplasmic drift, Living Cell tick)
      if (!this.paused) {
        if (this.portalRing) this.portalRing.rotation.z += stepDt * 0.25;
        this.stopsData.forEach((s, idx) => {
          if (s.focusRing && s.focusRing.visible) {
            const sc = 1 + 0.045 * Math.sin(this.elapsed * 3.0);
            s.focusRing.scale.setScalar(sc);
          }
          if (idx === this.stopIndex && s.pivotGroup && !s.def.isPanoramic && !this.livingActive) {
            s.pivotGroup.position.y = s.centerPos.y + Math.sin(this.elapsed * 1.4) * 0.04;
          }
        });
        if (this.particlesPoints && this.particleBasePositions) {
          const posAttr = this.particlesPoints.geometry.getAttribute('position');
          for (let i = 0; i < posAttr.count; i++) {
            posAttr.setY(i, this.particleBasePositions[i * 3 + 1] + Math.sin(this.elapsed * 0.7 + i) * 0.09);
          }
          posAttr.needsUpdate = true;
        }
        if (this.livingActive && this.livingAnimator) {
          this.livingAnimator.tick(stepDt);
        }
      }

      renderer.render(this.scene, this.camera);
      this._projectLabels();
    }

    _disposeOwnedResources() {
      for (let i = 0; i < this.ownedGeometries.length; i++) {
        try { this.ownedGeometries[i].dispose(); } catch (_) {}
      }
      for (let i = 0; i < this.ownedMaterials.length; i++) {
        try { this.ownedMaterials[i].dispose(); } catch (_) {}
      }
      for (let i = 0; i < this.ownedTextures.length; i++) {
        try { this.ownedTextures[i].dispose(); } catch (_) {}
      }
      this.ownedGeometries = [];
      this.ownedMaterials = [];
      this.ownedTextures = [];
      this.stopsData = [];
      this.portalRing = null;
      this.particlesPoints = null;
      this.particleBasePositions = null;
      this.scene = null;
      this.camera = null;
    }

    exit() {
      if (!this.active) return;
      this.active = false;
      this.phase = 'idle';
      this._stopSpeech();
      this._disableGyroscope();
      this.stopLiving();
      this._disposeOwnedResources();

      if (this.gestureEl) this.gestureEl.classList.add('hidden');
      if (this.labelsEl) { this.labelsEl.classList.add('hidden'); this.labelsEl.innerHTML = ''; }
      if (this.hudEl) this.hudEl.classList.add('hidden');
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('ars-journey-active');
      }
      if (typeof this.callbacks.onExit === 'function') {
        try { this.callbacks.onExit(); } catch (_) {}
      }
    }

    getState() {
      const stop = this.stopsData[this.stopIndex];
      return {
        active: this.active,
        cellType: this.cellType,
        phase: this.phase,
        stopIndex: this.stopIndex,
        totalStops: this.stopsData.length,
        organelleId: stop ? stop.def.id : null,
        sheetMode: this.sheetMode,
        livingActive: this.livingActive,
        gyroEnabled: this.gyroEnabled,
        paused: this.paused,
        ownedGeo: this.ownedGeometries.length,
        ownedMat: this.ownedMaterials.length,
        ownedTex: this.ownedTextures.length,
        totalClonedMeshes: this.stopsData.reduce((a, s) => a + (s.meshCount || 0), 0)
      };
    }
  }

  global.ArJourneyInsideCellController = ArJourneyInsideCellController;
})(typeof window !== 'undefined' ? window : globalThis);
