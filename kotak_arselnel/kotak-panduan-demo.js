/**
 * ARSELNEL — PRE-SCAN INTERACTIVE DEMO MODE (kotak-panduan-demo.js)
 * Membolehkan murid mencuba semua fungsi Bahagian A–E secara visual & interaktif
 * tanpa imbasan kad AR, tanpa kamera, tanpa GLB tambahan dan tanpa mengganggu AR runtime sebenar.
 */
(function (global) {
  'use strict';

  const SECTION_META = {
    kotak_arselnel: { code: 'A', badge: 'ASAS', accent: '#2563EB', title: 'Asas Kotak ARSelNel' },
    kotak_video: { code: 'B', badge: 'VIDEO', accent: '#EA580C', title: 'Video Pembelajaran' },
    kotak_nota: { code: 'C', badge: 'NOTA', accent: '#16794C', title: 'Nota Interaktif & Mod Imersif' },
    kotak_sel3d: { code: 'D', badge: 'SEL 3D', accent: '#0284C7', title: 'Sel Haiwan & Sel Tumbuhan 3D' },
    kotak_pelbagai_modul: { code: 'E', badge: 'MULTI-MODUL', accent: '#7C3AED', title: 'Pembelajaran Pelbagai Modul' }
  };

  let overlayEl = null;
  let activeTourId = null;
  let activeStepIndex = 0;
  let onReturnToMenu = null;
  let demoState = {};

  function resetDemoState() {
    demoState = {
      // Bahagian A
      aScanned: false,
      aCamOff: false,
      aModules: ['Video', 'Nota'],
      aActiveMod: 'Video',
      // Bahagian B
      bChapter: 'all',
      bView: 'library', // 'library' | 'player'
      bSelectedVideo: 1,
      bPlaying: false,
      bSize: 'M',
      bLocked: false,
      bYaw: 0,
      bClosed: false,
      // Bahagian C
      cChapter: 'all',
      cView: 'library', // 'library' | 'reader'
      cPage: 1,
      cZoom: 100,
      cSizeMode: 'M', // 'S' | 'M' | 'L' | 'free' | 'immersive'
      cScale: 100,
      cLocked: false,
      cPanX: 0,
      cPanY: 0,
      // Bahagian D
      dCell: 'animal', // 'animal' | 'plant'
      dOrganelle: 'nukleus',
      dAnimalLocked: false,
      dPlantLocked: false,
      dRepositioning: false,
      dYaw: 0,
      // Bahagian E
      eActive: { video: true, nota: true, animal: false, plant: false },
      eLocked: { video: true, nota: true, animal: false, plant: false },
      eSelected: 'video',
      eViewAngle: 0
    };
  }

  function getTourConfig(tourId) {
    const configs = global.ARSELNEL_TOUR_CONFIGS || {};
    return configs[tourId] || null;
  }

  function getTourState(tourId) {
    const mgr = global.ArselnelTour || global.__ARSELNEL_TOUR__;
    if (mgr && typeof mgr.getTourState === 'function') {
      return mgr.getTourState(tourId);
    }
    return { completed: false, dontShowAgain: false };
  }

  function saveTourState(tourId, patch) {
    const mgr = global.ArselnelTour || global.__ARSELNEL_TOUR__;
    if (mgr && typeof mgr.saveTourState === 'function') {
      mgr.saveTourState(tourId, patch);
    }
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    const el = document.createElement('div');
    el.id = 'kp-demo-overlay';
    el.className = 'kp-demo-overlay hidden';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Mod Demo Panduan Interaktif Kotak ARSelNel');

    el.innerHTML = `
      <div class="kp-demo-shell">
        <header class="kp-demo-topbar">
          <div class="kp-demo-banner-pill">
            <span class="kp-demo-pulse-dot" aria-hidden="true"></span>
            <span>MOD DEMO — Tidak memerlukan imbasan kad AR.</span>
          </div>
          <button type="button" class="kp-demo-close-top" id="kp-demo-btn-close" aria-label="Tutup panduan dan kembali ke menu">
            <span class="material-symbols-outlined">close</span>
          </button>
        </header>

        <div class="kp-demo-main">
          <section class="kp-demo-stage" id="kp-demo-stage" aria-label="Simulasi visual interaktif"></section>

          <aside class="kp-demo-card" id="kp-demo-card" aria-label="Penerangan langkah panduan">
            <div class="kp-demo-card-head">
              <div class="kp-demo-badges">
                <span class="kp-demo-section-pill" id="kp-demo-section-pill">ASAS</span>
                <span class="kp-demo-counter" id="kp-demo-counter">1/5</span>
              </div>
              <div class="kp-demo-progress-track">
                <div class="kp-demo-progress-fill" id="kp-demo-progress-fill" style="width:20%;"></div>
              </div>
            </div>

            <div class="kp-demo-card-body">
              <h3 class="kp-demo-title" id="kp-demo-title"></h3>
              <p class="kp-demo-desc" id="kp-demo-desc"></p>
              <div class="kp-demo-tip" id="kp-demo-tip">
                <span aria-hidden="true">💡</span>
                <div id="kp-demo-tip-text"></div>
              </div>
            </div>

            <div class="kp-demo-card-foot">
              <label class="kp-demo-dontshow" for="kp-demo-dont-show-cb">
                <input type="checkbox" id="kp-demo-dont-show-cb" />
                <span>Jangan tunjuk lagi</span>
              </label>
              <div class="kp-demo-nav-row">
                <button type="button" class="kp-demo-btn-text" id="kp-demo-btn-skip">Langkau</button>
                <div class="kp-demo-nav-group">
                  <button type="button" class="kp-demo-btn-sec" id="kp-demo-btn-prev">← Kembali</button>
                  <button type="button" class="kp-demo-btn-pri" id="kp-demo-btn-next">Seterusnya →</button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    `;

    document.body.appendChild(el);
    overlayEl = el;

    el.querySelector('#kp-demo-btn-close').addEventListener('click', () => closeDemo(false));
    el.querySelector('#kp-demo-btn-skip').addEventListener('click', () => closeDemo(false));
    el.querySelector('#kp-demo-btn-prev').addEventListener('click', () => {
      if (activeStepIndex > 0) {
        activeStepIndex--;
        applyStepDefaults();
        render();
      }
    });
    el.querySelector('#kp-demo-btn-next').addEventListener('click', () => {
      const cfg = getTourConfig(activeTourId);
      if (!cfg) return;
      if (activeStepIndex < cfg.steps.length - 1) {
        activeStepIndex++;
        applyStepDefaults();
        render();
      } else {
        closeDemo(true);
      }
    });

    el.querySelector('#kp-demo-dont-show-cb').addEventListener('change', (e) => {
      if (activeTourId) {
        saveTourState(activeTourId, { dontShowAgain: Boolean(e.target.checked) });
      }
    });

    document.addEventListener('keydown', handleKeyDown);
    return overlayEl;
  }

  function handleKeyDown(e) {
    if (!overlayEl || overlayEl.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDemo(false);
    }
  }

  function applyStepDefaults() {
    if (activeTourId === 'kotak_arselnel') {
      if (activeStepIndex === 1) demoState.aScanned = false;
      if (activeStepIndex === 2) demoState.aScanned = true;
    } else if (activeTourId === 'kotak_video') {
      demoState.bClosed = false;
      if (activeStepIndex <= 1) demoState.bView = 'library';
      if (activeStepIndex >= 2) demoState.bView = 'player';
      if (activeStepIndex === 4) demoState.bLocked = true;
    } else if (activeTourId === 'kotak_nota') {
      if (activeStepIndex <= 1) demoState.cView = 'library';
      if (activeStepIndex >= 2) demoState.cView = 'reader';
      if (activeStepIndex === 3) { demoState.cSizeMode = 'immersive'; demoState.cScale = 200; }
      if (activeStepIndex === 4) { demoState.cLocked = true; }
    } else if (activeTourId === 'kotak_sel3d') {
      if (activeStepIndex === 2) { demoState.dAnimalLocked = true; demoState.dRepositioning = true; }
      if (activeStepIndex === 3) { demoState.dRepositioning = false; demoState.dAnimalLocked = true; demoState.dPlantLocked = true; }
    } else if (activeTourId === 'kotak_pelbagai_modul') {
      if (activeStepIndex === 0) {
        demoState.eActive = { video: true, nota: true, animal: false, plant: false };
        demoState.eLocked = { video: true, nota: true, animal: false, plant: false };
      } else {
        demoState.eActive = { video: true, nota: true, animal: true, plant: true };
        demoState.eLocked = { video: true, nota: true, animal: true, plant: true };
      }
    }
  }

  function hl(cond) {
    return cond ? 'kp-demo-hl' : '';
  }

  // --------------------------------------------------------------------------
  // BAHAGIAN A — ASAS KOTAK ARSELNEL
  // --------------------------------------------------------------------------
  function renderStageA(stage) {
    const s = activeStepIndex;
    const markers = [
      { idx: 0, label: 'Video 01', img: 'assets/markers/marker-video-01.png' },
      { idx: 1, label: 'Nota', img: 'assets/markers/marker-nota.png' },
      { idx: 2, label: 'Video 02', img: 'assets/markers/marker-video-02.png' },
      { idx: 3, label: 'Sel Haiwan', img: 'assets/markers/marker-sel-haiwan.png' },
      { idx: 4, label: 'Sel Tumbuhan', img: 'assets/markers/marker-sel-tumbuhan.png' }
    ];

    stage.innerHTML = `
      <div class="kpd-device-frame ${demoState.aCamOff ? 'is-cam-off' : ''}">
        <div class="kpd-top-hud">
          <span class="kpd-hud-pill">← Kembali</span>
          <span class="kpd-hud-title ${hl(s === 0)}">KOTAK ARSELNEL • IMBAS &amp; BELAJAR</span>
          <div class="kpd-hud-right">
            <button type="button" class="kpd-hud-btn ${hl(s === 3)}" data-a-action="toggle-cam">
              ${demoState.aCamOff ? '📷 Buka Kamera' : '🚫 Tutup Kamera'}
            </button>
            <button type="button" class="kpd-hud-btn ${hl(s === 4)}" data-a-action="ping-panduan">📖 Panduan</button>
          </div>
        </div>

        <div class="kpd-multi-bar ${hl(s === 2)}">
          <button type="button" class="kpd-add-btn" data-a-action="add-scan">+ Tambah Imbasan Baharu</button>
          <div class="kpd-mod-chips">
            ${demoState.aModules.map((m) => `
              <span class="kpd-mod-chip ${demoState.aActiveMod === m ? 'is-on' : ''}">
                <button type="button" class="kpd-mod-select" data-a-select="${m}">${m}</button>
                <button type="button" class="kpd-mod-x" data-a-close="${m}" aria-label="Tutup ${m}">×</button>
              </span>
            `).join('') || '<span class="kpd-muted">Tiada modul aktif</span>'}
          </div>
        </div>

        <div class="kpd-scanner-area">
          ${demoState.aCamOff
            ? '<div class="kpd-cam-off-msg">Kamera ditutup untuk jimat bateri. Modul terkunci kekal aktif!</div>'
            : `
              <div class="kpd-reticle ${demoState.aScanned ? 'is-detected' : ''} ${hl(s === 1)}">
                <img src="assets/markers/marker-video-01.png" alt="Kad AR Video 01" class="kpd-reticle-marker" />
                <div class="kpd-reticle-status">
                  ${demoState.aScanned ? '✓ Kad AR Dikesan! Modul sedia dibuka.' : 'Halakan kamera 20–40 cm ke Kad AR'}
                </div>
              </div>
              <button type="button" class="kpd-sim-btn ${hl(s === 1)}" data-a-action="sim-scan">
                ${demoState.aScanned ? '↺ Ulang Simulasi Imbasan' : '▶ Cuba Simulasi Imbas Kad'}
              </button>
            `}
        </div>

        <div class="kpd-marker-strip ${hl(s === 0)}">
          <div class="kpd-strip-label">5 Kad AR Rasmi MindAR:</div>
          <div class="kpd-strip-row">
            ${markers.map((m) => `
              <div class="kpd-mini-marker">
                <img src="${m.img}" alt="${m.label}" />
                <span>${m.label}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    stage.querySelector('[data-a-action="sim-scan"]')?.addEventListener('click', () => {
      demoState.aScanned = !demoState.aScanned;
      render();
    });
    stage.querySelector('[data-a-action="toggle-cam"]')?.addEventListener('click', () => {
      demoState.aCamOff = !demoState.aCamOff;
      render();
    });
    stage.querySelector('[data-a-action="add-scan"]')?.addEventListener('click', () => {
      const pool = ['Video', 'Nota', 'Sel Haiwan', 'Sel Tumbuhan'];
      const next = pool.find((x) => !demoState.aModules.includes(x));
      if (next) demoState.aModules.push(next);
      demoState.aScanned = true;
      render();
    });
    stage.querySelectorAll('[data-a-select]').forEach((b) => b.addEventListener('click', () => {
      demoState.aActiveMod = b.getAttribute('data-a-select');
      render();
    }));
    stage.querySelectorAll('[data-a-close]').forEach((b) => b.addEventListener('click', () => {
      const target = b.getAttribute('data-a-close');
      demoState.aModules = demoState.aModules.filter((x) => x !== target);
      render();
    }));
  }

  // --------------------------------------------------------------------------
  // BAHAGIAN B — VIDEO PEMBELAJARAN
  // --------------------------------------------------------------------------
  function renderStageB(stage) {
    const s = activeStepIndex;
    const videos = [
      { id: 0, ch: 'bab1', chLabel: 'Bab 1', title: '1.1 Pengenalan Penyiasatan Saintifik', dur: '03:20', thumb: 'assets/manual/01_imbasan_awal.webp' },
      { id: 1, ch: 'bab2', chLabel: 'Bab 2', title: 'Sel Haiwan & Sel Tumbuhan', dur: '01:00', thumb: 'assets/manual/02_video_pustaka_bab.webp' },
      { id: 2, ch: 'bab2', chLabel: 'Bab 2', title: 'Lagu Bab 2: Organel Sel', dur: '05:00', thumb: 'assets/manual/03_video_pemain.webp' }
    ];
    const filtered = demoState.bChapter === 'all' ? videos : videos.filter((v) => v.ch === demoState.bChapter);
    const activeVid = videos.find((v) => v.id === demoState.bSelectedVideo) || videos[1];
    const sizeWidth = demoState.bSize === 'S' ? '74%' : (demoState.bSize === 'L' ? '100%' : '88%');
    const shiftPx = demoState.bLocked ? Math.round(-demoState.bYaw * 1.4) : 0;

    if (demoState.bClosed) {
      stage.innerHTML = `
        <div class="kpd-device-frame kpd-centered-box">
          <p class="kpd-muted">Panel Video Demo ditutup.</p>
          <button type="button" class="kpd-sim-btn" data-b-action="reopen">↺ Buka Semula Panel Video Demo</button>
        </div>
      `;
      stage.querySelector('[data-b-action="reopen"]').addEventListener('click', () => { demoState.bClosed = false; render(); });
      return;
    }

    stage.innerHTML = `
      <div class="kpd-device-frame">
        <div class="kpd-ar-panel kpd-panel-video" style="width:${sizeWidth};transform:translateX(${shiftPx}px);">
          <div class="kpd-panel-head">
            <span class="kpd-mod-badge kpd-badge-orange">▶ 1. VIDEO PEMBELAJARAN</span>
            <span class="kpd-status-chip">${demoState.bLocked ? '🔒 Pandangan Dikunci' : '📍 Ikut Kad AR'}</span>
          </div>

          <div class="kpd-toolbar ${hl(s === 3)}">
            <span class="kpd-tb-label">SAIZ:</span>
            ${['S', 'M', 'L'].map((sz) => `
              <button type="button" class="kpd-sz-btn ${demoState.bSize === sz ? 'is-active-orange' : ''}" data-b-size="${sz}">${sz}</button>
            `).join('')}
          </div>

          ${demoState.bView === 'library' ? `
            <div class="kpd-ch-tabs ${hl(s === 0)}">
              <button type="button" class="kpd-ch-tab ${demoState.bChapter === 'all' ? 'is-all' : ''}" data-b-ch="all">Semua (3)</button>
              <button type="button" class="kpd-ch-tab is-bab1 ${demoState.bChapter === 'bab1' ? 'is-active' : ''}" data-b-ch="bab1">● Bab 1</button>
              <button type="button" class="kpd-ch-tab is-bab2 ${demoState.bChapter === 'bab2' ? 'is-active' : ''}" data-b-ch="bab2">● Bab 2</button>
            </div>
            <div class="kpd-vid-grid ${hl(s === 1)}">
              ${filtered.map((v) => `
                <button type="button" class="kpd-vid-card kpd-${v.ch}" data-b-pick="${v.id}">
                  <div class="kpd-vid-thumb">
                    <img src="${v.thumb}" alt="${v.title}" />
                    <span class="kpd-vid-dur">${v.dur}</span>
                  </div>
                  <div class="kpd-vid-meta">
                    <span class="kpd-ch-pill kpd-${v.ch}">${v.chLabel}</span>
                    <strong>${v.title}</strong>
                  </div>
                </button>
              `).join('')}
            </div>
          ` : `
            <div class="kpd-player-box ${hl(s === 2)}">
              <div class="kpd-player-screen">
                <img src="${activeVid.thumb}" alt="${activeVid.title}" />
                <button type="button" class="kpd-play-btn" data-b-action="toggle-play">
                  ${demoState.bPlaying ? '⏸ Jeda Video' : '▶ Main Video'}
                </button>
              </div>
              <div class="kpd-player-bar">
                <span>${activeVid.title}</span>
                <span>${demoState.bPlaying ? 'Sedang dimainkan...' : 'Dijeda'} (${activeVid.dur})</span>
              </div>
            </div>
          `}

          <div class="kpd-panel-foot">
            <button type="button" class="kpd-foot-btn kpd-btn-blue ${hl(s === 4)}" data-b-action="toggle-lock">
              ${demoState.bLocked ? '🔓 Keluar Pandangan' : '🧭 Kunci Pandangan'}
            </button>
            <button type="button" class="kpd-foot-btn kpd-btn-purple ${hl(s === 2)}" data-b-action="toggle-view">🔄 Tukar Video</button>
            <button type="button" class="kpd-foot-btn kpd-btn-red" data-b-action="close-panel">✕ Tutup</button>
          </div>
        </div>

        <div class="kpd-3dof-sim ${hl(s === 4)}">
          <span>Simulasi Arah Peranti (Kiri / Kanan): <strong>${demoState.bYaw}°</strong></span>
          <input type="range" min="-35" max="35" value="${demoState.bYaw}" data-b-yaw ${demoState.bLocked ? '' : 'disabled'} />
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-b-ch]').forEach((b) => b.addEventListener('click', () => {
      demoState.bChapter = b.getAttribute('data-b-ch'); render();
    }));
    stage.querySelectorAll('[data-b-pick]').forEach((b) => b.addEventListener('click', () => {
      demoState.bSelectedVideo = Number(b.getAttribute('data-b-pick'));
      demoState.bView = 'player';
      demoState.bPlaying = true;
      render();
    }));
    stage.querySelectorAll('[data-b-size]').forEach((b) => b.addEventListener('click', () => {
      demoState.bSize = b.getAttribute('data-b-size'); render();
    }));
    stage.querySelector('[data-b-action="toggle-play"]')?.addEventListener('click', () => { demoState.bPlaying = !demoState.bPlaying; render(); });
    stage.querySelector('[data-b-action="toggle-view"]')?.addEventListener('click', () => {
      demoState.bView = demoState.bView === 'library' ? 'player' : 'library'; render();
    });
    stage.querySelector('[data-b-action="toggle-lock"]')?.addEventListener('click', () => {
      demoState.bLocked = !demoState.bLocked;
      if (!demoState.bLocked) demoState.bYaw = 0;
      render();
    });
    stage.querySelector('[data-b-action="close-panel"]')?.addEventListener('click', () => { demoState.bClosed = true; render(); });
    stage.querySelector('[data-b-yaw]')?.addEventListener('input', (e) => {
      demoState.bYaw = Number(e.target.value); render();
    });
  }

  // --------------------------------------------------------------------------
  // BAHAGIAN C — NOTA INTERAKTIF & MOD IMERSIF
  // --------------------------------------------------------------------------
  function renderStageC(stage) {
    const s = activeStepIndex;
    const notes = [
      { id: 'n1', ch: 'bab1', chLabel: 'Bab 1', title: '1.1 Sains & Kehidupan Harian', time: '6 Minit' },
      { id: 'n2', ch: 'bab2', chLabel: 'Bab 2', title: '1. Sel Sebagai Unit Asas Kehidupan', time: '9 Minit' },
      { id: 'n3', ch: 'bab2', chLabel: 'Bab 2', title: '2. Struktur & Organel Sel Haiwan', time: '9 Minit' }
    ];
    const filtered = demoState.cChapter === 'all' ? notes : notes.filter((n) => n.ch === demoState.cChapter);
    const isImmersive = demoState.cSizeMode === 'immersive' || demoState.cScale > 100;
    const panelScaleFactor = demoState.cSizeMode === 'S' ? 0.85 : (demoState.cSizeMode === 'L' ? 1.05 : (demoState.cScale / 100));

    stage.innerHTML = `
      <div class="kpd-device-frame">
        <div class="kpd-viewport-window ${isImmersive ? 'is-immersive-window' : ''}">
          <div class="kpd-ar-panel kpd-panel-nota" style="transform:translate(${demoState.cPanX}px, ${demoState.cPanY}px) scale(${Math.min(1.45, panelScaleFactor)});">
            <div class="kpd-panel-head">
              <span class="kpd-mod-badge kpd-badge-green">📖 2. NOTA INTERAKTIF</span>
              <span class="kpd-status-chip">${demoState.cLocked ? '🔒 Dikunci 360°' : '📍 Mod Normal'}</span>
            </div>

            <div class="kpd-toolbar ${hl(s === 3)}">
              ${['S', 'M', 'L'].map((sz) => `
                <button type="button" class="kpd-sz-btn ${demoState.cSizeMode === sz ? 'is-active-green' : ''}" data-c-size="${sz}">${sz}</button>
              `).join('')}
              <button type="button" class="kpd-sz-btn ${demoState.cSizeMode === 'free' ? 'is-active-green' : ''}" data-c-size="free">Saiz Bebas</button>
              <button type="button" class="kpd-sz-btn ${demoState.cSizeMode === 'immersive' ? 'is-active-green' : ''}" data-c-size="immersive">Mod Imersif</button>
              <button type="button" class="kpd-sz-btn" data-c-action="center">Pusatkan</button>
              <button type="button" class="kpd-sz-btn" data-c-action="reset">Reset</button>
            </div>

            ${isImmersive ? `
              <div class="kpd-imm-bar ${hl(s === 3)}">
                <span>Skala Imersif:</span>
                ${[150, 200, 300].map((sc) => `
                  <button type="button" class="kpd-sz-btn ${demoState.cScale === sc ? 'is-active-green' : ''}" data-c-scale="${sc}">${sc}%</button>
                `).join('')}
              </div>
            ` : ''}

            ${demoState.cView === 'library' ? `
              <div class="kpd-ch-tabs ${hl(s === 0)}">
                <button type="button" class="kpd-ch-tab ${demoState.cChapter === 'all' ? 'is-all' : ''}" data-c-ch="all">Semua (3)</button>
                <button type="button" class="kpd-ch-tab is-bab1 ${demoState.cChapter === 'bab1' ? 'is-active' : ''}" data-c-ch="bab1">● Bab 1</button>
                <button type="button" class="kpd-ch-tab is-bab2 ${demoState.cChapter === 'bab2' ? 'is-active' : ''}" data-c-ch="bab2">● Bab 2</button>
              </div>
              <div class="kpd-note-list ${hl(s === 1)}">
                ${filtered.map((n) => `
                  <button type="button" class="kpd-note-card kpd-${n.ch}" data-c-open="${n.id}">
                    <span class="kpd-ch-pill kpd-${n.ch}">${n.chLabel}</span>
                    <strong>${n.title}</strong>
                    <span class="kpd-muted">${n.time}</span>
                  </button>
                `).join('')}
              </div>
            ` : `
              <div class="kpd-pdf-bar ${hl(s === 2)}">
                <button type="button" class="kpd-sz-btn" data-c-page="-1">‹ Sebelum</button>
                <strong>Halaman ${demoState.cPage} / 6</strong>
                <button type="button" class="kpd-sz-btn is-active-green" data-c-page="1">Seterusnya ›</button>
                <button type="button" class="kpd-sz-btn" data-c-zoom="-15">−</button>
                <span>${demoState.cZoom}%</span>
                <button type="button" class="kpd-sz-btn" data-c-zoom="15">+</button>
              </div>
              <div class="kpd-pdf-sheet" style="font-size:${Math.round(11 * (demoState.cZoom / 100))}px;">
                <strong>Slaid ${demoState.cPage}: Struktur Sel Hidup</strong>
                <p>Sel ialah unit asas hidupan. Zum PDF membesarkan teks dokumen tanpa mengubah saiz panel AR.</p>
                ${demoState.cSizeMode === 'free' ? '<div class="kpd-resize-cue">↘ Tarik sisi/bucu untuk besarkan panel secara bebas</div>' : ''}
              </div>
            `}

            <div class="kpd-panel-foot">
              <button type="button" class="kpd-foot-btn kpd-btn-blue ${hl(s === 4)}" data-c-action="toggle-lock">
                ${demoState.cLocked ? '🔓 Keluar Pandangan' : '🧭 Kunci Pandangan'}
              </button>
              <button type="button" class="kpd-foot-btn kpd-btn-purple ${hl(s === 1)}" data-c-action="toggle-view">🔄 Tukar Nota</button>
            </div>
          </div>
        </div>

        <div class="kpd-3dof-sim ${hl(s === 3 || s === 4)}">
          <span>Teroka Panel Besar (Gerak Peranti):</span>
          <div class="kpd-pan-btns">
            <button type="button" class="kpd-sz-btn" data-c-pan="left">← Kiri</button>
            <button type="button" class="kpd-sz-btn" data-c-pan="up">↑ Atas</button>
            <button type="button" class="kpd-sz-btn" data-c-pan="center">◎ Tengah</button>
            <button type="button" class="kpd-sz-btn" data-c-pan="down">↓ Bawah</button>
            <button type="button" class="kpd-sz-btn" data-c-pan="right">Kanan →</button>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-c-ch]').forEach((b) => b.addEventListener('click', () => { demoState.cChapter = b.getAttribute('data-c-ch'); render(); }));
    stage.querySelectorAll('[data-c-open]').forEach((b) => b.addEventListener('click', () => { demoState.cView = 'reader'; render(); }));
    stage.querySelectorAll('[data-c-size]').forEach((b) => b.addEventListener('click', () => {
      const mode = b.getAttribute('data-c-size');
      demoState.cSizeMode = mode;
      demoState.cScale = mode === 'immersive' ? 200 : (mode === 'free' ? 130 : 100);
      if (demoState.cScale === 100) { demoState.cPanX = 0; demoState.cPanY = 0; }
      render();
    }));
    stage.querySelectorAll('[data-c-scale]').forEach((b) => b.addEventListener('click', () => {
      demoState.cSizeMode = 'immersive';
      demoState.cScale = Number(b.getAttribute('data-c-scale'));
      render();
    }));
    stage.querySelectorAll('[data-c-page]').forEach((b) => b.addEventListener('click', () => {
      demoState.cPage = Math.max(1, Math.min(6, demoState.cPage + Number(b.getAttribute('data-c-page'))));
      render();
    }));
    stage.querySelectorAll('[data-c-zoom]').forEach((b) => b.addEventListener('click', () => {
      demoState.cZoom = Math.max(70, Math.min(160, demoState.cZoom + Number(b.getAttribute('data-c-zoom'))));
      render();
    }));
    stage.querySelector('[data-c-action="center"]')?.addEventListener('click', () => { demoState.cPanX = 0; demoState.cPanY = 0; render(); });
    stage.querySelector('[data-c-action="reset"]')?.addEventListener('click', () => {
      demoState.cSizeMode = 'M'; demoState.cScale = 100; demoState.cPanX = 0; demoState.cPanY = 0; render();
    });
    stage.querySelector('[data-c-action="toggle-lock"]')?.addEventListener('click', () => { demoState.cLocked = !demoState.cLocked; render(); });
    stage.querySelector('[data-c-action="toggle-view"]')?.addEventListener('click', () => {
      demoState.cView = demoState.cView === 'library' ? 'reader' : 'library'; render();
    });
    stage.querySelectorAll('[data-c-pan]').forEach((b) => b.addEventListener('click', () => {
      const dir = b.getAttribute('data-c-pan');
      if (dir === 'left') demoState.cPanX = 55;
      else if (dir === 'right') demoState.cPanX = -55;
      else if (dir === 'up') demoState.cPanY = 45;
      else if (dir === 'down') demoState.cPanY = -45;
      else { demoState.cPanX = 0; demoState.cPanY = 0; }
      render();
    }));
  }

  // --------------------------------------------------------------------------
  // BAHAGIAN D — SEL HAIWAN & SEL TUMBUHAN 3D
  // --------------------------------------------------------------------------
  function renderStageD(stage) {
    const s = activeStepIndex;
    const isPlant = demoState.dCell === 'plant';
    const isLocked = isPlant ? demoState.dPlantLocked : demoState.dAnimalLocked;
    const orgData = isPlant
      ? {
          kloroplas: { name: 'Kloroplas', x: 64, y: 46, desc: 'Menyerap tenaga cahaya untuk proses fotosintesis dalam sel tumbuhan.' },
          dinding: { name: 'Dinding Sel', x: 24, y: 52, desc: 'Memberi bentuk tetap dan sokongan mekanikal kepada sel tumbuhan.' }
        }
      : {
          nukleus: { name: 'Nukleus', x: 50, y: 42, desc: 'Mengawal semua aktiviti sel dan menyimpan maklumat genetik (DNA).' },
          mitokondria: { name: 'Mitokondria', x: 68, y: 58, desc: 'Menghasilkan tenaga melalui respirasi sel.' }
        };
    const orgKeys = Object.keys(orgData);
    const activeOrg = orgData[demoState.dOrganelle] || orgData[orgKeys[0]];

    stage.innerHTML = `
      <div class="kpd-device-frame">
        <div class="kpd-cell-viewport ${isPlant ? 'is-plant' : 'is-animal'}">
          <div class="kpd-cell-preview" style="transform:translateX(${Math.round(-demoState.dYaw * 1.2)}px);">
            <div class="kpd-cell-img-stage">
              <img src="${isPlant ? 'assets/manual/09_sel_tumbuhan_3d.webp' : 'assets/manual/08_sel_haiwan_3d.webp'}" alt="${isPlant ? 'Model 3D Sel Tumbuhan' : 'Model 3D Sel Haiwan'}" />
              <span class="kpd-org-pin" style="left:${activeOrg.x}%;top:${activeOrg.y}%;" aria-hidden="true">
                <span class="kpd-org-pin-label">${activeOrg.name}</span>
              </span>
            </div>
            <div class="kpd-org-hotspots ${hl(s === 1)}">
              ${orgKeys.map((k) => `
                <button type="button" class="kpd-org-pill ${demoState.dOrganelle === k ? 'is-selected' : ''}" data-d-org="${k}">
                  🔬 ${orgData[k].name}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="kpd-org-card ${hl(s === 1)}">
            <strong>${activeOrg.name}</strong>
            <span>${activeOrg.desc}</span>
          </div>

          <div class="kpd-cell-dock ${isPlant ? 'dock-green' : 'dock-blue'} ${hl(s === 0 || s === 2 || s === 3)}">
            <div class="kpd-dock-top">
              <span class="kpd-dock-status">
                SEDANG MENGAWAL: <strong>${isPlant ? '🟢 Sel Tumbuhan' : '🔵 Sel Haiwan'}</strong>
                (${isLocked ? '🔒 Dikunci' : '📍 Ikut Kad'})
              </span>
              <div class="kpd-dock-switch ${hl(s === 0 || s === 3)}">
                <button type="button" class="kpd-sw-btn ${!isPlant ? 'is-blue' : ''}" data-d-cell="animal">Sel Haiwan</button>
                <button type="button" class="kpd-sw-btn ${isPlant ? 'is-green' : ''}" data-d-cell="plant">Sel Tumbuhan</button>
              </div>
            </div>
            <div class="kpd-dock-actions">
              <button type="button" class="kpd-dock-btn ${hl(s === 2)}" data-d-action="reposition">
                ${demoState.dRepositioning ? '📍 Letak di Arah Ini' : '🧭 Alih Arah (Gerak Peranti)'}
              </button>
              <button type="button" class="kpd-dock-btn kpd-dock-pri ${hl(s === 2 || s === 3)}" data-d-action="toggle-lock">
                ${isLocked ? '🔓 Keluar Pandangan' : '🔒 Kunci Pandangan'}
              </button>
            </div>
          </div>
        </div>

        <div class="kpd-3dof-sim ${hl(s === 2)}">
          <span>${demoState.dRepositioning ? 'Alih Arah Aktif — halakan peranti ke arah baharu (tanpa seret jari):' : 'Simulasi Pusingan Peranti 360°:'} <strong>${demoState.dYaw}°</strong></span>
          <input type="range" min="-45" max="45" value="${demoState.dYaw}" data-d-yaw />
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-d-cell]').forEach((b) => b.addEventListener('click', () => {
      demoState.dCell = b.getAttribute('data-d-cell');
      demoState.dOrganelle = demoState.dCell === 'plant' ? 'kloroplas' : 'nukleus';
      render();
    }));
    stage.querySelectorAll('[data-d-org]').forEach((b) => b.addEventListener('click', () => {
      demoState.dOrganelle = b.getAttribute('data-d-org'); render();
    }));
    stage.querySelector('[data-d-action="reposition"]')?.addEventListener('click', () => {
      if (!demoState.dRepositioning) {
        demoState.dRepositioning = true;
      } else {
        demoState.dRepositioning = false;
        if (isPlant) demoState.dPlantLocked = true; else demoState.dAnimalLocked = true;
      }
      render();
    });
    stage.querySelector('[data-d-action="toggle-lock"]')?.addEventListener('click', () => {
      if (isPlant) demoState.dPlantLocked = !demoState.dPlantLocked;
      else demoState.dAnimalLocked = !demoState.dAnimalLocked;
      demoState.dRepositioning = false;
      render();
    });
    stage.querySelector('[data-d-yaw]')?.addEventListener('input', (e) => {
      demoState.dYaw = Number(e.target.value); render();
    });
  }

  // --------------------------------------------------------------------------
  // BAHAGIAN E — PEMBELAJARAN PELBAGAI MODUL (4 MODUL SERENTAK)
  // --------------------------------------------------------------------------
  function renderStageE(stage) {
    const s = activeStepIndex;
    const mods = [
      { key: 'video', label: '1. Video', angle: -60, color: '#EA580C', img: 'assets/manual/02_video_pustaka_bab.webp' },
      { key: 'nota', label: '2. Nota', angle: 0, color: '#16794C', img: 'assets/manual/05_nota_bacaan_pdf.webp' },
      { key: 'animal', label: '3. Sel Haiwan', angle: 55, color: '#2563EB', img: 'assets/manual/08_sel_haiwan_3d.webp' },
      { key: 'plant', label: '4. Sel Tumbuhan', angle: 110, color: '#059669', img: 'assets/manual/09_sel_tumbuhan_3d.webp' }
    ];
    const activeCount = mods.filter((m) => demoState.eActive[m.key]).length;

    stage.innerHTML = `
      <div class="kpd-device-frame">
        <div class="kpd-multi-bar ${hl(s === 2)}">
          <span class="kpd-count-badge">${activeCount} Modul Aktif</span>
          <div class="kpd-mod-chips">
            ${mods.map((m) => `
              <button type="button" class="kpd-e-chip ${demoState.eActive[m.key] ? 'is-on' : ''} ${demoState.eSelected === m.key ? 'is-sel' : ''}" style="--ec:${m.color}" data-e-toggle="${m.key}">
                ${m.label} ${demoState.eActive[m.key] ? (demoState.eLocked[m.key] ? '🔒' : '📍') : '+'}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="kpd-panorama ${hl(s === 0 || s === 1)}">
          <div class="kpd-pano-track" style="transform:translateX(${Math.round(-demoState.eViewAngle * 1.15)}px);">
            ${mods.map((m) => `
              <div class="kpd-pano-card ${demoState.eActive[m.key] ? 'is-visible' : 'is-dim'} ${demoState.eSelected === m.key ? 'is-focused' : ''}" style="border-color:${m.color};" data-e-select="${m.key}">
                <div class="kpd-pano-thumb">
                  <img src="${m.img}" alt="${m.label}" />
                  <span class="kpd-pano-angle-pill">${m.angle}°</span>
                </div>
                <strong>${m.label}</strong>
                <span>${demoState.eActive[m.key] ? (demoState.eLocked[m.key] ? '🔒 Dikunci Bebas' : '📍 Aktif') : 'Belum diimbas'}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="kpd-3dof-sim ${hl(s === 2)}">
          <span>Pusing Peranti 360° untuk Lihat Semua Modul: <strong>${demoState.eViewAngle}°</strong></span>
          <input type="range" min="-80" max="120" value="${demoState.eViewAngle}" data-e-angle />
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-e-toggle]').forEach((b) => b.addEventListener('click', () => {
      const k = b.getAttribute('data-e-toggle');
      demoState.eActive[k] = !demoState.eActive[k];
      demoState.eLocked[k] = demoState.eActive[k];
      demoState.eSelected = k;
      render();
    }));
    stage.querySelectorAll('[data-e-select]').forEach((b) => b.addEventListener('click', () => {
      const k = b.getAttribute('data-e-select');
      demoState.eActive[k] = true;
      demoState.eLocked[k] = true;
      demoState.eSelected = k;
      render();
    }));
    stage.querySelector('[data-e-angle]')?.addEventListener('input', (e) => {
      demoState.eViewAngle = Number(e.target.value); render();
    });
  }

  function render() {
    if (!overlayEl || !activeTourId) return;
    const cfg = getTourConfig(activeTourId);
    const meta = SECTION_META[activeTourId] || SECTION_META.kotak_arselnel;
    if (!cfg || !cfg.steps || cfg.steps.length === 0) return;

    const total = cfg.steps.length;
    const step = cfg.steps[activeStepIndex] || cfg.steps[0];
    const humanIdx = activeStepIndex + 1;
    const pct = Math.round((humanIdx / total) * 100);

    const pill = overlayEl.querySelector('#kp-demo-section-pill');
    pill.textContent = `BAHAGIAN ${meta.code} • ${meta.badge}`;
    pill.style.background = `${meta.accent}18`;
    pill.style.color = meta.accent;

    overlayEl.querySelector('#kp-demo-counter').textContent = `${humanIdx}/${total}`;
    const fill = overlayEl.querySelector('#kp-demo-progress-fill');
    fill.style.width = `${pct}%`;
    fill.style.background = meta.accent;

    overlayEl.querySelector('#kp-demo-title').textContent = step.title;
    overlayEl.querySelector('#kp-demo-desc').textContent = step.desc;

    const tipBox = overlayEl.querySelector('#kp-demo-tip');
    const tipText = overlayEl.querySelector('#kp-demo-tip-text');
    if (step.tip) {
      tipBox.style.display = 'flex';
      tipBox.style.borderLeftColor = meta.accent;
      tipText.innerHTML = `<strong>Tip Saintis Muda:</strong> ${step.tip}`;
    } else {
      tipBox.style.display = 'none';
    }

    const prevBtn = overlayEl.querySelector('#kp-demo-btn-prev');
    prevBtn.disabled = activeStepIndex === 0;

    const nextBtn = overlayEl.querySelector('#kp-demo-btn-next');
    nextBtn.style.background = meta.accent;
    if (activeStepIndex === total - 1) {
      nextBtn.textContent = `${step.finishText || 'Faham!'} ✓`;
    } else {
      nextBtn.textContent = 'Seterusnya →';
    }

    const stage = overlayEl.querySelector('#kp-demo-stage');
    if (activeTourId === 'kotak_arselnel') renderStageA(stage);
    else if (activeTourId === 'kotak_video') renderStageB(stage);
    else if (activeTourId === 'kotak_nota') renderStageC(stage);
    else if (activeTourId === 'kotak_sel3d') renderStageD(stage);
    else if (activeTourId === 'kotak_pelbagai_modul') renderStageE(stage);
  }

  function startDemo(tourId, returnCallback) {
    const cfg = getTourConfig(tourId);
    if (!cfg) return false;

    // Close any legacy live-spotlight tour so zero overlapping overlays ever occur
    const tourMgr = global.ArselnelTour || global.__ARSELNEL_TOUR__;
    if (tourMgr && typeof tourMgr.closeTour === 'function') {
      tourMgr.closeTour();
    }

    activeTourId = tourId;
    activeStepIndex = 0;
    onReturnToMenu = typeof returnCallback === 'function' ? returnCallback : null;
    resetDemoState();
    applyStepDefaults();

    const el = ensureOverlay();
    const st = getTourState(tourId);
    el.querySelector('#kp-demo-dont-show-cb').checked = Boolean(st.dontShowAgain);
    el.classList.remove('hidden');
    render();
    return true;
  }

  function closeDemo(markCompleted) {
    if (!overlayEl || !activeTourId) return;
    const finishedId = activeTourId;
    const cb = overlayEl.querySelector('#kp-demo-dont-show-cb');
    const dontShow = cb ? Boolean(cb.checked) : false;

    if (markCompleted) {
      saveTourState(finishedId, { completed: true, dontShowAgain: dontShow });
    } else {
      // Only persist dontShowAgain if checked; NEVER mark completed on skip/close
      saveTourState(finishedId, { dontShowAgain: dontShow });
    }

    overlayEl.classList.add('hidden');
    overlayEl.querySelector('#kp-demo-stage').innerHTML = '';
    activeTourId = null;
    activeStepIndex = 0;

    if (onReturnToMenu) {
      const cbReturn = onReturnToMenu;
      onReturnToMenu = null;
      cbReturn();
    }
  }

  global.KotakPanduanDemo = {
    startDemo,
    closeDemo,
    isOpen: () => Boolean(overlayEl && !overlayEl.classList.contains('hidden')),
    getActiveTourId: () => activeTourId,
    getState: () => ({ ...demoState })
  };
})(window);
