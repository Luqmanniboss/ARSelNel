/**
 * ARSelNel Phase 4.1.4 — True Individual Organelle Focus & Dedicated Pivot Inspection Engine
 *
 * Strictly gated by Feature Flag `organelleInspection` (default OFF until physical phone test passes).
 * Supports BOTH:
 *   1. CellQuest 3D (UNCHANGED from Phase 4.1.3): Smooth OrbitControls focus on selected organelle's
 *      live Box3 centroid, non-destructive dimming of sibling organelles, Zoom +/-, Rotate, Reset, Back.
 *   2. Kotak ARSelNel (Phase 4.1.4 True Individual Focus):
 *      - Creates a dedicated `inspectionStage` + `inspectionPivot` centered at the selected organelle's
 *        exact geometric Box3 centroid (0, 0, 0) using lightweight mesh clones that SHARE the original
 *        BufferGeometry & Material references (0 GLB duplication, 0 GPU geometry/texture allocation!).
 *      - Automatically scales even tiny organelles (centrioles, lysosomes, mitochondria) to fill the AR
 *        inspection space cleanly without clipping.
 *      - Never mutates `fitGroup`, never adds OrbitControls to MindAR camera, never touches the second
 *        cell model, POV Lock, or active Notes/Videos.
 *      - Isolates 1-finger 360° orbit, 2-finger pinch zoom, and 2-finger pan on a dedicated gesture
 *        layer so inspection never conflicts with POV Lock or model drag.
 *      - Restores exact original cell state with guaranteed 0.000000 drift on Back to Cell.
 */
(function (global) {
  'use strict';

  const ORGANELLE_THEME_PALETTES = {
    nucleus:      ['#A855F7', '#6366F1', 'rgba(168, 85, 247, 0.28)'],
    mitochondria: ['#F59E0B', '#F97316', 'rgba(245, 158, 11, 0.28)'],
    chloroplast:  ['#22C55E', '#14B8A6', 'rgba(34, 197, 94, 0.28)'],
    membrane:     ['#06B6D4', '#818CF8', 'rgba(6, 182, 212, 0.28)'],
    vacuole:      ['#38BDF8', '#2563EB', 'rgba(56, 189, 248, 0.28)'],
    cytoplasm:    ['#2DD4BF', '#0891B2', 'rgba(45, 212, 191, 0.28)'],
    wall:         ['#84CC16', '#16A34A', 'rgba(132, 204, 22, 0.28)'],
    golgi:        ['#FBBF24', '#D97706', 'rgba(251, 191, 36, 0.28)'],
    er:           ['#FB7185', '#E11D48', 'rgba(251, 113, 133, 0.28)'],
    lysosome:     ['#F472B6', '#A855F7', 'rgba(244, 114, 182, 0.28)'],
    centrioles:   ['#818CF8', '#38BDF8', 'rgba(129, 140, 248, 0.28)']
  };

  const ORGANELLE_INSPECT_META = {
    nucleus: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Struktur dalaman: membran nukleus berliang, keratan nukleoplasma & nukleolus.', en: 'Internal detail: porous nuclear envelope, cutaway nucleoplasm & nucleolus.' },
        plant: { ms: 'Struktur dalaman: keratan nukleus & nukleolus di bahagian dalam.', en: 'Internal detail: cutaway nucleus & inner nucleolus.' }
      }
    },
    mitochondria: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Struktur dalaman: membran luar & lipatan krista dalaman.', en: 'Internal detail: outer membrane & inner folded cristae.' },
        plant: { ms: 'Struktur dalaman: membran luar, lipatan krista dalaman & matriks mitokondrion.', en: 'Internal detail: outer membrane, inner folded cristae & mitochondrial matrix.' }
      }
    },
    chloroplast: {
      tier: 'dskp',
      internal: {
        plant: { ms: 'Struktur dalaman: membran kloroplas serta susunan cakera grana dan tilakoid.', en: 'Internal detail: chloroplast envelope with stacked grana and thylakoid discs.' }
      }
    },
    vacuole: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Struktur permukaan vakuol kecil (paparan luaran ringkas).', en: 'Small vacuole exterior surface representation.' },
        plant: { ms: 'Struktur vakuol sap sel besar (permukaan luar sahaja dalam GLB ini).', en: 'Large central vacuole (exterior surface only in this GLB).' }
      }
    },
    membrane: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Lapisan luar sel (membran sel separa telap).', en: 'Outer semi-permeable cell membrane boundary.' },
        plant: { ms: 'Lapisan membran sel di sebelah dalam dinding sel.', en: 'Cell membrane lining the inside of the cell wall.' }
      }
    },
    wall: {
      tier: 'dskp',
      internal: {
        plant: { ms: 'Lapisan luar dinding sel tegar daripada selulosa.', en: 'Rigid outer cellulose cell wall.' }
      }
    },
    cytoplasm: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Medium jeli tempat tindak balas kimia sel berlaku.', en: 'Jelly-like medium where cellular chemical reactions occur.' },
        plant: { ms: 'Medium sitoplasma yang menampung organel sel tumbuhan.', en: 'Cytoplasm medium holding plant cell organelles.' }
      }
    },
    golgi: {
      tier: 'extra',
      internal: {
        animal: { ms: 'Struktur tambahan (penerokaan): timbunan kantung sisterna berlipat.', en: 'Additional structure (exploration): stacked folded cisternae.' },
        plant: { ms: 'Struktur tambahan (penerokaan): susunan sisterna Jasad Golgi.', en: 'Additional structure (exploration): Golgi apparatus cisternae.' }
      }
    },
    er: {
      tier: 'extra',
      internal: {
        animal: { ms: 'Struktur tambahan (penerokaan): jaringan membran berlipat di sekeliling nukleus.', en: 'Additional structure (exploration): folded membrane network around the nucleus.' },
        plant: { ms: 'Struktur tambahan (penerokaan): membran retikulum endoplasma.', en: 'Additional structure (exploration): endoplasmic reticulum membranes.' }
      }
    },
    lysosome: {
      tier: 'extra',
      internal: {
        animal: { ms: 'Struktur tambahan (penerokaan): permukaan luar sfera lisosom sahaja.', en: 'Additional structure (exploration): exterior spherical lysosome surface only.' }
      }
    },
    centrioles: {
      tier: 'extra',
      internal: {
        animal: { ms: 'Struktur tambahan (penerokaan): pasangan silinder sentriol (permukaan luar sahaja).', en: 'Additional structure (exploration): paired centriole cylinders (exterior surface only).' }
      }
    }
  };

  const COPY = {
    ms: {
      exploreBtn: '🔬 Terokai Organel',
      inspecting: 'FOKUS ORGANEL',
      dskpTag: 'DSKP T1',
      extraTag: 'Penerokaan',
      zoomIn: 'Zum Masuk',
      zoomOut: 'Zum Keluar',
      rotLeft: 'Pusing Kiri',
      rotRight: 'Pusing Kanan',
      resetOrg: 'Reset',
      backCell: '← Kembali ke Sel',
      arGestureHint: 'Seret 1 jari: pusing 360° • Cubit/2 jari: zum & anjak.',
      seeFunction: '✨ Lihat Fungsi',
      play: '▶ Main',
      pause: '❚❚ Jeda',
      replay: '↺ Ulang',
      exitAnim: '✕ Keluar',
      prevStep: '← Sebelum',
      nextStep: 'Seterusnya →',
      modeGuided: 'Berpandu',
      modeAuto: 'Auto',
      speakBtn: '🔊',
      stopSpeakBtn: '🔇',
      stepWord: 'Langkah',
      viewCrossSection: 'Keratan Rentas',
      viewExterior: 'Pandangan Luar',
      expandBtn: 'Penerangan',
      collapseBtn: 'Ringkas',
      focusBtn: 'Fokus',
      exitFocusBtn: 'Keluar Fokus',
      toolsBtn: 'Kawalan'
    },
    en: {
      exploreBtn: '🔬 Explore Organelle',
      inspecting: 'ORGANELLE FOCUS',
      dskpTag: 'Form 1 Core',
      extraTag: 'Exploration',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',
      rotLeft: 'Rotate Left',
      rotRight: 'Rotate Right',
      resetOrg: 'Reset',
      backCell: '← Back to Cell',
      arGestureHint: '1-finger drag: 360° rotate • Pinch / 2-finger: zoom & pan.',
      seeFunction: '✨ See Function',
      play: '▶ Play',
      pause: '❚❚ Pause',
      replay: '↺ Replay',
      exitAnim: '✕ Exit',
      prevStep: '← Prev',
      nextStep: 'Next →',
      modeGuided: 'Guided',
      modeAuto: 'Auto',
      speakBtn: '🔊',
      stopSpeakBtn: '🔇',
      stepWord: 'Step',
      viewCrossSection: 'Cross-section',
      viewExterior: 'Exterior View',
      expandBtn: 'Details',
      collapseBtn: 'Compact',
      focusBtn: 'Focus',
      exitFocusBtn: 'Exit Focus',
      toolsBtn: 'Controls'
    }
  };

  function getLang() {
    if (global.ArselnelI18n && typeof global.ArselnelI18n.getLang === 'function') {
      return global.ArselnelI18n.getLang() === 'en' ? 'en' : 'ms';
    }
    try {
      return global.localStorage && global.localStorage.getItem('arselnel_lang') === 'en' ? 'en' : 'ms';
    } catch (_) {
      return 'ms';
    }
  }

  function injectStyles() {
    if (document.getElementById('arselnel-inspector-css')) return;
    const s = document.createElement('style');
    s.id = 'arselnel-inspector-css';
    s.textContent = `
      .ars-insp-trigger-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        width: 100%;
        margin-top: 10px;
        padding: 9px 14px;
        border-radius: 12px;
        border: none;
        background: linear-gradient(135deg, #0891b2, #6d28d9);
        color: #fff;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(109, 40, 217, 0.28);
        transition: transform 0.15s ease, opacity 0.15s ease;
      }
      .ars-insp-trigger-btn:hover { transform: translateY(-1px); }
      .ars-insp-trigger-btn.hidden,
      .ars-insp-bar .ars-insp-btn.hidden { display: none !important; }

      /* Dedicated isolated touch/pinch/pan gesture overlay for Kotak AR individual inspection */
      .ars-insp-gesture-layer {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 35;
        touch-action: none;
        background: transparent;
        cursor: grab;
      }
      .ars-insp-gesture-layer:active { cursor: grabbing; }
      .ars-insp-gesture-layer.hidden { display: none !important; }

      .ars-insp-bar {
        --org-c1: #06B6D4;
        --org-c2: #7C3AED;
        --org-glow: rgba(6, 182, 212, 0.25);
        position: fixed;
        left: 50%;
        bottom: calc(12px + env(safe-area-inset-bottom, 0px));
        transform: translateX(-50%);
        z-index: 2580;
        width: min(460px, calc(100vw - 16px));
        max-width: calc(100vw - 14px);
        background:
          linear-gradient(rgba(15, 23, 42, 0.94), rgba(15, 23, 42, 0.94)) padding-box,
          linear-gradient(135deg, var(--org-c1), var(--org-c2)) border-box;
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1.5px solid transparent;
        border-radius: 16px;
        color: #f8fafc;
        box-shadow: 0 10px 28px rgba(2, 6, 23, 0.55), 0 0 18px var(--org-glow);
        padding: 8px 11px;
        box-sizing: border-box;
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
        pointer-events: auto;
      }
      .ars-insp-bar.ars-insp-inline {
        position: relative;
        left: auto;
        bottom: auto;
        transform: none;
        width: 100%;
        max-width: 100%;
        margin: 8px 0 4px 0;
        z-index: 6;
        background:
          linear-gradient(135deg, #ecfeff 0%, #f5f3ff 100%) padding-box,
          linear-gradient(135deg, var(--org-c1), var(--org-c2)) border-box;
        border: 1.5px solid transparent;
        color: #0f172a;
        box-shadow: 0 4px 14px var(--org-glow);
      }
      .ars-insp-bar.hidden { display: none !important; }
      .ars-insp-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 6px;
      }
      .ars-insp-title-row {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .ars-insp-badge {
        font-size: 9.5px;
        font-weight: 800;
        letter-spacing: 0.05em;
        padding: 2px 7px;
        border-radius: 999px;
        background: linear-gradient(135deg, var(--org-c1), var(--org-c2));
        color: #fff;
        white-space: nowrap;
      }
      .ars-insp-tier {
        font-size: 9.5px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.18);
        color: #34d399;
        white-space: nowrap;
      }
      .ars-insp-inline .ars-insp-tier { background: #d1fae5; color: #065f46; }
      .ars-insp-tier.extra { background: rgba(245, 158, 11, 0.20); color: #fbbf24; }
      .ars-insp-inline .ars-insp-tier.extra { background: #fef3c7; color: #92400e; }
      .ars-insp-name {
        font-size: 13px;
        font-weight: 800;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ars-insp-detail {
        font-size: 11px;
        line-height: 1.35;
        color: #cbd5e1;
        margin-bottom: 7px;
      }
      .ars-insp-inline .ars-insp-detail { color: #334155; }
      .ars-insp-controls {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .ars-insp-btn {
        flex: 1 1 auto;
        min-height: 32px;
        padding: 5px 8px;
        border-radius: 9px;
        border: 1px solid rgba(255,255,255,0.18);
        background: rgba(255,255,255,0.10);
        color: #f8fafc;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .ars-insp-inline .ars-insp-btn {
        background: #fff;
        border: 1px solid rgba(14, 116, 144, 0.25);
        color: #0f172a;
      }
      .ars-insp-btn.living {
        background: linear-gradient(135deg, var(--org-c1), var(--org-c2));
        border-color: transparent;
        color: #fff;
      }
      .ars-insp-living-box {
        margin-bottom: 6px;
        padding: 7px 9px;
        border-radius: 11px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid var(--org-c1);
        font-size: 11px;
        line-height: 1.36;
      }
      .ars-insp-inline .ars-insp-living-box {
        background: #ecfdf5;
        border-color: var(--org-c1);
        color: #064e3b;
      }
      .ars-insp-living-box.hidden { display: none !important; }
      .ars-insp-living-tag {
        display: inline-block;
        font-size: 9.5px;
        font-weight: 800;
        padding: 1.5px 7px;
        border-radius: 999px;
        background: linear-gradient(135deg, var(--org-c1), var(--org-c2));
        color: #fff;
        margin-bottom: 3px;
      }
      .ars-insp-living-extra {
        margin-top: 4px;
        font-size: 10px;
        opacity: 0.88;
        font-style: italic;
      }
      .ars-insp-living-head { display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:3px; }
      .ars-insp-living-proc { font-size:10.5px; font-weight:800; opacity:0.9; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .ars-insp-living-prog { height:3.5px; border-radius:999px; background:rgba(255,255,255,0.14); overflow:hidden; margin-bottom:4px; }
      .ars-insp-living-prog-fill { height:100%; background:linear-gradient(90deg, var(--org-c1), var(--org-c2)); transition:width 0.25s ease; }
      .ars-insp-living-title { font-size:12px; font-weight:800; margin-bottom:2px; }
      .ars-insp-living-eq { margin-top:5px; padding:4px 7px; border-radius:8px; background:rgba(255,255,255,0.08); border:1px solid var(--org-c1); font-size:10.5px; font-weight:800; text-align:center; }
      .ars-insp-living-inset { margin-top:5px; padding:5px; border-radius:8px; background:rgba(255,255,255,0.94); color:#0f172a; }
      .ars-insp-living-inset.hidden { display:none !important; }
      .ars-insp-living-ctrls {
        display: flex;
        gap: 4px;
        margin-top: 5px;
      }
      .ars-insp-btn.back {
        background: linear-gradient(135deg, #7c3aed, #2563eb);
        border-color: transparent;
        color: #fff;
      }
      .ars-insp-sheet-actions { display:flex; align-items:center; gap:4px; flex-shrink:0; }
      .ars-insp-mini-btn {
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
      .ars-insp-mini-btn.active {
        background: linear-gradient(135deg, var(--org-c1), var(--org-c2));
        border-color: transparent;
        color: #fff;
      }
      .ars-insp-mini-btn.hidden { display: none !important; }

      /* ── Phase 4.2.7 AR-First 3-State Expandable Bottom Sheet (Kotak ARSelNel ONLY) ── */
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"] .ars-insp-detail { display: none !important; }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"] .ars-insp-badge { display: none !important; }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"] .ars-insp-tier { display: none !important; }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"]:not([data-tools="1"]) .ars-insp-controls { display: none !important; }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"] .ars-insp-living-box { margin-bottom: 0; padding: 6px 8px; }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-tools="1"] .ars-insp-controls { margin-top: 6px; }

      /* Compact Mode (Default in Kotak AR Living Cell — maximizes AR model & animation visibility!) */
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="compact"] .ars-insp-head { margin-bottom: 4px; }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="compact"] .ars-insp-living-head { display: none !important; }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="compact"] [data-insp="livingStep"] {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="compact"] .ars-insp-living-eq,
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="compact"] .ars-insp-living-inset,
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="compact"] .ars-insp-living-extra,
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="compact"] [data-insp="livingMode"],
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="compact"] [data-insp="livingReplay"] {
        display: none !important;
      }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="compact"] .ars-insp-btn {
        min-height: 29px;
        padding: 4px 6px;
        font-size: 11px;
      }

      /* Expanded Mode (Scrollable full educational details) */
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="expanded"] {
        max-height: 54vh;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }

      /* Animation Focus Mode (Ultra-compact floating strip — >75% AR screen clear!) */
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] {
        padding: 6px 9px;
      }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] .ars-insp-living-head,
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] .ars-insp-living-title,
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] [data-insp="livingStep"],
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] .ars-insp-living-eq,
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] .ars-insp-living-inset,
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] .ars-insp-living-extra,
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] [data-insp="livingMode"],
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] [data-insp="livingReplay"] {
        display: none !important;
      }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] .ars-insp-living-box {
        padding: 0;
        background: transparent;
        border: none;
      }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] .ars-insp-living-ctrls {
        margin-top: 3px;
      }
      .ars-insp-bar:not(.ars-insp-inline)[data-living="1"][data-sheet-mode="focus"] .ars-insp-btn {
        min-height: 27px;
        padding: 3px 6px;
        font-size: 10.5px;
      }

      /* Hide original tap-hint pill & compact POV Lock dock while inspecting in Kotak AR */
      body.ars-inspect-active #cq-hint-pill { display: none !important; }
      body.ars-inspect-active #cq-bottom-pov-dock {
        padding: 4px 9px !important;
        gap: 3px !important;
        border-radius: 13px !important;
      }
      body.ars-inspect-active #cq-bottom-pov-dock .cq-dock-overline { display: none !important; }
      body.ars-inspect-active #cq-bottom-pov-dock .cq-dock-cell-row {
        margin-bottom: 0 !important;
        padding-bottom: 0 !important;
      }
      body.ars-inspect-active #cq-bottom-pov-dock .cq-dock-cell-name { font-size: 11px !important; }
      body.ars-inspect-active #cq-bottom-pov-dock .cq-dock-lock-badge {
        font-size: 9.5px !important;
        padding: 1.5px 6px !important;
      }
      body.ars-inspect-active #cq-bottom-pov-dock .cq-dock-actions { gap: 5px !important; }
      body.ars-inspect-active #cq-bottom-pov-dock .cq-dock-btn {
        min-height: 28px !important;
        padding: 3px 7px !important;
        font-size: 10.5px !important;
      }
    `;
    document.head.appendChild(s);
  }

  class ArOrganelleInspector {
    constructor(options) {
      this.context = (options && options.context) || 'cellquest';
      this.callbacks = (options && options.callbacks) || {};
      this.inlineMountBefore = (options && options.inlineMountBefore) || null;
      this.active = false;
      this.organelleId = null;
      this.organelleName = '';
      this.cellType = 'animal';
      this.dimmedSnapshots = [];

      // Dedicated Kotak AR Individual Organelle Pivot Stage (zero mutation to fitGroup!)
      this.arStage = null;
      this.arPivot = null;
      this.arHiddenFitGroup = null;
      this.arHiddenFitGroupPrevVis = true;
      this.arBaseScale = 1;
      this.arZoomFactor = 1;
      this.arRotY = 0;
      this.arRotX = 0;
      this.arPanX = 0;
      this.arPanY = 0;
      this.arClonedMeshCount = 0;

      this.barEl = null;
      this.gestureEl = null;
      this._langHandler = null;
      this._layoutHandler = null;
      injectStyles();
      this._buildBar();
      if (this.context === 'kotak') this._buildGestureLayer();
      this._bindListeners();
    }

    _buildBar() {
      const el = document.createElement('section');
      el.id = 'arselnel-inspector-bar';
      el.className = 'ars-insp-bar hidden' + (this.context === 'cellquest' && this.inlineMountBefore ? ' ars-insp-inline' : '');
      el.setAttribute('aria-label', 'Organelle Inspection Controls');
      el.innerHTML = `
        <div class="ars-insp-head">
          <div class="ars-insp-title-row">
            <span class="ars-insp-badge" data-insp="badge">INSPECT</span>
            <span class="ars-insp-name" data-insp="name"></span>
            <span class="ars-insp-living-tag hidden" data-insp="stepPill" style="margin:0;">1/4</span>
          </div>
          <div class="ars-insp-sheet-actions">
            <button type="button" class="ars-insp-mini-btn hidden" data-insp="sheetExpand">Penerangan</button>
            <button type="button" class="ars-insp-mini-btn hidden" data-insp="sheetFocus">Fokus</button>
            <button type="button" class="ars-insp-mini-btn hidden" data-insp="toolsToggle" title="Kawalan">⚙</button>
            <span class="ars-insp-tier" data-insp="tier"></span>
          </div>
        </div>
        <div class="ars-insp-detail" data-insp="detail"></div>
        <div class="ars-insp-living-box hidden" data-insp="livingBox">
          <div class="ars-insp-living-head">
            <span class="ars-insp-living-tag" data-insp="livingTag">Visualisasi Konseptual</span>
            <span class="ars-insp-living-proc" data-insp="livingProc"></span>
          </div>
          <div class="ars-insp-living-prog"><div class="ars-insp-living-prog-fill" data-insp="livingProgFill" style="width:25%;"></div></div>
          <div class="ars-insp-living-title" data-insp="livingTitle"></div>
          <div data-insp="livingStep"></div>
          <div class="ars-insp-living-eq" data-insp="livingEq" style="display:none;"></div>
          <div class="ars-insp-living-inset hidden" data-insp="livingInset"></div>
          <div class="ars-insp-living-extra" data-insp="livingExtra"></div>
          <div class="ars-insp-living-ctrls" style="flex-wrap:wrap;">
            <button type="button" class="ars-insp-btn" data-insp="livingPrev">← Sebelum</button>
            <button type="button" class="ars-insp-btn living" data-insp="livingNext">Seterusnya →</button>
            <button type="button" class="ars-insp-btn" data-insp="livingMode">Berpandu</button>
            <button type="button" class="ars-insp-btn" data-insp="livingPlayPause">❚❚ Jeda</button>
            <button type="button" class="ars-insp-btn" data-insp="livingSpeak" title="Narasi Suara">🔊</button>
            <button type="button" class="ars-insp-btn" data-insp="livingReplay">↺ Ulang</button>
            <button type="button" class="ars-insp-btn" data-insp="livingExit">✕ Keluar</button>
          </div>
        </div>
        <div class="ars-insp-controls">
          <button type="button" class="ars-insp-btn" data-insp="zoomOut">−</button>
          <button type="button" class="ars-insp-btn" data-insp="zoomIn">＋</button>
          <button type="button" class="ars-insp-btn" data-insp="rotLeft">⟲</button>
          <button type="button" class="ars-insp-btn" data-insp="rotRight">⟳</button>
          <button type="button" class="ars-insp-btn" data-insp="resetOrg">↺</button>
          <button type="button" class="ars-insp-btn hidden" data-insp="variantBtn">Keratan Rentas</button>
          <button type="button" class="ars-insp-btn living hidden" data-insp="livingBtn">✨ Lihat Fungsi</button>
          <button type="button" class="ars-insp-btn back" data-insp="backCell">← Back</button>
        </div>
      `;
      if (this.context === 'cellquest' && this.inlineMountBefore && this.inlineMountBefore.parentNode) {
        this.inlineMountBefore.parentNode.insertBefore(el, this.inlineMountBefore);
      } else {
        document.body.appendChild(el);
      }
      this.barEl = el;

      ['pointerdown', 'touchstart', 'mousedown', 'wheel'].forEach((evt) => {
        el.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
      });

      this.els = {
        badge: el.querySelector('[data-insp="badge"]'),
        name: el.querySelector('[data-insp="name"]'),
        tier: el.querySelector('[data-insp="tier"]'),
        detail: el.querySelector('[data-insp="detail"]'),
        zoomOut: el.querySelector('[data-insp="zoomOut"]'),
        zoomIn: el.querySelector('[data-insp="zoomIn"]'),
        rotLeft: el.querySelector('[data-insp="rotLeft"]'),
        rotRight: el.querySelector('[data-insp="rotRight"]'),
        resetOrg: el.querySelector('[data-insp="resetOrg"]'),
        backCell: el.querySelector('[data-insp="backCell"]'),
        livingBtn: el.querySelector('[data-insp="livingBtn"]'),
        livingBox: el.querySelector('[data-insp="livingBox"]'),
        livingTag: el.querySelector('[data-insp="livingTag"]'),
        livingStep: el.querySelector('[data-insp="livingStep"]'),
        livingExtra: el.querySelector('[data-insp="livingExtra"]'),
        livingPlayPause: el.querySelector('[data-insp="livingPlayPause"]'),
        livingReplay: el.querySelector('[data-insp="livingReplay"]'),
        livingExit: el.querySelector('[data-insp="livingExit"]'),
        livingProc: el.querySelector('[data-insp="livingProc"]'),
        livingProgFill: el.querySelector('[data-insp="livingProgFill"]'),
        livingTitle: el.querySelector('[data-insp="livingTitle"]'),
        livingEq: el.querySelector('[data-insp="livingEq"]'),
        livingInset: el.querySelector('[data-insp="livingInset"]'),
        livingPrev: el.querySelector('[data-insp="livingPrev"]'),
        livingNext: el.querySelector('[data-insp="livingNext"]'),
        livingMode: el.querySelector('[data-insp="livingMode"]'),
        livingSpeak: el.querySelector('[data-insp="livingSpeak"]'),
        variantBtn: el.querySelector('[data-insp="variantBtn"]'),
        stepPill: el.querySelector('[data-insp="stepPill"]'),
        sheetExpand: el.querySelector('[data-insp="sheetExpand"]'),
        sheetFocus: el.querySelector('[data-insp="sheetFocus"]'),
        toolsToggle: el.querySelector('[data-insp="toolsToggle"]')
      };

      this.sheetMode = 'compact';
      this.toolsOpen = false;
      if (this.els.sheetExpand) {
        this.els.sheetExpand.addEventListener('click', () => {
          this.setSheetMode(this.sheetMode === 'expanded' ? 'compact' : 'expanded');
        });
      }
      if (this.els.sheetFocus) {
        this.els.sheetFocus.addEventListener('click', () => {
          this.setSheetMode(this.sheetMode === 'focus' ? 'compact' : 'focus');
        });
      }
      if (this.els.toolsToggle) {
        this.els.toolsToggle.addEventListener('click', () => {
          this.toolsOpen = !this.toolsOpen;
          if (this.barEl) this.barEl.setAttribute('data-tools', this.toolsOpen ? '1' : '0');
          this.els.toolsToggle.classList.toggle('active', this.toolsOpen);
          if (this.context === 'kotak') this.updateBarPosition();
        });
      }

      this.els.zoomIn.addEventListener('click', () => this.zoomBy(1.2));
      this.els.zoomOut.addEventListener('click', () => this.zoomBy(1 / 1.2));
      this.els.rotLeft.addEventListener('click', () => this.rotateBy(-0.45, 0));
      this.els.rotRight.addEventListener('click', () => this.rotateBy(0.45, 0));
      this.els.resetOrg.addEventListener('click', () => this.resetOrganelleView());
      this.els.backCell.addEventListener('click', () => this.exitInspection());
      this.livingActive = false;
      this.livingPaused = false;
      this.els.livingBtn.addEventListener('click', () => this.startLivingFunction());
      this.els.livingPlayPause.addEventListener('click', () => this.toggleLivingPlayPause());
      this.els.livingReplay.addEventListener('click', () => { if (this.callbacks.onLivingReplay) this.callbacks.onLivingReplay(); });
      this.els.livingExit.addEventListener('click', () => this.stopLivingFunction());
      this.livingMode = 'guided';
      this.currentVariant = 'cutaway';
      this.hasVariantToggle = false;
      this.hiddenMeshSnapshots = [];
      if (this.els.variantBtn) {
        this.els.variantBtn.addEventListener('click', () => {
          this.currentVariant = this.currentVariant === 'cutaway' ? 'exterior' : 'cutaway';
          if (this.callbacks.onToggleVariant) this.callbacks.onToggleVariant(this.currentVariant);
          this.refreshCopy();
        });
      }
      this.els.livingPrev.addEventListener('click', () => { if (this.callbacks.onLivingPrev) this.callbacks.onLivingPrev(); });
      this.els.livingNext.addEventListener('click', () => { if (this.callbacks.onLivingNext) this.callbacks.onLivingNext(); });
      this.els.livingMode.addEventListener('click', () => {
        this.livingMode = this.livingMode === 'guided' ? 'auto' : 'guided';
        if (this.callbacks.onLivingSetMode) this.callbacks.onLivingSetMode(this.livingMode);
        this.refreshCopy();
      });
      this.els.livingSpeak.addEventListener('click', () => { if (this.callbacks.onLivingSpeak) this.callbacks.onLivingSpeak(); });
    }

    /**
     * Dedicated isolated gesture layer for Kotak ARSelNel:
     * - 1-finger drag / mouse drag -> 360° rotation around organelle's exact (0,0,0) pivot
     * - 2-finger pinch / mouse wheel -> individual organelle zoom
     * - 2-finger drag -> smooth left/right/up/down pan
     * Completely isolated from POV Lock, model drag, and panel resize!
     */
    _buildGestureLayer() {
      const layer = document.createElement('div');
      layer.id = 'arselnel-inspect-gesture-layer';
      layer.className = 'ars-insp-gesture-layer hidden';
      document.body.appendChild(layer);
      this.gestureEl = layer;

      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let pinchDist = 0;
      let lastMidX = 0;
      let lastMidY = 0;

      layer.addEventListener('mousedown', (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        e.stopPropagation();
      });
      global.addEventListener('mousemove', (e) => {
        if (!dragging || !this.active) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (e.buttons === 2 || e.shiftKey) {
          this.panBy(dx * 0.0025, -dy * 0.0025);
        } else {
          this.rotateBy(dx * 0.012, dy * 0.01);
        }
      });
      global.addEventListener('mouseup', () => { dragging = false; });

      layer.addEventListener('wheel', (e) => {
        if (!this.active) return;
        e.preventDefault();
        e.stopPropagation();
        this.zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12);
      }, { passive: false });

      layer.addEventListener('touchstart', (e) => {
        if (!this.active) return;
        e.stopPropagation();
        if (e.touches.length === 1) {
          dragging = true;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;
          pinchDist = 0;
        } else if (e.touches.length === 2) {
          dragging = false;
          const t0 = e.touches[0], t1 = e.touches[1];
          pinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          lastMidX = (t0.clientX + t1.clientX) * 0.5;
          lastMidY = (t0.clientY + t1.clientY) * 0.5;
        }
      }, { passive: true });

      layer.addEventListener('touchmove', (e) => {
        if (!this.active) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.touches.length === 1 && dragging) {
          const dx = e.touches[0].clientX - lastX;
          const dy = e.touches[0].clientY - lastY;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;
          this.rotateBy(dx * 0.014, dy * 0.012);
        } else if (e.touches.length === 2) {
          const t0 = e.touches[0], t1 = e.touches[1];
          const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          const midX = (t0.clientX + t1.clientX) * 0.5;
          const midY = (t0.clientY + t1.clientY) * 0.5;
          if (pinchDist > 8 && dist > 8) {
            this.zoomBy(dist / pinchDist);
          }
          this.panBy((midX - lastMidX) * 0.0022, -(midY - lastMidY) * 0.0022);
          pinchDist = dist;
          lastMidX = midX;
          lastMidY = midY;
        }
      }, { passive: false });

      // Strictly block pointer/click propagation to underlying window raycast handlers during inspection
      ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click'].forEach((evtName) => {
        layer.addEventListener(evtName, (e) => {
          if (!this.active) return;
          e.stopPropagation();
          if (evtName === 'pointerup' || evtName === 'click') {
            this.lastGestureEndTime = performance.now();
          }
        }, { passive: true });
      });

      layer.addEventListener('touchend', (e) => {
        e.stopPropagation();
        this.lastGestureEndTime = performance.now();
        if (e.touches.length === 0) {
          dragging = false;
          pinchDist = 0;
        } else if (e.touches.length === 1) {
          dragging = true;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;
          pinchDist = 0;
        }
      }, { passive: true });
    }

    _bindListeners() {
      this._langHandler = () => this.refreshCopy();
      global.addEventListener('arselnel:language-changed', this._langHandler);
      global.addEventListener('arselnel:langchange', this._langHandler);
      if (this.context === 'kotak') {
        this._layoutHandler = () => this.updateBarPosition();
        global.addEventListener('resize', this._layoutHandler, { passive: true });
        global.addEventListener('orientationchange', this._layoutHandler, { passive: true });
      }
    }

    /**
     * Phase 4.2.2 Clean Visibility Isolation for CellQuest 3D:
     * Hides non-inspected meshes via `mesh.visible = false` and restores exact `origVisible` on exit.
     * NEVER mutates `material.opacity`, `material.transparent`, or `material.depthWrite`!
     */
    isolateTargetMeshes(allMeshes, keepMeshes, keepOrganelleId) {
      this.restoreIsolatedMeshes();
      if (!Array.isArray(allMeshes)) return;
      const keepSet = Array.isArray(keepMeshes) && keepMeshes.length ? new Set(keepMeshes) : null;
      for (let i = 0; i < allMeshes.length; i++) {
        const m = allMeshes[i];
        if (!m || !m.isMesh) continue;
        const isTarget = keepSet ? keepSet.has(m) : (m.userData && m.userData.id === keepOrganelleId);
        if (isTarget) continue;
        this.hiddenMeshSnapshots.push({ mesh: m, origVisible: m.visible });
        m.visible = false;
      }
    }

    restoreIsolatedMeshes() {
      for (let i = 0; i < this.hiddenMeshSnapshots.length; i++) {
        const entry = this.hiddenMeshSnapshots[i];
        if (entry.mesh) entry.mesh.visible = entry.origVisible;
      }
      this.hiddenMeshSnapshots = [];
    }

    dimSiblings(allMeshes, keepOrganelleId, targetCellType, keepMeshes) {
      this.isolateTargetMeshes(allMeshes, keepMeshes, keepOrganelleId);
    }

    restoreDimmedSiblings() {
      this.restoreIsolatedMeshes();
    }

    /**
     * Builds the Dedicated Lightweight Organelle Pivot Stage for Kotak ARSelNel:
     * - Shares original BufferGeometry & Material references (0 GPU geometry/texture allocation!)
     * - Centers organelle meshes at exact (0, 0, 0) inside `arPivot`
     * - Auto-fits scale so even tiny centrioles/lysosomes fill the AR view clearly
     * - Hides `fitGroup` temporarily without mutating a single transform on `fitGroup`!
     */
    _buildKotakPivotStage(opts) {
      const THREE = global.THREE;
      const mountParent = opts.mountParent || (opts.fitGroup && opts.fitGroup.parent);
      const targetMeshes = opts.organelleMeshes || [];
      if (!THREE || !mountParent || !targetMeshes.length) return false;

      mountParent.updateMatrixWorld(true);
      const parentInv = new THREE.Matrix4();
      if (typeof parentInv.invert === 'function') {
        parentInv.copy(mountParent.matrixWorld).invert();
      } else {
        parentInv.getInverse(mountParent.matrixWorld);
      }

      // Compute organelle combined Box3 in mountParent's local coordinate space
      const localBox = new THREE.Box3();
      const tmpBox = new THREE.Box3();
      targetMeshes.forEach((m) => {
        m.updateMatrixWorld(true);
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        if (m.geometry.boundingBox) {
          const relMat = new THREE.Matrix4().multiplyMatrices(parentInv, m.matrixWorld);
          tmpBox.copy(m.geometry.boundingBox).applyMatrix4(relMat);
          localBox.union(tmpBox);
        }
      });

      if (localBox.isEmpty()) return false;
      const centroid = localBox.getCenter(new THREE.Vector3());
      const size = localBox.getSize(new THREE.Vector3());
      const maxDim = Math.max(0.02, size.x, size.y, size.z);

      // Desired visual diameter in AR space (Phase 5.2.8.3: elevated & larger for clear Living Cell parity)
      const isNarrowMobile = typeof window !== 'undefined' && window.innerWidth <= 640;
      const targetVisualSize = opts.targetVisualSize || (isNarrowMobile ? 0.82 : 0.76);
      this.arBaseScale = Math.max(0.85, Math.min(12.0, targetVisualSize / maxDim));
      this.arZoomFactor = 1.0;
      this.arRotY = 0;
      this.arRotX = 0.20; // Slight isometric tilt so internal cutaways are immediately visible
      this.arPanX = 0;
      this.arPanY = isNarrowMobile ? 0.22 : 0.16; // Elevated cleanly above Living Cell compact bottom sheet

      const stage = new THREE.Group();
      stage.name = 'ARSelNel_OrganelleInspectionStage';
      const pivot = new THREE.Group();
      pivot.name = 'ARSelNel_OrganelleInspectionPivot';
      stage.add(pivot);

      // Gentle local key/rim light on inspection stage (no shadow map, 0.62 intensity prevents overexposure)
      if (THREE.PointLight) {
        const inspectLight = new THREE.PointLight(0xffffff, 0.62, 5);
        inspectLight.position.set(0.6, 0.9, 1.4);
        inspectLight.name = 'ARSelNel_InspectionFillLight';
        stage.add(inspectLight);
        this.arInspectLight = inspectLight;
      }

      const centerOffsetMat = new THREE.Matrix4().makeTranslation(-centroid.x, -centroid.y, -centroid.z);
      let clonedCount = 0;
      targetMeshes.forEach((origMesh) => {
        // Lightweight clone SHARING original BufferGeometry & Material (0 GPU buffer duplication!)
        const clone = new THREE.Mesh(origMesh.geometry, origMesh.material);
        clone.frustumCulled = false;
        clone.userData = {
          id: opts.organelleId,
          cellType: opts.cellType || 'animal',
          pickable: true,
          isInspectionClone: true
        };
        const relMat = new THREE.Matrix4().multiplyMatrices(parentInv, origMesh.matrixWorld);
        relMat.premultiply(centerOffsetMat);
        clone.matrixAutoUpdate = false;
        clone.matrix.copy(relMat);
        clone.matrixWorldNeedsUpdate = true;
        pivot.add(clone);
        clonedCount++;
      });

      this.arStage = stage;
      this.arPivot = pivot;
      this.arClonedMeshCount = clonedCount;

      // Hide original cell's fitGroup temporarily WITHOUT mutating its transform!
      if (opts.fitGroup) {
        this.arHiddenFitGroup = opts.fitGroup;
        this.arHiddenFitGroupPrevVis = opts.fitGroup.visible;
        opts.fitGroup.visible = false;
      }

      mountParent.add(stage);
      this._applyKotakStageTransform();
      return true;
    }

    _applyKotakStageTransform() {
      if (!this.arStage || !this.arPivot) return;
      const finalScale = Math.max(0.45, Math.min(20.0, this.arBaseScale * this.arZoomFactor));
      this.arStage.scale.setScalar(finalScale);
      this.arStage.position.set(this.arPanX, this.arPanY, 0);
      this.arPivot.rotation.set(this.arRotX, this.arRotY, 0);
    }

    enterInspection(opts) {
      if (!opts || !opts.organelleId) return false;
      if (this.active) this.exitInspection();

      this.active = true;
      this.organelleId = opts.organelleId;
      this.organelleName = opts.organelleName || opts.organelleId;
      this.cellType = opts.cellType || 'animal';
      this.currentVariant = opts.variant || 'cutaway';
      this.hasVariantToggle = !!opts.hasVariantToggle;

      if (this.context === 'kotak') {
        const built = this._buildKotakPivotStage(opts);
        if (!built) {
          this.active = false;
          this.organelleId = null;
          return false;
        }
        if (this.gestureEl) this.gestureEl.classList.remove('hidden');
        if (typeof document !== 'undefined' && document.body) {
          document.body.classList.add('ars-inspect-active');
        }
      } else if (Array.isArray(opts.allMeshes)) {
        this.isolateTargetMeshes(opts.allMeshes, opts.organelleMeshes, this.organelleId);
      }

      if (this.callbacks.onEnter) {
        this.callbacks.onEnter({
          organelleId: this.organelleId,
          cellType: this.cellType
        });
      }

      this.refreshCopy();
      if (this.barEl) this.barEl.classList.remove('hidden');
      if (this.context === 'kotak') this.updateBarPosition();
      return true;
    }

    zoomBy(factor) {
      if (!this.active) return;
      if (this.context === 'kotak' && this.arStage) {
        this.arZoomFactor = Math.max(0.5, Math.min(2.8, this.arZoomFactor * factor));
        this._applyKotakStageTransform();
      } else if (this.callbacks.onZoom) {
        this.callbacks.onZoom(factor);
      }
    }

    rotateBy(radY, radX = 0) {
      if (!this.active) return;
      if (this.context === 'kotak' && this.arPivot) {
        this.arRotY += radY;
        this.arRotX = Math.max(-1.35, Math.min(1.35, this.arRotX + radX));
        this._applyKotakStageTransform();
      } else if (this.callbacks.onRotate) {
        this.callbacks.onRotate(radY);
      }
    }

    panBy(dx, dy) {
      if (!this.active) return;
      if (this.context === 'kotak' && this.arStage) {
        this.arPanX = Math.max(-0.55, Math.min(0.55, this.arPanX + dx));
        this.arPanY = Math.max(-0.45, Math.min(0.55, this.arPanY + dy));
        this._applyKotakStageTransform();
      }
    }

    resetOrganelleView() {
      if (!this.active) return;
      if (this.context === 'kotak' && this.arStage) {
        const isNarrowMobile = typeof window !== 'undefined' && window.innerWidth <= 640;
        this.arZoomFactor = 1.0;
        this.arRotY = 0;
        this.arRotX = 0.20;
        this.arPanX = 0;
        this.arPanY = isNarrowMobile ? 0.22 : 0.16;
        this._applyKotakStageTransform();
      } else if (this.callbacks.onResetOrganelle) {
        this.callbacks.onResetOrganelle(this.organelleId);
      }
    }

    setSheetMode(mode) {
      const next = (mode === 'expanded' || mode === 'focus') ? mode : 'compact';
      this.sheetMode = next;
      if (next === 'focus') this.toolsOpen = false;
      if (this.barEl) {
        this.barEl.setAttribute('data-sheet-mode', this.sheetMode);
        this.barEl.setAttribute('data-tools', this.toolsOpen ? '1' : '0');
      }
      this.refreshCopy();
      if (this.context === 'kotak') this.updateBarPosition();
    }

    applyOrganelleTheme(organelleId) {
      if (!this.barEl) return;
      const pal = ORGANELLE_THEME_PALETTES[organelleId] || ['#06B6D4', '#7C3AED', 'rgba(6, 182, 212, 0.28)'];
      this.barEl.style.setProperty('--org-c1', pal[0]);
      this.barEl.style.setProperty('--org-c2', pal[1]);
      this.barEl.style.setProperty('--org-glow', pal[2]);
      this.barEl.setAttribute('data-organelle-theme', organelleId || 'default');
    }

    startLivingFunction() {
      if (!this.active || !this.organelleId) return false;
      if (!this.callbacks.onStartLiving) return false;
      const ok = this.callbacks.onStartLiving({ organelleId: this.organelleId, cellType: this.cellType });
      if (ok) {
        this.livingActive = true;
        this.livingPaused = false;
        this.sheetMode = 'compact';
        this.toolsOpen = false;
        this.refreshCopy();
        if (this.context === "kotak") this.updateBarPosition();
      }
      return !!ok;
    }

    toggleLivingPlayPause() {
      if (!this.livingActive) return;
      this.livingPaused = !this.livingPaused;
      if (this.livingPaused && this.callbacks.onLivingPause) this.callbacks.onLivingPause();
      if (!this.livingPaused && this.callbacks.onLivingResume) this.callbacks.onLivingResume();
      this.refreshCopy();
    }

    stopLivingFunction() {
      if (!this.livingActive) return;
      this.livingActive = false;
      this.livingPaused = false;
      if (this.callbacks.onStopLiving) this.callbacks.onStopLiving();
      this.refreshCopy();
      if (this.context === "kotak") this.updateBarPosition();
    }

    _renderConceptualInset(type, lang) {
      if (type === "membrane_transport") {
        const pLabel = lang === "en" ? "Transport Protein (Conceptual)" : "Protein Pengangkut (Konseptual)";
        const oLabel = lang === "en" ? "O₂ Diffusion" : "Resapan O₂";
        return `<svg viewBox="0 0 260 56" style="width:100%;height:46px;display:block;" aria-label="${pLabel}">` +
          `<rect x="0" y="20" width="260" height="16" rx="4" fill="#cffafe" stroke="#06b6d4"/>` +
          `<rect x="112" y="14" width="36" height="28" rx="8" fill="#10b981"/>` +
          `<text x="130" y="31" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">Glukosa</text>` +
          `<text x="48" y="14" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0284c7">${oLabel} ↓</text>` +
          `<text x="206" y="14" text-anchor="middle" font-size="8" font-weight="700" fill="#dc2626">✕ ${lang === "en" ? "Blocked" : "Disekat"}</text>` +
          `<text x="130" y="52" text-anchor="middle" font-size="8" font-weight="700" fill="#065f46">${pLabel}</text></svg>`;
      }
      if (type === "vacuole_turgor") {
        const t1 = lang === "en" ? "Turgid (Full Water)" : "Sel Segah (Cukup Air)";
        const t2 = lang === "en" ? "Flaccid (Water Loss)" : "Sel Flasid (Kurang Air)";
        return `<svg viewBox="0 0 260 54" style="width:100%;height:44px;display:block;">` +
          `<rect x="14" y="6" width="104" height="32" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>` +
          `<rect x="28" y="12" width="76" height="20" rx="6" fill="#38bdf8"/>` +
          `<text x="66" y="50" text-anchor="middle" font-size="8.5" font-weight="700" fill="#15803d">${t1}</text>` +
          `<rect x="144" y="8" width="102" height="28" rx="12" fill="#fef9c3" stroke="#ca8a04" stroke-width="2" stroke-dasharray="4 2"/>` +
          `<ellipse cx="195" cy="22" rx="22" ry="7" fill="#7dd3fc"/>` +
          `<text x="195" y="50" text-anchor="middle" font-size="8.5" font-weight="700" fill="#a16207">${t2}</text></svg>`;
      }
      if (type === "er_rough_smooth") {
        const t1 = lang === "en" ? "Rough ER + Ribosomes (Protein)" : "RE Kasar + Ribosom (Protein)";
        const t2 = lang === "en" ? "Smooth ER (Lipids)" : "RE Licin (Lipid)";
        return `<svg viewBox="0 0 260 56" style="width:100%;height:46px;display:block;" aria-label="${t1}">` +
          `<g fill="none" stroke="#3b82f6" stroke-width="3" stroke-linecap="round">` +
          `<path d="M18,14 C38,6 58,22 78,14 C94,8 106,18 118,14"/>` +
          `<path d="M18,28 C38,20 58,36 78,28 C94,22 106,32 118,28"/></g>` +
          `<g fill="#5b21b6"><circle cx="28" cy="9" r="2.2"/><circle cx="52" cy="14" r="2.2"/><circle cx="78" cy="11" r="2.2"/><circle cx="102" cy="12" r="2.2"/><circle cx="38" cy="24" r="2.2"/><circle cx="68" cy="29" r="2.2"/><circle cx="96" cy="25" r="2.2"/></g>` +
          `<text x="68" y="50" text-anchor="middle" font-size="8" font-weight="700" fill="#1d4ed8">${t1}</text>` +
          `<g fill="none" stroke="#10b981" stroke-width="3" stroke-linecap="round">` +
          `<path d="M150,15 C170,8 190,22 210,15 C225,10 236,18 246,15"/>` +
          `<path d="M150,29 C170,22 190,36 210,29 C225,24 236,32 246,29"/></g>` +
          `<text x="198" y="50" text-anchor="middle" font-size="8" font-weight="700" fill="#047857">${t2}</text></svg>`;
      }
      if (type === "centrioles_spindle") {
        const cap = lang === "en" ? "Centrosome → Spindle Fibres → Chromosome Separation (Conceptual)" : "Sentrosom → Gentian Gelendong → Pengasingan Kromosom (Konseptual)";
        return `<svg viewBox="0 0 260 56" style="width:100%;height:46px;display:block;" aria-label="${cap}">` +
          `<ellipse cx="130" cy="22" rx="108" ry="18" fill="#fefce8" stroke="#ca8a04" stroke-width="1.5" stroke-dasharray="3 2"/>` +
          `<g stroke="#0284c7" stroke-width="1.2" opacity="0.85">` +
          `<line x1="38" y1="22" x2="112" y2="14"/><line x1="38" y1="22" x2="112" y2="22"/><line x1="38" y1="22" x2="112" y2="30"/>` +
          `<line x1="222" y1="22" x2="148" y2="14"/><line x1="222" y1="22" x2="148" y2="22"/><line x1="222" y1="22" x2="148" y2="30"/></g>` +
          `<rect x="31" y="17" width="8" height="10" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="1"/>` +
          `<rect x="221" y="17" width="8" height="10" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="1"/>` +
          `<path d="M112,12 L117,17 L112,22 M112,24 L117,28 L112,32" fill="none" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round"/>` +
          `<path d="M148,12 L143,17 L148,22 M148,24 L143,28 L148,32" fill="none" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round"/>` +
          `<text x="130" y="52" text-anchor="middle" font-size="7.5" font-weight="700" fill="#854d0e">${cap}</text></svg>`;
      }
      return "";
    }

    updateLivingCaption(stepInfo) {
      if (!stepInfo || !this.els) return;
      const lang = getLang();
      const c = COPY[lang];
      const total = stepInfo.totalSteps || 4;
      const idx = stepInfo.stepIndex || 0;
      this.els.livingTag.textContent = `${stepInfo.conceptualLabel || ""} • ${c.stepWord} ${idx + 1}/${total}`;
      if (this.els.stepPill) this.els.stepPill.textContent = `${idx + 1}/${total}`;
      if (this.els.livingProc) this.els.livingProc.textContent = stepInfo.processName || "";
      if (this.els.livingProgFill) this.els.livingProgFill.style.width = `${Math.round(((idx + 1) / total) * 100)}%`;
      if (this.els.livingTitle) this.els.livingTitle.textContent = stepInfo.stepTitle || "";
      this.els.livingStep.textContent = stepInfo.coreText || stepInfo.stepText || "";
      if (this.els.livingEq) {
        if (stepInfo.equationText) {
          this.els.livingEq.textContent = stepInfo.equationText;
          this.els.livingEq.style.display = "";
        } else {
          this.els.livingEq.style.display = "none";
        }
      }
      if (this.els.livingInset) {
        const svg = stepInfo.insetType ? this._renderConceptualInset(stepInfo.insetType, lang) : "";
        this.els.livingInset.innerHTML = svg;
        this.els.livingInset.classList.toggle("hidden", !svg);
      }
      if (stepInfo.extraText) {
        this.els.livingExtra.textContent = stepInfo.extraText;
        this.els.livingExtra.style.display = "";
      } else {
        this.els.livingExtra.style.display = "none";
      }
      if (this.els.livingPrev) this.els.livingPrev.disabled = idx <= 0;
      if (this.els.livingNext) this.els.livingNext.disabled = idx >= total - 1;
    }

    exitInspection() {
      if (!this.active) return false;
      this.stopLivingFunction();
      this.restoreDimmedSiblings();

      if (this.arInspectLight) {
        if (this.arInspectLight.parent) this.arInspectLight.parent.remove(this.arInspectLight);
        if (typeof this.arInspectLight.dispose === 'function') this.arInspectLight.dispose();
        this.arInspectLight = null;
      }
      if (this.arStage) {
        if (this.arStage.parent) this.arStage.parent.remove(this.arStage);
        this.arStage = null;
        this.arPivot = null;
        this.arClonedMeshCount = 0;
      }
      if (this.arHiddenFitGroup) {
        this.arHiddenFitGroup.visible = this.arHiddenFitGroupPrevVis;
        this.arHiddenFitGroup = null;
      }
      if (this.gestureEl) {
        this.gestureEl.classList.add('hidden');
        this.gestureEl.style.top = '';
        this.gestureEl.style.bottom = '';
      }
      this.lastGestureEndTime = 0;
      if (this.context === 'kotak' && typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('ars-inspect-active');
      }

      const prevId = this.organelleId;
      this.active = false;
      this.organelleId = null;
      if (this.barEl) this.barEl.classList.add('hidden');

      if (this.callbacks.onExit) {
        this.callbacks.onExit({ organelleId: prevId, cellType: this.cellType });
      }
      return true;
    }

    updateBarPosition() {
      if (!this.barEl || this.context !== 'kotak' || !this.active) return;
      const winH = (global.visualViewport && global.visualViewport.height) || global.innerHeight || 800;
      const bottomIds = ['cq-bottom-pov-dock', 'cq-bottom-controls'];
      let highestTop = winH;
      let found = false;
      for (let i = 0; i < bottomIds.length; i++) {
        const el = document.getElementById(bottomIds[i]);
        if (!el || el.classList.contains('hidden')) continue;
        const st = global.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.height > 4 && r.top > winH * 0.45 && r.top < highestTop) {
          highestTop = r.top;
          found = true;
        }
      }
      const bottomPx = found ? Math.round((winH - highestTop) + 8) : 12;
      const barH = this.barEl.getBoundingClientRect().height || 90;
      const finalBottom = Math.min(Math.max(10, bottomPx), Math.max(14, winH - barH - 96));
      this.barEl.style.bottom = finalBottom + 'px';

      // Strictly bound gesture layer to clear AR viewport between top HUD and bottom inspector bar
      // so it NEVER covers Add New Scan, Camera Toggle, Back, or POV Lock buttons!
      if (this.gestureEl) {
        let topClear = 0;
        ['ar-multi-panel-bar'].forEach((tid) => {
          const tel = document.getElementById(tid);
          if (tel && !tel.classList.contains('hidden')) {
            const tr = tel.getBoundingClientRect();
            if (tr.height > 4 && tr.bottom > topClear) topClear = Math.ceil(tr.bottom) + 4;
          }
        });
        const topHud = document.querySelector('.ar-top-hud');
        if (topHud) {
          const thr = topHud.getBoundingClientRect();
          if (thr.height > 4 && thr.bottom > topClear) topClear = Math.ceil(thr.bottom) + 4;
        }
        this.gestureEl.style.top = Math.min(topClear, Math.round(winH * 0.35)) + 'px';
        this.gestureEl.style.bottom = Math.min(finalBottom + Math.ceil(barH) + 4, Math.round(winH * 0.65)) + 'px';
      }
    }

    refreshCopy() {
      if (!this.els) return;
      const lang = getLang();
      const c = COPY[lang];
      this.applyOrganelleTheme(this.organelleId);
      const isKotakLiving = this.context === 'kotak' && this.livingActive;
      if (this.barEl) {
        this.barEl.setAttribute('data-living', this.livingActive ? '1' : '0');
        this.barEl.setAttribute('data-sheet-mode', this.sheetMode || 'compact');
        this.barEl.setAttribute('data-tools', this.toolsOpen ? '1' : '0');
      }
      if (this.els.stepPill) this.els.stepPill.classList.toggle('hidden', !isKotakLiving);
      if (this.els.sheetExpand) {
        this.els.sheetExpand.classList.toggle('hidden', !isKotakLiving);
        this.els.sheetExpand.textContent = this.sheetMode === 'expanded' ? c.collapseBtn : c.expandBtn;
        this.els.sheetExpand.classList.toggle('active', this.sheetMode === 'expanded');
      }
      if (this.els.sheetFocus) {
        this.els.sheetFocus.classList.toggle('hidden', !isKotakLiving);
        this.els.sheetFocus.textContent = this.sheetMode === 'focus' ? c.exitFocusBtn : c.focusBtn;
        this.els.sheetFocus.classList.toggle('active', this.sheetMode === 'focus');
      }
      if (this.els.toolsToggle) {
        this.els.toolsToggle.classList.toggle('hidden', !isKotakLiving);
        this.els.toolsToggle.title = c.toolsBtn;
        this.els.toolsToggle.classList.toggle('active', !!this.toolsOpen);
      }
      const meta = ORGANELLE_INSPECT_META[this.organelleId] || null;
      this.els.badge.textContent = c.inspecting;
      const iconHtml = (global.ArselnelOrganelleIcons && this.organelleId)
        ? global.ArselnelOrganelleIcons.render(this.organelleId, { size: 20, lang, decorative: true }) + ' '
        : '';
      this.els.name.innerHTML = iconHtml + (this.organelleName || '');
      const isExtra = meta && meta.tier === 'extra';
      this.els.tier.textContent = isExtra ? c.extraTag : c.dskpTag;
      this.els.tier.classList.toggle('extra', !!isExtra);

      let detailTxt = '';
      if (meta && meta.internal) {
        const cellDetail = meta.internal[this.cellType] || meta.internal.animal || meta.internal.plant;
        if (cellDetail) detailTxt = cellDetail[lang] || cellDetail.ms;
      }
      if (this.context === 'kotak') {
        detailTxt = detailTxt ? `${detailTxt} ${c.arGestureHint}` : c.arGestureHint;
      }
      this.els.detail.textContent = detailTxt;
      this.els.zoomIn.title = c.zoomIn;
      this.els.zoomOut.title = c.zoomOut;
      this.els.rotLeft.title = c.rotLeft;
      this.els.rotRight.title = c.rotRight;
      this.els.resetOrg.textContent = `↺ ${c.resetOrg}`;
      this.els.backCell.textContent = c.backCell;
      const canLiving = !!(global.ArselnelFeatureFlags && global.ArselnelFeatureFlags.isEnabled("livingCell") && global.ArLivingCellAnimator && global.ArLivingCellAnimator.isSupported(this.organelleId));
      if (this.els.variantBtn) {
        this.els.variantBtn.classList.toggle("hidden", !this.hasVariantToggle);
        this.els.variantBtn.textContent = this.currentVariant === "cutaway" ? `🔍 ${c.viewExterior}` : `🔬 ${c.viewCrossSection}`;
      }
      if (this.els.livingBtn) {
        this.els.livingBtn.textContent = c.seeFunction;
        this.els.livingBtn.classList.toggle("hidden", !canLiving || this.livingActive);
      }
      if (this.els.livingBox) {
        this.els.livingBox.classList.toggle("hidden", !this.livingActive);
      }
      if (this.els.livingPlayPause) this.els.livingPlayPause.textContent = this.livingPaused ? c.play : c.pause;
      if (this.els.livingReplay) this.els.livingReplay.textContent = c.replay;
      if (this.els.livingExit) this.els.livingExit.textContent = c.exitAnim;
      if (this.els.livingPrev) this.els.livingPrev.textContent = c.prevStep;
      if (this.els.livingNext) this.els.livingNext.textContent = c.nextStep;
      if (this.els.livingMode) this.els.livingMode.textContent = this.livingMode === "auto" ? c.modeAuto : c.modeGuided;
      if (this.els.livingSpeak) {
        this.els.livingSpeak.style.display = (typeof global.speechSynthesis !== "undefined") ? "" : "none";
        this.els.livingSpeak.textContent = c.speakBtn;
      }
      if (this.livingActive && this.callbacks.getLivingStepInfo) {
        const info = this.callbacks.getLivingStepInfo();
        if (info) this.updateLivingCaption(info);
      }
    }

    getState() {
      return {
        active: this.active,
        context: this.context,
        organelleId: this.organelleId,
        cellType: this.cellType,
        dimmedCount: this.hiddenMeshSnapshots.length,
        isolatedHiddenCount: this.hiddenMeshSnapshots.length,
        arBaseScale: +this.arBaseScale.toFixed(3),
        arZoomFactor: +this.arZoomFactor.toFixed(3),
        arRotY: +this.arRotY.toFixed(3),
        arRotX: +this.arRotX.toFixed(3),
        arPanX: +this.arPanX.toFixed(3),
        arPanY: +this.arPanY.toFixed(3),
        arClonedMeshCount: this.arClonedMeshCount,
        hasPivotStage: !!this.arPivot
      };
    }

    dispose() {
      this.exitInspection();
      if (this._langHandler) {
        global.removeEventListener('arselnel:language-changed', this._langHandler);
        global.removeEventListener('arselnel:langchange', this._langHandler);
      }
      if (this._layoutHandler) {
        global.removeEventListener('resize', this._layoutHandler);
        global.removeEventListener('orientationchange', this._layoutHandler);
      }
      if (this.barEl && this.barEl.parentNode) this.barEl.parentNode.removeChild(this.barEl);
      if (this.gestureEl && this.gestureEl.parentNode) this.gestureEl.parentNode.removeChild(this.gestureEl);
    }
  }

  global.ArOrganelleInspector = ArOrganelleInspector;
  global.ARSELNEL_ORGANELLE_INSPECT_META = ORGANELLE_INSPECT_META;
})(typeof window !== 'undefined' ? window : globalThis);
