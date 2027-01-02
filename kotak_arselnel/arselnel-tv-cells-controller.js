/**
 * ARSelNel Phase 4.3.3 — Lightweight Natural-Image 3D Cell Emergence & Native Focus Adapter
 *
 * Strictly REUSES the existing CellQuestARController, GLB models, WebGLRenderer,
 * MindAR anchors (Target 3 = Animal Cell, Target 4 = Plant Cell), organelle interaction,
 * Exploded View, Living Cell, and native Pandangan 360° (Kunci Pandangan / Alih Arah / Keluar Pandangan).
 *
 * Zero duplicate WebGL renderers, zero duplicate GLB loaders, zero replacement 2D POV Lock.
 */
(function (global) {
  'use strict';

  const EMERGE_DURATION_MS = 520;
  const EMERGE_Z_OFFSET = 0.16; // Subtle outward lift along verified marker-local +Z normal

  const TV_CELLS_REGISTRY = Object.freeze({
    3: Object.freeze({
      targetIndex: 3,
      cellType: 'animal',
      moduleId: 'cellquest-animal',
      title: 'Sel Haiwan (Animal Cell)',
      modelUrl: '/models/animal_cell_final.glb',
      markerImage: 'assets/markers/marker-sel-haiwan.png',
      aspectRatio: 16 / 9
    }),
    4: Object.freeze({
      targetIndex: 4,
      cellType: 'plant',
      moduleId: 'cellquest-plant',
      title: 'Sel Tumbuhan (Plant Cell)',
      modelUrl: '/models/plant_cell_arselnel.glb',
      markerImage: 'assets/markers/marker-sel-tumbuhan.png',
      aspectRatio: 16 / 9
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

  function prefersReducedMotion() {
    try {
      return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  const adapter = {
    registry: TV_CELLS_REGISTRY,
    tracked: { animal: false, plant: false },
    hasEmerged: { animal: false, plant: false },
    emerging: { animal: false, plant: false },
    focusActive: false,
    hasAutoFocusedOnce: { animal: false, plant: false },
    userManuallyExitedFocus: false,
    _restoreBtnEl: null,
    _emergeRafs: { animal: null, plant: null },

    _ensureRestoreBtn() {
      if (this._restoreBtnEl || typeof document === 'undefined' || !document.body) return;
      let btn = document.getElementById('ars-cell-focus-restore-btn');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'ars-cell-focus-restore-btn';
        btn.className = 'ars-cell-focus-restore-btn hidden';
        btn.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true">tune</span><span id="ars-cell-focus-restore-label">Papar Kawalan</span>`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.exitCellFocus(true);
        });
        document.body.appendChild(btn);
      }
      this._restoreBtnEl = btn;
      this._syncLabels();

      if (!this._langBound) {
        this._langBound = true;
        const onLang = () => this._syncLabels();
        global.addEventListener('arselnel:languageChanged', onLang);
        if (global.ArselnelI18n && typeof global.ArselnelI18n.onChange === 'function') {
          global.ArselnelI18n.onChange(onLang);
        }
        global.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && this.focusActive) this.exitCellFocus(true);
        });
      }
    },

    _syncLabels() {
      const lbl = typeof document !== 'undefined' ? document.getElementById('ars-cell-focus-restore-label') : null;
      if (lbl) lbl.textContent = isEn() ? 'Show Controls' : 'Papar Kawalan';
    },

    /**
     * Trigger subtle, restrained 3D emergence outward along marker-local +Z normal ONCE per cell.
     * Never restarts on every frame or brief tracking interruption; respects prefers-reduced-motion.
     */
    playEmergenceAnimation(cellType) {
      if (cellType !== 'animal' && cellType !== 'plant') return false;
      if (this.hasEmerged[cellType]) return false;

      const cq = global.CellQuestARController;
      const cell = cq && cq.cells ? cq.cells[cellType] : null;
      if (!cell || !cell.rootGroup) return false;

      // Only emerge when anchored to physical marker (never disrupt POV_LOCKED!)
      if (cell.spatialMode !== 'MARKER_MODE') {
        this.hasEmerged[cellType] = true;
        return false;
      }

      this.hasEmerged[cellType] = true;
      const group = cell.rootGroup;
      const targetScaleX = group.scale.x || 1;
      const targetScaleY = group.scale.y || 1;
      const targetScaleZ = group.scale.z || 1;
      const settledZ = EMERGE_Z_OFFSET;

      if (prefersReducedMotion()) {
        group.position.z = settledZ;
        return true;
      }

      if (this._emergeRafs[cellType]) {
        cancelAnimationFrame(this._emergeRafs[cellType]);
        this._emergeRafs[cellType] = null;
      }

      this.emerging[cellType] = true;
      const startTime = performance.now();
      group.position.z = 0;
      group.scale.set(targetScaleX * 0.38, targetScaleY * 0.38, targetScaleZ * 0.38);

      const step = (now) => {
        if (!cell.rootGroup || cell.spatialMode !== 'MARKER_MODE') {
          this.emerging[cellType] = false;
          this._emergeRafs[cellType] = null;
          return;
        }
        const t = Math.min(1, (now - startTime) / EMERGE_DURATION_MS);
        const ease = 1 - Math.pow(1 - t, 3); // Cubic ease-out
        group.position.z = settledZ * ease;
        const s = 0.38 + (1 - 0.38) * ease;
        group.scale.set(targetScaleX * s, targetScaleY * s, targetScaleZ * s);

        if (t < 1) {
          this._emergeRafs[cellType] = requestAnimationFrame(step);
        } else {
          group.position.z = settledZ;
          group.scale.set(targetScaleX, targetScaleY, targetScaleZ);
          this.emerging[cellType] = false;
          this._emergeRafs[cellType] = null;
        }
      };

      this._emergeRafs[cellType] = requestAnimationFrame(step);
      return true;
    },

    enterCellFocus() {
      this._ensureRestoreBtn();
      this.focusActive = true;
      if (document.body) document.body.classList.add('ars-cell-focus-active');
      if (this._restoreBtnEl) this._restoreBtnEl.classList.remove('hidden');
      this._syncLabels();
      return true;
    },

    exitCellFocus(isManual = false) {
      if (isManual) this.userManuallyExitedFocus = true;
      this.focusActive = false;
      if (document.body) document.body.classList.remove('ars-cell-focus-active');
      if (this._restoreBtnEl) this._restoreBtnEl.classList.add('hidden');
      return true;
    },

    /**
     * Called right after original `handleTargetFound(3|4, 'cellquest-animal'|'cellquest-plant', cellType)`.
     */
    onCellTargetFound(cellType) {
      if (cellType !== 'animal' && cellType !== 'plant') return false;
      this._ensureRestoreBtn();
      this.tracked[cellType] = true;

      // Suppress legacy scanner overlay while 3D cell is active
      const scanOv = document.getElementById('scanner-overlay');
      if (scanOv) scanOv.classList.add('hidden');

      // Trigger subtle 3D emergence animation as soon as the real GLB model is built (or immediately if cached)
      const tryEmerge = (attemptsLeft) => {
        const cq = global.CellQuestARController;
        const cell = cq && cq.cells ? cq.cells[cellType] : null;
        if (cell && cell.loaded && cell.rootGroup) {
          this.playEmergenceAnimation(cellType);
        } else if (attemptsLeft > 0 && this.tracked[cellType]) {
          setTimeout(() => tryEmerge(attemptsLeft - 1), 120);
        }
      };
      tryEmerge(40);

      // Dual-cell coexistence: if BOTH cells are tracked simultaneously, yield exclusive Focus Mode
      // so both 3D models operate side-by-side without hiding each other's controls!
      if (this.tracked.animal && this.tracked.plant) {
        if (this.focusActive) this.exitCellFocus(false);
        return true;
      }

      // Auto-activate native Cell Focus Mode ONCE per initial detection; respect manual exit!
      if (!this.hasAutoFocusedOnce[cellType] && !this.userManuallyExitedFocus) {
        this.hasAutoFocusedOnce[cellType] = true;
        this.enterCellFocus();
      }
      return true;
    },

    onCellTargetLost(cellType) {
      if (cellType !== 'animal' && cellType !== 'plant') return;
      this.tracked[cellType] = false;
      // Do NOT hide the other cell or destroy loaded GLB models!
      if (!this.tracked.animal && !this.tracked.plant && this.focusActive) {
        const cq = global.CellQuestARController;
        const anyPov = Boolean(
          cq && cq.cells && (
            (cq.cells.animal && cq.cells.animal.spatialMode === 'POV_LOCKED') ||
            (cq.cells.plant && cq.cells.plant.spatialMode === 'POV_LOCKED')
          )
        );
        if (!anyPov) this.exitCellFocus(false);
      }
    },

    isSuppressingScanner() {
      return Boolean(this.tracked.animal || this.tracked.plant || this.focusActive);
    },

    getState() {
      const cq = global.CellQuestARController;
      const a = cq && cq.cells ? cq.cells.animal : null;
      const p = cq && cq.cells ? cq.cells.plant : null;
      return {
        tracked: { ...this.tracked },
        hasEmerged: { ...this.hasEmerged },
        emerging: { ...this.emerging },
        focusActive: this.focusActive,
        userManuallyExitedFocus: this.userManuallyExitedFocus,
        dualCellActive: Boolean(this.tracked.animal && this.tracked.plant),
        animalLoaded: Boolean(a && a.loaded),
        plantLoaded: Boolean(p && p.loaded),
        animalZ: a && a.rootGroup ? Number(a.rootGroup.position.z.toFixed(3)) : 0,
        plantZ: p && p.rootGroup ? Number(p.rootGroup.position.z.toFixed(3)) : 0
      };
    }
  };

  global.ARSELNEL_TV_CELLS_REGISTRY = TV_CELLS_REGISTRY;
  global.ARSELNEL_TV_CELLS = adapter;
})(typeof window !== 'undefined' ? window : globalThis);
