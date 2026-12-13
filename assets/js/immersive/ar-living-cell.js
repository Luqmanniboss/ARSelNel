/**
 * ARSelNel Phase 4.2 — Living Cell Procedural 3D Organelle Function Animator
 *
 * Strictly gated by Feature Flag `livingCell` (default OFF — opt-in via ?ff_living=1).
 *
 * Implements 7 scientifically accurate DSKP Form 1 procedural animations:
 *   1. nucleus      — Kawalan aktiviti sel & penghantaran arahan genetik (NO electricity!)
 *   2. mitochondria — Respirasi sel: glukosa + oksigen masuk -> penghasilan tenaga (ATP*)
 *   3. chloroplast  — Fotosintesis: cahaya + air + CO2 -> glukosa + oksigen (grana/tilakoid*)
 *   4. membrane     — Kebolehtelapan terpilih: bahan terpilih merentas, bahan besar disekat
 *   5. vacuole      — Penyimpanan sap sel & tekanan turgor (tanpa merosakkan geometri asal)
 *   6. cytoplasm    — Medium bagi tindak balas kimia sel (interaksi molekul ringkas)
 *   7. wall         — Sokongan mekanikal, perlindungan & bentuk tetap (BUKAN kebolehtelapan terpilih)
 *
 * Performance & Resource Guarantees:
 *   - Zero extra requestAnimationFrame loops (driven by host's existing render loop via tick(dt)).
 *   - Capped particle count (<= 36 mobile, <= 48 desktop) on a single BufferGeometry.
 *   - Strictly disposes ONLY its own animation-owned geometries & materials on stop().
 *   - NEVER disposes or mutates shared GLB geometries or materials.
 *   - Auto-pauses on document.hidden (visibilitychange) & respects prefers-reduced-motion.
 */
(function (global) {
  'use strict';

  const SUPPORTED_ORGANELLES = new Set([
    'nucleus', 'mitochondria', 'chloroplast', 'membrane', 'vacuole', 'cytoplasm', 'wall'
  ]);

  const LIVING_CELL_SCRIPTS = {
    nucleus: {
      hasExtra: true,
      color: 0xa855f7,
      steps: {
        ms: [
          '1/3: Nukleus menyimpan maklumat genetik (DNA) yang mengawal semua aktiviti sel.',
          '2/3: Arahan genetik disalin secara konseptual daripada nukleus menuju keluar.',
          '3/3: Isyarat molekul membawa arahan ke sitoplasma untuk menyelaras fungsi sel.'
        ],
        en: [
          '1/3: The nucleus stores genetic information (DNA) that controls all cell activities.',
          '2/3: Genetic instructions are conceptually copied inside the nucleus.',
          '3/3: Molecular messengers carry instructions outward to coordinate cell functions.'
        ]
      },
      extraNote: {
        ms: 'Pengetahuan Tambahan: Arahan genetik dibawa oleh molekul utusan (mRNA), bukan arus elektrik.',
        en: 'Additional Knowledge: Genetic instructions travel via molecular messengers (mRNA), not electricity.'
      }
    },
    mitochondria: {
      hasExtra: true,
      color: 0xf97316,
      steps: {
        ms: [
          '1/3: Glukosa dan oksigen memasuki mitokondrion sebagai bahan respirasi sel.',
          '2/3: Tindak balas respirasi sel berlaku di bahagian dalam mitokondrion (krista).',
          '3/3: Tenaga kimia (ATP) dibebaskan untuk kegunaan aktiviti sel.'
        ],
        en: [
          '1/3: Glucose and oxygen enter the mitochondrion for cellular respiration.',
          '2/3: Cellular respiration takes place along the inner folded region (cristae).',
          '3/3: Chemical energy (ATP) is released to power cellular activities.'
        ]
      },
      extraNote: {
        ms: 'Pengetahuan Tambahan: ATP dan lipatan krista membantu meningkatkan kecekapan respirasi sel.',
        en: 'Additional Knowledge: ATP and inner cristae folds increase cellular respiration efficiency.'
      }
    },
    chloroplast: {
      hasExtra: true,
      color: 0x22c55e,
      steps: {
        ms: [
          '1/3: Klorofil dalam kloroplas menyerap tenaga cahaya matahari (kawasan grana/tilakoid).',
          '2/3: Air (H₂O) dan karbon dioksida (CO₂) digunakan dalam proses fotosintesis.',
          '3/3: Glukosa (makanan) dan gas oksigen (O₂) dihasilkan.'
        ],
        en: [
          '1/3: Chlorophyll inside the chloroplast absorbs light energy (grana & thylakoids).',
          '2/3: Water (H₂O) and carbon dioxide (CO₂) are used for photosynthesis.',
          '3/3: Glucose (food) and oxygen gas (O₂) are produced.'
        ]
      },
      extraNote: {
        ms: 'Pengetahuan Tambahan: Grana dan tilakoid ialah struktur cakera tempat penyerapan cahaya.',
        en: 'Additional Knowledge: Grana and thylakoids are disc structures where light is absorbed.'
      }
    },
    membrane: {
      hasExtra: false,
      color: 0x06b6d4,
      steps: {
        ms: [
          '1/3: Membran sel mengawal pergerakan bahan masuk dan keluar dari sel.',
          '2/3: Bahan kecil/terpilih (hijau/biru) dibenarkan merentas membran sel.',
          '3/3: Bahan besar/tidak diperlukan (merah) disekat — inilah kebolehtelapan terpilih.'
        ],
        en: [
          '1/3: The cell membrane controls the movement of substances in and out of the cell.',
          '2/3: Selected small substances (cyan/green) pass smoothly across the membrane.',
          '3/3: Larger/unwanted particles (red) are blocked — selective permeability.'
        ]
      },
      extraNote: null
    },
    vacuole: {
      hasExtra: false,
      color: 0x38bdf8,
      steps: {
        ms: [
          '1/3: Vakuol menyimpan sap sel yang mengandungi air, garam mineral dan bahan terlarut.',
          '2/3: Kemasukan air meningkatkan isi padu sap sel secara konseptual.',
          '3/3: Tekanan turgor membantu mengekalkan kesegahan dan bentuk sel tumbuhan.'
        ],
        en: [
          '1/3: The vacuole stores cell sap containing water, mineral salts and dissolved substances.',
          '2/3: Water entering conceptually increases internal sap volume.',
          '3/3: Turgor pressure helps keep the plant cell firm and supported.'
        ]
      },
      extraNote: null
    },
    cytoplasm: {
      hasExtra: false,
      color: 0xe879f9,
      steps: {
        ms: [
          '1/3: Sitoplasma ialah medium jeli yang mengisi ruang di dalam sel.',
          '2/3: Molekul bergerak dan bertembung secara terkawal di dalam sitoplasma.',
          '3/3: Sitoplasma bertindak sebagai tapak tindak balas kimia penting bagi hidupan sel.'
        ],
        en: [
          '1/3: Cytoplasm is the jelly-like medium filling the inside of the cell.',
          '2/3: Molecules drift and interact inside the cytoplasm.',
          '3/3: Cytoplasm serves as the site for essential cellular chemical reactions.'
        ]
      },
      extraNote: null
    },
    wall: {
      hasExtra: false,
      color: 0x10b981,
      steps: {
        ms: [
          '1/3: Dinding sel mengelilingi membran sel tumbuhan dengan lapisan selulosa tegar.',
          '2/3: Anak panah sokongan menunjukkan rintangan terhadap tekanan dari dalam dan luar.',
          '3/3: Dinding sel memberi sokongan, perlindungan dan mengekalkan bentuk tetap sel tumbuhan.'
        ],
        en: [
          '1/3: The cell wall surrounds the plant cell membrane with a rigid cellulose layer.',
          '2/3: Support arrows conceptually show resistance against inward and outward forces.',
          '3/3: The cell wall provides mechanical support, protection and a fixed shape.'
        ]
      },
      extraNote: null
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

  function prefersReducedMotion() {
    try {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  class ArLivingCellAnimator {
    constructor(options) {
      this.context = (options && options.context) || 'cellquest';
      this.onStepChange = (options && typeof options.onStepChange === 'function') ? options.onStepChange : null;
      this.onStateChange = (options && typeof options.onStateChange === 'function') ? options.onStateChange : null;
      this.active = false;
      this.paused = false;
      this.organelleId = null;
      this.elapsed = 0;
      this.currentStepIdx = 0;
      this.fxGroup = null;
      this.mountParent = null;
      this.ownedGeometries = [];
      this.ownedMaterials = [];
      this.particleData = null; // { positions, colors, seeds, count, geom }
      this.pulseMesh = null;
      this.ringMeshes = [];
      this.arrowHelpers = [];
      this.radius = 0.5;
      this._visHandler = null;
      this._bindVisibility();
    }

    static isSupported(organelleId) {
      return SUPPORTED_ORGANELLES.has(organelleId);
    }

    static getMeta(organelleId) {
      return LIVING_CELL_SCRIPTS[organelleId] || null;
    }

    _bindVisibility() {
      this._visHandler = () => {
        if (document.hidden && this.active && !this.paused) {
          this._autoPausedByVisibility = true;
          this.paused = true;
        } else if (!document.hidden && this.active && this._autoPausedByVisibility) {
          this._autoPausedByVisibility = false;
          this.paused = false;
        }
      };
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', this._visHandler);
      }
    }

    _trackGeo(g) { this.ownedGeometries.push(g); return g; }
    _trackMat(m) { this.ownedMaterials.push(m); return m; }

    /**
     * Starts a procedural animation attached directly to `mountParent` at `centerLocal` with scale `radius`.
     * NEVER modifies or disposes shared GLB meshes!
     */
    start(opts) {
      this.stop();
      const THREE = global.THREE;
      if (!THREE || !opts || !SUPPORTED_ORGANELLES.has(opts.organelleId) || !opts.mountParent) return false;

      this.organelleId = opts.organelleId;
      this.mountParent = opts.mountParent;
      this.radius = Math.max(0.18, Math.min(2.2, Number(opts.radius) || 0.55));
      this.elapsed = 0;
      this.currentStepIdx = 0;
      this.active = true;
      this.paused = false;

      const group = new THREE.Group();
      group.name = `ARSelNel_LivingCellFX_${this.organelleId}`;
      if (opts.centerLocal) {
        group.position.copy(opts.centerLocal);
      }
      this.fxGroup = group;

      this._buildOrganelleFX(THREE, this.organelleId, this.radius);
      this.mountParent.add(group);

      this._emitStep(0);
      this._emitState();
      return true;
    }

    _buildOrganelleFX(THREE, id, R) {
      const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
      const pCount = isMobile ? 28 : 42;
      const positions = new Float32Array(pCount * 3);
      const colors = new Float32Array(pCount * 3);
      const seeds = [];

      for (let i = 0; i < pCount; i++) {
        seeds.push({
          phase: (i / pCount) * Math.PI * 2,
          angle: (i * 2.39996) % (Math.PI * 2), // golden angle distribution
          elev: ((i % 7) - 3) * 0.28,
          kind: i % 3 // 0, 1, 2 for multi-species (e.g., passing vs blocked, H2O vs O2)
        });
      }

      const pGeo = this._trackGeo(new THREE.BufferGeometry());
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const pMat = this._trackMat(new THREE.PointsMaterial({
        size: Math.max(0.055, R * 0.14),
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      }));
      const points = new THREE.Points(pGeo, pMat);
      points.frustumCulled = false;
      this.fxGroup.add(points);
      this.particleData = { positions, colors, seeds, count: pCount, geom: pGeo };

      // Soft conceptual aura / structural ring tailored to each organelle
      const meta = LIVING_CELL_SCRIPTS[id];
      const auraGeo = this._trackGeo(new THREE.SphereGeometry(R * 0.52, 20, 14));
      const auraMat = this._trackMat(new THREE.MeshBasicMaterial({
        color: meta.color,
        transparent: true,
        opacity: id === 'wall' ? 0.14 : 0.22,
        wireframe: id === 'wall',
        depthWrite: false
      }));
      this.pulseMesh = new THREE.Mesh(auraGeo, auraMat);
      this.pulseMesh.frustumCulled = false;
      this.fxGroup.add(this.pulseMesh);

      // Conceptual directional arrows for Wall (support), Vacuole (turgor), Chloroplast (light), Membrane (transport)
      if (id === 'wall' || id === 'vacuole' || id === 'chloroplast' || id === 'membrane') {
        const dirs = id === 'chloroplast'
          ? [new THREE.Vector3(-0.6, -1, 0).normalize(), new THREE.Vector3(0.6, -1, 0).normalize()]
          : id === 'membrane'
            ? [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0)]
            : [
                new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0),
                new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0)
              ];
        const arrowColor = id === 'chloroplast' ? 0xfacc15 : meta.color;
        dirs.forEach((d) => {
          const origin = id === 'chloroplast'
            ? d.clone().multiplyScalar(-R * 1.45)
            : d.clone().multiplyScalar(R * 0.45);
          const arrow = new THREE.ArrowHelper(d, origin, R * 0.58, arrowColor, R * 0.18, R * 0.12);
          arrow.traverse((child) => {
            if (child.geometry) this._trackGeo(child.geometry);
            if (child.material) this._trackMat(child.material);
          });
          this.fxGroup.add(arrow);
          this.arrowHelpers.push(arrow);
        });
      }

      // Initialize frame 0 immediately so even paused/reduced-motion looks clean
      this._updateProceduralFrame(0);
    }

    tick(dtSeconds) {
      if (!this.active || this.paused || !this.fxGroup) return false;
      const speed = prefersReducedMotion() ? 0.35 : 1.0;
      const dt = Math.min(0.05, Math.max(0.004, Number(dtSeconds) || 0.016)) * speed;
      this.elapsed += dt;

      // Cycle through 3 educational steps (3.2 seconds per step = 9.6s full loop)
      const stepIdx = Math.floor((this.elapsed % 9.6) / 3.2);
      if (stepIdx !== this.currentStepIdx) {
        this.currentStepIdx = stepIdx;
        this._emitStep(stepIdx);
      }

      this._updateProceduralFrame(this.elapsed);
      return true;
    }

    _updateProceduralFrame(t) {
      if (!this.particleData) return;
      const { positions, colors, seeds, count, geom } = this.particleData;
      const R = this.radius;
      const id = this.organelleId;

      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        const u = ((t * 0.38 + s.phase / (Math.PI * 2)) % 1 + 1) % 1; // 0..1 cycle
        let x = 0, y = 0, z = 0;
        let r = 0.4, g = 0.85, b = 1.0;

        if (id === 'nucleus') {
          // Conceptual genetic instruction packets moving gently outward from nucleus (purple/violet -> cyan)
          const dist = R * (0.25 + u * 1.15);
          x = Math.cos(s.angle) * dist;
          y = Math.sin(s.elev + u * 1.2) * dist * 0.55;
          z = Math.sin(s.angle) * dist;
          r = 0.72; g = 0.45 + 0.4 * u; b = 0.98;
        } else if (id === 'mitochondria') {
          // Glucose/O2 entering (blue/green, kind 0) -> ATP energy released outward (warm gold/orange, kind 1/2)
          if (s.kind === 0) {
            const dist = R * (1.35 - u * 1.05);
            x = Math.cos(s.angle) * dist;
            y = s.elev * R * 0.6;
            z = Math.sin(s.angle) * dist;
            r = 0.25; g = 0.85; b = 0.95;
          } else {
            const dist = R * (0.2 + u * 1.15);
            x = Math.cos(s.angle + t * 0.4) * dist;
            y = Math.sin(s.phase + t) * R * 0.45;
            z = Math.sin(s.angle + t * 0.4) * dist;
            r = 1.0; g = 0.62; b = 0.14;
          }
        } else if (id === 'chloroplast') {
          // Light (gold, top->in), H2O/CO2 (blue, side->in), Glucose/O2 (bright green/cyan, out)
          if (s.kind === 0) {
            x = Math.cos(s.angle) * R * 0.65 * (1 - u * 0.6);
            y = R * (1.35 - u * 1.25);
            z = Math.sin(s.angle) * R * 0.65 * (1 - u * 0.6);
            r = 1.0; g = 0.86; b = 0.18;
          } else if (s.kind === 1) {
            const dist = R * (1.3 - u * 0.95);
            x = Math.cos(s.angle) * dist;
            y = s.elev * R * 0.4;
            z = Math.sin(s.angle) * dist;
            r = 0.22; g = 0.68; b = 1.0;
          } else {
            const dist = R * (0.25 + u * 1.15);
            x = Math.cos(s.angle) * dist;
            y = u * R * 0.65;
            z = Math.sin(s.angle) * dist;
            r = 0.22; g = 0.95; b = 0.48;
          }
        } else if (id === 'membrane') {
          // Selective permeability: kind 0/1 pass cleanly across x = 0; kind 2 (red) approaches & bounces back!
          if (s.kind === 2) {
            const bounce = Math.abs(Math.sin(u * Math.PI));
            x = -R * (0.35 + bounce * 0.95);
            y = Math.sin(s.angle) * R * 0.7;
            z = Math.cos(s.angle) * R * 0.7;
            r = 0.98; g = 0.28; b = 0.32;
          } else {
            x = R * (-1.25 + u * 2.5);
            y = Math.sin(s.angle) * R * 0.65;
            z = Math.cos(s.angle) * R * 0.65;
            r = 0.18; g = 0.92; b = 0.78;
          }
        } else if (id === 'vacuole') {
          // Blue water droplets entering & swirling softly inside vacuole
          const dist = R * (1.25 - u * 0.95);
          x = Math.cos(s.angle + t * 0.35) * dist;
          y = Math.sin(s.elev + t * 0.4) * dist * 0.7;
          z = Math.sin(s.angle + t * 0.35) * dist;
          r = 0.22; g = 0.78; b = 1.0;
        } else if (id === 'cytoplasm') {
          // Gentle molecular drift & reaction sparkles inside cytoplasm medium
          const orbit = R * (0.35 + 0.55 * Math.abs(Math.sin(s.phase)));
          x = Math.cos(s.angle + t * 0.65) * orbit;
          y = Math.sin(s.phase + t * 0.8) * R * 0.55;
          z = Math.sin(s.angle + t * 0.55) * orbit;
          const spark = 0.5 + 0.5 * Math.sin(t * 4 + s.phase);
          r = 0.85 + 0.15 * spark; g = 0.42 + 0.5 * spark; b = 0.96;
        } else if (id === 'wall') {
          // Structural perimeter highlight particles reinforcing rigid boundary
          const perim = R * 1.05;
          x = Math.cos(s.angle + t * 0.25) * perim;
          y = Math.sin(s.elev) * perim * 0.65;
          z = Math.sin(s.angle + t * 0.25) * perim;
          r = 0.16; g = 0.88; b = 0.52;
        }

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      }

      geom.attributes.position.needsUpdate = true;
      geom.attributes.color.needsUpdate = true;

      if (this.pulseMesh) {
        const pulse = 1.0 + (id === 'vacuole' ? 0.11 : 0.06) * Math.sin(t * 2.6);
        this.pulseMesh.scale.setScalar(pulse);
      }
    }

    pause() {
      if (!this.active) return;
      this.paused = true;
      this._autoPausedByVisibility = false;
      this._emitState();
    }

    resume() {
      if (!this.active) return;
      this.paused = false;
      this._autoPausedByVisibility = false;
      this._emitState();
    }

    replay() {
      if (!this.active) return;
      this.elapsed = 0;
      this.currentStepIdx = 0;
      this.paused = false;
      this._updateProceduralFrame(0);
      this._emitStep(0);
      this._emitState();
    }

    stop() {
      if (this.fxGroup && this.fxGroup.parent) {
        this.fxGroup.parent.remove(this.fxGroup);
      }
      // Strictly dispose ONLY animation-owned geometries & materials (NEVER shared GLB assets!)
      for (let i = 0; i < this.ownedGeometries.length; i++) {
        try { this.ownedGeometries[i].dispose(); } catch (_) {}
      }
      for (let i = 0; i < this.ownedMaterials.length; i++) {
        try { this.ownedMaterials[i].dispose(); } catch (_) {}
      }
      this.ownedGeometries = [];
      this.ownedMaterials = [];
      this.arrowHelpers = [];
      this.ringMeshes = [];
      this.particleData = null;
      this.pulseMesh = null;
      this.fxGroup = null;
      this.mountParent = null;
      const wasActive = this.active;
      this.active = false;
      this.paused = false;
      this.organelleId = null;
      if (wasActive) this._emitState();
    }

    getCurrentStepInfo() {
      const meta = LIVING_CELL_SCRIPTS[this.organelleId];
      if (!meta) return null;
      const lang = getLang();
      const steps = meta.steps[lang] || meta.steps.ms;
      return {
        organelleId: this.organelleId,
        stepIndex: this.currentStepIdx,
        stepText: steps[this.currentStepIdx] || steps[0],
        conceptualLabel: lang === 'en' ? 'Conceptual Visualisation' : 'Visualisasi Konseptual',
        extraText: meta.extraNote ? (meta.extraNote[lang] || meta.extraNote.ms) : null
      };
    }

    getState() {
      return {
        active: this.active,
        paused: this.paused,
        organelleId: this.organelleId,
        stepIndex: this.currentStepIdx,
        ownedGeometriesCount: this.ownedGeometries.length,
        ownedMaterialsCount: this.ownedMaterials.length
      };
    }

    _emitStep(idx) {
      if (this.onStepChange) {
        try { this.onStepChange(this.getCurrentStepInfo()); } catch (_) {}
      }
    }

    _emitState() {
      if (this.onStateChange) {
        try { this.onStateChange(this.getState()); } catch (_) {}
      }
    }

    dispose() {
      this.stop();
      if (this._visHandler && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', this._visHandler);
      }
    }
  }

  global.ArLivingCellAnimator = ArLivingCellAnimator;
})(typeof window !== 'undefined' ? window : globalThis);
