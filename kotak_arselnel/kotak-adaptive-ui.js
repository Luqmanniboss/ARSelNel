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
      qrActive: (n) => `${n} QR Aktif`,
      addScanShort: '+ Imbas',
      addScanTitle: 'Imbas kad AR baharu untuk menambah panel (maksimum 4 modul serentak)',
      cancelScan: 'Batal',
      toggleExpand: 'Senarai QR aktif',
      minimize: 'Kecilkan',
      restore: 'Pulihkan',
      remove: 'Buang',
      maxReached: 'Had 4 QR aktif dicapai',
      immersiveExitHint: 'Mod Imersif Aktif',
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
      qrActive: (n) => `${n} Active QR`,
      addScanShort: '+ Scan',
      addScanTitle: 'Scan a new AR card to add a panel (up to 4 modules simultaneously)',
      cancelScan: 'Cancel',
      toggleExpand: 'Active QR list',
      minimize: 'Minimize',
      restore: 'Restore',
      remove: 'Remove',
      maxReached: '4 active QR limit reached',
      immersiveExitHint: 'Immersive Mode Active',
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
      this._wireLanguageListener();
      this.syncLayoutMetrics();
      this.syncContext();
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
        if (header) ro.observe(header);
        if (bar) ro.observe(bar);
        this.state.resizeObserver = ro;
      }
    },

    _wireLanguageListener() {
      const refresh = () => {
        this.syncMultiBarLabels();
      };
      window.addEventListener('arselnel:languageChanged', refresh);
      if (window.ArselnelI18n && typeof window.ArselnelI18n.onChange === 'function') {
        window.ArselnelI18n.onChange(refresh);
      }
    },

    syncLayoutMetrics() {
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
      this.syncPointerSafeZone();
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
        if (typeof kotak.state.activePanels.size === 'number') return kotak.state.activePanels.size;
        if (Array.isArray(kotak.state.activePanels)) return kotak.state.activePanels.length;
      }
      return this.state.registeredPanels.size;
    },

    /**
     * Sync registered panels, active learning context, and body classes.
     * Called automatically whenever activeModule, activePanels, scan mode, or panel size changes.
     */
    syncContext(opts = {}) {
      const kotak = window.KotakARSELNEL;
      const arState = kotak && kotak.state ? kotak.state : null;
      const activeMod = opts.activeModule !== undefined ? opts.activeModule : (arState ? arState.activeModule : null);
      const isScanning = opts.isScanning !== undefined ? opts.isScanning : Boolean(arState && arState.isAddScanMode);
      const panelSize = opts.panelSize !== undefined ? opts.panelSize : (arState ? arState.panelSize : null);
      const isImmersive = opts.immersive !== undefined ? Boolean(opts.immersive) : (panelSize === 'immersive');

      // Rebuild registered panel metadata without losing minimized flags
      const activeSet = arState && arState.activePanels ? Array.from(arState.activePanels) : [];
      const activeIds = new Set(activeSet);
      for (const existingId of Array.from(this.state.registeredPanels.keys())) {
        if (!activeIds.has(existingId)) {
          this.state.registeredPanels.delete(existingId);
          this.state.minimizedPanels.delete(existingId);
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

      let nextCtx = 'idle';
      if (isScanning) {
        nextCtx = 'scanning';
      } else if (activeMod === 'video' && !this.state.minimizedPanels.has('video')) {
        nextCtx = 'video';
      } else if (activeMod === 'nota' && !this.state.minimizedPanels.has('nota')) {
        nextCtx = 'nota';
      } else if (is3DModule(activeMod) && !this.state.minimizedPanels.has(activeMod)) {
        nextCtx = '3d';
      } else if (activeSet.length > 0) {
        const firstVisible = activeSet.find((id) => !this.state.minimizedPanels.has(id));
        if (firstVisible === 'video') nextCtx = 'video';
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

      // Auto-collapse multi-panel drawer when entering video/nota/immersive to maximize content space
      if ((nextCtx === 'video' || nextCtx === 'nota' || isImmersive) && this.state.barExpanded) {
        this.setBarExpanded(false);
      }

      this.syncMultiBarLabels();
      this.syncLayoutMetrics();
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
