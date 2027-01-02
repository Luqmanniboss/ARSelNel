/**
 * ARSelNel Phase 4.3.2.2 + 4.3.2.3 — Lightweight Natural-Image Notes Integration Adapter
 *
 * Strictly reuses the ORIGINAL Kotak ARSelNel Notes architecture:
 * - Zero duplicate PDF renderers or detached 2D replacement panels.
 * - Maps MindAR Target Index 1 (`marker-nota.png`, 1280x720) to stable content ID `slide_1792769024465`.
 * - Enforces the genuine 21-page PDF resource (remote Supabase CDN with Range streaming + local mirror fallback),
 *   never silently substituting a 2-page offline seed resource.
 * - Automatically invokes ORIGINAL Notes Focus Mode ONCE on initial detection.
 * - Provides dev-only (`?ff_inspect=1`) on-screen PDF runtime diagnostics for physical iPhone debugging.
 */
(function (global) {
  'use strict';

  const CANONICAL_REMOTE_PDF = 'https://kxjhlbudsiojpvzwqwva.supabase.co/storage/v1/object/public/educational_media/slides/1793941556653_sel_tumbuhan_vs_sel_haiwan.pdf';
  const CANONICAL_LOCAL_PDF = '../assets/slides/sel_tumbuhan_vs_sel_haiwan.pdf';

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
      aspectRatio: 16 / 9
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

  const adapter = {
    config: TV_NOTES_REGISTRY[1],
    hasAutoFocusedOnce: false,
    lastTargetFoundAt: 0,
    _diagMounted: false,

    /**
     * Resolve the genuine 21-page PDF note by STABLE CONTENT ID (`slide_1792769024465`),
     * never by title alone, and never falling back to a 2-page seed note.
     */
    resolvePrimaryPdfNote() {
      const K = global.KotakARSELNEL;
      const list = (K && K.ARState && Array.isArray(K.ARState.notes)) ? K.ARState.notes : [];
      // 1. Exact stable ID match ONLY (never title-only matching!)
      let found = list.find((n) => n && n.id === this.config.noteId);
      if (found) {
        if (!found.contentType && found.content_type) found.contentType = found.content_type;
        if (!found.sourceUrl && found.source_url) found.sourceUrl = found.source_url;
        if (!found.storagePath && found.storage_path) found.storagePath = found.storage_path;
        if (!found.slideCount && found.slide_count) found.slideCount = found.slide_count;
        // Guarantee canonical PDF URL is attached even if CMS returned partial metadata
        if (!found.sourceUrl && !found.storagePath) {
          found.sourceUrl = this.config.remotePdfUrl;
          found.storagePath = this.config.localPdfUrl;
        }
        found.contentType = 'pdf';
        return found;
      }

      // 2. Authoritative descriptor pointing to the exact same genuine 21-page PDF resource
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
      this.lastTargetFoundAt = Date.now();
      this._ensureDevDiagnosticsUI();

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

      if (!this.hasAutoFocusedOnce) {
        const AUI = global.ARSELNEL_ADAPTIVE_UI;
        const userRecentlyExited = Boolean(
          AUI && AUI.state && AUI.state.lastFocusExitAtByType && AUI.state.lastFocusExitAtByType.nota > 0
        );
        if (AUI && typeof AUI.enterContentFocus === 'function' && !userRecentlyExited) {
          this.hasAutoFocusedOnce = true;
          requestAnimationFrame(() => {
            try {
              AUI.enterContentFocus('nota', { trigger: 'auto-notes-marker', skipEmptyCheck: true });
              if (typeof K.ensureNativeFocusResizeReady === 'function') {
                K.ensureNativeFocusResizeReady('nota');
              }
            } catch (_) {}
          });
        }
      }

      this._refreshDevDiagnostics();
      return true;
    },

    resetAutoFocusSession() {
      this.hasAutoFocusedOnce = false;
    },

    isSuppressingScanner() {
      const AUI = global.ARSELNEL_ADAPTIVE_UI;
      if (AUI && AUI.state && AUI.state.focusedModules && AUI.state.focusedModules.nota) {
        return true;
      }
      const K = global.KotakARSELNEL;
      if (K && K.ARState && K.ARState.activePanels && K.ARState.activePanels.has('nota')) {
        return true;
      }
      return false;
    },

    getDiagnostics() {
      const K = global.KotakARSELNEL;
      const AUI = global.ARSELNEL_ADAPTIVE_UI;
      const d = (K && K.ARState && K.ARState._pdfDiag) ? K.ARState._pdfDiag : {};
      const active = K && K.ARState ? K.ARState.activeNote : null;
      const cMain = typeof document !== 'undefined' ? document.getElementById('nota-pdf-canvas') : null;
      const cPov = typeof document !== 'undefined' ? document.getElementById('pov-nota-pdf-canvas') : null;
      return {
        targetIndex: 1,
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
      if (d.focusModeActive || d.renderCompleted) activeIdx.push('1:Notes');
      if (tv?.slots?.[2]?.tracking) activeIdx.push('2:V2');
      if (cells?.tracked?.animal) activeIdx.push('3:Animal');
      if (cells?.tracked?.plant) activeIdx.push('4:Plant');
      panel.textContent =
        `[ARSELNEL TV Consolidated Diag]\n` +
        `Active Targets: ${activeIdx.length ? activeIdx.join(', ') : 'none'}\n` +
        `Note ID: ${d.selectedNoteId} (${d.contentType})\n` +
        `Cat: ${d.catalogueSource} (${d.cmsStatus}) | PDF Src: ${d.pdfSource}\n` +
        `Status: ${d.pdfStatus} | Pages: ${d.currentPage} / ${d.actualPdfPages}\n` +
        `Canvas Main: ${d.canvasMain} | POV: ${d.canvasPov}\n` +
        `Rendered: ${d.renderCompleted} | NotesFocus: ${d.focusModeActive}\n` +
        `Videos: V1=${tv?.slots?.[0]?.visible ? 'ON' : 'off'} V2=${tv?.slots?.[2]?.visible ? 'ON' : 'off'} Audio=${tv?.activeAudioTarget ?? 'muted'}\n` +
        `Cells: Animal=${cells?.animalLoaded ? 'GLB' : 'idle'} Plant=${cells?.plantLoaded ? 'GLB' : 'idle'} CellFocus=${cells?.focusActive || false}\n` +
        `Heap: ${heapMb} | LastErr: ${d.lastError || 'none'}`;
    },

    getState() {
      const K = global.KotakARSELNEL;
      const AUI = global.ARSELNEL_ADAPTIVE_UI;
      return {
        targetIndex: 1,
        noteId: this.config.noteId,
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
