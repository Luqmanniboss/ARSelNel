/**
 * ARSelNel Phase 4.1.3 — Immersive Organelle Inspection & Individual Zoom Engine
 *
 * Strictly gated by Feature Flag `organelleInspection` (default OFF until physical phone test passes).
 * Supports BOTH:
 *   1. CellQuest 3D: Smooth OrbitControls focus on selected organelle's live Box3 centroid,
 *      non-destructive dimming of sibling organelles, Zoom +/-, Reset Organelle View, Back to Cell.
 *   2. Kotak ARSelNel: Zero OrbitControls on MindAR camera! Transforms ONLY the active cell's
 *      internal `fitGroup` (centering & scaling the selected organelle cleanly in AR space),
 *      with 360° rotation, Zoom +/-, Reset Organelle View, and exact restoration on Back to Cell.
 *      Preserves MindAR tracking, 3DoF POV Lock, dual-cell manual lock, and active Notes/Videos.
 */
(function (global) {
  'use strict';

  // Verified scientific metadata directly audited from animal_cell_final.glb & plant_cell_arselnel.glb
  const ORGANELLE_INSPECT_META = {
    nucleus: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Struktur dalaman: membran nukleus berliang, keratan nukleoplasma & nukleolus.', en: 'Internal detail: porous nuclear envelope, cutaway nucleoplasm & nucleolus.' },
        plant: { ms: 'Struktur dalaman: keratan nukleus & nukleolus di bahagian dalam.', en: 'Internal detail: cutaway nucleus & inner nucleolus.' }
      }
    },
    mitochondria: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Struktur dalaman: membran luar & lipatan krista dalaman.', en: 'Internal detail: outer membrane & inner folded cristae.' },
        plant: { ms: 'Paparan permukaan luar mitokondrion (tiada keratan krista dalaman dalam GLB ini).', en: 'Exterior mitochondrion surface (no inner cristae cutaway in this GLB).' }
      }
    },
    chloroplast: {
      tier: 'dskp',
      internal: {
        plant: { ms: 'Struktur dalaman: membran kloroplas serta susunan cakera grana dan tilakoid.', en: 'Internal detail: chloroplast envelope with stacked grana and thylakoid discs.' }
      }
    },
    vacuole: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Struktur permukaan vakuol kecil (paparan luaran ringkas).', en: 'Small vacuole exterior surface representation.' },
        plant: { ms: 'Struktur vakuol sap sel besar (permukaan luar sahaja dalam GLB ini).', en: 'Large central vacuole (exterior surface only in this GLB).' }
      }
    },
    membrane: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Lapisan luar sel (membran sel separa telap).', en: 'Outer semi-permeable cell membrane boundary.' },
        plant: { ms: 'Lapisan membran sel di sebelah dalam dinding sel.', en: 'Cell membrane lining the inside of the cell wall.' }
      }
    },
    wall: {
      tier: 'dskp',
      internal: {
        plant: { ms: 'Lapisan luar dinding sel tegar daripada selulosa.', en: 'Rigid outer cellulose cell wall.' }
      }
    },
    cytoplasm: {
      tier: 'dskp',
      internal: {
        animal: { ms: 'Medium jeli tempat tindak balas kimia sel berlaku.', en: 'Jelly-like medium where cellular chemical reactions occur.' },
        plant: { ms: 'Medium sitoplasma yang menampung organel sel tumbuhan.', en: 'Cytoplasm medium holding plant cell organelles.' }
      }
    },
    golgi: {
      tier: 'extra',
      internal: {
        animal: { ms: 'Struktur tambahan (penerokaan): timbunan kantung sisterna berlipat.', en: 'Additional structure (exploration): stacked folded cisternae.' },
        plant: { ms: 'Struktur tambahan (penerokaan): susunan sisterna Jasad Golgi.', en: 'Additional structure (exploration): Golgi apparatus cisternae.' }
      }
    },
    er: {
      tier: 'extra',
      internal: {
        animal: { ms: 'Struktur tambahan (penerokaan): jaringan membran berlipat di sekeliling nukleus.', en: 'Additional structure (exploration): folded membrane network around the nucleus.' },
        plant: { ms: 'Struktur tambahan (penerokaan): membran retikulum endoplasma.', en: 'Additional structure (exploration): endoplasmic reticulum membranes.' }
      }
    },
    lysosome: {
      tier: 'extra',
      internal: {
        animal: { ms: 'Struktur tambahan (penerokaan): permukaan luar sfera lisosom sahaja.', en: 'Additional structure (exploration): exterior spherical lysosome surface only.' }
      }
    },
    centrioles: {
      tier: 'extra',
      internal: {
        animal: { ms: 'Struktur tambahan (penerokaan): pasangan silinder sentriol (permukaan luar sahaja).', en: 'Additional structure (exploration): paired centriole cylinders (exterior surface only).' }
      }
    }
  };

  const COPY = {
    ms: {
      exploreBtn: '🔬 Terokai Organel',
      inspecting: 'PEMERIKSAAN ORGANEL',
      dskpTag: 'DSKP T1',
      extraTag: 'Penerokaan',
      zoomIn: 'Zum Masuk',
      zoomOut: 'Zum Keluar',
      rotLeft: 'Pusing Kiri',
      rotRight: 'Pusing Kanan',
      resetOrg: 'Reset',
      backCell: '← Kembali ke Sel',
      arTip: 'Tip: Untuk paparan paling stabil, aktifkan Kunci Pandangan dahulu.'
    },
    en: {
      exploreBtn: '🔬 Explore Organelle',
      inspecting: 'ORGANELLE INSPECTION',
      dskpTag: 'Form 1 Core',
      extraTag: 'Exploration',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',
      rotLeft: 'Rotate Left',
      rotRight: 'Rotate Right',
      resetOrg: 'Reset',
      backCell: '← Back to Cell',
      arTip: 'Tip: For the steadiest close-up, enable Lock View first.'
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
    if (document.getElementById('arselnel-inspector-css')) return;
    const s = document.createElement('style');
    s.id = 'arselnel-inspector-css';
    s.textContent = `
      .ars-insp-trigger-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        width: 100%;
        margin-top: 10px;
        padding: 9px 14px;
        border-radius: 12px;
        border: none;
        background: linear-gradient(135deg, #0891b2, #6d28d9);
        color: #fff;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(109, 40, 217, 0.28);
        transition: transform 0.15s ease, opacity 0.15s ease;
      }
      .ars-insp-trigger-btn:hover { transform: translateY(-1px); }
      .ars-insp-trigger-btn.hidden { display: none !important; }

      .ars-insp-bar {
        position: fixed;
        left: 50%;
        bottom: calc(14px + env(safe-area-inset-bottom, 0px));
        transform: translateX(-50%);
        z-index: 2580;
        width: min(460px, calc(100vw - 18px));
        max-width: calc(100vw - 16px);
        background: rgba(15, 23, 42, 0.93);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(34, 211, 238, 0.45);
        border-radius: 16px;
        color: #f8fafc;
        box-shadow: 0 12px 32px rgba(2, 6, 23, 0.55);
        padding: 9px 12px;
        box-sizing: border-box;
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
        pointer-events: auto;
      }
      .ars-insp-bar.ars-insp-inline {
        position: relative;
        left: auto;
        bottom: auto;
        transform: none;
        width: 100%;
        max-width: 100%;
        margin: 8px 0 4px 0;
        z-index: 6;
        background: linear-gradient(135deg, #ecfeff 0%, #f5f3ff 100%);
        border: 1px solid rgba(6, 182, 212, 0.42);
        color: #0f172a;
        box-shadow: 0 4px 14px rgba(8, 145, 178, 0.12);
      }
      .ars-insp-bar.hidden { display: none !important; }
      .ars-insp-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 6px;
      }
      .ars-insp-title-row {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .ars-insp-badge {
        font-size: 9.5px;
        font-weight: 800;
        letter-spacing: 0.05em;
        padding: 2px 7px;
        border-radius: 999px;
        background: linear-gradient(135deg, #06b6d4, #7c3aed);
        color: #fff;
        white-space: nowrap;
      }
      .ars-insp-tier {
        font-size: 9.5px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.18);
        color: #34d399;
        white-space: nowrap;
      }
      .ars-insp-inline .ars-insp-tier { background: #d1fae5; color: #065f46; }
      .ars-insp-tier.extra { background: rgba(245, 158, 11, 0.20); color: #fbbf24; }
      .ars-insp-inline .ars-insp-tier.extra { background: #fef3c7; color: #92400e; }
      .ars-insp-name {
        font-size: 13px;
        font-weight: 800;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ars-insp-detail {
        font-size: 11px;
        line-height: 1.35;
        color: #cbd5e1;
        margin-bottom: 7px;
      }
      .ars-insp-inline .ars-insp-detail { color: #334155; }
      .ars-insp-controls {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .ars-insp-btn {
        flex: 1 1 auto;
        min-height: 32px;
        padding: 5px 8px;
        border-radius: 9px;
        border: 1px solid rgba(255,255,255,0.18);
        background: rgba(255,255,255,0.10);
        color: #f8fafc;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .ars-insp-inline .ars-insp-btn {
        background: #fff;
        border: 1px solid rgba(14, 116, 144, 0.25);
        color: #0f172a;
      }
      .ars-insp-btn.back {
        background: linear-gradient(135deg, #7c3aed, #2563eb);
        border-color: transparent;
        color: #fff;
      }
    `;
    document.head.appendChild(s);
  }

  class ArOrganelleInspector {
    constructor(options) {
      this.context = (options && options.context) || 'cellquest';
      this.callbacks = (options && options.callbacks) || {};
      this.inlineMountBefore = (options && options.inlineMountBefore) || null;
      this.active = false;
      this.organelleId = null;
      this.organelleName = '';
      this.cellType = 'animal';
      this.dimmedSnapshots = [];
      this.arTargetSnapshot = null; // Exact pre-inspection snapshot of fitGroup for Kotak AR
      this.arInspectScaleFactor = 1;
      this.arInspectBaseScale = 1;
      this.arInspectRotY = 0;
      this.arInspectRotX = 0;
      this.arInspectCenterOffset = null;
      this.barEl = null;
      this._langHandler = null;
      this._layoutHandler = null;
      injectStyles();
      this._buildBar();
      this._bindListeners();
    }

    _buildBar() {
      const el = document.createElement('section');
      el.id = 'arselnel-inspector-bar';
      el.className = 'ars-insp-bar hidden' + (this.context === 'cellquest' && this.inlineMountBefore ? ' ars-insp-inline' : '');
      el.setAttribute('aria-label', 'Organelle Inspection Controls');
      el.innerHTML = `
        <div class="ars-insp-head">
          <div class="ars-insp-title-row">
            <span class="ars-insp-badge" data-insp="badge">INSPECT</span>
            <span class="ars-insp-name" data-insp="name"></span>
          </div>
          <span class="ars-insp-tier" data-insp="tier"></span>
        </div>
        <div class="ars-insp-detail" data-insp="detail"></div>
        <div class="ars-insp-controls">
          <button type="button" class="ars-insp-btn" data-insp="zoomOut">−</button>
          <button type="button" class="ars-insp-btn" data-insp="zoomIn">＋</button>
          <button type="button" class="ars-insp-btn" data-insp="rotLeft">⟲</button>
          <button type="button" class="ars-insp-btn" data-insp="rotRight">⟳</button>
          <button type="button" class="ars-insp-btn" data-insp="resetOrg">↺</button>
          <button type="button" class="ars-insp-btn back" data-insp="backCell">← Back</button>
        </div>
      `;
      if (this.context === 'cellquest' && this.inlineMountBefore && this.inlineMountBefore.parentNode) {
        this.inlineMountBefore.parentNode.insertBefore(el, this.inlineMountBefore);
      } else {
        document.body.appendChild(el);
      }
      this.barEl = el;

      ['pointerdown', 'touchstart', 'mousedown', 'wheel'].forEach((evt) => {
        el.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
      });

      this.els = {
        badge: el.querySelector('[data-insp="badge"]'),
        name: el.querySelector('[data-insp="name"]'),
        tier: el.querySelector('[data-insp="tier"]'),
        detail: el.querySelector('[data-insp="detail"]'),
        zoomOut: el.querySelector('[data-insp="zoomOut"]'),
        zoomIn: el.querySelector('[data-insp="zoomIn"]'),
        rotLeft: el.querySelector('[data-insp="rotLeft"]'),
        rotRight: el.querySelector('[data-insp="rotRight"]'),
        resetOrg: el.querySelector('[data-insp="resetOrg"]'),
        backCell: el.querySelector('[data-insp="backCell"]')
      };

      this.els.zoomIn.addEventListener('click', () => this.zoomBy(1.18));
      this.els.zoomOut.addEventListener('click', () => this.zoomBy(1 / 1.18));
      this.els.rotLeft.addEventListener('click', () => this.rotateBy(-0.45));
      this.els.rotRight.addEventListener('click', () => this.rotateBy(0.45));
      this.els.resetOrg.addEventListener('click', () => this.resetOrganelleView());
      this.els.backCell.addEventListener('click', () => this.exitInspection());
    }

    _bindListeners() {
      this._langHandler = () => this.refreshCopy();
      global.addEventListener('arselnel:language-changed', this._langHandler);
      global.addEventListener('arselnel:langchange', this._langHandler);
      if (this.context === 'kotak') {
        this._layoutHandler = () => this.updateBarPosition();
        global.addEventListener('resize', this._layoutHandler, { passive: true });
        global.addEventListener('orientationchange', this._layoutHandler, { passive: true });
      }
    }

    /**
     * Non-destructively dims all meshes that do NOT belong to `keepOrganelleId`.
     */
    dimSiblings(allMeshes, keepOrganelleId, targetCellType) {
      this.restoreDimmedSiblings();
      if (!Array.isArray(allMeshes)) return;
      for (let i = 0; i < allMeshes.length; i++) {
        const m = allMeshes[i];
        if (!m || !m.isMesh || !m.material) continue;
        if (targetCellType && m.userData && m.userData.cellType && m.userData.cellType !== targetCellType) continue;
        if (m.userData && m.userData.id === keepOrganelleId) continue;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        const matSnaps = mats.map((mat) => ({
          mat,
          opacity: typeof mat.opacity === 'number' ? mat.opacity : 1,
          transparent: !!mat.transparent,
          depthWrite: mat.depthWrite !== undefined ? mat.depthWrite : true
        }));
        matSnaps.forEach((ms) => {
          ms.mat.transparent = true;
          ms.mat.opacity = Math.min(ms.opacity, 0.16);
          ms.mat.depthWrite = false;
        });
        this.dimmedSnapshots.push({ mesh: m, mats: matSnaps });
      }
    }

    restoreDimmedSiblings() {
      for (let i = 0; i < this.dimmedSnapshots.length; i++) {
        const entry = this.dimmedSnapshots[i];
        for (let j = 0; j < entry.mats.length; j++) {
          const ms = entry.mats[j];
          if (ms.mat) {
            ms.mat.opacity = ms.opacity;
            ms.mat.transparent = ms.transparent;
            ms.mat.depthWrite = ms.depthWrite;
          }
        }
      }
      this.dimmedSnapshots = [];
    }

    /**
     * Starts inspection for CellQuest 3D OR Kotak ARSelNel.
     * In Kotak ARSelNel, transforms ONLY `fitGroup` (never MindAR camera or marker anchor!).
     */
    enterInspection(opts) {
      if (!opts || !opts.organelleId) return false;
      if (this.active) this.exitInspection();

      this.active = true;
      this.organelleId = opts.organelleId;
      this.organelleName = opts.organelleName || opts.organelleId;
      this.cellType = opts.cellType || 'animal';

      if (Array.isArray(opts.allMeshes)) {
        this.dimSiblings(opts.allMeshes, this.organelleId, this.context === 'kotak' ? this.cellType : null);
      }

      // Kotak ARSelNel internal fitGroup inspection transform (ZERO OrbitControls on MindAR!)
      if (this.context === 'kotak' && opts.fitGroup && opts.organelleBox && global.THREE) {
        const fg = opts.fitGroup;
        this.arTargetSnapshot = {
          fitGroup: fg,
          origPos: fg.position.clone(),
          origScale: fg.scale.clone(),
          origRot: fg.rotation.clone()
        };
        const THREE = global.THREE;
        const size = opts.organelleBox.getSize(new THREE.Vector3());
        const centerWorld = opts.organelleBox.getCenter(new THREE.Vector3());
        const orgDiameter = Math.max(0.08, size.length());
        const parent = fg.parent;
        const centerInHolder = centerWorld.clone();
        if (parent) parent.worldToLocal(centerInHolder);

        // Compute safe bounded zoom scale so even tiny centrioles/lysosomes fill AR view without clipping
        const desiredDiameter = 0.58;
        const zoomMult = Math.max(1.35, Math.min(3.4, desiredDiameter / orgDiameter));
        this.arInspectBaseScale = zoomMult;
        this.arInspectScaleFactor = 1.0;
        this.arInspectRotY = 0;
        this.arInspectRotX = 0;
        this.arInspectCenterOffset = centerInHolder.clone();
        this._applyKotakTransform();
      }

      if (this.callbacks.onEnter) {
        this.callbacks.onEnter({
          organelleId: this.organelleId,
          cellType: this.cellType
        });
      }

      this.refreshCopy();
      if (this.barEl) this.barEl.classList.remove('hidden');
      if (this.context === 'kotak') this.updateBarPosition();
      return true;
    }

    _applyKotakTransform() {
      if (!this.arTargetSnapshot) return;
      const snap = this.arTargetSnapshot;
      const fg = snap.fitGroup;
      const totalMult = Math.max(0.75, Math.min(4.2, this.arInspectBaseScale * this.arInspectScaleFactor));
      fg.scale.copy(snap.origScale).multiplyScalar(totalMult);
      // Shift fitGroup so the inspected organelle's centroid sits cleanly at the center of the cell holder
      fg.position.copy(snap.origPos).addScaledVector(this.arInspectCenterOffset, -totalMult);
      fg.rotation.set(
        snap.origRot.x + this.arInspectRotX,
        snap.origRot.y + this.arInspectRotY,
        snap.origRot.z
      );
    }

    zoomBy(factor) {
      if (!this.active) return;
      if (this.context === 'kotak' && this.arTargetSnapshot) {
        this.arInspectScaleFactor = Math.max(0.65, Math.min(2.2, this.arInspectScaleFactor * factor));
        this._applyKotakTransform();
      } else if (this.callbacks.onZoom) {
        this.callbacks.onZoom(factor);
      }
    }

    rotateBy(radY, radX = 0) {
      if (!this.active) return;
      if (this.context === 'kotak' && this.arTargetSnapshot) {
        this.arInspectRotY += radY;
        this.arInspectRotX = Math.max(-0.9, Math.min(0.9, this.arInspectRotX + radX));
        this._applyKotakTransform();
      } else if (this.callbacks.onRotate) {
        this.callbacks.onRotate(radY);
      }
    }

    resetOrganelleView() {
      if (!this.active) return;
      if (this.context === 'kotak' && this.arTargetSnapshot) {
        this.arInspectScaleFactor = 1.0;
        this.arInspectRotY = 0;
        this.arInspectRotX = 0;
        this._applyKotakTransform();
      } else if (this.callbacks.onResetOrganelle) {
        this.callbacks.onResetOrganelle(this.organelleId);
      }
    }

    exitInspection() {
      if (!this.active) return false;
      this.restoreDimmedSiblings();

      if (this.arTargetSnapshot) {
        const snap = this.arTargetSnapshot;
        snap.fitGroup.position.copy(snap.origPos);
        snap.fitGroup.scale.copy(snap.origScale);
        snap.fitGroup.rotation.copy(snap.origRot);
        this.arTargetSnapshot = null;
      }

      const prevId = this.organelleId;
      this.active = false;
      this.organelleId = null;
      if (this.barEl) this.barEl.classList.add('hidden');

      if (this.callbacks.onExit) {
        this.callbacks.onExit({ organelleId: prevId, cellType: this.cellType });
      }
      return true;
    }

    updateBarPosition() {
      if (!this.barEl || this.context !== 'kotak' || !this.active) return;
      const winH = global.innerHeight || 800;
      const bottomIds = ['cq-bottom-pov-dock', 'cq-bottom-controls', 'cq-hint-pill'];
      let highestTop = winH;
      let found = false;
      for (let i = 0; i < bottomIds.length; i++) {
        const el = document.getElementById(bottomIds[i]);
        if (!el || el.classList.contains('hidden')) continue;
        const st = global.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.height > 4 && r.top > winH * 0.45 && r.top < highestTop) {
          highestTop = r.top;
          found = true;
        }
      }
      const bottomPx = found ? Math.round((winH - highestTop) + 10) : 14;
      const barH = this.barEl.getBoundingClientRect().height || 90;
      this.barEl.style.bottom = Math.min(Math.max(12, bottomPx), Math.max(16, winH - barH - 110)) + 'px';
    }

    refreshCopy() {
      if (!this.els) return;
      const lang = getLang();
      const c = COPY[lang];
      const meta = ORGANELLE_INSPECT_META[this.organelleId] || null;
      this.els.badge.textContent = c.inspecting;
      this.els.name.textContent = this.organelleName || '';
      const isExtra = meta && meta.tier === 'extra';
      this.els.tier.textContent = isExtra ? c.extraTag : c.dskpTag;
      this.els.tier.classList.toggle('extra', !!isExtra);

      let detailTxt = '';
      if (meta && meta.internal) {
        const cellDetail = meta.internal[this.cellType] || meta.internal.animal || meta.internal.plant;
        if (cellDetail) detailTxt = cellDetail[lang] || cellDetail.ms;
      }
      if (this.context === 'kotak') {
        detailTxt = detailTxt ? `${detailTxt} ${c.arTip}` : c.arTip;
      }
      this.els.detail.textContent = detailTxt;
      this.els.zoomIn.title = c.zoomIn;
      this.els.zoomOut.title = c.zoomOut;
      this.els.rotLeft.title = c.rotLeft;
      this.els.rotRight.title = c.rotRight;
      this.els.resetOrg.textContent = `↺ ${c.resetOrg}`;
      this.els.backCell.textContent = c.backCell;
    }

    getState() {
      return {
        active: this.active,
        context: this.context,
        organelleId: this.organelleId,
        cellType: this.cellType,
        dimmedCount: this.dimmedSnapshots.length
      };
    }

    dispose() {
      this.exitInspection();
      if (this._langHandler) {
        global.removeEventListener('arselnel:language-changed', this._langHandler);
        global.removeEventListener('arselnel:langchange', this._langHandler);
      }
      if (this._layoutHandler) {
        global.removeEventListener('resize', this._layoutHandler);
        global.removeEventListener('orientationchange', this._layoutHandler);
      }
      if (this.barEl && this.barEl.parentNode) {
        this.barEl.parentNode.removeChild(this.barEl);
      }
    }
  }

  global.ArOrganelleInspector = ArOrganelleInspector;
  global.ARSELNEL_ORGANELLE_INSPECT_META = ORGANELLE_INSPECT_META;
})(typeof window !== 'undefined' ? window : globalThis);
