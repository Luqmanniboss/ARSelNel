/**
 * ARSelNel Phase 4.1 — Competition-Quality Bilingual Exploded View UI Dock
 *
 * - Desktop: Compact floating dock at bottom-center (never obscures 3D model or organelle panel).
 * - Mobile: Collapsible bottom sheet with safe-area-inset, touch-friendly slider, zero horizontal overflow.
 * - Bilingual BM/EN synced live with ArselnelI18n (no reload required).
 * - Supports multi-cell independent control in Kotak ARSelNel (Animal & Plant simultaneously).
 */
(function (global) {
  'use strict';

  const COPY = {
    ms: {
      badge: 'EXPLODED VIEW',
      normal: 'Paparan Normal',
      explode: 'Pisahkan Organel',
      reassemble: 'Cantumkan Semula',
      reset: 'Tetapkan Semula',
      sliderLabel: 'Tahap Pemisahan',
      animal: 'Sel Haiwan',
      plant: 'Sel Tumbuhan',
      disclaimer: 'Visualisasi pendidikan — dalam sel hidup, organel kekal berada di dalam sitoplasma.',
      helpTitle: 'Panduan Ringkas',
      helpBody: 'Seret pelungsur (0–100%) untuk memisahkan organel. Ketik mana-mana organel untuk melihat nama dan fungsinya.',
      toggleOpen: 'Buka Kawalan Pisah Organel',
      toggleClose: 'Lipat Kawalan'
    },
    en: {
      badge: 'EXPLODED VIEW',
      normal: 'Normal View',
      explode: 'Explode Cell',
      reassemble: 'Reassemble Cell',
      reset: 'Reset View',
      sliderLabel: 'Separation Level',
      animal: 'Animal Cell',
      plant: 'Plant Cell',
      disclaimer: 'Educational visualisation — in a living cell, organelles remain inside the cytoplasm.',
      helpTitle: 'Quick Guide',
      helpBody: 'Drag the slider (0–100%) to separate organelles. Tap any organelle to inspect its name and function.',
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
      .ars-exp-dock {
        position: fixed;
        left: 50%;
        bottom: calc(14px + env(safe-area-inset-bottom, 0px));
        transform: translateX(-50%);
        z-index: 950;
        width: min(520px, calc(100vw - 24px));
        max-width: calc(100vw - 16px);
        background: rgba(15, 23, 42, 0.88);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(167, 139, 250, 0.35);
        border-radius: 18px;
        color: #f8fafc;
        box-shadow: 0 12px 32px rgba(2, 6, 23, 0.45);
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
        padding: 10px 14px;
        box-sizing: border-box;
        transition: transform 0.25s ease, opacity 0.25s ease;
        pointer-events: auto;
      }
      .ars-exp-dock.ars-exp-hidden {
        display: none !important;
      }
      .ars-exp-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
      }
      .ars-exp-title-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .ars-exp-pill {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.06em;
        padding: 3px 8px;
        border-radius: 999px;
        background: linear-gradient(135deg, #7c3aed, #06b6d4);
        color: #fff;
        white-space: nowrap;
      }
      .ars-exp-pct {
        font-size: 12px;
        font-weight: 700;
        color: #67e8f9;
        font-variant-numeric: tabular-nums;
      }
      .ars-exp-cell-tabs {
        display: flex;
        gap: 4px;
        background: rgba(255,255,255,0.08);
        padding: 2px;
        border-radius: 999px;
      }
      .ars-exp-cell-tab {
        border: none;
        background: transparent;
        color: #cbd5e1;
        font-size: 11px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
        cursor: pointer;
        white-space: nowrap;
      }
      .ars-exp-cell-tab.active {
        background: #7c3aed;
        color: #fff;
      }
      .ars-exp-icon-btn {
        border: 1px solid rgba(255,255,255,0.18);
        background: rgba(255,255,255,0.08);
        color: #e2e8f0;
        width: 28px;
        height: 28px;
        border-radius: 999px;
        font-size: 12px;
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
        gap: 10px;
        margin-bottom: 8px;
      }
      .ars-exp-slider {
        flex: 1;
        height: 6px;
        accent-color: #22d3ee;
        cursor: pointer;
        touch-action: none;
      }
      .ars-exp-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .ars-exp-btn {
        flex: 1 1 auto;
        min-height: 34px;
        padding: 6px 10px;
        border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.16);
        background: rgba(255,255,255,0.09);
        color: #f8fafc;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .ars-exp-btn:hover { background: rgba(255,255,255,0.16); }
      .ars-exp-btn.primary {
        background: linear-gradient(135deg, #7c3aed, #2563eb);
        border-color: rgba(167, 139, 250, 0.6);
      }
      .ars-exp-btn.active-mode {
        border-color: #22d3ee;
        box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.45);
      }
      .ars-exp-note {
        margin-top: 7px;
        font-size: 11px;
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
        .ars-exp-dock {
          bottom: calc(8px + env(safe-area-inset-bottom, 0px));
          width: calc(100vw - 16px);
          padding: 9px 11px;
          border-radius: 16px;
        }
        .ars-exp-btn { font-size: 11px; padding: 6px 8px; min-height: 36px; }
        .ars-exp-slider { height: 10px; }
      }
    `;
    document.head.appendChild(style);
  }

  class ImmersiveExplodedDock {
    constructor(options) {
      this.hostContext = (options && options.context) || 'cellquest';
      this.controllers = new Map(); // key ('animal'|'plant') -> ArExplodedViewController
      this.activeKey = null;
      this.collapsed = (typeof window !== 'undefined' && window.innerWidth <= 640);
      this.helpOpen = false;
      this.rootEl = null;
      this._langHandler = null;
      injectStyles();
      this._buildDom();
      this._bindLanguageListener();
    }

    _buildDom() {
      const el = document.createElement('section');
      el.id = 'arselnel-exploded-dock';
      el.className = 'ars-exp-dock ars-exp-hidden' + (this.collapsed ? ' collapsed' : '');
      el.setAttribute('aria-label', 'Exploded View Controls');
      el.innerHTML = `
        <div class="ars-exp-header">
          <div class="ars-exp-title-wrap">
            <span class="ars-exp-pill" data-exp="badge">EXPLODED VIEW</span>
            <span class="ars-exp-pct" data-exp="pct">0%</span>
          </div>
          <div class="ars-exp-cell-tabs" data-exp="cellTabs" style="display:none;"></div>
          <div style="display:flex;align-items:center;gap:6px;">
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
            <button type="button" class="ars-exp-btn" data-exp="resetBtn">Reset</button>
          </div>
          <div class="ars-exp-note" data-exp="disclaimer"></div>
          <div class="ars-exp-help-box" data-exp="helpBox"></div>
        </div>
      `;
      document.body.appendChild(el);
      this.rootEl = el;

      // Prevent pointer/touch events on dock from orbiting/dragging the 3D scene behind it
      ['pointerdown', 'touchstart', 'mousedown', 'wheel'].forEach((evt) => {
        el.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
      });

      this.els = {
        badge: el.querySelector('[data-exp="badge"]'),
        pct: el.querySelector('[data-exp="pct"]'),
        cellTabs: el.querySelector('[data-exp="cellTabs"]'),
        helpBtn: el.querySelector('[data-exp="helpBtn"]'),
        collapseBtn: el.querySelector('[data-exp="collapseBtn"]'),
        slider: el.querySelector('[data-exp="slider"]'),
        normalBtn: el.querySelector('[data-exp="normalBtn"]'),
        explodeBtn: el.querySelector('[data-exp="explodeBtn"]'),
        resetBtn: el.querySelector('[data-exp="resetBtn"]'),
        disclaimer: el.querySelector('[data-exp="disclaimer"]'),
        helpBox: el.querySelector('[data-exp="helpBox"]')
      };

      this.els.slider.addEventListener('input', (e) => {
        const ctrl = this.getActiveController();
        if (ctrl) ctrl.setTargetPercent(Number(e.target.value), { immediate: true });
      });

      this.els.normalBtn.addEventListener('click', () => {
        const ctrl = this.getActiveController();
        if (ctrl) ctrl.reassemble();
      });

      this.els.explodeBtn.addEventListener('click', () => {
        const ctrl = this.getActiveController();
        if (!ctrl) return;
        const st = ctrl.getState();
        if (st.targetPercent >= 50) {
          ctrl.reassemble();
        } else {
          ctrl.explode();
        }
      });

      this.els.resetBtn.addEventListener('click', () => {
        const ctrl = this.getActiveController();
        if (ctrl) ctrl.reset();
      });

      this.els.collapseBtn.addEventListener('click', () => {
        this.setCollapsed(!this.collapsed);
      });

      this.els.helpBtn.addEventListener('click', () => {
        this.helpOpen = !this.helpOpen;
        this.els.helpBox.classList.toggle('open', this.helpOpen);
      });

      this.refreshCopy();
    }

    _bindLanguageListener() {
      this._langHandler = () => this.refreshCopy();
      global.addEventListener('arselnel:language-changed', this._langHandler);
      global.addEventListener('arselnel:langchange', this._langHandler);
    }

    setCollapsed(collapsed) {
      this.collapsed = !!collapsed;
      if (this.rootEl) {
        this.rootEl.classList.toggle('collapsed', this.collapsed);
      }
      this.refreshCopy();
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
      this.els.resetBtn.textContent = c.reset;
      this.els.slider.setAttribute('aria-label', c.sliderLabel);
      this.els.disclaimer.textContent = c.disclaimer;
      this.els.helpBox.textContent = `${c.helpTitle}: ${c.helpBody}`;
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
      if (this.rootEl && this.rootEl.parentNode) {
        this.rootEl.parentNode.removeChild(this.rootEl);
      }
      this.controllers.clear();
      this.rootEl = null;
    }
  }

  global.ImmersiveExplodedDock = ImmersiveExplodedDock;
})(typeof window !== 'undefined' ? window : globalThis);
