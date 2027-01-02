/**
 * ARSelNel — Kotak ARSelNel Adaptive Context-Aware UI & Multi-QR Panel Manager
 *
 * Solves mobile WebAR overcrowding when 1–4 QR experiences are active simultaneously:
 * 1. Context-aware UI coordination (`ars-ctx-video`, `ars-ctx-nota`, `ars-ctx-3d`, `ars-ctx-scanning`, `ars-ctx-immersive`)
 * 2. Compact, collapsible Multi-QR Panel Toolbar ("4 QR Aktif | + Imbas") with zero overlap on active panels
 * 3. Compact edge-aligned directional indicator (arrow + angle pill, tap-to-expand, auto-hide in FOV / Immersive)
 * 4. Independent panel minimize/restore without remounting iframes or resetting other QR anchors
 * 5. Dynamic safe-area & viewport reservation (`--ars-hud-top-reserve`, `--ars-hud-bottom-reserve`) via ResizeObserver + visualViewport
 * 6. Live BM / EN bilingual support without page reload
 */
(function () {
  'use strict';

  const COPY = {
    ms: {
      qrActive: (n) => `${n} Kad AR Aktif`,
      addScanShort: 'Imbas Kad AR',
      addScanTitle: 'Imbas kad AR baharu untuk menambah panel',
      cancelScan: 'Batal',
      toggleExpand: 'Senarai Kad AR aktif',
      minimize: 'Kecilkan',
      restore: 'Pulihkan',
      remove: 'Buang',
      maxReached: 'Had 4 Kad AR aktif dicapai',
      immersiveExitHint: 'Mod Imersif Aktif',
      showControls: 'Papar Kawalan',
      focusModeBtn: 'Mod Fokus',
      focusModeVideoTitle: 'Tonton video tanpa bingkai (Mod Fokus)',
      focusModeNotaTitle: 'Baca nota tanpa bingkai (Mod Fokus)',
      chooseVideo: 'Pilih Video',
      chooseNota: 'Pilih Nota',
      selectVideoFirst: 'Sila pilih video dahulu sebelum masuk ke Mod Fokus.',
      selectNotaFirst: 'Sila pilih nota dahulu sebelum masuk ke Mod Fokus.',
      switchQrTitle: 'Tukar atau urus Kad AR aktif',
      labels: {
        video: 'Video',
        nota: 'Nota',
        kuiz: 'Kuiz',
        'cellquest-animal': 'Sel Haiwan',
        'cellquest-plant': 'Sel Tumbuhan',
        cellquest: 'Sel 3D',
        selbot: 'SelBot AI'
      }
    },
    en: {
      qrActive: (n) => n === 1 ? '1 Active AR Card' : `${n} Active AR Cards`,
      addScanShort: 'Scan AR Card',
      addScanTitle: 'Scan a new AR card to add a panel',
      cancelScan: 'Cancel',
      toggleExpand: 'Active AR cards list',
      minimize: 'Minimize',
      restore: 'Restore',
      remove: 'Remove',
      maxReached: '4 active AR card limit reached',
      immersiveExitHint: 'Immersive Mode Active',
      showControls: 'Show Controls',
      focusModeBtn: 'Focus Mode',
      focusModeVideoTitle: 'Watch video frameless (Focus Mode)',
      focusModeNotaTitle: 'Read notes frameless (Focus Mode)',
      chooseVideo: 'Choose Video',
      chooseNota: 'Choose Notes',
      selectVideoFirst: 'Please choose a video first before entering Focus Mode.',
      selectNotaFirst: 'Please choose notes first before entering Focus Mode.',
      switchQrTitle: 'Switch or manage active AR cards',
      labels: {
        video: 'Video',
        nota: 'Notes',
        kuiz: 'Quiz',
        'cellquest-animal': 'Animal Cell',
        'cellquest-plant': 'Plant Cell',
        cellquest: '3D Cell',
        selbot: 'SelBot AI'
      }
    }
  };

  function getLang() {
    if (window.ArselnelI18n && typeof window.ArselnelI18n.getLang === 'function') {
      return window.ArselnelI18n.getLang() === 'en' ? 'en' : 'ms';
    }
    return localStorage.getItem('arselnel_lang') === 'en' ? 'en' : 'ms';
  }

  function t() {
    return COPY[getLang()] || COPY.ms;
  }

  function is3DModule(mod) {
    return mod === 'cellquest' || mod === 'cellquest-animal' || mod === 'cellquest-plant';
  }

  const AdaptiveUI = {
    state: {
      context: 'idle',          // 'idle' | 'video' | 'nota' | '3d' | 'scanning'
      immersive: false,
      contentFocus: null,       // Active foreground focused module: null | 'video' | 'nota'
      focusedModules: { video: false, nota: false },
      _preFocusSnapshots: { video: null, nota: null },
      lastFocusExitAt: 0,
      lastFocusExitAtByType: { video: 0, nota: 0 },
      focusQrOpen: false,
      barExpanded: false,
      pointerExpanded: false,
      pointerExpandTimer: null,
      minimizedPanels: new Set(),
      registeredPanels: new Map(), // id -> { id, type, locked, minimized, focused, visibleInFov }
      resizeObserver: null,
      rafLayoutId: null,
      initialized: false
    },

    init() {
      if (this.state.initialized) return;
      this.state.initialized = true;

      this._wireCompactMultiBar();
      this._wireCompactPointer();
      this._wireViewportObservers();
      this._wireFocusPanelHook();
      this._wireContentFocusMode();
      this._wireCatalogueEnhancer();
      this._wireLanguageListener();
      this.syncLayoutMetrics();
      this.syncContext();
    },

    _wireFocusPanelHook() {
      const bindHook = () => {
        if (typeof window.focusPanel === 'function' && !window.focusPanel.__arsAdaptiveWrapped) {
          const origFocusPanel = window.focusPanel;
          const wrapped = function (mod) {
            const ret = origFocusPanel.apply(this, arguments);
            try {
              AdaptiveUI.syncContext({ activeModule: mod });
            } catch (_) {}
            return ret;
          };
          wrapped.__arsAdaptiveWrapped = true;
          window.focusPanel = wrapped;
        }
      };
      bindHook();
      window.addEventListener('load', bindHook, { once: true });
      setTimeout(bindHook, 300);
    },

    getAuthoritativeSelectedModule(explicitOpt) {
      if (explicitOpt !== undefined && explicitOpt !== null) return explicitOpt;
      const kotak = window.KotakARSELNEL;
      const arState = kotak && kotak.state ? kotak.state : null;
      if (arState && arState.activeModule) return arState.activeModule;
      const activePill = document.querySelector('#multi-panel-tags-list .multi-pill.active-focus');
      if (activePill) {
        const cls = activePill.className || '';
        const m = cls.match(/\bpill-(cellquest-animal|cellquest-plant|cellquest|video|nota|kuiz|selbot)\b/);
        if (m) return m[1];
      }
      return null;
    },

    _wireCompactMultiBar() {
      const bar = document.getElementById('ar-multi-panel-bar');
      if (!bar) return;

      const toggleBtn = document.getElementById('btn-multi-bar-toggle');
      if (toggleBtn && !toggleBtn.dataset.arsBound) {
        toggleBtn.dataset.arsBound = '1';
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.setBarExpanded(!this.state.barExpanded);
        });
      }

      // Instant reaction when user selects any module pill in the top Multi-QR bar
      const tagsList = document.getElementById('multi-panel-tags-list');
      if (tagsList && !tagsList.dataset.arsPillBound) {
        tagsList.dataset.arsPillBound = '1';
        tagsList.addEventListener('click', (e) => {
          const pill = e.target && e.target.closest ? e.target.closest('.multi-pill') : null;
          if (!pill) return;
          const isClose = e.target && e.target.classList && e.target.classList.contains('pill-close-btn');
          const m = (pill.className || '').match(/\bpill-(cellquest-animal|cellquest-plant|cellquest|video|nota|kuiz|selbot)\b/);
          const clickedMod = (!isClose && m) ? m[1] : undefined;
          queueMicrotask(() => {
            this.syncContext(clickedMod ? { activeModule: clickedMod } : {});
          });
        });
        if (typeof MutationObserver !== 'undefined') {
          const pillMo = new MutationObserver(() => {
            if (!this.state._syncingContext) {
              this.syncContext();
            }
          });
          pillMo.observe(tagsList, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
          this.state.pillMutationObserver = pillMo;
        }
      }

      // Collapse drawer when tapping outside on mobile
      document.addEventListener('pointerdown', (e) => {
        if (!this.state.barExpanded) return;
        const barEl = document.getElementById('ar-multi-panel-bar');
        if (barEl && !barEl.contains(e.target)) {
          this.setBarExpanded(false);
        }
      }, { passive: true });
    },

    setBarExpanded(expanded) {
      this.state.barExpanded = Boolean(expanded);
      const bar = document.getElementById('ar-multi-panel-bar');
      const toggleBtn = document.getElementById('btn-multi-bar-toggle');
      if (bar) bar.classList.toggle('is-expanded', this.state.barExpanded);
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', this.state.barExpanded ? 'true' : 'false');
      this.syncLayoutMetrics();
    },

    _wireCompactPointer() {
      const ptr = document.getElementById('pov-offscreen-pointer');
      if (!ptr || ptr.dataset.arsBound) return;
      ptr.dataset.arsBound = '1';

      // Default compact edge-aligned presentation (arrow + angle badge only)
      ptr.classList.add('ars-ptr-compact');
      ptr.setAttribute('role', 'button');
      ptr.setAttribute('tabindex', '0');

      const toggleExpand = (e) => {
        if (e) e.stopPropagation();
        this.state.pointerExpanded = !this.state.pointerExpanded;
        ptr.classList.toggle('is-expanded', this.state.pointerExpanded);
        if (this.state.pointerExpandTimer) clearTimeout(this.state.pointerExpandTimer);
        if (this.state.pointerExpanded) {
          this.state.pointerExpandTimer = setTimeout(() => {
            this.state.pointerExpanded = false;
            ptr.classList.remove('is-expanded');
          }, 3600);
        }
      };

      ptr.addEventListener('click', toggleExpand);
      ptr.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleExpand(e);
        }
      });
    },

    _wireViewportObservers() {
      const schedule = () => {
        if (this.state.rafLayoutId) return;
        this.state.rafLayoutId = requestAnimationFrame(() => {
          this.state.rafLayoutId = null;
          this.syncLayoutMetrics();
        });
      };

      window.addEventListener('resize', schedule, { passive: true });
      window.addEventListener('orientationchange', () => setTimeout(schedule, 160), { passive: true });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', schedule, { passive: true });
      }
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(schedule);
        const header = document.querySelector('.ar-hud-header');
        const bar = document.getElementById('ar-multi-panel-bar');
        const povDock = document.getElementById('cq-bottom-pov-dock');
        const cqCtrl = document.getElementById('cq-bottom-controls');
        if (header) ro.observe(header);
        if (bar) ro.observe(bar);
        if (povDock) ro.observe(povDock);
        if (cqCtrl) ro.observe(cqCtrl);
        this.state.resizeObserver = ro;
      }
      if (typeof MutationObserver !== 'undefined') {
        const mo = new MutationObserver(schedule);
        ['ar-multi-panel-bar', 'ar-spatial-global-bar', 'cq-bottom-pov-dock', 'cq-bottom-controls', 'cq-hint-pill', 'pov-offscreen-pointer', 'cellquest-ar-hud'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) mo.observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
        });
        this.state.hudMutationObserver = mo;
      }
    },

    _wireLanguageListener() {
      const refresh = () => {
        this.syncMultiBarLabels();
        this.syncFocusModeLabels();
      };
      window.addEventListener('arselnel:languageChanged', refresh);
      if (window.ArselnelI18n && typeof window.ArselnelI18n.onChange === 'function') {
        window.ArselnelI18n.onChange(refresh);
      }
    },

    /**
     * Phase 4.2.11 — Frameless AR Content Focus Mode for Video & Notes.
     * - Automatically enters frameless Video Focus Mode when YouTube IFrame API reports PLAYING (state === 1)
     *   or HTML5 <video> fires 'play', without ever reloading, moving, or inspecting cross-origin iframe DOM.
     * - Provides explicit Focus Mode fallback buttons for Video & Notes + single floating "Papar Kawalan / Show Controls" pill.
     */
    _wireContentFocusMode() {
      const restoreBtn = document.getElementById('ars-focus-restore-btn');
      if (restoreBtn && !restoreBtn.dataset.arsBound) {
        restoreBtn.dataset.arsBound = '1';
        restoreBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.exitContentFocus(this.state.contentFocus || undefined);
        });
      }

      const qrBtn = document.getElementById('ars-focus-qr-btn');
      if (qrBtn && !qrBtn.dataset.arsBound) {
        qrBtn.dataset.arsBound = '1';
        qrBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.state.focusQrOpen = !this.state.focusQrOpen;
          if (document.body) {
            document.body.classList.toggle('ars-focus-qr-open', this.state.focusQrOpen);
          }
          if (this.state.focusQrOpen) {
            this.setBarExpanded(true);
          } else {
            this.setBarExpanded(false);
          }
        });
      }

      const zoomOutBtn = document.getElementById('ars-focus-zoom-out');
      if (zoomOutBtn && !zoomOutBtn.dataset.arsBound) {
        zoomOutBtn.dataset.arsBound = '1';
        zoomOutBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.adjustContentFocusScale(-0.2);
        });
      }

      const zoomInBtn = document.getElementById('ars-focus-zoom-in');
      if (zoomInBtn && !zoomInBtn.dataset.arsBound) {
        zoomInBtn.dataset.arsBound = '1';
        zoomInBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.adjustContentFocusScale(0.2);
        });
      }

      // Phase 4.2.11 Final Refinement: Compact PDF page navigation pill (delegates to existing prev/next buttons)
      const notaPrev = document.getElementById('ars-focus-nota-prev');
      if (notaPrev && !notaPrev.dataset.arsBound) {
        notaPrev.dataset.arsBound = '1';
        notaPrev.addEventListener('click', (e) => {
          e.stopPropagation();
          const povPanel = document.getElementById('pov-panel-nota');
          const targetBtn = (povPanel && !povPanel.classList.contains('hidden'))
            ? document.getElementById('pov-btn-nota-prev')
            : document.getElementById('btn-nota-prev');
          if (targetBtn) targetBtn.click();
          setTimeout(() => this._syncFocusNotaNav(), 60);
        });
      }
      const notaNext = document.getElementById('ars-focus-nota-next');
      if (notaNext && !notaNext.dataset.arsBound) {
        notaNext.dataset.arsBound = '1';
        notaNext.addEventListener('click', (e) => {
          e.stopPropagation();
          const povPanel = document.getElementById('pov-panel-nota');
          const targetBtn = (povPanel && !povPanel.classList.contains('hidden'))
            ? document.getElementById('pov-btn-nota-next')
            : document.getElementById('btn-nota-next');
          if (targetBtn) targetBtn.click();
          setTimeout(() => this._syncFocusNotaNav(), 60);
        });
      }
      if (typeof MutationObserver !== 'undefined') {
        const pageMo = new MutationObserver(() => {
          if (this.state.focusedModules.nota) this._syncFocusNotaNav();
        });
        ['pov-nota-page-indicator', 'nota-page-indicator', 'pov-nota-pdf-container', 'nota-pdf-container'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) pageMo.observe(el, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        });
        this.state.notaPageObserver = pageMo;
      }

      // Keyboard Escape safely exits the currently active foreground Focus Mode module
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.state.contentFocus) {
          this.exitContentFocus(this.state.contentFocus);
        }
      });

      this._injectFocusToggleButtons();
      this._wireYouTubePlaybackDetection();
      this.syncFocusModeLabels();
    },

    _injectFocusToggleButtons() {
      const makeBtn = (id, type) => {
        if (document.getElementById(id)) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = id;
        btn.className = 'ars-btn-enter-focus';
        btn.dataset.focusTarget = type;
        btn.innerHTML = `<span class="material-symbols-outlined" style="font-size:15px;" aria-hidden="true">fullscreen</span><span class="ars-focus-btn-text">${t().focusModeBtn}</span>`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleContentFocus(type);
        });
        return btn;
      };

      // Video POV toolbar & floating player view
      const povVideoActions = document.getElementById('pov-spatial-actions');
      if (povVideoActions) {
        const b = makeBtn('ars-btn-focus-video-pov', 'video');
        if (b) povVideoActions.appendChild(b);
      }
      const floatVideoDetails = document.querySelector('#active-player-view .active-video-details');
      if (floatVideoDetails) {
        const b = makeBtn('ars-btn-focus-video-float', 'video');
        if (b) floatVideoDetails.insertBefore(b, floatVideoDetails.firstChild);
      }

      // Notes POV top toolbar (same consistent position as Video's #pov-spatial-actions — NOT inside PDF pagination bar!)
      const povNotaActions = document.getElementById('pov-nota-spatial-actions');
      if (povNotaActions) {
        const b = makeBtn('ars-btn-focus-nota-pov', 'nota');
        if (b) povNotaActions.appendChild(b);
      }
      // Floating Notes view (unlocked fallback): place above PDF toolbar so PDF controls never clip
      const floatNotaView = document.getElementById('active-nota-view');
      if (floatNotaView && !document.getElementById('ars-btn-focus-nota-float')) {
        const b = makeBtn('ars-btn-focus-nota-float', 'nota');
        if (b) {
          const floatBar = floatNotaView.querySelector('.nota-reader-toolbar');
          if (floatBar && floatBar.parentNode) {
            const wrap = document.createElement('div');
            wrap.className = 'ars-float-focus-row';
            wrap.appendChild(b);
            floatBar.parentNode.insertBefore(wrap, floatBar);
          } else {
            floatNotaView.insertBefore(b, floatNotaView.firstChild);
          }
        }
      }
    },

    /**
     * Phase 4.2.13 — Explicit accessible selection buttons ("Pilih Video / Choose Video" & "Pilih Nota / Choose Notes")
     * on every dynamically rendered Video & Notes catalogue card, reusing existing card click handlers.
     */
    _wireCatalogueEnhancer() {
      const enhance = () => this.enhanceCatalogueCards();
      enhance();
      if (typeof MutationObserver !== 'undefined') {
        const mo = new MutationObserver(enhance);
        ['video-cards-scroll', 'pov-video-cards-scroll', 'nota-cards-scroll', 'pov-nota-cards-scroll'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) mo.observe(el, { childList: true, subtree: true });
        });
        this.state.catalogueObserver = mo;
      }
    },

    enhanceCatalogueCards() {
      if (this.state._enhancingCatalogues) return;
      this.state._enhancingCatalogues = true;
      try {
      const copy = t();
      document.querySelectorAll('.ar-video-lib-card').forEach((card) => {
        let btn = card.querySelector('.ars-select-video-btn');
        if (!btn) {
          btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ars-catalogue-select-btn ars-select-video-btn';
          btn.innerHTML = `<span class="material-symbols-outlined" style="font-size:15px;" aria-hidden="true">play_circle</span><span class="ars-cat-btn-text">${copy.chooseVideo}</span>`;
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            card.click();
          });
          const info = card.querySelector('.ar-video-lib-info') || card;
          info.appendChild(btn);
        } else {
          const txt = btn.querySelector('.ars-cat-btn-text');
          if (txt && txt.textContent !== copy.chooseVideo) txt.textContent = copy.chooseVideo;
        }
        const vidId = card.getAttribute('data-video-id') || '';
        if (vidId && btn.getAttribute('data-select-video-id') !== vidId) {
          btn.setAttribute('data-select-video-id', vidId);
        }
      });

      document.querySelectorAll('.ar-note-lib-card').forEach((card) => {
        let btn = card.querySelector('.ars-catalogue-select-btn.ars-select-nota-btn');
        if (!btn) {
          btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ars-catalogue-select-btn ars-select-nota-btn';
          btn.innerHTML = `<span class="material-symbols-outlined" style="font-size:15px;" aria-hidden="true">menu_book</span><span class="ars-cat-btn-text">${copy.chooseNota}</span>`;
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            card.click();
          });
          const body = card.querySelector('.ar-note-lib-body') || card;
          body.appendChild(btn);
        } else {
          const txt = btn.querySelector('.ars-cat-btn-text');
          if (txt && txt.textContent !== copy.chooseNota) txt.textContent = copy.chooseNota;
        }
        const noteId = card.getAttribute('data-note-id') || '';
        if (noteId && btn.getAttribute('data-select-note-id') !== noteId) {
          btn.setAttribute('data-select-note-id', noteId);
        }
      });
      } finally {
        this.state._enhancingCatalogues = false;
      }
    },

    _hasSelectableContentReady(type) {
      if (type === 'video') {
        const povPanel = document.getElementById('pov-panel-video');
        const usePov = !!(povPanel && !povPanel.classList.contains('hidden'));
        const selView = document.getElementById(usePov ? 'pov-video-selection-view' : 'video-selection-view');
        const actView = document.getElementById(usePov ? 'pov-active-player-view' : 'active-player-view');
        const selVisible = !!(selView && !selView.classList.contains('hidden') && getComputedStyle(selView).display !== 'none');
        const actHidden = !!(actView && (actView.classList.contains('hidden') || getComputedStyle(actView).display === 'none'));
        if (selVisible && actHidden) return false;
        return true;
      }
      if (type === 'nota') {
        const povPanel = document.getElementById('pov-panel-nota');
        const usePov = !!(povPanel && !povPanel.classList.contains('hidden'));
        const selView = document.getElementById(usePov ? 'pov-nota-selection-view' : 'nota-selection-view');
        const actView = document.getElementById(usePov ? 'pov-active-nota-view' : 'active-nota-view');
        const selVisible = !!(selView && !selView.classList.contains('hidden') && getComputedStyle(selView).display !== 'none');
        const actHidden = !!(actView && (actView.classList.contains('hidden') || getComputedStyle(actView).display === 'none'));
        if (selVisible && actHidden) return false;
        return true;
      }
      return false;
    },

    _wireYouTubePlaybackDetection() {
      const subscribeIframe = (iframe) => {
        if (!iframe || iframe.dataset.arsYtListening) return;
        const src = iframe.getAttribute('src') || '';
        if (!/youtube\.com|youtube-nocookie\.com/i.test(src)) return;
        iframe.dataset.arsYtListening = '1';
        const sendHandshake = () => {
          try {
            if (!iframe.contentWindow) return;
            iframe.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: iframe.id || 'ars-yt' }), '*');
            iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), '*');
          } catch (_) {}
        };
        iframe.addEventListener('load', sendHandshake);
        setTimeout(sendHandshake, 400);
      };

      const bindFrameContainer = (containerId) => {
        const el = document.getElementById(containerId);
        if (!el || el.dataset.arsMediaObserved) return;
        el.dataset.arsMediaObserved = '1';
        const scan = () => {
          const iframe = el.querySelector('iframe');
          if (iframe) subscribeIframe(iframe);
          const video = el.querySelector('video');
          if (video && !video.dataset.arsPlayBound) {
            video.dataset.arsPlayBound = '1';
            video.addEventListener('play', () => {
              if (this.state.context === 'video' && Date.now() - this.state.lastFocusExitAt > 1200) {
                this.enterContentFocus('video', { trigger: 'html5-play' });
              }
            }, { passive: true });
          }
        };
        scan();
        if (typeof MutationObserver !== 'undefined') {
          const mo = new MutationObserver(scan);
          mo.observe(el, { childList: true, subtree: true });
        }
      };

      bindFrameContainer('ar-player-frame');
      bindFrameContainer('pov-player-frame');

      // Listen for YouTube IFrame API postMessage state changes (PLAYING === 1)
      if (!window.__arsYtFocusListenerBound) {
        window.__arsYtFocusListenerBound = true;
        window.addEventListener('message', (event) => {
          if (!event || !event.data) return;
          const origin = String(event.origin || '');
          const isYouTubeOrigin = !origin || /youtube\.com$|youtube-nocookie\.com$/i.test(origin) || origin === window.location.origin;
          if (!isYouTubeOrigin) return;

          let payload = event.data;
          if (typeof payload === 'string') {
            if (!payload.startsWith('{')) return;
            try { payload = JSON.parse(payload); } catch (_) { return; }
          }
          if (!payload || typeof payload !== 'object') return;

          let playerState = null;
          if (payload.event === 'onStateChange' && typeof payload.info === 'number') {
            playerState = payload.info;
          } else if (payload.event === 'infoDelivery' && payload.info && typeof payload.info.playerState === 'number') {
            playerState = payload.info.playerState;
          }

          if (playerState === 1) {
            const activeMod = this.getAuthoritativeSelectedModule();
            const isVideoActive = activeMod === 'video' || this.state.context === 'video';
            const lastVidExit = this.state.lastFocusExitAtByType.video || 0;
            if (isVideoActive && !this.state.focusedModules.video && (Date.now() - lastVidExit > 1200)) {
              this.enterContentFocus('video', { trigger: 'youtube-playing' });
            }
          }
        });
      }
    },

    _getActiveFocusCardEl(type) {
      const target = type || this.state.contentFocus;
      if (target === 'video') {
        const povPanel = document.getElementById('pov-panel-video');
        if (povPanel && !povPanel.classList.contains('hidden')) {
          return document.getElementById('pov-card-container');
        }
        return document.getElementById('floating-card-container');
      }
      if (target === 'nota') {
        const povPanel = document.getElementById('pov-panel-nota');
        if (povPanel && !povPanel.classList.contains('hidden')) {
          return document.getElementById('pov-nota-card-container');
        }
        return document.getElementById('floating-card-container');
      }
      return null;
    },

    _syncFocusScaleReadout() {
      const label = document.getElementById('ars-focus-scale-text');
      if (!label) return;
      const card = this._getActiveFocusCardEl();
      const baseW = Math.min(480, Math.max(280, (window.innerWidth || 390) - 24));
      const curW = card ? (card.getBoundingClientRect().width || parseFloat(card.style.width) || baseW) : baseW;
      const pct = Math.max(50, Math.min(300, Math.round((curW / baseW) * 100)));
      label.textContent = `${pct}%`;
    },

    adjustContentFocusScale(deltaRatio) {
      const type = this.state.contentFocus;
      if (!type) return false;
      const card = this._getActiveFocusCardEl(type);
      if (!card) return false;

      const baseW = Math.min(480, Math.max(280, (window.innerWidth || 390) - 24));
      const curW = card.getBoundingClientRect().width || parseFloat(card.style.width) || baseW;
      const minW = Math.round(baseW * 0.5);
      const maxW = Math.round(baseW * 3.0);
      const nextW = Math.max(minW, Math.min(maxW, Math.round(curW + baseW * deltaRatio)));
      const scaleRatio = +(nextW / baseW).toFixed(2);

      card.classList.add('is-spatial-expanded', 'is-custom-resized');
      card.style.setProperty('--ar-spatial-w', `${nextW}px`);
      card.style.width = `${nextW}px`;
      card.style.maxWidth = nextW > (window.innerWidth || 390) - 16 ? 'none' : '';
      card.setAttribute('data-spatial-scale', scaleRatio.toFixed(2));
      card.setAttribute('data-spatial-mode', scaleRatio > 1.25 ? 'immersive' : 'free');
      this._syncFocusScaleReadout();
      if (type === 'nota') {
        requestAnimationFrame(() => this._syncFocusNotaNav());
      }
      return true;
    },

    _syncFocusNotaNav() {
      const nav = document.getElementById('ars-focus-nota-nav');
      const body = document.body;
      if (!nav || !body) return;

      const isNotaFocused = Boolean(this.state.focusedModules.nota);
      const isNotaForeground = this.state.contentFocus === 'nota';
      const povPanel = document.getElementById('pov-panel-nota');
      const floatAnchor = document.getElementById('floating-ar-anchor');
      const usePov = !!(povPanel && !povPanel.classList.contains('hidden'));
      const pdfCont = document.getElementById(usePov ? 'pov-nota-pdf-container' : 'nota-pdf-container');
      const pdfCanvas = document.getElementById(usePov ? 'pov-nota-pdf-canvas' : 'nota-pdf-canvas');
      const hasPdf = isNotaFocused && !!(pdfCont && !pdfCont.classList.contains('hidden'));

      body.classList.toggle('ars-nota-has-pdf', hasPdf);
      if (povPanel) povPanel.classList.toggle('ars-nota-has-pdf', hasPdf);
      if (floatAnchor) floatAnchor.classList.toggle('ars-nota-has-pdf', hasPdf);

      if (!isNotaForeground) {
        nav.classList.add('hidden');
        return;
      }

      // Sync compact page label ("2 / 21") and prev/next disabled states from existing controls
      const srcIndicator = document.getElementById(usePov ? 'pov-nota-page-indicator' : 'nota-page-indicator');
      const srcPrev = document.getElementById(usePov ? 'pov-btn-nota-prev' : 'btn-nota-prev');
      const srcNext = document.getElementById(usePov ? 'pov-btn-nota-next' : 'btn-nota-next');
      const pageEl = document.getElementById('ars-focus-nota-page');
      const prevBtn = document.getElementById('ars-focus-nota-prev');
      const nextBtn = document.getElementById('ars-focus-nota-next');

      if (pageEl && srcIndicator) {
        const rawTxt = (srcIndicator.textContent || '').trim();
        const m = rawTxt.match(/(\d+)\s*\/\s*(\d+)/);
        pageEl.textContent = m ? `${m[1]} / ${m[2]}` : rawTxt;
      }
      if (prevBtn && srcPrev) prevBtn.disabled = !!srcPrev.disabled;
      if (nextBtn && srcNext) nextBtn.disabled = !!srcNext.disabled;

      nav.classList.remove('hidden');

      // Collision-aware placement: sit 10px directly below the visible PDF/Notes surface when space permits,
      // otherwise dock cleanly at bottom safe-area so it NEVER overlaps PDF content or top #ars-focus-bar.
      const winH = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 800;
      const topBar = document.getElementById('ars-focus-bar');
      const topBarBottom = topBar ? Math.ceil(topBar.getBoundingClientRect().bottom) : 54;
      const surface = (hasPdf && pdfCanvas && pdfCanvas.getBoundingClientRect().height > 20)
        ? pdfCanvas
        : document.getElementById(usePov ? 'pov-nota-content-wrapper' : 'nota-content-wrapper');
      const navH = nav.getBoundingClientRect().height || 40;

      if (surface) {
        const sR = surface.getBoundingClientRect();
        const idealTop = Math.round(sR.bottom + 10);
        if (sR.height > 20 && idealTop >= topBarBottom + 12 && (idealTop + navH) <= (winH - 12)) {
          nav.style.top = `${idealTop}px`;
          nav.style.bottom = 'auto';
          return;
        }
      }
      nav.style.top = 'auto';
      nav.style.bottom = 'max(16px, env(safe-area-inset-bottom, 16px))';
    },

    /**
     * Synchronize independent per-module Focus Mode DOM classes & foreground recovery bar.
     * Video and Notes maintain completely independent focused states (both can be frameless simultaneously).
     */
    _syncIndependentFocusDOM() {
      const vidFocused = Boolean(this.state.focusedModules.video);
      const notaFocused = Boolean(this.state.focusedModules.nota);
      const ctx = this.state.context;

      // Foreground focused module = the currently selected module IF it is focused
      let fgFocus = null;
      if (ctx === 'video' && vidFocused) fgFocus = 'video';
      else if (ctx === 'nota' && notaFocused) fgFocus = 'nota';
      this.state.contentFocus = fgFocus;

      // Module-scoped presentation classes on the panels themselves (independent!)
      const povVid = document.getElementById('pov-panel-video');
      const povNota = document.getElementById('pov-panel-nota');
      const floatAnchor = document.getElementById('floating-ar-anchor');
      if (povVid) {
        povVid.classList.toggle('ars-module-focused', vidFocused);
        povVid.setAttribute('data-ars-focused', vidFocused ? 'true' : 'false');
      }
      if (povNota) {
        povNota.classList.toggle('ars-module-focused', notaFocused);
        povNota.setAttribute('data-ars-focused', notaFocused ? 'true' : 'false');
      }
      if (floatAnchor) {
        floatAnchor.classList.toggle('ars-module-focused-video', vidFocused && ctx === 'video');
        floatAnchor.classList.toggle('ars-module-focused-nota', notaFocused && ctx === 'nota');
      }

      const body = document.body;
      if (body) {
        body.classList.toggle('ars-focus-video', vidFocused);
        body.classList.toggle('ars-focus-nota', notaFocused);
        body.classList.toggle('ars-content-focus', Boolean(fgFocus));
        if (fgFocus) {
          body.dataset.arsContentFocus = fgFocus;
        } else {
          delete body.dataset.arsContentFocus;
          if (this.state.focusQrOpen) {
            this.state.focusQrOpen = false;
            body.classList.remove('ars-focus-qr-open');
          }
        }
      }

      const focusBar = document.getElementById('ars-focus-bar');
      const restoreBtn = document.getElementById('ars-focus-restore-btn');
      const qrBtn = document.getElementById('ars-focus-qr-btn');
      const qrLabel = document.getElementById('ars-focus-qr-label');
      if (focusBar) focusBar.classList.toggle('hidden', !fgFocus);
      if (restoreBtn) restoreBtn.classList.toggle('hidden', !fgFocus);
      if (qrBtn) {
        const count = this.getActiveCount();
        qrBtn.classList.toggle('hidden', !fgFocus || count <= 1);
        const isEnLang = Boolean(window.ArselnelI18n && typeof window.ArselnelI18n.getLang === 'function' && window.ArselnelI18n.getLang() === 'en');
        if (qrLabel) qrLabel.textContent = isEnLang ? `${count} Cards` : `${count} Kad`;
      }

      this._syncFocusNotaNav();
      if (fgFocus) {
        this._syncFocusScaleReadout();
      }
      this.syncFocusModeLabels();
    },

    isModuleFocused(type) {
      return Boolean(type && this.state.focusedModules[type]);
    },

    enterContentFocus(type, opts = {}) {
      if (type !== 'video' && type !== 'nota') return false;
      // Focus Mode is strictly exclusive to Video & Notes (never overrides 3D cells or Organelle Focus)
      if (document.body && document.body.classList.contains('ars-inspect-active')) return false;

      // Prevent entering an empty Focus Mode when catalogue is open & no active content is shown
      if (!opts.skipEmptyCheck && !this._hasSelectableContentReady(type)) {
        const copy = t();
        if (typeof window.showToast === 'function') {
          window.showToast(type === 'video' ? copy.selectVideoFirst : copy.selectNotaFirst, 2600);
        }
        return false;
      }

      // Snapshot pre-focus inline width/maxWidth per module so exit restores that module's exact previous size
      const card = this._getActiveFocusCardEl(type);
      if (card && !this.state._preFocusSnapshots[type]) {
        this.state._preFocusSnapshots[type] = {
          el: card,
          width: card.style.width,
          maxWidth: card.style.maxWidth,
          spatialW: card.style.getPropertyValue('--ar-spatial-w')
        };
      }

      this.state.focusedModules[type] = true;
      // If user explicitly enters Focus Mode for a module while its context isn't set yet, align foreground context
      if (this.state.context !== type && (opts.trigger === 'manual-toggle' || opts.trigger === 'youtube-playing' || opts.trigger === 'html5-play' || opts.trigger === 'auto-notes-marker')) {
        this.state.context = type;
      }

      // Collapse multi-QR drawer cleanly without unregistering any QR modules
      if (this.state.barExpanded) {
        this.setBarExpanded(false);
      }

      // Ensure Exploded View stays suspended while foreground is a content module
      const cqCtrl = window.CellQuestARController || null;
      if (cqCtrl && cqCtrl.explodedDock && this.state.context !== '3d') {
        cqCtrl.explodedDock.setSuspended('non-3d-module', true);
      }

      this._syncIndependentFocusDOM();

      // For Notes PDFs, ensure PDF container, borderless class & native spatial resize parity are initialized immediately
      if (type === 'nota') {
        const floatAnchor = document.getElementById('floating-ar-anchor');
        const povPanel = document.getElementById('pov-panel-nota');
        const pdfCont = document.getElementById(
          (povPanel && !povPanel.classList.contains('hidden')) ? 'pov-nota-pdf-container' : 'nota-pdf-container'
        );
        const hasPdfNow = Boolean(pdfCont && !pdfCont.classList.contains('hidden'));
        if (floatAnchor) floatAnchor.classList.toggle('ars-nota-has-pdf', hasPdfNow);
        if (povPanel) povPanel.classList.toggle('ars-nota-has-pdf', hasPdfNow);
        if (document.body) document.body.classList.toggle('ars-nota-has-pdf', hasPdfNow);

        if (window.KotakARSELNEL && typeof window.KotakARSELNEL.ensureNativeFocusResizeReady === 'function') {
          try { window.KotakARSELNEL.ensureNativeFocusResizeReady('nota'); } catch (_) {}
        }

        requestAnimationFrame(() => {
          const pdfCanvas = document.getElementById('pov-nota-pdf-canvas') || document.getElementById('nota-pdf-canvas');
          const pdfContainer = pdfCanvas ? pdfCanvas.closest('.nota-pdf-container') : null;
          if (pdfContainer && !pdfContainer.classList.contains('hidden') && pdfCanvas && (pdfCanvas.width === 0 || pdfCanvas.height === 0)) {
            try { window.dispatchEvent(new Event('resize')); } catch (_) {}
          }
          this._syncFocusScaleReadout();
          this._syncFocusNotaNav();
        });
      } else {
        requestAnimationFrame(() => this._syncFocusScaleReadout());
      }

      this.syncLayoutMetrics();
      return true;
    },

    exitContentFocus(targetType) {
      // Exit ONLY the specified module (or currently active foreground focused module), NEVER other focused modules!
      const type = (targetType === 'video' || targetType === 'nota')
        ? targetType
        : (this.state.contentFocus || (this.state.focusedModules.video ? 'video' : (this.state.focusedModules.nota ? 'nota' : null)));
      if (!type || !this.state.focusedModules[type]) return false;

      this.state.focusedModules[type] = false;
      const now = Date.now();
      this.state.lastFocusExitAt = now;
      this.state.lastFocusExitAtByType[type] = now;

      // Restore ONLY this module's exact pre-focus width if Focus Mode resize adjusted it
      const snap = this.state._preFocusSnapshots[type];
      if (snap && snap.el) {
        snap.el.style.width = snap.width;
        snap.el.style.maxWidth = snap.maxWidth;
        if (snap.spatialW) snap.el.style.setProperty('--ar-spatial-w', snap.spatialW);
        else snap.el.style.removeProperty('--ar-spatial-w');
      }
      this.state._preFocusSnapshots[type] = null;

      this._syncIndependentFocusDOM();
      this.syncLayoutMetrics();
      return true;
    },

    toggleContentFocus(type) {
      if (this.state.focusedModules[type]) {
        this.exitContentFocus(type);
        return false;
      }
      return this.enterContentFocus(type, { trigger: 'manual-toggle' });
    },

    syncFocusModeLabels() {
      const copy = t();
      const restoreLabel = document.getElementById('ars-focus-restore-label');
      const restoreBtn = document.getElementById('ars-focus-restore-btn');
      const qrBtn = document.getElementById('ars-focus-qr-btn');
      if (restoreLabel) restoreLabel.textContent = copy.showControls;
      if (restoreBtn) {
        const modName = this.state.contentFocus ? (copy.labels[this.state.contentFocus] || '') : '';
        const fullTitle = modName ? `${copy.showControls} (${modName})` : copy.showControls;
        restoreBtn.setAttribute('aria-label', fullTitle);
        restoreBtn.title = fullTitle;
      }
      if (qrBtn) {
        qrBtn.setAttribute('aria-label', copy.switchQrTitle);
        qrBtn.title = copy.switchQrTitle;
      }
      document.querySelectorAll('.ars-btn-enter-focus').forEach((btn) => {
        const span = btn.querySelector('.ars-focus-btn-text');
        if (span) span.textContent = copy.focusModeBtn;
        btn.title = btn.dataset.focusTarget === 'nota' ? copy.focusModeNotaTitle : copy.focusModeVideoTitle;
      });
      this.enhanceCatalogueCards();
    },

    syncLayoutMetrics() {
      if (this.state._syncingLayout) return;
      this.state._syncingLayout = true;
      try {
      const root = document.documentElement;
      const header = document.querySelector('.ar-hud-header');
      const bar = document.getElementById('ar-multi-panel-bar');
      const ptr = document.getElementById('pov-offscreen-pointer');

      const headerH = header ? Math.ceil(header.getBoundingClientRect().height) : 54;
      const barVisible = bar && !bar.classList.contains('hidden');
      const barBottom = barVisible ? Math.ceil(bar.getBoundingClientRect().bottom) : 0;
      const topReserve = Math.max(headerH + (barVisible ? 44 : 0) + 12, barVisible ? barBottom + 10 : headerH + 10);

      const ptrVisible = ptr && !ptr.classList.contains('hidden') && getComputedStyle(ptr).display !== 'none';
      const isContentCtx = this.state.context === 'video' || this.state.context === 'nota';
      // Reserve bottom safe dock lane (54px) whenever directional pointer is docked below protected content
      const bottomReserve = (ptrVisible && isContentCtx && !this.state.immersive) ? 58 : 16;

      root.style.setProperty('--ars-hud-header-h', `${headerH}px`);
      root.style.setProperty('--ars-hud-top-reserve', `${topReserve}px`);
      root.style.setProperty('--ars-hud-bottom-reserve', `${bottomReserve}px`);

      if (window.visualViewport) {
        root.style.setProperty('--ars-vvh', `${Math.round(window.visualViewport.height)}px`);
      }

      // Phase 4.2.16: Track global spatial bar visibility for toast clearance WITHOUT clamping or
      // overriding 3DoF vertical pitch positioning on proportionally enlarged spatial panels.
      const globalBar = document.getElementById('ar-spatial-global-bar');
      const globalBarVisible = !!(globalBar && !globalBar.classList.contains('hidden') && getComputedStyle(globalBar).display !== 'none');
      if (document.body) {
        document.body.classList.toggle('ars-spatial-bar-visible', globalBarVisible);
      }

      // Compute dynamic bottom clearance for directional pointer (.at-bottom) & hint pill
      // using actual bounding rectangles of visible bottom panels (POV dock, Exploded View dock, Organelle card).
      const winH = window.innerHeight || 800;
      const vpH = (window.visualViewport && window.visualViewport.height) || winH;
      const isElVisible = (el) => {
        if (!el || el.classList.contains('hidden') || el.classList.contains('ars-exp-hidden') || el.classList.contains('ars-exp-suspended')) return false;
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
        const r = el.getBoundingClientRect();
        return r.height > 4 && r.width > 4;
      };

      const expDock = document.getElementById('arselnel-exploded-dock');
      const expDockVisible = isElVisible(expDock);
      if (document.body) {
        document.body.classList.toggle('ars-exp-dock-visible', expDockVisible);
      }

      // 1. Highest top among bottom HUD panels (POV dock / unlocked controls / Exploded View dock)
      let highestBottomPanelTop = vpH;
      let foundAnyBottomPanel = false;
      ['cq-bottom-pov-dock', 'cq-bottom-controls', 'arselnel-exploded-dock', 'cq-organelle-card'].forEach((id) => {
        const el = document.getElementById(id);
        if (!isElVisible(el)) return;
        const r = el.getBoundingClientRect();
        if (r.top > vpH * 0.35 && r.top < highestBottomPanelTop) {
          highestBottomPanelTop = r.top;
          foundAnyBottomPanel = true;
        }
      });

      const hintEl = document.getElementById('cq-hint-pill');
      const hintOffsetPx = foundAnyBottomPanel
        ? Math.min(Math.max(16, winH - topReserve - 60), Math.max(14, Math.round((winH - highestBottomPanelTop) + 10)))
        : 18;
      root.style.setProperty('--ars-hint-bottom-offset', `${hintOffsetPx}px`);

      // 2. Directional pointer (.at-bottom) sits 10px above the highest bottom panel (including hint pill if visible)
      let highestForPointerTop = highestBottomPanelTop;
      let foundForPointer = foundAnyBottomPanel;
      if (isElVisible(hintEl)) {
        const hr = hintEl.getBoundingClientRect();
        if (hr.top > vpH * 0.35 && hr.top < highestForPointerTop) {
          highestForPointerTop = hr.top;
          foundForPointer = true;
        }
      }
      const ptrBottomPx = foundForPointer
        ? Math.min(Math.max(24, winH - topReserve - 54), Math.max(24, Math.round((winH - highestForPointerTop) + 10)))
        : 24;
      root.style.setProperty('--ars-ptr-bottom-offset', `${ptrBottomPx}px`);

      this.syncPointerSafeZone();
      if (this.state.contentFocus === 'nota') {
        this._syncFocusNotaNav();
      }
      } finally {
        this.state._syncingLayout = false;
      }
    },

    /**
     * Collision-aware directional pointer positioning:
     * When a Video or Notes panel is actively displayed, dock the directional pointer cleanly
     * into the reserved bottom safe corner (below the protected content region) so NEITHER the
     * compact pill NOR the expanded 184px label ever overlaps video controls, text, or Tutup/Keluar buttons.
     */
    syncPointerSafeZone() {
      const ptr = document.getElementById('pov-offscreen-pointer');
      if (!ptr) return;
      const isContentCtx = (this.state.context === 'video' || this.state.context === 'nota') && !this.state.immersive;
      ptr.classList.toggle('ars-ptr-bottom-safe', isContentCtx);
    },

    syncMultiBarLabels() {
      const copy = t();
      const countEl = document.getElementById('multi-panel-count-text');
      const addSpan = document.querySelector('#btn-add-scan span:last-child');
      const cancelSpan = document.querySelector('#btn-cancel-scan span:last-child');
      const addBtn = document.getElementById('btn-add-scan');
      const toggleBtn = document.getElementById('btn-multi-bar-toggle');

      const count = this.getActiveCount();
      if (countEl) countEl.textContent = copy.qrActive(count);
      if (addSpan) addSpan.textContent = copy.addScanShort;
      if (cancelSpan) cancelSpan.textContent = copy.cancelScan;
      if (addBtn) addBtn.title = count >= 4 ? copy.maxReached : copy.addScanTitle;
      if (toggleBtn) toggleBtn.setAttribute('aria-label', copy.toggleExpand);
    },

    getActiveCount() {
      const kotak = window.KotakARSELNEL;
      if (kotak && kotak.state && kotak.state.activePanels) {
        const list = Array.isArray(kotak.state.activePanels)
          ? kotak.state.activePanels
          : Array.from(kotak.state.activePanels);
        const cq = window.CellQuestARController;
        const notes = window.ARSELNEL_TV_NOTES;
        return list.filter((mod) => {
          if (mod === 'nota' && notes && notes.lifecycleState === 'CONFIRMED_LOST' && !notes.isEligibleForDisplay()) {
            return false;
          }
          if (mod === 'cellquest-animal' && cq && cq.cells && cq.cells.animal && cq.cells.animal.trackingState === 'MARKER_LOST' && typeof cq.isCellEligible === 'function' && !cq.isCellEligible('animal')) {
            return false;
          }
          if (mod === 'cellquest-plant' && cq && cq.cells && cq.cells.plant && cq.cells.plant.trackingState === 'MARKER_LOST' && typeof cq.isCellEligible === 'function' && !cq.isCellEligible('plant')) {
            return false;
          }
          return true;
        }).length;
      }
      return this.state.registeredPanels.size;
    },

    /**
     * Sync registered panels, active learning context, and body classes.
     * Called automatically whenever activeModule, activePanels, scan mode, or panel size changes.
     */
    syncContext(opts = {}) {
      if (this.state._syncingContext) return;
      this.state._syncingContext = true;
      try {
      const kotak = window.KotakARSELNEL;
      const arState = kotak && kotak.state ? kotak.state : null;
      const activeMod = this.getAuthoritativeSelectedModule(opts.activeModule);
      const isScanning = opts.isScanning !== undefined
        ? Boolean(opts.isScanning)
        : Boolean(arState && (arState.isAddScanMode || arState.scanState === 'ADD_PANEL'));
      const panelSize = opts.panelSize !== undefined ? opts.panelSize : (arState ? arState.panelSize : null);
      const isImmersive = opts.immersive !== undefined ? Boolean(opts.immersive) : (panelSize === 'immersive');

      // Rebuild registered panel metadata without losing minimized flags
      const activeSet = arState && arState.activePanels ? Array.from(arState.activePanels) : [];
      const activeIds = new Set(activeSet);
      for (const existingId of Array.from(this.state.registeredPanels.keys())) {
        if (!activeIds.has(existingId)) {
          this.state.registeredPanels.delete(existingId);
          this.state.minimizedPanels.delete(existingId);
          // Closing/removing a module clears ONLY that module's focus state (never affects other modules!)
          if (existingId === 'video' || existingId === 'nota') {
            this.state.focusedModules[existingId] = false;
            this.state._preFocusSnapshots[existingId] = null;
          }
        }
      }
      activeSet.forEach((id) => {
        const prev = this.state.registeredPanels.get(id) || {};
        this.state.registeredPanels.set(id, {
          id,
          type: is3DModule(id) ? '3d' : (id === 'video' ? 'video' : (id === 'nota' ? 'nota' : 'other')),
          minimized: this.state.minimizedPanels.has(id),
          focused: id === activeMod,
          locked: Boolean(window.isPanelLockedOrPinned && window.isPanelLockedOrPinned(id)),
          visibleInFov: prev.visibleInFov !== false
        });
      });

      // Authoritative active-module context resolution:
      // The explicitly selected module in the top Multi-QR bar (Video / Notes / Animal Cell / Plant Cell)
      // ALWAYS governs Exploded View visibility. Background locked 3D cells NEVER override Video or Notes.
      const cqHud = document.getElementById('cellquest-ar-hud');
      const is3DHudVisible = !!(cqHud && !cqHud.classList.contains('hidden') && getComputedStyle(cqHud).display !== 'none');
      const cqCtrl = window.CellQuestARController || (kotak && kotak.CellQuestARController) || null;
      const hasActive3DCell = !!(cqCtrl && cqCtrl.cells && ((cqCtrl.cells.animal && cqCtrl.cells.animal.isActive) || (cqCtrl.cells.plant && cqCtrl.cells.plant.isActive)));

      let nextCtx = 'idle';
      if (isScanning) {
        nextCtx = 'scanning';
      } else if (activeMod === 'video' && !this.state.minimizedPanels.has('video')) {
        nextCtx = 'video';
      } else if (activeMod === 'nota' && !this.state.minimizedPanels.has('nota')) {
        nextCtx = 'nota';
      } else if (is3DModule(activeMod) && !this.state.minimizedPanels.has(activeMod)) {
        nextCtx = '3d';
      } else if (is3DHudVisible && hasActive3DCell) {
        nextCtx = '3d';
      } else if (activeSet.length > 0) {
        const first3D = activeSet.find((id) => is3DModule(id) && !this.state.minimizedPanels.has(id));
        const firstVisible = activeSet.find((id) => !this.state.minimizedPanels.has(id));
        if (first3D && is3DHudVisible) nextCtx = '3d';
        else if (firstVisible === 'video') nextCtx = 'video';
        else if (firstVisible === 'nota') nextCtx = 'nota';
        else if (is3DModule(firstVisible)) nextCtx = '3d';
      }

      this.state.context = nextCtx;
      this.state.immersive = isImmersive;

      const body = document.body;
      if (body) {
        body.dataset.arsContext = nextCtx;
        body.classList.toggle('ars-ctx-video', nextCtx === 'video');
        body.classList.toggle('ars-ctx-nota', nextCtx === 'nota');
        body.classList.toggle('ars-ctx-3d', nextCtx === '3d');
        body.classList.toggle('ars-ctx-scanning', nextCtx === 'scanning');
        body.classList.toggle('ars-ctx-immersive', isImmersive);
        body.classList.toggle('ars-multi-active', activeSet.length > 1);
      }

      // Independent per-module Focus Mode sync: switching Multi-QR modules NEVER resets other modules' focus states!
      this._syncIndependentFocusDOM();

      // Auto-collapse multi-panel drawer when entering video/nota/immersive to maximize content space
      if ((nextCtx === 'video' || nextCtx === 'nota' || isImmersive) && this.state.barExpanded && !this.state.focusQrOpen) {
        this.setBarExpanded(false);
      }

      // Coordinate Exploded View dock strictly with authoritative selected module (preserving explosion percentages!)
      if (cqCtrl && cqCtrl.explodedDock) {
        if (nextCtx === '3d') {
          cqCtrl.explodedDock.setSuspended('non-3d-module', false);
          if (typeof cqCtrl.syncExplodedDockForActiveCells === 'function') {
            const pref = activeMod === 'cellquest-plant' ? 'plant' : (activeMod === 'cellquest-animal' ? 'animal' : cqCtrl.focusedCell);
            cqCtrl.syncExplodedDockForActiveCells(pref);
          }
        } else {
          cqCtrl.explodedDock.setSuspended('non-3d-module', true);
        }
      }

      this.syncMultiBarLabels();
      this.syncLayoutMetrics();
      } finally {
        this.state._syncingContext = false;
      }
    },

    /**
     * Minimize or restore a learning panel without destroying its iframe / scroll state or resetting other QRs.
     */
    toggleMinimizePanel(panelId) {
      if (!panelId) return false;
      const isMin = this.state.minimizedPanels.has(panelId);
      if (isMin) {
        this.state.minimizedPanels.delete(panelId);
      } else {
        this.state.minimizedPanels.add(panelId);
      }
      this._applyMinimizedVisual(panelId, !isMin);
      this.syncContext();
      return !isMin;
    },

    restorePanel(panelId) {
      if (!panelId) return;
      if (this.state.minimizedPanels.has(panelId)) {
        this.state.minimizedPanels.delete(panelId);
        this._applyMinimizedVisual(panelId, false);
        this.syncContext({ activeModule: panelId });
      }
    },

    _applyMinimizedVisual(panelId, minimized) {
      // Never remove or reload iframes — toggle CSS visibility class only!
      const spatialEl = document.querySelector(`[data-spatial-panel="${panelId}"], #spatial-panel-${panelId}`);
      if (spatialEl) {
        spatialEl.classList.toggle('ars-panel-minimized', minimized);
      }
      const kotak = window.KotakARSELNEL;
      if (kotak && kotak.state && kotak.state.activeModule === panelId) {
        const floating = document.getElementById('floating-ar-anchor');
        if (floating) floating.classList.toggle('ars-panel-minimized', minimized);
      }
    },

    /**
     * Updates the compact edge pointer's degree pill text cleanly & refreshes collision-safe zone.
     */
    updatePointerDegree(deg) {
      const degEl = document.getElementById('pov-pointer-deg-pill');
      if (degEl && Number.isFinite(deg)) {
        degEl.textContent = `${Math.round(deg)}°`;
      }
      this.syncLayoutMetrics();
    },

    getState() {
      return {
        context: this.state.context,
        immersive: this.state.immersive,
        contentFocus: this.state.contentFocus,
        focusedModules: {
          video: Boolean(this.state.focusedModules.video),
          nota: Boolean(this.state.focusedModules.nota)
        },
        barExpanded: this.state.barExpanded,
        pointerExpanded: this.state.pointerExpanded,
        activeCount: this.getActiveCount(),
        minimizedPanels: Array.from(this.state.minimizedPanels),
        registeredPanels: Array.from(this.state.registeredPanels.values())
      };
    }
  };

  window.ARSELNEL_ADAPTIVE_UI = AdaptiveUI;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AdaptiveUI.init());
  } else {
    AdaptiveUI.init();
  }
})();
