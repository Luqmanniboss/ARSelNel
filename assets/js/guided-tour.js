/**
 * ARSelNel Interactive Guided Tour Engine (guided-tour.js)
 * HOTFIX 1.1: True SVG Cutout Mask (100% transparent target hole),
 * Anti-Collision Smart Tooltip Positioning, Non-stretching Content Box,
 * and Universal Accessible Help Button.
 */

(function (global) {
  'use strict';

  // SVG Icons dictionary for zero-dependency standalone rendering
  const TOUR_SVGS = {
    help: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 11.9 12 12.5 12 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    arrow_forward: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>',
    arrow_back: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
    explore: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5.5-2.5l7.51-3.49L17.5 6.5 9.99 9.99 6.5 17.5zm5.5-4c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>'
  };

  class GuidedTourManager {
    constructor() {
      this.currentTour = null;
      this.currentStepIndex = 0;
      this.portalEl = null;
      this.svgCanvasEl = null;
      this.maskHoleEl = null;
      this.spotlightFrameEl = null;
      this.tooltipEl = null;
      this.activeTarget = null;
      this.animFrameId = null;
      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleViewportUpdate = this.handleViewportUpdate.bind(this);
      this.init();
    }

    init() {
      if (typeof document === 'undefined') return;
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.boot());
      } else {
        this.boot();
      }
    }

    boot() {
      this.createPortal();
      this.wireReplayButtons();

      const pageKey = this.detectCurrentPageKey();
      if (!pageKey) return;

      const configs = global.ARSELNEL_TOUR_CONFIGS || {};
      const config = configs[pageKey];
      if (config) {
        const state = this.getTourState(pageKey);
        if (!state.completed && !state.dontShowAgain) {
          // On kotak_arselnel, never auto-start Bahagian A over the camera or Panduan menu;
          // user explicitly chooses their section from the Panduan menu.
          if (pageKey === 'kotak_arselnel') {
            return;
          } else {
            setTimeout(() => {
              if (!this.isPageBusy() && !this.currentTour) {
                this.startTour(pageKey, false);
              }
            }, 850);
          }
        }
      }
    }

    detectCurrentPageKey() {
      const path = location.pathname.toLowerCase();
      if (path.includes('halaman_utama')) return 'dashboard';
      if (path.includes('slaid_interaktif')) return 'slides';
      if (path.includes('nota_pembelajaran') || path.includes('butiran_nota')) return 'notes';
      if (path.includes('pemain_video')) return 'player';
      if (path.includes('perpustakaan_video')) return 'videos';
      if (path.includes('cellquest')) return 'cellquest';
      if (path.includes('selbot_ai')) return 'ai';
      if (path.includes('misi-makmal-sains')) return 'lab';
      if (path.includes('klasifikasi-sel')) return 'maze';
      if (path.includes('hab_permainan') || path.includes('permainan')) return 'games';
      if (path.includes('kotak_arselnel')) return 'kotak_arselnel';
      if (path.includes('profil')) return 'profile';
      if (path.includes('tetapan')) return 'settings';
      return null;
    }

    isPageBusy() {
      const modalOpen = document.querySelector('.modal.open, #kotak-panduan-modal:not(.hidden), #kp-demo-overlay:not(.hidden), [role="dialog"]:not(.hidden):not(.ars-tour-portal):not(.ars-tour-tooltip):not(#kotak-onboarding-backdrop)');
      const loader = document.querySelector('.cq-loading-screen:not(.done)');
      if (loader) return true;
      return Boolean(modalOpen);
    }

    // ------------------------------------------------------------------------
    // User Storage & State Management (Isolated by User ID)
    // ------------------------------------------------------------------------
    getCurrentUserId() {
      try {
        if (global.AuthGuard && typeof global.AuthGuard.getUser === 'function') {
          const user = global.AuthGuard.getUser();
          if (user && user.id) return String(user.id);
        }
      } catch (_) { }
      return 'guest';
    }

    getStorageKey() {
      return `arselnel_guided_tour_${this.getCurrentUserId()}`;
    }

    getAllTourData() {
      try {
        const raw = localStorage.getItem(this.getStorageKey());
        if (raw) return JSON.parse(raw);
      } catch (_) { }
      return { userId: this.getCurrentUserId(), tours: {} };
    }

    getTourState(tourId) {
      const data = this.getAllTourData();
      return (data.tours && data.tours[tourId]) || {
        version: 1,
        completed: false,
        dontShowAgain: false,
        updatedAt: 0
      };
    }

    saveTourState(tourId, updates) {
      try {
        const data = this.getAllTourData();
        if (!data.tours) data.tours = {};
        data.tours[tourId] = {
          ...(data.tours[tourId] || { version: 1, completed: false, dontShowAgain: false }),
          ...updates,
          updatedAt: Date.now()
        };
        localStorage.setItem(this.getStorageKey(), JSON.stringify(data));
      } catch (err) {
        console.warn('[ARSelNel Tour] Gagal menyimpan status tour:', err);
      }
    }

    // ------------------------------------------------------------------------
    // Portal & DOM Setup with True SVG Cutout Mask
    // ------------------------------------------------------------------------
    createPortal() {
      if (this.portalEl) return;

      const existing = document.querySelector('.ars-tour-portal');
      if (existing) {
        this.portalEl = existing;
        this.svgCanvasEl = existing.querySelector('.ars-tour-svg-canvas');
        this.maskHoleEl = existing.querySelector('#ars-tour-hole');
        this.spotlightFrameEl = existing.querySelector('#ars-tour-spotlight-frame');
        this.tooltipEl = existing.querySelector('.ars-tour-tooltip');
        return;
      }

      const portal = document.createElement('div');
      portal.className = 'ars-tour-portal';
      portal.setAttribute('role', 'dialog');
      portal.setAttribute('aria-modal', 'true');
      portal.setAttribute('aria-label', 'Panduan Interaktif ARSELNEL');

      portal.innerHTML = `
        <!-- True SVG Cutout Mask (100% transparent hole over target) -->
        <svg class="ars-tour-svg-canvas" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <mask id="ars-tour-mask">
              <rect x="0" y="0" width="100%" height="100%" fill="white" />
              <rect id="ars-tour-hole" x="0" y="0" width="0" height="0" rx="14" ry="14" fill="black" />
            </mask>
          </defs>
          <rect x="0" y="0" width="100%" height="100%" fill="rgba(15, 23, 42, 0.72)" mask="url(#ars-tour-mask)" data-tour-action="backdrop" />
        </svg>

        <!-- Glowing theme-accented border frame around the transparent hole -->
        <div class="ars-tour-spotlight-frame" id="ars-tour-spotlight-frame" aria-hidden="true"></div>

        <!-- Smart Tooltip Card (Content-sized, strictly non-stretching) -->
        <div class="ars-tour-tooltip" data-placement="bottom" tabindex="-1">
          <div class="ars-tour-arrow"></div>
          <div class="ars-tour-header">
            <div class="ars-tour-badge-group">
              <span class="ars-tour-mascot-pill">
                <span class="ars-tour-icon">${TOUR_SVGS.explore}</span>
                <span id="ars-tour-theme-label">Panduan</span>
              </span>
              <span class="ars-tour-step-counter" id="ars-tour-step-counter">1/1</span>
            </div>
            <button type="button" class="ars-tour-close-btn" data-tour-action="skip" title="Tutup Panduan (Esc)" aria-label="Tutup Panduan">
              ${TOUR_SVGS.close}
            </button>
          </div>
          <div class="ars-tour-progress-track" aria-hidden="true">
            <div class="ars-tour-progress-fill" id="ars-tour-progress-fill" style="width: 10%;"></div>
          </div>
          <h3 class="ars-tour-title" id="ars-tour-title"></h3>
          <p class="ars-tour-desc" id="ars-tour-desc"></p>
          <div class="ars-tour-tip-box" id="ars-tour-tip-box">
            <span style="flex-shrink:0; font-size:16px;">💡</span>
            <div id="ars-tour-tip-text"></div>
          </div>
          <div class="ars-tour-footer">
            <label class="ars-tour-optout-label">
              <input type="checkbox" id="ars-tour-dont-show" />
              <span data-i18n="tour.dont_show">Jangan tunjuk lagi</span>
            </label>
            <div class="ars-tour-nav-buttons">
              <button type="button" class="ars-tour-btn ars-tour-btn-skip" data-tour-action="skip" data-i18n="tour.skip">Langkau</button>
              <button type="button" class="ars-tour-btn ars-tour-btn-prev" data-tour-action="prev" id="ars-tour-btn-prev">
                ${TOUR_SVGS.arrow_back}
                <span data-i18n="tour.back">Kembali</span>
              </button>
              <button type="button" class="ars-tour-btn ars-tour-btn-next" data-tour-action="next" id="ars-tour-btn-next">
                <span data-i18n="tour.next">Seterusnya</span>
                ${TOUR_SVGS.arrow_forward}
              </button>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(portal);

      this.portalEl = portal;
      this.svgCanvasEl = portal.querySelector('.ars-tour-svg-canvas');
      this.maskHoleEl = portal.querySelector('#ars-tour-hole');
      this.spotlightFrameEl = portal.querySelector('#ars-tour-spotlight-frame');
      this.tooltipEl = portal.querySelector('.ars-tour-tooltip');

      portal.addEventListener('click', (e) => {
        const actionBtn = e.target.closest('[data-tour-action]');
        if (!actionBtn) return;
        const action = actionBtn.getAttribute('data-tour-action');
        if (action === 'next') this.nextStep();
        else if (action === 'prev') this.prevStep();
        else if (action === 'skip') this.skipTour();
        else if (action === 'finish') this.finishTour();
      });

      const dontShowCb = portal.querySelector('#ars-tour-dont-show');
      if (dontShowCb) {
        dontShowCb.addEventListener('change', (e) => {
          if (this.currentTour) {
            this.saveTourState(this.currentTour.id, { dontShowAgain: e.target.checked });
          }
        });
      }
    }

    wireReplayButtons() {
      document.addEventListener('click', (e) => {
        const replayTrigger = e.target.closest('[data-ars-tour], .ars-tour-help-btn, .ars-tour-replay-trigger, .ars-tour-btn-replay');
        if (replayTrigger) {
          e.preventDefault();
          const specificId = replayTrigger.getAttribute('data-ars-tour') || this.detectCurrentPageKey();
          if (specificId) {
            this.startTour(specificId, true);
          }
        }
      });
    }

    // ------------------------------------------------------------------------
    // Tour Flow Control
    // ------------------------------------------------------------------------
    startTour(tourId, forceReplay = false) {
      const configs = global.ARSELNEL_TOUR_CONFIGS || {};
      const config = configs[tourId];
      if (!config || !Array.isArray(config.steps) || config.steps.length === 0) {
        console.warn(`[ARSelNel Tour] Tiada konfigurasi dijumpai bagi tour "${tourId}"`);
        return false;
      }

      this.currentTour = config;
      this.currentStepIndex = 0;

      const state = this.getTourState(tourId);
      const dontShowCb = this.portalEl ? this.portalEl.querySelector('#ars-tour-dont-show') : null;
      if (dontShowCb) {
        dontShowCb.checked = forceReplay ? false : Boolean(state.dontShowAgain);
      }

      this.createPortal();
      this.portalEl.classList.add('is-active');
      document.addEventListener('keydown', this.handleKeyDown);
      window.addEventListener('resize', this.handleViewportUpdate, { passive: true });
      window.addEventListener('scroll', this.handleViewportUpdate, { passive: true, capture: true });

      this.renderCurrentStep();
      return true;
    }

    renderCurrentStep() {
      if (!this.currentTour) return;
      if (this._waitTargetTimer) {
        clearInterval(this._waitTargetTimer);
        this._waitTargetTimer = null;
      }

      const steps = this.currentTour.steps;
      if (this.currentStepIndex >= steps.length) {
        this.finishTour();
        return;
      }

      const step = steps[this.currentStepIndex];
      const targetEl = step.target ? this.findTargetElement(step.target) : null;

      if (!targetEl && !step.requiresMarker && !step.allowFloating) {
        console.info(`[ARSelNel Tour] Sasaran "${step.target}" tidak kelihatan. Melangkau langkah.`);
        this.currentStepIndex++;
        if (this.currentStepIndex < steps.length) {
          this.renderCurrentStep();
        } else {
          this.finishTour();
        }
        return;
      }

      this.activeTarget = targetEl;

      // If target requires scanning an AR marker, watch gently until real element appears without simulating a scan
      if (!targetEl && step.requiresMarker && step.target) {
        this._waitTargetTimer = setInterval(() => {
          if (!this.currentTour) {
            clearInterval(this._waitTargetTimer);
            this._waitTargetTimer = null;
            return;
          }
          const found = this.findTargetElement(step.target);
          if (found) {
            clearInterval(this._waitTargetTimer);
            this._waitTargetTimer = null;
            this.renderCurrentStep();
          }
        }, 700);
      }

      // Handle mobile drawer if target is part of the sidebar
      const isInSidebar = Boolean(targetEl && targetEl.closest && (targetEl.closest('#ars-sidebar') || targetEl.id === 'ars-sidebar'));
      if (isInSidebar && window.innerWidth <= 1024) {
        document.body.classList.add('ars-mobile-open');
        this._drawerOpenedByTour = true;
      } else if (this._drawerOpenedByTour) {
        document.body.classList.remove('ars-mobile-open');
        this._drawerOpenedByTour = false;
      }

      // Scroll target into view when present
      if (targetEl) {
        try {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        } catch (_) { }
      }

      // Update DOM Text & UI
      const totalSteps = steps.length;
      const currentHuman = this.currentStepIndex + 1;
      const progressPercent = Math.round((currentHuman / totalSteps) * 100);

      const counterEl = this.portalEl.querySelector('#ars-tour-step-counter');
      const progressFill = this.portalEl.querySelector('#ars-tour-progress-fill');
      const titleEl = this.portalEl.querySelector('#ars-tour-title');
      const descEl = this.portalEl.querySelector('#ars-tour-desc');
      const tipBox = this.portalEl.querySelector('#ars-tour-tip-box');
      const tipText = this.portalEl.querySelector('#ars-tour-tip-text');
      const themeLabel = this.portalEl.querySelector('#ars-tour-theme-label');
      const prevBtn = this.portalEl.querySelector('#ars-tour-btn-prev');
      const nextBtn = this.portalEl.querySelector('#ars-tour-btn-next');

      if (counterEl) counterEl.textContent = `${currentHuman}/${totalSteps}`;
      if (progressFill) progressFill.style.width = `${progressPercent}%`;
      const tFn = (k, fb) => (window.ArselnelI18n ? window.ArselnelI18n.t(k, null, fb) : fb);
      const isEn = window.ArselnelI18n && window.ArselnelI18n.getLang() === 'en';
      const enOverride = isEn ? this.getEnglishStepOverride(this.currentTour.id, this.currentStepIndex) : null;
      const stepTitle = (enOverride && enOverride.title) || (step.titleKey ? tFn(step.titleKey, step.title) : step.title);
      const stepDesc = (enOverride && enOverride.desc) || (step.descKey ? tFn(step.descKey, step.desc) : step.desc);
      const stepTip = (enOverride && enOverride.tip) || (step.tipKey ? tFn(step.tipKey, step.tip) : step.tip);
      if (titleEl) titleEl.textContent = stepTitle;
      if (descEl) descEl.textContent = stepDesc;
      if (window.ArselnelI18n && this.tooltipEl) window.ArselnelI18n.applyDOM(this.tooltipEl);

      if (tipBox && tipText) {
        if (!targetEl && step.requiresMarker) {
          tipBox.style.display = 'flex';
          const reqLbl = isEn ? 'AR Card Scan Required:' : tFn('tour.scan_required_label', 'Imbas Kad AR Diperlukan:');
          tipText.innerHTML = `<strong>${reqLbl}</strong> <em>${step.requiresMarker}</em>`;
        } else if (stepTip) {
          tipBox.style.display = 'flex';
          const tipLbl = isEn ? 'Young Scientist’s Tip:' : tFn('tour.tip_label', 'Tip Saintis Muda:');
          tipText.innerHTML = `<strong>${tipLbl}</strong> ${stepTip}`;
        } else {
          tipBox.style.display = 'none';
        }
      }

      if (themeLabel) {
        if (isEn) {
          const enBadgeMap = {
            dashboard: 'Dashboard', notes: 'Notes', videos: 'Videos', video_player: 'Video',
            cellquest: 'CellQuest', ai: 'SelBot AI', games: 'Games', lab: 'Lab', maze: 'Maze',
            profile: 'Profile', settings: 'Settings', kotak_arselnel: 'Basics', kotak_video: 'Video',
            kotak_nota: 'Notes', kotak_sel3d: '3D Cells', kotak_pelbagai_modul: 'Multi-Module'
          };
          themeLabel.textContent = enBadgeMap[this.currentTour.id] || 'Guide';
        } else {
          themeLabel.textContent = this.currentTour.title ? this.currentTour.title.split(' ')[1] || 'Panduan' : 'Panduan';
        }
      }

      if (prevBtn) {
        if (this.currentStepIndex === 0) {
          prevBtn.setAttribute('disabled', 'true');
        } else {
          prevBtn.removeAttribute('disabled');
        }
      }

      if (nextBtn) {
        if (this.currentStepIndex === totalSteps - 1) {
          const finishLabel = isEn ? 'Done' : (step.finishText ? tFn('tour.done', step.finishText) : tFn('tour.done', 'Selesai'));
          nextBtn.innerHTML = `<span>${finishLabel}</span>${TOUR_SVGS.check}`;
          nextBtn.setAttribute('data-tour-action', 'finish');
          nextBtn.classList.add('ars-tour-btn-finish');
          nextBtn.classList.remove('ars-tour-btn-next');
        } else {
          nextBtn.innerHTML = `<span>${isEn ? 'Next' : tFn('tour.next', 'Seterusnya')}</span>${TOUR_SVGS.arrow_forward}`;
          nextBtn.setAttribute('data-tour-action', 'next');
          nextBtn.classList.remove('ars-tour-btn-finish');
          nextBtn.classList.add('ars-tour-btn-next');
        }
      }

      // Reset height explicitly before measuring
      if (this.tooltipEl) {
        this.tooltipEl.style.height = 'auto';
      }

      // Multi-stage geometry recalculation to settle smoothly after scrolling on mobile
      [120, 320, 520].forEach((delay) => {
        setTimeout(() => {
          if (this.currentTour && this.activeTarget === targetEl) {
            this.updateGeometry();
            if (this.tooltipEl && !this.tooltipEl.classList.contains('is-positioned')) {
              this.tooltipEl.classList.add('is-positioned');
              this.tooltipEl.focus();
            }
          }
        }, delay);
      });
    }

    findTargetElement(selector) {
      if (!selector) return null;
      const parts = selector.split(',').map(s => s.trim());
      for (const sel of parts) {
        try {
          const candidate = document.querySelector(sel);
          if (candidate && this.isElementVisible(candidate)) {
            return candidate;
          }
        } catch (_) { }
      }
      return null;
    }

    isElementVisible(el) {
      if (!el || !(el instanceof HTMLElement)) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      // Critical check for off-screen transformed elements (like closed mobile sidebars)
      if (rect.right <= 0 || rect.bottom <= 0 || rect.left >= window.innerWidth || rect.top >= window.innerHeight) {
        return false;
      }
      return true;
    }

    // ------------------------------------------------------------------------
    // Geometry & Positioning: True Cutout & Non-Overlapping Tooltip
    // ------------------------------------------------------------------------
    updateGeometry() {
      if (!this.tooltipEl) return;

      // Context-aware floating mode when target is not yet visible (e.g., awaiting AR marker scan)
      if (!this.activeTarget) {
        if (this.maskHoleEl) {
          this.maskHoleEl.setAttribute('width', '0');
          this.maskHoleEl.setAttribute('height', '0');
        }
        if (this.spotlightFrameEl) {
          this.spotlightFrameEl.style.opacity = '0';
        }
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isMobile = vw <= 640;
        const ttW = Math.min(isMobile ? vw - 24 : 400, vw - 24);
        this.tooltipEl.style.width = `${ttW}px`;
        const ttH = this.tooltipEl.offsetHeight || 240;
        const left = Math.max(12, Math.round((vw - ttW) / 2));
        const top = isMobile
          ? Math.max(16, vh - ttH - 18)
          : Math.max(24, Math.round((vh - ttH) / 2));
        this.tooltipEl.style.left = `${left}px`;
        this.tooltipEl.style.top = `${top}px`;
        this.tooltipEl.classList.add('is-positioned');
        return;
      }

      if (this.spotlightFrameEl) {
        this.spotlightFrameEl.style.opacity = '1';
      }

      const rect = this.activeTarget.getBoundingClientRect();
      const isSmallTarget = (rect.height <= 54 && rect.width <= 140) || (rect.height <= 44);
      const padding = isSmallTarget ? 6 : (window.innerWidth <= 640 ? 8 : 10);
      const radius = isSmallTarget ? 10 : 14;
      const top = Math.max(0, rect.top - padding);
      const left = Math.max(0, rect.left - padding);
      const width = Math.min(window.innerWidth - left, rect.width + padding * 2);
      const height = Math.min(window.innerHeight - top, rect.height + padding * 2);

      // 1. Cut the 100% transparent hole in SVG mask
      if (this.maskHoleEl) {
        this.maskHoleEl.setAttribute('x', String(Math.round(left)));
        this.maskHoleEl.setAttribute('y', String(Math.round(top)));
        this.maskHoleEl.setAttribute('width', String(Math.round(width)));
        this.maskHoleEl.setAttribute('height', String(Math.round(height)));
        this.maskHoleEl.setAttribute('rx', String(radius));
        this.maskHoleEl.setAttribute('ry', String(radius));
      }

      // 2. Position glowing border frame around the hole
      if (this.spotlightFrameEl) {
        this.spotlightFrameEl.style.top = `${Math.round(top)}px`;
        this.spotlightFrameEl.style.left = `${Math.round(left)}px`;
        this.spotlightFrameEl.style.width = `${Math.round(width)}px`;
        this.spotlightFrameEl.style.height = `${Math.round(height)}px`;
        this.spotlightFrameEl.style.borderRadius = `${radius}px`;
      }

      // 3. Measure content-sized tooltip
      this.tooltipEl.style.height = 'auto';
      const tooltipRect = this.tooltipEl.getBoundingClientRect();
      const vWidth = window.innerWidth;
      const vHeight = window.innerHeight;
      const gap = 14;
      const pad = 12;

      const spaceAbove = top;
      const spaceBelow = vHeight - (top + height);
      const spaceLeft = left;
      const spaceRight = vWidth - (left + width);

      const step = this.currentTour ? this.currentTour.steps[this.currentStepIndex] : {};
      const preferredPlacement = step.placement || 'bottom';
      let placement = preferredPlacement;

      // Check for large target condition (e.g. video player, large 3D canvas, massive card)
      const isLargeTarget = (
        height > vHeight * 0.48 ||
        (height > vHeight * 0.35 && width > vWidth * 0.60) ||
        (spaceBelow < tooltipRect.height + gap && spaceAbove < tooltipRect.height + gap)
      );

      let toolTop = 0;
      let toolLeft = 0;

      if (isLargeTarget) {
        // Large Target Strategy (Video player, wide canvas):
        // Position compact floating tooltip within the viewport without pushing below screen
        if (vWidth > 768) {
          // Desktop / Laptop / iPad Landscape:
          // Place floating in upper-right corner inside target (or top-left if target is pinned right)
          // Leaving center stage and bottom media controls (play/pause, progress bar) completely exposed!
          toolTop = Math.max(pad + 74, top + 16);
          toolLeft = Math.min(vWidth - tooltipRect.width - pad - 16, left + width - tooltipRect.width - 24);
          placement = 'inner-top-right';
        } else {
          // Mobile / Portrait:
          if (spaceBelow >= tooltipRect.height + 8) {
            toolTop = top + height + 8;
            toolLeft = (vWidth - tooltipRect.width) / 2;
            placement = 'bottom';
          } else if (spaceAbove >= tooltipRect.height + 8) {
            toolTop = top - tooltipRect.height - 8;
            toolLeft = (vWidth - tooltipRect.width) / 2;
            placement = 'top';
          } else {
            toolTop = Math.max(pad + 54, top + 10);
            toolLeft = (vWidth - tooltipRect.width) / 2;
            placement = 'inner-top';
          }
        }
      } else {
        // Normal Target: Anti-Overlap Smart Placement Selection
        if (vWidth <= 640) {
          // Mobile: Vertical only
          if (spaceBelow >= tooltipRect.height + gap) {
            placement = 'bottom';
          } else if (spaceAbove >= tooltipRect.height + gap) {
            placement = 'top';
          } else {
            placement = spaceBelow >= spaceAbove ? 'bottom' : 'top';
          }
        } else {
          // Desktop / Tablet
          if (preferredPlacement === 'bottom' && spaceBelow < tooltipRect.height + gap) {
            if (spaceAbove >= tooltipRect.height + gap) placement = 'top';
            else if (spaceRight >= tooltipRect.width + gap) placement = 'right';
            else if (spaceLeft >= tooltipRect.width + gap) placement = 'left';
          } else if (preferredPlacement === 'top' && spaceAbove < tooltipRect.height + gap) {
            if (spaceBelow >= tooltipRect.height + gap) placement = 'bottom';
            else if (spaceRight >= tooltipRect.width + gap) placement = 'right';
            else if (spaceLeft >= tooltipRect.width + gap) placement = 'left';
          } else if (preferredPlacement === 'right' && spaceRight < tooltipRect.width + gap) {
            if (spaceLeft >= tooltipRect.width + gap) placement = 'left';
            else if (spaceBelow >= tooltipRect.height + gap) placement = 'bottom';
            else if (spaceAbove >= tooltipRect.height + gap) placement = 'top';
          } else if (preferredPlacement === 'left' && spaceLeft < tooltipRect.width + gap) {
            if (spaceRight >= tooltipRect.width + gap) placement = 'right';
            else if (spaceBelow >= tooltipRect.height + gap) placement = 'bottom';
            else if (spaceAbove >= tooltipRect.height + gap) placement = 'top';
          }
        }

        if (placement === 'bottom') {
          toolTop = top + height + gap;
          toolLeft = left;
        } else if (placement === 'top') {
          toolTop = top - tooltipRect.height - gap;
          toolLeft = left;
        } else if (placement === 'right') {
          toolLeft = left + width + gap;
          toolTop = top;
        } else if (placement === 'left') {
          toolLeft = left - tooltipRect.width - gap;
          toolTop = top;
        }

        // Strict Collision Avoidance for normal targets
        if (placement === 'bottom' && toolTop < top + height + 6) {
          toolTop = Math.min(vHeight - tooltipRect.height - pad, top + height + 6);
        }
        if (placement === 'top' && toolTop + tooltipRect.height > top - 6) {
          toolTop = Math.max(pad, top - tooltipRect.height - 6);
        }
      }

      // FINAL STRICT VIEWPORT CLAMPING (ABSOLUTE AUTHORITY)
      // Guarantees tooltip and its navigation buttons ALWAYS stay 100% inside visual viewport
      if (toolLeft + tooltipRect.width > vWidth - pad) {
        toolLeft = vWidth - tooltipRect.width - pad;
      }
      if (toolLeft < pad) {
        toolLeft = pad;
      }
      if (toolTop + tooltipRect.height > vHeight - pad) {
        toolTop = vHeight - tooltipRect.height - pad;
      }
      if (toolTop < pad) {
        toolTop = pad;
      }

      this.tooltipEl.style.top = `${Math.round(toolTop)}px`;
      this.tooltipEl.style.left = `${Math.round(toolLeft)}px`;
      this.tooltipEl.setAttribute('data-placement', placement);
    }

    handleViewportUpdate() {
      if (!this.currentTour || !this.activeTarget) return;
      if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
      this.animFrameId = requestAnimationFrame(() => this.updateGeometry());
    }

    handleKeyDown(e) {
      if (!this.currentTour) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        this.skipTour();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT') {
          e.preventDefault();
          this.nextStep();
        }
      } else if (e.key === 'ArrowLeft') {
        if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT') {
          e.preventDefault();
          this.prevStep();
        }
      }
    }

    goToStep(stepIndex) {
      if (!this.currentTour) return;
      if (stepIndex >= 0 && stepIndex < this.currentTour.steps.length) {
        this.currentStepIndex = stepIndex;
        this.renderCurrentStep();
      }
    }

    nextStep() {
      if (!this.currentTour) return;
      const totalSteps = this.currentTour.steps.length;
      if (this.currentStepIndex < totalSteps - 1) {
        this.currentStepIndex++;
        this.renderCurrentStep();
      } else {
        this.finishTour();
      }
    }

    prevStep() {
      if (!this.currentTour) return;
      if (this.currentStepIndex > 0) {
        this.currentStepIndex--;
        this.renderCurrentStep();
      }
    }

    skipTour() {
      if (!this.currentTour) return;
      const dontShowCb = this.portalEl ? this.portalEl.querySelector('#ars-tour-dont-show') : null;
      const isDontShow = dontShowCb ? dontShowCb.checked : false;
      this.saveTourState(this.currentTour.id, {
        dontShowAgain: isDontShow
      });
      this.closeTour();
    }

    finishTour() {
      if (!this.currentTour) return;
      const dontShowCb = this.portalEl ? this.portalEl.querySelector('#ars-tour-dont-show') : null;
      const isDontShow = dontShowCb ? dontShowCb.checked : false;
      this.saveTourState(this.currentTour.id, {
        completed: true,
        dontShowAgain: isDontShow
      });
      this.closeTour();
    }

    closeTour() {
      if (this._waitTargetTimer) {
        clearInterval(this._waitTargetTimer);
        this._waitTargetTimer = null;
      }
      if (this._drawerOpenedByTour) {
        document.body.classList.remove('ars-mobile-open');
        this._drawerOpenedByTour = false;
      }
      if (this.portalEl) {
        this.portalEl.classList.remove('is-active');
        if (this.tooltipEl) this.tooltipEl.classList.remove('is-positioned');
      }
      document.removeEventListener('keydown', this.handleKeyDown);
      window.removeEventListener('resize', this.handleViewportUpdate);
      window.removeEventListener('scroll', this.handleViewportUpdate, true);
      this.currentTour = null;
      this.activeTarget = null;
    }

    getEnglishStepOverride(tourId, idx) {
      const EN_TOURS = {
        notes: [
          { title: 'Interactive Notes Library', desc: 'Browse Form 1 Science notes arranged by Chapter 1 and Chapter 2.', tip: 'Filter by chapter or search any topic title.' },
          { title: 'Chapter Tabs & Search', desc: 'Switch between Chapter 1 and Chapter 2 or search for specific cell biology terms.', tip: 'Notes follow the KSSM Form 1 syllabus order.' },
          { title: 'Read & Download Notes', desc: 'Tap any note card to read slides/PDFs and track your reading progress.', tip: 'Your completed notes update automatically on your dashboard.' }
        ],
        videos: [
          { title: 'Search Learning Videos', desc: 'Type any keyword to find Form 1 Science videos quickly.', tip: 'Try searching "nucleus", "mitochondria", or "plant cell".' },
          { title: 'Category & Topic Filters', desc: 'Filter videos by Cell Structure, Organelle Functions, or Cell Organisation.', tip: 'Each video matches the Form 1 KSSM syllabus.' },
          { title: 'Watch Interactive Videos', desc: 'Tap any video card to open the player with key concept summaries.', tip: 'Watch videos before taking quizzes for higher scores.' }
        ],
        video_player: [
          { title: 'Video Title & Category', desc: 'See the exact topic and syllabus chapter covered in this video.', tip: 'Aligned with Form 1 Science KSSM standards.' },
          { title: 'Concept Explanation', desc: 'Read concise notes and key takeaways linked to this video.', tip: 'Jot down key scientific terms in your notebook.' },
          { title: 'Recommended Next Videos', desc: 'Continue learning by choosing a related video below.', tip: 'Tap any suggested video to start watching immediately.' }
        ],
        cellquest: [
          { title: 'Choose Cell Type', desc: 'Switch between the 3D Animal Cell and Plant Cell models with one tap.', tip: 'Notice the rigid cell wall and chloroplasts in the plant cell.' },
          { title: 'Interactive 3D Stage', desc: 'Drag to rotate 360°, scroll or pinch to zoom, and right-drag or two-finger drag to pan.', tip: 'Tap any organelle to view its biological function.' },
          { title: 'Reset Camera View', desc: 'Tap Reset view to return the 3D model to its default angle.', tip: 'Helpful after zooming closely into tiny organelles.' },
          { title: 'Labels & Cutaway View', desc: 'Show or hide organelle labels and toggle cutaway view to inspect inside the cell.', tip: 'Cutaway mode makes the nucleus and vacuole easier to see.' },
          { title: 'Organelle Information Panel', desc: 'Read the name, scientific function, and key fact for the selected organelle.', tip: 'Pick any organelle from the list to highlight it.' },
          { title: 'AR Card Gallery & Print', desc: 'Open the AR marker gallery to print the 5 official ARSelNel Box cards.', tip: 'Print at 100% Actual Size on A4 paper for best scanning.' },
          { title: 'ARSelNel Box AR Scanner', desc: 'Tap Scan ARSelNel Box to launch the WebAR camera scanner.', tip: 'Use good room lighting for fast AR card detection.' }
        ],
        ai: [
          { title: 'Smart Chat Area', desc: 'All answers, concept explanations, and analogies from SelBot appear here in a friendly chat.', tip: 'SelBot is tuned for Form 1 Science (KSSM DLP).' },
          { title: 'Quick Actions', desc: 'Ask SelBot to explain more simply, give daily examples, create analogies, or ask HOTS questions!', tip: 'One click with no long typing needed.' },
          { title: 'Suggested Questions', desc: 'Tap any suggestion chip to ask popular questions like nucleus functions or cell differences.', tip: 'Great when you are unsure what to ask next.' },
          { title: 'Ask a Question', desc: 'Type any Form 1 Science question here and press Send or Enter.', tip: 'Clear, specific questions get the most helpful answers.' },
          { title: 'Start a New Chat', desc: 'Tap New to start a fresh conversation on another science topic.', tip: 'Previous chats are saved automatically in your history.' },
          { title: 'Chat History', desc: 'Open the history drawer anytime to review your past discussions with SelBot.', tip: 'Synced safely with your student account.' }
        ],
        games: [
          { title: 'Young Scientist Leaderboard', desc: 'View top scores, earned badges, and your game history.', tip: 'Collect points across all games to climb the leaderboard!' },
          { title: 'Game: Label the Organelles', desc: 'Drag and drop organelle labels onto the right animal and plant cell parts.', tip: 'Earn up to +150 points within 3 minutes.' },
          { title: 'Game: Maze Chase 2D', desc: 'Guide your avatar through the maze, dodge viruses, and reach the right answer zone!', tip: 'Earn up to +1000 points in this action challenge.' },
          { title: 'Game: Organisation of Life', desc: 'Arrange the biological hierarchy from Cell, Tissue, Organ, System to Organism.', tip: 'Master cellular organisation in multicellular organisms.' },
          { title: 'Young Scientist Quiz', desc: 'Answer multiple-choice questions accurately to test your Chapter 2 mastery.', tip: 'Review your notes first for maximum marks.' },
          { title: 'Adventure: Science Lab Mission', desc: 'Help tidy the 2D lab! Collect 10 apparatus items and solve cell biology questions.', tip: 'Use the joystick or arrow keys to move around.' }
        ],
        profile: [
          { title: 'Avatar & Profile Photo', desc: 'View or update your Young Scientist avatar photo here.', tip: 'Use a clear PNG or JPG image.' },
          { title: 'Nickname & Details', desc: 'Update your nickname and class details for leaderboards and greetings.', tip: 'A friendly nickname helps classmates recognise you.' },
          { title: 'Learning Activity Stats', desc: 'Track completed quizzes, notes read, and your best scores.', tip: 'Stats update automatically as you learn.' },
          { title: 'Achievement Badges', desc: 'View unlocked badges like Top Scientist, Cell Master, and Lab Explorer!', tip: 'Complete more quizzes and missions to unlock all badges.' }
        ],
        settings: [
          { title: 'Appearance Theme (Light / Dark)', desc: 'Choose Light mode for daytime study or Dark mode for comfortable evening reading.', tip: 'Your theme preference applies across ARSelNel.' },
          { title: 'Font Size (Typography)', desc: 'Adjust text size (Small, Medium, Large) for comfortable reading.', tip: 'A comfortable font size reduces eye strain.' },
          { title: 'Accessibility & Reduced Motion', desc: 'Enable high contrast or reduce animations if you prefer calmer screens.', tip: 'Designed so every student can learn comfortably.' },
          { title: 'Sound & Progress Management', desc: 'Control game sound effects or reset your local learning progress.', tip: 'Preferences are saved safely on your device.' }
        ]
      };
      const arr = EN_TOURS[tourId];
      return (arr && arr[idx]) ? arr[idx] : null;
    }

    refreshLanguageInPlace() {
      if (!this.currentTour || !this.portalEl || !this.portalEl.classList.contains('is-active')) return;
      // Re-render current step text, tip & buttons WITHOUT changing currentStepIndex or spotlight!
      if (typeof this.goToStep === 'function') this.goToStep(this.currentStepIndex);
    }
  }

  if (!global.ArselnelTour) {
    const tourInstance = new GuidedTourManager();
    global.ArselnelTour = tourInstance;
    global.__ARSELNEL_TOUR__ = tourInstance;
    global.addEventListener('arselnel:langchange', () => {
      if (tourInstance && tourInstance.currentTour) {
        tourInstance.refreshLanguageInPlace();
      }
    });
  }

})(typeof window !== 'undefined' ? window : this);
