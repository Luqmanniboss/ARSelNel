/**
 * ARSelNel Phase 4.3.2.2 + 4.3.2.3 + 4.3.7 — Natural-Image Notes Controller
 *
 * Strictly reuses the ORIGINAL Kotak ARSelNel Notes architecture & PDF.js renderer:
 * - Zero duplicate PDF renderers or detached 2D replacement panels.
 * - Maps MindAR Target Index 1 (`marker-nota.png`, 1280x720) to stable content ID `slide_1792769024465`.
 * - Phase 4.3.7: Projects `#floating-ar-anchor` directly onto Target 1's tracked 16:9 marker corners
 *   using exact 2D projective homography (`matrix3d(...)`) over the cover-cropped WebGL canvas rect,
 *   scaling proportionally around the marker center when resized in Automatic Focus Mode.
 * - Authoritative per-module lifecycle: distinguishes optically tracked, grace period, confirmed loss,
 *   and explicit native POV Lock (`Kunci Pandangan`). Hides ALL Notes UI (PDF, nav pill, Focus bar,
 *   resize handles) when unlocked and lost; preserves cached PDF/page/scale for instant re-detection.
 */
(function (global) {
  'use strict';

  const CANONICAL_REMOTE_PDF = 'https://kxjhlbudsiojpvzwqwva.supabase.co/storage/v1/object/public/educational_media/slides/1793941556653_sel_tumbuhan_vs_sel_haiwan.pdf';
  const CANONICAL_LOCAL_PDF = '../assets/slides/sel_tumbuhan_vs_sel_haiwan.pdf';
  const TRACKING_LOSS_GRACE_MS = 900;
  const TARGET_ASPECT = 16 / 9;

  const TV_NOTES_REGISTRY = Object.freeze({
    1: Object.freeze({
      targetIndex: 1,
      slotId: 'nota',
      noteId: 'slide_1792769024465',
      title: 'Sel Tumbuhan Vs Sel Haiwan',
      chapter: 'Bab 2: Sel Sebagai Unit Asas Hidupan',
      remotePdfUrl: CANONICAL_REMOTE_PDF,
      localPdfUrl: CANONICAL_LOCAL_PDF,
      slideCount: 21,
      aspectRatio: TARGET_ASPECT
    })
  });

  function isInspectFlagEnabled() {
    try {
      const p = new URLSearchParams(global.location ? global.location.search : '');
      return p.get('ff_inspect') === '1';
    } catch (_) {
      return false;
    }
  }

  /**
   * Solve exact 2D projective homography mapping rectangle (0,0)-(W,H) to 4 screen corners
   * [TL, TR, BR, BL] and return a CSS `matrix3d(...)` string.
   */
  function solveHomographyMatrix3d(w, h, dst) {
    if (!dst || dst.length !== 4 || w <= 1 || h <= 1) return null;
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
    const vals = [h11, h21, 0, h31, h12, h22, 0, h32, 0, 0, 1, 0, h13, h23, 0, h33];
    if (vals.some((v) => !Number.isFinite(v))) return null;
    return `matrix3d(${vals.map((v) => v.toFixed(6)).join(',')})`;
  }

  function scaleCornersAroundCenter(corners, scaleFactor) {
    if (!corners || corners.length !== 4 || Math.abs(scaleFactor - 1) < 0.01) return corners;
    let cx = 0, cy = 0;
    for (let i = 0; i < 4; i++) { cx += corners[i][0]; cy += corners[i][1]; }
    cx /= 4; cy /= 4;
    return corners.map(([x, y]) => [cx + (x - cx) * scaleFactor, cy + (y - cy) * scaleFactor]);
  }

  function getBoundsFromCorners(corners) {
    if (!corners || corners.length !== 4) return null;
    const xs = corners.map((c) => c[0]);
    const ys = corners.map((c) => c[1]);
    const left = Math.min(...xs);
    const right = Math.max(...xs);
    const top = Math.min(...ys);
    const bottom = Math.max(...ys);
    return {
      left: Math.round(left),
      top: Math.round(top),
      width: Math.round(right - left),
      height: Math.round(bottom - top),
      right: Math.round(right),
      bottom: Math.round(bottom)
    };
  }

  const adapter = {
    config: TV_NOTES_REGISTRY[1],
    hasAutoFocusedOnce: false,
    lastTargetFoundAt: 0,
    tracking: false,
    inGrace: false,
    lifecycleState: 'SCANNING',
    lastTransition: 'INIT',
    _lostTimer: null,
    _lostGeneration: 0,
    _projRafId: null,
    _smoothedCorners: null,
    _lastProjectedBounds: null,
    _lastMatrix3d: null,
    _markerAlignedActive: false,
    _diagMounted: false,

    isPovLocked() {
      const K = global.KotakARSELNEL;
      const SPM = global.SpatialPanelManager || (K && K.SpatialPanelManager);
      if (SPM && typeof SPM.getPanel === 'function') {
        const p = SPM.getPanel('nota');
        if (p && (p.placementMode === 'POV_LOCKED' || p.placementMode === 'POV_SETUP')) {
          return true;
        }
      }
      if (K && K.ARState && (K.ARState.systemMode === 'POV_LOCKED' || K.ARState.systemMode === 'POV_SETUP')) {
        if (K.ARState.activeModule === 'nota') return true;
      }
      return false;
    },

    isEligibleForDisplay() {
      return Boolean(this.tracking || this.inGrace || this.isPovLocked());
    },

    _getUserScaleRatio() {
      const card = typeof document !== 'undefined' ? document.getElementById('floating-card-container') : null;
      if (!card) return 1.0;
      const attr = parseFloat(card.getAttribute('data-spatial-scale') || '');
      if (Number.isFinite(attr) && attr >= 0.5 && attr <= 3.0) return attr;
      return 1.0;
    },

    _getCanvasRect() {
      const K = global.KotakARSELNEL;
      const renderer = K && K.ARState && K.ARState.mindarThree ? K.ARState.mindarThree.renderer : null;
      if (renderer && renderer.domElement && typeof renderer.domElement.getBoundingClientRect === 'function') {
        const r = renderer.domElement.getBoundingClientRect();
        if (r && r.width > 10 && r.height > 10) return r;
      }
      const w = (global.visualViewport && global.visualViewport.width) || global.innerWidth || 390;
      const h = (global.visualViewport && global.visualViewport.height) || global.innerHeight || 844;
      return { left: 0, top: 0, width: w, height: h };
    },

    /**
     * Project Target 1 MindAR anchor's 4 16:9 corners onto screen pixels.
     * Supports both real MindAR Three.js camera projection and test-injected anchors.
     */
    projectMarkerCorners(anchorOverride) {
      const K = global.KotakARSELNEL;
      const THREE = global.THREE;
      if (!THREE || !K || !K.ARState) return null;
      const anchor = anchorOverride || K.ARState.anchorNota;
      const cam = K.ARState.mindarThree ? K.ARState.mindarThree.camera : null;
      if (!anchor || !anchor.group || !cam) return null;

      try {
        if (typeof anchor.group.updateMatrixWorld === 'function') anchor.group.updateMatrixWorld(true);
        if (typeof cam.updateMatrixWorld === 'function') cam.updateMatrixWorld(true);
      } catch (_) {}

      const rect = this._getCanvasRect();
      const halfW = 0.5;
      const halfH = 0.5 / TARGET_ASPECT;
      const localCorners = [
        new THREE.Vector3(-halfW, halfH, 0),
        new THREE.Vector3(halfW, halfH, 0),
        new THREE.Vector3(halfW, -halfH, 0),
        new THREE.Vector3(-halfW, -halfH, 0)
      ];

      const dst = [];
      for (let i = 0; i < 4; i++) {
        const v = localCorners[i].clone().applyMatrix4(anchor.group.matrixWorld).project(cam);
        if (!Number.isFinite(v.x) || !Number.isFinite(v.y) || !Number.isFinite(v.z) || v.z > 1.05 || v.z < -1.05) {
          return null;
        }
        const sx = rect.left + ((v.x + 1) * 0.5) * rect.width;
        const sy = rect.top + ((1 - v.y) * 0.5) * rect.height;
        dst.push([sx, sy]);
      }

      const b = getBoundsFromCorners(dst);
      if (!b || b.width < 24 || b.height < 14) return null;
      return dst;
    },

    applyMarkerProjectionOnce(anchorOverride) {
      if (typeof document === 'undefined') return false;
      const anchorEl = document.getElementById('floating-ar-anchor');
      const cardEl = document.getElementById('floating-card-container');
      if (!anchorEl || !cardEl) return false;

      if (!this.tracking || this.isPovLocked()) {
        this._clearMarkerProjectionStyle(anchorEl);
        return false;
      }

      const rawCorners = this.projectMarkerCorners(anchorOverride);
      if (!rawCorners) return false;

      if (!this._smoothedCorners) {
        this._smoothedCorners = rawCorners;
      } else {
        const alpha = 0.42;
        this._smoothedCorners = rawCorners.map((c, idx) => [
          this._smoothedCorners[idx][0] + (c[0] - this._smoothedCorners[idx][0]) * alpha,
          this._smoothedCorners[idx][1] + (c[1] - this._smoothedCorners[idx][1]) * alpha
        ]);
      }

      const scaleFactor = this._getUserScaleRatio();
      const scaledCorners = scaleCornersAroundCenter(this._smoothedCorners, scaleFactor);
      const baseW = Math.max(240, cardEl.offsetWidth || 360);
      const baseH = Math.max(135, cardEl.offsetHeight || Math.round(baseW / TARGET_ASPECT));
      const matrix = solveHomographyMatrix3d(baseW, baseH, scaledCorners);
      if (!matrix) return false;

      anchorEl.classList.add('ars-notes-marker-aligned');
      anchorEl.style.left = '0px';
      anchorEl.style.top = '0px';
      anchorEl.style.transformOrigin = '0 0';
      anchorEl.style.transform = matrix;
      anchorEl.style.opacity = '1';
      anchorEl.style.visibility = 'visible';
      anchorEl.style.pointerEvents = 'auto';

      this._lastMatrix3d = matrix;
      this._lastProjectedBounds = getBoundsFromCorners(scaledCorners);
      this._markerAlignedActive = true;

      const AUI = global.ARSELNEL_ADAPTIVE_UI;
      if (AUI && AUI.state && AUI.state.focusedModules && AUI.state.focusedModules.nota && typeof AUI._syncFocusNotaNav === 'function') {
        AUI._syncFocusNotaNav();
      }
      return true;
    },

    _clearMarkerProjectionStyle(anchorEl) {
      if (!anchorEl) anchorEl = typeof document !== 'undefined' ? document.getElementById('floating-ar-anchor') : null;
      if (anchorEl && this._markerAlignedActive) {
        anchorEl.classList.remove('ars-notes-marker-aligned');
        anchorEl.style.transformOrigin = '';
        anchorEl.style.transform = '';
      }
      this._markerAlignedActive = false;
      this._smoothedCorners = null;
      this._lastMatrix3d = null;
    },

    _startProjectionLoop() {
      if (this._projRafId || typeof requestAnimationFrame !== 'function') return;
      const tick = () => {
        if (!this.tracking || this.isPovLocked()) {
          this._projRafId = null;
          if (this.isPovLocked()) this._clearMarkerProjectionStyle();
          return;
        }
        this.applyMarkerProjectionOnce();
        this._projRafId = requestAnimationFrame(tick);
      };
      this._projRafId = requestAnimationFrame(tick);
    },

    _stopProjectionLoop() {
      if (this._projRafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this._projRafId);
      }
      this._projRafId = null;
    },

    resolvePrimaryPdfNote() {
      const K = global.KotakARSELNEL;
      const list = (K && K.ARState && Array.isArray(K.ARState.notes)) ? K.ARState.notes : [];
      let found = list.find((n) => n && n.id === this.config.noteId);
      if (found) {
        if (!found.contentType && found.content_type) found.contentType = found.content_type;
        if (!found.sourceUrl && found.source_url) found.sourceUrl = found.source_url;
        if (!found.storagePath && found.storage_path) found.storagePath = found.storage_path;
        if (!found.slideCount && found.slide_count) found.slideCount = found.slide_count;
        if (!found.sourceUrl && !found.storagePath) {
          found.sourceUrl = this.config.remotePdfUrl;
          found.storagePath = this.config.localPdfUrl;
        }
        found.contentType = 'pdf';
        return found;
      }

      return {
        id: this.config.noteId,
        title: this.config.title,
        chapter: this.config.chapter,
        description: '',
        contentType: 'pdf',
        sourceUrl: this.config.remotePdfUrl,
        storagePath: this.config.localPdfUrl,
        slideCount: 21,
        publicationStatus: 'published'
      };
    },

    onNativeNotesTargetFound() {
      const K = global.KotakARSELNEL;
      if (!K || !K.ARState) return false;

      // Cancel any pending target-loss grace timer (prevents stale callback race!)
      this._lostGeneration++;
      if (this._lostTimer) {
        clearTimeout(this._lostTimer);
        this._lostTimer = null;
      }

      this.tracking = true;
      this.inGrace = false;
      this.lastTargetFoundAt = Date.now();
      this.lifecycleState = (K.ARState.pdfDoc && K.ARState.totalNotePages > 2) ? 'TRACKING_READY' : 'TRACKING_LOADING';
      this.lastTransition = 'TARGET_FOUND';
      this._ensureDevDiagnosticsUI();

      // Restore floating anchor visibility cleanly on re-detection
      const floatAnchor = typeof document !== 'undefined' ? document.getElementById('floating-ar-anchor') : null;
      if (floatAnchor && !this.isPovLocked()) {
        floatAnchor.classList.remove('hidden');
        floatAnchor.classList.add('is-visible');
        floatAnchor.style.opacity = '1';
        floatAnchor.style.visibility = 'visible';
        floatAnchor.style.pointerEvents = 'auto';
      }

      const active = K.ARState.activeNote;
      const isAlreadyCanonicalPdf = Boolean(
        active &&
        active.id === this.config.noteId &&
        (active.contentType === 'pdf' || active.content_type === 'pdf') &&
        K.ARState.pdfDoc &&
        K.ARState.totalNotePages > 2
      );

      if (!isAlreadyCanonicalPdf && typeof K.selectNote === 'function') {
        const primaryNote = this.resolvePrimaryPdfNote();
        K.selectNote(primaryNote, true);
      }

      const AUI = global.ARSELNEL_ADAPTIVE_UI;
      const userRecentlyExited = Boolean(
        AUI && AUI.state && AUI.state.lastFocusExitAtByType && AUI.state.lastFocusExitAtByType.nota > 0
      );
      if (AUI && typeof AUI.enterContentFocus === 'function' && !userRecentlyExited) {
        this.hasAutoFocusedOnce = true;
        requestAnimationFrame(() => {
          if (!this.isEligibleForDisplay()) return;
          try {
            AUI.enterContentFocus('nota', { trigger: 'auto-notes-marker', skipEmptyCheck: true });
            if (typeof K.ensureNativeFocusResizeReady === 'function') {
              K.ensureNativeFocusResizeReady('nota');
            }
          } catch (_) {}
        });
      }

      this._startProjectionLoop();
      if (typeof global.updateMultiPanelUI === 'function') global.updateMultiPanelUI();
      if (AUI && typeof AUI.syncContext === 'function') AUI.syncContext();
      this._refreshDevDiagnostics();
      return true;
    },

    onNativeNotesTargetLost(graceMs) {
      if (this.isPovLocked()) {
        this.tracking = false;
        this.inGrace = false;
        this.lifecycleState = 'POV_LOCKED';
        this.lastTransition = 'TARGET_LOST_RETAINED_POV';
        this._stopProjectionLoop();
        this._clearMarkerProjectionStyle();
        this._refreshDevDiagnostics();
        return { retained: true, reason: 'pov-locked' };
      }

      this.tracking = false;
      this.inGrace = true;
      this.lifecycleState = 'GRACE_HYSTERESIS';
      this.lastTransition = 'TARGET_LOST_GRACE_START';
      const gen = ++this._lostGeneration;
      if (this._lostTimer) clearTimeout(this._lostTimer);

      const delay = Number.isFinite(graceMs) ? graceMs : TRACKING_LOSS_GRACE_MS;
      this._lostTimer = setTimeout(() => {
        this._lostTimer = null;
        if (gen !== this._lostGeneration) return;
        if (this.tracking || this.isPovLocked()) {
          this.inGrace = false;
          this.lifecycleState = this.isPovLocked() ? 'POV_LOCKED' : 'TRACKING_READY';
          return;
        }
        this.hideUnlockedNotesUI('CONFIRMED_TARGET_LOSS');
      }, delay);

      this._refreshDevDiagnostics();
      return { retained: true, inGrace: true, graceMs: delay };
    },

    onNotesPovReleased() {
      if (this.tracking) {
        this.lifecycleState = 'TRACKING_READY';
        this.lastTransition = 'POV_RELEASED_TO_MARKER';
        this._startProjectionLoop();
        this._refreshDevDiagnostics();
        return { hidden: false, restoredToMarker: true };
      }
      this.hideUnlockedNotesUI('POV_RELEASED_WITHOUT_MARKER');
      return { hidden: true, restoredToMarker: false };
    },

    hideUnlockedNotesUI(reason = 'CONFIRMED_TARGET_LOSS') {
      this.tracking = false;
      this.inGrace = false;
      this.lifecycleState = 'CONFIRMED_LOST';
      this.lastTransition = reason;
      this._stopProjectionLoop();
      this._clearMarkerProjectionStyle();

      const K = global.KotakARSELNEL;
      const AUI = global.ARSELNEL_ADAPTIVE_UI;

      // 1. Hide Notes Focus Mode UI (top bar, page nav pill, restore button) cleanly without resetting cached PDF!
      if (AUI && AUI.state && AUI.state.focusedModules && AUI.state.focusedModules.nota) {
        AUI.state.focusedModules.nota = false;
        if (typeof AUI._syncIndependentFocusDOM === 'function') {
          AUI._syncIndependentFocusDOM();
        }
      }
      const focusNav = typeof document !== 'undefined' ? document.getElementById('ars-focus-nota-nav') : null;
      if (focusNav) focusNav.classList.add('hidden');

      // 2. Hide floating & POV Notes containers + remove invisible touch interception
      const floatAnchor = typeof document !== 'undefined' ? document.getElementById('floating-ar-anchor') : null;
      if (floatAnchor && (!K || !K.ARState || K.ARState.activeModule === 'nota')) {
        floatAnchor.classList.remove('is-visible', 'ars-module-focused-nota', 'ars-nota-has-pdf');
        floatAnchor.style.opacity = '0';
        floatAnchor.style.visibility = 'hidden';
        floatAnchor.style.pointerEvents = 'none';
      }
      const povNota = typeof document !== 'undefined' ? document.getElementById('pov-panel-nota') : null;
      if (povNota && !this.isPovLocked()) {
        povNota.classList.remove('is-visible', 'ars-module-focused');
        povNota.style.opacity = '0';
        povNota.style.visibility = 'hidden';
        povNota.style.pointerEvents = 'none';
      }
      ['nota-pdf-loading', 'pov-nota-pdf-loading'].forEach((id) => {
        const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
        if (el) el.classList.add('hidden');
      });

      // 3. Sync multi-card counter & restore clean scanning UI ONLY when zero other modules are visible
      if (typeof global.updateMultiPanelUI === 'function') global.updateMultiPanelUI();
      if (AUI && typeof AUI.syncContext === 'function') AUI.syncContext();
      this._syncScannerOverlayVisibility();
      this._refreshDevDiagnostics();
      return true;
    },

    _syncScannerOverlayVisibility() {
      if (typeof document === 'undefined') return;
      const scanOv = document.getElementById('scanner-overlay');
      if (!scanOv) return;
      const tvActive = Boolean(global.ARSELNEL_TV && typeof global.ARSELNEL_TV.isSuppressingScanner === 'function' && global.ARSELNEL_TV.isSuppressingScanner());
      const notesActive = this.isEligibleForDisplay();
      const cq = global.CellQuestARController;
      const cellsActive = Boolean(cq && typeof cq.hasAnyEligibleCell === 'function'
        ? cq.hasAnyEligibleCell()
        : (global.ARSELNEL_TV_CELLS && typeof global.ARSELNEL_TV_CELLS.isSuppressingScanner === 'function' && global.ARSELNEL_TV_CELLS.isSuppressingScanner()));

      if (!tvActive && !notesActive && !cellsActive) {
        scanOv.classList.remove('hidden');
      } else {
        scanOv.classList.add('hidden');
      }
    },

    resetAutoFocusSession() {
      this.hasAutoFocusedOnce = false;
    },

    isSuppressingScanner() {
      return this.isEligibleForDisplay();
    },

    getDiagnostics() {
      const K = global.KotakARSELNEL;
      const AUI = global.ARSELNEL_ADAPTIVE_UI;
      const d = (K && K.ARState && K.ARState._pdfDiag) ? K.ARState._pdfDiag : {};
      const active = K && K.ARState ? K.ARState.activeNote : null;
      const cMain = typeof document !== 'undefined' ? document.getElementById('nota-pdf-canvas') : null;
      const cPov = typeof document !== 'undefined' ? document.getElementById('pov-nota-pdf-canvas') : null;
      const cardEl = typeof document !== 'undefined' ? document.getElementById('floating-card-container') : null;
      const sr = cardEl ? cardEl.getBoundingClientRect() : null;
      return {
        targetIndex: 1,
        tracking: this.tracking,
        inGrace: this.inGrace,
        lifecycleState: this.lifecycleState,
        povLocked: this.isPovLocked(),
        eligibleForDisplay: this.isEligibleForDisplay(),
        markerAligned: this._markerAlignedActive,
        scale: this._getUserScaleRatio(),
        projectedBounds: this._lastProjectedBounds,
        surfaceBounds: sr ? { left: Math.round(sr.left), top: Math.round(sr.top), width: Math.round(sr.width), height: Math.round(sr.height) } : null,
        lastTransition: this.lastTransition,
        selectedNoteId: active ? active.id : (d.noteId || null),
        selectedNoteTitle: active ? active.title : (d.noteTitle || null),
        contentType: active ? (active.contentType || active.content_type || 'unknown') : (d.contentType || null),
        catalogueSource: (K && K.ARState && K.ARState._cmsNotesSource) || d.catalogueSource || 'unknown',
        cmsStatus: (K && K.ARState && K.ARState._cmsNotesStatus) || d.cmsStatus || 'pending',
        pdfSource: d.pdfSource || (K && K.ARState && K.ARState.pdfDoc && K.ARState.pdfDoc._sourceKind) || 'none',
        pdfStatus: d.pdfStatus || 'idle',
        actualPdfPages: (K && K.ARState && K.ARState.pdfDoc) ? K.ARState.pdfDoc.numPages : ((K && K.ARState && K.ARState.totalNotePages) || d.totalPages || 0),
        currentPage: (K && K.ARState) ? K.ARState.currentNotePage : (d.currentPage || 0),
        canvasMain: cMain ? `${cMain.width}x${cMain.height}` : '0x0',
        canvasPov: cPov ? `${cPov.width}x${cPov.height}` : '0x0',
        renderCompleted: Boolean(d.renderCompleted),
        focusModeActive: Boolean(AUI && AUI.state && AUI.state.focusedModules && AUI.state.focusedModules.nota),
        lastError: d.lastError || null
      };
    },

    _ensureDevDiagnosticsUI() {
      if (this._diagMounted || !isInspectFlagEnabled() || typeof document === 'undefined' || !document.body) return;
      this._diagMounted = true;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'ars-notes-diag-btn';
      btn.textContent = 'PDF Diag';
      btn.style.cssText = 'position:fixed;right:10px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:10250;padding:5px 10px;border-radius:999px;border:1px solid rgba(45,212,191,0.6);background:rgba(15,23,42,0.88);color:#5eead4;font-size:11px;font-weight:800;cursor:pointer;backdrop-filter:blur(10px);';

      const panel = document.createElement('div');
      panel.id = 'ars-notes-diag-panel';
      panel.className = 'hidden';
      panel.style.cssText = 'position:fixed;right:10px;bottom:calc(110px + env(safe-area-inset-bottom,0px));z-index:10251;width:min(90vw,310px);max-height:52vh;overflow:auto;padding:10px 12px;border-radius:14px;border:1px solid rgba(45,212,191,0.5);background:rgba(15,23,42,0.94);color:#e2e8f0;font-family:monospace;font-size:11px;line-height:1.45;box-shadow:0 12px 30px rgba(0,0,0,0.55);';

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.toggle('hidden');
        this._refreshDevDiagnostics();
      });

      document.body.appendChild(btn);
      document.body.appendChild(panel);
      global.addEventListener('arselnel:notesPdfDiagUpdated', () => this._refreshDevDiagnostics());
    },

    _refreshDevDiagnostics() {
      const panel = typeof document !== 'undefined' ? document.getElementById('ars-notes-diag-panel') : null;
      if (!panel || panel.classList.contains('hidden')) return;
      const d = this.getDiagnostics();
      const tv = global.ARSELNEL_TV ? global.ARSELNEL_TV.getState() : null;
      const cells = global.ARSELNEL_TV_CELLS ? global.ARSELNEL_TV_CELLS.getState() : null;
      const heapMb = (global.performance && global.performance.memory)
        ? (global.performance.memory.usedJSHeapSize / 1048576).toFixed(1) + ' MB'
        : 'n/a';
      const activeIdx = [];
      if (tv?.slots?.[0]?.tracking) activeIdx.push('0:V1');
      if (d.eligibleForDisplay) activeIdx.push(d.povLocked ? '1:Notes(POV)' : '1:Notes');
      if (tv?.slots?.[2]?.tracking) activeIdx.push('2:V2');
      if (cells?.tracked?.animal) activeIdx.push('3:Animal');
      if (cells?.tracked?.plant) activeIdx.push('4:Plant');
      panel.textContent =
        `[ARSELNEL TV Consolidated Diag]\n` +
        `Active Targets: ${activeIdx.length ? activeIdx.join(', ') : 'none'}\n` +
        `Notes Lifecycle: ${d.lifecycleState} (tr=${d.tracking}, gr=${d.inGrace}, pov=${d.povLocked}, el=${d.eligibleForDisplay})\n` +
        `Note ID: ${d.selectedNoteId} (${d.contentType}) | Aligned=${d.markerAligned} | Scale=${Math.round(d.scale * 100)}%\n` +
        `Status: ${d.pdfStatus} | Pages: ${d.currentPage} / ${d.actualPdfPages}\n` +
        `Videos: V1=${tv?.slots?.[0]?.visible ? 'ON' : 'off'} V2=${tv?.slots?.[2]?.visible ? 'ON' : 'off'} Audio=${tv?.activeAudioTarget ?? 'muted'}\n` +
        `Cells: Animal=${cells?.animalLoaded ? 'GLB' : 'idle'} Plant=${cells?.plantLoaded ? 'GLB' : 'idle'} CellFocus=${cells?.focusActive || false}\n` +
        `Heap: ${heapMb} | Last: ${d.lastTransition} | Err: ${d.lastError || 'none'}`;
    },

    getState() {
      const K = global.KotakARSELNEL;
      const AUI = global.ARSELNEL_ADAPTIVE_UI;
      return {
        targetIndex: 1,
        noteId: this.config.noteId,
        tracking: this.tracking,
        inGrace: this.inGrace,
        lifecycleState: this.lifecycleState,
        povLocked: this.isPovLocked(),
        eligibleForDisplay: this.isEligibleForDisplay(),
        markerAligned: this._markerAlignedActive,
        lastMatrix3d: this._lastMatrix3d,
        projectedBounds: this._lastProjectedBounds,
        hasAutoFocusedOnce: this.hasAutoFocusedOnce,
        activeNoteId: K && K.ARState && K.ARState.activeNote ? K.ARState.activeNote.id : null,
        currentNotePage: K && K.ARState ? K.ARState.currentNotePage : 0,
        totalNotePages: K && K.ARState ? K.ARState.totalNotePages : 0,
        nativeFocusActive: Boolean(AUI && AUI.state && AUI.state.focusedModules && AUI.state.focusedModules.nota),
        diagnostics: this.getDiagnostics()
      };
    }
  };

  global.ARSELNEL_TV_NOTES_REGISTRY = TV_NOTES_REGISTRY;
  global.ARSELNEL_TV_NOTES = adapter;

  if (typeof document !== 'undefined' && isInspectFlagEnabled()) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => adapter._ensureDevDiagnosticsUI());
    } else {
      adapter._ensureDevDiagnosticsUI();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
