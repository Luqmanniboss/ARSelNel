/**
 * ARSelNel Phase 4.1.2 — Adaptive Compact Dock, Inline CellQuest Theme & Dynamic HUD Layout Manager
 *
 * - CellQuest 3D: Mounts INLINE directly below `#cell-stage` (never covers the 3D model!),
 *   styled cleanly to match ARSelNel's bright purple/indigo theme, consolidated with existing controls.
 * - Kotak ARSelNel: Adaptive Compact Dock that starts collapsed on mobile, dynamically positions
 *   itself above whichever AR bottom HUD panel (`#cq-bottom-pov-dock`, `#cq-bottom-controls`,
 *   `#cq-hint-pill`) is currently visible using live `getBoundingClientRect()` + `visualViewport`,
 *   and cleanly suspends/restores when `#cq-organelle-card` opens/closes without resetting state.
 * - Accurate context-aware BM/EN help copy (Kotak never mentions Focus Organelle).
 */
(function (global) {
  'use strict';

  const COPY = {
    ms: {
      badge: 'EXPLODED VIEW',
      normal: 'Paparan Normal',
      explode: 'Pisahkan Organel',
      reassemble: 'Cantumkan Semula',
      resetView: 'Reset Pandangan',
      focus: 'Fokus Organel',
      backCell: 'Kembali ke Sel',
      fitAll: 'Muatkan Semua',
      showLabels: 'Papar Label',
      hideLabels: 'Sembunyi Label',
      sliderLabel: 'Tahap Pemisahan',
      animal: 'Sel Haiwan',
      plant: 'Sel Tumbuhan',
      disclaimer: 'Visualisasi pendidikan — dalam sel hidup, organel kekal berada di dalam sitoplasma.',
      helpTitle: 'Panduan Ringkas',
      helpBodyCellquest: 'Seret pelungsur (0–100%) untuk memisahkan organel. Ketik organel lalu tekan Fokus Organel untuk mendekatinya.',
      helpBodyKotak: 'Seret pelungsur (0–100%) untuk memisahkan organel. Ketik mana-mana organel pada model AR untuk membaca nama dan fungsinya.',
      toggleOpen: 'Buka Kawalan Pisah Organel',
      toggleClose: 'Lipat Kawalan'
    },
    en: {
      badge: 'EXPLODED VIEW',
      normal: 'Normal View',
      explode: 'Explode Cell',
      reassemble: 'Reassemble Cell',
      resetView: 'Reset View',
      focus: 'Focus Organelle',
      backCell: 'Back to Cell',
      fitAll: 'Fit All',
      showLabels: 'Show Labels',
      hideLabels: 'Hide Labels',
      sliderLabel: 'Separation Level',
      animal: 'Animal Cell',
      plant: 'Plant Cell',
      disclaimer: 'Educational visualisation — in a living cell, organelles remain inside the cytoplasm.',
      helpTitle: 'Quick Guide',
      helpBodyCellquest: 'Drag the slider (0–100%) to separate organelles. Tap an organelle then press Focus Organelle to inspect it closely.',
      helpBodyKotak: 'Drag the slider (0–100%) to separate organelles. Tap any organelle on the AR model to read its name and function.',
      toggleOpen: 'Open Explode Cell Controls',
      toggleClose: 'Collapse Controls'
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
    if (document.getElementById('arselnel-exploded-dock-css')) return;
    const style = document.createElement('style');
    style.id = 'arselnel-exploded-dock-css';
    style.textContent = `
      /* === INLINE CELLQUEST 3D THEME (Mounts below #cell-stage, NEVER covers 3D model) === */
      .ars-exp-dock.ars-exp-inline {
        position: relative;
        left: auto;
        bottom: auto;
        transform: none;
        width: 100%;
        max-width: 100%;
        margin: 10px 0 4px 0;
        z-index: 5;
        background: linear-gradient(135deg, #f8f7ff 0%, #f0f9ff 100%);
        border: 1px solid rgba(124, 58, 237, 0.22);
        border-radius: 14px;
        color: #1e1b4b;
        box-shadow: 0 4px 14px rgba(109, 40, 217, 0.08);
        padding: 9px 12px;
        box-sizing: border-box;
        font-family: 'Nunito', 'Plus Jakarta Sans', system-ui, sans-serif;
      }
      .ars-exp-dock.ars-exp-inline .ars-exp-pct { color: #6d28d9; }
      .ars-exp-dock.ars-exp-inline .ars-exp-icon-btn {
        background: #fff;
        border: 1px solid rgba(124, 58, 237, 0.24);
        color: #4c1d95;
      }
      .ars-exp-dock.ars-exp-inline .ars-exp-btn {
        background: #fff;
        border: 1px solid rgba(124, 58, 237, 0.22);
        color: #312e81;
      }
      .ars-exp-dock.ars-exp-inline .ars-exp-btn:hover:not(:disabled) {
        background: #f5f3ff;
        border-color: rgba(124, 58, 237, 0.45);
      }
      .ars-exp-dock.ars-exp-inline .ars-exp-btn.primary {
        background: linear-gradient(135deg, #7c3aed, #4f46e5);
        border-color: transparent;
        color: #fff;
      }
      .ars-exp-dock.ars-exp-inline .ars-exp-btn.accent {
        background: linear-gradient(135deg, #0891b2, #0d9488);
        border-color: transparent;
        color: #fff;
      }
      .ars-exp-dock.ars-exp-inline .ars-exp-btn.active-mode {
        border-color: #7c3aed;
        box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.22);
      }
      .ars-exp-dock.ars-exp-inline .ars-exp-note { color: #475569; }
      .ars-exp-dock.ars-exp-inline .ars-exp-help-box {
        background: #ecfeff;
        border-color: rgba(6, 182, 212, 0.35);
        color: #164e63;
      }

      /* === FLOATING ADAPTIVE COMPACT DOCK FOR KOTAK ARSELNEL === */
      .ars-exp-dock.ars-exp-ctx-kotak {
        position: fixed;
        left: 50%;
        bottom: calc(14px + env(safe-area-inset-bottom, 0px));
        transform: translateX(-50%);
        z-index: 2550;
        width: min(440px, calc(100vw - 20px));
        max-width: calc(100vw - 16px);
        background: rgba(15, 23, 42, 0.90);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(167, 139, 250, 0.40);
        border-radius: 16px;
        color: #f8fafc;
        box-shadow: 0 10px 28px rgba(2, 6, 23, 0.48);
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
        padding: 8px 11px;
        box-sizing: border-box;
        transition: opacity 0.2s ease;
        pointer-events: auto;
      }
      /* Automatic UI state coordination: never compete with organelle info card, POV setup, Video/Nota panels, or Scanning */
      body.cq-organelle-open .ars-exp-dock.ars-exp-ctx-kotak,
      body.has-pov-setup .ars-exp-dock.ars-exp-ctx-kotak,
      body.ars-ctx-video .ars-exp-dock.ars-exp-ctx-kotak,
      body.ars-ctx-nota .ars-exp-dock.ars-exp-ctx-kotak,
      body.ars-ctx-scanning .ars-exp-dock.ars-exp-ctx-kotak,
      body.ars-ctx-immersive:not(.ars-ctx-3d) .ars-exp-dock.ars-exp-ctx-kotak,
      .ars-exp-dock.ars-exp-hidden,
      .ars-exp-dock.ars-exp-suspended {
        display: none !important;
      }
      /* Ensure organelle info card stays responsive & internally scrollable on small phones */
      #cq-organelle-card {
        max-height: min(64dvh, calc(100dvh - 130px)) !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
      }

      /* === SHARED COMPONENT STYLES === */
      .ars-exp-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 6px;
      }
      .ars-exp-title-wrap {
        display: flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
        flex: 1 1 auto;
        cursor: pointer;
      }
      .ars-exp-pill {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.05em;
        padding: 3px 8px;
        border-radius: 999px;
        background: linear-gradient(135deg, #7c3aed, #06b6d4);
        color: #fff;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .ars-exp-pct {
        font-size: 12px;
        font-weight: 800;
        color: #67e8f9;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .ars-exp-cell-tabs {
        display: flex;
        gap: 4px;
        background: rgba(255,255,255,0.10);
        padding: 2px;
        border-radius: 999px;
        flex-shrink: 0;
      }
      @media (max-width: 520px) {
        .ars-exp-dock:not(.ars-exp-inline) .ars-exp-cell-tabs {
          order: 3;
          width: 100%;
          justify-content: center;
          margin-top: 2px;
        }
        .ars-exp-dock:not(.ars-exp-inline) .ars-exp-cell-tab {
          flex: 1 1 50%;
          text-align: center;
          padding: 4px 10px;
        }
      }
      .ars-exp-cell-tab {
        border: none;
        background: transparent;
        color: #cbd5e1;
        font-size: 10.5px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 999px;
        cursor: pointer;
        white-space: nowrap;
      }
      .ars-exp-cell-tab.active {
        background: #7c3aed;
        color: #fff;
      }
      .ars-exp-icon-btn {
        border: 1px solid rgba(255,255,255,0.20);
        background: rgba(255,255,255,0.09);
        color: #e2e8f0;
        width: 26px;
        height: 26px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .ars-exp-slider-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 6px;
      }
      .ars-exp-slider {
        flex: 1;
        height: 6px;
        accent-color: #7c3aed;
        cursor: pointer;
        touch-action: none;
      }
      .ars-exp-ctx-kotak .ars-exp-slider { accent-color: #22d3ee; }
      .ars-exp-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .ars-exp-actions-secondary {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 5px;
      }
      .ars-exp-btn {
        flex: 1 1 auto;
        min-height: 32px;
        padding: 5px 8px;
        border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.18);
        background: rgba(255,255,255,0.09);
        color: #f8fafc;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
      }
      .ars-exp-btn:hover:not(:disabled) { background: rgba(255,255,255,0.17); }
      .ars-exp-btn:disabled { opacity: 0.42; cursor: not-allowed; }
      .ars-exp-btn.primary {
        background: linear-gradient(135deg, #7c3aed, #2563eb);
        border-color: rgba(167, 139, 250, 0.6);
      }
      .ars-exp-btn.accent {
        background: linear-gradient(135deg, #0891b2, #0d9488);
        border-color: rgba(103, 232, 249, 0.55);
      }
      .ars-exp-btn.active-mode {
        border-color: #22d3ee;
        box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.45);
      }
      .ars-exp-note {
        margin-top: 6px;
        font-size: 10.5px;
        line-height: 1.35;
        color: #cbd5e1;
      }
      .ars-exp-help-box {
        margin-top: 6px;
        padding: 7px 9px;
        border-radius: 10px;
        background: rgba(34, 211, 238, 0.12);
        border: 1px solid rgba(34, 211, 238, 0.3);
        font-size: 11px;
        line-height: 1.4;
        color: #e0f2fe;
        display: none;
      }
      .ars-exp-help-box.open { display: block; }
      .ars-exp-dock.collapsed .ars-exp-body { display: none; }
      .ars-exp-dock.collapsed .ars-exp-header { margin-bottom: 0; }
      @media (max-width: 640px) {
        .ars-exp-dock.ars-exp-ctx-kotak {
          width: calc(100vw - 16px);
          padding: 7px 10px;
          border-radius: 14px;
        }
        .ars-exp-btn { font-size: 11px; padding: 5px 7px; min-height: 33px; }
        .ars-exp-slider { height: 9px; }
      }
    `;
    document.head.appendChild(style);
  }

  class ImmersiveExplodedDock {
    constructor(options) {
      this.hostContext = (options && options.context) || 'cellquest';
      this.inlineMountBefore = (options && options.inlineMountBefore) || null;
      this.inlineMountParent = (options && options.inlineMountParent) || null;
      this.isInline = !!(this.hostContext === 'cellquest' && (this.inlineMountParent || this.inlineMountBefore));
      this.callbacks = (options && options.callbacks) || {};
      this.controllers = new Map();
      this.activeKey = null;
      // Kotak starts compact (collapsed) on phones/tablets; CellQuest inline starts open on desktop & compact on narrow phones
      const isNarrow = typeof window !== 'undefined' && window.innerWidth <= 768;
      this.collapsed = this.hostContext === 'kotak' ? isNarrow : (typeof window !== 'undefined' && window.innerWidth <= 430);
      this.helpOpen = false;
      this.selectedOrganelleId = null;
      this.isFocusedOnOrganelle = false;
      this.labelsVisible = true;
      this.suspendReasons = new Set();
      this.rootEl = null;
      this._langHandler = null;
      this._layoutHandler = null;
      this._bodyObserver = null;

      injectStyles();
      this._buildDom();
      this._bindLanguageListener();
      if (this.hostContext === 'kotak') {
        this._bindKotakDynamicLayout();
      }
    }

    _buildDom() {
      // Prevent duplicate Exploded View dock instances across repeated state transitions
      const existing = document.getElementById('arselnel-exploded-dock');
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
      const el = document.createElement('section');
      el.id = 'arselnel-exploded-dock';
      el.className = 'ars-exp-dock ars-exp-hidden'
        + (this.isInline ? ' ars-exp-inline' : '')
        + (this.hostContext === 'kotak' ? ' ars-exp-ctx-kotak' : '')
        + (this.collapsed ? ' collapsed' : '');
      el.setAttribute('aria-label', 'Exploded View Controls');

      const hasCameraNav = !!(this.callbacks.onFocusOrganelle || this.callbacks.onFitAll);
      const showResetInDock = !this.isInline && !!this.callbacks.onResetView;

      el.innerHTML = `
        <div class="ars-exp-header">
          <div class="ars-exp-title-wrap" data-exp="headerToggle">
            <span class="ars-exp-pill" data-exp="badge">EXPLODED VIEW</span>
            <span class="ars-exp-pct" data-exp="pct">0%</span>
          </div>
          <div class="ars-exp-cell-tabs" data-exp="cellTabs" style="display:none;"></div>
          <div style="display:flex;align-items:center;gap:5px;">
            <button type="button" class="ars-exp-icon-btn" data-exp="helpBtn" title="Guide">?</button>
            <button type="button" class="ars-exp-icon-btn" data-exp="collapseBtn" title="Toggle">▾</button>
          </div>
        </div>
        <div class="ars-exp-body">
          <div class="ars-exp-slider-row">
            <input type="range" min="0" max="100" step="1" value="0" class="ars-exp-slider" data-exp="slider" aria-label="Separation Level" />
          </div>
          <div class="ars-exp-actions">
            <button type="button" class="ars-exp-btn active-mode" data-exp="normalBtn">Normal View</button>
            <button type="button" class="ars-exp-btn primary" data-exp="explodeBtn">Explode Cell</button>
            ${showResetInDock ? '<button type="button" class="ars-exp-btn" data-exp="resetBtn">Reset View</button>' : ''}
          </div>
          ${hasCameraNav ? `
          <div class="ars-exp-actions-secondary" data-exp="navRow">
            <button type="button" class="ars-exp-btn accent" data-exp="focusBtn" disabled>Focus Organelle</button>
            <button type="button" class="ars-exp-btn" data-exp="backCellBtn" style="display:none;">Back to Cell</button>
            <button type="button" class="ars-exp-btn" data-exp="fitAllBtn">Fit All</button>
          </div>` : ''}
          <div class="ars-exp-note" data-exp="disclaimer"></div>
          <div class="ars-exp-help-box" data-exp="helpBox"></div>
        </div>
      `;

      if (this.isInline && this.inlineMountBefore && this.inlineMountBefore.parentNode) {
        this.inlineMountBefore.parentNode.insertBefore(el, this.inlineMountBefore);
      } else if (this.isInline && this.inlineMountParent) {
        this.inlineMountParent.appendChild(el);
      } else {
        document.body.appendChild(el);
      }
      this.rootEl = el;

      ['pointerdown', 'touchstart', 'mousedown', 'wheel'].forEach((evt) => {
        el.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
      });

      this.els = {
        headerToggle: el.querySelector('[data-exp="headerToggle"]'),
        badge: el.querySelector('[data-exp="badge"]'),
        pct: el.querySelector('[data-exp="pct"]'),
        cellTabs: el.querySelector('[data-exp="cellTabs"]'),
        helpBtn: el.querySelector('[data-exp="helpBtn"]'),
        collapseBtn: el.querySelector('[data-exp="collapseBtn"]'),
        slider: el.querySelector('[data-exp="slider"]'),
        normalBtn: el.querySelector('[data-exp="normalBtn"]'),
        explodeBtn: el.querySelector('[data-exp="explodeBtn"]'),
        resetBtn: el.querySelector('[data-exp="resetBtn"]'),
        focusBtn: el.querySelector('[data-exp="focusBtn"]'),
        backCellBtn: el.querySelector('[data-exp="backCellBtn"]'),
        fitAllBtn: el.querySelector('[data-exp="fitAllBtn"]'),
        disclaimer: el.querySelector('[data-exp="disclaimer"]'),
        helpBox: el.querySelector('[data-exp="helpBox"]')
      };

      this.els.slider.addEventListener('input', (e) => {
        const ctrl = this.getActiveController();
        const val = Number(e.target.value);
        if (ctrl) ctrl.setTargetPercent(val, { immediate: true });
        if (this.callbacks.onSliderChange) this.callbacks.onSliderChange(val);
      });

      this.els.normalBtn.addEventListener('click', () => {
        const ctrl = this.getActiveController();
        if (ctrl) ctrl.reassemble();
        if (this.callbacks.onReassemble) this.callbacks.onReassemble();
      });

      this.els.explodeBtn.addEventListener('click', () => {
        const ctrl = this.getActiveController();
        if (!ctrl) return;
        const st = ctrl.getState();
        if (st.targetPercent >= 50) {
          ctrl.reassemble();
          if (this.callbacks.onReassemble) this.callbacks.onReassemble();
        } else {
          ctrl.explode();
          if (this.callbacks.onExplode) this.callbacks.onExplode();
        }
      });

      if (this.els.resetBtn) {
        this.els.resetBtn.addEventListener('click', () => {
          if (this.callbacks.onResetView) {
            this.callbacks.onResetView();
          } else {
            const ctrl = this.getActiveController();
            if (ctrl) ctrl.reset();
          }
        });
      }

      if (this.els.focusBtn) {
        this.els.focusBtn.addEventListener('click', () => {
          if (this.callbacks.onFocusOrganelle) this.callbacks.onFocusOrganelle(this.selectedOrganelleId);
        });
      }
      if (this.els.backCellBtn) {
        this.els.backCellBtn.addEventListener('click', () => {
          if (this.callbacks.onBackToCell) this.callbacks.onBackToCell();
        });
      }
      if (this.els.fitAllBtn) {
        this.els.fitAllBtn.addEventListener('click', () => {
          if (this.callbacks.onFitAll) this.callbacks.onFitAll();
        });
      }

      const toggleCollapse = () => {
        this.setCollapsed(!this.collapsed);
      };
      this.els.collapseBtn.addEventListener('click', toggleCollapse);
      this.els.headerToggle.addEventListener('click', toggleCollapse);

      this.els.helpBtn.addEventListener('click', () => {
        if (this.collapsed) this.setCollapsed(false);
        this.helpOpen = !this.helpOpen;
        this.els.helpBox.classList.toggle('open', this.helpOpen);
        if (this.hostContext === 'kotak') this.updateDynamicPosition();
      });

      this.refreshCopy();
    }

    _bindKotakDynamicLayout() {
      this._layoutHandler = () => this.updateDynamicPosition();
      global.addEventListener('resize', this._layoutHandler, { passive: true });
      global.addEventListener('orientationchange', this._layoutHandler, { passive: true });
      if (global.visualViewport) {
        global.visualViewport.addEventListener('resize', this._layoutHandler, { passive: true });
        global.visualViewport.addEventListener('scroll', this._layoutHandler, { passive: true });
      }
      // Observe body class & organelle card changes to auto-suspend & reposition dynamically
      if (typeof MutationObserver !== 'undefined') {
        this._bodyObserver = new MutationObserver(() => {
          this.syncOrganelleCardSuspension();
          this.updateDynamicPosition();
        });
        this._bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
        const orgCard = document.getElementById('cq-organelle-card');
        if (orgCard) {
          this._bodyObserver.observe(orgCard, { attributes: true, attributeFilter: ['class', 'style'] });
        }
        const povDock = document.getElementById('cq-bottom-pov-dock');
        if (povDock) {
          this._bodyObserver.observe(povDock, { attributes: true, attributeFilter: ['class', 'style'] });
        }
      }
      this.syncOrganelleCardSuspension();
      this.updateDynamicPosition();
    }

    syncOrganelleCardSuspension() {
      if (this.hostContext !== 'kotak') return;
      const card = document.getElementById('cq-organelle-card');
      const cardOpen = document.body.classList.contains('cq-organelle-open') ||
        !!(card && !card.classList.contains('hidden') && global.getComputedStyle(card).display !== 'none' && card.getBoundingClientRect().height > 10);
      const povSetup = document.body.classList.contains('has-pov-setup');
      const non3DSelected = document.body.classList.contains('ars-ctx-video') ||
        document.body.classList.contains('ars-ctx-nota') ||
        document.body.classList.contains('ars-ctx-scanning');
      const inspBar = document.querySelector('.ars-insp-bar');
      const inspActive = document.body.classList.contains('ars-inspect-active') ||
        !!(inspBar && global.getComputedStyle(inspBar).display !== 'none');
      this.setSuspended('organelle-card', cardOpen);
      this.setSuspended('pov-setup', povSetup);
      this.setSuspended('non-3d-module', non3DSelected);
      if (!inspActive && this.suspendReasons.has('organelle-inspect')) {
        this.setSuspended('organelle-inspect', false);
      }
    }

    setSuspended(reason, isSuspended) {
      if (isSuspended) {
        this.suspendReasons.add(reason);
      } else {
        this.suspendReasons.delete(reason);
      }
      if (this.rootEl) {
        this.rootEl.classList.toggle('ars-exp-suspended', this.suspendReasons.size > 0);
      }
      if (this.hostContext === 'kotak' && global.ARSELNEL_ADAPTIVE_UI && typeof global.ARSELNEL_ADAPTIVE_UI.syncLayoutMetrics === 'function') {
        requestAnimationFrame(() => global.ARSELNEL_ADAPTIVE_UI.syncLayoutMetrics());
      }
    }

    /**
     * Dynamic HUD Layout Manager for Kotak ARSelNel:
     * Measures the live bounding rectangles of visible bottom HUD panels
     * (#cq-bottom-pov-dock, #cq-bottom-controls) + visualViewport
     * so the Exploded View dock sits cleanly 10px above the POV Lock / bottom control panel
     * and NEVER overlaps Reposition, Unlock View, hint pill, or directional pointers.
     */
    updateDynamicPosition() {
      if (!this.rootEl || this.hostContext !== 'kotak') return;
      const vpH = (global.visualViewport && global.visualViewport.height) || global.innerHeight || 800;
      const winH = global.innerHeight || vpH;
      const vpBottomOffset = Math.max(0, winH - ((global.visualViewport ? global.visualViewport.offsetTop : 0) + vpH));

      // Anchor directly above the active bottom control dock (#cq-bottom-pov-dock or #cq-bottom-controls)
      const bottomHudIds = ['cq-bottom-pov-dock', 'cq-bottom-controls'];
      let highestBottomHudTop = vpH;
      let foundBottomHud = false;

      for (let i = 0; i < bottomHudIds.length; i++) {
        const el = document.getElementById(bottomHudIds[i]);
        if (!el || el.classList.contains('hidden')) continue;
        const st = global.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) continue;
        const rect = el.getBoundingClientRect();
        // Only count elements sitting in the lower half of the viewport
        if (rect.height > 4 && rect.width > 4 && rect.top > vpH * 0.40 && rect.top < highestBottomHudTop) {
          highestBottomHudTop = rect.top;
          foundBottomHud = true;
        }
      }

      const gap = 10;
      let targetBottomPx;
      if (foundBottomHud) {
        targetBottomPx = Math.round((winH - highestBottomHudTop) + gap);
      } else {
        targetBottomPx = Math.round(14 + vpBottomOffset);
      }

      // Clamp so dock never collides with top navigation HUD (keep at least 110px from top)
      const dockH = this.rootEl.getBoundingClientRect().height || (this.collapsed ? 46 : 165);
      const maxBottomPx = Math.max(16, winH - dockH - 110);
      targetBottomPx = Math.min(maxBottomPx, Math.max(12, targetBottomPx));
      this.rootEl.style.bottom = targetBottomPx + 'px';

      if (global.ARSELNEL_ADAPTIVE_UI && typeof global.ARSELNEL_ADAPTIVE_UI.syncLayoutMetrics === 'function') {
        global.ARSELNEL_ADAPTIVE_UI.syncLayoutMetrics();
      }
    }

    _bindLanguageListener() {
      this._langHandler = () => this.refreshCopy();
      global.addEventListener('arselnel:language-changed', this._langHandler);
      global.addEventListener('arselnel:langchange', this._langHandler);
    }

    setCollapsed(collapsed) {
      this.collapsed = !!collapsed;
      if (this.rootEl) this.rootEl.classList.toggle('collapsed', this.collapsed);
      this.refreshCopy();
      if (this.hostContext === 'kotak') {
        requestAnimationFrame(() => this.updateDynamicPosition());
      }
    }

    setSelectedOrganelle(id) {
      this.selectedOrganelleId = id || null;
      if (this.els && this.els.focusBtn) {
        this.els.focusBtn.disabled = !this.selectedOrganelleId;
      }
    }

    setFocusedState(focused) {
      this.isFocusedOnOrganelle = !!focused;
      if (this.els && this.els.backCellBtn) {
        this.els.backCellBtn.style.display = this.isFocusedOnOrganelle ? '' : 'none';
      }
    }

    setLabelsVisible(visible) {
      this.labelsVisible = !!visible;
      this.refreshCopy();
    }

    getDockHeight() {
      // Inline dock sits OUTSIDE #cell-stage so it reserves 0px inside the 3D canvas!
      if (this.isInline) return 0;
      if (!this.rootEl || this.rootEl.classList.contains('ars-exp-hidden') || this.rootEl.classList.contains('ars-exp-suspended')) return 0;
      return this.rootEl.getBoundingClientRect().height || 0;
    }

    registerController(key, controller) {
      this.controllers.set(key, controller);
      if (!this.activeKey || !this.controllers.has(this.activeKey)) {
        this.activeKey = key;
      }
      this.syncVisibility();
      this.renderCellTabs();
      this.syncFromActive();
    }

    unregisterController(key) {
      this.controllers.delete(key);
      if (this.activeKey === key) {
        const first = this.controllers.keys().next();
        this.activeKey = first.done ? null : first.value;
      }
      this.syncVisibility();
      this.renderCellTabs();
      this.syncFromActive();
    }

    setActiveKey(key) {
      if (this.controllers.has(key)) {
        this.activeKey = key;
        this.renderCellTabs();
        this.syncFromActive();
      }
    }

    getActiveController() {
      return this.activeKey ? this.controllers.get(this.activeKey) : null;
    }

    syncVisibility(forceVisible) {
      if (!this.rootEl) return;
      const hasAttached = Array.from(this.controllers.values()).some((c) => c.getState().attached);
      const show = forceVisible !== undefined ? forceVisible : hasAttached;
      this.rootEl.classList.toggle('ars-exp-hidden', !show);
      if (show && this.hostContext === 'kotak') {
        this.syncOrganelleCardSuspension();
        requestAnimationFrame(() => this.updateDynamicPosition());
      }
    }

    renderCellTabs() {
      if (!this.els || !this.els.cellTabs) return;
      const keys = Array.from(this.controllers.keys()).filter((k) => {
        const c = this.controllers.get(k);
        return c && c.getState().attached;
      });
      if (keys.length <= 1) {
        this.els.cellTabs.style.display = 'none';
        return;
      }
      const c = COPY[getLang()];
      this.els.cellTabs.style.display = 'flex';
      this.els.cellTabs.innerHTML = '';
      keys.forEach((k) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ars-exp-cell-tab' + (k === this.activeKey ? ' active' : '');
        btn.textContent = k === 'plant' ? c.plant : c.animal;
        btn.addEventListener('click', () => this.setActiveKey(k));
        this.els.cellTabs.appendChild(btn);
      });
    }

    syncFromActive() {
      const ctrl = this.getActiveController();
      if (!ctrl || !this.els) return;
      const st = ctrl.getState();
      const c = COPY[getLang()];
      this.els.pct.textContent = st.currentPercent + '%';
      this.els.slider.value = String(st.currentPercent);
      this.els.normalBtn.classList.toggle('active-mode', st.targetPercent === 0);
      this.els.explodeBtn.classList.toggle('active-mode', st.targetPercent > 0);
      this.els.explodeBtn.textContent = st.targetPercent >= 50 ? c.reassemble : c.explode;
    }

    refreshCopy() {
      if (!this.els) return;
      const c = COPY[getLang()];
      this.els.badge.textContent = c.badge;
      this.els.normalBtn.textContent = c.normal;
      if (this.els.resetBtn) this.els.resetBtn.textContent = c.resetView;
      if (this.els.focusBtn) this.els.focusBtn.textContent = c.focus;
      if (this.els.backCellBtn) this.els.backCellBtn.textContent = c.backCell;
      if (this.els.fitAllBtn) this.els.fitAllBtn.textContent = c.fitAll;
      this.els.slider.setAttribute('aria-label', c.sliderLabel);
      this.els.disclaimer.textContent = c.disclaimer;
      const helpBody = this.hostContext === 'kotak' ? c.helpBodyKotak : c.helpBodyCellquest;
      this.els.helpBox.textContent = `${c.helpTitle}: ${helpBody}`;
      this.els.collapseBtn.textContent = this.collapsed ? '▴' : '▾';
      this.els.collapseBtn.title = this.collapsed ? c.toggleOpen : c.toggleClose;
      this.renderCellTabs();
      this.syncFromActive();
    }

    dispose() {
      if (this._langHandler) {
        global.removeEventListener('arselnel:language-changed', this._langHandler);
        global.removeEventListener('arselnel:langchange', this._langHandler);
      }
      if (this._layoutHandler) {
        global.removeEventListener('resize', this._layoutHandler);
        global.removeEventListener('orientationchange', this._layoutHandler);
        if (global.visualViewport) {
          global.visualViewport.removeEventListener('resize', this._layoutHandler);
          global.visualViewport.removeEventListener('scroll', this._layoutHandler);
        }
      }
      if (this._bodyObserver) {
        this._bodyObserver.disconnect();
        this._bodyObserver = null;
      }
      if (this.rootEl && this.rootEl.parentNode) {
        this.rootEl.parentNode.removeChild(this.rootEl);
      }
      this.controllers.clear();
      this.rootEl = null;
    }
  }

  global.ImmersiveExplodedDock = ImmersiveExplodedDock;
})(typeof window !== 'undefined' ? window : globalThis);
