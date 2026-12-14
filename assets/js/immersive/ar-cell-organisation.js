/**
 * ARSelNel Phase 4.3 — Immersive AR Cell Organisation & Interactive Biological Hierarchy
 *
 * Strictly gated by Feature Flag `cellOrganisation` (default OFF — opt-in via ?ff_organisation=1).
 *
 * Architecture & Scientific Integrity:
 *   - Pure procedural Three.js 3D models (0 external GLBs, 0 heavy dependencies, 0 GLB mutations).
 *   - Transparently labeled as Conceptual Biological Organisation Visualisation (not literal growth).
 *   - Two complete Form 1 KSSM pathways (10 interactive 3D stages total):
 *       * Animal: Cardiac Muscle Cell -> Cardiac Muscle Tissue -> Heart -> Circulatory System -> Human
 *       * Plant:  Palisade Cell -> Palisade Tissue -> Leaf -> Shoot System -> Plant (Shoot + Root)
 *   - Explicitly explains multi-tissue composition of organs (Heart & Leaf) and multi-system
 *     cooperation of organisms (Human & Plant Shoot + Root).
 *   - Strict GPU ownership: tracks & disposes 100% of owned geometries, materials & CanvasTextures.
 *   - Phase 4.2.7/4.2.8 compliant mobile UI: 3-state bottom sheet (compact/expanded/focus),
 *     dynamic pathway gradient borders, bounded gesture layer (z-index: 35) that NEVER blocks HUD,
 *     POV Lock, Reposition, Camera Toggle, or + Add New Scan.
 */
(function (global) {
  'use strict';

  const PATHWAY_THEMES = {
    animal: ['#FB7185', '#E11D48', 'rgba(251, 113, 133, 0.28)'],
    plant:  ['#22C55E', '#14B8A6', 'rgba(34, 197, 94, 0.28)']
  };

  const COPY = {
    ms: {
      badge: 'ORGANISASI SEL',
      conceptualTag: 'Visualisasi Konseptual Organisasi Biologi',
      conceptualNote: 'Transisi ini ialah visualisasi konseptual hierarki biologi, bukan proses pertumbuhan sebenar.',
      animalTab: '❤️ Haiwan',
      plantTab: '🌿 Tumbuhan',
      levels: ['Sel', 'Tisu', 'Organ', 'Sistem', 'Organisma'],
      prev: '← Sebelum',
      next: 'Seterusnya →',
      guided: 'Berpandu',
      auto: 'Auto',
      play: '▶ Main',
      pause: '❚❚ Jeda',
      replay: '↺ Ulang',
      resetView: '↺ Reset',
      backCell: '← Kembali ke Sel',
      expand: 'Penerangan',
      collapse: 'Ringkas',
      focus: 'Fokus',
      exitFocus: 'Keluar Fokus',
      tools: 'Kawalan',
      funcLabel: 'Fungsi:',
      prevRelLabel: 'Dari tahap sebelum:',
      nextRelLabel: 'Ke tahap seterusnya:',
      povHint: 'Tip AR: Kunci Pandangan (3DoF) untuk kestabilan optimum.'
    },
    en: {
      badge: 'CELL ORGANISATION',
      conceptualTag: 'Conceptual Biological Organisation Visualisation',
      conceptualNote: 'This transition is a conceptual biological hierarchy visualisation, not literal physical growth.',
      animalTab: '❤️ Animal',
      plantTab: '🌿 Plant',
      levels: ['Cell', 'Tissue', 'Organ', 'System', 'Organism'],
      prev: '← Prev',
      next: 'Next →',
      guided: 'Guided',
      auto: 'Auto',
      play: '▶ Play',
      pause: '❚❚ Pause',
      replay: '↺ Replay',
      resetView: '↺ Reset',
      backCell: '← Back to Cell',
      expand: 'Details',
      collapse: 'Compact',
      focus: 'Focus',
      exitFocus: 'Exit Focus',
      tools: 'Controls',
      funcLabel: 'Function:',
      prevRelLabel: 'From previous level:',
      nextRelLabel: 'To next level:',
      povHint: 'AR Tip: Lock View (3DoF) for the most stable 3D exploration.'
    }
  };

  const PATHWAYS = {
    animal: [
      {
        level: 0,
        id: 'animal_cell',
        name: { ms: 'Sel Otot Jantung', en: 'Cardiac Muscle Cell' },
        def: {
          ms: 'Sel khusus berbentuk silinder bercabang dengan nukleus di tengah dan jalur pengecutan.',
          en: 'A specialised branched cylindrical cell with a central nucleus and contractile striations.'
        },
        func: {
          ms: 'Mengecut dan mengendur secara berirama tanpa letih untuk mengepam darah.',
          en: 'Contracts and relaxes rhythmically without fatigue to pump blood.'
        },
        prevRel: {
          ms: 'Unit asas kehidupan — peringkat pertama dalam hierarki organisasi sel.',
          en: 'The basic unit of life — the first level in the hierarchy of cell organisation.'
        },
        nextRel: {
          ms: 'Banyak sel otot jantung yang serupa bergabung membentuk tisu otot jantung.',
          en: 'Many similar cardiac muscle cells group together to form cardiac muscle tissue.'
        }
      },
      {
        level: 1,
        id: 'animal_tissue',
        name: { ms: 'Tisu Otot Jantung', en: 'Cardiac Muscle Tissue' },
        def: {
          ms: 'Sekumpulan sel otot jantung yang serupa dan bersambung rapat untuk menjalankan fungsi yang sama.',
          en: 'A group of similar, interconnected cardiac muscle cells working together for one function.'
        },
        func: {
          ms: 'Menghasilkan pengecutan berkoordinasi pada dinding jantung.',
          en: 'Produces coordinated contractions across the wall of the heart.'
        },
        prevRel: {
          ms: 'Terbentuk daripada pengelompokan sel otot jantung yang mempunyai ciri dan fungsi berkaitan.',
          en: 'Formed by clustering cardiac muscle cells with related structure and function.'
        },
        nextRel: {
          ms: 'Tisu otot jantung bekerjasama dengan tisu penghubung, saraf dan epitelium untuk membentuk organ jantung.',
          en: 'Cardiac muscle tissue cooperates with connective, nervous and epithelial tissues to form the heart.'
        }
      },
      {
        level: 2,
        id: 'animal_organ',
        name: { ms: 'Jantung', en: 'Heart' },
        def: {
          ms: 'Organ berotot yang terbina daripada gabungan pelbagai jenis tisu (otot jantung, penghubung, saraf & epitelium).',
          en: 'A muscular organ built from multiple tissue types (cardiac muscle, connective, nervous & epithelial tissues).'
        },
        func: {
          ms: 'Mengepam darah beroksigen dan terdeoksigen ke seluruh badan secara berterusan.',
          en: 'Continuously pumps oxygenated and deoxygenated blood throughout the body.'
        },
        prevRel: {
          ms: 'Jantung bukan terdiri daripada tisu otot sahaja — beberapa jenis tisu berbeza bekerjasama membentuknya.',
          en: 'The heart is not made of muscle tissue alone — several distinct tissues work together to build it.'
        },
        nextRel: {
          ms: 'Jantung bekerjasama dengan salur darah dan darah dalam sistem peredaran darah.',
          en: 'The heart works together with blood vessels and blood in the circulatory system.'
        }
      },
      {
        level: 3,
        id: 'animal_system',
        name: { ms: 'Sistem Peredaran Darah', en: 'Circulatory System' },
        def: {
          ms: 'Sekumpulan organ (jantung dan rangkaian salur darah) yang bekerjasama mengangkut bahan dalam badan.',
          en: 'A group of organs (heart and blood vessel network) working together to transport substances.'
        },
        func: {
          ms: 'Mengangkut oksigen, nutrien dan bahan kumuh ke dan dari semua sel badan.',
          en: 'Transports oxygen, nutrients and waste products to and from all body cells.'
        },
        prevRel: {
          ms: 'Organ jantung menjadi pusat pam utama yang menggerakkan aliran darah dalam sistem ini.',
          en: 'The heart acts as the central pump driving blood flow throughout this system.'
        },
        nextRel: {
          ms: 'Sistem peredaran darah bekerjasama dengan sistem pernafasan, pencernaan, saraf dan rangka untuk membentuk manusia.',
          en: 'The circulatory system cooperates with respiratory, digestive, nervous and skeletal systems to form a human.'
        }
      },
      {
        level: 4,
        id: 'animal_organism',
        name: { ms: 'Manusia (Organisma)', en: 'Human (Organism)' },
        def: {
          ms: 'Organisma multisel lengkap yang terbina daripada pelbagai sistem organ yang saling bekerjasama.',
          en: 'A complete multicellular organism built from multiple organ systems working in harmony.'
        },
        func: {
          ms: 'Menjalankan semua proses kehidupan secara bersepadu untuk terus hidup.',
          en: 'Carries out all life processes in an integrated way to stay alive.'
        },
        prevRel: {
          ms: 'Terhasil daripada kerjasama sistem peredaran darah, pernafasan, pencernaan, saraf dan sistem organ lain.',
          en: 'Formed by the cooperation of circulatory, respiratory, digestive, nervous and other organ systems.'
        },
        nextRel: {
          ms: 'Rumusan: Sel → Tisu → Organ → Sistem → Organisma.',
          en: 'Summary: Cell → Tissue → Organ → System → Organism.'
        }
      }
    ],
    plant: [
      {
        level: 0,
        id: 'plant_cell',
        name: { ms: 'Sel Palisad', en: 'Palisade Mesophyll Cell' },
        def: {
          ms: 'Sel tumbuhan berbentuk silinder memanjang yang mempunyai dinding sel tegar, vakuol dan banyak kloroplas.',
          en: 'An elongated columnar plant cell with a rigid cell wall, vacuole and abundant chloroplasts.'
        },
        func: {
          ms: 'Menyerap cahaya matahari secara maksimum untuk menjalankan fotosintesis.',
          en: 'Absorbs maximum sunlight to carry out photosynthesis.'
        },
        prevRel: {
          ms: 'Unit asas kehidupan tumbuhan — peringkat pertama dalam hierarki organisasi sel.',
          en: 'The basic unit of plant life — the first level in the hierarchy of cell organisation.'
        },
        nextRel: {
          ms: 'Banyak sel palisad tersusun rapat secara menegak untuk membentuk tisu palisad.',
          en: 'Many palisade cells pack tightly upright together to form palisade tissue.'
        }
      },
      {
        level: 1,
        id: 'plant_tissue',
        name: { ms: 'Tisu Palisad', en: 'Palisade Tissue' },
        def: {
          ms: 'Lapisan sel palisad yang tersusun rapat di bawah epidermis atas daun.',
          en: 'A tightly packed layer of palisade cells arranged just beneath the upper leaf epidermis.'
        },
        func: {
          ms: 'Menjadi tapak utama fotosintesis yang menghasilkan glukosa bagi tumbuhan.',
          en: 'Serves as the primary site of photosynthesis producing glucose for the plant.'
        },
        prevRel: {
          ms: 'Terbentuk daripada sekumpulan sel palisad yang serupa dan berfungsi bersama.',
          en: 'Formed by a group of similar palisade cells functioning together.'
        },
        nextRel: {
          ms: 'Tisu palisad bergabung dengan tisu epidermis, mesofil berspan dan tisu vaskular (xilem & floem) membentuk daun.',
          en: 'Palisade tissue combines with epidermis, spongy mesophyll and vascular tissues (xylem & phloem) to form a leaf.'
        }
      },
      {
        level: 2,
        id: 'plant_organ',
        name: { ms: 'Daun', en: 'Leaf' },
        def: {
          ms: 'Organ tumbuhan yang terbina daripada pelbagai tisu (epidermis, tisu palisad, mesofil berspan, xilem & floem).',
          en: 'A plant organ composed of multiple tissues (epidermis, palisade tissue, spongy mesophyll, xylem & phloem).'
        },
        func: {
          ms: 'Menjalankan fotosintesis, pertukaran gas dan transpirasi.',
          en: 'Carries out photosynthesis, gas exchange and transpiration.'
        },
        prevRel: {
          ms: 'Daun bukan terdiri daripada tisu palisad sahaja — pelbagai tisu bekerjasama menyokong fungsinya.',
          en: 'A leaf is not made of palisade tissue alone — multiple distinct tissues cooperate within it.'
        },
        nextRel: {
          ms: 'Daun bergabung dengan batang dan tunas dalam sistem pucuk.',
          en: 'Leaves combine with stems and buds to form the shoot system.'
        }
      },
      {
        level: 3,
        id: 'plant_system',
        name: { ms: 'Sistem Pucuk', en: 'Shoot System' },
        def: {
          ms: 'Sistem organ di atas permukaan tanah yang terdiri daripada batang, daun dan tunas.',
          en: 'The above-ground organ system consisting of stems, leaves and buds.'
        },
        func: {
          ms: 'Menyokong daun ke arah cahaya matahari dan mengangkut air serta makanan.',
          en: 'Supports leaves towards sunlight and transports water and food.'
        },
        prevRel: {
          ms: 'Organ daun menjadi komponen utama sistem pucuk yang menghasilkan makanan melalui fotosintesis.',
          en: 'Leaves are key organs in the shoot system that manufacture food via photosynthesis.'
        },
        nextRel: {
          ms: 'Sistem pucuk bekerjasama dengan sistem akar di bawah tanah untuk membentuk organisma tumbuhan.',
          en: 'The shoot system cooperates with the underground root system to form a complete plant organism.'
        }
      },
      {
        level: 4,
        id: 'plant_organism',
        name: { ms: 'Tumbuhan (Organisma)', en: 'Plant (Organism)' },
        def: {
          ms: 'Organisma lengkap hasil kerjasama antara Sistem Pucuk (atas tanah) dan Sistem Akar (bawah tanah).',
          en: 'A complete organism formed by cooperation between the Shoot System (above ground) and Root System (below ground).'
        },
        func: {
          ms: 'Sistem akar menyerap air & mineral dan mencengkam tanah; sistem pucuk menjalankan fotosintesis & menyokong tumbuhan.',
          en: 'The root system absorbs water & minerals and anchors the plant; the shoot system performs photosynthesis & support.'
        },
        prevRel: {
          ms: 'Kerjasama erat antara sistem pucuk dan sistem akar memastikan kemandirian tumbuhan.',
          en: 'Close cooperation between shoot and root systems keeps the plant alive and growing.'
        },
        nextRel: {
          ms: 'Rumusan: Sel Palisad → Tisu Palisad → Daun → Sistem Pucuk (+ Sistem Akar) → Tumbuhan.',
          en: 'Summary: Palisade Cell → Palisade Tissue → Leaf → Shoot System (+ Root System) → Plant.'
        }
      }
    ]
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

  function prefersReducedMotion() {
    try {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function injectStyles() {
    if (document.getElementById('arselnel-org-css')) return;
    const s = document.createElement('style');
    s.id = 'arselnel-org-css';
    s.textContent = `
      .ars-org-entry-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 8px 13px;
        border-radius: 12px;
        border: 1.5px solid rgba(16, 185, 129, 0.45);
        background: linear-gradient(135deg, #059669, #0891b2);
        color: #fff;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(8, 145, 178, 0.25);
        transition: transform 0.15s ease;
      }
      .ars-org-entry-btn:hover { transform: translateY(-1px); }
      .ars-org-entry-btn.hidden { display: none !important; }

      .ars-org-gesture-layer {
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        z-index: 35;
        touch-action: none;
        background: transparent;
        cursor: grab;
      }
      .ars-org-gesture-layer:active { cursor: grabbing; }
      .ars-org-gesture-layer.hidden { display: none !important; }

      .ars-org-bar {
        --org-c1: #FB7185;
        --org-c2: #E11D48;
        --org-glow: rgba(251, 113, 133, 0.28);
        position: fixed;
        left: 50%;
        bottom: calc(12px + env(safe-area-inset-bottom, 0px));
        transform: translateX(-50%);
        z-index: 2590;
        width: min(470px, calc(100vw - 16px));
        max-width: calc(100vw - 14px);
        background:
          linear-gradient(rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.95)) padding-box,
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
      .ars-org-bar.ars-org-inline {
        position: relative;
        left: auto; bottom: auto; transform: none;
        width: 100%; max-width: 100%;
        margin: 8px 0 4px 0;
        z-index: 6;
        background:
          linear-gradient(135deg, #fff1f2 0%, #f0fdf4 100%) padding-box,
          linear-gradient(135deg, var(--org-c1), var(--org-c2)) border-box;
        color: #0f172a;
        box-shadow: 0 4px 14px var(--org-glow);
      }
      .ars-org-bar.hidden { display: none !important; }

      .ars-org-head { display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:5px; }
      .ars-org-title-wrap { display:flex; align-items:center; gap:6px; min-width:0; }
      .ars-org-badge { font-size:9px; font-weight:800; letter-spacing:0.04em; padding:2px 7px; border-radius:999px; background:linear-gradient(135deg, var(--org-c1), var(--org-c2)); color:#fff; white-space:nowrap; }
      .ars-org-name { font-size:13px; font-weight:800; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .ars-org-top-acts { display:flex; align-items:center; gap:4px; flex-shrink:0; }

      .ars-org-tabs { display:flex; gap:5px; margin-bottom:5px; }
      .ars-org-tab {
        flex:1; min-height:26px; padding:3px 8px; border-radius:8px;
        border:1px solid rgba(255,255,255,0.18); background:rgba(255,255,255,0.08);
        color:#e2e8f0; font-size:11px; font-weight:800; cursor:pointer;
      }
      .ars-org-inline .ars-org-tab { background:#fff; color:#334155; border-color:rgba(15,23,42,0.14); }
      .ars-org-tab.active { background:linear-gradient(135deg, var(--org-c1), var(--org-c2)); border-color:transparent; color:#fff; }

      .ars-org-timeline { display:grid; grid-template-columns:repeat(5, 1fr); gap:4px; margin-bottom:5px; }
      .ars-org-step-chip {
        min-height:24px; padding:2px 3px; border-radius:7px;
        border:1px solid rgba(255,255,255,0.16); background:rgba(255,255,255,0.07);
        color:#cbd5e1; font-size:9.5px; font-weight:700; cursor:pointer;
        text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
      }
      .ars-org-inline .ars-org-step-chip { background:#fff; color:#475569; border-color:rgba(15,23,42,0.14); }
      .ars-org-step-chip.active { background:linear-gradient(135deg, var(--org-c1), var(--org-c2)); border-color:transparent; color:#fff; font-weight:800; }

      .ars-org-prog { height:3px; border-radius:999px; background:rgba(255,255,255,0.14); overflow:hidden; margin-bottom:5px; }
      .ars-org-inline .ars-org-prog { background:rgba(15,23,42,0.1); }
      .ars-org-prog-fill { height:100%; background:linear-gradient(90deg, var(--org-c1), var(--org-c2)); transition:width 0.25s ease; }

      .ars-org-card { font-size:11px; line-height:1.36; margin-bottom:5px; }
      .ars-org-def { margin-bottom:3px; }
      .ars-org-meta-block { margin-top:4px; padding:5px 7px; border-radius:8px; background:rgba(255,255,255,0.06); font-size:10.5px; }
      .ars-org-inline .ars-org-meta-block { background:rgba(255,255,255,0.85); color:#1e293b; border:1px solid rgba(15,23,42,0.08); }
      .ars-org-note { margin-top:3px; font-size:9.5px; opacity:0.82; font-style:italic; }

      .ars-org-ctrls { display:flex; flex-wrap:wrap; gap:4px; }
      .ars-org-btn {
        flex:1 1 auto; min-height:29px; padding:4px 7px; border-radius:8px;
        border:1px solid rgba(255,255,255,0.18); background:rgba(255,255,255,0.10);
        color:#f8fafc; font-size:11px; font-weight:700; cursor:pointer; white-space:nowrap;
      }
      .ars-org-inline .ars-org-btn { background:#fff; color:#0f172a; border-color:rgba(15,23,42,0.16); }
      .ars-org-btn.primary { background:linear-gradient(135deg, var(--org-c1), var(--org-c2)); border-color:transparent; color:#fff; }
      .ars-org-btn.back { background:linear-gradient(135deg, #4f46e5, #2563eb); border-color:transparent; color:#fff; }
      .ars-org-mini {
        min-height:23px; padding:2px 6px; border-radius:7px;
        border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.10);
        color:#f8fafc; font-size:10px; font-weight:700; cursor:pointer; white-space:nowrap;
      }
      .ars-org-mini.active { background:linear-gradient(135deg, var(--org-c1), var(--org-c2)); border-color:transparent; color:#fff; }
      .ars-org-mini.hidden, .ars-org-btn.hidden { display:none !important; }
      .ars-org-tools-row { display:flex; flex-wrap:wrap; gap:4px; margin-top:5px; }

      /* Mobile AR 3-State Bottom Sheet (Kotak ONLY) */
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] { padding:6px 9px; }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] .ars-org-head { margin-bottom:4px; }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] .ars-org-tabs,
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] .ars-org-meta-block,
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] .ars-org-note,
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] [data-org="modeBtn"],
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] [data-org="replayBtn"] { display:none !important; }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] .ars-org-timeline { margin-bottom:4px; }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] .ars-org-card { margin-bottom:4px; font-size:10.5px; line-height:1.3; }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] .ars-org-def {
        display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; margin-bottom:0;
      }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] .ars-org-ctrls { flex-wrap:nowrap; gap:3px; }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="compact"] .ars-org-btn { min-height:26px; padding:3px 5px; font-size:10px; }
      .ars-org-bar:not(.ars-org-inline):not([data-tools="1"]) .ars-org-tools-row { display:none !important; }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="expanded"] { max-height:52vh; overflow-y:auto; -webkit-overflow-scrolling:touch; }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="focus"] .ars-org-tabs,
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="focus"] .ars-org-timeline,
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="focus"] .ars-org-card { display:none !important; }
      .ars-org-bar:not(.ars-org-inline)[data-sheet-mode="focus"] { padding:6px 9px; }

      body.ars-org-active #cq-hint-pill { display:none !important; }
      body.ars-org-active #cq-bottom-pov-dock { padding:4px 9px !important; gap:3px !important; border-radius:13px !important; }
      body.ars-org-active #cq-bottom-pov-dock .cq-dock-overline { display:none !important; }
      body.ars-org-active #cq-bottom-pov-dock .cq-dock-cell-row { margin-bottom:0 !important; padding-bottom:0 !important; }
      body.ars-org-active #cq-bottom-pov-dock .cq-dock-btn { min-height:28px !important; padding:3px 7px !important; font-size:10.5px !important; }
    `;
    document.head.appendChild(s);
  }

  function createPillSprite(THREE, text, bgHex, scaleW, trackTex, trackMat) {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 68;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 280, 68);
      const r = 22;
      ctx.beginPath();
      ctx.moveTo(r + 6, 8);
      ctx.lineTo(274 - r, 8);
      ctx.quadraticCurveTo(274, 8, 274, 8 + r);
      ctx.lineTo(274, 60 - r);
      ctx.quadraticCurveTo(274, 60, 274 - r, 60);
      ctx.lineTo(r + 6, 60);
      ctx.quadraticCurveTo(6, 60, 6, 60 - r);
      ctx.lineTo(6, 8 + r);
      ctx.quadraticCurveTo(6, 8, r + 6, 8);
      ctx.closePath();
      ctx.fillStyle = bgHex || '#0f172a';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 140, 35, 248);
    }
    const tex = trackTex(new THREE.CanvasTexture(canvas));
    tex.needsUpdate = true;
    const mat = trackMat(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    const sp = new THREE.Sprite(mat);
    sp.scale.set(scaleW, scaleW * 0.25, 1);
    sp.renderOrder = 25;
    sp.frustumCulled = false;
    return sp;
  }

  class ArCellOrganisationController {
    constructor(options) {
      this.context = (options && options.context) || 'cellquest';
      this.callbacks = (options && options.callbacks) || {};
      this.inlineMountBefore = (options && options.inlineMountBefore) || null;

      this.active = false;
      this.pathway = 'animal';
      this.stageIndex = 0;
      this.mode = 'guided';
      this.paused = false;
      this.sheetMode = 'compact';
      this.toolsOpen = false;
      this.elapsed = 0;
      this.stageTime = 0;

      // 3D Stage & Strict GPU Ownership
      this.mountParent = null;
      this.orgStage = null;
      this.orgPivot = null;
      this.animatedParts = [];
      this.ownedGeometries = [];
      this.ownedMaterials = [];
      this.ownedTextures = [];

      // Transform state (for Kotak AR pivot manipulation without OrbitControls)
      this.baseScale = 1.0;
      this.zoomFactor = 1.0;
      this.rotY = 0;
      this.rotX = 0.16;
      this.panX = 0;
      this.panY = 0.14;

      this.barEl = null;
      this.gestureEl = null;
      this._langHandler = null;
      this._layoutHandler = null;

      injectStyles();
      this._buildUI();
      if (this.context === 'kotak') this._buildGestureLayer();
      this._bindGlobalListeners();
    }

    _trackGeo(g) { if (g) this.ownedGeometries.push(g); return g; }
    _trackMat(m) { if (m) this.ownedMaterials.push(m); return m; }
    _trackTex(t) { if (t) this.ownedTextures.push(t); return t; }

    _disposeSceneResources() {
      if (this.orgPivot) {
        while (this.orgPivot.children.length > 0) this.orgPivot.remove(this.orgPivot.children[0]);
      }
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
      this.animatedParts = [];
    }

    _stopSpeech() {
      try {
        if (global.speechSynthesis && typeof global.speechSynthesis.cancel === 'function') {
          global.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    speakCurrentStage() {
      this._stopSpeech();
      if (!this.active || !global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== 'function') return;
      const lang = getLang();
      const st = PATHWAYS[this.pathway][this.stageIndex];
      if (!st) return;
      const text = `${st.name[lang]}. ${st.def[lang]} ${st.func[lang]}`;
      try {
        const u = new global.SpeechSynthesisUtterance(text);
        u.lang = lang === 'en' ? 'en-GB' : 'ms-MY';
        u.rate = 0.96;
        global.speechSynthesis.speak(u);
      } catch (_) {}
    }

    _buildUI() {
      const el = document.createElement('section');
      el.id = 'arselnel-org-bar';
      el.className = 'ars-org-bar hidden' + (this.context === 'cellquest' && this.inlineMountBefore ? ' ars-org-inline' : '');
      el.setAttribute('aria-label', 'Cell Organisation Hierarchy');
      el.innerHTML = `
        <div class="ars-org-head">
          <div class="ars-org-title-wrap">
            <span class="ars-org-badge" data-org="badge">ORGANISASI SEL</span>
            <span class="ars-org-name" data-org="name"></span>
          </div>
          <div class="ars-org-top-acts">
            <button type="button" class="ars-org-mini hidden" data-org="expandBtn">Penerangan</button>
            <button type="button" class="ars-org-mini hidden" data-org="focusBtn">Fokus</button>
            <button type="button" class="ars-org-mini hidden" data-org="toolsBtn">⚙</button>
          </div>
        </div>
        <div class="ars-org-tabs" role="tablist">
          <button type="button" class="ars-org-tab active" data-org="tabAnimal">❤️ Haiwan</button>
          <button type="button" class="ars-org-tab" data-org="tabPlant">🌿 Tumbuhan</button>
        </div>
        <div class="ars-org-timeline" data-org="timeline"></div>
        <div class="ars-org-prog"><div class="ars-org-prog-fill" data-org="progFill" style="width:20%;"></div></div>
        <div class="ars-org-card">
          <div class="ars-org-def" data-org="def"></div>
          <div class="ars-org-meta-block" data-org="meta"></div>
          <div class="ars-org-note" data-org="note"></div>
        </div>
        <div class="ars-org-ctrls">
          <button type="button" class="ars-org-btn" data-org="prevBtn">← Sebelum</button>
          <button type="button" class="ars-org-btn primary" data-org="nextBtn">Seterusnya →</button>
          <button type="button" class="ars-org-btn" data-org="modeBtn">Berpandu</button>
          <button type="button" class="ars-org-btn" data-org="playBtn">❚❚ Jeda</button>
          <button type="button" class="ars-org-btn" data-org="speakBtn" title="Narasi Suara">🔊</button>
          <button type="button" class="ars-org-btn" data-org="replayBtn">↺ Ulang</button>
          <button type="button" class="ars-org-btn back" data-org="backBtn">← Kembali ke Sel</button>
        </div>
        <div class="ars-org-tools-row" data-org="toolsRow">
          <button type="button" class="ars-org-btn" data-org="zoomOut">−</button>
          <button type="button" class="ars-org-btn" data-org="zoomIn">＋</button>
          <button type="button" class="ars-org-btn" data-org="rotLeft">⟲</button>
          <button type="button" class="ars-org-btn" data-org="rotRight">⟳</button>
          <button type="button" class="ars-org-btn" data-org="resetBtn">↺ Reset</button>
        </div>
      `;

      if (this.context === 'cellquest' && this.inlineMountBefore && this.inlineMountBefore.parentNode) {
        this.inlineMountBefore.parentNode.insertBefore(el, this.inlineMountBefore);
      } else {
        document.body.appendChild(el);
      }
      this.barEl = el;
      ['pointerdown', 'touchstart', 'mousedown', 'wheel'].forEach((evName) => {
        el.addEventListener(evName, (e) => e.stopPropagation(), { passive: true });
      });

      this.els = {
        badge: el.querySelector('[data-org="badge"]'),
        name: el.querySelector('[data-org="name"]'),
        expandBtn: el.querySelector('[data-org="expandBtn"]'),
        focusBtn: el.querySelector('[data-org="focusBtn"]'),
        toolsBtn: el.querySelector('[data-org="toolsBtn"]'),
        tabAnimal: el.querySelector('[data-org="tabAnimal"]'),
        tabPlant: el.querySelector('[data-org="tabPlant"]'),
        timeline: el.querySelector('[data-org="timeline"]'),
        progFill: el.querySelector('[data-org="progFill"]'),
        def: el.querySelector('[data-org="def"]'),
        meta: el.querySelector('[data-org="meta"]'),
        note: el.querySelector('[data-org="note"]'),
        prevBtn: el.querySelector('[data-org="prevBtn"]'),
        nextBtn: el.querySelector('[data-org="nextBtn"]'),
        modeBtn: el.querySelector('[data-org="modeBtn"]'),
        playBtn: el.querySelector('[data-org="playBtn"]'),
        speakBtn: el.querySelector('[data-org="speakBtn"]'),
        replayBtn: el.querySelector('[data-org="replayBtn"]'),
        backBtn: el.querySelector('[data-org="backBtn"]'),
        zoomOut: el.querySelector('[data-org="zoomOut"]'),
        zoomIn: el.querySelector('[data-org="zoomIn"]'),
        rotLeft: el.querySelector('[data-org="rotLeft"]'),
        rotRight: el.querySelector('[data-org="rotRight"]'),
        resetBtn: el.querySelector('[data-org="resetBtn"]')
      };

      this.els.tabAnimal.addEventListener('click', () => this.setPathway('animal'));
      this.els.tabPlant.addEventListener('click', () => this.setPathway('plant'));
      this.els.prevBtn.addEventListener('click', () => this.setStage(this.stageIndex - 1));
      this.els.nextBtn.addEventListener('click', () => this.setStage(this.stageIndex + 1));
      this.els.modeBtn.addEventListener('click', () => {
        this.mode = this.mode === 'guided' ? 'auto' : 'guided';
        this.stageTime = 0;
        this.refreshUI();
      });
      this.els.playBtn.addEventListener('click', () => {
        this.paused = !this.paused;
        this.refreshUI();
      });
      this.els.speakBtn.addEventListener('click', () => this.speakCurrentStage());
      this.els.replayBtn.addEventListener('click', () => {
        this.paused = false;
        this.stageTime = 0;
        this.setStage(0);
      });
      this.els.backBtn.addEventListener('click', () => this.exit());
      this.els.zoomIn.addEventListener('click', () => this.zoomBy(1.18));
      this.els.zoomOut.addEventListener('click', () => this.zoomBy(1 / 1.18));
      this.els.rotLeft.addEventListener('click', () => this.rotateBy(-0.45, 0));
      this.els.rotRight.addEventListener('click', () => this.rotateBy(0.45, 0));
      this.els.resetBtn.addEventListener('click', () => this.resetView());

      this.els.expandBtn.addEventListener('click', () => {
        this.setSheetMode(this.sheetMode === 'expanded' ? 'compact' : 'expanded');
      });
      this.els.focusBtn.addEventListener('click', () => {
        this.setSheetMode(this.sheetMode === 'focus' ? 'compact' : 'focus');
      });
      this.els.toolsBtn.addEventListener('click', () => {
        this.toolsOpen = !this.toolsOpen;
        this.refreshUI();
      });
    }

    _buildGestureLayer() {
      const layer = document.createElement('div');
      layer.id = 'arselnel-org-gesture-layer';
      layer.className = 'ars-org-gesture-layer hidden';
      document.body.appendChild(layer);
      this.gestureEl = layer;

      let dragging = false, lastX = 0, lastY = 0, pinchDist = 0, lastMidX = 0, lastMidY = 0;
      ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click'].forEach((evt) => {
        layer.addEventListener(evt, (e) => { if (this.active) e.stopPropagation(); }, { passive: true });
      });
      layer.addEventListener('mousedown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; e.stopPropagation(); });
      global.addEventListener('mousemove', (e) => {
        if (!dragging || !this.active) return;
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        if (e.buttons === 2 || e.shiftKey) this.panBy(dx * 0.0025, -dy * 0.0025);
        else this.rotateBy(dx * 0.012, dy * 0.01);
      });
      global.addEventListener('mouseup', () => { dragging = false; });
      layer.addEventListener('wheel', (e) => {
        if (!this.active) return;
        e.preventDefault(); e.stopPropagation();
        this.zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12);
      }, { passive: false });
      layer.addEventListener('touchstart', (e) => {
        if (!this.active) return;
        e.stopPropagation();
        if (e.touches.length === 1) { dragging = true; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; pinchDist = 0; }
        else if (e.touches.length === 2) {
          dragging = false;
          const t0 = e.touches[0], t1 = e.touches[1];
          pinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          lastMidX = (t0.clientX + t1.clientX) * 0.5; lastMidY = (t0.clientY + t1.clientY) * 0.5;
        }
      }, { passive: true });
      layer.addEventListener('touchmove', (e) => {
        if (!this.active) return;
        e.preventDefault(); e.stopPropagation();
        if (e.touches.length === 1 && dragging) {
          const dx = e.touches[0].clientX - lastX, dy = e.touches[0].clientY - lastY;
          lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
          this.rotateBy(dx * 0.014, dy * 0.012);
        } else if (e.touches.length === 2) {
          const t0 = e.touches[0], t1 = e.touches[1];
          const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          const midX = (t0.clientX + t1.clientX) * 0.5, midY = (t0.clientY + t1.clientY) * 0.5;
          if (pinchDist > 8 && dist > 8) this.zoomBy(dist / pinchDist);
          this.panBy((midX - lastMidX) * 0.0022, -(midY - lastMidY) * 0.0022);
          pinchDist = dist; lastMidX = midX; lastMidY = midY;
        }
      }, { passive: false });
      layer.addEventListener('touchend', (e) => {
        e.stopPropagation();
        if (e.touches.length === 0) { dragging = false; pinchDist = 0; }
      }, { passive: true });
    }

    _bindGlobalListeners() {
      this._langHandler = () => {
        if (!this.active) return;
        this._buildStage3D();
        this.refreshUI();
      };
      global.addEventListener('arselnel:language-changed', this._langHandler);
      global.addEventListener('arselnel:langchange', this._langHandler);
      if (this.context === 'kotak') {
        this._layoutHandler = () => this.updateBarPosition();
        global.addEventListener('resize', this._layoutHandler, { passive: true });
        global.addEventListener('orientationchange', this._layoutHandler, { passive: true });
      }
    }

    _applyTransform() {
      if (!this.orgStage || !this.orgPivot) return;
      const sc = Math.max(0.25, Math.min(4.0, this.baseScale * this.zoomFactor));
      this.orgStage.scale.setScalar(sc);
      this.orgStage.position.set(this.panX, this.panY, 0);
      this.orgPivot.rotation.set(this.rotX, this.rotY, 0);
    }

    zoomBy(f) {
      if (!this.active) return;
      if (this.context === 'cellquest' && this.callbacks.onZoom) {
        this.callbacks.onZoom(f);
      } else {
        this.zoomFactor = Math.max(0.55, Math.min(2.4, this.zoomFactor * f));
        this._applyTransform();
      }
    }

    rotateBy(ry, rx = 0) {
      if (!this.active) return;
      if (this.context === 'cellquest' && this.callbacks.onRotate) {
        this.callbacks.onRotate(ry);
      } else {
        this.rotY += ry;
        this.rotX = Math.max(-1.2, Math.min(1.2, this.rotX + rx));
        this._applyTransform();
      }
    }

    panBy(dx, dy) {
      if (!this.active) return;
      this.panX = Math.max(-0.55, Math.min(0.55, this.panX + dx));
      this.panY = Math.max(-0.35, Math.min(0.55, this.panY + dy));
      this._applyTransform();
    }

    resetView() {
      if (!this.active) return;
      if (this.context === 'cellquest' && this.callbacks.onResetCamera) {
        this.callbacks.onResetCamera();
      } else {
        this.zoomFactor = 1.0;
        this.rotY = 0;
        this.rotX = 0.16;
        this.panX = 0;
        this.panY = 0.14;
        this._applyTransform();
      }
    }

    setSheetMode(mode) {
      this.sheetMode = (mode === 'expanded' || mode === 'focus') ? mode : 'compact';
      if (this.sheetMode === 'focus') this.toolsOpen = false;
      this.refreshUI();
    }

    setPathway(next) {
      const target = next === 'plant' ? 'plant' : 'animal';
      if (this.pathway === target && this.active) return;
      this._stopSpeech();
      this.pathway = target;
      this.stageIndex = 0;
      this.stageTime = 0;
      if (this.active) {
        this._buildStage3D();
        this.refreshUI();
      }
    }

    setStage(idx) {
      const clamped = Math.max(0, Math.min(4, Number(idx) || 0));
      this._stopSpeech();
      this.stageIndex = clamped;
      this.stageTime = 0;
      if (this.active) {
        this._buildStage3D();
        this.refreshUI();
      }
    }

    // ── Procedural 3D Builders for all 10 Stages (Scientifically Distinct & Labeled) ──
    _makeMesh(geo, color, opts = {}) {
      const THREE = global.THREE;
      const mat = this._trackMat(new THREE.MeshStandardMaterial({
        color,
        roughness: opts.roughness !== undefined ? opts.roughness : 0.45,
        metalness: opts.metalness || 0.05,
        transparent: opts.opacity !== undefined && opts.opacity < 1,
        opacity: opts.opacity !== undefined ? opts.opacity : 1,
        emissive: opts.emissive || 0x000000,
        emissiveIntensity: opts.emissiveIntensity || 0
      }));
      return new THREE.Mesh(this._trackGeo(geo), mat);
    }

    _addLabel(text, bg, x, y, z, w = 0.92) {
      const THREE = global.THREE;
      const sp = createPillSprite(THREE, text, bg, w, (t) => this._trackTex(t), (m) => this._trackMat(m));
      sp.position.set(x, y, z);
      this.orgPivot.add(sp);
      return sp;
    }

    _buildCardiacCellMesh(THREE, scale = 1) {
      const g = new THREE.Group();
      // Main branched cardiac myocyte body
      const mainBody = this._makeMesh(new THREE.CylinderGeometry(0.16 * scale, 0.16 * scale, 1.05 * scale, 18), 0xe11d48);
      mainBody.rotation.z = Math.PI / 2;
      g.add(mainBody);
      // Characteristic cardiac Y-branch
      const branch = this._makeMesh(new THREE.CylinderGeometry(0.11 * scale, 0.13 * scale, 0.52 * scale, 14), 0xf43f5e);
      branch.position.set(0.24 * scale, 0.18 * scale, 0);
      branch.rotation.z = Math.PI / 3.2;
      g.add(branch);
      // Central nucleus
      const nuc = this._makeMesh(new THREE.SphereGeometry(0.11 * scale, 16, 12), 0x7c3aed);
      nuc.scale.set(1.4, 0.85, 0.85);
      nuc.position.set(-0.08 * scale, 0.02 * scale, 0.08 * scale);
      g.add(nuc);
      // Intercalated disc / striation rings
      [-0.36, -0.14, 0.14, 0.36].forEach((x) => {
        const ring = this._makeMesh(new THREE.TorusGeometry(0.165 * scale, 0.014 * scale, 8, 20), 0xfda4af);
        ring.rotation.y = Math.PI / 2;
        ring.position.x = x * scale;
        g.add(ring);
      });
      return g;
    }

    _buildPalisadeCellMesh(THREE, scale = 1) {
      const g = new THREE.Group();
      // Rigid outer cell wall (columnar)
      const wall = this._makeMesh(new THREE.CylinderGeometry(0.24 * scale, 0.24 * scale, 1.05 * scale, 6), 0x22c55e, { opacity: 0.42 });
      g.add(wall);
      // Large central vacuole
      const vac = this._makeMesh(new THREE.CylinderGeometry(0.13 * scale, 0.13 * scale, 0.72 * scale, 14), 0x38bdf8, { opacity: 0.78 });
      g.add(vac);
      // Nucleus pushed to side
      const nuc = this._makeMesh(new THREE.SphereGeometry(0.085 * scale, 14, 10), 0x9333ea);
      nuc.position.set(0.13 * scale, 0.12 * scale, 0.1 * scale);
      g.add(nuc);
      // Abundant green chloroplasts lined along periphery
      const angles = [0, 1.1, 2.2, 3.3, 4.4, 5.5];
      angles.forEach((a, i) => {
        const chl = this._makeMesh(new THREE.SphereGeometry(0.055 * scale, 10, 8), 0x15803d);
        chl.scale.set(1.3, 0.7, 0.9);
        const yy = (-0.34 + (i % 4) * 0.22) * scale;
        chl.position.set(Math.cos(a) * 0.17 * scale, yy, Math.sin(a) * 0.17 * scale);
        g.add(chl);
      });
      return g;
    }

    _buildStage3D() {
      this._disposeSceneResources();
      const THREE = global.THREE;
      if (!THREE || !this.orgPivot) return;
      const lang = getLang();

      if (this.pathway === 'animal') {
        if (this.stageIndex === 0) {
          // 1. Cardiac Muscle Cell
          const cell = this._buildCardiacCellMesh(THREE, 1.15);
          this.orgPivot.add(cell);
          this.animatedParts.push({ obj: cell, kind: 'beat' });
          this._addLabel(lang === 'en' ? 'Cardiac Muscle Cell' : 'Sel Otot Jantung', '#be123c', 0, 0.62, 0.1, 1.05);
          this._addLabel(lang === 'en' ? 'Central Nucleus' : 'Nukleus Tengah', '#7c3aed', -0.22, -0.45, 0.1, 0.85);
          this._addLabel(lang === 'en' ? 'Branched Striations' : 'Cabang & Jalur', '#e11d48', 0.45, 0.36, 0.1, 0.85);
        } else if (this.stageIndex === 1) {
          // 2. Cardiac Muscle Tissue (animated conceptual clustering!)
          const rows = [-0.36, 0, 0.36];
          const cols = [-0.42, 0.42];
          rows.forEach((ry, ri) => {
            cols.forEach((cx, ci) => {
              const c = this._buildCardiacCellMesh(THREE, 0.58);
              const target = new THREE.Vector3(cx, ry, (ri % 2 ? 0.08 : -0.06));
              const start = target.clone().multiplyScalar(1.65);
              c.position.copy(start);
              this.orgPivot.add(c);
              this.animatedParts.push({ obj: c, kind: 'cluster', start, target, phase: (ri + ci) * 0.4 });
            });
          });
          this._addLabel(lang === 'en' ? 'Cardiac Muscle Tissue' : 'Tisu Otot Jantung', '#be123c', 0, 0.78, 0.1, 1.1);
          this._addLabel(lang === 'en' ? 'Coordinated Contraction' : 'Pengecutan Sekata', '#9f1239', 0, -0.72, 0.1, 1.02);
        } else if (this.stageIndex === 2) {
          // 3. Heart Organ (multi-tissue!)
          const heart = new THREE.Group();
          const leftLobe = this._makeMesh(new THREE.SphereGeometry(0.42, 24, 18), 0xe11d48);
          leftLobe.position.set(-0.22, 0.16, 0); leftLobe.scale.set(0.95, 1.1, 0.85);
          const rightLobe = this._makeMesh(new THREE.SphereGeometry(0.42, 24, 18), 0xbe123c);
          rightLobe.position.set(0.22, 0.16, 0); rightLobe.scale.set(0.95, 1.1, 0.85);
          const apex = this._makeMesh(new THREE.ConeGeometry(0.54, 0.86, 24), 0xdc2626);
          apex.rotation.z = Math.PI; apex.position.set(0, -0.28, 0);
          const aorta = this._makeMesh(new THREE.TorusGeometry(0.22, 0.075, 12, 24, Math.PI), 0xef4444);
          aorta.position.set(-0.04, 0.56, 0);
          const vena = this._makeMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 14), 0x2563eb);
          vena.position.set(0.28, 0.62, -0.05);
          heart.add(leftLobe, rightLobe, apex, aorta, vena);
          this.orgPivot.add(heart);
          this.animatedParts.push({ obj: heart, kind: 'beat' });
          this._addLabel(lang === 'en' ? 'Heart (Organ)' : 'Jantung (Organ)', '#be123c', 0, 0.94, 0.1, 0.96);
          this._addLabel(lang === 'en' ? 'Muscle + Connective + Nerve + Epithelial' : 'Otot + Penghubung + Saraf + Epitelium', '#0f172a', 0, -0.84, 0.1, 1.38);
        } else if (this.stageIndex === 3) {
          // 4. Circulatory System (heart + arterial red & venous blue loops)
          const coreHeart = this._makeMesh(new THREE.SphereGeometry(0.24, 20, 16), 0xe11d48, { emissive: 0xe11d48, emissiveIntensity: 0.28 });
          this.orgPivot.add(coreHeart);
          this.animatedParts.push({ obj: coreHeart, kind: 'beat' });
          const artLoop = this._makeMesh(new THREE.TorusGeometry(0.62, 0.036, 12, 40), 0xef4444);
          artLoop.position.set(-0.18, 0, 0.04); artLoop.scale.set(0.75, 1.15, 1);
          const venLoop = this._makeMesh(new THREE.TorusGeometry(0.62, 0.036, 12, 40), 0x2563eb);
          venLoop.position.set(0.18, 0, -0.04); venLoop.scale.set(0.75, 1.15, 1);
          this.orgPivot.add(artLoop, venLoop);
          this._addLabel(lang === 'en' ? 'Circulatory System' : 'Sistem Peredaran Darah', '#be123c', 0, 0.88, 0.1, 1.16);
          this._addLabel(lang === 'en' ? 'Arteries (O₂)' : 'Arteri (O₂)', '#dc2626', -0.68, 0.15, 0.1, 0.72);
          this._addLabel(lang === 'en' ? 'Veins (CO₂)' : 'Vena (CO₂)', '#2563eb', 0.68, -0.15, 0.1, 0.72);
        } else {
          // 5. Human Organism (conceptual silhouette + highlighted circulatory system)
          const body = new THREE.Group();
          const head = this._makeMesh(new THREE.SphereGeometry(0.19, 18, 14), 0xcbd5e1, { opacity: 0.55 });
          head.position.y = 0.74;
          const torso = this._makeMesh(new THREE.CylinderGeometry(0.24, 0.2, 0.68, 18), 0x94a3b8, { opacity: 0.45 });
          torso.position.y = 0.2;
          const lLeg = this._makeMesh(new THREE.CylinderGeometry(0.075, 0.06, 0.62, 12), 0x94a3b8, { opacity: 0.45 });
          lLeg.position.set(-0.11, -0.44, 0);
          const rLeg = this._makeMesh(new THREE.CylinderGeometry(0.075, 0.06, 0.62, 12), 0x94a3b8, { opacity: 0.45 });
          rLeg.position.set(0.11, -0.44, 0);
          const heart = this._makeMesh(new THREE.SphereGeometry(0.11, 16, 12), 0xe11d48, { emissive: 0xe11d48, emissiveIntensity: 0.35 });
          heart.position.set(0.04, 0.32, 0.04);
          const vessels = this._makeMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 10), 0xef4444);
          vessels.position.set(0, 0.06, 0.03);
          body.add(head, torso, lLeg, rLeg, heart, vessels);
          this.orgPivot.add(body);
          this.animatedParts.push({ obj: heart, kind: 'beat' });
          this._addLabel(lang === 'en' ? 'Human Organism' : 'Organisma Manusia', '#0f172a', 0, 1.02, 0.1, 1.05);
          this._addLabel(lang === 'en' ? 'All Organ Systems Cooperate' : 'Kerjasama Semua Sistem Organ', '#be123c', 0, -0.88, 0.1, 1.32);
        }
      } else {
        // ── PLANT PATHWAY ──
        if (this.stageIndex === 0) {
          // 1. Palisade Mesophyll Cell
          const cell = this._buildPalisadeCellMesh(THREE, 1.15);
          this.orgPivot.add(cell);
          this.animatedParts.push({ obj: cell, kind: 'gentleFloat' });
          this._addLabel(lang === 'en' ? 'Palisade Cell' : 'Sel Palisad', '#15803d', 0, 0.78, 0.1, 0.92);
          this._addLabel(lang === 'en' ? 'Abundant Chloroplasts' : 'Banyak Kloroplas', '#16a34a', 0.56, 0.1, 0.1, 0.98);
          this._addLabel(lang === 'en' ? 'Vacuole' : 'Vakuol', '#0284c7', -0.52, -0.2, 0.1, 0.65);
        } else if (this.stageIndex === 1) {
          // 2. Palisade Tissue (tight upright columnar clustering!)
          const xs = [-0.54, -0.18, 0.18, 0.54];
          xs.forEach((x, i) => {
            const c = this._buildPalisadeCellMesh(THREE, 0.68);
            const target = new THREE.Vector3(x, 0, 0);
            const start = new THREE.Vector3(x * 1.75, (i % 2 ? 0.25 : -0.25), 0.15);
            c.position.copy(start);
            this.orgPivot.add(c);
            this.animatedParts.push({ obj: c, kind: 'cluster', start, target, phase: i * 0.35 });
          });
          // Upper epidermis cap
          const epi = this._makeMesh(new THREE.BoxGeometry(1.52, 0.1, 0.44), 0x86efac, { opacity: 0.65 });
          epi.position.y = 0.44;
          this.orgPivot.add(epi);
          this._addLabel(lang === 'en' ? 'Palisade Tissue' : 'Tisu Palisad', '#15803d', 0, 0.78, 0.1, 0.96);
          this._addLabel(lang === 'en' ? 'Upper Epidermis' : 'Epidermis Atas', '#059669', 0, -0.68, 0.1, 0.96);
        } else if (this.stageIndex === 2) {
          // 3. Leaf Organ (multi-tissue!)
          const leaf = new THREE.Group();
          const blade = this._makeMesh(new THREE.SphereGeometry(0.65, 24, 16), 0x22c55e);
          blade.scale.set(1.25, 0.12, 0.72);
          const midrib = this._makeMesh(new THREE.CylinderGeometry(0.035, 0.045, 1.65, 12), 0x15803d);
          midrib.rotation.z = Math.PI / 2;
          midrib.position.x = -0.12;
          leaf.add(blade, midrib);
          leaf.rotation.x = 0.38;
          this.orgPivot.add(leaf);
          this.animatedParts.push({ obj: leaf, kind: 'gentleFloat' });
          this._addLabel(lang === 'en' ? 'Leaf (Organ)' : 'Daun (Organ)', '#15803d', 0, 0.68, 0.1, 0.88);
          this._addLabel(lang === 'en' ? 'Epidermis + Palisade + Spongy + Xylem/Phloem' : 'Epidermis + Palisad + Berspan + Xilem/Floem', '#0f172a', 0, -0.66, 0.1, 1.44);
        } else if (this.stageIndex === 3) {
          // 4. Shoot System (stem + branches + highlighted leaf + bud)
          const shoot = new THREE.Group();
          const stem = this._makeMesh(new THREE.CylinderGeometry(0.07, 0.09, 1.45, 14), 0x16a34a);
          const bud = this._makeMesh(new THREE.SphereGeometry(0.1, 14, 10), 0x84cc16);
          bud.position.y = 0.76;
          const makeLeaf = (x, y, rotZ, hi) => {
            const lf = this._makeMesh(new THREE.SphereGeometry(0.32, 16, 12), hi ? 0x4ade80 : 0x22c55e, hi ? { emissive: 0x22c55e, emissiveIntensity: 0.3 } : {});
            lf.scale.set(1.3, 0.14, 0.65);
            lf.position.set(x, y, 0);
            lf.rotation.z = rotZ;
            return lf;
          };
          shoot.add(stem, bud, makeLeaf(0.38, 0.25, 0.35, true), makeLeaf(-0.38, 0.05, -0.35, false), makeLeaf(0.34, -0.28, 0.3, false));
          this.orgPivot.add(shoot);
          this.animatedParts.push({ obj: shoot, kind: 'gentleFloat' });
          this._addLabel(lang === 'en' ? 'Shoot System' : 'Sistem Pucuk', '#15803d', 0, 0.96, 0.1, 0.92);
          this._addLabel(lang === 'en' ? 'Stem + Leaves + Bud' : 'Batang + Daun + Tunas', '#047857', 0, -0.84, 0.1, 1.1);
        } else {
          // 5. Complete Plant Organism (Shoot System + Root System!)
          const plant = new THREE.Group();
          // Soil divider disc
          const soil = this._makeMesh(new THREE.CylinderGeometry(0.75, 0.75, 0.04, 24), 0x92400e, { opacity: 0.55 });
          soil.position.y = -0.08;
          // Shoot above ground
          const stem = this._makeMesh(new THREE.CylinderGeometry(0.06, 0.08, 0.95, 12), 0x16a34a);
          stem.position.y = 0.4;
          const lf1 = this._makeMesh(new THREE.SphereGeometry(0.28, 14, 10), 0x22c55e);
          lf1.scale.set(1.3, 0.14, 0.65); lf1.position.set(0.32, 0.58, 0); lf1.rotation.z = 0.35;
          const lf2 = this._makeMesh(new THREE.SphereGeometry(0.28, 14, 10), 0x22c55e);
          lf2.scale.set(1.3, 0.14, 0.65); lf2.position.set(-0.32, 0.42, 0); lf2.rotation.z = -0.35;
          // Branching roots below ground
          const mainRoot = this._makeMesh(new THREE.ConeGeometry(0.07, 0.68, 10), 0xd97706);
          mainRoot.rotation.z = Math.PI; mainRoot.position.y = -0.44;
          const sideRoot1 = this._makeMesh(new THREE.CylinderGeometry(0.025, 0.015, 0.48, 8), 0xb45309);
          sideRoot1.position.set(-0.2, -0.42, 0); sideRoot1.rotation.z = -0.6;
          const sideRoot2 = this._makeMesh(new THREE.CylinderGeometry(0.025, 0.015, 0.48, 8), 0xb45309);
          sideRoot2.position.set(0.2, -0.46, 0.05); sideRoot2.rotation.z = 0.6;
          plant.add(soil, stem, lf1, lf2, mainRoot, sideRoot1, sideRoot2);
          this.orgPivot.add(plant);
          this.animatedParts.push({ obj: plant, kind: 'gentleFloat' });
          this._addLabel(lang === 'en' ? 'Shoot System (Above)' : 'Sistem Pucuk (Atas)', '#15803d', 0, 0.98, 0.1, 1.08);
          this._addLabel(lang === 'en' ? 'Root System (Below)' : 'Sistem Akar (Bawah)', '#b45309', 0, -0.88, 0.1, 1.08);
        }
      }
    }

    enter(opts) {
      const THREE = global.THREE;
      if (!THREE || !opts || !opts.mountParent) return false;
      if (this.active) this.exit();

      this.active = true;
      this.pathway = opts.pathway === 'plant' ? 'plant' : 'animal';
      this.stageIndex = Math.max(0, Math.min(4, Number(opts.stageIndex) || 0));
      this.mode = 'guided';
      this.paused = false;
      this.sheetMode = 'compact';
      this.toolsOpen = false;
      this.elapsed = 0;
      this.stageTime = 0;
      this.baseScale = opts.baseScale || (this.context === 'kotak' ? 0.46 : 1.15);
      this.zoomFactor = 1.0;
      this.rotY = 0;
      this.rotX = 0.16;
      this.panX = 0;
      this.panY = this.context === 'kotak' ? 0.14 : 0;

      this.mountParent = opts.mountParent;
      this.orgStage = new THREE.Group();
      this.orgStage.name = 'ARSelNel_CellOrganisationStage';
      this.orgPivot = new THREE.Group();
      this.orgPivot.name = 'ARSelNel_CellOrganisationPivot';
      this.orgStage.add(this.orgPivot);
      this.mountParent.add(this.orgStage);
      this._applyTransform();
      this._buildStage3D();

      if (this.context === 'kotak') {
        if (this.gestureEl) this.gestureEl.classList.remove('hidden');
        if (typeof document !== 'undefined' && document.body) document.body.classList.add('ars-org-active');
      }
      if (this.barEl) this.barEl.classList.remove('hidden');
      this.refreshUI();
      return true;
    }

    exit() {
      if (!this.active) return false;
      this._stopSpeech();
      this._disposeSceneResources();
      if (this.orgStage && this.orgStage.parent) {
        this.orgStage.parent.remove(this.orgStage);
      }
      this.orgStage = null;
      this.orgPivot = null;
      this.mountParent = null;
      this.active = false;
      if (this.barEl) this.barEl.classList.add('hidden');
      if (this.gestureEl) {
        this.gestureEl.classList.add('hidden');
        this.gestureEl.style.top = '';
        this.gestureEl.style.bottom = '';
      }
      if (this.context === 'kotak' && typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('ars-org-active');
      }
      if (this.callbacks.onExit) this.callbacks.onExit();
      return true;
    }

    tick(dtSec) {
      if (!this.active || this.paused || !this.orgPivot) return false;
      const dt = Math.min(0.05, Math.max(0.004, Number(dtSec) || 0.016));
      this.elapsed += dt;
      this.stageTime += dt;
      const reduced = prefersReducedMotion();

      for (let i = 0; i < this.animatedParts.length; i++) {
        const p = this.animatedParts[i];
        if (p.kind === 'beat' && !reduced) {
          const s = 1.0 + 0.055 * Math.pow(Math.max(0, Math.sin(this.elapsed * 3.4)), 4);
          p.obj.scale.setScalar(s);
        } else if (p.kind === 'gentleFloat' && !reduced) {
          p.obj.position.y = 0.03 * Math.sin(this.elapsed * 1.8);
        } else if (p.kind === 'cluster') {
          const t = reduced ? 1 : Math.min(1, this.stageTime / 1.4);
          const ease = 1 - Math.pow(1 - t, 3);
          p.obj.position.lerpVectors(p.start, p.target, ease);
        }
      }

      if (this.mode === 'auto' && this.stageTime >= 6.0) {
        if (this.stageIndex < 4) {
          this.setStage(this.stageIndex + 1);
        } else {
          this.paused = true;
          this.refreshUI();
        }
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
      const barH = this.barEl.getBoundingClientRect().height || 130;
      const finalBottom = Math.min(Math.max(10, bottomPx), Math.max(14, winH - barH - 96));
      this.barEl.style.bottom = finalBottom + 'px';

      // Bound gesture layer strictly between top HUD and bottom organisation sheet (Phase 4.2.8 safe!)
      if (this.gestureEl) {
        let topClear = 0;
        const multiBar = document.getElementById('ar-multi-panel-bar');
        if (multiBar && !multiBar.classList.contains('hidden')) {
          const mr = multiBar.getBoundingClientRect();
          if (mr.height > 4 && mr.bottom > topClear) topClear = Math.ceil(mr.bottom) + 4;
        }
        const topHud = document.querySelector('.ar-top-hud');
        if (topHud) {
          const tr = topHud.getBoundingClientRect();
          if (tr.height > 4 && tr.bottom > topClear) topClear = Math.ceil(tr.bottom) + 4;
        }
        this.gestureEl.style.top = Math.min(topClear, Math.round(winH * 0.35)) + 'px';
        this.gestureEl.style.bottom = Math.min(finalBottom + Math.ceil(barH) + 4, Math.round(winH * 0.65)) + 'px';
      }
    }

    refreshUI() {
      if (!this.els || !this.barEl) return;
      const lang = getLang();
      const c = COPY[lang];
      const pal = PATHWAY_THEMES[this.pathway] || PATHWAY_THEMES.animal;
      this.barEl.style.setProperty('--org-c1', pal[0]);
      this.barEl.style.setProperty('--org-c2', pal[1]);
      this.barEl.style.setProperty('--org-glow', pal[2]);
      this.barEl.setAttribute('data-pathway', this.pathway);
      this.barEl.setAttribute('data-sheet-mode', this.sheetMode);
      this.barEl.setAttribute('data-tools', this.toolsOpen ? '1' : '0');

      const st = PATHWAYS[this.pathway][this.stageIndex];
      this.els.badge.textContent = `${c.badge} • ${this.stageIndex + 1}/5`;
      this.els.name.textContent = st ? st.name[lang] : '';
      this.els.tabAnimal.textContent = c.animalTab;
      this.els.tabPlant.textContent = c.plantTab;
      this.els.tabAnimal.classList.toggle('active', this.pathway === 'animal');
      this.els.tabPlant.classList.toggle('active', this.pathway === 'plant');

      // Render 5-level interactive timeline
      this.els.timeline.innerHTML = '';
      c.levels.forEach((lbl, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ars-org-step-chip' + (idx === this.stageIndex ? ' active' : '');
        b.dataset.stage = String(idx);
        b.textContent = `${idx + 1}. ${lbl}`;
        b.addEventListener('click', () => this.setStage(idx));
        this.els.timeline.appendChild(b);
      });

      this.els.progFill.style.width = `${(this.stageIndex + 1) * 20}%`;
      this.els.def.textContent = st ? st.def[lang] : '';
      this.els.meta.innerHTML = st
        ? `<div><strong>${c.funcLabel}</strong> ${st.func[lang]}</div>` +
          `<div style="margin-top:3px;"><strong>${c.prevRelLabel}</strong> ${st.prevRel[lang]}</div>` +
          `<div style="margin-top:3px;"><strong>${c.nextRelLabel}</strong> ${st.nextRel[lang]}</div>`
        : '';
      this.els.note.textContent = `${c.conceptualTag} — ${c.conceptualNote}` + (this.context === 'kotak' ? ` ${c.povHint}` : '');

      this.els.prevBtn.textContent = c.prev;
      this.els.prevBtn.disabled = this.stageIndex <= 0;
      this.els.nextBtn.textContent = c.next;
      this.els.nextBtn.disabled = this.stageIndex >= 4;
      this.els.modeBtn.textContent = this.mode === 'auto' ? c.auto : c.guided;
      this.els.playBtn.textContent = this.paused ? c.play : c.pause;
      this.els.replayBtn.textContent = c.replay;
      this.els.resetBtn.textContent = c.resetView;
      this.els.backBtn.textContent = c.backCell;

      const isKotak = this.context === 'kotak';
      this.els.expandBtn.classList.toggle('hidden', !isKotak);
      this.els.focusBtn.classList.toggle('hidden', !isKotak);
      this.els.toolsBtn.classList.toggle('hidden', !isKotak);
      this.els.expandBtn.textContent = this.sheetMode === 'expanded' ? c.collapse : c.expand;
      this.els.expandBtn.classList.toggle('active', this.sheetMode === 'expanded');
      this.els.focusBtn.textContent = this.sheetMode === 'focus' ? c.exitFocus : c.focus;
      this.els.focusBtn.classList.toggle('active', this.sheetMode === 'focus');
      this.els.toolsBtn.classList.toggle('active', !!this.toolsOpen);

      if (isKotak) this.updateBarPosition();
    }

    getState() {
      return {
        active: this.active,
        context: this.context,
        pathway: this.pathway,
        stageIndex: this.stageIndex,
        mode: this.mode,
        paused: this.paused,
        sheetMode: this.sheetMode,
        ownedGeo: this.ownedGeometries.length,
        ownedMat: this.ownedMaterials.length,
        ownedTex: this.ownedTextures.length
      };
    }

    static getPathways() { return PATHWAYS; }
  }

  global.ArCellOrganisationController = ArCellOrganisationController;
})(window);
