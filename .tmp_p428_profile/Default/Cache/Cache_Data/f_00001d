/**
 * ARSelNel Phase 4.2.1 — Living Cell Guided Scientific Animation & Visual Storytelling Engine
 *
 * Strictly gated by Feature Flag `livingCell` (default OFF — opt-in via ?ff_living=1).
 *
 * Key Upgrades (Phase 4.2.1):
 *   - Replaces abstract unlabeled particles with STEP-DRIVEN 3D LABELED SUBSTANCE SPRITES
 *     (high-contrast CanvasTexture pills readable on both bright 3D and dark AR camera backgrounds)
 *     + meaningful directional arrows + structural highlights.
 *   - Guided Mode is DEFAULT (student advances step-by-step via Prev / Next); Auto Play mode
 *     is optional (5.5–6.5s per step calibrated to reading length).
 *   - Answers all 5 pedagogical questions for each of the 7 Form 1 organelles:
 *       1. Function  2. Substances involved  3. Active process  4. Products  5. Importance to cell
 *   - Scientifically audited:
 *       * Nucleus: DNA -> mRNA conceptual molecular messenger (NO electricity!)
 *       * Mitochondrion: Aerobic respiration & ATP (notes glycolysis occurs in cytoplasm — does NOT
 *         claim whole glucose molecule literally enters mitochondrion!)
 *       * Chloroplast: 5-step photosynthesis + Grana/Thylakoid/Stroma + Word Equation
 *       * Cell Membrane: Selective permeability with O2 diffusion + Conceptual Transport Protein
 *         inset diagram (NEVER claims size alone determines permeability!)
 *       * Vacuole: Cell sap -> Water entry -> Turgor pressure + Turgid vs Flaccid conceptual inset
 *       * Cytoplasm: Meaningful conceptual chemical reaction (Reactant A + B -> Product C)
 *       * Cell Wall: Outer cellulose layer vs membrane + internal pressure counter-force support
 *   - Optional non-autoplay Web Speech API narration (ms-MY / en-GB), auto-stops on step/exit.
 *   - Strict disposal of ALL animation-owned CanvasTextures, SpriteMaterials, and BufferGeometries
 *     (ZERO GPU texture/geometry leaks; NEVER disposes shared GLB meshes!).
 */
(function (global) {
  'use strict';

  const SUPPORTED_ORGANELLES = new Set([
    'nucleus', 'mitochondria', 'chloroplast', 'membrane', 'vacuole', 'cytoplasm', 'wall',
    'golgi', 'er', 'lysosome', 'centrioles'
  ]);

  const STORYBOARDS = {
    nucleus: {
      processName: { ms: 'Kawalan Aktiviti Sel', en: 'Control of Cell Activities' },
      color: 0xa855f7,
      steps: [
        {
          id: 'nuc_1',
          durationSec: 5.5,
          title: { ms: 'Maklumat Genetik (DNA)', en: 'Genetic Information (DNA)' },
          core: {
            ms: 'Nukleus menyimpan DNA yang mengandungi maklumat genetik untuk mengawal semua aktiviti sel.',
            en: 'The nucleus stores DNA containing genetic information that controls all cell activities.'
          },
          extra: {
            ms: 'DNA berada di dalam nukleus dan tidak keluar ke sitoplasma secara langsung.',
            en: 'DNA remains inside the nucleus and does not leave into the cytoplasm directly.'
          },
          scene: {
            highlight: { color: 0xa855f7, opacity: 0.24 },
            labels: [{ text: 'DNA', bg: '#7c3aed', pos: [0, 0.15, 0], role: 'static' }],
            movers: [],
            arrows: []
          }
        },
        {
          id: 'nuc_2',
          durationSec: 6.0,
          title: { ms: 'Penyampaian Maklumat', en: 'Copying Genetic Instructions' },
          core: {
            ms: 'Arahan daripada DNA disalin kepada molekul utusan (mRNA) secara konseptual di dalam nukleus.',
            en: 'Instructions from DNA are conceptually copied into messenger molecules (mRNA) inside the nucleus.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Proses penyalinan maklumat DNA kepada mRNA membantu sel membina protein yang betul.',
            en: 'Additional Knowledge: Copying DNA instructions into mRNA helps the cell build the right proteins.'
          },
          scene: {
            highlight: { color: 0x8b5cf6, opacity: 0.26 },
            labels: [{ text: 'DNA', bg: '#7c3aed', pos: [-0.25, 0.12, 0], role: 'static' }],
            movers: [
              { text: 'mRNA', bg: '#0891b2', from: [-0.15, 0.1, 0], to: [0.35, 0.22, 0.1] },
              { text: 'mRNA', bg: '#0891b2', from: [-0.15, 0.05, 0], to: [0.3, -0.1, 0.25] }
            ],
            arrows: [{ from: [-0.12, 0.12, 0], to: [0.35, 0.22, 0.1], color: 0x22d3ee }]
          }
        },
        {
          id: 'nuc_3',
          durationSec: 6.0,
          title: { ms: 'Kawalan Aktiviti Sel', en: 'Coordinating Cell Activities' },
          core: {
            ms: 'Molekul mRNA bergerak keluar melalui liang membran nukleus ke sitoplasma untuk menyelaras kerja sel.',
            en: 'mRNA molecules move out through nuclear pores into the cytoplasm to coordinate cell work.'
          },
          extra: {
            ms: 'Nukleus mengawal sel melalui isyarat molekul biokimia — BUKAN melalui denyutan elektrik.',
            en: 'The nucleus controls the cell via biochemical molecular messengers — NOT electrical pulses.'
          },
          scene: {
            highlight: { color: 0x06b6d4, opacity: 0.18 },
            labels: [{ text: 'Liang Nukleus', enText: 'Nuclear Pore', bg: '#6d28d9', pos: [0.42, 0.28, 0], role: 'static' }],
            movers: [
              { text: 'mRNA', bg: '#0891b2', from: [0, 0.05, 0], to: [1.15, 0.38, 0.2] },
              { text: 'mRNA', bg: '#0891b2', from: [0, 0.0, 0], to: [-1.05, 0.35, 0.35] },
              { text: 'mRNA', bg: '#0891b2', from: [0, -0.05, 0], to: [0.85, -0.3, 0.6] }
            ],
            arrows: [
              { from: [0.2, 0.1, 0], to: [1.05, 0.35, 0.15], color: 0x22d3ee },
              { from: [-0.2, 0.1, 0], to: [-0.95, 0.32, 0.3], color: 0x22d3ee }
            ]
          }
        },
        {
          id: 'nuc_4',
          durationSec: 5.5,
          title: { ms: 'Kesimpulan Fungsi Nukleus', en: 'Summary: Role of the Nucleus' },
          core: {
            ms: 'Kesimpulan: Nukleus ialah pusat kawalan sel yang menyimpan maklumat genetik dan mengawal aktiviti sel.',
            en: 'Conclusion: The nucleus is the control centre that stores genetic information and regulates cell activities.'
          },
          extra: {
            ms: 'Tanpa nukleus, sel tidak dapat menyelaras pertumbuhan, pembaikan atau pembahagian sel dengan teratur.',
            en: 'Without the nucleus, the cell cannot coordinate growth, repair or cell division properly.'
          },
          equation: { ms: 'DNA (Nukleus) → mRNA (Utusan) → Kawalan Aktiviti Sel', en: 'DNA (Nucleus) → mRNA (Messenger) → Controls Cell Activities' },
          scene: {
            highlight: { color: 0xa855f7, opacity: 0.22 },
            labels: [
              { text: 'DNA', bg: '#7c3aed', pos: [0, 0.22, 0], role: 'static' },
              { text: 'Pusat Kawalan', enText: 'Control Centre', bg: '#059669', pos: [0, -0.45, 0.2], role: 'static' }
            ],
            movers: [{ text: 'mRNA', bg: '#0891b2', from: [0.1, 0.1, 0], to: [0.95, 0.35, 0.2] }],
            arrows: [{ from: [0.2, 0.1, 0], to: [0.9, 0.32, 0.18], color: 0x34d399 }]
          }
        }
      ]
    },

    mitochondria: {
      processName: { ms: 'Respirasi Sel (Penghasilan Tenaga)', en: 'Cellular Respiration (Energy Release)' },
      color: 0xf97316,
      steps: [
        {
          id: 'mito_1',
          durationSec: 6.0,
          title: { ms: 'Sumber Tenaga & Oksigen', en: 'Energy Source & Oxygen' },
          core: {
            ms: 'Respirasi aerob memerlukan glukosa sebagai sumber tenaga dan oksigen (O₂).',
            en: 'Aerobic respiration requires glucose as an energy source and oxygen (O₂).'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Glukosa dipecahkan dahulu di sitoplasma (glikolisis) sebelum bahan perantaraannya memasuki mitokondrion bersama O₂.',
            en: 'Additional Knowledge: Glucose is first broken down in the cytoplasm (glycolysis) before its intermediate products enter the mitochondrion with O₂.'
          },
          scene: {
            highlight: { color: 0x06b6d4, opacity: 0.16 },
            labels: [],
            movers: [
              { text: 'O₂', bg: '#0284c7', from: [-1.2, 0.35, 0.2], to: [-0.25, 0.08, 0] },
              { text: 'Bahan Glukosa', enText: 'Glucose Fuel', bg: '#059669', from: [-1.15, -0.25, 0.25], to: [-0.25, -0.05, 0] }
            ],
            arrows: [
              { from: [-1.1, 0.32, 0.18], to: [-0.35, 0.1, 0], color: 0x38bdf8 },
              { from: [-1.05, -0.22, 0.22], to: [-0.35, -0.04, 0], color: 0x34d399 }
            ]
          }
        },
        {
          id: 'mito_2',
          durationSec: 6.0,
          title: { ms: 'Proses Respirasi Sel', en: 'Cellular Respiration Process' },
          core: {
            ms: 'Di dalam mitokondrion, tindak balas respirasi membebaskan tenaga kimia daripada makanan.',
            en: 'Inside the mitochondrion, respiration reactions release chemical energy from food.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Lipatan membran dalam (krista) menyediakan luas permukaan besar untuk penghasilan tenaga.',
            en: 'Additional Knowledge: Inner membrane folds (cristae) provide a large surface area for energy release.'
          },
          scene: {
            highlight: { color: 0xf97316, opacity: 0.30 },
            labels: [{ text: 'Krista (Tindak Balas)', enText: 'Cristae (Reaction)', bg: '#ea580c', pos: [0, 0.35, 0.1], role: 'static' }],
            movers: [{ text: 'Tenaga', enText: 'Energy', bg: '#f59e0b', from: [-0.2, 0, 0], to: [0.35, 0.18, 0.1] }],
            arrows: []
          }
        },
        {
          id: 'mito_3',
          durationSec: 6.0,
          title: { ms: 'Hasil Respirasi Sel', en: 'Products of Cellular Respiration' },
          core: {
            ms: 'Proses ini menghasilkan tenaga (ATP), karbon dioksida (CO₂) dan air (H₂O).',
            en: 'This process produces energy (ATP), carbon dioxide (CO₂) and water (H₂O).'
          },
          extra: {
            ms: 'Tenaga kimia tidak dicipta daripada tiada — ia dibebaskan daripada ikatan kimia makanan.',
            en: 'Chemical energy is not created from nothing — it is released from chemical bonds in food.'
          },
          scene: {
            highlight: { color: 0xf59e0b, opacity: 0.22 },
            labels: [],
            movers: [
              { text: 'ATP (Tenaga)', enText: 'ATP (Energy)', bg: '#d97706', from: [0.15, 0.1, 0], to: [1.15, 0.45, 0.15] },
              { text: 'CO₂', bg: '#475569', from: [0.15, 0, 0], to: [1.1, 0.0, 0.2] },
              { text: 'H₂O', bg: '#0284c7', from: [0.15, -0.1, 0], to: [1.05, -0.4, 0.15] }
            ],
            arrows: [
              { from: [0.25, 0.12, 0], to: [1.0, 0.4, 0.12], color: 0xfbbf24 },
              { from: [0.25, -0.05, 0], to: [0.95, -0.32, 0.12], color: 0x38bdf8 }
            ]
          }
        },
        {
          id: 'mito_4',
          durationSec: 5.5,
          title: { ms: 'Kesimpulan Fungsi Mitokondrion', en: 'Summary: Role of Mitochondrion' },
          core: {
            ms: 'Kesimpulan: Tenaga daripada respirasi sel digunakan untuk menjalankan semua aktiviti hidup sel.',
            en: 'Conclusion: Energy released by cellular respiration powers all life processes of the cell.'
          },
          extra: null,
          equation: { ms: 'Glukosa + Oksigen → Karbon dioksida + Air + Tenaga (ATP)', en: 'Glucose + Oxygen → Carbon dioxide + Water + Energy (ATP)' },
          scene: {
            highlight: { color: 0xf97316, opacity: 0.24 },
            labels: [{ text: 'Tapak Respirasi Sel', enText: 'Site of Respiration', bg: '#ea580c', pos: [0, 0.45, 0], role: 'static' }],
            movers: [{ text: 'ATP', bg: '#d97706', from: [0.15, 0.05, 0], to: [1.0, 0.3, 0.15] }],
            arrows: [{ from: [0.2, 0.05, 0], to: [0.95, 0.28, 0.15], color: 0xfbbf24 }]
          }
        }
      ]
    },

    chloroplast: {
      processName: { ms: 'Fotosintesis', en: 'Photosynthesis' },
      color: 0x22c55e,
      steps: [
        {
          id: 'chl_1',
          durationSec: 5.5,
          title: { ms: 'Penyerapan Cahaya Matahari', en: 'Absorption of Light Energy' },
          core: {
            ms: 'Pigmen hijau klorofil dalam kloroplas menyerap tenaga cahaya matahari.',
            en: 'Green chlorophyll pigment inside the chloroplast absorbs sunlight energy.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Penyerapan cahaya berlaku pada membran tilakoid yang tersusun membentuk grana.',
            en: 'Additional Knowledge: Light absorption occurs on thylakoid membranes stacked into grana.'
          },
          scene: {
            highlight: { color: 0xfacc15, opacity: 0.22 },
            labels: [{ text: '☀ Cahaya', enText: '☀ Light', bg: '#ca8a04', pos: [0, 1.15, 0], role: 'static' }],
            movers: [
              { text: 'Tenaga Cahaya', enText: 'Light Energy', bg: '#eab308', from: [-0.35, 1.15, 0.1], to: [-0.1, 0.15, 0] },
              { text: '☀', bg: '#eab308', from: [0.35, 1.15, 0.1], to: [0.1, 0.15, 0] }
            ],
            arrows: [
              { from: [-0.3, 1.05, 0.05], to: [-0.1, 0.22, 0], color: 0xfacc15 },
              { from: [0.3, 1.05, 0.05], to: [0.1, 0.22, 0], color: 0xfacc15 }
            ]
          }
        },
        {
          id: 'chl_2',
          durationSec: 5.5,
          title: { ms: 'Bahan Tindak Balas (H₂O & CO₂)', en: 'Raw Materials (H₂O & CO₂)' },
          core: {
            ms: 'Air (H₂O) daripada akar dan karbon dioksida (CO₂) daripada udara memasuki kloroplas.',
            en: 'Water (H₂O) from roots and carbon dioxide (CO₂) from air enter the chloroplast.'
          },
          extra: null,
          scene: {
            highlight: { color: 0x0ea5e9, opacity: 0.16 },
            labels: [],
            movers: [
              { text: 'H₂O (Air)', enText: 'H₂O (Water)', bg: '#0284c7', from: [-1.2, 0.25, 0.15], to: [-0.22, 0.06, 0] },
              { text: 'CO₂', bg: '#475569', from: [-1.15, -0.25, 0.15], to: [-0.22, -0.06, 0] }
            ],
            arrows: [
              { from: [-1.1, 0.22, 0.12], to: [-0.32, 0.06, 0], color: 0x38bdf8 },
              { from: [-1.05, -0.22, 0.12], to: [-0.32, -0.06, 0], color: 0x94a3b8 }
            ]
          }
        },
        {
          id: 'chl_3',
          durationSec: 6.5,
          title: { ms: 'Proses Fotosintesis', en: 'Photosynthesis Process' },
          core: {
            ms: 'Tenaga cahaya menukarkan air dan karbon dioksida kepada makanan (glukosa) di dalam kloroplas.',
            en: 'Light energy converts water and carbon dioxide into food (glucose) inside the chloroplast.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Tindak balas bersandar cahaya berlaku di grana/tilakoid, manakala pembentukan glukosa berlaku di stroma.',
            en: 'Additional Knowledge: Light-dependent reactions occur in grana/thylakoids, while glucose formation occurs in the stroma.'
          },
          scene: {
            highlight: { color: 0x22c55e, opacity: 0.28 },
            labels: [
              { text: 'Grana / Tilakoid', enText: 'Grana / Thylakoid', bg: '#15803d', pos: [-0.35, 0.42, 0.15], role: 'static' },
              { text: 'Stroma', bg: '#0d9488', pos: [0.42, -0.32, 0.15], role: 'static' }
            ],
            movers: [],
            arrows: [{ from: [-0.25, 0.25, 0.1], to: [0.3, -0.2, 0.1], color: 0x4ade80 }]
          }
        },
        {
          id: 'chl_4',
          durationSec: 6.0,
          title: { ms: 'Hasil Fotosintesis', en: 'Products of Photosynthesis' },
          core: {
            ms: 'Fotosintesis menghasilkan glukosa sebagai makanan tumbuhan dan membebaskan gas oksigen (O₂).',
            en: 'Photosynthesis produces glucose as plant food and releases oxygen gas (O₂).'
          },
          extra: null,
          scene: {
            highlight: { color: 0x10b981, opacity: 0.22 },
            labels: [],
            movers: [
              { text: 'Glukosa', enText: 'Glucose', bg: '#16a34a', from: [0.15, 0.12, 0], to: [1.15, 0.4, 0.15] },
              { text: 'O₂ (Oksigen)', enText: 'O₂ (Oxygen)', bg: '#0891b2', from: [0.15, -0.1, 0], to: [1.15, -0.35, 0.15] }
            ],
            arrows: [
              { from: [0.25, 0.12, 0], to: [1.0, 0.35, 0.12], color: 0x4ade80 },
              { from: [0.25, -0.1, 0], to: [1.0, -0.3, 0.12], color: 0x22d3ee }
            ]
          }
        },
        {
          id: 'chl_5',
          durationSec: 6.0,
          title: { ms: 'Rumusan Fotosintesis', en: 'Summary: Photosynthesis' },
          core: {
            ms: 'Kesimpulan: Kloroplas ialah tempat fotosintesis yang membekalkan makanan dan oksigen kepada hidupan.',
            en: 'Conclusion: Chloroplasts carry out photosynthesis, supplying food and oxygen for living things.'
          },
          extra: null,
          equation: {
            ms: 'Karbon dioksida + Air —(Cahaya + Klorofil)→ Glukosa + Oksigen',
            en: 'Carbon dioxide + Water —(Light + Chlorophyll)→ Glucose + Oxygen'
          },
          scene: {
            highlight: { color: 0x22c55e, opacity: 0.22 },
            labels: [{ text: 'Tapak Fotosintesis', enText: 'Site of Photosynthesis', bg: '#15803d', pos: [0, 0.45, 0], role: 'static' }],
            movers: [{ text: 'Glukosa + O₂', enText: 'Glucose + O₂', bg: '#16a34a', from: [0.15, 0, 0], to: [1.05, 0.25, 0.15] }],
            arrows: [{ from: [0.2, 0, 0], to: [0.95, 0.22, 0.12], color: 0x4ade80 }]
          }
        }
      ]
    },

    membrane: {
      processName: { ms: 'Kebolehtelapan Terpilih', en: 'Selective Permeability' },
      color: 0x06b6d4,
      steps: [
        {
          id: 'mem_1',
          durationSec: 5.5,
          title: { ms: 'Bahan di Luar Sel', en: 'Substances Outside the Cell' },
          core: {
            ms: 'Pelbagai bahan seperti oksigen (O₂), glukosa dan molekul besar berada di sekeliling membran sel.',
            en: 'Various substances such as oxygen (O₂), glucose and larger molecules surround the cell membrane.'
          },
          extra: null,
          scene: {
            highlight: { color: 0x06b6d4, opacity: 0.20 },
            labels: [
              { text: 'O₂', bg: '#0284c7', pos: [-0.95, 0.35, 0.2], role: 'static' },
              { text: 'Glukosa', enText: 'Glucose', bg: '#16a34a', pos: [-0.95, 0, 0.2], role: 'static' },
              { text: 'Molekul Besar', enText: 'Large Molecule', bg: '#dc2626', pos: [-0.95, -0.35, 0.2], role: 'static' }
            ],
            movers: [],
            arrows: []
          }
        },
        {
          id: 'mem_2',
          durationSec: 5.5,
          title: { ms: 'Resapan Merentas Membran', en: 'Diffusion Across the Membrane' },
          core: {
            ms: 'Molekul kecil tak berkutub seperti oksigen (O₂) dapat merentasi membran sel secara resapan.',
            en: 'Small non-polar molecules like oxygen (O₂) cross the cell membrane directly by diffusion.'
          },
          extra: null,
          scene: {
            highlight: { color: 0x0ea5e9, opacity: 0.18 },
            labels: [{ text: 'Membran Sel', enText: 'Cell Membrane', bg: '#0891b2', pos: [0, 0.55, 0], role: 'static' }],
            movers: [
              { text: 'O₂ (Resapan)', enText: 'O₂ (Diffusion)', bg: '#0284c7', from: [-1.1, 0.2, 0.1], to: [1.1, 0.2, 0.1] }
            ],
            arrows: [{ from: [-0.95, 0.2, 0.1], to: [0.95, 0.2, 0.1], color: 0x38bdf8 }]
          }
        },
        {
          id: 'mem_3',
          durationSec: 6.5,
          title: { ms: 'Laluan Khusus & Kawalan Terpilih', en: 'Transport Pathways & Selective Control' },
          core: {
            ms: 'Bahan tertentu seperti glukosa memerlukan laluan protein pengangkut khusus, manakala bahan tidak sesuai disekat.',
            en: 'Specific substances like glucose require transport protein channels, while unsuitable substances are blocked.'
          },
          extra: {
            ms: 'Nota Model: Model GLB asal tidak memaparkan protein membran; rajah inset di bawah ialah ilustrasi konseptual (bukan saiz sahaja yang menentukan kebolehtelapan).',
            en: 'Model Note: The original GLB does not model membrane proteins; the inset diagram below is a conceptual illustration (permeability depends on chemical properties & carriers, not size alone).'
          },
          insetType: 'membrane_transport',
          scene: {
            highlight: { color: 0x10b981, opacity: 0.20 },
            labels: [{ text: 'Protein Pengangkut*', enText: 'Transport Protein*', bg: '#059669', pos: [0, 0.35, 0.2], role: 'static' }],
            movers: [
              { text: 'Glukosa', enText: 'Glucose', bg: '#16a34a', from: [-1.05, 0.15, 0.1], to: [1.05, 0.15, 0.1] },
              { text: 'Disekat ✕', enText: 'Blocked ✕', bg: '#dc2626', from: [-1.05, -0.32, 0.1], to: [-0.32, -0.32, 0.1], bounce: true }
            ],
            arrows: [{ from: [-0.9, 0.15, 0.1], to: [0.9, 0.15, 0.1], color: 0x34d399 }]
          }
        },
        {
          id: 'mem_4',
          durationSec: 5.5,
          title: { ms: 'Kesimpulan Fungsi Membran Sel', en: 'Summary: Role of Cell Membrane' },
          core: {
            ms: 'Kesimpulan: Membran sel mengawal pergerakan bahan masuk dan keluar untuk melindungi persekitaran dalaman sel.',
            en: 'Conclusion: The cell membrane regulates substances entering and leaving to protect the cell interior.'
          },
          extra: null,
          equation: { ms: 'Kebolehtelapan Terpilih → Bahan Perlu Masuk • Bahan Tidak Perlu Disekat', en: 'Selective Permeability → Needed Substances Enter • Unwanted Blocked' },
          scene: {
            highlight: { color: 0x06b6d4, opacity: 0.22 },
            labels: [{ text: 'Pengawal Pintu Sel', enText: 'Cell Gatekeeper', bg: '#0891b2', pos: [0, 0.45, 0], role: 'static' }],
            movers: [{ text: 'O₂ / Nutrien', enText: 'O₂ / Nutrients', bg: '#059669', from: [-0.95, 0, 0.1], to: [0.95, 0, 0.1] }],
            arrows: [{ from: [-0.85, 0, 0.1], to: [0.85, 0, 0.1], color: 0x22d3ee }]
          }
        }
      ]
    },

    vacuole: {
      processName: { ms: 'Penyimpanan Sap Sel & Tekanan Turgor', en: 'Cell Sap Storage & Turgor Pressure' },
      color: 0x38bdf8,
      steps: [
        {
          id: 'vac_1',
          durationSec: 5.5,
          title: { ms: 'Penyimpanan Sap Sel', en: 'Storage of Cell Sap' },
          core: {
            ms: 'Vakuol menyimpan sap sel yang mengandungi air, gula, garam mineral dan bahan terlarut.',
            en: 'The vacuole stores cell sap containing water, sugars, mineral salts and dissolved substances.'
          },
          extra: null,
          scene: {
            highlight: { color: 0x38bdf8, opacity: 0.24 },
            labels: [{ text: 'Sap Sel (Air + Mineral)', enText: 'Cell Sap (Water + Salts)', bg: '#0284c7', pos: [0, 0.18, 0.15], role: 'static' }],
            movers: [],
            arrows: []
          }
        },
        {
          id: 'vac_2',
          durationSec: 5.5,
          title: { ms: 'Pergerakan Air Masuk', en: 'Movement of Water Inward' },
          core: {
            ms: 'Apabila tumbuhan mendapat air yang cukup, molekul air (H₂O) bergerak masuk ke dalam vakuol.',
            en: 'When a plant has sufficient water, water molecules (H₂O) move into the vacuole.'
          },
          extra: null,
          scene: {
            highlight: { color: 0x0ea5e9, opacity: 0.22 },
            labels: [],
            movers: [
              { text: 'H₂O', bg: '#0284c7', from: [-1.1, 0.3, 0.15], to: [-0.15, 0.08, 0] },
              { text: 'H₂O', bg: '#0284c7', from: [1.1, 0.25, 0.15], to: [0.15, 0.08, 0] },
              { text: 'H₂O', bg: '#0284c7', from: [0, -1.0, 0.15], to: [0, -0.15, 0] }
            ],
            arrows: [
              { from: [-1.0, 0.28, 0.12], to: [-0.25, 0.1, 0], color: 0x38bdf8 },
              { from: [1.0, 0.22, 0.12], to: [0.25, 0.1, 0], color: 0x38bdf8 }
            ]
          }
        },
        {
          id: 'vac_3',
          durationSec: 6.5,
          title: { ms: 'Tekanan Turgor (Sel Tumbuhan)', en: 'Turgor Pressure (Plant Cell)' },
          core: {
            ms: 'Vakuol yang penuh menolak sitoplasma ke dinding sel, mewujudkan tekanan turgor yang menegangkan sel tumbuhan.',
            en: 'A full vacuole pushes outward against the cell wall, creating turgor pressure that keeps plant cells firm.'
          },
          extra: {
            ms: 'Rajah inset di bawah menunjukkan perbezaan konseptual antara sel segah (cukup air) dan sel flasid (kurang air).',
            en: 'The inset diagram below compares a turgid cell (plenty of water) and a flaccid cell (water loss).'
          },
          insetType: 'vacuole_turgor',
          scene: {
            highlight: { color: 0x38bdf8, opacity: 0.28 },
            labels: [{ text: 'Tekanan Turgor', enText: 'Turgor Pressure', bg: '#0369a1', pos: [0, 0.48, 0.15], role: 'static' }],
            movers: [],
            arrows: [
              { from: [0.15, 0, 0], to: [0.95, 0, 0], color: 0x38bdf8 },
              { from: [-0.15, 0, 0], to: [-0.95, 0, 0], color: 0x38bdf8 },
              { from: [0, 0.15, 0], to: [0, 0.9, 0], color: 0x38bdf8 },
              { from: [0, -0.15, 0], to: [0, -0.9, 0], color: 0x38bdf8 }
            ]
          }
        },
        {
          id: 'vac_4',
          durationSec: 5.5,
          title: { ms: 'Kesimpulan Fungsi Vakuol', en: 'Summary: Role of Vacuole' },
          core: {
            ms: 'Kesimpulan: Vakuol menyimpan sap sel dan membantu menyokong tumbuhan herba agar kekal tegak.',
            en: 'Conclusion: The vacuole stores cell sap and helps support non-woody plants so they stay upright.'
          },
          extra: null,
          equation: { ms: 'Air Masuk → Vakuol Penuh → Tekanan Turgor → Sel Tumbuhan Segah', en: 'Water Enters → Full Vacuole → Turgor Pressure → Turgid Plant Cell' },
          scene: {
            highlight: { color: 0x0ea5e9, opacity: 0.22 },
            labels: [{ text: 'Sel Segah & Disokong', enText: 'Firm & Supported', bg: '#059669', pos: [0, 0.35, 0.15], role: 'static' }],
            movers: [],
            arrows: [
              { from: [0.2, 0, 0], to: [0.85, 0, 0], color: 0x34d399 },
              { from: [-0.2, 0, 0], to: [-0.85, 0, 0], color: 0x34d399 }
            ]
          }
        }
      ]
    },

    cytoplasm: {
      processName: { ms: 'Medium Tindak Balas Kimia Sel', en: 'Medium for Cellular Chemical Reactions' },
      color: 0xe879f9,
      steps: [
        {
          id: 'cyt_1',
          durationSec: 5.5,
          title: { ms: 'Medium Jeli di Dalam Sel', en: 'Jelly-like Cellular Medium' },
          core: {
            ms: 'Sitoplasma ialah medium separa cecair seperti jeli yang mengisi ruang sel dan menampung semua organel.',
            en: 'Cytoplasm is a jelly-like semi-fluid medium that fills the cell and holds all organelles.'
          },
          extra: null,
          scene: {
            highlight: { color: 0xe879f9, opacity: 0.22 },
            labels: [{ text: 'Medium Sitoplasma', enText: 'Cytoplasm Medium', bg: '#a21caf', pos: [0, 0.35, 0.15], role: 'static' }],
            movers: [],
            arrows: []
          }
        },
        {
          id: 'cyt_2',
          durationSec: 5.5,
          title: { ms: 'Pergerakan Bahan Tindak Balas', en: 'Movement of Reactants' },
          core: {
            ms: 'Bahan tindak balas kimia (contohnya Bahan A dan Bahan B) larut dan bergerak bertemu di dalam sitoplasma.',
            en: 'Chemical reactants (e.g., Reactant A and Reactant B) dissolve and move together inside the cytoplasm.'
          },
          extra: null,
          scene: {
            highlight: { color: 0xd946ef, opacity: 0.18 },
            labels: [],
            movers: [
              { text: 'Bahan A', enText: 'Reactant A', bg: '#0284c7', from: [-1.05, 0.18, 0.1], to: [-0.12, 0.05, 0.1] },
              { text: 'Bahan B', enText: 'Reactant B', bg: '#d97706', from: [1.05, 0.18, 0.1], to: [0.12, 0.05, 0.1] }
            ],
            arrows: [
              { from: [-0.95, 0.18, 0.1], to: [-0.22, 0.06, 0.1], color: 0x38bdf8 },
              { from: [0.95, 0.18, 0.1], to: [0.22, 0.06, 0.1], color: 0xfbbf24 }
            ]
          }
        },
        {
          id: 'cyt_3',
          durationSec: 6.0,
          title: { ms: 'Tindak Balas Kimia Berlaku', en: 'Chemical Reaction Takes Place' },
          core: {
            ms: 'Bahan tindak balas bertindak balas dalam sitoplasma untuk membentuk hasil baharu (Hasil C) yang diperlukan sel.',
            en: 'Reactants combine inside the cytoplasm to form new products (Product C) needed by the cell.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Contoh tindak balas penting dalam sitoplasma ialah pemecahan awal glukosa (glikolisis).',
            en: 'Additional Knowledge: An example of a key reaction in the cytoplasm is the initial breakdown of glucose (glycolysis).'
          },
          scene: {
            highlight: { color: 0x10b981, opacity: 0.24 },
            labels: [{ text: 'A + B → Hasil C', enText: 'A + B → Product C', bg: '#059669', pos: [0, 0.42, 0.15], role: 'static' }],
            movers: [{ text: 'Hasil C', enText: 'Product C', bg: '#16a34a', from: [0, 0.05, 0.1], to: [0.95, 0.25, 0.15] }],
            arrows: [{ from: [0.1, 0.05, 0.1], to: [0.85, 0.22, 0.15], color: 0x34d399 }]
          }
        },
        {
          id: 'cyt_4',
          durationSec: 5.5,
          title: { ms: 'Kesimpulan Fungsi Sitoplasma', en: 'Summary: Role of Cytoplasm' },
          core: {
            ms: 'Kesimpulan: Sitoplasma merupakan medium penting bagi pelbagai tindak balas kimia yang mengekalkan hidupan sel.',
            en: 'Conclusion: Cytoplasm is the essential medium for chemical reactions that keep the cell alive.'
          },
          extra: null,
          equation: { ms: 'Bahan A + Bahan B —(dalam Sitoplasma)→ Hasil Tindak Balas', en: 'Reactant A + Reactant B —(in Cytoplasm)→ Reaction Product' },
          scene: {
            highlight: { color: 0xe879f9, opacity: 0.20 },
            labels: [{ text: 'Tapak Tindak Balas Kimia', enText: 'Site of Chemical Reactions', bg: '#9333ea', pos: [0, 0.32, 0.15], role: 'static' }],
            movers: [],
            arrows: []
          }
        }
      ]
    },

    wall: {
      processName: { ms: 'Sokongan, Perlindungan & Bentuk Tetap', en: 'Support, Protection & Fixed Shape' },
      color: 0x10b981,
      steps: [
        {
          id: 'wal_1',
          durationSec: 5.5,
          title: { ms: 'Struktur Luar Sel Tumbuhan', en: 'Outer Plant Cell Structure' },
          core: {
            ms: 'Dinding sel ialah lapisan tegar daripada selulosa yang terletak di sebelah luar membran sel tumbuhan.',
            en: 'The cell wall is a rigid cellulose layer located outside the plant cell membrane.'
          },
          extra: {
            ms: 'Dinding sel berbeza daripada membran sel — dinding sel memberi sokongan struktur, bukan pengawal utama kebolehtelapan terpilih.',
            en: 'Unlike the cell membrane, the cell wall provides mechanical strength, not selective permeability control.'
          },
          scene: {
            highlight: { color: 0x10b981, opacity: 0.24, wireframe: true },
            labels: [
              { text: 'Dinding Sel (Luar)', enText: 'Cell Wall (Outer)', bg: '#059669', pos: [0, 0.55, 0.15], role: 'static' },
              { text: 'Membran Sel (Dalam)', enText: 'Cell Membrane (Inner)', bg: '#0891b2', pos: [0, -0.35, 0.15], role: 'static' }
            ],
            movers: [],
            arrows: []
          }
        },
        {
          id: 'wal_2',
          durationSec: 5.5,
          title: { ms: 'Tekanan dari Dalam Sel', en: 'Internal Pressure from Inside' },
          core: {
            ms: 'Apabila sel menyerap air, tekanan dari bahagian dalam sel menolak ke arah luar dinding sel.',
            en: 'When the cell absorbs water, internal pressure pushes outward against the cell wall.'
          },
          extra: null,
          scene: {
            highlight: { color: 0x38bdf8, opacity: 0.18 },
            labels: [{ text: 'Tekanan Dalaman', enText: 'Internal Pressure', bg: '#0284c7', pos: [0, 0.48, 0.15], role: 'static' }],
            movers: [],
            arrows: [
              { from: [0.12, 0.06, 0], to: [0.66, 0.06, 0], color: 0x0284c7 },
              { from: [-0.12, 0.06, 0], to: [-0.66, 0.06, 0], color: 0x0284c7 },
              { from: [0, 0.06, 0.12], to: [0, 0.06, 0.66], color: 0x0284c7 },
              { from: [0, 0.06, -0.12], to: [0, 0.06, -0.66], color: 0x0284c7 }
            ]
          }
        },
        {
          id: 'wal_3',
          durationSec: 6.0,
          title: { ms: 'Sokongan & Perlindungan Tegar', en: 'Rigid Support & Protection' },
          core: {
            ms: 'Dinding sel yang kuat menahan tekanan dalaman tersebut supaya sel tumbuhan tidak pecah dan kekal berbentuk tetap.',
            en: 'The strong cell wall resists this internal pressure so the plant cell does not burst and keeps its fixed shape.'
          },
          extra: null,
          scene: {
            highlight: { color: 0x10b981, opacity: 0.28, wireframe: true },
            labels: [{ text: 'Rintangan Sokongan', enText: 'Structural Support', bg: '#059669', pos: [0, 0.52, 0.15], role: 'static' }],
            movers: [],
            arrows: [
              { from: [0.84, 0.08, 0], to: [0.46, 0.08, 0], color: 0x059669 },
              { from: [-0.84, 0.08, 0], to: [-0.46, 0.08, 0], color: 0x059669 },
              { from: [0, 0.08, 0.84], to: [0, 0.08, 0.46], color: 0x059669 },
              { from: [0, 0.08, -0.84], to: [0, 0.08, -0.46], color: 0x059669 }
            ]
          }
        },
        {
          id: 'wal_4',
          durationSec: 5.5,
          title: { ms: 'Kesimpulan Fungsi Dinding Sel', en: 'Summary: Role of Cell Wall' },
          core: {
            ms: 'Kesimpulan: Dinding sel memberikan sokongan mekanikal, perlindungan dan mengekalkan bentuk tetap sel tumbuhan.',
            en: 'Conclusion: The cell wall provides mechanical support, protection and a fixed shape to the plant cell.'
          },
          extra: null,
          equation: { ms: 'Lapisan Selulosa Tegar → Sokongan + Perlindungan + Bentuk Tetap', en: 'Rigid Cellulose Layer → Support + Protection + Fixed Shape' },
          scene: {
            highlight: { color: 0x10b981, opacity: 0.22, wireframe: true },
            labels: [{ text: 'Sokongan & Bentuk Tetap', enText: 'Support & Fixed Shape', bg: '#059669', pos: [0, 0.4, 0.15], role: 'static' }],
            movers: [],
            arrows: []
          }
        }
      ]
    },

    golgi: {
      processName: { ms: 'Pengubahsuaian, Pengisihan & Pembungkusan Protein', en: 'Protein Modification, Sorting & Packaging' },
      color: 0xd97706,
      steps: [
        {
          id: 'gol_1',
          durationSec: 5.5,
          title: { ms: 'Vesikel Pengangkutan dari RE', en: 'Transport Vesicle from ER' },
          core: {
            ms: 'Vesikel pengangkutan membawa protein yang telah disintesis dari Retikulum Endoplasma menuju ke Jasad Golgi.',
            en: 'Transport vesicles carry newly synthesised proteins from the Endoplasmic Reticulum towards the Golgi apparatus.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Jasad Golgi tidak menghasilkan protein — protein disintesis oleh ribosom pada Retikulum Endoplasma.',
            en: 'Additional Knowledge: The Golgi apparatus does not synthesise proteins — proteins are made by ribosomes on the Endoplasmic Reticulum.'
          },
          scene: {
            highlight: { color: 0xf59e0b, opacity: 0.16 },
            labels: [{ text: 'Dari RE', enText: 'From ER', bg: '#2563eb', pos: [-0.85, 0.42, 0.1], role: 'static' }],
            movers: [{ text: 'Vesikel Protein', enText: 'Protein Vesicle', bg: '#d97706', from: [-1.15, 0.22, 0.1], to: [-0.28, 0.12, 0.1] }],
            arrows: [{ from: [-1.05, 0.22, 0.1], to: [-0.35, 0.12, 0.1], color: 0xfbbf24 }]
          }
        },
        {
          id: 'gol_2',
          durationSec: 5.5,
          title: { ms: 'Kemasukan ke Bahagian Penerimaan', en: 'Entry at Receiving Face' },
          core: {
            ms: 'Vesikel pengangkutan bercantum dengan bahagian penerimaan Jasad Golgi dan melepaskan protein ke dalamnya.',
            en: 'The transport vesicle fuses with the receiving face of the Golgi apparatus and releases proteins inside.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Bahagian penerimaan Jasad Golgi yang menghadap RE dikenali sebagai permukaan cis.',
            en: 'Additional Knowledge: The receiving face of the Golgi apparatus facing the ER is known as the cis face.'
          },
          scene: {
            highlight: { color: 0xf59e0b, opacity: 0.20 },
            labels: [{ text: 'Permukaan Penerimaan', enText: 'Receiving Face', bg: '#b45309', pos: [-0.32, 0.45, 0.12], role: 'static' }],
            movers: [{ text: 'Protein Masuk', enText: 'Protein Entry', bg: '#0284c7', from: [-0.65, 0.12, 0.1], to: [0, 0.08, 0.1] }],
            arrows: [{ from: [-0.6, 0.12, 0.1], to: [-0.08, 0.08, 0.1], color: 0x38bdf8 }]
          }
        },
        {
          id: 'gol_3',
          durationSec: 6.0,
          title: { ms: 'Pengubahsuaian & Pembungkusan di Sisterna', en: 'Modification & Packaging in Cisternae' },
          core: {
            ms: 'Di dalam susunan kantung pipih (sisterna), protein diubah suai, diisih dan dibungkus mengikut destinasi sel.',
            en: 'Inside the stacked flattened sacs (cisternae), proteins are modified, sorted and packaged for their destinations.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Pengubahsuaian termasuk penambahan label molekul supaya protein sampai ke sasaran yang betul.',
            en: 'Additional Knowledge: Modifications include adding molecular tags so each protein reaches the right destination.'
          },
          scene: {
            highlight: { color: 0xd97706, opacity: 0.22 },
            labels: [
              { text: 'Susunan Sisterna', enText: 'Stacked Cisternae', bg: '#b45309', pos: [0, 0.52, 0.12], role: 'static' },
              { text: 'Ubah Suai & Isih', enText: 'Modify & Sort', bg: '#059669', pos: [0, -0.45, 0.12], role: 'static' }
            ],
            movers: [{ text: 'Protein Diisih', enText: 'Sorted Protein', bg: '#16a34a', from: [-0.28, 0.05, 0.12], to: [0.32, 0.05, 0.12] }],
            arrows: [{ from: [-0.3, 0.05, 0.12], to: [0.3, 0.05, 0.12], color: 0x34d399 }]
          }
        },
        {
          id: 'gol_4',
          durationSec: 5.5,
          title: { ms: 'Penghantaran Vesikel & Rumusan', en: 'Vesicle Delivery & Summary' },
          core: {
            ms: 'Kesimpulan: Vesikel rembesan keluar dari Jasad Golgi untuk menghantar protein terbungkus ke bahagian sel atau luar sel.',
            en: 'Conclusion: Secretory vesicles bud off the Golgi apparatus to deliver packaged proteins inside or outside the cell.'
          },
          extra: null,
          equation: { ms: 'Vesikel dari RE → Ubah Suai & Bungkus (Jasad Golgi) → Vesikel Penghantaran', en: 'Vesicle from ER → Modify & Package (Golgi) → Delivery Vesicle' },
          scene: {
            highlight: { color: 0x10b981, opacity: 0.18 },
            labels: [{ text: 'Pusat Pembungkusan Sel', enText: 'Cell Packaging Centre', bg: '#b45309', pos: [0, 0.48, 0.12], role: 'static' }],
            movers: [{ text: 'Vesikel Rembesan', enText: 'Secretory Vesicle', bg: '#059669', from: [0.22, 0.05, 0.12], to: [1.12, 0.28, 0.15] }],
            arrows: [{ from: [0.28, 0.06, 0.12], to: [1.05, 0.26, 0.15], color: 0x34d399 }]
          }
        }
      ]
    },

    er: {
      processName: { ms: 'Sintesis & Pengangkutan Bahan Sel', en: 'Synthesis & Transport of Cell Substances' },
      color: 0x3b82f6,
      steps: [
        {
          id: 'er_1',
          durationSec: 5.5,
          title: { ms: 'Jaringan Membran Retikulum Endoplasma', en: 'Endoplasmic Reticulum Membrane Network' },
          core: {
            ms: 'Retikulum Endoplasma (RE) ialah jaringan kantung dan saluran membran berlipat yang bersambung berhampiran nukleus.',
            en: 'The Endoplasmic Reticulum (ER) is a folded network of membrane sacs and channels connected near the nucleus.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Terdapat dua jenis utama iaitu RE kasar (beribosom) dan RE licin (tanpa ribosom).',
            en: 'Additional Knowledge: There are two main types: Rough ER (with ribosomes) and Smooth ER (without ribosomes).'
          },
          scene: {
            highlight: { color: 0x3b82f6, opacity: 0.18 },
            labels: [{ text: 'Jaringan Membran RE', enText: 'ER Membrane Network', bg: '#1d4ed8', pos: [0, 0.48, 0.12], role: 'static' }],
            movers: [],
            arrows: []
          }
        },
        {
          id: 'er_2',
          durationSec: 6.0,
          title: { ms: 'Ribosom pada RE Kasar & Sintesis Protein', en: 'Ribosomes on Rough ER & Protein Synthesis' },
          core: {
            ms: 'Ribosom yang melekat pada permukaan RE kasar membantu sintesis protein berdasarkan arahan genetik dari nukleus.',
            en: 'Ribosomes attached to the surface of Rough ER assist in synthesising proteins using genetic instructions from the nucleus.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Model 3D GLB ini dipermudah dan tidak memaparkan ribosom individu; rujuk rajah konseptual di bawah.',
            en: 'Additional Knowledge: This simplified 3D GLB model does not render individual ribosomes; see the conceptual diagram below.'
          },
          insetType: 'er_rough_smooth',
          scene: {
            highlight: { color: 0x6366f1, opacity: 0.20 },
            labels: [
              { text: 'RE Kasar + Ribosom', enText: 'Rough ER + Ribosomes', bg: '#4f46e5', pos: [-0.35, 0.48, 0.12], role: 'static' },
              { text: 'Sintesis Protein', enText: 'Protein Synthesis', bg: '#7c3aed', pos: [0.35, -0.42, 0.12], role: 'static' }
            ],
            movers: [{ text: 'Protein Baharu', enText: 'New Protein', bg: '#2563eb', from: [-0.55, 0.15, 0.12], to: [0.15, 0.1, 0.12] }],
            arrows: [{ from: [-0.5, 0.15, 0.12], to: [0.1, 0.1, 0.12], color: 0x818cf8 }]
          }
        },
        {
          id: 'er_3',
          durationSec: 5.5,
          title: { ms: 'Pemprosesan & Laluan Protein dalam RE', en: 'Protein Processing & Channel Transport' },
          core: {
            ms: 'Protein yang terhasil dilipat, diproses dan diangkut melalui saluran dalaman RE kasar.',
            en: 'Newly formed proteins are folded, processed and transported through the internal channels of Rough ER.'
          },
          extra: null,
          scene: {
            highlight: { color: 0x0ea5e9, opacity: 0.18 },
            labels: [{ text: 'Saluran Pengangkutan RE', enText: 'ER Transport Channels', bg: '#0369a1', pos: [0, 0.48, 0.12], role: 'static' }],
            movers: [{ text: 'Protein Diproses', enText: 'Processed Protein', bg: '#0284c7', from: [-0.5, -0.05, 0.12], to: [0.55, 0.15, 0.12] }],
            arrows: [{ from: [-0.45, -0.05, 0.12], to: [0.5, 0.15, 0.12], color: 0x38bdf8 }]
          }
        },
        {
          id: 'er_4',
          durationSec: 5.5,
          title: { ms: 'Vesikel Menuju ke Jasad Golgi', en: 'Transport Vesicle to Golgi Apparatus' },
          core: {
            ms: 'Bahagian hujung RE membentuk vesikel pengangkutan untuk membawa protein menuju ke Jasad Golgi.',
            en: 'Transport vesicles bud off the ER to carry processed proteins onwards to the Golgi apparatus.'
          },
          extra: null,
          scene: {
            highlight: { color: 0xf59e0b, opacity: 0.16 },
            labels: [{ text: 'Ke Jasad Golgi', enText: 'To Golgi Apparatus', bg: '#d97706', pos: [0.78, 0.45, 0.12], role: 'static' }],
            movers: [{ text: 'Vesikel Pengangkutan', enText: 'Transport Vesicle', bg: '#d97706', from: [0.1, 0.08, 0.12], to: [1.1, 0.25, 0.14] }],
            arrows: [{ from: [0.18, 0.1, 0.12], to: [1.02, 0.24, 0.14], color: 0xfbbf24 }]
          }
        },
        {
          id: 'er_5',
          durationSec: 6.0,
          title: { ms: 'RE Licin (Lipid) & Rumusan Fungsi RE', en: 'Smooth ER (Lipids) & Summary' },
          core: {
            ms: 'Kesimpulan: RE kasar membantu sintesis dan pengangkutan protein, manakala RE licin membantu sintesis lipid sel.',
            en: 'Conclusion: Rough ER assists protein synthesis and transport, while Smooth ER assists cellular lipid synthesis.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Lipid yang disintesis oleh RE licin penting untuk membina membran sel.',
            en: 'Additional Knowledge: Lipids synthesised by Smooth ER are essential for building cell membranes.'
          },
          insetType: 'er_rough_smooth',
          equation: { ms: 'RE Kasar (Protein) + RE Licin (Lipid) → Pengangkutan Vesikel ke Jasad Golgi', en: 'Rough ER (Proteins) + Smooth ER (Lipids) → Vesicle Transport to Golgi' },
          scene: {
            highlight: { color: 0x10b981, opacity: 0.18 },
            labels: [
              { text: 'RE Kasar → Protein', enText: 'Rough ER → Protein', bg: '#2563eb', pos: [-0.42, 0.45, 0.12], role: 'static' },
              { text: 'RE Licin → Lipid', enText: 'Smooth ER → Lipid', bg: '#059669', pos: [0.45, -0.42, 0.12], role: 'static' }
            ],
            movers: [],
            arrows: []
          }
        }
      ]
    },

    lysosome: {
      processName: { ms: 'Pencernaan & Kitar Semula Bahan Sel', en: 'Cellular Digestion & Recycling' },
      color: 0xc026d3,
      steps: [
        {
          id: 'lys_1',
          durationSec: 5.5,
          title: { ms: 'Pengenalpastian Bahan Buangan Sel', en: 'Identifying Cellular Waste' },
          core: {
            ms: 'Bahan buangan, zarah asing atau komponen sel yang telah usang dikenal pasti untuk diuraikan secara terkawal.',
            en: 'Cellular waste, foreign particles or worn-out cell components are identified for controlled breakdown.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Lisosom hanya menguraikan bahan sasaran di dalam vesikel — ia tidak memusnahkan organel sihat secara rawak.',
            en: 'Additional Knowledge: Lysosomes only break down targeted materials inside vesicles — they do not randomly destroy healthy organelles.'
          },
          scene: {
            highlight: { color: 0xd946ef, opacity: 0.16 },
            labels: [{ text: 'Bahan Usang / Buangan', enText: 'Worn-out / Waste', bg: '#64748b', pos: [-0.75, 0.42, 0.12], role: 'static' }],
            movers: [],
            arrows: []
          }
        },
        {
          id: 'lys_2',
          durationSec: 5.5,
          title: { ms: 'Penghantaran Melalui Vesikel ke Lisosom', en: 'Vesicle Delivery to Lysosome' },
          core: {
            ms: 'Bahan sasaran dibungkus dalam vesikel dan dihantar untuk bercantum dengan lisosom.',
            en: 'Targeted waste is enclosed in a vesicle and delivered to fuse safely with the lysosome.'
          },
          extra: null,
          scene: {
            highlight: { color: 0xc026d3, opacity: 0.18 },
            labels: [{ text: 'Cantuman Vesikel', enText: 'Vesicle Fusion', bg: '#a21caf', pos: [0, 0.48, 0.12], role: 'static' }],
            movers: [{ text: 'Vesikel Bahan', enText: 'Waste Vesicle', bg: '#64748b', from: [-1.1, 0.18, 0.12], to: [-0.08, 0.05, 0.12] }],
            arrows: [{ from: [-1.0, 0.18, 0.12], to: [-0.15, 0.05, 0.12], color: 0xe879f9 }]
          }
        },
        {
          id: 'lys_3',
          durationSec: 6.0,
          title: { ms: 'Penguraian oleh Enzim Pencernaan', en: 'Breakdown by Digestive Enzymes' },
          core: {
            ms: 'Enzim pencernaan (enzim hidrolitik) di dalam lisosom menguraikan bahan buangan kepada molekul lebih ringkas.',
            en: 'Digestive (hydrolytic) enzymes inside the lysosome break down waste into simpler molecules.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Membran lisosom melindungi bahagian lain sel daripada enzim pencernaan berasid di dalamnya.',
            en: 'Additional Knowledge: The lysosomal membrane protects the rest of the cell from the acidic digestive enzymes inside.'
          },
          scene: {
            highlight: { color: 0xa21caf, opacity: 0.24 },
            labels: [
              { text: 'Enzim Pencernaan', enText: 'Digestive Enzymes', bg: '#9333ea', pos: [0, 0.5, 0.12], role: 'static' },
              { text: 'Penguraian Terkawal', enText: 'Controlled Breakdown', bg: '#c026d3', pos: [0, -0.45, 0.12], role: 'static' }
            ],
            movers: [],
            arrows: []
          }
        },
        {
          id: 'lys_4',
          durationSec: 5.5,
          title: { ms: 'Kitar Semula Komponen & Rumusan', en: 'Recycling Components & Summary' },
          core: {
            ms: 'Kesimpulan: Molekul ringkas yang masih berguna dikitar semula oleh sel, manakala sisa lain disingkirkan.',
            en: 'Conclusion: Useful simple molecules are recycled by the cell, while remaining waste is cleared away.'
          },
          extra: null,
          equation: { ms: 'Bahan Buangan + Enzim Lisosom → Molekul Ringkas (Kitar Semula Sel)', en: 'Cell Waste + Lysosomal Enzymes → Simple Molecules (Cell Recycling)' },
          scene: {
            highlight: { color: 0x10b981, opacity: 0.18 },
            labels: [{ text: 'Kitar Semula Sel', enText: 'Cell Recycling', bg: '#059669', pos: [0, 0.48, 0.12], role: 'static' }],
            movers: [
              { text: 'Bahan Berguna', enText: 'Recycled Units', bg: '#16a34a', from: [0.05, 0.05, 0.12], to: [1.05, 0.3, 0.14] },
              { text: 'Sisa Disingkir', enText: 'Waste Cleared', bg: '#64748b', from: [0.05, -0.05, 0.12], to: [1.0, -0.32, 0.14] }
            ],
            arrows: [
              { from: [0.15, 0.08, 0.12], to: [0.95, 0.28, 0.14], color: 0x34d399 },
              { from: [0.15, -0.08, 0.12], to: [0.92, -0.28, 0.14], color: 0x94a3b8 }
            ]
          }
        }
      ]
    },

    centrioles: {
      processName: { ms: 'Organisasi Gentian Gelendong & Pembahagian Sel', en: 'Spindle Fibre Organisation & Cell Division' },
      color: 0xeab308,
      steps: [
        {
          id: 'cen_1',
          durationSec: 5.5,
          title: { ms: 'Pasangan Sentriol dalam Sentrosom', en: 'Pair of Centrioles in the Centrosome' },
          core: {
            ms: 'Sentriol ialah sepasang struktur silinder kecil yang terletak berserenjang di dalam kawasan sentrosom sel haiwan.',
            en: 'Centrioles are a pair of small cylindrical structures positioned nearly perpendicular inside the animal cell centrosome.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Sentriol lazimnya hadir dalam sel haiwan tetapi tiada dalam kebanyakan sel tumbuhan berbunga.',
            en: 'Additional Knowledge: Centrioles are typically found in animal cells and absent in most flowering plant cells.'
          },
          scene: {
            highlight: { color: 0xfacc15, opacity: 0.18 },
            labels: [{ text: 'Pasangan Sentriol (Sentrosom)', enText: 'Centriole Pair (Centrosome)', bg: '#b45309', pos: [0, 0.52, 0.12], role: 'static' }],
            movers: [],
            arrows: []
          }
        },
        {
          id: 'cen_2',
          durationSec: 5.5,
          title: { ms: 'Penduaan Sebelum Pembahagian Sel', en: 'Duplication Before Cell Division' },
          core: {
            ms: 'Sebelum pembahagian sel bermula, pasangan sentriol mengganda secara konseptual dan bergerak ke dua kutub sel bertentangan.',
            en: 'Before cell division begins, the centriole pair duplicates conceptually and moves towards opposite poles of the cell.'
          },
          extra: null,
          insetType: 'centrioles_spindle',
          scene: {
            highlight: { color: 0xeab308, opacity: 0.20 },
            labels: [{ text: 'Bergerak ke Kutub Sel', enText: 'Move to Cell Poles', bg: '#ca8a04', pos: [0, 0.5, 0.12], role: 'static' }],
            movers: [
              { text: 'Kutub Kiri', enText: 'Left Pole', bg: '#d97706', from: [-0.12, 0, 0.12], to: [-1.0, 0.15, 0.12] },
              { text: 'Kutub Kanan', enText: 'Right Pole', bg: '#d97706', from: [0.12, 0, 0.12], to: [1.0, 0.15, 0.12] }
            ],
            arrows: [
              { from: [-0.18, 0, 0.12], to: [-0.92, 0.14, 0.12], color: 0xfbbf24 },
              { from: [0.18, 0, 0.12], to: [0.92, 0.14, 0.12], color: 0xfbbf24 }
            ]
          }
        },
        {
          id: 'cen_3',
          durationSec: 6.0,
          title: { ms: 'Pembentukan Gentian Gelendong', en: 'Spindle Fibre Formation' },
          core: {
            ms: 'Sentrosom yang mengandungi sentriol menyusun mikrotubul untuk membentuk rangkaian gentian gelendong.',
            en: 'The centrosome containing centrioles organises microtubules to form the network of spindle fibres.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Gentian gelendong terhasil daripada mikrotubul yang disusun oleh sentrosom (rujuk rajah konseptual).',
            en: 'Additional Knowledge: Spindle fibres are built from microtubules organised by the centrosome (see conceptual diagram).'
          },
          insetType: 'centrioles_spindle',
          scene: {
            highlight: { color: 0x06b6d4, opacity: 0.18 },
            labels: [{ text: 'Gentian Gelendong (Mikrotubul)', enText: 'Spindle Fibres (Microtubules)', bg: '#0284c7', pos: [0, 0.52, 0.12], role: 'static' }],
            movers: [],
            arrows: [
              { from: [-0.15, 0.05, 0.12], to: [-0.95, 0.35, 0.12], color: 0x38bdf8 },
              { from: [-0.15, -0.05, 0.12], to: [-0.95, -0.35, 0.12], color: 0x38bdf8 },
              { from: [0.15, 0.05, 0.12], to: [0.95, 0.35, 0.12], color: 0x38bdf8 },
              { from: [0.15, -0.05, 0.12], to: [0.95, -0.35, 0.12], color: 0x38bdf8 }
            ]
          }
        },
        {
          id: 'cen_4',
          durationSec: 6.0,
          title: { ms: 'Pengasingan Kromosom & Rumusan', en: 'Chromosome Separation & Summary' },
          core: {
            ms: 'Kesimpulan: Gentian gelendong membantu mengasingkan kromosom secara teratur ke sel anak semasa pembahagian sel haiwan.',
            en: 'Conclusion: Spindle fibres help separate chromosomes accurately into daughter cells during animal cell division.'
          },
          extra: {
            ms: 'Pengetahuan Tambahan: Sentriol membantu organisasi sentrosom; gentian gelendonglah yang melekat dan membantu pengasingan kromosom.',
            en: 'Additional Knowledge: Centrioles help organise the centrosome; it is the spindle fibres that attach and assist chromosome separation.'
          },
          insetType: 'centrioles_spindle',
          equation: { ms: 'Sentrosom (Sentriol) → Susun Mikrotubul → Gentian Gelendong → Pengasingan Kromosom', en: 'Centrosome (Centrioles) → Organise Microtubules → Spindle Fibres → Chromosome Separation' },
          scene: {
            highlight: { color: 0x10b981, opacity: 0.18 },
            labels: [{ text: 'Pembahagian Sel Teratur', enText: 'Orderly Cell Division', bg: '#059669', pos: [0, 0.52, 0.12], role: 'static' }],
            movers: [
              { text: 'Kromosom ←', enText: 'Chromosome ←', bg: '#7c3aed', from: [-0.08, 0, 0.12], to: [-0.92, 0, 0.12] },
              { text: '→ Kromosom', enText: '→ Chromosome', bg: '#7c3aed', from: [0.08, 0, 0.12], to: [0.92, 0, 0.12] }
            ],
            arrows: [
              { from: [-0.15, 0, 0.12], to: [-0.85, 0, 0.12], color: 0xa78bfa },
              { from: [0.15, 0, 0.12], to: [0.85, 0, 0.12], color: 0xa78bfa }
            ]
          }
        }
      ]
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

  /**
   * Creates a crisp high-contrast 3D labeled pill Sprite (CanvasTexture) readable on both
   * bright 3D backgrounds and dark AR camera feeds. Tracked for guaranteed GPU disposal!
   */
  function createLabeledSprite(THREE, text, bgHex, scaleUnit, trackTex, trackMat, isEnhancedCQ) {
    const canvas = document.createElement('canvas');
    if (isEnhancedCQ) {
      canvas.width = 512;
      canvas.height = 132;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, 512, 132);
        const padX = 18, padY = 16, w = 512 - padX * 2, h = 132 - padY * 2, r = h / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        ctx.beginPath();
        ctx.moveTo(padX + r, padY);
        ctx.lineTo(padX + w - r, padY);
        ctx.quadraticCurveTo(padX + w, padY, padX + w, padY + r);
        ctx.lineTo(padX + w, padY + h - r);
        ctx.quadraticCurveTo(padX + w, padY + h, padX + w - r, padY + h);
        ctx.lineTo(padX + r, padY + h);
        ctx.quadraticCurveTo(padX, padY + h, padX, padY + h - r);
        ctx.lineTo(padX, padY + r);
        ctx.quadraticCurveTo(padX, padY, padX + r, padY);
        ctx.closePath();
        ctx.fillStyle = bgHex || '#0f172a';
        ctx.fill();
        ctx.restore();

        ctx.lineWidth = 6;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.stroke();

        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.52)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetY = 1.5;
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 38px Nunito, system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 256, 68, 436);
        ctx.restore();
      }
    } else {
      canvas.width = 256;
      canvas.height = 76;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, 256, 76);
        // High-contrast rounded pill with crisp white border
        const r = 24;
        ctx.beginPath();
        ctx.moveTo(r + 6, 10);
        ctx.lineTo(250 - r, 10);
        ctx.quadraticCurveTo(250, 10, 250, 10 + r);
        ctx.lineTo(250, 66 - r);
        ctx.quadraticCurveTo(250, 66, 250 - r, 66);
        ctx.lineTo(r + 6, 66);
        ctx.quadraticCurveTo(6, 66, 6, 66 - r);
        ctx.lineTo(6, 10 + r);
        ctx.quadraticCurveTo(6, 10, r + 6, 10);
        ctx.closePath();
        ctx.fillStyle = bgHex || '#0f172a';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 24px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 128, 39, 224);
      }
    }

    const tex = trackTex(new THREE.CanvasTexture(canvas));
    tex.needsUpdate = true;
    const mat = trackMat(new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      depthWrite: false
    }));
    const sprite = new THREE.Sprite(mat);
    if (isEnhancedCQ) {
      sprite.scale.set(scaleUnit * 1.42, scaleUnit * 0.37, 1);
    } else {
      sprite.scale.set(scaleUnit * 1.15, scaleUnit * 0.34, 1);
    }
    sprite.renderOrder = 25;
    sprite.frustumCulled = false;
    return sprite;
  }

  class ArLivingCellAnimator {
    constructor(options) {
      this.context = (options && options.context) || 'cellquest';
      this.onStepChange = (options && typeof options.onStepChange === 'function') ? options.onStepChange : null;
      this.onStateChange = (options && typeof options.onStateChange === 'function') ? options.onStateChange : null;

      this.active = false;
      this.mode = 'guided'; // 'guided' (DEFAULT!) or 'auto'
      this.paused = false;
      this.ttsEnabled = false;
      this.organelleId = null;
      this.currentStepIdx = 0;
      this.stepElapsed = 0;
      this.fxGroup = null;
      this.mountParent = null;
      this.radius = 0.55;

      this.ownedGeometries = [];
      this.ownedMaterials = [];
      this.ownedTextures = [];
      this.activeMovers = [];
      this.fxAnimators = [];
      this.pulseMesh = null;

      this._visHandler = null;
      this._langHandler = null;
      this._bindGlobalListeners();
    }

    static isSupported(organelleId) {
      return SUPPORTED_ORGANELLES.has(organelleId);
    }

    static getStoryboard(organelleId) {
      return STORYBOARDS[organelleId] || null;
    }

    _bindGlobalListeners() {
      this._visHandler = () => {
        if (document.hidden && this.active && !this.paused) {
          this._autoPaused = true;
          this.paused = true;
          this.stopSpeech();
        } else if (!document.hidden && this.active && this._autoPaused) {
          this._autoPaused = false;
          this.paused = false;
        }
      };
      this._langHandler = () => {
        if (this.active) {
          this.stopSpeech();
          this._rebuildStepScene();
          this._emitStep();
        }
      };
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', this._visHandler);
      }
      global.addEventListener('arselnel:language-changed', this._langHandler);
      global.addEventListener('arselnel:langchange', this._langHandler);
    }

    _trackGeo(g) { this.ownedGeometries.push(g); return g; }
    _trackMat(m) { this.ownedMaterials.push(m); return m; }
    _trackTex(t) { this.ownedTextures.push(t); return t; }

    _clearStepObjects() {
      if (this.fxGroup) {
        while (this.fxGroup.children.length > 0) {
          this.fxGroup.remove(this.fxGroup.children[0]);
        }
      }
      for (let i = 0; i < this.ownedGeometries.length; i++) {
        try { this.ownedGeometries[i].dispose(); } catch (_) {}
      }
      for (let i = 0; i < this.ownedMaterials.length; i++) {
        try { this.ownedMaterials[i].dispose(); } catch (_) {}
      }
      for (let i = 0; i < this.ownedTextures.length; i++) {
        try { this.ownedTextures[i].dispose(); } catch (_) {}
      }
      this.ownedGeometries = [];
      this.ownedMaterials = [];
      this.ownedTextures = [];
      this.activeMovers = [];
      this.fxAnimators = [];
      this.pulseMesh = null;
    }

    /**
     * Phase 5.2.8.5 — Organelle-Specific Scientific 3D Visual Effects
     * Replaces the generic faint sphere/wireframe with clear, purposeful conceptual geometry
     * matched to each organelle's Form 1 KSSM/DLP biological function. Every geometry & material
     * is strictly registered via _trackGeo/_trackMat for guaranteed 0 GPU resource leak.
     */
    _buildOrganelleEffect(THREE, step, R, isCQ) {
      const oid = this.organelleId;
      const stepId = step && step.id ? step.id : '';
      const grp = new THREE.Group();
      grp.name = `ARSelNel_SciFX_${oid}_${stepId}`;

      const addRing = (radius, tube, color, opacity, rx, ry, rz, yPos) => {
        const g = this._trackGeo(new THREE.TorusGeometry(radius, tube, 10, 48));
        const m = this._trackMat(new THREE.MeshBasicMaterial({
          color, transparent: true, opacity, depthWrite: false
        }));
        const mesh = new THREE.Mesh(g, m);
        mesh.rotation.set(rx || 0, ry || 0, rz || 0);
        if (yPos) mesh.position.y = yPos;
        mesh.frustumCulled = false;
        mesh.renderOrder = 12;
        grp.add(mesh);
        return { mesh, mat: m };
      };

      const addHexPrism = (radius, height, fillColor, fillOpacity, edgeColor, edgeOpacity, yPos) => {
        const cylGeo = this._trackGeo(new THREE.CylinderGeometry(radius, radius, height, 6, 1, true));
        const fillMat = this._trackMat(new THREE.MeshBasicMaterial({
          color: fillColor, transparent: true, opacity: fillOpacity,
          side: THREE.DoubleSide, depthWrite: false
        }));
        const fillMesh = new THREE.Mesh(cylGeo, fillMat);
        fillMesh.position.y = yPos || 0;
        fillMesh.frustumCulled = false;
        fillMesh.renderOrder = 10;
        grp.add(fillMesh);

        const edgeGeo = this._trackGeo(new THREE.EdgesGeometry(cylGeo));
        const edgeMat = this._trackMat(new THREE.LineBasicMaterial({
          color: edgeColor, transparent: true, opacity: edgeOpacity, depthWrite: false
        }));
        const edges = new THREE.LineSegments(edgeGeo, edgeMat);
        edges.position.y = yPos || 0;
        edges.frustumCulled = false;
        edges.renderOrder = 14;
        grp.add(edges);
        return { fillMesh, fillMat, edges, edgeMat };
      };

      if (oid === 'wall') {
        // Plant Cell Wall: Rigid hexagonal cellulose prism outline (NEVER a sphere!)
        const outerHex = addHexPrism(R * 0.56, R * 0.22, 0x10b981, isCQ ? 0.14 : 0.16, 0x047857, 0.92, 0.02 * R);
        if (stepId === 'wal_1' || stepId === 'wal_4') {
          // Clearly distinguish outer rigid Cell Wall (emerald) vs inner Cell Membrane (cyan)
          const innerHex = addHexPrism(R * 0.44, R * 0.16, 0x06b6d4, isCQ ? 0.10 : 0.12, 0x0891b2, 0.90, 0.01 * R);
          this.fxAnimators.push((t) => {
            const p = 1 + 0.018 * Math.sin(t * 2.0);
            outerHex.edges.scale.set(p, 1, p);
            innerHex.edges.scale.set(1 / p, 1, 1 / p);
          });
        } else if (stepId === 'wal_2') {
          // Internal turgor pressure pushing outward from inside the plant cell
          const turgorHex = addHexPrism(R * 0.42, R * 0.15, 0x38bdf8, 0.24, 0x0284c7, 0.92, 0.01 * R);
          this.fxAnimators.push((t) => {
            const pulse = 0.94 + 0.12 * (0.5 + 0.5 * Math.sin(t * 2.8));
            turgorHex.fillMesh.scale.set(pulse, 1, pulse);
            turgorHex.edges.scale.set(pulse, 1, pulse);
          });
        } else if (stepId === 'wal_3') {
          // Rigid wall resisting internal pressure so the cell keeps its fixed shape
          const innerTurgor = addHexPrism(R * 0.43, R * 0.14, 0x38bdf8, 0.15, 0x0284c7, 0.72, 0.01 * R);
          this.fxAnimators.push((t) => {
            const push = 0.96 + 0.08 * Math.sin(t * 3.0);
            innerTurgor.edges.scale.set(push, 1, push);
            outerHex.edgeMat.opacity = 0.78 + 0.20 * Math.sin(t * 3.0);
          });
        }
      } else if (oid === 'nucleus') {
        // Genetic information: delicate double-helix DNA bead spiral inside the nuclear region
        const helixGrp = new THREE.Group();
        const beadGeo = this._trackGeo(new THREE.SphereGeometry(R * 0.026, 8, 8));
        const matA = this._trackMat(new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.88 }));
        const matB = this._trackMat(new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.88 }));
        for (let i = 0; i < 10; i++) {
          const frac = (i / 9) - 0.5;
          const ang = frac * Math.PI * 2.4;
          const y = frac * R * 0.44;
          const rad = R * 0.11;
          const b1 = new THREE.Mesh(beadGeo, matA);
          b1.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
          b1.renderOrder = 14;
          helixGrp.add(b1);
          const b2 = new THREE.Mesh(beadGeo, matB);
          b2.position.set(-Math.cos(ang) * rad, y, -Math.sin(ang) * rad);
          b2.renderOrder = 14;
          helixGrp.add(b2);
        }
        helixGrp.position.y = R * 0.04;
        grp.add(helixGrp);
        const ring = addRing(R * 0.48, R * 0.012, 0xa855f7, 0.42, Math.PI / 2, 0, 0, 0);
        this.fxAnimators.push((t) => {
          helixGrp.rotation.y = t * 0.9;
          ring.mesh.scale.setScalar(1 + 0.03 * Math.sin(t * 2.2));
        });
      } else if (oid === 'mitochondria') {
        // Aerobic respiration & ATP energy release: warm golden concentric energy waves
        const r1 = addRing(R * 0.42, R * 0.015, 0xf59e0b, 0.65, Math.PI / 2, 0, 0, 0.03 * R);
        const r2 = addRing(R * 0.56, R * 0.011, 0xf97316, 0.42, Math.PI / 2, 0, 0, 0.03 * R);
        this.fxAnimators.push((t) => {
          const u1 = (t * 0.55) % 1;
          const u2 = (t * 0.55 + 0.5) % 1;
          r1.mesh.scale.setScalar(0.82 + u1 * 0.36);
          r1.mat.opacity = 0.68 * (1 - u1);
          r2.mesh.scale.setScalar(0.82 + u2 * 0.36);
          r2.mat.opacity = 0.58 * (1 - u2);
        });
      } else if (oid === 'chloroplast') {
        // Photosynthesis: golden sunbeam rays (Step 1) + emerald chlorophyll reaction halo
        const ring = addRing(R * 0.50, R * 0.014, 0x10b981, 0.58, Math.PI / 2, 0, 0, 0.02 * R);
        if (stepId === 'chl_1') {
          const rayGeo = this._trackGeo(new THREE.CylinderGeometry(R * 0.014, R * 0.038, R * 0.65, 8));
          const rayMat = this._trackMat(new THREE.MeshBasicMaterial({
            color: 0xfacc15, transparent: true, opacity: 0.36, depthWrite: false
          }));
          [-0.18, 0, 0.18].forEach((ox) => {
            const ray = new THREE.Mesh(rayGeo, rayMat);
            ray.position.set(ox * R, R * 0.46, 0.04 * R);
            ray.rotation.z = 0.22;
            ray.renderOrder = 13;
            grp.add(ray);
          });
          this.fxAnimators.push((t) => {
            rayMat.opacity = 0.26 + 0.16 * (0.5 + 0.5 * Math.sin(t * 3.0));
          });
        }
        this.fxAnimators.push((t) => {
          ring.mesh.scale.setScalar(1 + 0.04 * Math.sin(t * 2.2));
        });
      } else if (oid === 'membrane') {
        // Selective permeability: clean dual phospholipid boundary rings
        const outer = addRing(R * 0.54, R * 0.014, 0x06b6d4, 0.68, Math.PI / 2, 0, 0, 0.02 * R);
        const inner = addRing(R * 0.46, R * 0.012, 0x6366f1, 0.52, Math.PI / 2, 0, 0, 0.02 * R);
        this.fxAnimators.push((t) => {
          const s = 1 + 0.025 * Math.sin(t * 2.0);
          outer.mesh.scale.setScalar(s);
          inner.mesh.scale.setScalar(1 / s);
        });
      } else if (oid === 'vacuole') {
        // Water storage & turgor: aqua water contour ring + gentle water droplets
        const ring = addRing(R * 0.50, R * 0.016, 0x0ea5e9, 0.62, Math.PI / 2, 0, 0, 0.02 * R);
        const dropGeo = this._trackGeo(new THREE.SphereGeometry(R * 0.032, 10, 10));
        const dropMat = this._trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82 }));
        const drops = [];
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2;
          const d = new THREE.Mesh(dropGeo, dropMat);
          d.position.set(Math.cos(ang) * R * 0.34, 0.05 * R, Math.sin(ang) * R * 0.34);
          d.renderOrder = 14;
          grp.add(d);
          drops.push({ mesh: d, ang });
        }
        this.fxAnimators.push((t) => {
          const turgor = 0.95 + 0.09 * (0.5 + 0.5 * Math.sin(t * 2.2));
          ring.mesh.scale.setScalar(turgor);
          drops.forEach((d, idx) => {
            const rad = R * (0.28 + 0.08 * (0.5 + 0.5 * Math.sin(t * 2.2 + idx)));
            d.mesh.position.set(Math.cos(d.ang) * rad, 0.05 * R, Math.sin(d.ang) * rad);
          });
        });
      } else if (oid === 'cytoplasm') {
        // Gel reaction medium: gentle circulating reactant/product micro-spheres
        const ring = addRing(R * 0.48, R * 0.011, 0x14b8a6, 0.45, Math.PI / 2, 0, 0, 0.02 * R);
        const orbGeo = this._trackGeo(new THREE.SphereGeometry(R * 0.030, 10, 10));
        const colors = [0x0284c7, 0xd97706, 0x10b981, 0x9333ea];
        const orbs = colors.map((c, idx) => {
          const m = this._trackMat(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.86 }));
          const mesh = new THREE.Mesh(orbGeo, m);
          mesh.renderOrder = 14;
          grp.add(mesh);
          return { mesh, offset: (idx / colors.length) * Math.PI * 2 };
        });
        this.fxAnimators.push((t) => {
          ring.mesh.rotation.z = t * 0.35;
          orbs.forEach((o, idx) => {
            const a = t * 0.85 + o.offset;
            const rad = R * (0.28 + 0.08 * Math.sin(t * 1.4 + idx));
            o.mesh.position.set(Math.cos(a) * rad, 0.06 * R * Math.sin(a * 2), Math.sin(a) * rad);
          });
        });
      } else if (oid === 'golgi') {
        // Packaging & vesicle transport: budding golden & emerald secretory vesicles
        const vesGeo = this._trackGeo(new THREE.SphereGeometry(R * 0.042, 12, 12));
        const vesMat = this._trackMat(new THREE.MeshBasicMaterial({
          color: stepId === 'gol_4' ? 0x10b981 : 0xf59e0b, transparent: true, opacity: 0.88
        }));
        const vesicles = [-0.45, 0, 0.45].map((phase) => {
          const v = new THREE.Mesh(vesGeo, vesMat);
          v.renderOrder = 15;
          grp.add(v);
          return { mesh: v, phase };
        });
        this.fxAnimators.push((t) => {
          vesicles.forEach((v, idx) => {
            const u = ((t * 0.42 + idx * 0.33) % 1);
            v.mesh.position.set((-0.55 + u * 1.1) * R, (0.06 + 0.10 * Math.sin(u * Math.PI)) * R, 0.14 * R);
            v.mesh.scale.setScalar(0.75 + 0.35 * Math.sin(u * Math.PI));
          });
        });
      } else if (oid === 'er') {
        // Protein/lipid channel transport: parallel curved channel arcs + ribosome beads on Rough ER
        const arc1 = addRing(R * 0.46, R * 0.013, 0x3b82f6, 0.62, Math.PI / 2, 0, 0, 0.03 * R);
        const arc2 = addRing(R * 0.36, R * 0.011, 0x6366f1, 0.50, Math.PI / 2, 0, 0, 0.03 * R);
        if (stepId === 'er_2' || stepId === 'er_3') {
          const riboGeo = this._trackGeo(new THREE.SphereGeometry(R * 0.022, 8, 8));
          const riboMat = this._trackMat(new THREE.MeshBasicMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.92 }));
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            const rb = new THREE.Mesh(riboGeo, riboMat);
            rb.position.set(Math.cos(a) * R * 0.46, 0.04 * R, Math.sin(a) * R * 0.46);
            rb.renderOrder = 15;
            grp.add(rb);
          }
        }
        this.fxAnimators.push((t) => {
          arc1.mesh.rotation.z = t * 0.45;
          arc2.mesh.rotation.z = -t * 0.45;
        });
      } else if (oid === 'lysosome') {
        // Controlled enzymatic breakdown & recycling: protective ring + breaking/recycled units
        const ring = addRing(R * 0.48, R * 0.015, 0xc026d3, 0.68, Math.PI / 2, 0, 0, 0.02 * R);
        const pGeo = this._trackGeo(new THREE.SphereGeometry(R * 0.028, 8, 8));
        const pMat = this._trackMat(new THREE.MeshBasicMaterial({
          color: stepId === 'lys_4' ? 0x10b981 : 0xd946ef, transparent: true, opacity: 0.88
        }));
        const units = [];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const uMesh = new THREE.Mesh(pGeo, pMat);
          uMesh.renderOrder = 14;
          grp.add(uMesh);
          units.push({ mesh: uMesh, ang: a });
        }
        this.fxAnimators.push((t) => {
          ring.mesh.scale.setScalar(1 + 0.03 * Math.sin(t * 2.5));
          const spread = (stepId === 'lys_3' || stepId === 'lys_4') ? (0.14 + 0.28 * ((t * 0.5) % 1)) : 0.22;
          units.forEach((u) => {
            u.mesh.position.set(Math.cos(u.ang) * R * spread, 0.04 * R, Math.sin(u.ang) * R * spread);
          });
        });
      } else if (oid === 'centrioles') {
        // Microtubule & spindle fibre organisation: crisp radiating spindle rods
        const rodGeo = this._trackGeo(new THREE.CylinderGeometry(R * 0.011, R * 0.011, R * 0.72, 8));
        const rodMat = this._trackMat(new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.75, depthWrite: false }));
        const angles = [-0.55, -0.25, 0.25, 0.55];
        angles.forEach((ang) => {
          const rod = new THREE.Mesh(rodGeo, rodMat);
          rod.rotation.z = Math.PI / 2 + ang;
          rod.position.y = 0.03 * R;
          rod.renderOrder = 13;
          grp.add(rod);
        });
        this.fxAnimators.push((t) => {
          rodMat.opacity = 0.55 + 0.28 * (0.5 + 0.5 * Math.sin(t * 2.6));
        });
      }

      if (grp.children.length > 0) {
        this.pulseMesh = grp;
        this.fxGroup.add(grp);
      }
    }

    start(opts) {
      this.stop();
      const THREE = global.THREE;
      if (!THREE || !opts || !SUPPORTED_ORGANELLES.has(opts.organelleId) || !opts.mountParent) return false;

      this.organelleId = opts.organelleId;
      this.mountParent = opts.mountParent;
      this.radius = Math.max(0.12, Math.min(2.2, Number(opts.radius) || 0.55));
      this.mode = opts.mode === 'auto' ? 'auto' : 'guided'; // Guided Mode DEFAULT!
      this.currentStepIdx = 0;
      this.stepElapsed = 0;
      this.active = true;
      this.paused = false;

      const group = new THREE.Group();
      group.name = `ARSelNel_LivingCellGuided_${this.organelleId}`;
      if (opts.centerLocal) group.position.copy(opts.centerLocal);
      this.fxGroup = group;
      this.mountParent.add(group);

      this._rebuildStepScene();
      this._emitStep();
      this._emitState();
      return true;
    }

    _rebuildStepScene() {
      this._clearStepObjects();
      const THREE = global.THREE;
      const sb = STORYBOARDS[this.organelleId];
      if (!THREE || !sb || !this.fxGroup) return;
      const step = sb.steps[this.currentStepIdx];
      if (!step || !step.scene) return;

      const R = this.radius;
      const lang = getLang();
      const sc = step.scene;
      const isCQ = this.context === 'cellquest';

      // 1. Organelle-specific scientific 3D visual effect (replaces generic faint sphere/wireframe)
      if (sc.highlight) {
        this._buildOrganelleEffect(THREE, step, R, isCQ);
      }

      // 2. Meaningful directional arrows showing exact biological flow
      const clampCoord = (v, limit) => (isCQ ? Math.max(-limit, Math.min(limit, v)) : v);
      (sc.arrows || []).forEach((a) => {
        const from = new THREE.Vector3(clampCoord(a.from[0], 0.92) * R, clampCoord(a.from[1], 0.80) * R, a.from[2] * R);
        const to = new THREE.Vector3(clampCoord(a.to[0], 0.92) * R, clampCoord(a.to[1], 0.80) * R, a.to[2] * R);
        const dir = new THREE.Vector3().subVectors(to, from);
        const len = Math.max(0.05, dir.length());
        dir.normalize();
        if (isCQ) {
          // High-visibility sleek 3D arrow (Cylinder shaft + Cone head) tracked for 0 GPU leak
          const headLen = Math.min(len * 0.34, R * 0.20);
          const shaftLen = Math.max(0.02, len - headLen);
          const arrowGrp = new THREE.Group();
          arrowGrp.position.copy(from);
          const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          arrowGrp.quaternion.copy(quat);

          const mat = this._trackMat(new THREE.MeshBasicMaterial({
            color: a.color || 0x22d3ee,
            transparent: true,
            opacity: 0.92,
            depthTest: false,
            depthWrite: false
          }));
          const shaftGeo = this._trackGeo(new THREE.CylinderGeometry(R * 0.020, R * 0.020, shaftLen, 10));
          const shaft = new THREE.Mesh(shaftGeo, mat);
          shaft.position.y = shaftLen * 0.5;
          shaft.renderOrder = 18;
          shaft.frustumCulled = false;
          arrowGrp.add(shaft);

          const headGeo = this._trackGeo(new THREE.ConeGeometry(R * 0.065, headLen, 12));
          const head = new THREE.Mesh(headGeo, mat);
          head.position.y = shaftLen + headLen * 0.5;
          head.renderOrder = 19;
          head.frustumCulled = false;
          arrowGrp.add(head);

          this.fxGroup.add(arrowGrp);
          const baseFrom = from.clone();
          const pulseDir = dir.clone();
          this.fxAnimators.push((t) => {
            const wave = Math.sin(t * 3.0) * R * 0.035;
            arrowGrp.position.copy(baseFrom).addScaledVector(pulseDir, wave);
          });
        } else {
          const arrow = new THREE.ArrowHelper(dir, from, len, a.color || 0x22d3ee, Math.min(len * 0.28, R * 0.22), R * 0.14);
          arrow.traverse((ch) => {
            if (ch.geometry) this._trackGeo(ch.geometry);
            if (ch.material) this._trackMat(ch.material);
          });
          this.fxGroup.add(arrow);
        }
      });

      // 3. Static high-contrast 3D structure / substance labels (proportional to organelle radius)
      const spriteScale = isCQ ? Math.max(0.11, R * 0.34) : Math.max(0.085, R * 0.25);
      const placedStatic = [];
      (sc.labels || []).forEach((lb) => {
        const txt = (lang === 'en' && lb.enText) ? lb.enText : lb.text;
        const sp = createLabeledSprite(THREE, txt, lb.bg, spriteScale, (t) => this._trackTex(t), (m) => this._trackMat(m), isCQ);
        let lx = clampCoord(lb.pos[0], 0.88) * R;
        let ly = clampCoord(lb.pos[1], 0.82) * R;
        const lz = lb.pos[2] * R;
        if (isCQ) {
          // Keep static labels clear of center-crossing movers & other static labels
          const hasCenterMover = (sc.movers || []).some((mv) => Math.abs((mv.from[1] + mv.to[1]) * 0.5) < 0.25);
          if (hasCenterMover && Math.abs(ly) < R * 0.24 && Math.abs(lx) < R * 0.36) {
            ly = R * 0.52;
          }
          for (let k = 0; k < placedStatic.length; k++) {
            const prev = placedStatic[k];
            if (Math.hypot(lx - prev.x, ly - prev.y) < R * 0.36) {
              ly += (ly >= prev.y ? R * 0.30 : -R * 0.30);
              ly = Math.max(-0.84 * R, Math.min(0.84 * R, ly));
            }
          }
          placedStatic.push({ x: lx, y: ly });
        }
        sp.position.set(lx, ly, lz);
        this.fxGroup.add(sp);
      });

      // 4. Moving labeled substance sprites (every moving object has a clear scientific label!)
      (sc.movers || []).forEach((mv, idx) => {
        const txt = (lang === 'en' && mv.enText) ? mv.enText : mv.text;
        const sp = createLabeledSprite(THREE, txt, mv.bg, spriteScale * (isCQ ? 0.90 : 0.92), (t) => this._trackTex(t), (m) => this._trackMat(m), isCQ);
        const fromV = new THREE.Vector3(clampCoord(mv.from[0], 0.90) * R, clampCoord(mv.from[1], 0.78) * R, mv.from[2] * R);
        const toV = new THREE.Vector3(clampCoord(mv.to[0], 0.90) * R, clampCoord(mv.to[1], 0.78) * R, mv.to[2] * R);
        sp.position.copy(fromV);
        this.fxGroup.add(sp);
        this.activeMovers.push({ sprite: sp, from: fromV, to: toV, bounce: !!mv.bounce, phaseOffset: idx * 0.28 });
      });

      this._updateMovers(0);
    }

    _updateMovers(t) {
      const reduced = prefersReducedMotion();
      for (let i = 0; i < this.activeMovers.length; i++) {
        const m = this.activeMovers[i];
        const rawU = reduced ? 0.55 : (((t * 0.36 + m.phaseOffset) % 1 + 1) % 1);
        const u = m.bounce ? Math.sin(rawU * Math.PI) : rawU;
        m.sprite.position.lerpVectors(m.from, m.to, u);
      }
      if (!reduced && this.fxAnimators && this.fxAnimators.length > 0) {
        for (let i = 0; i < this.fxAnimators.length; i++) {
          try { this.fxAnimators[i](t); } catch (_) {}
        }
      }
    }

    tick(dtSeconds) {
      if (!this.active || this.paused || !this.fxGroup) return false;
      const dt = Math.min(0.05, Math.max(0.004, Number(dtSeconds) || 0.016));
      this.stepElapsed += dt;
      this._updateMovers(this.stepElapsed);

      // In Auto Play mode, advance calmly after step.durationSec (5.5–6.5s)
      if (this.mode === 'auto') {
        const sb = STORYBOARDS[this.organelleId];
        const step = sb && sb.steps[this.currentStepIdx];
        const dur = (step && step.durationSec) || 6.0;
        if (this.stepElapsed >= dur) {
          if (this.currentStepIdx < sb.steps.length - 1) {
            this.goToStep(this.currentStepIdx + 1);
          } else {
            this.goToStep(0);
          }
        }
      }
      return true;
    }

    goToStep(index) {
      const sb = STORYBOARDS[this.organelleId];
      if (!this.active || !sb) return false;
      const clamped = Math.max(0, Math.min(sb.steps.length - 1, Number(index) || 0));
      this.stopSpeech();
      this.currentStepIdx = clamped;
      this.stepElapsed = 0;
      this._rebuildStepScene();
      this._emitStep();
      this._emitState();
      return true;
    }

    nextStep() {
      const sb = STORYBOARDS[this.organelleId];
      if (!this.active || !sb) return false;
      return this.goToStep(Math.min(sb.steps.length - 1, this.currentStepIdx + 1));
    }

    prevStep() {
      if (!this.active) return false;
      return this.goToStep(Math.max(0, this.currentStepIdx - 1));
    }

    setMode(nextMode) {
      this.mode = nextMode === 'auto' ? 'auto' : 'guided';
      this.stepElapsed = 0;
      this._emitState();
    }

    pause() {
      if (!this.active) return;
      this.paused = true;
      this.stopSpeech();
      this._emitState();
    }

    resume() {
      if (!this.active) return;
      this.paused = false;
      this._emitState();
    }

    replay() {
      if (!this.active) return;
      this.paused = false;
      this.goToStep(0);
    }

    speakCurrentStep() {
      if (!this.active || typeof global.speechSynthesis === 'undefined') return false;
      this.stopSpeech();
      const info = this.getCurrentStepInfo();
      if (!info) return false;
      const lang = getLang();
      const utter = new global.SpeechSynthesisUtterance(`${info.stepTitle}. ${info.coreText}`);
      utter.lang = lang === 'en' ? 'en-GB' : 'ms-MY';
      utter.rate = 0.95;
      this.ttsEnabled = true;
      utter.onend = () => { this.ttsEnabled = false; this._emitState(); };
      utter.onerror = () => { this.ttsEnabled = false; this._emitState(); };
      global.speechSynthesis.speak(utter);
      this._emitState();
      return true;
    }

    stopSpeech() {
      this.ttsEnabled = false;
      try {
        if (typeof global.speechSynthesis !== 'undefined') global.speechSynthesis.cancel();
      } catch (_) {}
    }

    stop() {
      this.stopSpeech();
      this._clearStepObjects();
      if (this.fxGroup && this.fxGroup.parent) {
        this.fxGroup.parent.remove(this.fxGroup);
      }
      this.fxGroup = null;
      this.mountParent = null;
      const wasActive = this.active;
      this.active = false;
      this.paused = false;
      this.organelleId = null;
      this.currentStepIdx = 0;
      if (wasActive) this._emitState();
    }

    getCurrentStepInfo() {
      const sb = STORYBOARDS[this.organelleId];
      if (!sb) return null;
      const step = sb.steps[this.currentStepIdx] || sb.steps[0];
      const lang = getLang();
      return {
        organelleId: this.organelleId,
        processName: sb.processName[lang] || sb.processName.ms,
        stepIndex: this.currentStepIdx,
        totalSteps: sb.steps.length,
        stepTitle: step.title[lang] || step.title.ms,
        coreText: step.core[lang] || step.core.ms,
        extraText: step.extra ? (step.extra[lang] || step.extra.ms) : null,
        equationText: step.equation ? (step.equation[lang] || step.equation.ms) : null,
        insetType: step.insetType || null,
        conceptualLabel: lang === 'en' ? 'Conceptual Visualisation' : 'Visualisasi Konseptual',
        stepText: `${this.currentStepIdx + 1}/${sb.steps.length} — ${step.title[lang] || step.title.ms}: ${step.core[lang] || step.core.ms}`
      };
    }

    getState() {
      const sb = STORYBOARDS[this.organelleId];
      return {
        active: this.active,
        mode: this.mode,
        paused: this.paused,
        ttsActive: this.ttsEnabled,
        organelleId: this.organelleId,
        stepIndex: this.currentStepIdx,
        totalSteps: sb ? sb.steps.length : 0,
        ownedGeometriesCount: this.ownedGeometries.length,
        ownedMaterialsCount: this.ownedMaterials.length,
        ownedTexturesCount: this.ownedTextures.length
      };
    }

    _emitStep() {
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
      if (this._langHandler) {
        global.removeEventListener('arselnel:language-changed', this._langHandler);
        global.removeEventListener('arselnel:langchange', this._langHandler);
      }
    }
  }

  global.ArLivingCellAnimator = ArLivingCellAnimator;
})(typeof window !== 'undefined' ? window : globalThis);
