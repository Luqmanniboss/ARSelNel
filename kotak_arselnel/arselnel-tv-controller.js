/**
 * ARSelNel Phase 4.3.1 — ARSELNEL TV Dual Natural-Image Video Target Controller
 *
 * Turns two printed natural-image video thumbnails (Target 0 = Video 01, Target 2 = Video 02)
 * into independent, perspective-aligned AR television screens that open directly in Focus Mode.
 *
 * Technical Transparency:
 * - Video 01 (i9tUHVUb7zs) & Video 02 (Rji_upVpeAM) are hosted on YouTube.
 * - Because YouTube iframes cannot legally or technically be bound as WebGL THREE.VideoTexture,
 *   perspective-correct alignment is achieved by projecting MindAR's tracked 16:9 target plane
 *   corners via Three.js camera MVP matrices and applying an exact 2D projective homography
 *   (CSS `matrix3d(...)`) to each target's dedicated screen container.
 */
(function (global) {
  'use strict';

  const TRACKING_LOSS_GRACE_MS = 900;
  const PLANE_BASE_W = 640;
  const PLANE_BASE_H = 360; // Exact 16:9
  const TARGET_ASPECT = 16 / 9;

  // Phase 4.3.1.2 — Synchronised 5-State Scanning UI State Machine
  const TV_SCAN_STATES = Object.freeze({
    SEARCHING: 'SEARCHING',                           // State A: No target detected, legacy scanner visible
    VIDEO_DETECTED_LOADING: 'VIDEO_DETECTED_LOADING', // State B: Video target found & loading (scanner hidden, thumbnail visible)
    VIDEO_FOCUS_ACTIVE: 'VIDEO_FOCUS_ACTIVE',         // State C: Active ARSELNEL TV Focus Mode (clean UI + compact HUD)
    TEMP_TRACKING_LOSS: 'TEMP_TRACKING_LOSS',         // State D: Brief tracking loss within grace window (no scanner flicker)
    CONFIRMED_TRACKING_LOSS: 'CONFIRMED_TRACKING_LOSS'// State E: Grace expired; restore scanner only if no other AR module active
  });

  // Authoritative explicit Target Index -> Stable Content ID Registry (never relies on catalogue order or titles)
  const TV_TARGET_REGISTRY = Object.freeze({
    0: Object.freeze({
      targetIndex: 0,
      slotId: 'video-01',
      videoId: 'vid_1792767977048',
      youtubeId: 'i9tUHVUb7zs',
      title: 'Tingkatan 1 | Bab 2 | Sel Haiwan & Sel Tumbuhan',
      embedUrl: 'https://www.youtube.com/embed/i9tUHVUb7zs',
      aspectRatio: TARGET_ASPECT
    }),
    2: Object.freeze({
      targetIndex: 2,
      slotId: 'video-02',
      videoId: 'vid_1792768015582',
      youtubeId: 'Rji_upVpeAM',
      title: 'Lagu Tentang Tingkatan 1 Bab 2 : Sel Haiwan & Sel Tumbuhan',
      embedUrl: 'https://www.youtube.com/embed/Rji_upVpeAM',
      aspectRatio: TARGET_ASPECT
    })
  });

  function isEn() {
    try {
      if (global.ArselnelI18n && typeof global.ArselnelI18n.getLang === 'function') {
        return global.ArselnelI18n.getLang() === 'en';
      }
      return localStorage.getItem('arselnel_lang') === 'en';
    } catch (_) {
      return false;
    }
  }

  /**
   * Solve exact 2D projective homography mapping rectangle (0,0)-(W,H) to 4 screen corners
   * [TL, TR, BR, BL] and return a CSS `matrix3d(...)` string.
   */
  function solveHomographyMatrix3d(w, h, dst) {
    if (!dst || dst.length !== 4) return null;
    const src = [[0, 0], [w, 0], [w, h], [0, h]];
    const A = [];
    const B = [];
    for (let i = 0; i < 4; i++) {
      const [xs, ys] = src[i];
      const [xd, yd] = dst[i];
      if (!Number.isFinite(xd) || !Number.isFinite(yd)) return null;
      A.push([xs, ys, 1, 0, 0, 0, -xs * xd, -ys * xd]);
      B.push(xd);
      A.push([0, 0, 0, xs, ys, 1, -xs * yd, -ys * yd]);
      B.push(yd);
    }

    // 8x8 Gaussian elimination with partial pivoting
    const n = 8;
    const M = A.map((row, idx) => row.concat([B[idx]]));
    for (let col = 0; col < n; col++) {
      let maxRow = col;
      let maxVal = Math.abs(M[col][col]);
      for (let r = col + 1; r < n; r++) {
        const v = Math.abs(M[r][col]);
        if (v > maxVal) { maxVal = v; maxRow = r; }
      }
      if (maxVal < 1e-9) return null;
      if (maxRow !== col) {
        const tmp = M[col]; M[col] = M[maxRow]; M[maxRow] = tmp;
      }
      const pivot = M[col][col];
      for (let c = col; c <= n; c++) M[col][c] /= pivot;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = M[r][col];
        if (factor === 0) continue;
        for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
      }
    }

    const h11 = M[0][n], h12 = M[1][n], h13 = M[2][n];
    const h21 = M[3][n], h22 = M[4][n], h23 = M[5][n];
    const h31 = M[6][n], h32 = M[7][n], h33 = 1;

    // CSS matrix3d is column-major 4x4
    const vals = [
      h11, h21, 0, h31,
      h12, h22, 0, h32,
      0,   0,   1, 0,
      h13, h23, 0, h33
    ];
    if (vals.some((v) => !Number.isFinite(v))) return null;
    return `matrix3d(${vals.map((v) => v.toFixed(6)).join(',')})`;
  }

  class ArselnelTVController {
    constructor() {
      this.slots = new Map();
      this.stageEl = null;
      this.hudEl = null;
      this.activeAudioTarget = null;
      this.lastInteractedTarget = null;
      this.scanUIState = TV_SCAN_STATES.SEARCHING;
      this.loadingPillEl = null;
      this.rafId = null;
      this._initialized = false;
      this._listenersBound = false;
    }

    init() {
      if (this._initialized) return;
      this._initialized = true;

      Object.keys(TV_TARGET_REGISTRY).forEach((k) => {
        const idx = Number(k);
        const cfg = TV_TARGET_REGISTRY[idx];
        this.slots.set(idx, {
          targetIndex: idx,
          config: cfg,
          video: null,
          anchor: null,
          planeEl: null,
          iframeEl: null,
          tapFallbackEl: null,
          focusMode: true,          // Automatic Focus Mode by default!
          immersiveMode: false,
          tracking: false,
          visible: false,
          ready: false,
          hasRevealedOnce: false,
          muted: true,              // Muted inline autoplay for iOS Safari & Android Chrome compatibility
          playing: false,
          autoplayBlocked: false,
          currentTime: 0,
          lostTimer: null,
          smoothedCorners: null,
          lastMatrix3d: null,
          error: null
        });
      });

      this._ensureStageDOM();
      this._bindGlobalListeners();
      this._startPerspectiveLoop();
    }

    _ensureStageDOM() {
      if (typeof document === 'undefined' || !document.body) return;
      if (!this.stageEl) {
        let stage = document.getElementById('arselnel-tv-stage');
        if (!stage) {
          stage = document.createElement('div');
          stage.id = 'arselnel-tv-stage';
          stage.className = 'arselnel-tv-stage';
          stage.setAttribute('aria-label', 'ARSELNEL TV Spatial Video Stage');
          document.body.appendChild(stage);
        }
        this.stageEl = stage;
      }

      if (!this.loadingPillEl) {
        let pill = document.getElementById('arselnel-tv-loading-pill');
        if (!pill) {
          pill = document.createElement('div');
          pill.id = 'arselnel-tv-loading-pill';
          pill.className = 'arselnel-tv-loading-pill hidden';
          pill.setAttribute('role', 'status');
          pill.setAttribute('aria-live', 'polite');
          pill.innerHTML = `<span class="ars-tv-load-dot" aria-hidden="true"></span><span id="ars-tv-load-text">Memuatkan ARSELNEL TV…</span>`;
          document.body.appendChild(pill);
        }
        this.loadingPillEl = pill;
      }

      if (!this.hudEl) {
        let hud = document.getElementById('arselnel-tv-hud');
        if (!hud) {
          hud = document.createElement('div');
          hud.id = 'arselnel-tv-hud';
          hud.className = 'arselnel-tv-hud hidden';
          hud.setAttribute('role', 'toolbar');
          hud.setAttribute('aria-label', 'Kawalan ARSELNEL TV');
          hud.innerHTML = `
            <div class="ars-tv-hud-single" id="ars-tv-hud-single">
              <span class="ars-tv-badge" id="ars-tv-active-badge">ARSELNEL TV</span>
              <button type="button" class="ars-tv-btn ars-tv-btn-sound" id="ars-tv-btn-mute">
                <span class="material-symbols-outlined" id="ars-tv-mute-icon" aria-hidden="true">volume_off</span>
                <span id="ars-tv-mute-label">Buka Bunyi</span>
              </button>
              <button type="button" class="ars-tv-btn ars-tv-btn-controls" id="ars-tv-btn-exit-focus">
                <span class="material-symbols-outlined" aria-hidden="true">tune</span>
                <span id="ars-tv-controls-label">Papar Kawalan</span>
              </button>
            </div>
            <div class="ars-tv-hud-dual hidden" id="ars-tv-hud-dual">
              <span class="ars-tv-badge ars-tv-dual-badge" id="ars-tv-dual-badge">ARSELNEL TV • 2 AKTIF</span>
              <div class="ars-tv-dual-row">
                <div class="ars-tv-dual-group" data-tv-group="0">
                  <span class="ars-tv-chip-label">TV 01</span>
                  <button type="button" class="ars-tv-mini-btn" id="ars-tv-01-play" aria-label="Main atau jeda TV 01" title="Main / Jeda TV 01">
                    <span class="material-symbols-outlined" id="ars-tv-01-play-icon" aria-hidden="true">pause</span>
                  </button>
                  <button type="button" class="ars-tv-mini-btn ars-tv-mini-sound" id="ars-tv-01-mute" aria-label="Bunyi TV 01" title="Bunyi TV 01">
                    <span class="material-symbols-outlined" id="ars-tv-01-mute-icon" aria-hidden="true">volume_off</span>
                  </button>
                  <button type="button" class="ars-tv-mini-btn" id="ars-tv-01-ctrl" aria-label="Kawalan TV 01" title="Papar Kawalan TV 01">
                    <span class="material-symbols-outlined" aria-hidden="true">tune</span>
                  </button>
                </div>
                <div class="ars-tv-dual-group" data-tv-group="2">
                  <span class="ars-tv-chip-label">TV 02</span>
                  <button type="button" class="ars-tv-mini-btn" id="ars-tv-02-play" aria-label="Main atau jeda TV 02" title="Main / Jeda TV 02">
                    <span class="material-symbols-outlined" id="ars-tv-02-play-icon" aria-hidden="true">pause</span>
                  </button>
                  <button type="button" class="ars-tv-mini-btn ars-tv-mini-sound" id="ars-tv-02-mute" aria-label="Bunyi TV 02" title="Bunyi TV 02">
                    <span class="material-symbols-outlined" id="ars-tv-02-mute-icon" aria-hidden="true">volume_off</span>
                  </button>
                  <button type="button" class="ars-tv-mini-btn" id="ars-tv-02-ctrl" aria-label="Kawalan TV 02" title="Papar Kawalan TV 02">
                    <span class="material-symbols-outlined" aria-hidden="true">tune</span>
                  </button>
                </div>
              </div>
            </div>
          `;
          document.body.appendChild(hud);
        }
        this.hudEl = hud;

        const muteBtn = document.getElementById('ars-tv-btn-mute');
        if (muteBtn && !muteBtn.dataset.arsBound) {
          muteBtn.dataset.arsBound = '1';
          muteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetIdx = this.lastInteractedTarget !== null ? this.lastInteractedTarget : this._getFirstVisibleTarget();
            if (targetIdx !== null) this.toggleMute(targetIdx);
          });
        }

        const exitBtn = document.getElementById('ars-tv-btn-exit-focus');
        if (exitBtn && !exitBtn.dataset.arsBound) {
          exitBtn.dataset.arsBound = '1';
          exitBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetIdx = this.lastInteractedTarget !== null ? this.lastInteractedTarget : this._getFirstVisibleTarget();
            if (targetIdx !== null) this.exitTVFocusToStandardPanel(targetIdx);
          });
        }

        // Phase 4.3.1.3 — Independent Dual-HUD Button Bindings (TV 01 = Target 0, TV 02 = Target 2)
        const bindDual = (id, fn) => {
          const el = document.getElementById(id);
          if (el && !el.dataset.arsBound) {
            el.dataset.arsBound = '1';
            el.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
          }
        };
        bindDual('ars-tv-01-play', () => this.togglePlay(0));
        bindDual('ars-tv-01-mute', () => this.toggleMute(0));
        bindDual('ars-tv-01-ctrl', () => this.exitTVFocusToStandardPanel(0));
        bindDual('ars-tv-02-play', () => this.togglePlay(2));
        bindDual('ars-tv-02-mute', () => this.toggleMute(2));
        bindDual('ars-tv-02-ctrl', () => this.exitTVFocusToStandardPanel(2));
      }
    }

    _bindGlobalListeners() {
      if (this._listenersBound || typeof window === 'undefined') return;
      this._listenersBound = true;

      // YouTube IFrame API postMessage state & time tracking (per-iframe!)
      window.addEventListener('message', (event) => {
        if (!event || !event.data) return;
        let payload = event.data;
        if (typeof payload === 'string') {
          if (!payload.startsWith('{')) return;
          try { payload = JSON.parse(payload); } catch (_) { return; }
        }
        if (!payload || typeof payload !== 'object') return;

        // Match message to its exact slot via iframe contentWindow or payload.id
        let matchedSlot = null;
        this.slots.forEach((slot) => {
          if (slot.iframeEl && (
            (event.source && slot.iframeEl.contentWindow === event.source) ||
            (payload.id && payload.id === slot.iframeEl.id)
          )) {
            matchedSlot = slot;
          }
        });
        if (!matchedSlot) return;

        if (payload.event === 'onReady') {
          matchedSlot.ready = true;
          this._revealSlotSmoothly(matchedSlot);
        }
        if (payload.event === 'infoDelivery' && payload.info) {
          if (typeof payload.info.currentTime === 'number' && Number.isFinite(payload.info.currentTime)) {
            // Guard against YouTube iframe init/buffering race emitting currentTime:0 during grace/pause
            if (payload.info.currentTime > 0 || matchedSlot.currentTime === 0 || payload.info.playerState === 0) {
              matchedSlot.currentTime = payload.info.currentTime;
            }
          }
          if (typeof payload.info.playerState === 'number') {
            this._handlePlayerState(matchedSlot, payload.info.playerState);
          }
        }
        if (payload.event === 'onStateChange' && typeof payload.info === 'number') {
          this._handlePlayerState(matchedSlot, payload.info);
        }
      });

      const refreshLang = () => this._syncHUD();
      window.addEventListener('arselnel:languageChanged', refreshLang);
      if (global.ArselnelI18n && typeof global.ArselnelI18n.onChange === 'function') {
        global.ArselnelI18n.onChange(refreshLang);
      }

      // Reset corner smoothing on portrait <-> landscape, resize, and iOS Safari visualViewport changes
      const resetSmoothing = () => {
        this.slots.forEach((slot) => {
          slot.smoothedCorners = null;
          slot.lastMatrix3d = null;
          if (slot.tracking && slot.focusMode && slot.planeEl) {
            this._updateSlotPerspective(slot);
          }
        });
      };
      window.addEventListener('resize', resetSmoothing);
      window.addEventListener('orientationchange', () => setTimeout(resetSmoothing, 120));
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', resetSmoothing);
        window.visualViewport.addEventListener('scroll', resetSmoothing);
      }

      window.addEventListener('beforeunload', () => this.disposeAll());
    }

    _handlePlayerState(slot, stateCode) {
      // YouTube PlayerState: 1 = PLAYING, 2 = PAUSED, 3 = BUFFERING
      if (stateCode === 1) {
        slot.playing = true;
        slot.autoplayBlocked = false;
        slot.ready = true;
        if (slot.tapFallbackEl) slot.tapFallbackEl.classList.add('hidden');
        this._revealSlotSmoothly(slot);
      } else if (stateCode === 2) {
        slot.playing = false;
      }
    }

    resolveVideoForTarget(targetIndex) {
      const cfg = TV_TARGET_REGISTRY[targetIndex];
      if (!cfg) return null;

      const K = global.KotakARSELNEL;
      const list = (K && K.ARState && Array.isArray(K.ARState.videos)) ? K.ARState.videos : [];
      // 1. Exact stable content ID match
      let found = list.find((v) => v && v.id === cfg.videoId);
      // 2. Fallback: exact YouTube video ID match in URL (never catalogue position or title!)
      if (!found) {
        found = list.find((v) => v && typeof v.url === 'string' && v.url.includes(cfg.youtubeId));
      }
      if (found) return found;

      // 3. Explicit authoritative registry fallback (works even offline / before CMS resolves)
      return {
        id: cfg.videoId,
        title: cfg.title,
        category: 'Biologi Sel',
        url: cfg.embedUrl,
        instructor: 'Cikgu Sains ARSelNel'
      };
    }

    _postYouTubeCommand(slot, func, args = []) {
      if (!slot || !slot.iframeEl || !slot.iframeEl.contentWindow) return;
      try {
        slot.iframeEl.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func, args }),
          '*'
        );
      } catch (_) {}
    }

    _ensureSlotPlane(slot) {
      this._ensureStageDOM();
      if (slot.planeEl) return slot.planeEl;

      const plane = document.createElement('div');
      plane.id = `arselnel-tv-plane-${slot.targetIndex}`;
      plane.className = 'arselnel-tv-plane';
      plane.setAttribute('data-tv-target', String(slot.targetIndex));
      plane.setAttribute('data-tv-video-id', slot.config.videoId);
      plane.style.width = `${PLANE_BASE_W}px`;
      plane.style.height = `${PLANE_BASE_H}px`;
      plane.style.opacity = '0';
      plane.style.pointerEvents = 'none';

      const video = this.resolveVideoForTarget(slot.targetIndex);
      slot.video = video;

      const iframe = document.createElement('iframe');
      iframe.id = `arselnel-tv-iframe-${slot.targetIndex}`;
      iframe.className = 'arselnel-tv-iframe';
      const baseEmbed = (global.CMSAdapter && typeof global.CMSAdapter.normalizeVideoUrl === 'function' && video && video.url)
        ? global.CMSAdapter.normalizeVideoUrl(video.url)
        : slot.config.embedUrl;
      iframe.src = `${baseEmbed}?autoplay=1&mute=1&playsinline=1&enablejsapi=1&rel=0&modestbranding=1&controls=1`;
      iframe.title = video ? video.title : slot.config.title;
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('playsinline', '');

      iframe.addEventListener('load', () => {
        slot.ready = true;
        try {
          if (iframe.contentWindow) {
            iframe.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: iframe.id }), '*');
            iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), '*');
            iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onReady'] }), '*');
          }
        } catch (_) {}
        // Seamless transition once iframe document & first frame are ready (avoids white/black flash)
        setTimeout(() => {
          if (slot.tracking && slot.focusMode && !slot.visible) {
            this._revealSlotSmoothly(slot);
          }
        }, 260);
      });

      // Minimal tap-to-play fallback overlay (hidden by default; shown only if autoplay is explicitly rejected)
      const fallback = document.createElement('button');
      fallback.type = 'button';
      fallback.className = 'arselnel-tv-tap-play hidden';
      fallback.setAttribute('aria-label', isEn() ? 'Tap to play video' : 'Ketik untuk mainkan video');
      fallback.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true">play_arrow</span>`;
      fallback.addEventListener('click', (e) => {
        e.stopPropagation();
        slot.autoplayBlocked = false;
        fallback.classList.add('hidden');
        this._postYouTubeCommand(slot, 'playVideo');
        this.unmuteTarget(slot.targetIndex);
      });

      plane.addEventListener('pointerdown', () => {
        this.lastInteractedTarget = slot.targetIndex;
        this._syncHUD();
      }, { passive: true });

      plane.appendChild(iframe);
      plane.appendChild(fallback);
      this.stageEl.appendChild(plane);

      slot.planeEl = plane;
      slot.iframeEl = iframe;
      slot.tapFallbackEl = fallback;
      return plane;
    }

    _revealSlotSmoothly(slot) {
      if (!slot || !slot.planeEl || !slot.tracking || !slot.focusMode) return;
      slot.visible = true;
      if (!slot.hasRevealedOnce) {
        slot.planeEl.classList.add('is-revealing');
        slot.hasRevealedOnce = true;
      } else {
        slot.planeEl.classList.remove('is-revealing');
      }
      slot.planeEl.style.opacity = '1';
      slot.planeEl.style.pointerEvents = 'auto';
      this._syncScanningUIState();
      this._syncHUD();
    }

    /**
     * Authoritative check: should the legacy scanning UI (#scanner-overlay, orange brackets,
     * "Sedia untuk Mengimbas!", tips, stale detection toasts) be suppressed right now?
     */
    isSuppressingScanner() {
      for (const slot of this.slots.values()) {
        if (slot.focusMode && (slot.tracking || slot.visible || slot.lostTimer !== null)) {
          return true;
        }
      }
      return false;
    }

    /**
     * Check whether any non-video AR module (Notes, Animal Cell, Plant Cell) is currently active.
     */
    _hasOtherActiveARModule() {
      if (global.ARSELNEL_TV_NOTES && typeof global.ARSELNEL_TV_NOTES.isSuppressingScanner === 'function' && global.ARSELNEL_TV_NOTES.isSuppressingScanner()) {
        return true;
      }
      if (global.ARSELNEL_TV_CELLS && typeof global.ARSELNEL_TV_CELLS.isSuppressingScanner === 'function' && global.ARSELNEL_TV_CELLS.isSuppressingScanner()) {
        return true;
      }
      const K = global.KotakARSELNEL;
      if (!K || !K.ARState) return false;
      const panels = K.ARState.activePanels;
      if (panels && panels.size > 0) return true;
      const cqEl = document.getElementById('cellquest-hud');
      if (cqEl && !cqEl.classList.contains('hidden')) return true;
      return false;
    }

    /**
     * Phase 4.3.1.2 — Synchronise Scanning UI across all 5 lifecycle states (A–E).
     */
    _syncScanningUIState(confirmedLoss = false) {
      let anyVisible = false;
      let anyTrackingLoading = false;
      let anyInGrace = false;

      this.slots.forEach((slot) => {
        if (!slot.focusMode) return;
        if (slot.visible && slot.tracking) anyVisible = true;
        else if (slot.tracking && !slot.visible) anyTrackingLoading = true;
        else if (!slot.tracking && (slot.lostTimer !== null || slot.visible)) anyInGrace = true;
      });

      let nextState = TV_SCAN_STATES.SEARCHING;
      if (anyVisible) nextState = TV_SCAN_STATES.VIDEO_FOCUS_ACTIVE;
      else if (anyTrackingLoading) nextState = TV_SCAN_STATES.VIDEO_DETECTED_LOADING;
      else if (anyInGrace) nextState = TV_SCAN_STATES.TEMP_TRACKING_LOSS;
      else if (confirmedLoss) nextState = TV_SCAN_STATES.CONFIRMED_TRACKING_LOSS;

      this.scanUIState = nextState;

      const suppress = (
        nextState === TV_SCAN_STATES.VIDEO_DETECTED_LOADING ||
        nextState === TV_SCAN_STATES.VIDEO_FOCUS_ACTIVE ||
        nextState === TV_SCAN_STATES.TEMP_TRACKING_LOSS
      );

      const body = typeof document !== 'undefined' ? document.body : null;
      const scanOv = typeof document !== 'undefined' ? document.getElementById('scanner-overlay') : null;
      const tipsBox = typeof document !== 'undefined' ? document.getElementById('scanner-tips-box') : null;
      const toast = typeof document !== 'undefined' ? document.getElementById('ar-toast') : null;

      if (suppress) {
        if (body) body.classList.add('ars-tv-suppress-scanner');
        if (scanOv) scanOv.classList.add('hidden');
        if (tipsBox) tipsBox.classList.add('hidden');
        if (toast) toast.classList.remove('show');
      } else {
        if (body) body.classList.remove('ars-tv-suppress-scanner');
        // Restore scanner ONLY if no other AR module (Notes, Animal Cell, Plant Cell) is active
        if (scanOv && !this._hasOtherActiveARModule()) {
          scanOv.classList.remove('hidden');
        }
        // After restoring from confirmed loss, settle state back to SEARCHING for next scan
        if (nextState === TV_SCAN_STATES.CONFIRMED_TRACKING_LOSS) {
          this.scanUIState = TV_SCAN_STATES.CONFIRMED_TRACKING_LOSS;
        }
      }

      // Subtle non-obstructive loading pill ONLY during State B (VIDEO_DETECTED_LOADING)
      if (this.loadingPillEl) {
        if (nextState === TV_SCAN_STATES.VIDEO_DETECTED_LOADING) {
          const txt = document.getElementById('ars-tv-load-text');
          if (txt) txt.textContent = isEn() ? 'Loading ARSELNEL TV…' : 'Memuatkan ARSELNEL TV…';
          this.loadingPillEl.classList.remove('hidden');
        } else {
          this.loadingPillEl.classList.add('hidden');
        }
      }

      return nextState;
    }

    getScanUIState() {
      return this.scanUIState;
    }

    /**
     * Called by MindAR onTargetFound for Target 0 (Video 01) or Target 2 (Video 02).
     * Automatically activates Focus Mode directly on the tracked thumbnail with zero decorative panel flash.
     */
    onTargetFound(targetIndex, anchor) {
      this.init();
      const slot = this.slots.get(targetIndex);
      if (!slot) return false;

      if (anchor) slot.anchor = anchor;
      if (slot.lostTimer) {
        clearTimeout(slot.lostTimer);
        slot.lostTimer = null;
      }

      slot.tracking = true;
      slot.smoothedCorners = null; // Snap immediately to freshly detected physical card corners
      this.lastInteractedTarget = targetIndex;

      // Clean physical card swap: if the OTHER video slot already lost tracking (in grace period),
      // hide & pause it immediately so swapping Video 01 <-> Video 02 feels instantaneous with zero overlap.
      // (If the other slot is STILL actively tracked, both remain visible simultaneously!)
      this.slots.forEach((other, idx) => {
        if (idx !== targetIndex && !other.tracking && (other.visible || other.lostTimer)) {
          if (other.lostTimer) {
            clearTimeout(other.lostTimer);
            other.lostTimer = null;
          }
          other.visible = false;
          other.playing = false;
          if (other.planeEl) {
            other.planeEl.style.opacity = '0';
            other.planeEl.style.pointerEvents = 'none';
          }
          this._postYouTubeCommand(other, 'pauseVideo');
        }
      });

      // Hide scanner overlay cleanly without ever showing the legacy decorative video card first
      const scanOv = document.getElementById('scanner-overlay');
      if (scanOv) scanOv.classList.add('hidden');

      if (!slot.focusMode) {
        // User explicitly exited TV Focus Mode for this target -> respect their choice
        return true;
      }

      // Suppress legacy floating video card while ARSELNEL TV Focus Mode is active
      const floatAnchor = document.getElementById('floating-ar-anchor');
      if (floatAnchor) floatAnchor.classList.remove('is-visible');

      // Immediately transition to State B (VIDEO_DETECTED_LOADING) or State C (VIDEO_FOCUS_ACTIVE)
      this._syncScanningUIState();

      const isNewInstance = !slot.iframeEl;
      this._ensureSlotPlane(slot);

      // Update single-frame alignment immediately if anchor matrix is available
      this._updateSlotPerspective(slot);

      if (slot.ready) {
        this._revealSlotSmoothly(slot);
        // Resume from saved playback position instead of restarting from 0
        this._postYouTubeCommand(slot, 'playVideo');
      } else if (isNewInstance) {
        // Keep physical printed thumbnail visible (opacity: 0) until iframe ready fires _revealSlotSmoothly!
        slot.planeEl.style.opacity = '0';
        this._syncScanningUIState();
      }

      // Enforce single-audio policy: keep newly detected simultaneous target muted until user unmutes,
      // or if another target is already audible, never cause uncontrolled audio overlap
      if (this.activeAudioTarget !== null && this.activeAudioTarget !== targetIndex) {
        slot.muted = true;
        this._postYouTubeCommand(slot, 'mute');
      }

      this._syncHUD();
      return true;
    }

    /**
     * Called by MindAR onTargetLost for Target 0 or Target 2.
     * Preserves iframe & playback position; enters State D (TEMP_TRACKING_LOSS) with zero scanner flicker,
     * then transitions to State E (CONFIRMED_TRACKING_LOSS) after TRACKING_LOSS_GRACE_MS.
     */
    onTargetLost(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return;
      slot.tracking = false;

      if (slot.lostTimer) clearTimeout(slot.lostTimer);
      slot.lostTimer = setTimeout(() => {
        slot.lostTimer = null;
        if (slot.tracking) return;
        slot.visible = false;
        if (slot.planeEl) {
          slot.planeEl.style.opacity = '0';
          slot.planeEl.style.pointerEvents = 'none';
        }
        // Pause without destroying iframe so playback position is preserved on recovery!
        this._postYouTubeCommand(slot, 'pauseVideo');
        slot.playing = false;
        this._syncScanningUIState(true);
        this._syncHUD();
      }, TRACKING_LOSS_GRACE_MS);

      // State D: Keep scanner suppressed during grace period (zero flicker!)
      this._syncScanningUIState(false);
    }

    unmuteTarget(targetIndex) {
      const targetSlot = this.slots.get(targetIndex);
      if (!targetSlot) return;
      // Single-audible-video policy: mute all other active video targets WITHOUT pausing or restarting them!
      this.slots.forEach((other, idx) => {
        if (idx !== targetIndex && !other.muted) {
          other.muted = true;
          this._postYouTubeCommand(other, 'mute');
        }
      });
      targetSlot.muted = false;
      this.activeAudioTarget = targetIndex;
      this.lastInteractedTarget = targetIndex;
      this._postYouTubeCommand(targetSlot, 'unMute');
      this._syncHUD();
    }

    muteTarget(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return;
      slot.muted = true;
      if (this.activeAudioTarget === targetIndex) this.activeAudioTarget = null;
      this._postYouTubeCommand(slot, 'mute');
      this._syncHUD();
    }

    toggleMute(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return;
      if (slot.muted) this.unmuteTarget(targetIndex);
      else this.muteTarget(targetIndex);
    }

    /**
     * Independent playback controls (play, pause, toggle, restart) strictly scoped to one target.
     */
    playTarget(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return false;
      slot.playing = true;
      slot.autoplayBlocked = false;
      if (slot.tapFallbackEl) slot.tapFallbackEl.classList.add('hidden');
      this.lastInteractedTarget = targetIndex;
      this._postYouTubeCommand(slot, 'playVideo');
      this._syncHUD();
      return true;
    }

    pauseTarget(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return false;
      slot.playing = false;
      this.lastInteractedTarget = targetIndex;
      this._postYouTubeCommand(slot, 'pauseVideo');
      this._syncHUD();
      return true;
    }

    togglePlay(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return false;
      return slot.playing ? this.pauseTarget(targetIndex) : this.playTarget(targetIndex);
    }

    restartTarget(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return false;
      slot.currentTime = 0;
      slot.playing = true;
      this.lastInteractedTarget = targetIndex;
      this._postYouTubeCommand(slot, 'seekTo', [0, true]);
      this._postYouTubeCommand(slot, 'playVideo');
      this._syncHUD();
      return true;
    }

    handleAutoplayRejected(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return;
      slot.autoplayBlocked = true;
      slot.playing = false;
      if (slot.tapFallbackEl) slot.tapFallbackEl.classList.remove('hidden');
    }

    /**
     * Manual exit from ARSELNEL TV Focus Mode for a specific target (does NOT affect the other video target!).
     */
    exitTVFocusToStandardPanel(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return false;
      slot.focusMode = false;
      slot.visible = false;
      if (slot.planeEl) {
        slot.planeEl.style.opacity = '0';
        slot.planeEl.style.pointerEvents = 'none';
      }
      this._postYouTubeCommand(slot, 'pauseVideo');
      this._syncScanningUIState(false);
      this._syncHUD();

      // Open standard Kotak ARSelNel Video panel loaded with this exact video
      const K = global.KotakARSELNEL;
      const vid = slot.video || this.resolveVideoForTarget(targetIndex);
      if (K && vid && typeof K.handleTargetFound === 'function') {
        K.ARState.activeVideo = vid;
        K.handleTargetFound(0, 'video');
      }
      return true;
    }

    reenterTVFocus(targetIndex) {
      const slot = this.slots.get(targetIndex);
      if (!slot) return false;
      slot.focusMode = true;
      if (slot.tracking) {
        this.onTargetFound(targetIndex, slot.anchor);
      }
      return true;
    }

    _getFirstVisibleTarget() {
      for (const [idx, slot] of this.slots.entries()) {
        if (slot.visible && slot.focusMode) return idx;
      }
      return null;
    }

    _syncHUD() {
      if (!this.hudEl) return;
      const visibleSlots = Array.from(this.slots.values()).filter((s) => s.visible && s.focusMode);
      if (visibleSlots.length === 0) {
        this.hudEl.classList.add('hidden');
        if (document.body) document.body.classList.remove('ars-tv-active');
        return;
      }

      if (document.body) document.body.classList.add('ars-tv-active');
      this.hudEl.classList.remove('hidden');

      const activeSlot = (this.lastInteractedTarget !== null && this.slots.get(this.lastInteractedTarget)?.visible)
        ? this.slots.get(this.lastInteractedTarget)
        : visibleSlots[0];

      const en = isEn();
      const singleWrap = document.getElementById('ars-tv-hud-single');
      const dualWrap = document.getElementById('ars-tv-hud-dual');
      const isDual = visibleSlots.length > 1;

      if (singleWrap) singleWrap.classList.toggle('hidden', isDual);
      if (dualWrap) dualWrap.classList.toggle('hidden', !isDual);
      this.hudEl.classList.toggle('is-dual', isDual);

      const badge = document.getElementById('ars-tv-active-badge');
      const muteIcon = document.getElementById('ars-tv-mute-icon');
      const muteLabel = document.getElementById('ars-tv-mute-label');
      const ctrlLabel = document.getElementById('ars-tv-controls-label');

      if (badge) {
        badge.textContent = isDual
          ? (en ? 'ARSELNEL TV • 2 ACTIVE' : 'ARSELNEL TV • 2 AKTIF')
          : (activeSlot.targetIndex === 0 ? 'ARSELNEL TV • 01' : 'ARSELNEL TV • 02');
      }
      if (muteIcon) muteIcon.textContent = activeSlot.muted ? 'volume_off' : 'volume_up';
      if (muteLabel) muteLabel.textContent = activeSlot.muted ? (en ? 'Unmute' : 'Buka Bunyi') : (en ? 'Mute' : 'Bisu');
      if (ctrlLabel) ctrlLabel.textContent = en ? 'Show Controls' : 'Papar Kawalan';

      if (isDual) {
        const dualBadge = document.getElementById('ars-tv-dual-badge');
        if (dualBadge) dualBadge.textContent = en ? 'ARSELNEL TV • 2 ACTIVE' : 'ARSELNEL TV • 2 AKTIF';

        const s0 = this.slots.get(0);
        const s2 = this.slots.get(2);
        const syncPair = (slot, prefix) => {
          if (!slot) return;
          const pIcon = document.getElementById(`ars-tv-${prefix}-play-icon`);
          const mIcon = document.getElementById(`ars-tv-${prefix}-mute-icon`);
          const mBtn = document.getElementById(`ars-tv-${prefix}-mute`);
          if (pIcon) pIcon.textContent = slot.playing ? 'pause' : 'play_arrow';
          if (mIcon) mIcon.textContent = slot.muted ? 'volume_off' : 'volume_up';
          if (mBtn) mBtn.classList.toggle('is-audible', !slot.muted);
        };
        syncPair(s0, '01');
        syncPair(s2, '02');
      }
    }

    /**
     * Project MindAR's 3D target plane corners into 2D viewport pixels and apply CSS `matrix3d(...)`
     * so the video matches the printed thumbnail's exact position, scale, rotation, and perspective.
     *
     * CRITICAL: Uses `renderer.domElement.getBoundingClientRect()` (which includes MindAR's
     * object-fit:cover negative top/left offsets & aspect-scaled width/height), NOT raw innerWidth/innerHeight!
     */
    _updateSlotPerspective(slot) {
      if (!slot || !slot.planeEl || !slot.focusMode) return false;
      const K = global.KotakARSELNEL;
      const camera = K && K.ARState ? K.ARState.camera : null;
      const renderer = K && K.ARState ? K.ARState.renderer : null;
      const anchor = slot.anchor;
      const THREE = global.THREE;

      const vw = global.innerWidth || 390;
      const vh = global.innerHeight || 844;

      if (!THREE || !camera || !anchor || !anchor.group) {
        // Fallback centered 16:9 placement when running in headless test without live WebGL camera matrix
        if (slot.tracking && !slot.lastMatrix3d) {
          const isLandscape = vw > vh;
          const w = isLandscape ? Math.min(vw * 0.62, 640) : Math.min(vw * 0.88, 560);
          const h = w / TARGET_ASPECT;
          const x = (vw - w) / 2;
          const y = (vh - h) / 2;
          const m = solveHomographyMatrix3d(PLANE_BASE_W, PLANE_BASE_H, [
            [x, y], [x + w, y], [x + w, y + h], [x, y + h]
          ]);
          if (m) {
            slot.lastMatrix3d = m;
            slot.planeEl.style.transform = m;
          }
        }
        return false;
      }

      // Sync MindAR's matrixAutoUpdate=false anchor group matrix cleanly
      if (anchor.group.matrixAutoUpdate === false && anchor.group.matrix) {
        if (anchor.group.parent && anchor.group.parent.matrixWorld) {
          anchor.group.matrixWorld.multiplyMatrices(anchor.group.parent.matrixWorld, anchor.group.matrix);
        } else {
          anchor.group.matrixWorld.copy(anchor.group.matrix);
        }
      } else {
        anchor.group.updateMatrixWorld(true);
      }
      camera.updateMatrixWorld(true);

      // Use actual MindAR WebGL canvas screen rect so object-fit:cover offsets are respected accurately
      const canvasRect = (renderer && renderer.domElement && typeof renderer.domElement.getBoundingClientRect === 'function')
        ? renderer.domElement.getBoundingClientRect()
        : null;
      const rect = (canvasRect && canvasRect.width > 10 && canvasRect.height > 10)
        ? canvasRect
        : { left: 0, top: 0, width: vw, height: vh };

      // MindAR target plane is 1.0 wide by (1 / aspectRatio) tall centered at origin in local space
      const halfW = 0.5;
      const halfH = 0.5 / slot.config.aspectRatio;
      const localCorners = [
        new THREE.Vector3(-halfW, +halfH, 0), // Top-Left
        new THREE.Vector3(+halfW, +halfH, 0), // Top-Right
        new THREE.Vector3(+halfW, -halfH, 0), // Bottom-Right
        new THREE.Vector3(-halfW, -halfH, 0)  // Bottom-Left
      ];

      const screenCorners = [];
      for (let i = 0; i < 4; i++) {
        const v = localCorners[i].applyMatrix4(anchor.group.matrixWorld).project(camera);
        if (!Number.isFinite(v.x) || !Number.isFinite(v.y) || v.z > 1.05 || v.z < -1.05) {
          return false;
        }
        screenCorners.push([
          rect.left + (v.x * 0.5 + 0.5) * rect.width,
          rect.top + (-v.y * 0.5 + 0.5) * rect.height
        ]);
      }

      // Reject degenerate / flipped / zero-area quads (e.g., extreme grazing angle or inverted tracking glitch)
      const area2 =
        (screenCorners[0][0] * screenCorners[1][1] - screenCorners[1][0] * screenCorners[0][1]) +
        (screenCorners[1][0] * screenCorners[2][1] - screenCorners[2][0] * screenCorners[1][1]) +
        (screenCorners[2][0] * screenCorners[3][1] - screenCorners[3][0] * screenCorners[2][1]) +
        (screenCorners[3][0] * screenCorners[0][1] - screenCorners[0][0] * screenCorners[3][1]);
      // In screen coordinates (Y down), clockwise TL->TR->BR->BL has positive shoelace area2
      if (!Number.isFinite(area2) || area2 < 400) {
        return false;
      }

      // Light exponential smoothing (0.45) removes micro-jitter while keeping tight perspective lock
      if (!slot.smoothedCorners) {
        slot.smoothedCorners = screenCorners.map((c) => [c[0], c[1]]);
      } else {
        const alpha = 0.45;
        for (let i = 0; i < 4; i++) {
          slot.smoothedCorners[i][0] += (screenCorners[i][0] - slot.smoothedCorners[i][0]) * alpha;
          slot.smoothedCorners[i][1] += (screenCorners[i][1] - slot.smoothedCorners[i][1]) * alpha;
        }
      }

      const matrixStr = solveHomographyMatrix3d(PLANE_BASE_W, PLANE_BASE_H, slot.smoothedCorners);
      if (matrixStr) {
        slot.lastMatrix3d = matrixStr;
        slot.planeEl.style.transform = matrixStr;
        return true;
      }
      return false;
    }

    _startPerspectiveLoop() {
      if (this.rafId) return;
      const tick = () => {
        this.slots.forEach((slot) => {
          if (slot.tracking && slot.focusMode && slot.planeEl) {
            this._updateSlotPerspective(slot);
          }
        });
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    disposeAll() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.slots.forEach((slot) => {
        if (slot.lostTimer) clearTimeout(slot.lostTimer);
        if (slot.planeEl && slot.planeEl.parentNode) {
          slot.planeEl.parentNode.removeChild(slot.planeEl);
        }
        slot.planeEl = null;
        slot.iframeEl = null;
        slot.tracking = false;
        slot.visible = false;
      });
      if (this.hudEl) this.hudEl.classList.add('hidden');
    }

    getState() {
      const out = {};
      this.slots.forEach((s, idx) => {
        out[idx] = {
          targetIndex: s.targetIndex,
          slotId: s.config.slotId,
          videoId: s.config.videoId,
          youtubeId: s.config.youtubeId,
          resolvedVideoId: s.video ? s.video.id : null,
          focusMode: s.focusMode,
          tracking: s.tracking,
          visible: s.visible,
          ready: s.ready,
          muted: s.muted,
          playing: s.playing,
          autoplayBlocked: s.autoplayBlocked,
          currentTime: s.currentTime,
          hasIframe: Boolean(s.iframeEl),
          hasMatrix3d: Boolean(s.lastMatrix3d && s.lastMatrix3d.startsWith('matrix3d('))
        };
      });
      return {
        activeAudioTarget: this.activeAudioTarget,
        scanUIState: this.scanUIState,
        suppressingScanner: this.isSuppressingScanner(),
        slots: out
      };
    }
  }

  const controller = new ArselnelTVController();
  global.ARSELNEL_TV_REGISTRY = TV_TARGET_REGISTRY;
  global.ARSELNEL_TV_SOLVE_HOMOGRAPHY = solveHomographyMatrix3d;
  global.ARSELNEL_TV = controller;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => controller.init());
    } else {
      controller.init();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
