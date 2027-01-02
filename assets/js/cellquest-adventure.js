/**
 * ==============================================================================
 * CellQuest AR Adventure — Misi Jelajah Dunia Sel
 * 3D Engine, Virtual Room Walkthrough, Interactive Stations & WebXR AR
 * ==============================================================================
 */

(function () {
  'use strict';

  // 1. DATA STESEN PEMBELAJARAN KSSM (DEFAULT / INITIAL SEED)
  const DEFAULT_STATIONS = [
    {
      id: 'stn-1-nucleus',
      number: 1,
      title: 'Nukleus',
      organelle: 'Nukleus',
      color: '#8b5cf6',
      colorHex: 0x8b5cf6,
      icon: '🧬',
      description: 'Nukleus merupakan pusat kawalan sel yang paling utama. Di dalamnya tersimpan asid deoksiribonukleik (DNA) yang membawa maklumat genetik bagi mengawal semua proses biologi dan sintesis protein sel.',
      question: 'Apakah fungsi utama nukleus?',
      options: [
        'A. Menghasilkan tenaga',
        'B. Mengawal aktiviti sel',
        'C. Menghasilkan makanan',
        'D. Melindungi dinding sel'
      ],
      correct: 1, // B
      explanation: 'Jawapan Tepat: B. Nukleus mengawal semua aktiviti sel. Menghasilkan tenaga dilakukan oleh mitokondrion, manakala menghasilkan makanan dilakukan oleh kloroplas melalui fotosintesis.',
      pos: { x: -7.5, z: 6, rotY: Math.PI / 2 }
    },
    {
      id: 'stn-2-membrane',
      number: 2,
      title: 'Membran Sel',
      organelle: 'Membran Sel',
      color: '#3b82f6',
      colorHex: 0x3b82f6,
      icon: '🛡️',
      description: 'Lapisan nipis dan fleksibel yang mengelilingi protoplasma sel. Membran ini bersifat telap memilih (separa telap) dan bertindak seperti pengawal keselamatan pintu gerbang sel.',
      question: 'Apakah fungsi membran sel?',
      options: [
        'A. Mengawal pergerakan bahan masuk dan keluar dari sel',
        'B. Menghasilkan cahaya',
        'C. Menyimpan klorofil',
        'D. Membina dinding sel'
      ],
      correct: 0, // A
      explanation: 'Jawapan Tepat: A. Membran sel mengawal pergerakan bahan masuk dan keluar dari sel supaya nutrien penting dapat diserap dan bahan kumuh dapat disingkirkan.',
      pos: { x: -7.5, z: 2, rotY: Math.PI / 2 }
    },
    {
      id: 'stn-3-cytoplasm',
      number: 3,
      title: 'Sitoplasma',
      organelle: 'Sitoplasma',
      color: '#eab308',
      colorHex: 0xeab308,
      icon: '💧',
      description: 'Bahan seperti jeli yang merangkumi ruang di antara membran sel dan membran nukleus. Mengandungi 70-80% air, ion terlarut, dan pelbagai enzim kimia penting.',
      question: 'Apakah sitoplasma?',
      options: [
        'A. Lapisan luar dinding sel',
        'B. Struktur yang mengandungi klorofil',
        'C. Bahan seperti jeli tempat banyak tindak balas kimia berlaku',
        'D. Bahagian yang menghasilkan cahaya'
      ],
      correct: 2, // C
      explanation: 'Jawapan Tepat: C. Sitoplasma ialah bahan seperti jeli di mana organel sel terapung dan merupakan medium berlakunya pelbagai tindak balas kimia serta metabolisme sel.',
      pos: { x: -7.5, z: -2, rotY: Math.PI / 2 }
    },
    {
      id: 'stn-4-mitochondria',
      number: 4,
      title: 'Mitokondrion',
      organelle: 'Mitokondrion',
      color: '#f97316',
      colorHex: 0xf97316,
      icon: '⚡',
      description: 'Organel berbentuk silinder bujur yang dikenali sebagai "Pusat Tenaga Sel". Mitokondrion mempunyai dua lapisan membran; membran dalamnya berlipat-lipat membentuk krista.',
      question: 'Apakah fungsi mitokondrion?',
      options: [
        'A. Mengawal pembahagian cahaya',
        'B. Menyimpan pigmen hijau',
        'C. Membentuk dinding sel',
        'D. Menjalankan respirasi sel untuk membebaskan tenaga'
      ],
      correct: 3, // D
      explanation: 'Jawapan Tepat: D. Mitokondrion menjalankan respirasi sel dengan menguraikan molekul glukosa dan oksigen untuk membebaskan tenaga kimia (ATP) bagi kegunaan sel hidup.',
      pos: { x: -7.5, z: -6, rotY: Math.PI / 2 }
    },
    {
      id: 'stn-5-chloroplast',
      number: 5,
      title: 'Kloroplas',
      organelle: 'Kloroplas',
      color: '#22c55e',
      colorHex: 0x22c55e,
      icon: '🌿',
      description: 'Organel hijau berbentuk cakera kanta cembung yang mengandungi pigmen klorofil. Hanya dijumpai pada sel tumbuhan hijau dan fitoplankton untuk fotosintesis.',
      question: 'Mengapakah kloroplas penting kepada sel tumbuhan?',
      options: [
        'A. Mengawal semua aktiviti sel',
        'B. Menjalankan fotosintesis',
        'C. Menghasilkan protein sahaja',
        'D. Mengawal pergerakan bahan'
      ],
      correct: 1, // B
      explanation: 'Jawapan Tepat: B. Kloroplas mengandungi pigmen hijau (klorofil) yang menyerap tenaga cahaya matahari untuk menjalankan proses fotosintesis bagi menghasilkan makanan (glukosa).',
      pos: { x: 7.5, z: -6, rotY: -Math.PI / 2 }
    },
    {
      id: 'stn-6-cellwall',
      number: 6,
      title: 'Dinding Sel',
      organelle: 'Dinding Sel',
      color: '#92400e',
      colorHex: 0x92400e,
      icon: '🧱',
      description: 'Lapisan tegar yang tebal di bahagian paling luar sel tumbuhan. Terbina daripada gentian selulosa yang kuat, telap sepenuhnya kepada air dan bahan larut.',
      question: 'Apakah fungsi dinding sel tumbuhan?',
      options: [
        'A. Memberikan sokongan dan mengekalkan bentuk sel',
        'B. Menghasilkan tenaga',
        'C. Mengawal aktiviti sel',
        'D. Menjalankan respirasi'
      ],
      correct: 0, // A
      explanation: 'Jawapan Tepat: A. Dinding sel memberikan kekuatan mekanikal, sokongan struktur, dan mengekalkan bentuk tetap pada sel tumbuhan serta melindunginya daripada pecah.',
      pos: { x: 7.5, z: -2, rotY: -Math.PI / 2 }
    },
    {
      id: 'stn-7-vacuole',
      number: 7,
      title: 'Vakuol',
      organelle: 'Vakuol',
      color: '#06b6d4',
      colorHex: 0x06b6d4,
      icon: '🫧',
      description: 'Kantung bermembran (tonoplas) yang besar dalam sel tumbuhan matang berisi cecair sap sel. Sel haiwan biasanya mempunyai vakuol kecil dan sementara atau tiada langsung.',
      question: 'Apakah fungsi utama vakuol besar dalam sel tumbuhan?',
      options: [
        'A. Menghasilkan cahaya',
        'B. Mengawal aktiviti sel',
        'C. Menyimpan sap sel dan membantu mengekalkan kesegahan sel',
        'D. Menghasilkan klorofil'
      ],
      correct: 2, // C
      explanation: 'Jawapan Tepat: C. Vakuol pusat menyimpan sap sel (air, mineral dan gula terlarut). Apabila vakuol penuh, ia mengenakan tekanan turgor untuk mengekalkan kesegahan sel tumbuhan.',
      pos: { x: 7.5, z: 2, rotY: -Math.PI / 2 }
    },
    {
      id: 'stn-8-comparison',
      number: 8,
      title: 'Sel Haiwan vs Sel Tumbuhan',
      organelle: 'Perbandingan Sel',
      color: '#ec4899',
      colorHex: 0xec4899,
      icon: '⚖️',
      description: 'Sel tumbuhan mempunyai dinding sel, kloroplas dan vakuol pusat besar dengan bentuk tetap. Sel haiwan tidak mempunyai dinding sel mahupun kloroplas, mempunyai vakuol kecil, dan bentuknya tidak tetap.',
      question: 'Antara berikut, struktur manakah terdapat pada sel tumbuhan biasa tetapi tiada pada sel haiwan?',
      options: [
        'A. Membran sel',
        'B. Sitoplasma',
        'C. Nukleus',
        'D. Dinding sel'
      ],
      correct: 3, // D
      explanation: 'Jawapan Tepat: D. Dinding sel dan kloroplas hanya terdapat pada sel tumbuhan biasa. Nukleus, membran sel, dan sitoplasma hadir pada kedua-dua sel haiwan dan sel tumbuhan.',
      pos: { x: 7.5, z: 6, rotY: -Math.PI / 2 }
    }
  ];

  // ============================================================================
  // PHASE 3.3: BILINGUAL HELPERS, 3D SIGN REGISTRY (GPU-SAFE) & TTS (ms-MY/en-GB)
  // ============================================================================
  const OPTION_IDS = ['option_a', 'option_b', 'option_c', 'option_d'];
  const dynamicSignRegistry = [];
  let disposedSignTexturesCount = 0;
  let signRefreshCount = 0;
  let ttsStopCount = 0;

  function advLang() {
    return (window.ArselnelI18n && typeof window.ArselnelI18n.getLang === 'function')
      ? window.ArselnelI18n.getLang()
      : 'ms';
  }

  function advT(key, fallback) {
    if (window.ArselnelI18n && typeof window.ArselnelI18n.t === 'function') {
      const v = window.ArselnelI18n.t(key);
      if (v && v !== key) return v;
    }
    return fallback;
  }

  function getLocalizedStation(stn) {
    if (!stn) return stn;
    const prefix = `adv.stn.${stn.id}`;
    const qId = `station_0${stn.number}_q01`;
    const correctOptionId = OPTION_IDS[stn.correct] || 'option_a';
    if (advLang() !== 'en') {
      return { ...stn, questionId: qId, optionIds: OPTION_IDS, correctOptionId };
    }
    return {
      ...stn,
      questionId: qId,
      optionIds: OPTION_IDS,
      correctOptionId,
      title: advT(`${prefix}.title`, stn.title),
      organelle: advT(`${prefix}.organelle`, stn.organelle),
      description: advT(`${prefix}.desc`, stn.description),
      question: advT(`${prefix}.q`, stn.question),
      options: [
        advT(`${prefix}.opt0`, stn.options[0]),
        advT(`${prefix}.opt1`, stn.options[1]),
        advT(`${prefix}.opt2`, stn.options[2]),
        advT(`${prefix}.opt3`, stn.options[3])
      ],
      explanation: advT(`${prefix}.exp`, stn.explanation)
    };
  }

  function registerDynamic3DSign(material, redrawCanvasFn) {
    if (!material || typeof redrawCanvasFn !== 'function') return;
    dynamicSignRegistry.push({ material, redrawCanvasFn });
  }

  function refreshAll3DSigns() {
    signRefreshCount++;
    dynamicSignRegistry.forEach((entry) => {
      if (!entry || !entry.material) return;
      try {
        const oldTex = entry.material.map;
        const nextCanvas = entry.redrawCanvasFn();
        const nextTex = initTextureForGPU(new THREE.CanvasTexture(nextCanvas));
        entry.material.map = nextTex;
        entry.material.needsUpdate = true;
        if (oldTex && typeof oldTex.dispose === 'function') {
          oldTex.dispose();
          disposedSignTexturesCount++;
        }
      } catch (e) {
        console.warn('[Phase 3.3] 3D sign texture refresh warning:', e);
      }
    });
  }

  function stopTTS() {
    ttsStopCount++;
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function speakExplanation(text) {
    if (!text || typeof window === 'undefined' || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance === 'undefined') {
      return false;
    }
    stopTTS();
    const lang = advLang();
    const targetBcp47 = lang === 'en' ? 'en-GB' : 'ms-MY';
    const targetPrefix = lang === 'en' ? 'en' : 'ms';
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    // If browser has voices loaded, ensure we only speak when a matching language voice exists (never wrong language)
    if (Array.isArray(voices) && voices.length > 0) {
      const exactVoice = voices.find((v) => (v.lang || '').toLowerCase() === targetBcp47.toLowerCase());
      const prefixVoice = voices.find((v) => (v.lang || '').toLowerCase().startsWith(targetPrefix));
      const chosen = exactVoice || prefixVoice;
      if (!chosen) {
        if (typeof alertToast === 'function') {
          alertToast(advT('adv.tts_unavailable', 'Voice for this language is unavailable on this device.'));
        }
        return false;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = chosen.lang || targetBcp47;
      utter.voice = chosen;
      utter.rate = 0.96;
      window.speechSynthesis.speak(utter);
      return true;
    }
    // Voices not populated yet (some mobile browsers): set explicit lang tag
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = targetBcp47;
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
    return true;
  }

  // 2. AUDIO SYNTHESIZER (WEB AUDIO API - ZERO ASSET DEPENDENCY)
  const SoundFX = {
    ctx: null,
    muted: false,
    init() {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) this.ctx = new AudioContext();
      } catch (_) {}
    },
    ensure() {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },
    playTone(freq, type = 'sine', duration = 0.2, gainVal = 0.15) {
      if (this.muted || !this.ctx) return;
      this.ensure();
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (_) {}
    },
    correct() {
      if (this.muted) return;
      this.playTone(523.25, 'triangle', 0.15, 0.2); // C5
      setTimeout(() => this.playTone(659.25, 'triangle', 0.15, 0.2), 100); // E5
      setTimeout(() => this.playTone(783.99, 'triangle', 0.25, 0.25), 200); // G5
      setTimeout(() => this.playTone(1046.50, 'triangle', 0.4, 0.3), 320); // C6
    },
    incorrect() {
      if (this.muted) return;
      this.playTone(311.13, 'sawtooth', 0.2, 0.15);
      setTimeout(() => this.playTone(277.18, 'sawtooth', 0.35, 0.15), 180);
    },
    interact() {
      if (this.muted) return;
      this.playTone(440, 'sine', 0.1, 0.1);
      setTimeout(() => this.playTone(880, 'sine', 0.12, 0.12), 80);
    },
    victory() {
      if (this.muted) return;
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 'triangle', 0.3, 0.25), idx * 120);
      });
    },
    powerUp() {
      if (this.muted) return;
      const notes = [392.00, 523.25, 659.25, 783.99, 1046.50];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 'sine', 0.15, 0.18), idx * 75);
      });
    },
    fanfare() {
      if (this.muted) return;
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 'triangle', 0.22, 0.2), idx * 90);
      });
    }
  };

  // 3. GAME STATE
  const State = {
    stations: JSON.parse(JSON.stringify(DEFAULT_STATIONS)),
    activeStationIndex: -1,
    nearbyStationIndex: -1,
    completedStations: new Set(),
    score: 0,
    startTime: Date.now(),
    timerInterval: null,
    durationSeconds: 0,
    attemptsCount: {},
    sessionId: 'cqa_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
    currentStationId: null,
    exploredOrganelles: new Set(),
    selectedAnswers: {},
    submittedAnswers: {},
    answerRecords: {},
    starsCollected: 0,
    isSubmittingQuiz: false,
    lastSavedAt: null,
    isPaused: false,
    isCompleted: false,
    mode: '3d', // '3d' | 'camera-ar' | 'ar'
    user: null,
    // Mod A: Secret Door & Cell Core Chamber State
    cellCoreActivated: false,
    cellCoreChamberUnlocked: false,
    nearCellCoreCrystal: false,
    nearSecretDoor: false,
    hasShownChamberWelcome: false,
    // Misi Akhir: Multi-Treasure Chest ARSELNel State (Fasa A.4: 3 Peti Bonus x 1 Soalan)
    treasureHuntUnlocked: false,
    treasureHuntActive: false,
    treasureHuntCompleted: false,
    treasureHuntBonusClaimed: false,
    treasureHuntCurrentChestIndex: 0, // 0 = Peti 1, 1 = Peti 2, 2 = Peti 3
    treasureHuntCompletedCount: 0,    // 0 / 3, 1 / 3, 2 / 3, 3 / 3
    treasureHuntChests: [
      {
        id: 1,
        slotNumber: 1,
        title: 'Peti Harta Karun 1',
        subtitle: 'Misi Bonus 1 / 3 • Barat Daya',
        azimuthDeg: 225,
        elevationDeg: -12,
        radius: 4.8,
        directionName: 'Barat Daya',
        completed: false,
        points: 100,
        question: {
          question: 'Organel manakah yang digelar sebagai "Pusat Tenaga Sel" kerana menjalankan respirasi sel untuk membebaskan molekul ATP?',
          options: [
            'Ribosom',
            'Mitokondrion',
            'Kloroplas',
            'Vakuol'
          ],
          correct: 1, // Mitokondrion
          explanation: 'Mitokondrion berfungsi menguraikan glukosa dan oksigen melalui respirasi sel untuk membebaskan tenaga kimia (ATP) bagi aktiviti sel hidup.'
        }
      },
      {
        id: 2,
        slotNumber: 2,
        title: 'Peti Harta Karun 2',
        subtitle: 'Misi Bonus 2 / 3 • Timur Laut',
        azimuthDeg: 45,
        elevationDeg: 14,
        radius: 5.6,
        directionName: 'Timur Laut',
        completed: false,
        points: 100,
        question: {
          question: 'Apakah perbezaan utama antara sel tumbuhan dan sel haiwan dari segi sokongan fizikal luar?',
          options: [
            'Sel tumbuhan mempunyai dinding sel selulosa tegap, manakala sel haiwan tiada.',
            'Sel haiwan mempunyai dinding selulosa, manakala sel tumbuhan hanya membran nipis.',
            'Sel tumbuhan tidak mempunyai nukleus.',
            'Sel haiwan mempunyai kloroplas besar.'
          ],
          correct: 0, // A
          explanation: 'Sel tumbuhan mempunyai dinding sel daripada gentian selulosa tegap yang mengekalkan bentuk dan memberikan sokongan mekanikal, manakala sel haiwan hanya mempunyai membran sel.'
        }
      },
      {
        id: 3,
        slotNumber: 3,
        title: 'Peti Harta Karun 3',
        subtitle: 'Misi Bonus 3 / 3 • Tenggara (Kemuncak)',
        azimuthDeg: 135,
        elevationDeg: -6,
        radius: 6.2,
        directionName: 'Tenggara',
        completed: false,
        points: 100,
        question: {
          question: 'Di manakah terletaknya asid deoksiribonukleik (DNA) yang mengawal semua sintesis protein dan pewarisan ciri dalam sel?',
          options: [
            'Di dalam vakuol',
            'Di dalam sitoplasma secara bebas',
            'Di dalam nukleus',
            'Pada membran sel'
          ],
          correct: 2, // C
          explanation: 'Nukleus mengandungi kromosom yang membawa DNA, bertindak sebagai pusat kawalan utama bagi semua proses biologi dan metabolisme sel.'
        }
      }
    ]
  };

  // 4. THREE.JS ENGINE COMPONENTS
  let scene, camera, renderer;
  let labEnvironmentGroup = null; // Group containing the full 3D lab room for AR scaling
  let player = {
    x: 0,
    y: 1.6, // Eye height
    z: 8.5, // Start near entrance door (z=8.5)
    rotY: 0, // In Three.js, rotY=0 looks down -Z towards room center (z=0) & exit door (z=-10.8)!
    pitch: 0,
    speed: 0.12,
    turnSpeed: 0.035,
    keys: { forward: false, backward: false, left: false, right: false }
  };
  let stationMeshes = [];
  let exitDoorMeshes = null;
  let animatedObjects = [];
  let reticleMesh = null;
  let xrSession = null;
  let xrRefSpace = null;
  let xrHitTestSource = null;

  // ------------------------------------------------------------------------------
  // REAL AUGMENTED REALITY (CAMERA PASSTHROUGH & 3D CELL OVERLAY) ENGINE STATE
  // ------------------------------------------------------------------------------
  let arObjectGroup = null;
  let arAnimalHolder = null;
  let arPlantHolder = null;
  let arMiniLabHolder = null;
  let arPickableObjects = [];
  const arState = {
    activeModel: 'animal', // 'animal' | 'plant' | 'minilab'
    selectedOrganelle: null,
    autoRotate: true,
    scale: 1.0,
    isPlaced: false
  };
  const arRaycaster = new THREE.Raycaster();
  const arPointer = new THREE.Vector2();

  // ==============================================================================
  // AR WORLD-LOCKED EXPLORATION SYSTEM — Stesen berasingan dalam dunia AR
  // ==============================================================================
  // Setiap stesen AR diletakkan pada sudut berbeza relatif kepada titik mula.
  // Dalam Mod Orientasi: sudut adalah relatif kepada arah hadapan kamera semasa sesi dimulakan.
  // Dalam Mod WebXR Spasial: koordinat dalam ruang XR sebenar.

  // Susun atur 8 stesen AR Orientasi Dunia — Fasa A.2 Jauhkan Stesen, Sebaran 360° & 3-Aras Ketinggian
  // 1. Jarak Sebenar Jauh (>= 4.0m): 4.5m hingga 10.0m merentasi 4 kuadran
  // 2. Sebaran 360° Penuh: Hadapan, Kanan, Belakang, Kiri merentasi semua sudut
  // 3. Tiga Aras Ketinggian: Rendah (0.3m-0.7m), Sederhana (1.2m-1.6m), Tinggi (2.2m-3.2m)
  const AR_WORLD_STATIONS = [
    { id: 'stn-1-nucleus',      slotNumber: 1, stationNumber: 1, markerId: 1, directionName: 'Kiri Hadapan',   stationKey: 'nucleus',      azimuthDeg: 325, angleDeg: 325, elevationDeg: -13, virtualHeight: 0.5, heightTier: 'Rendah',    radius: 4.5,  distanceTier: 'Dekat',       label: 'Nukleus',                      color: 0x8b5cf6, icon: '🧬' },
    { id: 'stn-2-membrane',     slotNumber: 2, stationNumber: 2, markerId: 4, directionName: 'Kanan Hadapan',  stationKey: 'membrane',     azimuthDeg: 40,  angleDeg: 40,  elevationDeg: 1,   virtualHeight: 1.6, heightTier: 'Sederhana', radius: 6.5,  distanceTier: 'Sederhana',   label: 'Membran Sel',                  color: 0x3b82f6, icon: '🛡️' },
    { id: 'stn-3-cytoplasm',    slotNumber: 3, stationNumber: 3, markerId: 6, directionName: 'Kiri',           stationKey: 'cytoplasm',    azimuthDeg: 270, angleDeg: 270, elevationDeg: -9,  virtualHeight: 0.3, heightTier: 'Rendah',    radius: 8.0,  distanceTier: 'Jauh',        label: 'Sitoplasma',                   color: 0xeab308, icon: '💧' },
    { id: 'stn-4-mitochondria', slotNumber: 4, stationNumber: 4, markerId: 0, directionName: 'Kanan Belakang', stationKey: 'mitochondria', azimuthDeg: 135, angleDeg: 135, elevationDeg: 5,   virtualHeight: 2.2, heightTier: 'Tinggi',    radius: 7.5,  distanceTier: 'Jauh',        label: 'Mitokondrion',                 color: 0xf97316, icon: '⚡' },
    { id: 'stn-5-chloroplast',  slotNumber: 5, stationNumber: 5, markerId: 5, directionName: 'Belakang',       stationKey: 'chloroplast',  azimuthDeg: 175, angleDeg: 175, elevationDeg: 10,  virtualHeight: 3.2, heightTier: 'Tinggi',    radius: 9.5,  distanceTier: 'Sangat Jauh', label: 'Kloroplas',                    color: 0x22c55e, icon: '🌿' },
    { id: 'stn-6-cellwall',     slotNumber: 6, stationNumber: 6, markerId: 3, directionName: 'Kanan',          stationKey: 'wall',         azimuthDeg: 95,  angleDeg: 95,  elevationDeg: -5,  virtualHeight: 0.7, heightTier: 'Rendah',    radius: 10.0, distanceTier: 'Sangat Jauh', label: 'Dinding Sel',                  color: 0x92400e, icon: '🧱' },
    { id: 'stn-7-vacuole',      slotNumber: 7, stationNumber: 7, markerId: 7, directionName: 'Kiri Belakang',  stationKey: 'vacuole',      azimuthDeg: 240, angleDeg: 240, elevationDeg: -3,  virtualHeight: 1.2, heightTier: 'Sederhana', radius: 5.5,  distanceTier: 'Sederhana',   label: 'Vakuol',                       color: 0x06b6d4, icon: '🫧' },
    { id: 'stn-8-comparison',   slotNumber: 8, stationNumber: 8, markerId: 2, directionName: 'Kiri Belakang',  stationKey: 'comparison',   azimuthDeg: 200, angleDeg: 200, elevationDeg: 10,  virtualHeight: 3.0, heightTier: 'Tinggi',    radius: 9.0,  distanceTier: 'Jauh',        label: 'Retikulum Endoplasma',         color: 0xec4899, icon: '⚖️' }
  ];

  // World-locked AR state — dikekalkan sepanjang sesi
  const arWorldState = {
    active: false,               // Adakah Mod Penerokaan Dunia AR aktif?
    subMode: 'orientation',      // 'orientation' (Mod C) | 'marker' (Mod B) | 'spatial' (Mod A)
    baseHeadingDeg: 0,           // Arah hadapan kalibrasi (dalam darjah sensor)
    baseSensorAzimuthDeg: 0,     // Azimut sensor rujukan semasa butang Kalibrasi ditekan
    baseSensorElevationDeg: 0,   // Elevasi sensor rujukan semasa butang Kalibrasi ditekan
    rawSensorAzimuthDeg: 0,      // Azimut mentah daripada kuaternion DeviceOrientation (terkompensasi orientasi skrin)
    rawSensorElevationDeg: 0,    // Elevasi mentah daripada kuaternion DeviceOrientation (terkompensasi orientasi skrin)
    smoothedSensorAzimuthDeg: null,
    smoothedSensorElevationDeg: null,
    screenOrientationAngle: 0,   // 0 (Portrait), 90 (Landscape Left), -90/270 (Landscape Right), 180 (Upside Down)
    currentHeadingDeg: 0,        // Azimut relatif semasa kamera (0°=Hadapan, 90°=Kanan, 180°=Belakang, 270°=Kiri)
    currentPitchDeg: 0,          // Elevasi relatif semasa kamera (-60° hingga +60° dalam darjah)
    manualYawDeg: 0,             // Kawalan pusing manual / duduk (darjah)
    manualPitchDeg: 0,           // Kawalan dongak manual (darjah)
    hasCalibrated: false,        // Sudahkah pengguna kalibrasi arah?
    sensorReceived: false,       // Adakah peristiwa DeviceOrientation sebenar diterima?
    isSimulationFallback: false, // Label jujur jika sensor tiada (Mod Simulasi Manual)
    postureMode: 'seated',       // 'seated' (Duduk) | 'standing' (Berdiri)
    stationGroups: [],           // Array THREE.Group untuk setiap stesen dalam world space
    stationVisibility: new Array(8).fill(false),
    discoveredStations: new Set(), // Set stationNumber yang telah ditemui melalui kamera
    targetStationIdx: 0,         // Indeks stesen yang sedang diburu pada Smart Radar (Lalai: Stesen 1 Nukleus / auto-next)
    radarPanelExpanded: false,   // Lalai: Paparan ringkas (compact) di sebelah radar bulat; boleh dikembangkan (expanded)
    horizontalToleranceDeg: 14,  // Toleransi sudut mendatar (azimut ±14°) untuk penemuan stesen
    verticalToleranceDeg: 12,    // Toleransi sudut menegak (elevasi ±12°) untuk penemuan stesen
    activeStation: null,         // Stesen yang sedang dalam pandangan
    focusedStationIdx: -1,       // Indeks stesen yang sedang difokus/diperbesar
    focusedStationScale: 1.0,    // Skala zum pemeriksaan bagi stesen aktif
    compassEl: null,             // Elemen kompas/radar HTML
    smartRadarPanelEl: null,     // Panel navigasi Smart Radar / AR Organel Hunter
    detectedBanner: null,        // Banner "Stesen Ditemui!"
    trackingBannerEl: null,      // Banner status tracking & arahan pemulihan
    fovThresholdDeg: 36,         // Sudut pandang untuk stesen dianggap dalam medan pandangan kamera
    lastDetectedIdx: -1,         // Indeks stesen terakhir yang dikesan
    lastExitTargetUrl: null,     // URL destinasi apabila keluar ke CellQuest
    spatialOrigin: new THREE.Vector3(0, 0, -1.5), // Pusat ruang bagi Mod A (Spatial AR)
    spatialAnchors: [],          // Senarai WebXR XRAnchor jika disokong
    // Misi Akhir: Peti Harta Karun ARSELNel
    isTreasureHuntActive: false,
    treasureChestGroup: null,
    treasureChestConfig: {
      stationKey: 'treasure_chest',
      stationNumber: 99,
      slotNumber: 9,
      label: 'Peti ARSELNel',
      directionName: 'Kiri Hadapan',
      azimuthDeg: 330,
      elevationDeg: 8,
      radius: 5.0,
      icon: '🎁',
      color: 0xf59e0b
    },
    isChestLidOpen: false,
    chestLidPivot: null,
    chestLight: null,
    chestParticles: []
  };

  // Konfigurasi transform khusus mengikut model untuk Mod B (Marker AR)
  // Struktur: MarkerAnchor -> ModelOrientationGroup -> ModelScaleGroup -> GLBScene
  const MARKER_MODEL_CONFIG = {
    nucleus:      { scale: 0.19, offsetY: 0.15, rotCorrection: [0, 0, 0] },
    membrane:     { scale: 0.18, offsetY: 0.14, rotCorrection: [0, 0, 0] },
    cytoplasm:    { scale: 0.19, offsetY: 0.14, rotCorrection: [0, 0, 0] },
    mitochondria: { scale: 0.19, offsetY: 0.15, rotCorrection: [0, 0, 0] },
    chloroplast:  { scale: 0.19, offsetY: 0.14, rotCorrection: [0, 0, 0] },
    wall:         { scale: 0.19, offsetY: 0.15, rotCorrection: [0, 0, 0] },
    vacuole:      { scale: 0.19, offsetY: 0.15, rotCorrection: [0, 0, 0] },
    comparison:   { scale: 0.18, offsetY: 0.15, rotCorrection: [0, 0, 0] },
    animal:       { scale: 0.19, offsetY: 0.15, rotCorrection: [0, 0, 0] },
    plant:        { scale: 0.19, offsetY: 0.15, rotCorrection: [0, 0, 0] },
    er:           { scale: 0.18, offsetY: 0.15, rotCorrection: [0, 0, 0] }
  };

  // Marker AR (Mod B — iPad Safari 6DOF Fiducial Tracking) state
  const arMarkerState = {
    active: false,
    detector: null,
    posit: null,
    procCanvas: null,
    procCtx: null,
    markerSizeMeters: 0.14,      // 14cm fizikal saiz kad penanda
    anchors: [],                 // 8 THREE.Group (MarkerAnchor) yang dikemas kini dengan pose 6DOF marker
    trackedMap: {},              // markerId -> { lastSeen, pose, visible, error, confidence }
    activeMarkerIds: [],         // Senarai markerId yang sah pada frame semasa
    simulatedMarkerId: null,     // Untuk ujian makmal / simulasi kad pada desktop
    simulatedPoseOffset: { x: 0, y: 0, z: -0.65, rotY: 0, cardRotDeg: 0, tableTiltDeg: 55 },
    simulatedCornersMap: {},     // markerId -> 4 penjuru 2D untuk ujian POSIT penuh
    maxReprojError: 42,          // Had ralat unjuran semula POSIT untuk penapisan keyakinan
    gracePeriodMs: 340,          // Tempoh tangguh pendek supaya model tidak berkelip apabila hilang 1-2 frame
    lastDetectTime: 0
  };

  // DOM untuk AR Penerokaan Dunia
  const arWorldDOM = {};

  // KSSM Tingkatan 1 Bab 2 Organelle Facts & Biology Specifications
  const ORGANELLE_DATA = {
    nucleus: {
      stationNumber: 1,
      name: 'Nukleus',
      icon: '🧬',
      colorHex: 0x8b5cf6,
      color: '#8b5cf6',
      description: 'Pusat kawalan sel yang mengandungi bahan genetik (DNA). Mengawal semua proses dan aktiviti sel.',
      fact: 'Nukleus terdapat dalam kedua-dua sel haiwan dan sel tumbuhan.'
    },
    membrane: {
      stationNumber: 2,
      name: 'Membran Sel',
      icon: '🛡️',
      colorHex: 0x3b82f6,
      color: '#3b82f6',
      description: 'Lapisan luar separa telap yang mengawal pergerakan bahan masuk dan keluar dari sel.',
      fact: 'Membran sel bersifat telap memilih dan terdapat pada sel haiwan dan tumbuhan.'
    },
    cytoplasm: {
      stationNumber: 3,
      name: 'Sitoplasma',
      icon: '💧',
      colorHex: 0xeab308,
      color: '#eab308',
      description: 'Bahan seperti jeli yang mengisi ruang sel. Medium berlakunya tindak balas biokimia dan metabolisme sel.',
      fact: 'Semua organel sel terapung di dalam sitoplasma.'
    },
    mitochondria: {
      stationNumber: 4,
      name: 'Mitokondrion',
      icon: '⚡',
      colorHex: 0xf97316,
      color: '#f97316',
      description: 'Pusat penjanaan tenaga sel ("Powerhouse"). Menjalankan respirasi sel untuk membebaskan tenaga kimia (ATP).',
      fact: 'Bentuknya bujur dengan lipatan krista di dalamnya.'
    },
    chloroplast: {
      stationNumber: 5,
      name: 'Kloroplas',
      icon: '🌿',
      colorHex: 0x22c55e,
      color: '#22c55e',
      description: 'Mengandungi klorofil untuk menyerap tenaga cahaya matahari bagi menjalankan proses fotosintesis.',
      fact: 'Hanya terdapat pada sel tumbuhan hijau, TIDAK terdapat pada sel haiwan.'
    },
    wall: {
      stationNumber: 6,
      name: 'Dinding Sel',
      icon: '🧱',
      colorHex: 0x92400e,
      color: '#92400e',
      description: 'Lapisan tegar selulosa di bahagian paling luar sel tumbuhan yang memberikan sokongan, kekuatan dan bentuk tetap.',
      fact: 'Dinding sel telap sepenuhnya dan hanya wujud pada sel tumbuhan.'
    },
    vacuole: {
      stationNumber: 7,
      name: 'Vakuol',
      icon: '🫧',
      colorHex: 0x06b6d4,
      color: '#06b6d4',
      description: 'Kantung bermembran berisi cecair sap sel. Pada sel tumbuhan matang, vakuol bersaiz besar untuk mengekalkan kesegahan.',
      fact: 'Sel tumbuhan mempunyai vakuol pusat besar; sel haiwan mempunyai vakuol kecil dan sementara.'
    },
    centrioles: {
      stationNumber: 8,
      name: 'Sentriol',
      icon: '🧭',
      colorHex: 0xfacc15,
      color: '#facc15',
      description: 'Sepasang struktur silinder yang membantu pembentukan gentian gelendong semasa pembahagian sel haiwan.',
      fact: 'Hanya hadir dalam sel haiwan.'
    },
    lysosome: {
      stationNumber: 8,
      name: 'Lisosom',
      icon: '✨',
      colorHex: 0xec4899,
      color: '#ec4899',
      description: 'Vesikel mengandungi enzim pencernaan untuk menguraikan zarah makanan atau bahan sel usang.',
      fact: 'Bertindak sebagai sistem pelupusan sel haiwan.'
    },
    animal: {
      stationNumber: 8,
      name: 'Sel Haiwan',
      icon: '🐾',
      colorHex: 0x3b82f6,
      color: '#3b82f6',
      description: 'Sel haiwan mempunyai membran sel, sitoplasma, nukleus dan mitokondrion. Ia tidak mempunyai dinding sel mahupun kloroplas, menyebabkan bentuknya tidak tetap.',
      fact: 'Sel haiwan mempunyai sentriol tetapi tiada vakuol pusat yang besar.'
    },
    plant: {
      stationNumber: 6,
      name: 'Sel Tumbuhan',
      icon: '🌿',
      colorHex: 0x22c55e,
      color: '#22c55e',
      description: 'Sel tumbuhan mempunyai dinding sel selulosa yang tegar, kloroplas untuk fotosintesis, dan vakuol pusat yang besar untuk mengekalkan kesegahan sel.',
      fact: 'Bentuk sel tumbuhan adalah tetap kerana disokong oleh dinding sel.'
    },
    comparison: {
      stationNumber: 8,
      name: 'Retikulum Endoplasma & Perbandingan Sel',
      icon: '⚖️',
      colorHex: 0xec4899,
      color: '#ec4899',
      description: 'Stesen 8 menggabungkan rangkaian membran Retikulum Endoplasma serta perbandingan struktur penuh Sel Haiwan dan Sel Tumbuhan.',
      fact: 'Sel tumbuhan mempunyai dinding sel, kloroplas dan vakuol besar; sel haiwan tiada dinding sel atau kloroplas.'
    },
    er: {
      stationNumber: 8,
      name: 'Retikulum Endoplasma',
      icon: '🧬',
      colorHex: 0x38bdf8,
      color: '#38bdf8',
      description: 'Rangkaian membran berlipat yang bersambung dengan membran nukleus untuk mengangkut protein dan mensintesis lipid.',
      fact: 'Hadir dalam kedua-dua sel haiwan dan sel tumbuhan.'
    }
  };

  const ANIMAL_MESH_MAP = {
    CellBody_Inner: 'cytoplasm',
    CellBody_Outer: 'membrane',
    Centrioles_01: 'centrioles',
    Centrioles_02: 'centrioles',
    EndoplasmicReticulum: 'er',
    GolgiApparatus: 'golgi',
    Lysosome_01: 'lysosome',
    Lysosome_02: 'lysosome',
    Mitochondria_OuterMembrane: 'mitochondria',
    Mitochondrion: 'mitochondria',
    Nucleus: 'nucleus',
    Nucleus_Cutaway: 'nucleus',
    Nucleus_Inner: 'nucleus',
    Nucleus_Outer: 'nucleus',
    Sphere001: 'vacuole',
    'Sphere.001': 'vacuole'
  };

  const PLANT_HOTSPOTS = [
    { id: 'wall', pos: [1.32, 0.45, 0.82], radius: 0.28 },
    { id: 'membrane', pos: [1.18, 0.15, 0.72], radius: 0.24 },
    { id: 'vacuole', pos: [-0.05, 0.18, -0.05], radius: 0.44 },
    { id: 'nucleus', pos: [0.72, 0.36, -0.48], radius: 0.32 },
    { id: 'chloroplast', pos: [-0.82, 0.48, 0.65], radius: 0.28 },
    { id: 'chloroplast', pos: [-0.75, -0.35, -0.55], radius: 0.26 },
    { id: 'mitochondria', pos: [0.55, -0.32, 0.25], radius: 0.24 },
    { id: 'mitochondria', pos: [-0.60, -0.28, 0.20], radius: 0.22 },
    { id: 'cytoplasm', pos: [-0.58, 0.12, 0.58], radius: 0.26 }
  ];

  // Mobile Joystick & Touch Controls State
  const joystickState = {
    active: false,
    touchId: null,
    x: 0, // -1 (left) to +1 (right)
    y: 0  // -1 (backward) to +1 (forward)
  };
  const touchLookState = {
    active: false,
    touchId: null,
    prevX: 0,
    prevY: 0
  };

  // Camera & Device Orientation (Gyro) State
  let cameraStream = null;
  const gyroState = {
    supported: false,
    active: false,
    initialAlpha: null,
    alpha: 0,
    beta: 0,
    gamma: 0,
    baseRotY: 0
  };
  let arScaleMode = 'mini'; // 'mini' | 'room'

  // Modal 3D Organelle Preview Engine
  let previewScene = null;
  let previewCamera = null;
  let previewRenderer = null;
  let previewModelGroup = null;
  let previewAnimId = null;

  // DOM Elements
  const DOM = {};

  // ==============================================================================
  // INITIALIZATION & SETUP
  // ==============================================================================

  // ==============================================================================
  // PHASE 2.7: AUTO-SAVE, RESUME, VOLUNTARY RESTART & RECOVERY ENGINE
  // ==============================================================================
  const SAVE_SCHEMA_VERSION = 1;
  const SAVE_ACTIVITY_ID = 'cellquest-adventure-session';
  let saveIndicatorTimer = null;
  let pendingResumeSnapshot = null;
  let periodicSaveInterval = null;

  function getPersistenceUserKey() {
    if (State.user && State.user.id) return String(State.user.id);
    try {
      if (window.AuthGuard && typeof window.AuthGuard.getUser === 'function') {
        const u = window.AuthGuard.getUser();
        if (u && u.id) return String(u.id);
      }
    } catch (_) {}
    return 'guest';
  }

  function getLocalSaveKey(userKey) {
    return 'arselnel_cq_adventure_save_v1_' + (userKey || getPersistenceUserKey());
  }

  function showSaveStatusIndicator(stateType, text) {
    const pill = document.getElementById('cq-save-status-pill');
    const txt = document.getElementById('cq-save-status-text');
    if (!pill || !txt) return;
    pill.classList.remove('is-saving', 'is-local');
    if (stateType === 'saving') pill.classList.add('is-saving');
    else if (stateType === 'local') pill.classList.add('is-local');
    txt.textContent = text;
    pill.hidden = false;
    if (saveIndicatorTimer) clearTimeout(saveIndicatorTimer);
    if (stateType !== 'saving') {
      saveIndicatorTimer = setTimeout(() => {
        pill.hidden = true;
      }, 2600);
    }
  }

  function getStationByIdOrNumber(idOrNum) {
    if (!State.stations || !State.stations.length) return null;
    if (typeof idOrNum === 'string') {
      const byId = State.stations.find(s => s.id === idOrNum);
      if (byId) return byId;
    }
    const num = Number(idOrNum);
    if (Number.isFinite(num) && num > 0) {
      return State.stations.find(s => s.number === num) || null;
    }
    return null;
  }

  function buildAdventureSaveSnapshot() {
    const completedNumbers = Array.from(State.completedStations || []).sort((a, b) => a - b);
    const completedStationIds = completedNumbers
      .map(n => {
        const s = State.stations.find(st => st.number === n);
        return s ? s.id : ('stn-' + n);
      });
    const unlockedStationIds = State.stations.map(s => s.id);
    const activeStn = (State.activeStationIndex >= 0 && State.stations[State.activeStationIndex])
      ? State.stations[State.activeStationIndex]
      : (State.currentStationId ? getStationByIdOrNumber(State.currentStationId) : null);
    const nextUnfinished = State.stations.find(s => !State.completedStations.has(s.number)) || null;
    const currentStn = activeStn || nextUnfinished || null;
    const starsCollected = completedNumbers.length + (State.treasureHuntCompletedCount || 0);
    State.starsCollected = starsCollected;
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();
    State.lastSavedAt = nowIso;

    return {
      schemaVersion: SAVE_SCHEMA_VERSION,
      sessionId: State.sessionId,
      userKey: getPersistenceUserKey(),
      mode: State.mode || '3d',
      currentStationId: activeStn ? activeStn.id : (currentStn ? currentStn.id : null),
      currentStationNumber: activeStn ? activeStn.number : (currentStn ? currentStn.number : null),
      hasOpenStationModal: !!(DOM.stationModal && DOM.stationModal.classList.contains('open') && activeStn),
      currentQuestionId: activeStn ? activeStn.id : (currentStn ? currentStn.id : null),
      completedStationIds,
      completedStationNumbers: completedNumbers,
      unlockedStationIds,
      exploredOrganelles: Array.from(State.exploredOrganelles || []),
      selectedAnswers: { ...(State.selectedAnswers || {}) },
      submittedAnswers: { ...(State.submittedAnswers || {}) },
      answerRecords: JSON.parse(JSON.stringify(State.answerRecords || {})),
      starsCollected,
      score: Number(State.score) || 0,
      attemptsCount: { ...(State.attemptsCount || {}) },
      achievements: {
        cellCoreActivated: !!State.cellCoreActivated,
        cellCoreChamberUnlocked: !!State.cellCoreChamberUnlocked,
        treasureHuntUnlocked: !!State.treasureHuntUnlocked,
        treasureHuntCompleted: !!State.treasureHuntCompleted,
        treasureHuntCompletedCount: Number(State.treasureHuntCompletedCount) || 0
      },
      elapsedActiveSeconds: Number(State.durationSeconds) || 0,
      isCompleted: !!State.isCompleted,
      lastSavedAt: nowIso,
      lastSavedMs: nowMs
    };
  }

  function hasMeaningfulProgress(snap) {
    if (!snap || typeof snap !== 'object') return false;
    if (snap.isCompleted) return false;
    const done = Array.isArray(snap.completedStationIds) ? snap.completedStationIds.length : 0;
    const selCount = snap.selectedAnswers ? Object.keys(snap.selectedAnswers).length : 0;
    const subCount = snap.submittedAnswers ? Object.keys(snap.submittedAnswers).length : 0;
    const explored = Array.isArray(snap.exploredOrganelles) ? snap.exploredOrganelles.length : 0;
    return done > 0 || selCount > 0 || subCount > 0 || explored > 0 || (Number(snap.score) || 0) > 0 || !!snap.hasOpenStationModal;
  }

  function parseAndValidateSave(raw) {
    if (!raw) return null;
    try {
      const parsed = (typeof raw === 'string') ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== 'object') return null;
      if (Number(parsed.schemaVersion) !== SAVE_SCHEMA_VERSION) return null;
      if (!parsed.sessionId || !Array.isArray(parsed.completedStationIds)) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function readLocalAdventureSave() {
    try {
      const key = getLocalSaveKey();
      const raw = localStorage.getItem(key);
      const valid = parseAndValidateSave(raw);
      if (raw && !valid) {
        // Safely discard corrupted save payload
        localStorage.removeItem(key);
      }
      return valid;
    } catch (_) {
      return null;
    }
  }

  function clearActiveAdventureSave() {
    try {
      localStorage.removeItem(getLocalSaveKey());
    } catch (_) {}
    // Also mark cleared in Supabase if authenticated
    try {
      const isAuth = !!(window.AuthGuard && window.AuthGuard.getUser && window.AuthGuard.getUser() &&
        (window.AuthGuard.getUser().authProvider === 'supabase' || window.AuthGuard.getUser().authProvider === 'google'));
      if (isAuth && window.ARSupabase && typeof window.ARSupabase.saveProgress === 'function') {
        window.ARSupabase.saveProgress(SAVE_ACTIVITY_ID, 0, {
          schemaVersion: SAVE_SCHEMA_VERSION,
          sessionId: State.sessionId,
          cleared: true,
          lastSavedAt: new Date().toISOString(),
          lastSavedMs: Date.now()
        }).catch(() => {});
      }
    } catch (_) {}
  }

  function saveAdventureProgress(reason = 'auto', opts = {}) {
    const snap = buildAdventureSaveSnapshot();
    const quiet = !!opts.quiet;
    if (!quiet) showSaveStatusIndicator('saving', 'Menyimpan...');

    let localSaved = false;
    try {
      localStorage.setItem(getLocalSaveKey(), JSON.stringify(snap));
      localSaved = true;
    } catch (err) {
      console.warn('[CellQuestAdventure] localStorage save failed:', err);
    }

    const total = Math.max(1, State.stations.length);
    const pct = Math.round((snap.completedStationIds.length / total) * 100);

    // Sync to Supabase learning_progress (RLS per authenticated user_id) when authenticated
    let syncedCloud = false;
    try {
      const appUser = (window.AuthGuard && typeof window.AuthGuard.getUser === 'function') ? window.AuthGuard.getUser() : null;
      const isAuth = !!(appUser && (appUser.authProvider === 'supabase' || appUser.authProvider === 'google'));
      if (isAuth && window.ARSupabase && typeof window.ARSupabase.saveProgress === 'function' && navigator.onLine !== false) {
        syncedCloud = true;
        window.ARSupabase.saveProgress(SAVE_ACTIVITY_ID, pct, snap)
          .then(() => {
            if (!quiet) showSaveStatusIndicator('saved', 'Kemajuan disimpan');
          })
          .catch(() => {
            if (!quiet && localSaved) showSaveStatusIndicator('local', 'Disimpan pada peranti');
          });
      }
    } catch (_) {}

    if (!syncedCloud && localSaved && !quiet) {
      showSaveStatusIndicator('local', 'Disimpan pada peranti');
    }
    return { saved: localSaved, snapshot: snap, reason };
  }

  async function loadBestSavedAdventureSession() {
    let localSnap = readLocalAdventureSave();
    let remoteSnap = null;
    try {
      const appUser = (window.AuthGuard && typeof window.AuthGuard.getUser === 'function') ? window.AuthGuard.getUser() : null;
      const isAuth = !!(appUser && (appUser.authProvider === 'supabase' || appUser.authProvider === 'google'));
      if (isAuth && window.ARSupabase && window.ARSupabase.ready && navigator.onLine !== false) {
        const st = await window.ARSupabase.ready;
        if (st && st.client) {
          const { data: authData } = await st.client.auth.getUser();
          if (authData && authData.user && authData.user.id === appUser.id) {
            const { data } = await st.client
              .from('learning_progress')
              .select('result_data, updated_at')
              .eq('user_id', authData.user.id)
              .eq('activity_id', SAVE_ACTIVITY_ID)
              .maybeSingle();
            if (data && data.result_data && !data.result_data.cleared) {
              remoteSnap = parseAndValidateSave(data.result_data);
            }
          }
        }
      }
    } catch (_) {}

    // Never let stale data overwrite newer progress: pick strictly newer lastSavedMs
    let best = localSnap;
    if (remoteSnap && (!localSnap || (Number(remoteSnap.lastSavedMs) || 0) > (Number(localSnap.lastSavedMs) || 0))) {
      best = remoteSnap;
      try { localStorage.setItem(getLocalSaveKey(), JSON.stringify(best)); } catch (_) {}
    }
    return hasMeaningfulProgress(best) ? best : null;
  }

  function formatSavedRelativeTime(isoStr) {
    if (!isoStr) return 'Baru sahaja';
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoStr).getTime()) / 1000));
    if (diffSec < 60) return 'Baru sahaja';
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return mins + ' minit lalu';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + ' jam lalu';
    return new Date(isoStr).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' });
  }

  function showResumeAdventureModal(saved) {
    pendingResumeSnapshot = saved;
    const modal = document.getElementById('cq-resume-modal');
    if (!modal) return;
    const total = Math.max(1, State.stations.length);
    const doneCount = Array.isArray(saved.completedStationIds) ? saved.completedStationIds.length : 0;
    const pct = Math.round((doneCount / total) * 100);
    const curStn = getStationByIdOrNumber(saved.currentStationId || saved.currentStationNumber) ||
      State.stations.find(s => !saved.completedStationIds.includes(s.id)) ||
      State.stations[0];

    const elComp = document.getElementById('cq-resume-completed');
    const elPct = document.getElementById('cq-resume-percent');
    const elCurStn = document.getElementById('cq-resume-current-station');
    const elCurQ = document.getElementById('cq-resume-current-question');
    const elStars = document.getElementById('cq-resume-stars');
    const elSaved = document.getElementById('cq-resume-last-saved');

    if (elComp) elComp.textContent = doneCount + ' / ' + total;
    if (elPct) elPct.textContent = pct + '%';
    if (elCurStn) elCurStn.textContent = curStn ? ('Stesen ' + curStn.number + ': ' + curStn.title) : 'Stesen 1';
    if (elCurQ) elCurQ.textContent = curStn ? ('Soalan ' + curStn.number) : 'Soalan 1';
    if (elStars) elStars.textContent = '⭐ ' + (saved.starsCollected || doneCount) + ' • ' + (saved.score || 0) + ' Mata';
    if (elSaved) elSaved.textContent = formatSavedRelativeTime(saved.lastSavedAt);

    modal.classList.add('open');
  }

  function hideResumeAdventureModal() {
    const modal = document.getElementById('cq-resume-modal');
    if (modal) modal.classList.remove('open');
  }

  function applySavedProgressToState(saved) {
    if (!saved) return;
    State.sessionId = saved.sessionId || State.sessionId;
    // Normalize any legacy Mod B/C snapshot mode safely into Mod A ('3d') while preserving all progress
    State.mode = '3d';
    State.completedStations = new Set();
    const resolvedIds = Array.isArray(saved.completedStationIds) ? saved.completedStationIds : [];
    resolvedIds.forEach(sid => {
      const st = getStationByIdOrNumber(sid);
      if (st) State.completedStations.add(st.number);
    });
    if (Array.isArray(saved.completedStationNumbers)) {
      saved.completedStationNumbers.forEach(n => {
        if (Number.isFinite(Number(n))) State.completedStations.add(Number(n));
      });
    }
    State.score = Number(saved.score) || 0;
    State.starsCollected = Number(saved.starsCollected) || State.completedStations.size;
    State.durationSeconds = Number(saved.elapsedActiveSeconds) || 0;
    State.attemptsCount = { ...(saved.attemptsCount || {}) };
    State.exploredOrganelles = new Set(Array.isArray(saved.exploredOrganelles) ? saved.exploredOrganelles : []);
    State.selectedAnswers = { ...(saved.selectedAnswers || {}) };
    State.submittedAnswers = { ...(saved.submittedAnswers || {}) };
    State.answerRecords = JSON.parse(JSON.stringify(saved.answerRecords || {}));
    State.currentStationId = saved.currentStationId || null;
    State.isCompleted = !!saved.isCompleted;
    if (saved.achievements) {
      State.cellCoreActivated = !!saved.achievements.cellCoreActivated;
      State.cellCoreChamberUnlocked = !!saved.achievements.cellCoreChamberUnlocked;
      State.treasureHuntUnlocked = !!saved.achievements.treasureHuntUnlocked;
      State.treasureHuntCompleted = !!saved.achievements.treasureHuntCompleted;
      State.treasureHuntCompletedCount = Number(saved.achievements.treasureHuntCompletedCount) || 0;
    }

    // Re-apply visual station completions (mini badges + 3D beacons)
    buildMiniBadgeStrip();
    State.completedStations.forEach(num => {
      markStationCompleted(num, { silentSave: true });
    });
    if (State.completedStations.size >= 8) {
      unlockExitDoor();
    }
    updateHUD();
  }

  function resumeSavedAdventure(savedOverride) {
    const saved = savedOverride || pendingResumeSnapshot || readLocalAdventureSave();
    hideResumeAdventureModal();
    if (!saved) return false;

    applySavedProgressToState(saved);

    // Launch saved mode cleanly on user click gesture (camera/orientation safely initialized fresh)
    const targetMode = (saved.mode === 'camera-ar' || saved.mode === 'marker-ar') ? saved.mode : '3d';
    if (typeof closeScienceLabLobby === 'function') closeScienceLabLobby();
    launchMode(targetMode);

    // Restore exact active station / question (e.g., Question 6) with any unsubmitted selection intact!
    const targetStn = getStationByIdOrNumber(saved.currentStationId || saved.currentStationNumber);
    if (targetStn) {
      const idx = State.stations.findIndex(s => s.id === targetStn.id);
      if (idx >= 0) {
        const shouldOpen = !!saved.hasOpenStationModal || (saved.selectedAnswers && saved.selectedAnswers[targetStn.id] !== undefined) || !State.completedStations.has(targetStn.number);
        if (shouldOpen) {
          setTimeout(() => openStationModal(idx), 120);
        }
      }
    }
    saveAdventureProgress('resumed', { quiet: true });
    return true;
  }

  function openRestartConfirmDialog() {
    const modal = document.getElementById('cq-restart-confirm-modal');
    if (modal) modal.classList.add('open');
  }

  function closeRestartConfirmDialog() {
    const modal = document.getElementById('cq-restart-confirm-modal');
    if (modal) modal.classList.remove('open');
  }

  function bindAdventurePersistenceEvents() {
    const btnResume = document.getElementById('cq-btn-resume-adventure');
    const btnResumeRestart = document.getElementById('cq-btn-resume-restart');
    const btnConfirmRestart = document.getElementById('cq-btn-confirm-restart');
    const btnCancelRestart = document.getElementById('cq-btn-cancel-restart');

    if (btnResume) {
      btnResume.addEventListener('click', (e) => {
        e.stopPropagation();
        resumeSavedAdventure(pendingResumeSnapshot);
      });
    }
    if (btnResumeRestart) {
      btnResumeRestart.addEventListener('click', (e) => {
        e.stopPropagation();
        openRestartConfirmDialog();
      });
    }
    if (btnCancelRestart) {
      btnCancelRestart.addEventListener('click', (e) => {
        e.stopPropagation();
        closeRestartConfirmDialog();
      });
    }
    if (btnConfirmRestart) {
      btnConfirmRestart.addEventListener('click', (e) => {
        e.stopPropagation();
        closeRestartConfirmDialog();
        hideResumeAdventureModal();
        pendingResumeSnapshot = null;
        restartGame({ confirmed: true });
      });
    }

    // Mobile-reliable lifecycle auto-save (never rely on beforeunload alone!)
    window.addEventListener('pagehide', () => {
      if (hasMeaningfulProgress(buildAdventureSaveSnapshot())) {
        saveAdventureProgress('pagehide', { quiet: true });
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && hasMeaningfulProgress(buildAdventureSaveSnapshot())) {
        saveAdventureProgress('visibility_hidden', { quiet: true });
      }
    });
    window.addEventListener('online', () => {
      if (window.ARSupabase && typeof window.ARSupabase.retryPending === 'function') {
        window.ARSupabase.retryPending().catch(() => {});
      }
      if (hasMeaningfulProgress(buildAdventureSaveSnapshot())) {
        saveAdventureProgress('network_restored', { quiet: false });
      }
    });

    if (periodicSaveInterval) clearInterval(periodicSaveInterval);
    periodicSaveInterval = setInterval(() => {
      if (!State.isPaused && !State.isCompleted && hasMeaningfulProgress(buildAdventureSaveSnapshot())) {
        saveAdventureProgress('periodic', { quiet: true });
      }
    }, 15000);
  }

  async function init() {
    cacheDOM();
    SoundFX.init();
    bindEvents();
    bindAdventurePersistenceEvents();
    loadUser();
    await loadCMSStations();
    setupThree();
    buildLaboratoryRoom();
    buildStations();
    buildMiniBadgeStrip();
    initStationPreview();
    hideLoadingScreen();
    animate();

    bindModALifecycleHandlers();
    updateSensorDiagnosticsUI();

    // Check for an unfinished saved adventure session BEFORE starting fresh
    const savedSession = await loadBestSavedAdventureSession();

    // Check URL search params for direct mode launch (e.g. ?mode=lab3d, ?mode=3d, ?mode=how)
    const urlParams = new URLSearchParams(window.location.search);
    const modeParam = urlParams.get('mode');
    if (modeParam === 'how') {
      openHowToPlayDialog();
    } else if (modeParam === 'lab3d') {
      launchMode('3d');
      if (isIOSGesturePermissionRequired() && modAGyro.permissionState === 'prompt') {
        showDirectLab3DoFPermissionGate();
      } else if (modAGyro.supported) {
        initializeOrientation();
        modAGyro.enabled = true;
        modAGyro.active = true;
        bindModADeviceOrientationListenerOnce();
      }
    } else if (modeParam === '3d' || urlParams.get('from') === 'kotak') {
      launchMode('3d');
    } else {
      // Lobi Makmal Eksplorasi 3D Maya (Mod A sahaja — Zero Camera Request)
      openScienceLabLobby();
    }

    // Show Welcome-Back Resume Panel if unfinished saved progress exists (never auto-opens camera)
    if (savedSession) {
      showResumeAdventureModal(savedSession);
    }
  }

  function cacheDOM() {
    DOM.loadingScreen = document.getElementById('loading-screen');
    DOM.canvasContainer = document.getElementById('canvas-container');
    DOM.cameraFeed = document.getElementById('ar-camera-feed');
    DOM.hudModePill = document.getElementById('hud-mode-pill');
    DOM.hudModeIcon = document.getElementById('hud-mode-icon');
    DOM.hudModeText = document.getElementById('hud-mode-text');
    DOM.gyroResetBtn = document.getElementById('gyro-reset-btn');
    DOM.badgeCount = document.getElementById('hud-badge-count');
    DOM.score = document.getElementById('hud-score');
    DOM.timer = document.getElementById('hud-timer');
    DOM.badgeStrip = document.getElementById('hud-badge-strip');
    DOM.promptContainer = document.getElementById('prompt-container');
    DOM.promptTitle = document.getElementById('prompt-title');
    DOM.promptIcon = document.getElementById('prompt-icon');
    DOM.promptActionBtn = document.getElementById('prompt-action-btn');
    DOM.mobileInteractBtn = document.getElementById('mobile-interact-btn');
    DOM.soundToggleBtn = document.getElementById('sound-toggle-btn');
    DOM.soundIcon = document.getElementById('sound-icon');
    DOM.pauseBtn = document.getElementById('pause-btn');
    DOM.helpBtn = document.getElementById('help-btn');
    DOM.modeSelectBtn = document.getElementById('mode-select-btn');

    // Modals
    DOM.stationModal = document.getElementById('station-modal');
    DOM.stationNumberChip = document.getElementById('stn-number-chip');
    DOM.stationTitle = document.getElementById('stn-title');
    DOM.stationDesc = document.getElementById('stn-description');
    DOM.stnPreviewHost = document.getElementById('stn-preview-host');
    DOM.stnPreviewCanvas = document.getElementById('stn-preview-canvas');
    DOM.quizQuestion = document.getElementById('quiz-question');
    DOM.quizOptions = document.getElementById('quiz-options');
    DOM.quizFeedback = document.getElementById('quiz-feedback');
    DOM.quizModalActions = document.getElementById('quiz-modal-actions');
    DOM.closeStationBtn = document.getElementById('close-station-btn');

    // How to play dialog
    DOM.howToModal = document.getElementById('howto-modal');
    DOM.startPlayingBtn = document.getElementById('start-playing-btn');
    DOM.closeHowToBtn = document.getElementById('close-howto-btn');

    // Mode Selector Modal
    DOM.modeModal = document.getElementById('mode-modal');
    DOM.choose3dBtn = document.getElementById('choose-3d-btn');
    DOM.chooseCameraArBtn = document.getElementById('choose-camera-ar-btn');
    DOM.chooseWorldArBtn = document.getElementById('choose-world-ar-btn');
    DOM.chooseArBtn = document.getElementById('choose-ar-btn');
    DOM.closeModeBtn = document.getElementById('close-mode-btn');
    DOM.arScaleChooser = document.getElementById('ar-scale-chooser');
    DOM.scaleMiniBtn = document.getElementById('scale-mini-btn');
    DOM.scaleRoomBtn = document.getElementById('scale-room-btn');

    // Camera Fallback Modal
    DOM.cameraFallbackModal = document.getElementById('camera-fallback-modal');
    DOM.cameraFallbackTitle = document.getElementById('camera-fallback-title');
    DOM.cameraFallbackMsg = document.getElementById('camera-fallback-msg');
    DOM.retryCameraBtn = document.getElementById('retry-camera-btn');
    DOM.fallbackTo3dBtn = document.getElementById('fallback-to-3d-btn');

    // Victory Certificate Modal
    DOM.victoryModal = document.getElementById('victory-modal');
    DOM.certStudentName = document.getElementById('cert-student-name');
    DOM.certScore = document.getElementById('cert-score');
    DOM.certTime = document.getElementById('cert-time');
    DOM.certDate = document.getElementById('cert-date');
    DOM.downloadCertBtn = document.getElementById('download-cert-btn');
    DOM.restartGameBtn = document.getElementById('restart-game-btn');
    DOM.closeVictoryBtn = document.getElementById('close-victory-btn');

    // AR HUD Overlay & Interactive Controls
    DOM.arOverlay = document.getElementById('ar-overlay');
    DOM.arStatusBadge = document.getElementById('ar-status-badge');
    DOM.arBadgeIcon = document.getElementById('ar-badge-icon');
    DOM.arBadgeText = document.getElementById('ar-badge-text');
    DOM.arModelTabs = document.getElementById('ar-model-tabs');
    DOM.arBtnWorld = document.getElementById('ar-btn-world');
    DOM.arBtnMarker = document.getElementById('ar-btn-marker');
    DOM.arBtnAnimal = document.getElementById('ar-btn-animal');
    DOM.arBtnPlant = document.getElementById('ar-btn-plant');
    DOM.arBtnMinilab = document.getElementById('ar-btn-minilab');
    DOM.arAutorotateBtn = document.getElementById('ar-autorotate-btn');
    DOM.arResetViewBtn = document.getElementById('ar-reset-view-btn');
    DOM.arChangeModeBtn = document.getElementById('ar-change-mode-btn');
    DOM.arExitBtn = document.getElementById('ar-exit-btn');
    DOM.arHintBanner = document.getElementById('ar-hint-banner');
    DOM.arOrganelleStrip = document.getElementById('ar-organelle-strip');
    DOM.arOrganelleCard = document.getElementById('ar-organelle-card');
    DOM.arCardIcon = document.getElementById('ar-card-icon');
    DOM.arCardTitle = document.getElementById('ar-card-title');
    DOM.arCardBadge = document.getElementById('ar-card-badge');
    DOM.arCardDesc = document.getElementById('ar-card-desc');
    DOM.arCardQuizBtn = document.getElementById('ar-card-quiz-btn');
    DOM.arCardSpeechBtn = document.getElementById('ar-card-speech-btn');
    DOM.arCardFocusBtn = document.getElementById('ar-card-focus-btn');
    DOM.arCardCloseBtn = document.getElementById('ar-card-close-btn');

    // Spatial WebXR Tools
    DOM.arSpatialTools = document.getElementById('ar-spatial-tools');
    DOM.arPlaceBtn = document.getElementById('ar-place-btn');
    DOM.arSmallerBtn = document.getElementById('ar-smaller-btn');
    DOM.arLargerBtn = document.getElementById('ar-larger-btn');
    DOM.arRotateBtn = document.getElementById('ar-rotate-btn');
    DOM.arRepositionBtn = document.getElementById('ar-reposition-btn');

    // Mobile Virtual Joystick & Touch Zone
    DOM.virtualJoystick = document.getElementById('virtual-joystick');
    DOM.joystickBase = document.getElementById('joystick-base');
    DOM.joystickThumb = document.getElementById('joystick-thumb');
    DOM.touchZone = document.getElementById('touch-look-zone');
    DOM.crosshair = document.getElementById('crosshair');

    // Walkthrough HUD container
    DOM.walkthroughHud = document.getElementById('cq-walkthrough-hud');
    DOM.walkthroughBackBtn = document.getElementById('walkthrough-back-btn');

    // New AR HUD, Drawer & Window Controls
    DOM.arTopBar = document.getElementById('ar-topbar');
    DOM.arBackBtn = document.getElementById('ar-back-btn');
    DOM.arSoundBtn = document.getElementById('ar-sound-btn');
    DOM.arSoundIcon = document.getElementById('ar-sound-icon');
    DOM.arPauseBtn = document.getElementById('ar-pause-btn');
    DOM.arPauseIcon = document.getElementById('ar-pause-icon');
    DOM.arHelpBtn = document.getElementById('ar-help-btn');
    DOM.arHudScore = document.getElementById('ar-hud-score');
    DOM.arHudBadges = document.getElementById('ar-hud-badges');
    DOM.arHudTimer = document.getElementById('ar-hud-timer');
    DOM.arHudChestChip = document.getElementById('ar-hud-chest-chip');
    DOM.arHudChests = document.getElementById('ar-hud-chests');
    DOM.arSingleInstruction = document.getElementById('ar-single-instruction');
    DOM.arSingleInstructionText = document.getElementById('ar-single-instruction-text');
    DOM.arStationsToggle = document.getElementById('ar-stations-toggle');
    DOM.arStnDoneCount = document.getElementById('ar-stn-done-count');
    DOM.arRecenterBtn = document.getElementById('ar-recenter-btn');
    DOM.arRecenterText = document.getElementById('ar-recenter-text');
    DOM.arPostureBtn = document.getElementById('ar-posture-btn');
    DOM.arPostureIcon = document.getElementById('ar-posture-icon');
    DOM.arPostureText = document.getElementById('ar-posture-text');
    DOM.arPrintMarkersBtn = document.getElementById('ar-print-markers-btn');
    DOM.arStationsDrawer = document.getElementById('ar-stations-drawer');
    DOM.arDrawerCloseBtn = document.getElementById('ar-drawer-close-btn');
    DOM.arDrawerList = document.getElementById('ar-drawer-list');
    DOM.arCardMinimizeBtn = document.getElementById('ar-card-minimize-btn');
    DOM.arCardMinIcon = document.getElementById('ar-card-min-icon');
    DOM.arCardHeader = document.getElementById('ar-card-header');
    DOM.arCardBody = document.getElementById('ar-card-body');

    // Exit Confirmation Dialog (Bahagian 2)
    DOM.exitConfirmModal = document.getElementById('exit-confirm-modal');
    DOM.exitConfirmContinueBtn = document.getElementById('exit-confirm-continue-btn');
    DOM.exitConfirmLeaveBtn = document.getElementById('exit-confirm-leave-btn');
    DOM.exitConfirmKotakBtn = document.getElementById('exit-confirm-kotak-btn');
    DOM.hudReturnKotakBtn = document.getElementById('hud-return-kotak-btn');
    DOM.lobbyReturnKotakBtn = document.getElementById('lobby-return-kotak-btn');

    // Misi Akhir: Treasure Hunt ARSELNel Dialogs
    DOM.treasureHuntIntroModal = document.getElementById('treasure-hunt-intro-modal');
    DOM.startTreasureHuntBtn = document.getElementById('start-treasure-hunt-btn');
    DOM.closeTreasureIntroBtn = document.getElementById('close-treasure-intro-btn');
    DOM.treasureChestModal = document.getElementById('treasure-chest-modal');
    DOM.closeTreasureModalBtn = document.getElementById('close-treasure-modal-btn');
    DOM.tcChestBadge = document.getElementById('tc-chest-badge');
    DOM.tcVisualTitle = document.getElementById('tc-visual-title');
    DOM.tcQuestionProgress = document.getElementById('tc-question-progress');
    DOM.tcQuizQuestion = document.getElementById('tc-quiz-question');
    DOM.tcQuizOptions = document.getElementById('tc-quiz-options');
    DOM.tcQuizFeedback = document.getElementById('tc-quiz-feedback');
    DOM.tcModalActions = document.getElementById('tc-modal-actions');
    DOM.tcNextBtn = document.getElementById('tc-next-btn');
    DOM.tcNextBtnText = document.getElementById('tc-next-btn-text');
    DOM.treasureRewardModal = document.getElementById('treasure-reward-modal');
    DOM.trFinalScore = document.getElementById('tr-final-score');
    DOM.trFinalTime = document.getElementById('tr-final-time');
    DOM.trPrintBtn = document.getElementById('tr-print-btn');
    DOM.trReplayBtn = document.getElementById('tr-replay-btn');
    DOM.trExitBtn = document.getElementById('tr-exit-btn');

    // Lobi Makmal Sains & Galeri Pendidikan
    DOM.lobbyScreen = document.getElementById('cq-science-lobby');
    DOM.lobbyBackBtn = document.getElementById('lobby-back-btn');
    DOM.lobbyBtnModA = document.getElementById('lobby-btn-mod-a');
    DOM.lobbyBtnModB = document.getElementById('lobby-btn-mod-b');
    DOM.lobbyBtnModC = document.getElementById('lobby-btn-mod-c');
    DOM.lobbyPrintMarkersBtn = document.getElementById('lobby-print-markers-btn');
    DOM.lobbyUserName = document.getElementById('lobby-user-name');
    DOM.lobbyUserRole = document.getElementById('lobby-user-role');
    DOM.lobbyStatBadges = document.getElementById('lobby-stat-badges');
    DOM.lobbyBtnNotes = document.getElementById('lobby-btn-notes');
    DOM.lobbyBtnVideos = document.getElementById('lobby-btn-videos');
    DOM.galleryCards = document.querySelectorAll('.cq-gallery-card');
    DOM.galleryDetailModal = document.getElementById('gallery-detail-modal');
    DOM.closeGalleryDetailBtn = document.getElementById('close-gallery-detail-btn');
    DOM.galleryDetailCloseBtn = document.getElementById('gallery-detail-close-btn');
    DOM.galleryDetailTitle = document.getElementById('gallery-detail-title');
    DOM.galleryDetailSubtitle = document.getElementById('gallery-detail-subtitle');
    DOM.galleryDetailChip = document.getElementById('gallery-detail-chip');
    DOM.galleryDetailImg = document.getElementById('gallery-detail-img');
    DOM.galleryDetailNotes = document.getElementById('gallery-detail-notes');
    DOM.hud3dBackBtn = document.getElementById('hud-3d-back-btn');

    // Mod A: Misi Rahsia Makmal 3D & Kalibrasi & Crystal Victory
    DOM.lab3dStoryMissionModal = document.getElementById('lab3d-story-mission-modal');
    DOM.closeLab3dMissionBtn = document.getElementById('close-lab3d-mission-btn');
    DOM.lab3dMissionBackBtn = document.getElementById('lab3d-mission-back-btn');
    DOM.lab3dMissionStartBtn = document.getElementById('lab3d-mission-start-btn');
    DOM.lab3dCalibrationModal = document.getElementById('lab3d-calibration-modal');
    DOM.lab3dCalSensorBtn = document.getElementById('lab3d-cal-sensor-btn');
    DOM.lab3dCalTouchBtn = document.getElementById('lab3d-cal-touch-btn');
    DOM.lab3dCrystalVictoryModal = document.getElementById('lab3d-crystal-victory-modal');
    DOM.lab3dFinalScore = document.getElementById('lab3d-final-score');
    DOM.lab3dFinalStations = document.getElementById('lab3d-final-stations');
    DOM.lab3dFinalTime = document.getElementById('lab3d-final-time');
    DOM.lab3dExploreAgainBtn = document.getElementById('lab3d-explore-again-btn');
    DOM.lab3dReturnLobbyBtn = document.getElementById('lab3d-return-lobby-btn');

    // Misi AR Orientasi & Modal Cerita Pra-Permainan
    DOM.arStoryMissionModal = document.getElementById('ar-story-mission-modal');
    DOM.closeArMissionBtn = document.getElementById('close-ar-mission-btn');
    DOM.arMissionBackBtn = document.getElementById('ar-mission-back-btn');
    DOM.arMissionStartBtn = document.getElementById('ar-mission-start-btn');
    DOM.arMissionBanner = document.getElementById('ar-mission-banner');
    DOM.arMissionStatusText = document.getElementById('ar-mission-status-text');
  }

  function loadUser() {
    try {
      if (window.AuthGuard && typeof window.AuthGuard.getUser === 'function') {
        State.user = window.AuthGuard.getUser();
      } else if (window.ARSupabase && typeof window.ARSupabase.getUser === 'function') {
        State.user = window.ARSupabase.getUser();
      }
    } catch (_) {}
  }

  // Sync station configuration from Supabase if published
  async function loadCMSStations() {
    if (!window.ARSupabase || !window.ARSupabase.client) return;
    try {
      const { data, error } = await window.ARSupabase.client
        .from('cellquest_adventure_config')
        .select('*')
        .eq('is_active', true)
        .order('station_number', { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        data.forEach(item => {
          const idx = State.stations.findIndex(s => s.number === item.station_number || s.id === item.id);
          if (idx >= 0) {
            State.stations[idx].title = item.title || State.stations[idx].title;
            State.stations[idx].organelle = item.organelle || State.stations[idx].organelle;
            State.stations[idx].description = item.description || State.stations[idx].description;
            State.stations[idx].question = item.question_text || State.stations[idx].question;
            State.stations[idx].options = [item.option_a, item.option_b, item.option_c, item.option_d];
            const letterMap = { A: 0, B: 1, C: 2, D: 3 };
            State.stations[idx].correct = letterMap[item.correct_option] ?? State.stations[idx].correct;
            State.stations[idx].explanation = item.explanation || State.stations[idx].explanation;
            if (item.color) {
              State.stations[idx].color = item.color;
              State.stations[idx].colorHex = parseInt(item.color.replace('#', '0x'), 16);
            }
          }
        });
      }
    } catch (e) {
      console.warn('CMS station sync warning:', e);
    }
  }

  function hideLoadingScreen() {
    if (DOM.loadingScreen) {
      setTimeout(() => {
        DOM.loadingScreen.classList.add('done');
      }, 350);
    }
  }

  // ==============================================================================
  // THREE.JS SCENE SETUP
  // ==============================================================================

  function isIOSGesturePermissionRequired() {
    if (typeof window !== 'undefined' && window.__SIMULATE_IOS_SAFARI === true) {
      return true;
    }
    if (typeof DeviceOrientationEvent === 'undefined' || typeof DeviceOrientationEvent.requestPermission !== 'function') {
      return false;
    }
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
    const isIOSUA = /iPad|iPhone|iPod/i.test(ua) || (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isCoarseTouch = typeof window !== 'undefined' && (('ontouchstart' in window) || (navigator.maxTouchPoints > 0));
    return isIOSUA || isCoarseTouch;
  }

  // Mod A Gyroscope & Motion Look State (Fasa A.5 + 4E-E.1.1: Kuaternion 360° W3C, iOS Safari Permission & BFCache Lifecycle)
  const modAGyro = {
    supported: typeof window !== 'undefined' && 'DeviceOrientationEvent' in window,
    permissionState: (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function' && isIOSGesturePermissionRequired())
      ? 'prompt'
      : ((typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) ? 'not-required' : 'unsupported'),
    enabled: false,
    active: false,
    sensorReceived: false,
    lastEventAt: 0,
    touchOnlyChosen: false,
    listenerBound: false,
    listenerCount: 0,
    screenListenerBound: false,
    calibrated: false,
    hasCalibrated: false,
    yaw: 0,
    pitch: 0,
    rawAzimuthDeg: 0,
    rawElevationDeg: 0,
    smoothedAzimuthDeg: 0,
    smoothedElevationDeg: 0,
    baseAzimuthDeg: null,
    baseElevationDeg: null,
    screenOrientationAngle: 0,
    baseAlpha: null,
    baseBeta: null,
    baseGamma: null,
    currentAlpha: 0,
    currentBeta: 0,
    currentGamma: 0,
    smoothedYaw: 0,
    smoothedPitch: 0,
    quaternion: new THREE.Quaternion(),
    baseQuaternion: new THREE.Quaternion(),
    calibratedQuaternion: new THREE.Quaternion()
  };

  let isRenderLoopActive = false;
  let isPreviewLoopActive = false;
  let modALifecycleBound = false;
  let diagnosticsVisible = false;
  let diagnosticsPanelEl = null;

  // Fasa 4E-E.3.1: Pengawasan Diagnostik & Mod Pengasingan Pasif (Zero-Impact kepada pengguna biasa)
  const diagUrlParams = (() => {
    try { return new URLSearchParams(window.location.search || ''); } catch (_) { return new URLSearchParams(''); }
  })();
  const diagIsolationMode = (() => {
    const raw = (diagUrlParams.get('diag_isolation') || '').trim().toUpperCase();
    return ['A', 'B', 'C', 'D', 'E'].includes(raw) ? raw : null;
  })();
  const isCrashDiagPanelRequested = diagUrlParams.get('diag') === '1' || diagIsolationMode !== null;

  const crashDiagState = {
    startedAt: Date.now(),
    isolationMode: diagIsolationMode,
    jsErrors: [],
    unhandledRejections: [],
    webglEvents: {
      mainLost: 0,
      mainRestored: 0,
      previewLost: 0,
      previewRestored: 0
    },
    lastEvents: []
  };

  function recordDiagEvent(type, detail = {}) {
    const entry = {
      tMs: Date.now() - crashDiagState.startedAt,
      type,
      detail
    };
    crashDiagState.lastEvents.push(entry);
    if (crashDiagState.lastEvents.length > 25) {
      crashDiagState.lastEvents.shift();
    }
    return entry;
  }

  function persistDiagSnapshotOnIncident(reason) {
    try {
      const snap = getCrashDiagnosticsSnapshot();
      snap.incidentReason = reason;
      window.sessionStorage && window.sessionStorage.setItem('arselnel_last_diag_snapshot', JSON.stringify(snap));
    } catch (_) {}
  }

  if (typeof window !== 'undefined' && !window.__arselnelCrashDiagBound) {
    window.__arselnelCrashDiagBound = true;
    window.addEventListener('error', (ev) => {
      const msg = String(ev && ev.message ? ev.message : ev);
      crashDiagState.jsErrors.push({
        tMs: Date.now() - crashDiagState.startedAt,
        message: msg.slice(0, 180),
        source: ev && ev.filename ? String(ev.filename).split('/').pop() : '',
        line: ev ? ev.lineno : 0
      });
      if (crashDiagState.jsErrors.length > 10) crashDiagState.jsErrors.shift();
      recordDiagEvent('js_error', { message: msg.slice(0, 120) });
      persistDiagSnapshotOnIncident('window_error');
    });
    window.addEventListener('unhandledrejection', (ev) => {
      const reason = ev && ev.reason ? (ev.reason.message || String(ev.reason)) : 'unknown';
      crashDiagState.unhandledRejections.push({
        tMs: Date.now() - crashDiagState.startedAt,
        reason: String(reason).slice(0, 180)
      });
      if (crashDiagState.unhandledRejections.length > 10) crashDiagState.unhandledRejections.shift();
      recordDiagEvent('unhandled_rejection', { reason: String(reason).slice(0, 120) });
      persistDiagSnapshotOnIncident('unhandledrejection');
    });
  }

  function getCrashDiagnosticsSnapshot() {
    const mainMem = (renderer && renderer.info && renderer.info.memory)
      ? { geometries: renderer.info.memory.geometries || 0, textures: renderer.info.memory.textures || 0 }
      : { geometries: 0, textures: 0 };
    const mainRender = (renderer && renderer.info && renderer.info.render)
      ? { calls: renderer.info.render.calls || 0, triangles: renderer.info.render.triangles || 0 }
      : { calls: 0, triangles: 0 };
    const prevMem = (previewRenderer && previewRenderer.info && previewRenderer.info.memory)
      ? { geometries: previewRenderer.info.memory.geometries || 0, textures: previewRenderer.info.memory.textures || 0 }
      : { geometries: 0, textures: 0 };
    const chestGroups = Array.isArray(arWorldState.treasureChestGroups) ? arWorldState.treasureChestGroups : [];
    const activeMixers = chestGroups.filter(g => g && g.userData && g.userData.mixer).length;
    const attachedChestGLBs = chestGroups.filter(g => g && g.userData && g.userData.glbAttached).length;
    const loadedOrganelleKeys = Object.keys(cachedOrganelleGLBs || {});
    let activeStreamTracks = 0;
    try {
      if (cameraStream && typeof cameraStream.getVideoTracks === 'function') {
        activeStreamTracks = cameraStream.getVideoTracks().filter(t => t.readyState === 'live').length;
      }
    } catch (_) {}

    return {
      uptimeMs: Date.now() - crashDiagState.startedAt,
      mode: State.mode,
      isolationMode: crashDiagState.isolationMode,
      activeRenderers: (renderer ? 1 : 0) + (previewRenderer ? 1 : 0),
      renderers: { main: !!renderer, preview: !!previewRenderer },
      activeAnimationLoops: (isRenderLoopActive ? 1 : 0) + (isPreviewLoopActive ? 1 : 0),
      loops: { mainRenderLoop: !!isRenderLoopActive, previewRenderLoop: !!isPreviewLoopActive },
      mainRendererInfo: { memory: mainMem, render: mainRender, pixelRatio: renderer ? renderer.getPixelRatio() : 0 },
      previewRendererInfo: { memory: prevMem, pixelRatio: previewRenderer ? previewRenderer.getPixelRatio() : 0 },
      glbLoaded: {
        organelleCount: loadedOrganelleKeys.length,
        organelleKeys: loadedOrganelleKeys,
        animalDirectCached: !!cachedGltfScenes.animal,
        plantDirectCached: !!cachedGltfScenes.plant,
        treasureChestCached: !!cachedTreasureChestGLTF,
        attachedChestGLBs,
        chestGroupsCount: chestGroups.length
      },
      activeAnimationMixers: activeMixers,
      cameraVideoTracksLive: activeStreamTracks,
      webglEvents: { ...crashDiagState.webglEvents },
      jsErrorsCount: crashDiagState.jsErrors.length,
      unhandledRejectionsCount: crashDiagState.unhandledRejections.length,
      jsErrors: crashDiagState.jsErrors,
      unhandledRejections: crashDiagState.unhandledRejections,
      lastEvents: crashDiagState.lastEvents.slice(-12)
    };
  }

  let crashDiagOverlayEl = null;
  function updateCrashDiagOverlay() {
    if (!isCrashDiagPanelRequested || typeof document === 'undefined' || !document.body) return;
    if (!crashDiagOverlayEl) {
      crashDiagOverlayEl = document.createElement('div');
      crashDiagOverlayEl.id = 'cq-crash-diag-overlay';
      crashDiagOverlayEl.style.cssText = 'position:fixed;right:10px;top:64px;z-index:99999;background:rgba(2,6,23,0.88);color:#a5f3fc;border:1px solid #06b6d4;border-radius:10px;padding:7px 10px;font:10.5px/1.35 ui-monospace,Consolas,monospace;pointer-events:none;max-width:290px;';
      document.body.appendChild(crashDiagOverlayEl);
    }
    const s = getCrashDiagnosticsSnapshot();
    const lastEv = s.lastEvents.length ? s.lastEvents[s.lastEvents.length - 1].type : '-';
    crashDiagOverlayEl.textContent =
      `[DIAG ${s.isolationMode ? 'ISO-' + s.isolationMode : 'LIVE'}] ${Math.round(s.uptimeMs / 1000)}s\n` +
      `Ren:${s.activeRenderers} Loops:${s.activeAnimationLoops} Mixers:${s.activeAnimationMixers}\n` +
      `MainGeo:${s.mainRendererInfo.memory.geometries} Tex:${s.mainRendererInfo.memory.textures} Calls:${s.mainRendererInfo.render.calls}\n` +
      `PrevGeo:${s.previewRendererInfo.memory.geometries} Tex:${s.previewRendererInfo.memory.textures}\n` +
      `GLB:${s.glbLoaded.organelleCount} ChestGLB:${s.glbLoaded.treasureChestCached ? 'Y' : 'N'}(${s.glbLoaded.attachedChestGLBs})\n` +
      `Err:${s.jsErrorsCount}/${s.unhandledRejectionsCount} WGL_Lost:${s.webglEvents.mainLost}/${s.webglEvents.previewLost}\n` +
      `Last:${lastEv}`;
  }

  if (isCrashDiagPanelRequested && typeof window !== 'undefined') {
    setInterval(updateCrashDiagOverlay, 1000);
  }

  function isDiagnosticsDebugEnabled() {
    if (diagnosticsVisible) return true;
    try {
      const qs = new URLSearchParams(window.location.search || '');
      if (qs.get('debug') === '1' || qs.get('gyroDebug') === '1') return true;
      if (window.localStorage && window.localStorage.getItem('arselnel_debug') === '1') return true;
    } catch (_) {}
    return false;
  }

  function getSensorDiagnostics() {
    const camYawRad = camera ? camera.rotation.y : 0;
    const camPitchRad = camera ? camera.rotation.x : 0;
    const rawQ = modAGyro.quaternion || new THREE.Quaternion();
    const calQ = modAGyro.calibratedQuaternion || new THREE.Quaternion();
    return {
      mode: State.mode,
      permissionState: modAGyro.permissionState,
      eventReceived: !!modAGyro.sensorReceived,
      lastEventAt: modAGyro.lastEventAt,
      alpha: +Number(modAGyro.currentAlpha || 0).toFixed(2),
      beta: +Number(modAGyro.currentBeta || 0).toFixed(2),
      gamma: +Number(modAGyro.currentGamma || 0).toFixed(2),
      screenOrientation: modAGyro.screenOrientationAngle,
      rawQuaternion: [+rawQ.x.toFixed(3), +rawQ.y.toFixed(3), +rawQ.z.toFixed(3), +rawQ.w.toFixed(3)],
      calibratedQuaternion: [+calQ.x.toFixed(3), +calQ.y.toFixed(3), +calQ.z.toFixed(3), +calQ.w.toFixed(3)],
      cameraYawRad: +Number(camYawRad).toFixed(4),
      cameraYawDeg: +THREE.MathUtils.radToDeg(camYawRad).toFixed(2),
      cameraPitchRad: +Number(camPitchRad).toFixed(4),
      cameraPitchDeg: +THREE.MathUtils.radToDeg(camPitchRad).toFixed(2),
      gyroStatus: modAGyro.active ? 'active' : 'inactive',
      gyroActive: !!modAGyro.active,
      rendererStatus: renderer ? 'active' : 'inactive',
      rendererActive: !!renderer,
      animationLoopStatus: isRenderLoopActive ? 'running' : 'stopped',
      animationLoopActive: !!isRenderLoopActive,
      listenerBound: !!modAGyro.listenerBound,
      listenerCount: modAGyro.listenerCount || 0,
      screenListenerBound: !!modAGyro.screenListenerBound,
      calibrated: !!modAGyro.calibrated
    };
  }

  function updateSensorDiagnosticsUI() {
    if (!isDiagnosticsDebugEnabled()) {
      if (diagnosticsPanelEl) diagnosticsPanelEl.style.display = 'none';
      return;
    }
    if (typeof document === 'undefined' || !document.body) return;
    if (!diagnosticsPanelEl) {
      diagnosticsPanelEl = document.createElement('div');
      diagnosticsPanelEl.id = 'cq-gyro-diag-panel';
      diagnosticsPanelEl.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99999;background:rgba(15,23,42,0.92);color:#e2e8f0;border:1px solid #38bdf8;border-radius:10px;padding:8px 10px;font:11px/1.35 ui-monospace,Consolas,monospace;pointer-events:none;max-width:320px;box-shadow:0 8px 24px rgba(0,0,0,0.4);';
      document.body.appendChild(diagnosticsPanelEl);
    }
    diagnosticsPanelEl.style.display = 'block';
    const d = getSensorDiagnostics();
    diagnosticsPanelEl.textContent =
      `[GYRO DIAG] perm=${d.permissionState} rx=${d.eventReceived}\n` +
      `a=${d.alpha}° b=${d.beta}° g=${d.gamma}° scr=${d.screenOrientation}°\n` +
      `rawQ=[${d.rawQuaternion.join(',')}]\n` +
      `calQ=[${d.calibratedQuaternion.join(',')}]\n` +
      `yaw=${d.cameraYawDeg}° pitch=${d.cameraPitchDeg}°\n` +
      `gyro=${d.gyroStatus} ren=${d.rendererStatus} loop=${d.animationLoopStatus}\n` +
      `listeners=${d.listenerCount} (bound=${d.listenerBound}, scr=${d.screenListenerBound})`;
  }

  function setDiagnosticsVisible(flag) {
    diagnosticsVisible = !!flag;
    updateSensorDiagnosticsUI();
    return diagnosticsVisible;
  }

  // Fasa A.5: Muat naik tekstur ke memori GPU WebGL serta-merta semasa dicipta
  // bagi mengelakkan pengusiran (eviction) backing store kanvas 2D luar skrin pada Safari iPadOS
  function initTextureForGPU(tex) {
    if (!tex) return tex;
    tex.needsUpdate = true;
    try {
      if (renderer && typeof renderer.initTexture === 'function') {
        renderer.initTexture(tex);
      }
    } catch (_) {}
    return tex;
  }

  let cellCoreCrystalGroup = null;
  let cellCoreChamberGroup = null;
  let floorGuideTrailGroup = null;

    function setupThree() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a161e);
    scene.fog = new THREE.FogExp2(0x0a161e, 0.025);

    camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(player.x, player.y, player.z);
    scene.add(camera);

    // Fasa A.4 & A.5: Camera Headlamp (Lampu hadapan seimbang mengikut arah pandangan kamera 360°)
    const cameraHeadlamp = new THREE.DirectionalLight(0xffffff, 0.52);
    cameraHeadlamp.name = 'CameraHeadlamp';
    cameraHeadlamp.position.set(0, 0, 1);
    camera.add(cameraHeadlamp);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.xr.enabled = true; // Enable WebXR on renderer

    DOM.canvasContainer.appendChild(renderer.domElement);

    // Dedicated Root Group for AR Models (Animal Cell, Plant Cell & Mini Lab)
    arObjectGroup = new THREE.Group();
    arObjectGroup.visible = false;
    scene.add(arObjectGroup);

    // Ambient, Hemisphere & Directional PBR Studio Lighting (Seimbang untuk warna organel tepu & tidak over-exposed)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.68);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x334155, 0.62);
    hemiLight.position.set(0, 15, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(6, 14, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const fillDirLight = new THREE.DirectionalLight(0xe0f2fe, 0.45);
    fillDirLight.position.set(-6, 9, -6);
    scene.add(fillDirLight);

    // Lampu hadapan (camera view fill) untuk menerangi organel di paras rendah/lantai
    const frontFillLight = new THREE.DirectionalLight(0xffffff, 0.38);
    frontFillLight.position.set(0, 3, 6);
    scene.add(frontFillLight);

    // Warm laboratory accent point lights
    const warmLight1 = new THREE.PointLight(0x38bdf8, 1.2, 18);
    warmLight1.position.set(-4, 4, 0);
    scene.add(warmLight1);

    const warmLight2 = new THREE.PointLight(0x2dd4bf, 1.2, 18);
    warmLight2.position.set(4, 4, 0);
    scene.add(warmLight2);
  }

  // ==============================================================================
  // 3D LAB ROOM ENVIRONMENT (CARTOON SCI-FI LAB)
  // ==============================================================================

  function buildLaboratoryRoom() {
    const labGroup = new THREE.Group();

    // 1. Glossy Tiled Lab Floor (18m wide x 22m long)
    const floorGeo = new THREE.PlaneGeometry(18, 22);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x132630,
      roughness: 0.25,
      metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    labGroup.add(floor);

    // Subtle Hexagonal / Grid Accent Lines on Floor
    const gridHelper = new THREE.GridHelper(20, 20, 0x2dd4bf, 0x1e3a47);
    gridHelper.position.y = 0.01;
    labGroup.add(gridHelper);

    // 2. Ceiling with Skylights
    const ceilingGeo = new THREE.PlaneGeometry(18, 22);
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0x0c1a22,
      roughness: 0.8
    });
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.position.y = 5;
    ceiling.rotation.x = Math.PI / 2;
    labGroup.add(ceiling);

    // Glowing Ceiling Light Strips
    for (let z = -8; z <= 8; z += 4) {
      const stripGeo = new THREE.BoxGeometry(10, 0.1, 0.4);
      const stripMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.position.set(0, 4.95, z);
      labGroup.add(strip);
    }

    // 3. Walls (Left, Right, Front/Exit, Back/Entrance)
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x162c38,
      roughness: 0.5,
      metalness: 0.1
    });

    // Left Wall (X = -9)
    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5, 22), wallMat);
    wallLeft.position.set(-9, 2.5, 0);
    labGroup.add(wallLeft);

    // Right Wall (X = 9)
    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5, 22), wallMat);
    wallRight.position.set(9, 2.5, 0);
    labGroup.add(wallRight);

    // Glowing Baseboard Trims
    const trimMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });
    const trimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.15, 22), trimMat);
    trimLeft.position.set(-8.95, 0.075, 0);
    labGroup.add(trimLeft);

    const trimRight = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.15, 22), trimMat);
    trimRight.position.set(8.95, 0.075, 0);
    labGroup.add(trimRight);

    // Back Wall (Entrance - Z = 11)
    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(18, 5, 0.4), wallMat);
    wallBack.position.set(0, 2.5, 11);
    labGroup.add(wallBack);

    // Entrance Door Frame & Signboard
    const entranceFrame = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 3.5, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
    );
    entranceFrame.position.set(0, 1.75, 10.8);
    labGroup.add(entranceFrame);

    const entranceSign = createTextPlane('PINTU MASUK • MAKMAL SEL', '#2dd4bf', 3.5, 0.7);
    entranceSign.position.set(0, 3.8, 10.7);
    entranceSign.rotation.y = Math.PI;
    labGroup.add(entranceSign);

    // Front Wall with Doorway Opening to Bilik Teras Sel (Z = -11)
    // Left front wall (-9 to -2.1)
    const wallFrontLeft = new THREE.Mesh(new THREE.BoxGeometry(6.9, 5, 0.4), wallMat);
    wallFrontLeft.position.set(-5.55, 2.5, -11);
    labGroup.add(wallFrontLeft);

    // Right front wall (2.1 to 9)
    const wallFrontRight = new THREE.Mesh(new THREE.BoxGeometry(6.9, 5, 0.4), wallMat);
    wallFrontRight.position.set(5.55, 2.5, -11);
    labGroup.add(wallFrontRight);

    // Lintel header wall above doorway opening (Y: 3.8 to 5.0)
    const wallFrontTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 0.4), wallMat);
    wallFrontTop.position.set(0, 4.4, -11);
    labGroup.add(wallFrontTop);

    // Floor Guide Trail (Animated glowing trail leading from center to Pintu Teras Sel)
    floorGuideTrailGroup = buildFloorGuideTrail();
    labGroup.add(floorGuideTrailGroup);

    // Secret Door Structure ("PINTU TERAS SEL")
    buildExitDoor(labGroup);

    // Bonus Room: BILIK TERAS SEL (Cell Core Chamber) behind the secret door
    buildCellCoreChamber(labGroup);

    // 4. Central Research Table & Holographic ARSelNel Display Monument
    buildCenterpiece(labGroup);

    // 5. Scientific Wall Posters (KSSM Animal & Plant Cell Charts)
    buildPosters(labGroup);

    // 6. Pameran Tambahan: Retikulum Endoplasma (Supplementary Exhibit using endoplasmic_reticulum.glb)
    buildSupplementaryERExhibit(labGroup);

    // 7. Futuristic Wall Panels, LED Conduits & Telemetry Displays
    buildFuturisticWallDecorations(labGroup);

    // 8. Glowing Floor Guide Runners & Station Connectors
    buildFuturisticFloorRunners(labGroup);

    // 9. Corner Sci-Fi Lab Equipment & Holographic DNA Columns
    buildCornerLabDecorations(labGroup);

    labEnvironmentGroup = labGroup;
    if (walkthroughStationsGroup && walkthroughStationsGroup.parent !== labGroup) {
      labGroup.add(walkthroughStationsGroup);
    }
    scene.add(labGroup);
  }

  // Animated Floor Guide Trail pointing towards Pintu Teras Sel
  function buildFloorGuideTrail() {
    const trailGroup = new THREE.Group();
    trailGroup.name = 'FloorGuideTrail';
    const chevronCount = 7;
    const chevronMeshes = [];

    const chevronMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide
    });

    // Jalur pemandu neon tengah yang menghubungkan anak panah terus ke Pintu Teras Sel
    const runwayLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.012, 7.8),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.35 })
    );
    runwayLine.position.set(0, 0.015, -5.6);
    trailGroup.add(runwayLine);

    for (let i = 0; i < chevronCount; i++) {
      const zPos = -2.0 - (i * 1.15);
      const shape = new THREE.Shape();
      // Puncak anak panah menghala tepat ke hadapan (+Y dalam 2D = -Z dunia ke arah Pintu Teras Sel)
      shape.moveTo(0, 0.35);
      shape.lineTo(0.45, -0.2);
      shape.lineTo(0.32, -0.32);
      shape.lineTo(0, 0.05);
      shape.lineTo(-0.32, -0.32);
      shape.lineTo(-0.45, -0.2);
      shape.closePath();

      const geo = new THREE.ShapeGeometry(shape);
      const mesh = new THREE.Mesh(geo, chevronMat.clone());
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0.025, zPos);
      mesh.userData = { index: i, baseZ: zPos };
      trailGroup.add(mesh);
      chevronMeshes.push(mesh);
    }

    trailGroup.userData = {
      active: false,
      chevrons: chevronMeshes,
      update(t) {
        if (!this.active) return;
        this.chevrons.forEach((m, idx) => {
          const wave = Math.sin(t * 4.0 - idx * 0.85);
          m.material.opacity = 0.35 + Math.max(0, wave) * 0.65;
          m.material.color.setHex(wave > 0.5 ? 0x22d3ee : 0x10b981);
        });
      }
    };

    trailGroup.visible = false;
    animatedObjects.push(trailGroup.userData);
    return trailGroup;
  }

  // ==============================================================================
  // FUTURISTIC AUTOMATIC SLIDING DOOR (PINTU TERAS SEL)
  // Reka bentuk berpandukan konsep Sci-Fi Lab Airlock: Bingkai berlubang (hollow frame),
  // dua panel pintu berasingan bergerak ke kiri & kanan, panel status digital,
  // jalur lampu LED sian/ungu, dan pengimbas biometrik tangan.
  // ==============================================================================
  function buildExitDoor(parent) {
    const doorGroup = new THREE.Group();
    doorGroup.name = 'PintuTerasSel_Group';
    doorGroup.position.set(0, 0, -10.8);

    // Bahan Logam Sci-Fi Premium
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.22
    });
    const doorPanelMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.2
    });
    const doorTrimMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.9,
      roughness: 0.15
    });

    // 1. BINGKAI PINTU HOLLOW (Tiada blok pepejal di tengah laluan bukaan!)
    // A. Tiang Bingkai Kiri (X = -2.45, Width 0.7m, Height 4.2m, Depth 0.5m)
    const pillarLeft = new THREE.Mesh(new THREE.BoxGeometry(0.7, 4.2, 0.5), frameMat);
    pillarLeft.position.set(-2.45, 2.1, 0);
    doorGroup.add(pillarLeft);

    // Jalur LED Sian pada Tiang Kiri
    const pillarLightL = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 3.8, 0.52),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    pillarLightL.position.set(-2.15, 2.0, 0.02);
    doorGroup.add(pillarLightL);

    // B. Tiang Bingkai Kanan (X = 2.45, Width 0.7m, Height 4.2m, Depth 0.5m)
    const pillarRight = new THREE.Mesh(new THREE.BoxGeometry(0.7, 4.2, 0.5), frameMat);
    pillarRight.position.set(2.45, 2.1, 0);
    doorGroup.add(pillarRight);

    // Jalur LED Sian pada Tiang Kanan
    const pillarLightR = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 3.8, 0.52),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    pillarLightR.position.set(2.15, 2.0, 0.02);
    doorGroup.add(pillarLightR);

    // Pengimbas Biometrik / Status Terminal pada Tiang Kanan
    const scannerBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.55, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x020617, metalness: 0.9, roughness: 0.1 })
    );
    scannerBox.position.set(2.45, 1.6, 0.28);
    doorGroup.add(scannerBox);

    const scannerScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.3, 0.42),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, side: THREE.DoubleSide })
    );
    scannerScreen.position.set(2.45, 1.6, 0.35);
    doorGroup.add(scannerScreen);

    const scannerLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    scannerLed.position.set(2.45, 1.95, 0.35);
    doorGroup.add(scannerLed);

    // C. Rasuk Lintel Atas (Header Beam: X = 0, Y = 4.35, Width 5.6m, Height 0.65m, Depth 0.55m)
    const lintelHeader = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 0.55), frameMat);
    lintelHeader.position.set(0, 4.35, 0);
    doorGroup.add(lintelHeader);

    // Jalur Neon Sian Mendatar Atas & Bawah Lintel
    const lintelStripBottom = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 0.06, 0.57),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    lintelStripBottom.position.set(0, 4.02, 0.02);
    doorGroup.add(lintelStripBottom);

    const lintelStripTop = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.06, 0.57),
      new THREE.MeshBasicMaterial({ color: 0xa855f7 })
    );
    lintelStripTop.position.set(0, 4.68, 0.02);
    doorGroup.add(lintelStripTop);

    // D. Jalur Ambang Lantai (Floor Threshold Runner)
    const floorRunner = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.025, 0.35),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    floorRunner.position.set(0, 0.012, 0);
    doorGroup.add(floorRunner);

    // Lampu Siling Pintu (Downlight Spotlight)
    const doorLight = new THREE.PointLight(0xf59e0b, 1.2, 8);
    doorLight.position.set(0, 3.9, 0.3);
    doorGroup.add(doorLight);

    // 2. DUA PANEL PINTU MENGGELONGSOR (SLIDING DOOR LEAVES)
    // Pintu Kiri (Lebar 2.05m, Tinggi 3.7m, Tebal 0.16m)
    const leftDoorGroup = new THREE.Group();
    leftDoorGroup.name = 'LeftDoorGroup';
    leftDoorGroup.position.set(-1.025, 1.85, 0); // Kedudukan tertutup rapat di tengah

    const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(2.05, 3.7, 0.16), doorPanelMat);
    leftDoorGroup.add(leftPanel);

    // Panel inset perak/kelabu sci-fi
    const leftInset = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.4, 0.18), doorTrimMat);
    leftInset.position.set(0.05, 0, 0);
    leftDoorGroup.add(leftInset);

    // 3 Jalur Pengudaraan Sian Bersudut (Diagonal Sci-Fi Vents ///)
    [-0.5, 0, 0.5].forEach(yOffset => {
      const vent = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.08, 0.2),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      vent.position.set(0.2, yOffset, 0.01);
      vent.rotation.z = Math.PI / 6;
      leftDoorGroup.add(vent);
    });

    // Jalur Seam Sian pada Tepi Kanan Pintu Kiri
    const leftSeamLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 3.6, 0.2),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    leftSeamLight.position.set(0.98, 0, 0.01);
    leftDoorGroup.add(leftSeamLight);

    // Lencana Bio-DNA Bercahaya pada Pintu Kiri
    const leftDnaBadge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4 })
    );
    leftDnaBadge.rotation.x = Math.PI / 2;
    leftDnaBadge.position.set(-0.35, 1.1, 0.09);
    leftDoorGroup.add(leftDnaBadge);

    doorGroup.add(leftDoorGroup);

    // Pintu Kanan (Lebar 2.05m, Tinggi 3.7m, Tebal 0.16m)
    const rightDoorGroup = new THREE.Group();
    rightDoorGroup.name = 'RightDoorGroup';
    rightDoorGroup.position.set(1.025, 1.85, 0); // Kedudukan tertutup rapat di tengah

    const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(2.05, 3.7, 0.16), doorPanelMat);
    rightDoorGroup.add(rightPanel);

    // Panel inset perak/kelabu sci-fi
    const rightInset = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.4, 0.18), doorTrimMat);
    rightInset.position.set(-0.05, 0, 0);
    rightDoorGroup.add(rightInset);

    // 3 Jalur Pengudaraan Sian Bersudut Mirrored (\ )
    [-0.5, 0, 0.5].forEach(yOffset => {
      const vent = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.08, 0.2),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      vent.position.set(-0.2, yOffset, 0.01);
      vent.rotation.z = -Math.PI / 6;
      rightDoorGroup.add(vent);
    });

    // Jalur Seam Sian pada Tepi Kiri Pintu Kanan
    const rightSeamLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 3.6, 0.2),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    rightSeamLight.position.set(-0.98, 0, 0.01);
    rightDoorGroup.add(rightSeamLight);

    // Lencana Bio-DNA Bercahaya pada Pintu Kanan
    const rightDnaBadge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4 })
    );
    rightDnaBadge.rotation.x = Math.PI / 2;
    rightDnaBadge.position.set(0.35, 1.1, 0.09);
    rightDoorGroup.add(rightDnaBadge);

    doorGroup.add(rightDoorGroup);

    // 3. PENGHADANG TENAGA HOLOGRAFIK (ENERGY SHIELD)
    const shieldGeo = new THREE.PlaneGeometry(4.0, 3.6);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    });
    const shield = new THREE.Mesh(shieldGeo, shieldMat);
    shield.position.set(0, 1.85, 0.08);
    doorGroup.add(shield);

    // 4. PAPAN TANDA DIGITAL STATUS PINTU
    const exitSign = createTextPlane('🔒 PINTU TERAS SEL • TERKUNCI (0/8 STESEN DIPULIHKAN)', '#ef4444', 4.8, 0.65);
    exitSign.position.set(0, 4.4, 0.29);
    doorGroup.add(exitSign);

    // 5. 8 INDIKATOR LED STATUS STESEN (Pill LED Indicators di bawah papan tanda)
    const statusLedMeshes = [];
    const ledMatOff = new THREE.MeshBasicMaterial({ color: 0x334155 });
    for (let i = 0; i < 8; i++) {
      const ledX = -1.575 + (i * 0.45);
      const led = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), ledMatOff.clone());
      led.rotation.x = Math.PI / 2;
      led.position.set(ledX, 4.02, 0.29);
      led.userData = { stationNumber: i + 1 };
      doorGroup.add(led);
      statusLedMeshes.push(led);
    }

    exitDoorMeshes = {
      group: doorGroup,
      leftDoor: leftDoorGroup,
      rightDoor: rightDoorGroup,
      shield,
      exitSign,
      exitSignText: '🔒 PINTU TERAS SEL • TERKUNCI (0/8 STESEN DIPULIHKAN)',
      state: 'LOCKED', // 'LOCKED' | 'OPENING' | 'OPEN'
      unlocked: false,
      scannerLed,
      doorLight,
      pillarLightL,
      pillarLightR,
      statusLeds: statusLedMeshes,
      openProgress: 0
    };

    parent.add(doorGroup);
  }

  // Update Secret Door Signboard Text & Color dynamically
  function updateSecretDoorSign(text, colorHex = '#ef4444') {
    if (!exitDoorMeshes || !exitDoorMeshes.group) return;
    if (exitDoorMeshes.exitSign) {
      exitDoorMeshes.group.remove(exitDoorMeshes.exitSign);
      if (exitDoorMeshes.exitSign.geometry) exitDoorMeshes.exitSign.geometry.dispose();
      if (exitDoorMeshes.exitSign.material) exitDoorMeshes.exitSign.material.dispose();
    }
    const newSign = createTextPlane(text, colorHex, 4.8, 0.65);
    newSign.position.set(0, 4.4, 0.29);
    exitDoorMeshes.group.add(newSign);
    exitDoorMeshes.exitSign = newSign;
    exitDoorMeshes.exitSignText = text;

    // Kemas kini 8 LED indikator stesen
    if (exitDoorMeshes.statusLeds && State.completedStations) {
      exitDoorMeshes.statusLeds.forEach((led, idx) => {
        const isCompleted = State.completedStations.has(idx + 1);
        if (isCompleted) {
          led.material.color.setHex(0x10b981); // Hijau zamrud
        } else {
          led.material.color.setHex(0x334155); // Kelabu gelap
        }
      });
    }
  }

  // Bonus Room: BILIK TERAS SEL (Cell Core Chamber) with floating CELL CORE CRYSTAL
  function buildCellCoreChamber(parent) {
    const chamberGroup = new THREE.Group();
    chamberGroup.name = 'CellCoreChamber';

    // 1. Connecting Corridor (from Z = -11.0 to Z = -13.5, width 4.2m, height 5.0m)
    const corridorFloorGeo = new THREE.PlaneGeometry(4.2, 2.8);
    const corridorFloorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.2,
      metalness: 0.3
    });
    const corridorFloor = new THREE.Mesh(corridorFloorGeo, corridorFloorMat);
    corridorFloor.rotation.x = -Math.PI / 2;
    corridorFloor.position.set(0, 0.005, -12.3);
    chamberGroup.add(corridorFloor);

    // Corridor walls (Left at X = -2.1, Right at X = 2.1)
    const cWallMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.4, metalness: 0.25 });
    const cWallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.0, 2.8), cWallMat);
    cWallL.position.set(-2.1, 2.5, -12.3);
    chamberGroup.add(cWallL);

    const cWallR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.0, 2.8), cWallMat);
    cWallR.position.set(2.1, 2.5, -12.3);
    chamberGroup.add(cWallR);

    // Corridor ceiling
    const cCeil = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), new THREE.MeshStandardMaterial({ color: 0x090d16 }));
    cCeil.rotation.x = Math.PI / 2;
    cCeil.position.set(0, 5.0, -12.3);
    chamberGroup.add(cCeil);

    // Sci-fi illuminated archways along corridor
    [-11.0, -12.4, -13.5].forEach(z => {
      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.15, 0.2),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      );
      arch.position.set(0, 3.8, z);
      chamberGroup.add(arch);

      const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.8, 0.2), new THREE.MeshBasicMaterial({ color: 0x06b6d4 }));
      pillarL.position.set(-2.0, 1.9, z);
      chamberGroup.add(pillarL);

      const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.8, 0.2), new THREE.MeshBasicMaterial({ color: 0x06b6d4 }));
      pillarR.position.set(2.0, 1.9, z);
      chamberGroup.add(pillarR);
    });

    // 2. Octagonal Chamber Room (Center: X = 0, Z = -19, Radius: 6.2m, Height: 6.0m)
    const chamberCenterX = 0;
    const chamberCenterZ = -19;
    const chamberRadius = 6.2;
    const numSides = 8;

    // Chamber Floor (Octagonal)
    const chamberFloorGeo = new THREE.CylinderGeometry(chamberRadius, chamberRadius, 0.1, numSides);
    const chamberFloorMat = new THREE.MeshStandardMaterial({
      color: 0x0a0f1d,
      roughness: 0.18,
      metalness: 0.4
    });
    const chamberFloor = new THREE.Mesh(chamberFloorGeo, chamberFloorMat);
    chamberFloor.position.set(chamberCenterX, -0.05, chamberCenterZ);
    chamberGroup.add(chamberFloor);

    // Concentric futuristic glowing circuit rings on floor
    [2.8, 4.2, 5.5].forEach((r, idx) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.04, r + 0.04, 32),
        new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? 0x22d3ee : 0xa855f7,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.65
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(chamberCenterX, 0.015, chamberCenterZ);
      chamberGroup.add(ring);
    });

    // Chamber Walls (8 panels around the octagon)
    const sideAngle = (Math.PI * 2) / numSides;
    const wallWidth = 2 * chamberRadius * Math.sin(sideAngle / 2) + 0.15;
    const wallHeight = 6.0;

    for (let i = 0; i < numSides; i++) {
      const angle = i * sideAngle;
      const wallMidX = chamberCenterX + Math.sin(angle) * (chamberRadius * Math.cos(sideAngle / 2));
      const wallMidZ = chamberCenterZ + Math.cos(angle) * (chamberRadius * Math.cos(sideAngle / 2));

      // Leave South entrance open for doorway corridor
      if (Math.abs(wallMidX) < 1.6 && wallMidZ > -15.0) {
        continue;
      }

      const wallMesh = new THREE.Mesh(
        new THREE.BoxGeometry(wallWidth, wallHeight, 0.35),
        new THREE.MeshStandardMaterial({
          color: (i % 2 === 0) ? 0x1e1b4b : 0x0f172a,
          roughness: 0.45,
          metalness: 0.25
        })
      );
      wallMesh.position.set(wallMidX, wallHeight / 2, wallMidZ);
      wallMesh.rotation.y = angle;
      chamberGroup.add(wallMesh);

      // Glowing corner pillars & vertical LED conduits
      const cornerAngle = angle + sideAngle / 2;
      const cornerX = chamberCenterX + Math.sin(cornerAngle) * chamberRadius;
      const cornerZ = chamberCenterZ + Math.cos(cornerAngle) * chamberRadius;

      const cornerPillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, wallHeight, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.2 })
      );
      cornerPillar.position.set(cornerX, wallHeight / 2, cornerZ);
      chamberGroup.add(cornerPillar);

      const cornerLED = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, wallHeight - 0.4, 0.08),
        new THREE.MeshBasicMaterial({ color: (i % 2 === 0) ? 0x22d3ee : 0xc084fc })
      );
      cornerLED.position.set(cornerX, wallHeight / 2, cornerZ);
      chamberGroup.add(cornerLED);
    }

    // Chamber Ceiling
    const chamberCeilGeo = new THREE.CylinderGeometry(chamberRadius * 0.95, chamberRadius, 0.4, numSides);
    const chamberCeil = new THREE.Mesh(chamberCeilGeo, new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.6 }));
    chamberCeil.position.set(chamberCenterX, wallHeight + 0.2, chamberCenterZ);
    chamberGroup.add(chamberCeil);

    // Central Chamber Skylight Oculus
    const oculus = new THREE.Mesh(
      new THREE.CircleGeometry(2.0, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    oculus.rotation.x = Math.PI / 2;
    oculus.position.set(chamberCenterX, wallHeight + 0.01, chamberCenterZ);
    chamberGroup.add(oculus);

    // 3. Central Raised Energy Dais Platform at (0, 0, -19)
    const daisBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.7, 0.3, 8),
      new THREE.MeshStandardMaterial({ color: 0x0e1b2e, metalness: 0.5, roughness: 0.2 })
    );
    daisBase.position.set(chamberCenterX, 0.15, chamberCenterZ);
    chamberGroup.add(daisBase);

    const daisUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 2.1, 0.25, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.15 })
    );
    daisUpper.position.set(chamberCenterX, 0.42, chamberCenterZ);
    chamberGroup.add(daisUpper);

    // Glowing cyan neon rim on dais
    const daisRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.95, 0.04, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    daisRim.rotation.x = Math.PI / 2;
    daisRim.position.set(chamberCenterX, 0.55, chamberCenterZ);
    chamberGroup.add(daisRim);

    // 4. FLOATING 3D CELL CORE CRYSTAL (TERAS TENAGA UTAMA)
    const crystalGroup = new THREE.Group();
    crystalGroup.name = 'CellCoreCrystalGroup';
    crystalGroup.position.set(chamberCenterX, 2.1, chamberCenterZ);

    // Main Polyhedron Crystal
    const crystalGeo = new THREE.OctahedronGeometry(0.85, 0);
    crystalGeo.scale(1.0, 1.45, 1.0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      roughness: 0.1,
      metalness: 0.35,
      transparent: true,
      opacity: 0.92
    });
    const mainCrystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystalGroup.add(mainCrystal);

    // Soft Cyan Outer Glow Shell (Additive Blending)
    const glowGeo = new THREE.OctahedronGeometry(0.96, 0);
    glowGeo.scale(1.0, 1.45, 1.0);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.32,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    crystalGroup.add(glowMesh);

    // Inner Core Glow Sphere
    const coreSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    );
    crystalGroup.add(coreSphere);

    // 4 Satellite Orbiting Crystal Shards (Amethyst / Purple)
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.8,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
      opacity: 0.88
    });
    const shardMeshes = [];
    for (let s = 0; s < 4; s++) {
      const sGeo = new THREE.OctahedronGeometry(0.24, 0);
      sGeo.scale(0.8, 1.3, 0.8);
      const sMesh = new THREE.Mesh(sGeo, shardMat);
      const initAngle = (s / 4) * Math.PI * 2;
      const sRadius = 1.35;
      sMesh.position.set(Math.cos(initAngle) * sRadius, (s % 2 === 0 ? 0.25 : -0.25), Math.sin(initAngle) * sRadius);
      sMesh.userData = { angle: initAngle, radius: sRadius, speed: 0.8 + (s * 0.15), yOffset: sMesh.position.y };
      crystalGroup.add(sMesh);
      shardMeshes.push(sMesh);
    }

    // Holographic Gimbal Rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.035, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
    );
    ring1.rotation.x = Math.PI / 4;
    crystalGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.0, 0.03, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide })
    );
    ring2.rotation.y = Math.PI / 4;
    crystalGroup.add(ring2);

    // Floating Energy Spark Particles (16 particles)
    const sparkGroup = new THREE.Group();
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.85 });
    const sparkMeshes = [];
    for (let p = 0; p < 16; p++) {
      const spark = new THREE.Mesh(new THREE.DodecahedronGeometry(0.04), sparkMat);
      const pAngle = (p / 16) * Math.PI * 2;
      const pRad = 0.9 + Math.random() * 1.1;
      const pY = -0.6 + Math.random() * 1.3;
      spark.position.set(Math.cos(pAngle) * pRad, pY, Math.sin(pAngle) * pRad);
      spark.userData = { angle: pAngle, radius: pRad, speed: 0.5 + Math.random() * 0.5, yBase: pY };
      sparkGroup.add(spark);
      sparkMeshes.push(spark);
    }
    crystalGroup.add(sparkGroup);

    // PointLights for the crystal
    const crystalLight = new THREE.PointLight(0x22d3ee, 2.5, 12);
    crystalLight.position.set(0, 0, 0);
    crystalGroup.add(crystalLight);

    const crystalPurpleLight = new THREE.PointLight(0xa855f7, 1.8, 10);
    crystalPurpleLight.position.set(0, 0.5, 0);
    crystalGroup.add(crystalPurpleLight);

    // Chamber Ambient Light
    const chamberAmbient = new THREE.PointLight(0x6366f1, 1.2, 16);
    chamberAmbient.position.set(chamberCenterX, 5.0, chamberCenterZ);
    chamberGroup.add(chamberAmbient);

    crystalGroup.userData = {
      mainCrystal,
      coreSphere,
      crystalLight,
      crystalPurpleLight,
      chamberAmbient,
      ring1,
      ring2,
      shardMeshes,
      sparkMeshes,
      shards: shardMeshes,
      sparks: sparkMeshes,
      rings: [ring1, ring2],
      coreLight: crystalLight,
      animatingActivation: false,
      activationProgress: 0,
      update(t) {
        if (this.animatingActivation) {
          this.activationProgress = Math.min(1.0, this.activationProgress + 0.02);
          const spinMultiplier = 1.0 + this.activationProgress * 6.0;
          crystalGroup.rotation.y += 0.025 * spinMultiplier;
          ring1.rotation.z += 0.04 * spinMultiplier;
          ring2.rotation.x -= 0.04 * spinMultiplier;

          mainCrystal.material.emissiveIntensity = 0.7 + this.activationProgress * 1.8;
          crystalLight.intensity = 2.5 + this.activationProgress * 3.5;
          crystalLight.color.setHex(0xfbbf24);
          chamberAmbient.color.setHex(0xf59e0b);
          chamberAmbient.intensity = 1.2 + this.activationProgress * 1.5;
        } else {
          crystalGroup.position.y = 2.1 + Math.sin(t * 1.8) * 0.1;
          crystalGroup.rotation.y = t * 0.5;
          ring1.rotation.z = t * 0.65;
          ring2.rotation.x = -t * 0.55;

          crystalLight.intensity = 2.0 + Math.sin(t * 2.5) * 0.5;

          shardMeshes.forEach(sm => {
            sm.userData.angle += 0.015 * sm.userData.speed;
            sm.position.x = Math.cos(sm.userData.angle) * sm.userData.radius;
            sm.position.z = Math.sin(sm.userData.angle) * sm.userData.radius;
            sm.position.y = sm.userData.yOffset + Math.sin(t * 2.0 + sm.userData.angle) * 0.1;
            sm.rotation.x += 0.02;
            sm.rotation.y += 0.02;
          });

          sparkMeshes.forEach(sp => {
            sp.userData.angle += 0.02 * sp.userData.speed;
            sp.position.x = Math.cos(sp.userData.angle) * sp.userData.radius;
            sp.position.z = Math.sin(sp.userData.angle) * sp.userData.radius;
            sp.position.y = sp.userData.yBase + Math.sin(t * 3.0 + sp.userData.angle) * 0.08;
          });
        }
      }
    };

    animatedObjects.push(crystalGroup.userData);
    chamberGroup.add(crystalGroup);

    cellCoreCrystalGroup = crystalGroup;
    cellCoreChamberGroup = chamberGroup;
    parent.add(chamberGroup);
  }

  // Central Table & Floating 3D Holographic ARSelNel Logo Monument
  function buildCenterpiece(parent) {
    const centerGroup = new THREE.Group();
    centerGroup.position.set(0, 0, 0);

    // 1. Octagonal research table base
    const tableGeo = new THREE.CylinderGeometry(2.4, 2.7, 0.9, 8);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x132733,
      metalness: 0.35,
      roughness: 0.25
    });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.y = 0.45;
    table.castShadow = true;
    table.receiveShadow = true;
    centerGroup.add(table);

    // Glowing Neon Rim around table
    const rimGeo = new THREE.TorusGeometry(2.5, 0.06, 8, 32);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.92;
    centerGroup.add(rim);

    // 4 Angled Interactive Touch Kiosk Terminals around table edge (referencing science lab kiosks)
    [Math.PI / 4, 3 * Math.PI / 4, 5 * Math.PI / 4, 7 * Math.PI / 4].forEach((angle, kIdx) => {
      const kioskGroup = new THREE.Group();
      const kDist = 2.15;
      kioskGroup.position.set(Math.cos(angle) * kDist, 0.92, Math.sin(angle) * kDist);
      kioskGroup.rotation.y = angle + Math.PI / 2;

      const kPed = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.12, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 })
      );
      kPed.position.y = 0.06;
      kioskGroup.add(kPed);

      const kScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.28, 0.04),
        new THREE.MeshBasicMaterial({ color: kIdx % 2 === 0 ? 0x22d3ee : 0x38bdf8 })
      );
      kScreen.position.set(0, 0.22, 0);
      kScreen.rotation.x = -Math.PI / 4;
      kioskGroup.add(kScreen);

      centerGroup.add(kioskGroup);
    });

    // Hologram Emitter Platform in Center of table
    const emitterGeo = new THREE.CylinderGeometry(1.0, 1.15, 0.16, 24);
    const emitterMat = new THREE.MeshStandardMaterial({ color: 0x091720, metalness: 0.8, roughness: 0.2 });
    const emitter = new THREE.Mesh(emitterGeo, emitterMat);
    emitter.position.y = 0.98;
    centerGroup.add(emitter);

    // Concentric Pulsing Hologram Energy Rings on Emitter Base
    const holoRing1 = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 0.55, 32),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    holoRing1.rotation.x = -Math.PI / 2;
    holoRing1.position.y = 1.07;
    centerGroup.add(holoRing1);

    const holoRing2 = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.85, 32),
      new THREE.MeshBasicMaterial({ color: 0x008080, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
    );
    holoRing2.rotation.x = -Math.PI / 2;
    holoRing2.position.y = 1.065;
    centerGroup.add(holoRing2);

    // Hologram Light Pillar beam
    const beamGeo = new THREE.CylinderGeometry(0.9, 1.2, 2.4, 24, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 2.2;
    centerGroup.add(beam);

    // 2. Floating Animated 3D ARSelNel Brand Monument
    const brandGroup = new THREE.Group();
    brandGroup.position.set(0, 2.4, 0);

    // 2.1 Hexagonal Cell Border (Based on assets/home/logo.svg)
    const hexShape = new THREE.Shape();
    const hexR = 0.95;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const x = Math.cos(a) * hexR;
      const y = Math.sin(a) * hexR;
      if (i === 0) hexShape.moveTo(x, y);
      else hexShape.lineTo(x, y);
    }
    hexShape.closePath();

    // Extrude outer hexagonal frame
    const extrudeSettings = {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03
    };
    const hexGeo = new THREE.ExtrudeGeometry(hexShape, extrudeSettings);
    hexGeo.center();
    const hexMat = new THREE.MeshStandardMaterial({
      color: 0x008080,
      metalness: 0.6,
      roughness: 0.25,
      emissive: 0x004040
    });
    const hexMesh = new THREE.Mesh(hexGeo, hexMat);
    brandGroup.add(hexMesh);

    // Glowing Neon Hexagon Edge Outline
    const hexEdgeGeo = new THREE.EdgesGeometry(hexGeo);
    const hexEdgeMat = new THREE.LineBasicMaterial({ color: 0x2dd4bf, linewidth: 2 });
    const hexEdges = new THREE.LineSegments(hexEdgeGeo, hexEdgeMat);
    brandGroup.add(hexEdges);

    // 2.2 Inner Translucent Cytoplasm Membrane Disc (#76d6d5 from logo.svg)
    const innerDiscGeo = new THREE.CircleGeometry(0.68, 32);
    const innerDiscMat = new THREE.MeshStandardMaterial({
      color: 0x76d6d5,
      transparent: true,
      opacity: 0.78,
      roughness: 0.1,
      metalness: 0.1,
      side: THREE.DoubleSide
    });
    const innerDisc = new THREE.Mesh(innerDiscGeo, innerDiscMat);
    innerDisc.position.z = 0.01;
    brandGroup.add(innerDisc);

    // 2.3 Center Glowing Nucleus Core (#002020 / #2dd4bf from logo.svg)
    const nucCoreGeo = new THREE.SphereGeometry(0.28, 24, 24);
    const nucCoreMat = new THREE.MeshStandardMaterial({
      color: 0x002020,
      emissive: 0x2dd4bf,
      emissiveIntensity: 0.7,
      roughness: 0.2
    });
    const nucCore = new THREE.Mesh(nucCoreGeo, nucCoreMat);
    brandGroup.add(nucCore);

    // Dedicated Point Light for ARSelNel Core Glow
    const coreLight = new THREE.PointLight(0x2dd4bf, 1.6, 8);
    coreLight.position.set(0, 0, 0.2);
    brandGroup.add(coreLight);

    // 2.4 4 Crosshair Membrane Markers (#006565 from logo.svg)
    const crossMat = new THREE.MeshStandardMaterial({ color: 0x006565, metalness: 0.5, roughness: 0.3 });
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.3, 0.06), crossMat);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.06), crossMat);
    crossV.position.z = 0.04;
    crossH.position.z = 0.04;
    brandGroup.add(crossV);
    brandGroup.add(crossH);

    // 2.5 Orbiting Dual Holographic Gimbal Rings (Turquoise & Cyan)
    const ring1Geo = new THREE.TorusGeometry(1.42, 0.025, 8, 48);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 4;
    brandGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(1.28, 0.025, 8, 48);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI / 4;
    brandGroup.add(ring2);

    // 2.6 Floating 3D Text Plaques for Identity ("ARSelNel" & "Science Adventure")
    const titlePlaque = createBrandTextPlane('ARSelNel', 'SCIENCE ADVENTURE', 2.8, 0.85);
    titlePlaque.position.set(0, -1.25, 0);
    brandGroup.add(titlePlaque);

    // 2.7 Floating Ambient Spark Particles (24 particles orbiting & floating)
    const particleGroup = new THREE.Group();
    const particleCount = 24;
    const particleMeshes = [];
    const pMat = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.85 });

    for (let p = 0; p < particleCount; p++) {
      const pMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.04 + Math.random() * 0.03), pMat);
      const angle = (p / particleCount) * Math.PI * 2;
      const radius = 1.0 + Math.random() * 0.9;
      const pY = -0.8 + Math.random() * 1.8;
      pMesh.position.set(Math.cos(angle) * radius, pY, Math.sin(angle) * radius);
      pMesh.userData = { angle, radius, speed: 0.4 + Math.random() * 0.6, yBase: pY };
      particleGroup.add(pMesh);
      particleMeshes.push(pMesh);
    }
    brandGroup.add(particleGroup);

    centerGroup.add(brandGroup);

    // Register rotation & floating animation
    animatedObjects.push({
      update(t) {
        // Slow majestic rotation of ARSelNel 3D emblem
        brandGroup.rotation.y = t * 0.45;
        brandGroup.position.y = 2.4 + Math.sin(t * 1.5) * 0.09;

        // Gimbal rings counter-rotation
        ring1.rotation.z = t * 0.6;
        ring2.rotation.x = -t * 0.55;

        // Hologram pulse
        holoRing1.material.opacity = 0.55 + Math.sin(t * 3) * 0.25;

        // Particle floating simulation
        particleMeshes.forEach((pm) => {
          pm.userData.angle += 0.015 * pm.userData.speed;
          pm.position.x = Math.cos(pm.userData.angle) * pm.userData.radius;
          pm.position.z = Math.sin(pm.userData.angle) * pm.userData.radius;
          pm.position.y = pm.userData.yBase + Math.sin(t * 2 + pm.userData.angle) * 0.15;
        });
      }
    });

    // Laboratory Accessories (Microscopes and Bubbling Flasks)
    buildLabProps(centerGroup);

    parent.add(centerGroup);
  }

  // Lab props: Cartoon Microscope & Flasks on table
  function buildLabProps(parent) {
    // Microscope
    const microGroup = new THREE.Group();
    microGroup.position.set(1.4, 0.95, 0.8);
    microGroup.rotation.y = -Math.PI / 4;

    const microBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.25, 0.05, 12),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    microGroup.add(microBase);

    const microArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.4, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f766e })
    );
    microArm.position.set(0, 0.22, -0.1);
    microGroup.add(microArm);

    const eyepiece = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 0.3, 8),
      new THREE.MeshStandardMaterial({ color: 0x64748b })
    );
    eyepiece.position.set(0, 0.42, 0.02);
    eyepiece.rotation.x = Math.PI / 6;
    microGroup.add(eyepiece);

    parent.add(microGroup);

    // Colorful Chemical Flasks
    const flaskColors = [0xec4899, 0x10b981, 0x06b6d4];
    flaskColors.forEach((col, idx) => {
      const flask = new THREE.Mesh(
        new THREE.ConeGeometry(0.12, 0.26, 12),
        new THREE.MeshStandardMaterial({
          color: col,
          transparent: true,
          opacity: 0.85,
          roughness: 0.1
        })
      );
      const angle = (idx * 0.4) - 2.2;
      flask.position.set(Math.cos(angle) * 1.6, 1.08, Math.sin(angle) * 1.6);
      parent.add(flask);
    });

    // Colorful Test Tube Rack on central table
    const ttRack = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.14, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.3 })
    );
    ttRack.position.set(-1.4, 0.98, 0.6);
    ttRack.rotation.y = Math.PI / 4;
    parent.add(ttRack);

    const ttColors = [0x22c55e, 0x06b6d4, 0xec4899, 0xf59e0b];
    ttColors.forEach((col, idx) => {
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.24, 8),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 })
      );
      const angle = Math.PI / 4;
      const offDist = -0.18 + idx * 0.12;
      tube.position.set(-1.4 + offDist * Math.cos(angle), 1.08, 0.6 - offDist * Math.sin(angle));
      parent.add(tube);
    });
  }

  // Wall posters: KSSM Animal Cell and Plant Cell
  function buildPosters(parent) {
    // Animal Cell Poster on Back Wall Left
    const animalPoster = createPosterPlane(
      '🔬 CARTA SEL HAIWAN KSSM',
      ['• Nukleus (Kawal aktiviti)', '• Membran Sel (Separuh telap)', '• Sitoplasma (Tindak balas)', '• Tiada Dinding Sel / Kloroplas'],
      '#3b82f6'
    );
    animalPoster.position.set(-5, 2.8, 10.7);
    animalPoster.rotation.y = Math.PI;
    parent.add(animalPoster);

    // Plant Cell Poster on Back Wall Right
    const plantPoster = createPosterPlane(
      '🌿 CARTA SEL TUMBUHAN KSSM',
      ['• Dinding Sel (Sokongan tetap)', '• Kloroplas (Fotosintesis)', '• Vakuol Besar (Kesegahan)', '• Nukleus & Sitoplasma'],
      '#10b981'
    );
    plantPoster.position.set(5, 2.8, 10.7);
    plantPoster.rotation.y = Math.PI;
    parent.add(plantPoster);
  }

  // Futuristic Wall Panels, Glowing LED Conduits, and Science Telemetry Displays
  function buildFuturisticWallDecorations(parent) {
    const wallDecorGroup = new THREE.Group();
    wallDecorGroup.name = 'FuturisticWallDecor';

    // 1. Dual Glowing Neon Conduit Lines running horizontally along walls
    // Upper line (Lavender / Purple at Y = 4.2)
    const upperTrimMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    const trimLeftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 21.6), upperTrimMat);
    trimLeftUpper.position.set(-8.78, 4.2, 0);
    wallDecorGroup.add(trimLeftUpper);

    const trimRightUpper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 21.6), upperTrimMat);
    trimRightUpper.position.set(8.78, 4.2, 0);
    wallDecorGroup.add(trimRightUpper);

    // Mid line (Cyan / Turquoise at Y = 2.4)
    const midTrimMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const trimLeftMid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 21.6), midTrimMat);
    trimLeftMid.position.set(-8.78, 2.4, 0);
    wallDecorGroup.add(trimLeftMid);

    const trimRightMid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 21.6), midTrimMat);
    trimRightMid.position.set(8.78, 2.4, 0);
    wallDecorGroup.add(trimRightMid);

    // 2. Vertical LED Accent Pillars between station bays (at Z = -8, -4, 0, 4, 8)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 });
    [-8, -4, 0, 4, 8].forEach(z => {
      // Left Wall Pillars
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.6, 0.35), pillarMat);
      pL.position.set(-8.82, 2.5, z);
      wallDecorGroup.add(pL);

      const pLightL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 4.4, 0.1), (z % 8 === 0 ? upperTrimMat : midTrimMat));
      pLightL.position.set(-8.72, 2.5, z);
      wallDecorGroup.add(pLightL);

      // Right Wall Pillars
      const pR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.6, 0.35), pillarMat);
      pR.position.set(8.82, 2.5, z);
      wallDecorGroup.add(pR);

      const pLightR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 4.4, 0.1), (z % 8 === 0 ? upperTrimMat : midTrimMat));
      pLightR.position.set(8.72, 2.5, z);
      wallDecorGroup.add(pLightR);
    });

    // 3. Four Science Wall Displays on side walls
    const display1 = createPosterPlane(
      '🧬 ANALISIS STRUKTUR DNA',
      ['• Heliks ganda di dalam nukleus', '• Mengawal pewarisan genetik sel', '• Menentukan sintesis protein'],
      '#8b5cf6'
    );
    display1.scale.set(0.72, 0.72, 1);
    display1.position.set(-8.72, 3.2, 4);
    display1.rotation.y = Math.PI / 2;
    wallDecorGroup.add(display1);

    const display2 = createPosterPlane(
      '⚡ PENJANAAN TENAGA ATP',
      ['• Mitokondrion: Pusat Tenaga Sel', '• Respirasi sel menghasilkan tenaga', '• Membebaskan molekul ATP'],
      '#f97316'
    );
    display2.scale.set(0.72, 0.72, 1);
    display2.position.set(-8.72, 3.2, -4);
    display2.rotation.y = Math.PI / 2;
    wallDecorGroup.add(display2);

    const display3 = createPosterPlane(
      '🌿 FOTOSINTESIS KLOROPLAS',
      ['• Klorofil menyerap cahaya suria', '• Karbon dioksida + Air -> Glukosa', '• Membebaskan oksigen ke udara'],
      '#22c55e'
    );
    display3.scale.set(0.72, 0.72, 1);
    display3.position.set(8.72, 3.2, -4);
    display3.rotation.y = -Math.PI / 2;
    wallDecorGroup.add(display3);

    const display4 = createPosterPlane(
      '🛡️ MEMBRAN & TEKANAN TURGOR',
      ['• Membran sel bersifat separa telap', '• Vakuol besar mengekalkan kesegahan', '• Dinding sel memberi sokongan'],
      '#06b6d4'
    );
    display4.scale.set(0.72, 0.72, 1);
    display4.position.set(8.72, 3.2, 4);
    display4.rotation.y = -Math.PI / 2;
    wallDecorGroup.add(display4);

    parent.add(wallDecorGroup);
  }

  // Glowing Cyan & Violet Floor Guide Lines & Station Connectors
  function buildFuturisticFloorRunners(parent) {
    const floorRunnersGroup = new THREE.Group();
    floorRunnersGroup.name = 'FuturisticFloorRunners';

    const runnerMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.45
    });
    const crossMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35
    });

    // Left and right main walkway runners (running along Z from -8.5 to 8.5 at X = -5.0 and X = 5.0)
    const runnerL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 17.0), runnerMat);
    runnerL.position.set(-5.0, 0.015, 0);
    floorRunnersGroup.add(runnerL);

    const runnerR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 17.0), runnerMat);
    runnerR.position.set(5.0, 0.015, 0);
    floorRunnersGroup.add(runnerR);

    // Cross connectors leading to station rows at Z = -6, -2, 2, 6
    [-6, -2, 2, 6].forEach(z => {
      // Line from center corridor to left station
      const branchL = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.012, 0.035), crossMat);
      branchL.position.set(-6.15, 0.015, z);
      floorRunnersGroup.add(branchL);

      // Line from center corridor to right station
      const branchR = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.012, 0.035), crossMat);
      branchR.position.set(6.15, 0.015, z);
      floorRunnersGroup.add(branchR);

      // Chevrons pointing towards stations
      const arrowGeo = new THREE.ConeGeometry(0.12, 0.22, 3);
      const arrL = new THREE.Mesh(arrowGeo, runnerMat);
      arrL.rotation.z = Math.PI / 2;
      arrL.rotation.x = -Math.PI / 2;
      arrL.position.set(-6.0, 0.018, z);
      floorRunnersGroup.add(arrL);

      const arrR = new THREE.Mesh(arrowGeo, runnerMat);
      arrR.rotation.z = -Math.PI / 2;
      arrR.rotation.x = -Math.PI / 2;
      arrR.position.set(6.0, 0.018, z);
      floorRunnersGroup.add(arrR);
    });

    parent.add(floorRunnersGroup);
  }

  // Corner Sci-Fi Lab Equipment: Computer Console, DNA Pillars & Secondary Workbench
  function buildCornerLabDecorations(parent) {
    const cornerGroup = new THREE.Group();
    cornerGroup.name = 'CornerLabDecorations';

    // 1. Futuristic Computer Server Console (Back-Left Corner: X = -6.8, Z = 9.2)
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(-6.8, 0, 9.2);
    consoleGroup.rotation.y = Math.PI / 4;

    const deskMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.7 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 0.8), deskMat);
    desk.position.y = 0.425;
    consoleGroup.add(desk);

    // Glowing Cyan Desk Trim
    const deskTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.04, 0.82),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    deskTrim.position.y = 0.85;
    consoleGroup.add(deskTrim);

    // Curved Sci-Fi Monitor Screen
    const screenMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const screen = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.5, 16, 1, true, -Math.PI / 6, Math.PI / 3), screenMat);
    screen.position.set(0, 1.15, -0.15);
    screen.rotation.y = Math.PI;
    consoleGroup.add(screen);

    // Keyboard & Server Lights
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 0.3), new THREE.MeshBasicMaterial({ color: 0x334155 }));
    kb.position.set(0, 0.86, 0.15);
    consoleGroup.add(kb);

    cornerGroup.add(consoleGroup);

    // 2. Secondary Science Workbench (Back-Right Corner: X = 6.8, Z = 9.2)
    const benchGroup = new THREE.Group();
    benchGroup.position.set(6.8, 0, 9.2);
    benchGroup.rotation.y = -Math.PI / 4;

    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 0.8), deskMat);
    bench.position.y = 0.425;
    benchGroup.add(bench);

    const benchTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.04, 0.82),
      new THREE.MeshBasicMaterial({ color: 0xa855f7 })
    );
    benchTrim.position.y = 0.85;
    benchGroup.add(benchTrim);

    // Test Tube Rack on bench
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.22, 0.18), rackMat);
    rack.position.set(0, 0.96, 0);
    benchGroup.add(rack);

    const ttColors = [0x22c55e, 0x06b6d4, 0xec4899, 0xf59e0b];
    ttColors.forEach((c, idx) => {
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.28, 8),
        new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 })
      );
      tube.position.set(-0.2 + idx * 0.13, 1.05, 0);
      benchGroup.add(tube);
    });

    cornerGroup.add(benchGroup);

    // 3. Two Decorative Rotating DNA Hologram Columns in Front Corners (X = -7.5, Z = -9.2 and X = 7.5, Z = -9.2)
    const createDnaColumn = (x, z) => {
      const dnaGroup = new THREE.Group();
      dnaGroup.position.set(x, 0, z);

      // Base & Top Pedestal Caps
      const capMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 });
      const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.25, 16), capMat);
      baseCap.position.y = 0.125;
      dnaGroup.add(baseCap);

      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.25, 16), capMat);
      topCap.position.y = 4.75;
      dnaGroup.add(topCap);

      // Glass Enclosure Cylinder
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 4.4, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.12, side: THREE.DoubleSide })
      );
      glass.position.y = 2.45;
      dnaGroup.add(glass);

      // Rotating Helix Rungs inside
      const helixGroup = new THREE.Group();
      helixGroup.position.y = 0.4;
      const rungCount = 14;
      const rungColors = [0x22c55e, 0x38bdf8, 0xa855f7, 0xf43f5e];
      for (let r = 0; r < rungCount; r++) {
        const rungMat = new THREE.MeshBasicMaterial({ color: rungColors[r % rungColors.length] });
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 6), rungMat);
        const yPos = 0.25 + (r * 0.26);
        const rotY = (r * 0.45);
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = rotY;
        rung.position.set(0, yPos, 0);
        helixGroup.add(rung);

        const nodeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const nodeL = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), nodeMat);
        nodeL.position.set(Math.cos(rotY) * 0.26, yPos, Math.sin(rotY) * 0.26);
        helixGroup.add(nodeL);

        const nodeR = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), nodeMat);
        nodeR.position.set(-Math.cos(rotY) * 0.26, yPos, -Math.sin(rotY) * 0.26);
        helixGroup.add(nodeR);
      }
      dnaGroup.add(helixGroup);

      animatedObjects.push({
        update(t) {
          helixGroup.rotation.y = t * 0.75;
        }
      });

      return dnaGroup;
    };

    cornerGroup.add(createDnaColumn(-7.5, -9.2));
    cornerGroup.add(createDnaColumn(7.5, -9.2));

    parent.add(cornerGroup);
  }

  // ==============================================================================
  // HIGH-QUALITY GLB ORGANELLE LOADER, CACHE, CLONER & THREE.BOX3 AUTO-FIT ENGINE
  // ==============================================================================

  // Bina model 3D Sitoplasma separa lut sinar bercirikan cecair gel biologi hidup (cytosol matrix + cyclosis streaming)
  // Menepati arahan KSSM & sains sel: jeli separa lut sinar dengan organel terampai, bukan pinjaman model organel lain.
  function buildCytoplasmGelVisual() {
    const gelGroup = new THREE.Group();
    gelGroup.name = 'Cytoplasm_Gel_Visual';

    // 1. Lapisan Gel Luar (Semi-translucent colloidal gel fluid — Biru cair separa lutsinar)
    const outerGeo = new THREE.IcosahedronGeometry(0.48, 3);
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.54,
      roughness: 0.16,
      metalness: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    gelGroup.add(outerMesh);

    // 2. Lapisan Sol / Matriks Dalaman (Colloidal core — Biru muda / sian lembut)
    const innerGeo = new THREE.IcosahedronGeometry(0.36, 2);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0369a1,
      emissiveIntensity: 0.20,
      transparent: true,
      opacity: 0.36,
      roughness: 0.24,
      metalness: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    gelGroup.add(innerMesh);

    // 3. Jaringan Sitoskeleton (Microfilaments & Microtubules lattice)
    const cytoskelGroup = new THREE.Group();
    const fiberColors = [0x06b6d4, 0xf59e0b, 0xa855f7];
    for (let f = 0; f < 6; f++) {
      const fCol = fiberColors[f % fiberColors.length];
      const fiberMat = new THREE.MeshStandardMaterial({
        color: fCol,
        emissive: fCol,
        emissiveIntensity: 0.20,
        roughness: 0.35,
        metalness: 0.0,
        transparent: true,
        opacity: 0.78
      });
      const fiber = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 8), fiberMat);
      fiber.rotation.set(
        (f * Math.PI) / 3 + 0.2,
        (f * Math.PI) / 4 + 0.1,
        (f * Math.PI) / 5
      );
      cytoskelGroup.add(fiber);
    }
    gelGroup.add(cytoskelGroup);

    // 4. Granul & Vesikel Terampai (Suspended metabolic granules, ribosomes & enzymes)
    const granulesGroup = new THREE.Group();
    const granColors = [0x67e8f9, 0xfde047, 0xf472b6, 0x4ade80, 0xa78bfa];
    const granuleMeshes = [];
    for (let g = 0; g < 14; g++) {
      const gCol = granColors[g % granColors.length];
      const gMat = new THREE.MeshStandardMaterial({
        color: gCol,
        emissive: gCol,
        emissiveIntensity: 0.20,
        roughness: 0.3,
        metalness: 0.0
      });
      const gSize = 0.028 + (g % 3) * 0.012;
      const gMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(gSize), gMat);
      const angle = (g / 14) * Math.PI * 2;
      const dist = 0.14 + ((g * 7) % 10) * 0.018;
      const yOff = ((g % 5) - 2) * 0.07;
      gMesh.position.set(Math.cos(angle) * dist, yOff, Math.sin(angle) * dist);
      gMesh.userData = {
        orbitAngle: angle,
        orbitDist: dist,
        orbitSpeed: 0.4 + (g % 4) * 0.2,
        baseY: yOff
      };
      granulesGroup.add(gMesh);
      granuleMeshes.push(gMesh);
    }
    gelGroup.add(granulesGroup);

    // 5. Halo Cahaya Sitosol (Bioluminescent aura)
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.58, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    auraRing.rotation.x = Math.PI / 2;
    gelGroup.add(auraRing);

    gelGroup.userData = {
      isCytoplasmGel: true,
      outerMesh,
      innerMesh,
      cytoskelGroup,
      granuleMeshes,
      updateAnimation(elapsedTime) {
        if (outerMesh) {
          const s = 1.0 + Math.sin(elapsedTime * 1.8) * 0.035;
          outerMesh.scale.set(s, 1.0 + Math.cos(elapsedTime * 1.5) * 0.03, s);
        }
        if (innerMesh) {
          const sIn = 1.0 + Math.cos(elapsedTime * 1.6) * 0.04;
          innerMesh.scale.set(sIn, sIn, sIn);
        }
        if (cytoskelGroup) {
          cytoskelGroup.rotation.y = elapsedTime * 0.15;
        }
        if (granuleMeshes) {
          granuleMeshes.forEach(gm => {
            gm.userData.orbitAngle += gm.userData.orbitSpeed * 0.015;
            gm.position.x = Math.cos(gm.userData.orbitAngle) * gm.userData.orbitDist;
            gm.position.z = Math.sin(gm.userData.orbitAngle) * gm.userData.orbitDist;
            gm.position.y = gm.userData.baseY + Math.sin(elapsedTime * 2.0 + gm.userData.orbitDist) * 0.03;
            gm.rotation.x += 0.02;
            gm.rotation.y += 0.03;
          });
        }
      }
    };

    return gelGroup;
  }

  const STATION_GLB_MAP = {
    nucleus: {
      key: 'nucleus',
      stationNumber: 1,
      stationId: 'stn-1-nucleus',
      label: 'Nukleus',
      url: '../models/nucleus_opt.glb',
      fallbackUrl: '../models/nucleus_opt.glb',
      targetSize3D: 0.95,
      targetSizeARWorld: 0.90,
      targetSizePreview: 1.35,
      targetSizeMini: 0.32,
      rot: [0.16, -0.35, 0],
      tableClearanceY: 0.14
    },
    membrane: {
      key: 'membrane',
      stationNumber: 2,
      stationId: 'stn-2-membrane',
      label: 'Membran Sel',
      url: '../models/plasma_membrane_opt.glb',
      fallbackUrl: '../models/plasma_membrane_opt.glb',
      targetSize3D: 1.25,
      targetSizeARWorld: 0.95,
      targetSizePreview: 1.50,
      targetSizeMini: 0.38,
      rot: [0.22, 0.25, Math.PI],
      tableClearanceY: 0.14
    },
    cytoplasm: {
      key: 'cytoplasm',
      stationNumber: 3,
      stationId: 'stn-3-cytoplasm',
      label: 'Sitoplasma',
      url: 'cytoplasm_gel_visual',
      fallbackUrl: 'cytoplasm_gel_visual',
      targetSize3D: 1.10,
      targetSizeARWorld: 0.85,
      targetSizePreview: 1.35,
      targetSizeMini: 0.35,
      rot: [0, 0, 0],
      tableClearanceY: 0.14
    },
    mitochondria: {
      key: 'mitochondria',
      stationNumber: 4,
      stationId: 'stn-4-mitochondria',
      label: 'Mitokondrion',
      url: '../models/mitochondria.glb',
      fallbackUrl: '../models/mitochondria.glb',
      targetSize3D: 1.16,
      targetSizeARWorld: 0.92,
      targetSizePreview: 1.48,
      targetSizeMini: 0.36,
      rot: [0.24, -0.30, 0.10],
      tableClearanceY: 0.14
    },
    chloroplast: {
      key: 'chloroplast',
      stationNumber: 5,
      stationId: 'stn-5-chloroplast',
      label: 'Kloroplas',
      url: '../models/chloroplast%20(1).glb',
      fallbackUrl: '../models/chloroplast%20(1).glb',
      targetSize3D: 1.15,
      targetSizeARWorld: 0.90,
      targetSizePreview: 1.40,
      targetSizeMini: 0.35,
      rot: [0.35, 0.20, 0],
      tableClearanceY: 0.14
    },
    wall: {
      key: 'wall',
      stationNumber: 6,
      stationId: 'stn-6-cellwall',
      label: 'Dinding Sel',
      url: '../models/cell_wall.glb',
      fallbackUrl: '../models/cell_wall.glb',
      targetSize3D: 1.15,
      targetSizeARWorld: 0.90,
      targetSizePreview: 1.40,
      targetSizeMini: 0.35,
      rot: [0.20, 0.30, 0],
      tableClearanceY: 0.14
    },
    vacuole: {
      key: 'vacuole',
      stationNumber: 7,
      stationId: 'stn-7-vacuole',
      label: 'Vakuol',
      url: '../models/vacuole.glb',
      fallbackUrl: '../models/vacuole.glb',
      targetSize3D: 1.20,
      targetSizeARWorld: 0.90,
      targetSizePreview: 1.40,
      targetSizeMini: 0.35,
      rot: [0.20, 0.25, 0],
      tableClearanceY: 0.14
    },
    animal: {
      key: 'animal',
      stationNumber: 8,
      stationId: 'stn-8-comparison',
      label: 'Sel Haiwan',
      url: '../models/animal_cell_final.glb',
      fallbackUrl: '../models/animal_cell_final.glb',
      targetSize3D: 0.72,
      targetSizeARWorld: 0.85,
      targetSizePreview: 0.95,
      targetSizeMini: 0.32,
      rot: [0.18, -0.25, 0],
      tableClearanceY: 0.20
    },
    plant: {
      key: 'plant',
      stationNumber: 8,
      stationId: 'stn-8-comparison',
      label: 'Sel Tumbuhan',
      url: '../models/plant_cell_arselnel.glb',
      fallbackUrl: '../models/plant_cell_arselnel.glb',
      targetSize3D: 0.76,
      targetSizeARWorld: 0.88,
      targetSizePreview: 0.98,
      targetSizeMini: 0.32,
      rot: [0.18, 0.25, 0],
      tableClearanceY: 0.20
    },
    er: {
      key: 'er',
      stationNumber: 8,
      stationId: 'stn-8-comparison',
      label: 'Retikulum Endoplasma',
      url: '',
      fallbackUrl: '',
      targetSize3D: 1.15,
      targetSizeARWorld: 0.88,
      targetSizePreview: 1.40,
      targetSizeMini: 0.32,
      rot: [0.26, 0.20, 0],
      tableClearanceY: 0.14
    },
    chest: {
      key: 'chest',
      stationNumber: 99,
      stationId: 'treasure_chest',
      label: 'Peti Harta Karun',
      url: '',
      fallbackUrl: '',
      targetSize3D: 0.90,
      targetSizeARWorld: 0.95,
      targetSizePreview: 1.20,
      targetSizeMini: 0.35,
      rot: [0, 0, 0],
      tableClearanceY: 0.14
    }
  };

  const cachedOrganelleGLBs = {};
  const pendingGLBPromises = {};
  const glbDiagnostics = {};
  let erExhibitGroup = null;

  // Gabungkan mesh yang berkongsi material yang sama untuk mengurangkan draw calls pada iPad/mudah alih
  // sambil mengekalkan 100% bentuk, warna PBR dan tekstur asal model GLB
  function batchOptimizeGLBScene(sourceScene) {
    sourceScene.updateMatrixWorld(true);
    const meshes = [];
    sourceScene.traverse(node => {
      if (node.isMesh && node.geometry) {
        if (node.name === 'Labels') {
          node.visible = false;
          return;
        }
        meshes.push(node);
      }
    });

    // Hanya gabungkan jika model mempunyai banyak pecahan mesh (> 16 mesh, cth: plasma_membrane 38 mesh / ER 10,008 mesh)
    if (meshes.length <= 16) {
      return sourceScene;
    }

    const byMaterial = new Map();
    meshes.forEach(m => {
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      const key = mat ? mat.uuid : 'default';
      if (!byMaterial.has(key)) {
        byMaterial.set(key, { material: mat, list: [] });
      }
      byMaterial.get(key).list.push(m);
    });

    const batchedGroup = new THREE.Group();
    batchedGroup.name = (sourceScene.name || 'GLBScene') + '_Batched';

    byMaterial.forEach(({ material, list }) => {
      let totalVerts = 0;
      let totalIndices = 0;
      let hasUV = false;

      const worldGeos = list.map(mesh => {
        const g = mesh.geometry.clone();
        g.applyMatrix4(mesh.matrixWorld);
        if (!g.attributes.normal) g.computeVertexNormals();
        const pos = g.attributes.position;
        totalVerts += pos.count;
        if (g.attributes.uv) hasUV = true;
        if (g.index) {
          totalIndices += g.index.count;
        } else {
          totalIndices += pos.count;
        }
        return g;
      });

      const mergedPos = new Float32Array(totalVerts * 3);
      const mergedNorm = new Float32Array(totalVerts * 3);
      const mergedUV = hasUV ? new Float32Array(totalVerts * 2) : null;
      const mergedIdx = new Uint32Array(totalIndices);

      let vOffset = 0;
      let iOffset = 0;

      worldGeos.forEach(g => {
        const pos = g.attributes.position;
        const norm = g.attributes.normal;
        const uv = g.attributes.uv;
        const count = pos.count;

        mergedPos.set(pos.array, vOffset * 3);
        if (norm && norm.array.length === count * 3) {
          mergedNorm.set(norm.array, vOffset * 3);
        }
        if (hasUV && uv && uv.array.length === count * 2) {
          mergedUV.set(uv.array, vOffset * 2);
        }

        if (g.index) {
          const idxArr = g.index.array;
          for (let k = 0; k < idxArr.length; k++) {
            mergedIdx[iOffset + k] = idxArr[k] + vOffset;
          }
          iOffset += idxArr.length;
        } else {
          for (let k = 0; k < count; k++) {
            mergedIdx[iOffset + k] = vOffset + k;
          }
          iOffset += count;
        }
        vOffset += count;
        g.dispose();
      });

      const mergedGeo = new THREE.BufferGeometry();
      mergedGeo.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
      mergedGeo.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
      if (mergedUV) {
        mergedGeo.setAttribute('uv', new THREE.BufferAttribute(mergedUV, 2));
      }
      mergedGeo.setIndex(new THREE.BufferAttribute(mergedIdx, 1));
      mergedGeo.computeBoundingBox();
      mergedGeo.computeBoundingSphere();

      const batchedMesh = new THREE.Mesh(mergedGeo, material);
      batchedMesh.name = (material && material.name) ? `Batched_${material.name}` : 'Batched_OrganelleMesh';
      batchedGroup.add(batchedMesh);
    });

    return batchedGroup;
  }

  // Fasa A.5: Pemulihan & Penambahbaikan Material PBR Organel Pendidikan Sains Tingkatan 1
  // Memastikan semua 8 stesen mempunyai warna saintifik yang terang, jelas, bertekstur & tidak pernah hitam (#000000) pada iPad Safari
  function applyOrganelleEducationalMaterial(m, key, nodeName = '', cloneTextureWrapper = false) {
    if (!m) return m;
    let c = m.clone();

    // Tukar MeshBasicMaterial (contoh: KHR_materials_unlit pada model GLB lama) kepada MeshStandardMaterial
    // supaya model mempunyai kedalaman pencahayaan 3D (bukan flat) dan sokongan emissive lembut
    if (!c.isMeshStandardMaterial || c.type !== 'MeshStandardMaterial') {
      const upgraded = new THREE.MeshStandardMaterial({
        name: c.name || 'UpgradedOrganelleMat',
        color: c.color ? c.color.clone() : new THREE.Color(0xffffff),
        map: c.map || null,
        transparent: !!c.transparent,
        opacity: typeof c.opacity === 'number' ? c.opacity : 1.0,
        alphaTest: c.alphaTest || 0,
        roughness: 0.42,
        metalness: 0.0,
        side: THREE.DoubleSide
      });
      c = upgraded;
    }

    c.side = THREE.DoubleSide;
    c.metalness = 0.0;
    c.metalnessMap = null;
    c.vertexColors = false; // Elakkan atribut COLOR_0 gelap menghitamkan tekstur/warna

    if (c.map) {
      if (cloneTextureWrapper && c.map.image) {
        const clonedTex = c.map.clone();
        clonedTex.image = c.map.image;
        clonedTex.flipY = c.map.flipY;
        clonedTex.encoding = THREE.sRGBEncoding;
        clonedTex.needsUpdate = true;
        c.map = clonedTex;
      } else {
        c.map.encoding = THREE.sRGBEncoding;
        initTextureForGPU(c.map);
      }
    }
    if (c.emissiveMap) {
      c.emissiveMap.encoding = THREE.sRGBEncoding;
    }

    const matName = String(c.name || '').toLowerCase();
    const nName = String(nodeName || '').toLowerCase();

    if (key === 'nucleus') {
      // Stesen 1 — Nukleus: Ungu / violet kaya dengan nukleolus lebih terang & kromatin jelas
      c.map = null;
      c.normalMap = null;
      if (matName.includes('material.002') || nName.includes('nucleolus') || nName.includes('material_002')) {
        // Nukleolus (Teras dalaman lebih terang — magenta / violet cerah)
        c.color.setHex(0xec4899);
        c.emissive.setHex(0x831843);
        c.emissiveIntensity = 0.22;
        c.roughness = 0.40;
      } else if (matName.includes('material.003') || nName.includes('chromatin') || nName.includes('material_003')) {
        // Benang Kromatin / DNA (Kuning keemasan jelas)
        c.color.setHex(0xf59e0b);
        c.emissive.setHex(0x78350f);
        c.emissiveIntensity = 0.18;
        c.roughness = 0.42;
      } else if (matName.includes('material.004') || nName.includes('material_004')) {
        // Liang Nukleus / Nuclear Pores (Ungu lavender terang)
        c.color.setHex(0xd8b4fe);
        c.emissive.setHex(0x581c87);
        c.emissiveIntensity = 0.15;
        c.roughness = 0.45;
      } else {
        // Membran Nukleus Luar (Material.001 — Ungu / Violet diraja yang jelas & kontras tinggi)
        c.color.setHex(0x6d28d9);
        c.emissive.setHex(0x2e1065);
        c.emissiveIntensity = 0.12;
        c.roughness = 0.55;
      }
    } else if (key === 'membrane') {
      // Stesen 2 — Membran Sel: Kuning lembut / biru lapisan fosfolipid
      if (matName.includes('lipid')) {
        c.color.setHex(0xeab308);
        c.emissive.setHex(0x713f12);
        c.emissiveIntensity = 0.12;
        c.roughness = 0.48;
      } else if (matName.includes('protein1') || matName.includes('protein3')) {
        c.color.setHex(0x0284c7);
        c.emissive.setHex(0x0c4a6e);
        c.emissiveIntensity = 0.14;
        c.roughness = 0.44;
      } else if (matName.includes('protein2')) {
        c.color.setHex(0xdb2777);
        c.emissive.setHex(0x831843);
        c.emissiveIntensity = 0.14;
        c.roughness = 0.45;
      } else {
        c.color.setHex(0x0d9488);
        c.emissive.setHex(0x134e4a);
        c.emissiveIntensity = 0.14;
        c.roughness = 0.45;
      }
    } else if (key === 'mitochondria') {
      // Stesen 4 — Mitokondrion: Merah-jingga kaya dengan lipatan dalaman (krista) jelas
      if (matName.includes('object_2') || matName.includes('object_4') || nName.includes('object_2') || nName.includes('object_4')) {
        // Lipatan dalaman krista & matriks (Jingga keemasan kontras dengan kulit luar merah-jingga)
        c.color.setHex(0xf97316);
        c.emissive.setHex(0x9a3412);
        c.emissiveIntensity = 0.14;
        c.roughness = 0.50;
      } else {
        // Membran luar & keratan rentas (Merah-jingga pekat #dc2626 / #ea580c)
        c.color.setHex(0xdc2626);
        c.emissive.setHex(0x7f1d1d);
        c.emissiveIntensity = 0.14;
        c.roughness = 0.52;
      }
    } else if (key === 'chloroplast') {
      // Stesen 5 — Kloroplas: Hijau terang dengan cakera tilakoid hijau gelap
      if (matName.includes('06_-_default')) {
        // Cakera tilakoid / grana (Hijau zamrud gelap yang jelas)
        c.color.setHex(0x14532d);
        c.emissive.setHex(0x052e16);
        c.emissiveIntensity = 0.14;
        c.roughness = 0.45;
      } else {
        // Membran kloroplas & stroma (Hijau terang)
        c.color.setHex(0x16a34a);
        c.emissive.setHex(0x14532d);
        c.emissiveIntensity = 0.14;
        c.roughness = 0.48;
      }
    } else if (key === 'wall') {
      // Stesen 6 — Dinding Sel: Hijau zamrud / struktur selulosa jelas
      c.color.setHex(0x059669);
      c.emissive.setHex(0x064e3b);
      c.emissiveIntensity = 0.14;
      c.roughness = 0.48;
    } else if (key === 'vacuole') {
      // Stesen 7 — Vakuol: Biru muda separa lutsinar
      if (matName.includes('material.022') || c.transparent) {
        c.color.setHex(0x38bdf8);
        c.emissive.setHex(0x0369a1);
        c.emissiveIntensity = 0.15;
        c.transparent = true;
        c.opacity = 0.62;
        c.roughness = 0.28;
      } else {
        c.color.setHex(0x0284c7);
        c.emissive.setHex(0x0c4a6e);
        c.emissiveIntensity = 0.16;
        c.roughness = 0.40;
      }
    } else if (key === 'er') {
      // Stesen 8 — Retikulum Endoplasma: Ungu / merah jambu berstruktur jelas
      if (matName.includes('cekirdek')) {
        c.color.setHex(0x7e22ce);
        c.emissive.setHex(0x3b0764);
        c.emissiveIntensity = 0.12;
        c.roughness = 0.52;
      } else if (matName.includes('material.001')) {
        c.color.setHex(0xdb2777);
        c.emissive.setHex(0x500724);
        c.emissiveIntensity = 0.12;
        c.roughness = 0.50;
      } else {
        c.color.setHex(0xc026d3);
        c.emissive.setHex(0x4a044e);
        c.emissiveIntensity = 0.12;
        c.roughness = 0.52;
      }
    } else if (key === 'plant') {
      // Stesen 8 — Sel Tumbuhan (plant_cell_arselnel.glb): Kekalkan warna, tekstur & bahan asal GLB
      if (typeof c.roughness === 'number' && c.roughness < 0.25) c.roughness = 0.42;
      c.side = THREE.DoubleSide;
    } else if (key === 'animal') {
      // Stesen 8 — Sel Haiwan (animal_cell_final.glb, termasuk Jasad Golgi merah jambu / ungu lembut)
      if (c.roughness < 0.35) c.roughness = 0.48;
      if (c.color) {
        if (c.color.r < 0.26 && c.color.g < 0.18 && c.color.b < 0.45) {
          c.color.setHex(0x9333ea);
          c.emissive.setHex(0x3b0764);
          c.emissiveIntensity = 0.12;
        } else {
          c.emissive.copy(c.color).multiplyScalar(0.15);
          if (c.emissive.getHex() === 0) c.emissive.setHex(0x4a044e);
          c.emissiveIntensity = 0.85;
        }
      }
    } else {
      if (c.roughness < 0.25) c.roughness = 0.40;
      if (c.color && c.color.r < 0.15 && c.color.g < 0.15 && c.color.b < 0.15 && !c.map) {
        c.color.setHex(0xe2e8f0);
      }
      if (c.emissive && c.emissive.getHex() === 0) {
        c.emissive.setHex(0x1e293b);
        c.emissiveIntensity = 0.15;
      }
    }

    c.needsUpdate = true;
    return c;
  }

  // Muat turun & cache model GLB secara asynchronous dengan semakan ralat & statistik penuh
  function loadAndCacheOrganelleGLB(key) {
    const cfg = STATION_GLB_MAP[key];
    if (!cfg) return Promise.reject(new Error(`Tiada konfigurasi GLB untuk kunci: ${key}`));

    if (cachedOrganelleGLBs[key]) {
      return Promise.resolve(cachedOrganelleGLBs[key]);
    }
    if (pendingGLBPromises[key]) {
      return pendingGLBPromises[key];
    }

    // Untuk Sitoplasma, hasilkan visual gel biologi separa lut sinar beranimasi siklosis secara terus
    if (key === 'cytoplasm') {
      const gelScene = buildCytoplasmGelVisual();
      cachedOrganelleGLBs['cytoplasm'] = gelScene;
      glbDiagnostics['cytoplasm'] = {
        key: 'cytoplasm',
        label: cfg.label,
        stationNumber: cfg.stationNumber,
        stationId: cfg.stationId,
        url: 'cytoplasm_gel_visual',
        usedFallbackUrl: false,
        loaded: true,
        status: 'OK_BIOLOGICAL_GEL',
        loadMs: 1,
        rawMeshCount: 16,
        batchedMeshCount: 16,
        materialCount: 4,
        textureCount: 0,
        vertexCount: 380,
        triangleCount: 520
      };
      return Promise.resolve(gelScene);
    }

    if (typeof THREE.GLTFLoader === 'undefined') {
      return Promise.reject(new Error('THREE.GLTFLoader tidak tersedia'));
    }

    // Fasa A.5: Paksa GLTFLoader menggunakan THREE.TextureLoader (elemen <img> standard)
    // dan bukannya THREE.ImageBitmapLoader yang menyebabkan tekstur GLB menjadi hitam pada Safari iPadOS (Three.js PR #22426)
    if (typeof THREE !== 'undefined' && THREE.TextureLoader) {
      THREE.ImageBitmapLoader = THREE.TextureLoader;
    }

    if (!cfg || !cfg.url) {
      return Promise.reject(new Error('Model GLB tidak diaktifkan untuk kunci: ' + key));
    }
    const loader = new THREE.GLTFLoader();
    if (typeof THREE.DRACOLoader !== 'undefined') {
      if (!window.__arselnelSharedDracoLoader) {
        const dl = new THREE.DRACOLoader();
        dl.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/');
        window.__arselnelSharedDracoLoader = dl;
      }
      loader.setDRACOLoader(window.__arselnelSharedDracoLoader);
    }
    if (THREE.TextureLoader) {
      loader.textureLoader = new THREE.TextureLoader(loader.manager);
    }
    const t0 = performance.now();

    const tryLoadUrl = (urlToLoad, isFallback) => new Promise((resolve, reject) => {
      const candidateUrls = [
        urlToLoad,
        encodeURI(urlToLoad),
        decodeURI(urlToLoad),
        urlToLoad.replace(/^\.\.\//, ''),
        '/' + urlToLoad.replace(/^\.\.\//, '')
      ].filter((u, i, arr) => arr.indexOf(u) === i);

      let curIdx = 0;
      function attemptNext() {
        if (curIdx >= candidateUrls.length) {
          reject(new Error(`Fail GLB tidak dapat dimuatkan dari semua varian URL: ${urlToLoad}`));
          return;
        }
        const targetUrl = candidateUrls[curIdx++];
        loader.load(
          targetUrl,
          gltf => {
            if (!gltf || !gltf.scene) {
              attemptNext();
              return;
            }

            let rawMeshCount = 0;
            let vertexCount = 0;
            let triangleCount = 0;
            const matSet = new Set();
            const texSet = new Set();

            gltf.scene.traverse(node => {
              if (!node.isMesh) return;
              if (node.name === 'Labels' || node.name === 'Sphere' || node.name === 'gel-material') {
                node.visible = false;
                return;
              }
              rawMeshCount++;
              const g = node.geometry;
              if (g && g.attributes && g.attributes.position) {
                vertexCount += g.attributes.position.count;
                triangleCount += g.index ? (g.index.count / 3) : (g.attributes.position.count / 3);
              }
              const upgradeNodeMat = m => {
                if (!m) return m;
                const upgraded = applyOrganelleEducationalMaterial(m, key, node.name, false);
                matSet.add(upgraded.uuid);
                ['map', 'emissiveMap'].forEach(tKey => {
                  if (upgraded[tKey]) {
                    upgraded[tKey].encoding = THREE.sRGBEncoding;
                    initTextureForGPU(upgraded[tKey]);
                    texSet.add(upgraded[tKey].uuid);
                  }
                });
                ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach(tKey => {
                  if (upgraded[tKey]) texSet.add(upgraded[tKey].uuid);
                });
                return upgraded;
              };
              node.material = Array.isArray(node.material)
                ? node.material.map(upgradeNodeMat)
                : upgradeNodeMat(node.material);
            });

            const rawBox = new THREE.Box3().setFromObject(gltf.scene);
            const rawSize = rawBox.getSize(new THREE.Vector3());
            const rawCenter = rawBox.getCenter(new THREE.Vector3());

            const optimizedScene = batchOptimizeGLBScene(gltf.scene);
            let finalMeshCount = 0;
            optimizedScene.traverse(n => { if (n.isMesh && n.visible !== false) finalMeshCount++; });

            const loadMs = Math.round(performance.now() - t0);
            cachedOrganelleGLBs[key] = optimizedScene;
            if (key === 'animal') cachedGltfScenes.animal = optimizedScene;
            if (key === 'plant') cachedGltfScenes.plant = optimizedScene;

            glbDiagnostics[key] = {
              ...(glbDiagnostics[key] || {}),
              key,
              label: cfg.label,
              stationNumber: cfg.stationNumber,
              stationId: cfg.stationId,
              url: targetUrl,
              usedFallbackUrl: !!isFallback,
              loaded: true,
              status: 'OK',
              loadMs,
              rawMin: [+rawBox.min.x.toFixed(3), +rawBox.min.y.toFixed(3), +rawBox.min.z.toFixed(3)],
              rawMax: [+rawBox.max.x.toFixed(3), +rawBox.max.y.toFixed(3), +rawBox.max.z.toFixed(3)],
              rawSize: [+rawSize.x.toFixed(3), +rawSize.y.toFixed(3), +rawSize.z.toFixed(3)],
              rawCenter: [+rawCenter.x.toFixed(3), +rawCenter.y.toFixed(3), +rawCenter.z.toFixed(3)],
              rawMeshCount,
              batchedMeshCount: finalMeshCount,
              materialCount: matSet.size,
              textureCount: texSet.size,
              vertexCount,
              triangleCount: Math.round(triangleCount)
            };

            resolve(optimizedScene);
          },
          undefined,
          err => {
            attemptNext();
          }
        );
      }
      attemptNext();
    });

    pendingGLBPromises[key] = tryLoadUrl(cfg.url, false).catch(err => {
      if (cfg.fallbackUrl && cfg.fallbackUrl !== cfg.url) {
        return tryLoadUrl(cfg.fallbackUrl, true);
      }
      glbDiagnostics[key] = {
        key,
        label: cfg.label,
        url: cfg.url,
        loaded: false,
        status: 'FALLBACK_PROCEDURAL',
        error: String(err && err.message ? err.message : err)
      };
      throw err;
    });

    return pendingGLBPromises[key];
  }

  // Clone scene GLB yang telah di-cache, auto-center & auto-scale menggunakan THREE.Box3,
  // serta letakkan tepat di atas meja pameran tanpa menembusi meja atau terapung terlalu tinggi.
  function mountGLBIntoContainer(containerGroup, key, modeType, meta = {}) {
    const cfg = STATION_GLB_MAP[key];
    if (!cfg || !containerGroup) return Promise.resolve(false);

    const applyMetadataToTree = (rootObj, isGLB) => {
      const mergedMeta = {
        stationId: meta.stationId || cfg.stationId,
        stationNumber: meta.stationNumber || cfg.stationNumber,
        stationIndex: typeof meta.stationIndex === 'number' ? meta.stationIndex : (cfg.stationNumber - 1),
        id: meta.organelleId || key,
        organelleId: meta.organelleId || key,
        glbKey: key,
        isMiniStation: !!meta.isMiniStation,
        pickable: true,
        isGLBModel: !!isGLB
      };
      rootObj.userData = { ...rootObj.userData, ...mergedMeta };
      rootObj.traverse(child => {
        if (child.isMesh) {
          child.userData = { ...child.userData, ...mergedMeta };
          if (meta.registerARPickable && !arPickableObjects.includes(child)) {
            arPickableObjects.push(child);
          }
        }
      });
    };

    // Tandakan metadata pada fallback sedia ada sementara menunggu GLB selesai dimuatkan
    applyMetadataToTree(containerGroup, false);

    // Khas untuk Sitoplasma: Visual Gel Biologi Separa Lut Sinar
    if (key === 'cytoplasm') {
      const gelVisual = buildCytoplasmGelVisual();
      containerGroup.clear();
      containerGroup.add(gelVisual);
      containerGroup.userData.isGLBMounted = true;
      containerGroup.userData.glbKey = 'cytoplasm';
      containerGroup.userData.isCytoplasmGel = true;
      containerGroup.userData.gelVisual = gelVisual;
      if (meta.alignOnTable) {
        const tableTopY = typeof meta.tableTopY === 'number' ? meta.tableTopY : 0.97;
        const clearanceY = typeof meta.clearanceY === 'number' ? meta.clearanceY : (cfg.tableClearanceY || 0.14);
        const targetCenterY = tableTopY + clearanceY + 0.45;
        containerGroup.position.y = targetCenterY;
        containerGroup.userData.baseY = targetCenterY;
        containerGroup.userData.tableTopY = tableTopY;
        containerGroup.userData.clearanceY = clearanceY;
        containerGroup.userData.fittedMinY = +(targetCenterY - 0.45).toFixed(3);
        containerGroup.userData.fittedMaxY = +(targetCenterY + 0.45).toFixed(3);
      }
      applyMetadataToTree(containerGroup, true);
      if (!glbDiagnostics['cytoplasm']) {
        glbDiagnostics['cytoplasm'] = {
          key: 'cytoplasm', label: 'Sitoplasma', stationNumber: 3, stationId: 'stn-3-cytoplasm',
          url: 'cytoplasm_gel_visual', usedFallbackUrl: false, loaded: true, status: 'OK_BIOLOGICAL_GEL',
          loadMs: 1, vertexCount: 380, triangleCount: 520, mounts: {}
        };
      }
      glbDiagnostics['cytoplasm'].mounts = glbDiagnostics['cytoplasm'].mounts || {};
      glbDiagnostics['cytoplasm'].mounts[modeType || '3d'] = { targetSize: 0.9, scaleFactor: 1 };
      return Promise.resolve(true);
    }

    return loadAndCacheOrganelleGLB(key)
      .then(cachedScene => {
        // Clone struktur scene & clone material supaya highlight emissive pada satu stesen tidak menjejaskan stesen lain
        const clonedScene = cachedScene.clone(true);
        clonedScene.traverse(node => {
          if (!node.isMesh) return;
          if (node.name === 'Labels' || node.name === 'Sphere' || node.name === 'gel-material') {
            node.visible = false;
            return;
          }
          const cloneMat = m => applyOrganelleEducationalMaterial(m, key, node.name, modeType === 'preview');
          node.material = Array.isArray(node.material) ? node.material.map(cloneMat) : cloneMat(node.material);
          node.castShadow = (modeType === '3d');
          node.receiveShadow = (modeType === '3d');
          node.frustumCulled = false; // Pastikan model organel sentiasa sedia di GPU tanpa risiko tekstur hilang apabila kamera pusing 360°
        });

        // 1. Kira THREE.Box3 asal & auto-center pada (0, 0, 0)
        clonedScene.updateMatrixWorld(true);
        const rawBox = new THREE.Box3().setFromObject(clonedScene);
        const rawSize = rawBox.getSize(new THREE.Vector3());
        const rawCenter = rawBox.getCenter(new THREE.Vector3());
        const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;

        let targetSize = cfg.targetSize3D || 1.05;
        if (modeType === 'ar-world') targetSize = cfg.targetSizeARWorld || 1.45;
        else if (modeType === 'preview') targetSize = cfg.targetSizePreview || 1.40;
        else if (modeType === 'mini') targetSize = cfg.targetSizeMini || 0.34;
        if (typeof meta.customTargetSize === 'number') targetSize = meta.customTargetSize;

        const scaleFactor = targetSize / maxDim;

        const centerWrap = new THREE.Group();
        centerWrap.name = `GLBCentered_${key}`;
        clonedScene.position.set(
          -rawCenter.x * scaleFactor,
          -rawCenter.y * scaleFactor,
          -rawCenter.z * scaleFactor
        );
        clonedScene.scale.setScalar(scaleFactor);
        centerWrap.add(clonedScene);

        const pivotWrap = new THREE.Group();
        pivotWrap.name = `GLBPivot_${key}`;
        const rot = meta.rot || cfg.rot || [0, 0, 0];
        pivotWrap.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
        pivotWrap.add(centerWrap);

        // 2. Kira THREE.Box3 dalam ruang tempatan (SEBELUM dimasukkan ke dalam containerGroup yang mempunyai transform dunia!)
        pivotWrap.updateMatrixWorld(true);
        const fittedBox = new THREE.Box3().setFromObject(pivotWrap);
        const fittedSize = fittedBox.getSize(new THREE.Vector3());
        const fittedCenter = fittedBox.getCenter(new THREE.Vector3());

        // Centerkan semula paksi X, Y, Z tepat pada (0, 0, 0) tempatan selepas putaran
        pivotWrap.position.set(-fittedCenter.x, -fittedCenter.y, -fittedCenter.z);

        // Bersihkan model prosedur lama dan gantikan dengan model GLB beresolusi tinggi
        containerGroup.clear();
        containerGroup.add(pivotWrap);

        if (meta.alignOnTable) {
          const tableTopY = typeof meta.tableTopY === 'number' ? meta.tableTopY : 0.97;
          const clearanceY = typeof meta.clearanceY === 'number' ? meta.clearanceY : (cfg.tableClearanceY || 0.14);
          const halfHeight = fittedSize.y / 2;
          const targetCenterY = tableTopY + clearanceY + halfHeight;
          containerGroup.position.y = targetCenterY;
          containerGroup.userData.baseY = targetCenterY;
          containerGroup.userData.tableTopY = tableTopY;
          containerGroup.userData.clearanceY = clearanceY;
          containerGroup.userData.fittedMinY = +(targetCenterY - halfHeight).toFixed(3);
          containerGroup.userData.fittedMaxY = +(targetCenterY + halfHeight).toFixed(3);
        }

        containerGroup.userData.isGLBMounted = true;
        containerGroup.userData.glbKey = key;
        containerGroup.userData.scaleFactor = +scaleFactor.toFixed(5);
        containerGroup.userData.fittedSize = [+fittedSize.x.toFixed(3), +fittedSize.y.toFixed(3), +fittedSize.z.toFixed(3)];

        applyMetadataToTree(containerGroup, true);

        // Simpan diagnostik per-mod untuk laporan & ujian automatik
        if (glbDiagnostics[key]) {
          if (!glbDiagnostics[key].mounts) glbDiagnostics[key].mounts = {};
          const worldPos = new THREE.Vector3();
          containerGroup.getWorldPosition(worldPos);
          glbDiagnostics[key].mounts[modeType] = {
            targetSize,
            scaleFactor: +scaleFactor.toFixed(5),
            fittedSize: [+fittedSize.x.toFixed(3), +fittedSize.y.toFixed(3), +fittedSize.z.toFixed(3)],
            localPos: [+containerGroup.position.x.toFixed(3), +containerGroup.position.y.toFixed(3), +containerGroup.position.z.toFixed(3)],
            worldPos: [+worldPos.x.toFixed(3), +worldPos.y.toFixed(3), +worldPos.z.toFixed(3)],
            tableTopY: meta.tableTopY || null,
            fittedMinY: containerGroup.userData.fittedMinY || null,
            fittedMaxY: containerGroup.userData.fittedMaxY || null
          };
        }

        return true;
      })
      .catch(err => {
        console.warn(`Fallback prosedur digunakan untuk ${key} (${modeType}):`, err);
        return false;
      });
  }

  // Laraskan kedudukan model prosedur (Stesen 3, 5, 6, 7) di atas meja menggunakan THREE.Box3
  function alignProceduralOnTable(containerGroup, tableTopY, clearanceY, meta = {}) {
    containerGroup.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(containerGroup);
    const size = box.getSize(new THREE.Vector3());
    const halfH = (size.y || 0.6) / 2;
    const targetY = tableTopY + clearanceY + halfH;
    containerGroup.position.y = targetY;
    containerGroup.userData = {
      ...containerGroup.userData,
      stationId: meta.stationId,
      stationNumber: meta.stationNumber,
      stationIndex: meta.stationIndex,
      id: meta.organelleId,
      organelleId: meta.organelleId,
      pickable: true,
      isGLBMounted: false,
      baseY: targetY,
      tableTopY,
      clearanceY,
      fittedSize: [+size.x.toFixed(3), +size.y.toFixed(3), +size.z.toFixed(3)],
      fittedMinY: +(targetY - halfH).toFixed(3),
      fittedMaxY: +(targetY + halfH).toFixed(3)
    };
    containerGroup.traverse(child => {
      if (child.isMesh) {
        child.userData = {
          ...child.userData,
          stationId: meta.stationId,
          stationNumber: meta.stationNumber,
          stationIndex: meta.stationIndex,
          id: meta.organelleId,
          organelleId: meta.organelleId,
          pickable: true
        };
      }
    });
  }

  // Pameran Tambahan: Retikulum Endoplasma (menggunakan models/endoplasmic_reticulum.glb tanpa mengganggu 8 stesen utama)
  function buildSupplementaryERExhibit(parent) {
    const erGroup = new THREE.Group();
    erGroup.name = 'SupplementaryExhibit_EndoplasmicReticulum';
    erGroup.position.set(0, 0, -5.2);
    erGroup.userData = {
      stationId: 'exhibit-er',
      organelleId: 'er',
      isSupplementaryExhibit: true,
      title: 'Retikulum Endoplasma',
      description: 'Pameran Tambahan Sains Sel: Retikulum Endoplasma ialah rangkaian membran berlipat yang bersambung dengan membran nukleus. Ia berfungsi mengangkut protein (Retikulum Endoplasma Kasar yang mempunyai ribosom) serta mensintesis lipid (Retikulum Endoplasma Licin).'
    };

    // Meja Pameran Tambahan
    const baseMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.9, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x11232e, metalness: 0.35, roughness: 0.35 })
    );
    baseMesh.position.y = 0.45;
    baseMesh.castShadow = true;
    erGroup.add(baseMesh);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.80, 0.10, 1.15),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    stripe.position.y = 0.89;
    erGroup.add(stripe);

    const plaque = createTextPlane('🧬 PAMERAN TAMBAHAN: RETIKULUM ENDOPLASMA', '#38bdf8', 1.85, 0.38);
    plaque.position.set(0, 2.28, -0.28);
    erGroup.add(plaque);

    const erContainer = new THREE.Group();
    erContainer.position.set(0, 1.38, 0.12);
    // Fallback prosedur sementara GLB dimuatkan secara malas (lazy load)
    const fallbackER = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.28, 0.08, 48, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
    );
    erContainer.add(fallbackER);
    erGroup.add(erContainer);

    // Lazy-load endoplasmic_reticulum selepas stesen utama dimulakan supaya permulaan pantas pada iPad
    setTimeout(() => {
      mountGLBIntoContainer(erContainer, 'er', '3d', {
        stationId: 'exhibit-er',
        stationNumber: 9,
        stationIndex: -2,
        organelleId: 'er',
        alignOnTable: true,
        tableTopY: 0.94,
        clearanceY: 0.14
      });
    }, 150);

    animatedObjects.push({
      update(t) {
        const baseY = erContainer.userData.baseY || 1.38;
        erContainer.rotation.y = t * 0.35;
        erContainer.position.y = baseY + Math.sin(t * 1.4) * 0.02;
      }
    });

    erExhibitGroup = erGroup;
    parent.add(erGroup);
  }

  // ==============================================================================
  // 8 INTERACTIVE STATIONS CREATION
  // ==============================================================================

  let walkthroughStationsGroup = null;

  function buildStations() {
    stationMeshes = [];

    if (!walkthroughStationsGroup) {
      walkthroughStationsGroup = new THREE.Group();
      walkthroughStationsGroup.name = 'WalkthroughStationsGroup';
      if (labEnvironmentGroup) {
        labEnvironmentGroup.add(walkthroughStationsGroup);
      } else {
        scene.add(walkthroughStationsGroup);
      }
    }
    walkthroughStationsGroup.clear();

    const stationNumToGLBKey = {
      1: 'nucleus',
      2: 'membrane',
      3: 'cytoplasm',
      4: 'mitochondria',
      5: 'chloroplast',
      6: 'wall',
      7: 'vacuole',
      8: 'comparison'
    };

    State.stations.forEach((stn, index) => {
      const stnGroup = new THREE.Group();
      stnGroup.name = `Station_${stn.number}_${stn.id}`;
      stnGroup.position.set(stn.pos.x, 0, stn.pos.z);
      stnGroup.rotation.y = stn.pos.rotY;
      stnGroup.userData = {
        stationId: stn.id,
        stationNumber: stn.number,
        stationIndex: index,
        organelleId: stn.id,
        pickable: true
      };

      // 1. Futuristic Kiosk Pedestal (Top of pedestal stripe is at y = 0.94)
      const baseGeo = new THREE.BoxGeometry(2.2, 0.9, 1.2);
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x11232e,
        metalness: 0.3,
        roughness: 0.4
      });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.y = 0.45;
      baseMesh.castShadow = true;
      baseMesh.receiveShadow = true;
      stnGroup.add(baseMesh);

      // Neon Accent Base Stripe matching station color (top surface y = 0.88 + 0.06 = 0.94)
      const stripeGeo = new THREE.BoxGeometry(2.25, 0.12, 1.25);
      const stripeMat = new THREE.MeshBasicMaterial({ color: stn.colorHex });
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.position.y = 0.88;
      stnGroup.add(stripe);

      // Glowing Display Plinth Pad on top of the table for the 3D Organelle Model
      const padGeo = new THREE.CylinderGeometry(0.56, 0.62, 0.03, 28);
      const padMat = new THREE.MeshStandardMaterial({
        color: 0x0b1924,
        metalness: 0.6,
        roughness: 0.25,
        emissive: stn.colorHex,
        emissiveIntensity: 0.18
      });
      const padMesh = new THREE.Mesh(padGeo, padMat);
      padMesh.position.set(0, 0.955, 0.16);
      stnGroup.add(padMesh);

      // 2. Glowing Billboard Interactive Screen positioned slightly back & higher
      // so the 3D GLB organelle model on the front-center of the table is never clipped or blocked!
      const screenGeo = new THREE.BoxGeometry(2.0, 1.1, 0.1);
      const screenMat = new THREE.MeshStandardMaterial({
        color: 0x09141b,
        metalness: 0.5,
        roughness: 0.2
      });
      const screenMesh = new THREE.Mesh(screenGeo, screenMat);
      screenMesh.position.set(0, 2.38, -0.34);
      stnGroup.add(screenMesh);

      // Station Screen Label Canvas Texture (Dynamic Bilingual + GPU Disposal)
      const drawStationScreen = () => {
        const locStn = getLocalizedStation(stn);
        return createStationCanvas(locStn.number, locStn.title, locStn.color);
      };
      const textCanvas = drawStationScreen();
      const textTexture = initTextureForGPU(new THREE.CanvasTexture(textCanvas));
      const screenFaceGeo = new THREE.PlaneGeometry(1.9, 1.0);
      const screenFaceMat = new THREE.MeshBasicMaterial({ map: textTexture });
      registerDynamic3DSign(screenFaceMat, drawStationScreen);
      const screenFace = new THREE.Mesh(screenFaceGeo, screenFaceMat);
      screenFace.position.set(0, 2.38, -0.28);
      screenFace.frustumCulled = false;
      screenFace.userData = {
        stationId: stn.id,
        stationNumber: stn.number,
        stationIndex: index,
        pickable: true
      };
      stnGroup.add(screenFace);

      // 3. 3D Organelle Exhibition Model (GLB untuk semua 8 Stesen; fallback prosedur sedia ada dikekalkan)
      const organelleMesh = buildStylizedOrganelle(stn.number, stn.colorHex);
      organelleMesh.position.set(0, 1.38, 0.16);
      stnGroup.add(organelleMesh);

      // Laraskan posisi fallback sementara menunggu GLB selesai dimuatkan
      alignProceduralOnTable(organelleMesh, 0.97, 0.14, {
        stationId: stn.id,
        stationNumber: stn.number,
        stationIndex: index,
        organelleId: stn.id
      });

      const glbKey = stationNumToGLBKey[stn.number];
      if (glbKey && stn.number !== 8) {
        // Stesen 1-7: Nukleus, Membran Sel, Sitoplasma Gel, Mitokondrion, Kloroplas, Dinding Sel, Vakuol
        stnGroup.userData.glbRequested = false;
        stnGroup.userData.glbRetries = 0;
        stnGroup.userData.lazyMountGLB = () => {
          if (stnGroup.userData.glbRequested) return;
          stnGroup.userData.glbRequested = true;
          mountGLBIntoContainer(organelleMesh, glbKey, '3d', {
            stationId: stn.id,
            stationNumber: stn.number,
            stationIndex: index,
            organelleId: glbKey,
            alignOnTable: true,
            tableTopY: 0.97,
            clearanceY: 0.14
          }).then((ok) => {
            if (!ok) {
              stnGroup.userData.glbRequested = false;
              if (stnGroup.userData.glbRetries < 2) {
                stnGroup.userData.glbRetries += 1;
                setTimeout(() => stnGroup.userData.lazyMountGLB(), 1200 * stnGroup.userData.glbRetries);
              } else {
                alertToast(`⚠️ Model 3D ${stn.title} gagal dimuatkan. Sila dekati semula stesen untuk mencuba lagi.`);
              }
            }
          }).catch(() => {
            stnGroup.userData.glbRequested = false;
            if (stnGroup.userData.glbRetries < 2) {
              stnGroup.userData.glbRetries += 1;
              setTimeout(() => stnGroup.userData.lazyMountGLB(), 1200 * stnGroup.userData.glbRetries);
            }
          });
        };
      } else if (stn.number === 8) {
        // Stesen 8: Perbandingan Sel Haiwan & Sel Tumbuhan + Retikulum Endoplasma
        const compGroup = organelleMesh.children[0];
        if (compGroup && compGroup.children.length >= 2) {
          const leftAnimalSlot = new THREE.Group();
          leftAnimalSlot.position.set(-0.52, 0.08, 0);
          const animLabel = createTextPlane('SEL HAIWAN', '#f472b6', 0.86, 0.24);
          animLabel.position.set(-0.52, -0.36, 0.12);
          animLabel.userData = { stationId: stn.id, stationNumber: stn.number, stationIndex: index, organelleId: 'animal', pickable: true };

          const rightPlantSlot = new THREE.Group();
          rightPlantSlot.position.set(0.52, 0.08, 0);
          const plantLabel = createTextPlane('SEL TUMBUHAN', '#4ade80', 0.92, 0.24);
          plantLabel.position.set(0.52, -0.36, 0.12);
          plantLabel.userData = { stationId: stn.id, stationNumber: stn.number, stationIndex: index, organelleId: 'plant', pickable: true };

          compGroup.clear();
          compGroup.add(leftAnimalSlot, animLabel, rightPlantSlot, plantLabel);

          stnGroup.userData.glbRequested = false;
          stnGroup.userData.glbRetries = 0;
          stnGroup.userData.lazyMountGLB = () => {
            if (stnGroup.userData.glbRequested) return;
            stnGroup.userData.glbRequested = true;
            Promise.all([
              mountGLBIntoContainer(leftAnimalSlot, 'animal', '3d', {
                stationId: stn.id,
                stationNumber: stn.number,
                stationIndex: index,
                organelleId: 'animal',
                customTargetSize: 0.72,
                alignOnTable: false
              }),
              mountGLBIntoContainer(rightPlantSlot, 'plant', '3d', {
                stationId: stn.id,
                stationNumber: stn.number,
                stationIndex: index,
                organelleId: 'plant',
                customTargetSize: 0.76,
                alignOnTable: false
              })
            ]).then(([okA, okP]) => {
              if (!okA || !okP) {
                stnGroup.userData.glbRequested = false;
                if (stnGroup.userData.glbRetries < 2) {
                  stnGroup.userData.glbRetries += 1;
                  setTimeout(() => stnGroup.userData.lazyMountGLB(), 1200 * stnGroup.userData.glbRetries);
                } else {
                  alertToast('⚠️ Model 3D Stesen 8 gagal dimuatkan. Sila dekati semula stesen untuk mencuba lagi.');
                }
              }
            }).catch(() => {
              stnGroup.userData.glbRequested = false;
              if (stnGroup.userData.glbRetries < 2) {
                stnGroup.userData.glbRetries += 1;
                setTimeout(() => stnGroup.userData.lazyMountGLB(), 1200 * stnGroup.userData.glbRetries);
              }
            });
          };


          organelleMesh.position.y = 1.42;
          organelleMesh.userData.isGLBMounted = true;
          organelleMesh.userData.glbKey = 'animal+plant';
          organelleMesh.userData.baseY = 1.42;
          organelleMesh.userData.tableTopY = 0.97;
          organelleMesh.userData.fittedMinY = 1.05;
        }
      }

      // 4. Floating Badge Indicator Beacon (? -> ✓)
      const badgeBeacon = createBeaconMesh(stn.colorHex);
      badgeBeacon.position.set(0, 3.18, -0.30);
      stnGroup.add(badgeBeacon);

      // Pulsing Station Glow Halo on Floor
      const haloGeo = new THREE.RingGeometry(0.7, 0.95, 32);
      const haloMat = new THREE.MeshBasicMaterial({
        color: stn.colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(0, 0.02, 0.6);
      stnGroup.add(halo);

      // Rotating Holographic Theme Ring hovering on the display plinth below the organelle
      const stnHoloRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.52, 0.018, 8, 32),
        new THREE.MeshBasicMaterial({
          color: stn.colorHex,
          transparent: true,
          opacity: 0.75,
          side: THREE.DoubleSide
        })
      );
      stnHoloRing.rotation.x = Math.PI / 2;
      stnHoloRing.position.set(0, 1.02, 0.16);
      stnGroup.add(stnHoloRing);

      // Generous invisible raycast collider box around the organelle model & kiosk top for effortless click/tap on iPad/desktop
      const stationHitBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 1.45, 1.25),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, depthWrite: false })
      );
      stationHitBox.position.set(0, 1.45, 0.12);
      stationHitBox.userData = {
        stationId: stn.id,
        stationNumber: stn.number,
        stationIndex: index,
        organelleId: stn.id,
        pickable: true
      };
      stnGroup.add(stationHitBox);

      walkthroughStationsGroup.add(stnGroup);

      // 5. Pameran Animasi Lembut (putaran perlahan, floating sangat minimum, highlight & sedikit pembesaran apabila dihampiri/dipilih,
      // serta berhenti berputar apabila murid sedang memeriksa model dalam modal stesen)
      let currentHoverScale = 1.0;
      animatedObjects.push({
        update(t) {
          const isModalInspectingThis = DOM.stationModal && DOM.stationModal.classList.contains('open') && State.activeStationIndex === index;
          const isNearby = (State.nearbyStationIndex === index) || isModalInspectingThis;

          // Berhenti berputar ketika murid sedang memeriksa stesen secara interaktif
          if (!isModalInspectingThis) {
            organelleMesh.rotation.y += 0.0065; // Putaran pameran yang lembut & tenang (~0.39 rad/s)
          }

          // Animasi pergerakan protoplasma/siklosis zarah hidup untuk model Sitoplasma
          if (organelleMesh.userData && organelleMesh.userData.isCytoplasmGel && organelleMesh.userData.gelVisual) {
            organelleMesh.userData.gelVisual.userData.updateAnimation(t);
          }

          // Floating yang sangat minimum (±0.022m) supaya model tidak menembusi meja atau terapung terlalu tinggi
          const baseY = organelleMesh.userData.baseY || 1.38;
          organelleMesh.position.y = baseY + (isModalInspectingThis ? 0 : Math.sin(t * 1.5 + index) * 0.022);

          // Highlight & sedikit pembesaran (1.08x) apabila murid menghampiri atau memilih stesen
          const targetScale = isNearby ? 1.08 : 1.0;
          currentHoverScale += (targetScale - currentHoverScale) * 0.12;
          organelleMesh.scale.setScalar(currentHoverScale);

          if (padMesh.material) {
            padMesh.material.emissiveIntensity = isNearby ? 0.55 : 0.18;
          }
          halo.material.opacity = isNearby ? (0.85 + Math.sin(t * 4) * 0.15) : 0.55;
          badgeBeacon.rotation.y = t * 1.2;
          stnHoloRing.rotation.z = t * 0.9;
        }
      });

      stationMeshes.push({
        index,
        data: stn,
        group: stnGroup,
        beacon: badgeBeacon,
        screenFace,
        halo,
        padMesh,
        organelleMesh,
        worldPos: new THREE.Vector3(stn.pos.x, 1.5, stn.pos.z)
      });
    });
  }

  // Create biologically detailed, recognizable 3D representation for each of the 8 stations
  function buildStylizedOrganelle(number, colorHex) {
    const group = new THREE.Group();

    if (number === 1) {
      // ========================================================================
      // STESEN 1: NUKLEUS (Double-membrane sphere with 90° cutaway, nucleolus & pores)
      // ========================================================================
      // Outer purple nuclear envelope (cutaway menghadap ke hadapan & kanan supaya teras kelihatan jelas)
      const envelopeGeo = new THREE.SphereGeometry(0.38, 28, 28, -Math.PI * 0.25, Math.PI * 1.5, 0, Math.PI);
      const envelopeMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7, // Ungu terang biologi
        emissive: 0x581c87,
        emissiveIntensity: 0.22,
        roughness: 0.40,
        metalness: 0.05,
        side: THREE.DoubleSide
      });
      const envelopeMesh = new THREE.Mesh(envelopeGeo, envelopeMat);
      group.add(envelopeMesh);

      // Inner dense nucleolus core in glowing magenta
      const nucleolusGeo = new THREE.SphereGeometry(0.16, 20, 20);
      const nucleolusMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.0
      });
      const nucleolus = new THREE.Mesh(nucleolusGeo, nucleolusMat);
      group.add(nucleolus);

      // Chromatin network threads (entangled DNA loops)
      const chromatinGeo = new THREE.TorusGeometry(0.24, 0.02, 10, 32);
      const chrom1 = new THREE.Mesh(chromatinGeo, new THREE.MeshStandardMaterial({
        color: 0xec4899,
        emissive: 0x9d174d,
        emissiveIntensity: 0.35,
        roughness: 0.30
      }));
      chrom1.rotation.set(Math.PI / 4, Math.PI / 6, 0);
      group.add(chrom1);

      const chrom2 = new THREE.Mesh(chromatinGeo, new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        roughness: 0.30
      }));
      chrom2.rotation.set(-Math.PI / 4, 0, Math.PI / 3);
      group.add(chrom2);

      // Nuclear pores (Golden dots arrayed on the outer envelope)
      const poreGeo = new THREE.SphereGeometry(0.028, 8, 8);
      const poreMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 0.50,
        roughness: 0.20
      });
      for (let i = 0; i < 10; i++) {
        const pore = new THREE.Mesh(poreGeo, poreMat);
        const theta = 0.5 + (i * 0.45);
        const phi = 0.55 + (i * 0.60);
        pore.position.set(
          0.385 * Math.sin(phi) * Math.cos(theta),
          0.385 * Math.cos(phi),
          0.385 * Math.sin(phi) * Math.sin(theta)
        );
        group.add(pore);
      }
    } else if (number === 2) {
      // ========================================================================
      // STESEN 2: MEMBRAN SEL (Phospholipid bilayer segment with transmembrane protein pore)
      // ========================================================================
      const headMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.20,
        roughness: 0.25,
        metalness: 0.05
      });
      const tailMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });

      // Dual layers of spherical phospholipid heads with hydrophobic tails
      for (let row = -2; row <= 2; row++) {
        for (let col = -2; col <= 2; col++) {
          // Leave central slot open for channel protein
          if (Math.abs(row) <= 1 && Math.abs(col) <= 1) continue;

          // Upper hydrophilic head
          const headTop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), headMat);
          headTop.position.set(row * 0.12, 0.16, col * 0.12);
          group.add(headTop);

          // Lower hydrophilic head
          const headBottom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), headMat);
          headBottom.position.set(row * 0.12, -0.16, col * 0.12);
          group.add(headBottom);

          // Connecting tail lines
          const tailGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.24, 4);
          const tail = new THREE.Mesh(tailGeo, tailMat);
          tail.position.set(row * 0.12, 0, col * 0.12);
          group.add(tail);
        }
      }

      // Transmembrane Channel Protein (Green barrel embedded in bilayer)
      const channelGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.42, 16, 1, true);
      const channelMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x047857,
        emissiveIntensity: 0.30,
        roughness: 0.30,
        side: THREE.DoubleSide
      });
      const channelMesh = new THREE.Mesh(channelGeo, channelMat);
      group.add(channelMesh);

      // Translucent protective field halo
      const shieldRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.025, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
      );
      shieldRing.rotation.x = Math.PI / 2;
      group.add(shieldRing);
    } else if (number === 3) {
      // ========================================================================
      // STESEN 3: SITOPLASMA (Translucent amber cellular jelly with cytoskeleton)
      // ========================================================================
      // Jellied droplet medium
      const jellyGeo = new THREE.SphereGeometry(0.36, 24, 24);
      const jellyMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.55,
        roughness: 0.1,
        metalness: 0.1
      });
      const jellyMesh = new THREE.Mesh(jellyGeo, jellyMat);
      group.add(jellyMesh);

      // Cytoskeletal microfilaments lattice inside
      const fiberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      for (let f = 0; f < 5; f++) {
        const fiber = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), fiberMat);
        fiber.rotation.set((f * Math.PI) / 4, (f * Math.PI) / 3, (f * Math.PI) / 6);
        group.add(fiber);
      }

      // Suspended nutrient granules / metabolic vesicles
      const granMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8 });
      for (let g = 0; g < 8; g++) {
        const granule = new THREE.Mesh(new THREE.DodecahedronGeometry(0.04), granMat);
        const a = (g / 8) * Math.PI * 2;
        granule.position.set(Math.cos(a) * 0.22, (g % 3 - 1) * 0.12, Math.sin(a) * 0.22);
        group.add(granule);
      }
    } else if (number === 4) {
      // ========================================================================
      // STESEN 4: MITOKONDRION (Capsule with outer cutaway revealing inner cristae)
      // ========================================================================
      // Outer transparent orange capsule
      const outerMitoGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.52, 16);
      const outerMitoMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.65,
        roughness: 0.2
      });
      const outerMito = new THREE.Mesh(outerMitoGeo, outerMitoMat);
      outerMito.rotation.z = Math.PI / 3;
      group.add(outerMito);

      // Inner folded cristae ridges (Zigzag folded inner membrane shelves)
      const cristaeMat = new THREE.MeshStandardMaterial({
        color: 0xfb923c,
        emissive: 0xc2410c,
        emissiveIntensity: 0.35,
        roughness: 0.30
      });
      for (let c = -3; c <= 3; c++) {
        const crista = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.14), cristaeMat);
        crista.position.set((c * 0.06) * Math.cos(Math.PI / 3), -(c * 0.06) * Math.sin(Math.PI / 3), 0);
        crista.rotation.z = Math.PI / 3;
        group.add(crista);
      }

      // ATP energy spark particles
      const atpMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      for (let a = 0; a < 4; a++) {
        const spark = new THREE.Mesh(new THREE.TetrahedronGeometry(0.03), atpMat);
        spark.position.set((a - 1.5) * 0.08, (a % 2 - 0.5) * 0.08, 0.08);
        group.add(spark);
      }
    } else if (number === 5) {
      // ========================================================================
      // STESEN 5: KLOROPLAS (Biconvex green disc with stacked thylakoid grana & stroma)
      // ========================================================================
      // Outer translucent green membrane disc
      const chloroGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.18, 20);
      const chloroMat = new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        emissive: 0x14532d,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.70,
        roughness: 0.25
      });
      const chloroMesh = new THREE.Mesh(chloroGeo, chloroMat);
      group.add(chloroMesh);

      // Stacked thylakoids (grana stacks of green coin-like discs)
      const thylaMat = new THREE.MeshStandardMaterial({
        color: 0x4ade80,
        emissive: 0x15803d,
        emissiveIntensity: 0.35,
        roughness: 0.25
      });
      const granumPositions = [
        [-0.16, -0.1], [0.16, -0.1], [0, 0.16], [-0.08, 0.06]
      ];

      granumPositions.forEach(([gx, gz]) => {
        for (let l = 0; l < 4; l++) {
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 12), thylaMat);
          disc.position.set(gx, -0.05 + (l * 0.035), gz);
          group.add(disc);
        }
      });

      // Stroma lamellae interconnecting rods
      const lamellaMat = new THREE.MeshBasicMaterial({ color: 0x86efac });
      const lam1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.015), lamellaMat);
      lam1.position.y = 0.02;
      group.add(lam1);
    } else if (number === 6) {
      // ========================================================================
      // STESEN 6: DINDING SEL (Rigid hexagonal & rectangular cellulose cell wall)
      // ========================================================================
      // Rigid rectangular cell framework block in vivid cellulose green/gold
      const wallBoxGeo = new THREE.BoxGeometry(0.56, 0.56, 0.56);
      const wallBoxMat = new THREE.MeshStandardMaterial({
        color: 0x65a30d,
        emissive: 0x365314,
        emissiveIntensity: 0.25,
        roughness: 0.35,
        metalness: 0.05
      });
      const wallBox = new THREE.Mesh(wallBoxGeo, wallBoxMat);
      group.add(wallBox);

      // Cellulose microfibril ribbed frame edges
      const edgeGeo = new THREE.EdgesGeometry(wallBoxGeo);
      const edgeMat = new THREE.LineBasicMaterial({ color: 0xfef08a, linewidth: 3 });
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      group.add(edges);

      // Middle lamella layer plate
      const lamellaPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.04, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.3 })
      );
      group.add(lamellaPlate);
    } else if (number === 7) {
      // ========================================================================
      // STESEN 7: VAKUOL (Large crystal-clear turgid water sap bubble with tonoplast)
      // ========================================================================
      // Main central fluid vacuole bubble
      const vacuoleGeo = new THREE.SphereGeometry(0.42, 24, 24);
      const vacuoleMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0e7490,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.72,
        roughness: 0.05,
        metalness: 0.05
      });
      const vacuoleMesh = new THREE.Mesh(vacuoleGeo, vacuoleMat);
      group.add(vacuoleMesh);

      // Tonoplast membrane boundary ring
      const tonoRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.44, 0.02, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
      );
      tonoRing.rotation.x = Math.PI / 3;
      group.add(tonoRing);

      // Internal cell sap droplets
      const dropMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.8 });
      for (let d = 0; d < 5; d++) {
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), dropMat);
        const da = (d / 5) * Math.PI * 2;
        drop.position.set(Math.cos(da) * 0.2, (d - 2) * 0.08, Math.sin(da) * 0.2);
        group.add(drop);
      }
    } else {
      // ========================================================================
      // STESEN 8: PERBANDINGAN SEL HAIWAN VS SEL TUMBUHAN
      // (Flexible round animal cell vs rigid angular hexagonal plant cell)
      // ========================================================================
      const compGroup = new THREE.Group();

      // Left: Animal Cell (Round, flexible membrane, nucleus, mitochondria)
      const animalGroup = new THREE.Group();
      animalGroup.position.set(-0.35, 0, 0);

      const animMembrane = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xec4899, transparent: true, opacity: 0.75, roughness: 0.2 })
      );
      animalGroup.add(animMembrane);

      const animNucleus = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.3 })
      );
      animNucleus.position.set(0.04, 0.04, 0);
      animalGroup.add(animNucleus);

      const animMito = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.09, 8),
        new THREE.MeshStandardMaterial({ color: 0xf97316 })
      );
      animMito.position.set(-0.12, -0.06, 0.08);
      animMito.rotation.z = Math.PI / 4;
      animalGroup.add(animMito);

      const animLabel = createTextPlane('SEL HAIWAN', '#f472b6', 0.9, 0.28);
      animLabel.position.set(0, -0.42, 0);
      animalGroup.add(animLabel);
      compGroup.add(animalGroup);

      // Right: Plant Cell (Rigid hexagonal/angular, thick cell wall, large vacuole, chloroplasts)
      const plantGroup = new THREE.Group();
      plantGroup.position.set(0.35, 0, 0);

      // Rigid thick cell wall (hexagonal prism)
      const plantWall = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.36, 6),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.35, metalness: 0.1 })
      );
      plantGroup.add(plantWall);

      // Large central vacuole inside
      const plantVacuole = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.85 })
      );
      plantVacuole.position.set(-0.04, 0, 0);
      plantGroup.add(plantVacuole);

      // Green chloroplasts
      for (let ch = 0; ch < 3; ch++) {
        const chloro = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, 0.03, 8),
          new THREE.MeshStandardMaterial({ color: 0x22c55e })
        );
        const ca = (ch * Math.PI * 2) / 3;
        chloro.position.set(Math.cos(ca) * 0.18, 0.06, Math.sin(ca) * 0.18);
        plantGroup.add(chloro);
      }

      // Nucleus pushed to side
      const plantNucleus = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x8b5cf6 })
      );
      plantNucleus.position.set(0.14, -0.04, 0.06);
      plantGroup.add(plantNucleus);

      const plantLabel = createTextPlane('SEL TUMBUHAN', '#4ade80', 1.0, 0.28);
      plantLabel.position.set(0, -0.42, 0);
      plantGroup.add(plantLabel);
      compGroup.add(plantGroup);

      group.add(compGroup);
    }

    return group;
  }

  // Create Brand Identity Text Plaque for ARSelNel Center Monument (Front & Back non-mirrored)
  function createBrandTextPlane(title, subtitle, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');

    // Rounded glowing glass panel
    ctx.fillStyle = 'rgba(9, 23, 32, 0.92)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(6, 6, 500, 148, 20) : ctx.fillRect(6, 6, 500, 148);
    ctx.fill();

    // Glowing cyan border
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Brand Title: ARSelNel
    ctx.fillStyle = '#2dd4bf';
    ctx.font = '900 52px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 55);

    // Subtitle
    ctx.fillStyle = '#facc15';
    ctx.font = '800 24px Nunito, sans-serif';
    ctx.fillText(`★  ${subtitle}  ★`, 256, 115);

    const texture = initTextureForGPU(new THREE.CanvasTexture(canvas));
    const plaqueGroup = new THREE.Group();
    const planeGeo = new THREE.PlaneGeometry(width, height);
    const planeMat = new THREE.MeshBasicMaterial({ map: texture, side: THREE.FrontSide, transparent: true });

    // Front Face
    const frontPlane = new THREE.Mesh(planeGeo, planeMat);
    frontPlane.position.z = 0.01;
    frontPlane.frustumCulled = false;
    plaqueGroup.add(frontPlane);

    // Back Face (Rotated 180° so text is never mirrored/backwards!)
    const backPlane = new THREE.Mesh(planeGeo, planeMat);
    backPlane.rotation.y = Math.PI;
    backPlane.position.z = -0.01;
    backPlane.frustumCulled = false;
    plaqueGroup.add(backPlane);

    return plaqueGroup;
  }

  // Floating Badge Beacon on top of station
  function createBeaconMesh(colorHex) {
    const group = new THREE.Group();
    const octGeo = new THREE.OctahedronGeometry(0.24, 0);
    const octMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15, // Yellow '?' initially
      emissive: 0x713f12,
      roughness: 0.2
    });
    const oct = new THREE.Mesh(octGeo, octMat);
    group.add(oct);
    return group;
  }

  // Station canvas texture for display screen
  function createStationCanvas(number, title, colorStr) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Gradient background
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#0c1d27');
    grad.addColorStop(1, '#050c11');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Glowing border
    ctx.strokeStyle = colorStr;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 498, 242);

    // Number Badge
    ctx.fillStyle = colorStr;
    ctx.beginPath();
    ctx.arc(60, 60, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(number), 60, 60);

    // Kicker
    ctx.fillStyle = colorStr;
    ctx.font = 'bold 22px Nunito, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(advLang() === 'en' ? `STATION ${number} • FORM 1 DLP` : `STESEN ${number} • KSSM T1`, 115, 50);

    // Station Title
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px Nunito, sans-serif';
    ctx.fillText(title, 115, 90);

    // Instruction Banner
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(30, 140, 452, 80, 16) : ctx.fillRect(30, 140, 452, 80);
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 24px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(advLang() === 'en' ? '🔍 APPROACH & TAP TO EXPLORE' : '🔍 DEKATI & KETIK UNTUK TEROKA', 256, 185);

    return canvas;
  }

  // Create Text Plane Helper (Bilingual + GPU-safe live refresh)
  function translate3DSignText(bmText) {
    if (advLang() !== 'en') return bmText;
    const map = {
      'PINTU PAKAR SEL': 'CELL CORE DOOR',
      'PINTU TERAS SEL': 'CELL CORE DOOR',
      'BILIK TERAS SEL': 'CELL CORE ROOM',
      'MAKMAL EKSPLORASI SEL': 'VIRTUAL 3D EXPLORATION LAB',
      'MAKMAL EKSPLORASI 3D': 'VIRTUAL 3D EXPLORATION LAB',
      'KRISTAL TERAS SEL': 'CELL CORE CRYSTAL',
      'SEL HAIWAN': 'ANIMAL CELL',
      'SEL TUMBUHAN': 'PLANT CELL'
    };
    const up = String(bmText || '').trim().toUpperCase();
    for (const [k, v] of Object.entries(map)) {
      if (up.includes(k)) return String(bmText).replace(new RegExp(k, 'i'), v);
    }
    return bmText;
  }

  function createTextPlane(text, colorStr, width, height) {
    const drawCanvas = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(0, 0, 512, 128);

      ctx.strokeStyle = colorStr;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 504, 120);

      ctx.fillStyle = colorStr;
      ctx.font = 'bold 28px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(translate3DSignText(text), 256, 64);
      return canvas;
    };

    const texture = initTextureForGPU(new THREE.CanvasTexture(drawCanvas()));
    const mat = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
    registerDynamic3DSign(mat, drawCanvas);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    plane.frustumCulled = false;
    return plane;
  }

  // Create Educational Poster Plane Helper
  function createPosterPlane(title, bullets, headerColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0f1f2c';
    ctx.fillRect(0, 0, 512, 512);

    // Header banner
    ctx.fillStyle = headerColor;
    ctx.fillRect(0, 0, 512, 88);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 44);

    // Bullet points
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 22px Nunito, sans-serif';
    ctx.textAlign = 'left';
    bullets.forEach((b, i) => {
      ctx.fillText(b, 32, 155 + (i * 64));
    });

    // Border
    ctx.strokeStyle = headerColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 504);

    const texture = initTextureForGPU(new THREE.CanvasTexture(canvas));
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 2.5),
      new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide })
    );
    plane.frustumCulled = false;
    return plane;
  }

  // Mini Badge Strip at Top of HUD
  function buildMiniBadgeStrip() {
    if (!DOM.badgeStrip) return;
    DOM.badgeStrip.innerHTML = '';
    State.stations.forEach(s => {
      const badge = document.createElement('div');
      badge.className = 'cq-mini-badge';
      badge.id = `mini-badge-${s.number}`;
      badge.textContent = s.number;
      badge.title = `Stesen ${s.number}: ${s.title}`;
      DOM.badgeStrip.appendChild(badge);
    });
  }

  // ==============================================================================
  // INPUT HANDLING & MOVEMENT (KEYBOARD & TOUCH)
  // ==============================================================================

  // ==============================================================================
  // INPUT HANDLING & MOVEMENT (KEYBOARD & TOUCH)
  // ==============================================================================

  function bindEvents() {
    // 1. Keyboard Controls (WASD / Arrows)
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // 2. Desktop Mouse Drag Look & 3D Station Raycast Click/Tap
    let isMouseDragging = false;
    let mouseDownX = 0;
    let mouseDownY = 0;
    let prevMouseX = 0;
    let prevMouseY = 0;

    DOM.canvasContainer.addEventListener('mousedown', (e) => {
      if (State.isPaused || DOM.stationModal.classList.contains('open')) return;
      isMouseDragging = true;
      mouseDownX = e.clientX;
      mouseDownY = e.clientY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isMouseDragging || State.isPaused || DOM.stationModal.classList.contains('open')) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      // Single sensor ownership: jangan timpa orientasi kamera gyroscope apabila sensor Mod A sedang menerima bacaan
      if (State.mode === '3d' && modAGyro.active && modAGyro.sensorReceived) return;
      player.rotY -= deltaX * 0.0035;
      player.pitch = Math.max(-0.75, Math.min(0.75, player.pitch - deltaY * 0.003));
    });

    window.addEventListener('mouseup', (e) => {
      if (isMouseDragging && State.mode === '3d' && !State.isPaused && !DOM.stationModal.classList.contains('open')) {
        const dragDist = Math.hypot(e.clientX - mouseDownX, e.clientY - mouseDownY);
        if (dragDist < 10) {
          handle3DStationRaycastTap(e.clientX, e.clientY);
        }
      }
      isMouseDragging = false;
    });

    // Touch tap on 3D station models (iPad & mobile in 3D Walkthrough mode)
    let touchStart3DX = 0;
    let touchStart3DY = 0;
    DOM.canvasContainer.addEventListener('touchstart', (e) => {
      if (State.mode !== '3d' || State.isPaused || DOM.stationModal.classList.contains('open')) return;
      if (e.changedTouches.length > 0) {
        touchStart3DX = e.changedTouches[0].clientX;
        touchStart3DY = e.changedTouches[0].clientY;
      }
    }, { passive: true });
    DOM.canvasContainer.addEventListener('touchend', (e) => {
      if (State.mode !== '3d' || State.isPaused || DOM.stationModal.classList.contains('open')) return;
      if (e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        if (Math.hypot(t.clientX - touchStart3DX, t.clientY - touchStart3DY) < 12) {
          handle3DStationRaycastTap(t.clientX, t.clientY);
        }
      }
    }, { passive: true });

    // 3. Mobile Right-Side Touch Look Zone (Pan camera with right thumb)
    if (DOM.touchZone) {
      let touchZoneStartX = 0;
      let touchZoneStartY = 0;
      DOM.touchZone.addEventListener('touchstart', (e) => {
        if (State.isPaused || DOM.stationModal.classList.contains('open')) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (!touchLookState.active) {
            touchLookState.active = true;
            touchLookState.touchId = t.identifier;
            touchLookState.prevX = t.clientX;
            touchLookState.prevY = t.clientY;
            touchZoneStartX = t.clientX;
            touchZoneStartY = t.clientY;
            break;
          }
        }
      }, { passive: false });

      window.addEventListener('touchmove', (e) => {
        if (!touchLookState.active) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === touchLookState.touchId) {
            e.preventDefault();
            const deltaX = t.clientX - touchLookState.prevX;
            const deltaY = t.clientY - touchLookState.prevY;
            touchLookState.prevX = t.clientX;
            touchLookState.prevY = t.clientY;

            // Single sensor ownership: elakkan sentuhan menimpa orientasi gyroscope aktif pada iPad
            if (!(State.mode === '3d' && modAGyro.active && modAGyro.sensorReceived)) {
              player.rotY -= deltaX * 0.0045;
              player.pitch = Math.max(-0.75, Math.min(0.75, player.pitch - deltaY * 0.0035));
            }
            break;
          }
        }
      }, { passive: false });

      const endTouchLook = (e) => {
        if (!touchLookState.active) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === touchLookState.touchId) {
            touchLookState.active = false;
            touchLookState.touchId = null;
            if (State.mode === '3d' && !State.isPaused && !DOM.stationModal.classList.contains('open')) {
              if (Math.hypot(t.clientX - touchZoneStartX, t.clientY - touchZoneStartY) < 12) {
                handle3DStationRaycastTap(t.clientX, t.clientY);
              }
            }
            break;
          }
        }
      };
      window.addEventListener('touchend', endTouchLook, { passive: true });
      window.addEventListener('touchcancel', endTouchLook, { passive: true });
    }

    // 4. Mobile Analog Virtual Joystick (Left bottom)
    setupVirtualJoystick();

    // 5. Dedicated Mobile Quick Interact Button
    if (DOM.mobileInteractBtn) {
      const handleMobileInteract = (e) => {
        e.preventDefault();
        handlePlayerInteract();
      };
      DOM.mobileInteractBtn.addEventListener('click', handleMobileInteract);
      DOM.mobileInteractBtn.addEventListener('touchstart', handleMobileInteract, { passive: false });
    }

    // 6. HUD Buttons
    if (DOM.promptActionBtn) {
      DOM.promptActionBtn.addEventListener('click', () => {
        handlePlayerInteract();
      });
    }

    if (DOM.soundToggleBtn) DOM.soundToggleBtn.addEventListener('click', toggleSound);
    if (DOM.pauseBtn) DOM.pauseBtn.addEventListener('click', togglePause);
    if (DOM.helpBtn) DOM.helpBtn.addEventListener('click', openHowToPlayDialog);
    if (DOM.modeSelectBtn) DOM.modeSelectBtn.addEventListener('click', openModeDialog);
    if (DOM.gyroResetBtn) DOM.gyroResetBtn.addEventListener('click', () => {
      if (State.mode === '3d') {
        if ((!modAGyro.active || !modAGyro.listenerBound) && isIOSGesturePermissionRequired() && modAGyro.permissionState !== 'granted') {
          enableModAGyroscope().then((granted) => {
            if (granted) {
              closeLab3DCalibrationModal();
              calibrateModAGyroHeading(true);
            }
          });
        } else {
          calibrateModAGyroHeading(true);
        }
      } else {
        resetGyroOrientation();
      }
    });
    if (DOM.closeStationBtn) DOM.closeStationBtn.addEventListener('click', closeStationModal);
    if (DOM.closeHowToBtn) DOM.closeHowToBtn.addEventListener('click', closeHowToPlayDialog);
    if (DOM.startPlayingBtn) DOM.startPlayingBtn.addEventListener('click', closeHowToPlayDialog);

    // 7. Mode Selector Options
    if (DOM.choose3dBtn) {
      DOM.choose3dBtn.addEventListener('click', () => selectMode('3d'));
    }
    if (DOM.chooseCameraArBtn) {
      DOM.chooseCameraArBtn.addEventListener('click', () => selectMode('camera-ar'));
    }
    if (DOM.chooseWorldArBtn) {
      DOM.chooseWorldArBtn.addEventListener('click', () => selectMode('marker-ar'));
    }
    if (DOM.chooseArBtn) {
      DOM.chooseArBtn.addEventListener('click', () => selectMode('ar'));
    }
    if (DOM.closeModeBtn) DOM.closeModeBtn.addEventListener('click', closeModeDialog);

    // 8. AR Placement Scale Switcher
    if (DOM.scaleMiniBtn && DOM.scaleRoomBtn) {
      DOM.scaleMiniBtn.addEventListener('click', () => {
        arScaleMode = 'mini';
        DOM.scaleMiniBtn.classList.add('active');
        DOM.scaleRoomBtn.classList.remove('active');
        if (labEnvironmentGroup && State.mode === 'ar') {
          labEnvironmentGroup.scale.set(0.12, 0.12, 0.12);
        }
      });
      DOM.scaleRoomBtn.addEventListener('click', () => {
        arScaleMode = 'room';
        DOM.scaleRoomBtn.classList.add('active');
        DOM.scaleMiniBtn.classList.remove('active');
        if (labEnvironmentGroup && State.mode === 'ar') {
          labEnvironmentGroup.scale.set(1.0, 1.0, 1.0);
        }
      });
    }

    // 9. Camera Fallback Modal Buttons
    if (DOM.retryCameraBtn) {
      DOM.retryCameraBtn.addEventListener('click', () => {
        if (DOM.cameraFallbackModal) DOM.cameraFallbackModal.classList.remove('open');
        selectMode('camera-ar');
      });
    }
    if (DOM.fallbackTo3dBtn) {
      DOM.fallbackTo3dBtn.addEventListener('click', () => {
        if (DOM.cameraFallbackModal) DOM.cameraFallbackModal.classList.remove('open');
        selectMode('3d');
      });
    }

    // 10. Victory Modal
    if (DOM.closeVictoryBtn) DOM.closeVictoryBtn.addEventListener('click', closeVictoryModal);
    if (DOM.restartGameBtn) DOM.restartGameBtn.addEventListener('click', restartGame);
    if (DOM.downloadCertBtn) DOM.downloadCertBtn.addEventListener('click', printOrSaveCertificate);

    // 11. AR Interface & WebXR Buttons
    if (DOM.arBackBtn) DOM.arBackBtn.addEventListener('click', openExitConfirmDialog);
    if (DOM.arExitBtn) DOM.arExitBtn.addEventListener('click', openExitConfirmDialog);
    if (DOM.hud3dBackBtn) DOM.hud3dBackBtn.addEventListener('click', openExitConfirmDialog);
    if (DOM.walkthroughBackBtn) DOM.walkthroughBackBtn.addEventListener('click', openExitConfirmDialog);
    if (DOM.exitConfirmContinueBtn) DOM.exitConfirmContinueBtn.addEventListener('click', closeExitConfirmDialog);
    if (DOM.exitConfirmLeaveBtn) DOM.exitConfirmLeaveBtn.addEventListener('click', confirmExitToCellQuest);
    if (DOM.exitConfirmKotakBtn) DOM.exitConfirmKotakBtn.addEventListener('click', returnToKotakARSELNEL);
    if (DOM.hudReturnKotakBtn) DOM.hudReturnKotakBtn.addEventListener('click', returnToKotakARSELNEL);
    if (DOM.lobbyReturnKotakBtn) DOM.lobbyReturnKotakBtn.addEventListener('click', returnToKotakARSELNEL);

    // 12. Lobi Makmal Sains & Galeri Pendidikan
    if (DOM.lobbyBtnModA) {
      DOM.lobbyBtnModA.addEventListener('click', () => {
        openLab3DStoryMissionModal();
      });
    }

    // Mod A — Story Mission Modal Buttons
    if (DOM.closeLab3DMissionBtn) {
      DOM.closeLab3DMissionBtn.addEventListener('click', () => closeLab3DStoryMissionModal());
    }
    if (DOM.lab3dMissionBackBtn) {
      DOM.lab3dMissionBackBtn.addEventListener('click', () => closeLab3DStoryMissionModal());
    }
    if (DOM.lab3dMissionStartBtn) {
      DOM.lab3dMissionStartBtn.addEventListener('click', () => {
        closeLab3DStoryMissionModal();
        const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
        if (isTouchDevice && typeof window.DeviceOrientationEvent !== 'undefined') {
          openLab3DCalibrationModal();
        } else {
          launchMode('3d');
        }
      });
    }

    // Mod A — Calibration Modal Buttons
    if (DOM.lab3dCalSensorBtn) {
      DOM.lab3dCalSensorBtn.addEventListener('click', () => {
        // Panggil DeviceOrientationEvent.requestPermission() secara langsung dalam user gesture klik
        enableModAGyroscope().then((granted) => {
          closeLab3DCalibrationModal();
          if (State.mode !== '3d' || isLobbyActive) {
            launchMode('3d');
          } else if (granted) {
            calibrateModAGyroHeading(false);
          }
          updateSensorDiagnosticsUI();
        }).catch(() => {
          closeLab3DCalibrationModal();
          if (State.mode !== '3d' || isLobbyActive) {
            launchMode('3d');
          }
        });
      });
    }
    if (DOM.lab3dCalTouchBtn) {
      DOM.lab3dCalTouchBtn.addEventListener('click', () => {
        modAGyro.active = false;
        modAGyro.touchOnlyChosen = true;
        closeLab3DCalibrationModal();
        if (State.mode !== '3d' || isLobbyActive) {
          launchMode('3d');
        }
        updateSensorDiagnosticsUI();
      });
    }

    // Mod A — Cell Core Victory Modal Buttons
    if (DOM.lab3dExploreAgainBtn) {
      DOM.lab3dExploreAgainBtn.addEventListener('click', () => {
        closeLab3DCrystalVictoryModal();
        player.x = 0;
        player.z = 0;
      });
    }
    if (DOM.lab3dReturnLobbyBtn) {
      DOM.lab3dReturnLobbyBtn.addEventListener('click', () => {
        closeLab3DCrystalVictoryModal();
        player.x = 0;
        player.z = 0;
        openScienceLabLobby();
      });
    }
    if (DOM.lobbyBtnModB) {
      DOM.lobbyBtnModB.addEventListener('click', () => {
        launchMode('3d');
      });
    }

    if (DOM.closeArMissionBtn) {
      DOM.closeArMissionBtn.addEventListener('click', () => (() => {})());
    }
    if (DOM.arMissionBackBtn) {
      DOM.arMissionBackBtn.addEventListener('click', () => (() => {})());
    }
    if (DOM.arMissionStartBtn) {
      DOM.arMissionStartBtn.addEventListener('click', () => {
        (() => {})();
        launchMode('camera-ar');
      });
    }
    if (DOM.lobbyBtnModC) {
      DOM.lobbyBtnModC.addEventListener('click', () => launchMode('marker-ar'));
    }
    if (DOM.lobbyBtnNotes) {
      DOM.lobbyBtnNotes.addEventListener('click', () => SoundFX.interact());
    }
    if (DOM.lobbyBtnVideos) {
      DOM.lobbyBtnVideos.addEventListener('click', () => SoundFX.interact());
    }

    if (DOM.galleryCards && DOM.galleryCards.length) {
      DOM.galleryCards.forEach(card => {
        card.addEventListener('click', () => {
          const type = card.dataset.gallery || 'animal';
          openCellGalleryModal(type);
        });
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const type = card.dataset.gallery || 'animal';
            openCellGalleryModal(type);
          }
        });
      });
    }
    if (DOM.closeGalleryDetailBtn) {
      DOM.closeGalleryDetailBtn.addEventListener('click', closeCellGalleryModal);
    }
    if (DOM.galleryDetailCloseBtn) {
      DOM.galleryDetailCloseBtn.addEventListener('click', closeCellGalleryModal);
    }
    if (DOM.galleryDetailModal) {
      DOM.galleryDetailModal.addEventListener('click', (e) => {
        if (e.target === DOM.galleryDetailModal) closeCellGalleryModal();
      });
    }
    if (DOM.arBtnWorld) DOM.arBtnWorld.addEventListener('click', () => switchARModel('world'));
    if (DOM.arBtnMarker) DOM.arBtnMarker.addEventListener('click', () => selectMode('marker-ar'));
    if (DOM.arBtnAnimal) DOM.arBtnAnimal.addEventListener('click', () => switchARModel('animal'));
    if (DOM.arBtnPlant) DOM.arBtnPlant.addEventListener('click', () => switchARModel('plant'));
    if (DOM.arBtnMinilab) DOM.arBtnMinilab.addEventListener('click', () => switchARModel('minilab'));
    if (DOM.arPostureBtn) DOM.arPostureBtn.addEventListener('click', toggleARPostureMode);
    if (DOM.arSoundBtn) DOM.arSoundBtn.addEventListener('click', toggleSound);
    if (DOM.arPauseBtn) DOM.arPauseBtn.addEventListener('click', togglePause);
    if (DOM.arHelpBtn) DOM.arHelpBtn.addEventListener('click', openHowToPlayDialog);
    if (DOM.arStationsToggle) DOM.arStationsToggle.addEventListener('click', () => toggleStationsDrawer());
    if (DOM.arDrawerCloseBtn) DOM.arDrawerCloseBtn.addEventListener('click', () => toggleStationsDrawer(false));
    if (DOM.arRecenterBtn) DOM.arRecenterBtn.addEventListener('click', resetARView);
    if (DOM.arResetViewBtn) DOM.arResetViewBtn.addEventListener('click', resetARView);
    if (DOM.arCardMinimizeBtn) {
      DOM.arCardMinimizeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleOrganelleCardMinimize();
      });
    }
    if (DOM.arCardHeader) {
      DOM.arCardHeader.addEventListener('click', (e) => {
        if (e.target.closest('.cq-card-icon-btn')) return;
        if (DOM.arOrganelleCard && DOM.arOrganelleCard.classList.contains('minimized')) {
          toggleOrganelleCardMinimize(false);
        }
      });
    }
    if (DOM.arAutorotateBtn) {
      DOM.arAutorotateBtn.addEventListener('click', () => {
        arState.autoRotate = !arState.autoRotate;
        alertToast(arState.autoRotate ? '🔄 Putaran Automatik Dihidupkan' : '⏸️ Putaran Automatik Dijeda');
      });
    }
    if (DOM.arChangeModeBtn) {
      DOM.arChangeModeBtn.addEventListener('click', openModeDialog);
    }
    if (DOM.arCardCloseBtn) {
      DOM.arCardCloseBtn.addEventListener('click', () => {
        if (DOM.arOrganelleCard) DOM.arOrganelleCard.style.display = 'none';
        if (DOM.arSingleInstruction) {
          DOM.arSingleInstruction.style.opacity = '1';
        }
      });
    }
    if (DOM.arSmallerBtn) {
      DOM.arSmallerBtn.addEventListener('click', () => {
        if (arObjectGroup) {
          arObjectGroup.scale.multiplyScalar(0.85);
          alertToast('− Saiz Model Dikecilkan');
        }
      });
    }
    if (DOM.arLargerBtn) {
      DOM.arLargerBtn.addEventListener('click', () => {
        if (arObjectGroup) {
          arObjectGroup.scale.multiplyScalar(1.18);
          alertToast('＋ Saiz Model Dibesarkan');
        }
      });
    }
    if (DOM.arRotateBtn) {
      DOM.arRotateBtn.addEventListener('click', () => {
        if (arObjectGroup) {
          arObjectGroup.rotation.y += Math.PI / 4;
        }
      });
    }
    if (DOM.arRepositionBtn) {
      DOM.arRepositionBtn.addEventListener('click', () => {
        arState.isPlaced = false;
        alertToast('🔄 Halakan kamera ke permukaan meja/lantai');
      });
    }

    // 11.1 Misi Akhir: Peti Harta Karun ARSELNel Event Listeners
    if (DOM.startTreasureHuntBtn) {
      DOM.startTreasureHuntBtn.addEventListener('click', startTreasureHuntMission);
    }
    if (DOM.closeTreasureIntroBtn) {
      DOM.closeTreasureIntroBtn.addEventListener('click', hideTreasureHuntIntroModal);
    }
    if (DOM.closeTreasureModalBtn) {
      DOM.closeTreasureModalBtn.addEventListener('click', closeTreasureChestModal);
    }
    if (DOM.tcNextBtn) {
      DOM.tcNextBtn.addEventListener('click', onTreasureNextButtonClicked);
    }
    if (DOM.trPrintBtn) {
      DOM.trPrintBtn.addEventListener('click', printOrSaveCertificate);
    }
    if (DOM.trReplayBtn) {
      DOM.trReplayBtn.addEventListener('click', () => {
        hideTreasureRewardModal();
        restartGame();
      });
    }

    // Stop pointer/touch propagation on all AR overlay cards & drawer so canvas doesn't receive drag/tap
    const uiShields = [
      DOM.arTopBar,
      DOM.arStationsDrawer,
      DOM.arOrganelleCard,
      DOM.exitConfirmModal,
      DOM.treasureHuntIntroModal,
      DOM.treasureChestModal,
      DOM.treasureRewardModal,
      document.getElementById('ar-floating-bar')
    ];
    uiShields.forEach(el => {
      if (!el) return;
      ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(evt => {
        el.addEventListener(evt, e => e.stopPropagation(), { passive: true });
      });
    });

    // 12. Window Resize & Orientation Change
    window.addEventListener('resize', onWindowResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onWindowResize);
    }
    window.addEventListener('orientationchange', () => {
      setTimeout(onWindowResize, 200);
    });
  }

  // Virtual Analog Joystick Controller Implementation
  function setupVirtualJoystick() {
    if (!DOM.virtualJoystick || !DOM.joystickBase || !DOM.joystickThumb) return;

    const base = DOM.joystickBase;
    const thumb = DOM.joystickThumb;
    const maxRadius = 42; // Maximum pixel distance knob can move from center

    const updateJoystickPosition = (clientX, clientY) => {
      const rect = base.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      let dx = clientX - centerX;
      let dy = clientY - centerY;
      const dist = Math.hypot(dx, dy);

      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }

      thumb.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;

      // Normalized coordinates:
      // dx > 0 = strafe right (+1), dx < 0 = strafe left (-1)
      // dy < 0 = forward (+1) because screen Y is down, dy > 0 = backward (-1)
      joystickState.x = dx / maxRadius;
      joystickState.y = -dy / maxRadius;
      joystickState.active = (Math.abs(joystickState.x) > 0.08 || Math.abs(joystickState.y) > 0.08);
    };

    const resetJoystick = () => {
      joystickState.active = false;
      joystickState.touchId = null;
      joystickState.x = 0;
      joystickState.y = 0;
      thumb.style.transition = 'transform 0.15s ease-out';
      thumb.style.transform = 'translate(-50%, -50%)';
      setTimeout(() => { thumb.style.transition = ''; }, 160);
    };

    // Touch events (stopPropagation memastikan sentuhan joystick tidak bocor ke touch-look atau kanvas)
    base.addEventListener('touchstart', (e) => {
      e.stopPropagation();
      if (e.changedTouches.length > 0 && !joystickState.touchId) {
        e.preventDefault();
        const t = e.changedTouches[0];
        joystickState.touchId = t.identifier;
        thumb.style.transition = '';
        updateJoystickPosition(t.clientX, t.clientY);
      }
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (!joystickState.touchId) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === joystickState.touchId) {
          e.preventDefault();
          updateJoystickPosition(t.clientX, t.clientY);
          break;
        }
      }
    }, { passive: false });

    const handleTouchEnd = (e) => {
      if (!joystickState.touchId) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === joystickState.touchId) {
          resetJoystick();
          break;
        }
      }
    };
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    // Pointer events (Desktop mouse testing support)
    base.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.pointerType === 'mouse' && e.button === 0) {
        base.setPointerCapture(e.pointerId);
        thumb.style.transition = '';
        updateJoystickPosition(e.clientX, e.clientY);
      }
    });

    base.addEventListener('pointermove', (e) => {
      e.stopPropagation();
      if (base.hasPointerCapture && base.hasPointerCapture(e.pointerId)) {
        updateJoystickPosition(e.clientX, e.clientY);
      }
    });

    const handlePointerUp = (e) => {
      e.stopPropagation();
      if (base.hasPointerCapture && base.hasPointerCapture(e.pointerId)) {
        base.releasePointerCapture(e.pointerId);
        resetJoystick();
      }
    };
    base.addEventListener('pointerup', handlePointerUp);
    base.addEventListener('pointercancel', handlePointerUp);
  }

  function onKeyDown(e) {
    if (State.isPaused) return;

    if (e.code === 'KeyW' || e.code === 'ArrowUp') player.keys.forward = true;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') player.keys.backward = true;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') player.keys.left = true;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') player.keys.right = true;

    // Press 'E' or Space to interact with station, cell core crystal, or secret door
    if (e.code === 'KeyE' || e.code === 'Space') {
      handlePlayerInteract();
    }
  }

  function onKeyUp(e) {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') player.keys.forward = false;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') player.keys.backward = false;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') player.keys.left = false;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') player.keys.right = false;
  }

  function onWindowResize() {
    if (!camera || !renderer) return;
    const width = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);

    // Auto-reframe active AR model on orientation change / resize ONLY when in legacy diorama overlay
    if ((State.mode === 'camera-ar' || State.mode === 'ar') && !arWorldState.active && !arMarkerState.active && typeof frameARObject === 'function') {
      let activeHolder = arMiniLabHolder;
      if (arState && arState.activeModel === 'animal') activeHolder = arAnimalHolder;
      else if (arState && arState.activeModel === 'plant') activeHolder = arPlantHolder;
      if (activeHolder) frameARObject(activeHolder);
    }

    if (previewRenderer && DOM.stnPreviewCanvas) {
      const rect = DOM.stnPreviewCanvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        previewCamera.aspect = rect.width / rect.height;
        previewCamera.updateProjectionMatrix();
        previewRenderer.setSize(rect.width, rect.height);
      }
    }
  }

  // ==============================================================================
  // MATHEMATICALLY CORRECT CAMERA-RELATIVE MOVEMENT & COLLISION
  // ==============================================================================


  // ==============================================================================
  // MOD A — ENHANCED FUNCTIONS (MODAL, GYRO, INTERACTION, BILIK TERAS SEL)
  // ==============================================================================

  function openLab3DStoryMissionModal() {
    if (DOM.lab3dStoryMissionModal) {
      DOM.lab3dStoryMissionModal.classList.add('open');
      SoundFX.interact();
    }
  }

  function closeLab3DStoryMissionModal() {
    if (DOM.lab3dStoryMissionModal) {
      DOM.lab3dStoryMissionModal.classList.remove('open');
    }
  }

  function openLab3DCalibrationModal() {
    if (DOM.lab3dCalibrationModal) {
      DOM.lab3dCalibrationModal.classList.add('open');
      SoundFX.interact();
    }
  }

  function closeLab3DCalibrationModal() {
    if (DOM.lab3dCalibrationModal) {
      DOM.lab3dCalibrationModal.classList.remove('open');
    }
  }

  function openLab3DCrystalVictoryModal() {
    if (DOM.lab3dCrystalVictoryModal) {
      if (DOM.lab3dFinalScore) DOM.lab3dFinalScore.textContent = `${State.score} Mata`;
      if (DOM.lab3dFinalStations) DOM.lab3dFinalStations.textContent = `${State.completedStations.size} / 8 Stesen`;
      if (DOM.lab3dFinalTime) DOM.lab3dFinalTime.textContent = formatTime(State.durationSeconds);
      DOM.lab3dCrystalVictoryModal.classList.add('open');
      SoundFX.victory();
    }
  }

  function closeLab3DCrystalVictoryModal() {
    if (DOM.lab3dCrystalVictoryModal) {
      DOM.lab3dCrystalVictoryModal.classList.remove('open');
    }
  }

  // ==============================================================================
  // FASA A.5 — MODULAR QUATERNION 360° GYROSCOPE & CALIBRATION ENGINE (MOD JELAJAH 3D)
  // Menyokong iPadOS Safari Portrait (0°), Landscape (90°/-90°/270°) & Upside-Down (180°)
  // tanpa gimbal lock dan tanpa masalah kamera menghadap siling pada permulaan.
  // ==============================================================================

  function resetModAGyroCalibrationState(resetSensorReceived = true) {
    modAGyro.calibrated = false;
    modAGyro.hasCalibrated = false;
    modAGyro.baseAzimuthDeg = null;
    modAGyro.baseElevationDeg = null;
    modAGyro.baseAlpha = null;
    modAGyro.baseBeta = null;
    modAGyro.baseGamma = null;
    modAGyro.yaw = 0;
    modAGyro.pitch = 0;
    modAGyro.smoothedYaw = 0;
    modAGyro.smoothedPitch = 0;
    player.pitch = 0;
    if (modAGyro.baseQuaternion) modAGyro.baseQuaternion.identity();
    if (modAGyro.calibratedQuaternion) modAGyro.calibratedQuaternion.identity();
    if (resetSensorReceived) {
      modAGyro.sensorReceived = false;
      modAGyro.lastEventAt = 0;
    }
    if (camera && State.mode === '3d' && (!renderer || !renderer.xr || !renderer.xr.isPresenting)) {
      camera.rotation.set(0, player.rotY, 0, 'YXZ');
    }
    updateSensorDiagnosticsUI();
  }

  function onModAScreenOrientationChange() {
    const nextAngle = getScreenOrientationAngle();
    if (nextAngle !== modAGyro.screenOrientationAngle) {
      modAGyro.screenOrientationAngle = nextAngle;
      // Kalibrasi semula rujukan secara lancar apabila iPad diputar antara Portrait dan Landscape
      if (modAGyro.active) {
        modAGyro.calibrated = false;
        modAGyro.baseAzimuthDeg = null;
        modAGyro.baseElevationDeg = null;
      }
      updateSensorDiagnosticsUI();
    }
  }

  function initializeOrientation() {
    modAGyro.supported = (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window);
    modAGyro.screenOrientationAngle = getScreenOrientationAngle();
    if (!modAGyro.hasCalibrated) {
      modAGyro.yaw = 0;
      modAGyro.pitch = 0;
      player.pitch = 0;
    }

    if (!modAGyro.screenListenerBound && typeof window !== 'undefined') {
      modAGyro.screenListenerBound = true;
      window.removeEventListener('orientationchange', onModAScreenOrientationChange);
      window.addEventListener('orientationchange', onModAScreenOrientationChange);
      if (window.screen && window.screen.orientation && typeof window.screen.orientation.addEventListener === 'function') {
        window.screen.orientation.removeEventListener('change', onModAScreenOrientationChange);
        window.screen.orientation.addEventListener('change', onModAScreenOrientationChange);
      }
    }
    updateSensorDiagnosticsUI();
    return modAGyro.supported;
  }

  function bindModADeviceOrientationListenerOnce() {
    if (typeof window === 'undefined') return;
    if (!modAGyro.listenerBound) {
      window.removeEventListener('deviceorientation', onModADeviceOrientation);
      window.addEventListener('deviceorientation', onModADeviceOrientation);
      modAGyro.listenerBound = true;
      modAGyro.listenerCount = 1;
      updateSensorDiagnosticsUI();
    }
  }

  function teardownModAOrientation() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('deviceorientation', onModADeviceOrientation);
      window.removeEventListener('orientationchange', onModAScreenOrientationChange);
      if (window.screen && window.screen.orientation && typeof window.screen.orientation.removeEventListener === 'function') {
        window.screen.orientation.removeEventListener('change', onModAScreenOrientationChange);
      }
    }
    modAGyro.listenerBound = false;
    modAGyro.listenerCount = 0;
    modAGyro.screenListenerBound = false;
    modAGyro.active = false;
    modAGyro.sensorReceived = false;
    updateSensorDiagnosticsUI();
  }

  function updateDeviceOrientation(e, immediate = false) {
    if (!modAGyro.active || State.mode !== '3d') return null;
    if (!e || (e.alpha === null && e.beta === null && e.gamma === null)) return null;

    // Jangan ubah orientasi kamera makmal semasa modal kuiz sedang dibuka (kecuali dalam ujian simulasi langsung)
    if (!immediate && DOM.stationModal && DOM.stationModal.classList.contains('open')) {
      return null;
    }

    const alpha = typeof e.alpha === 'number' ? e.alpha : 0;
    const beta = typeof e.beta === 'number' ? e.beta : 90;
    const gamma = typeof e.gamma === 'number' ? e.gamma : 0;
    const screenAngle = getScreenOrientationAngle();
    modAGyro.screenOrientationAngle = screenAngle;
    modAGyro.sensorReceived = true;
    modAGyro.lastEventAt = Date.now();

    const q = computeDeviceWorldQuaternion(alpha, beta, gamma, screenAngle);
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(q).normalize();
    const rawAzimuthDeg = ((THREE.MathUtils.radToDeg(Math.atan2(forward.x, -forward.z)) % 360) + 360) % 360;
    // Biarkan elevasi mentah tidak disekat pada [-65, 65] supaya sudut kecondongan selesa iPad (-45° hingga -60°) masih mempunyai ruang penuh ke atas/bawah
    const rawElevationDeg = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, forward.y))));

    modAGyro.rawAzimuthDeg = rawAzimuthDeg;
    modAGyro.rawElevationDeg = rawElevationDeg;
    modAGyro.currentAlpha = alpha;
    modAGyro.currentBeta = beta;
    modAGyro.currentGamma = gamma;
    modAGyro.quaternion.copy(q);

    // Bacaan pertama (atau selepas tukar orientasi skrin / kalibrasi semula):
    // Jadikan kedudukan semasa peranti sebagai ufuk hadapan (pitch = 0, yaw = 0)
    if (!modAGyro.calibrated || modAGyro.baseAzimuthDeg === null || modAGyro.baseElevationDeg === null) {
      modAGyro.calibrated = true;
      modAGyro.hasCalibrated = true;
      modAGyro.baseAlpha = alpha;
      modAGyro.baseBeta = beta;
      modAGyro.baseGamma = gamma;
      modAGyro.baseAzimuthDeg = rawAzimuthDeg;
      modAGyro.baseElevationDeg = rawElevationDeg;
      modAGyro.smoothedAzimuthDeg = rawAzimuthDeg;
      modAGyro.smoothedElevationDeg = rawElevationDeg;
      modAGyro.baseQuaternion.copy(q);
      modAGyro.calibratedQuaternion.identity();
      modAGyro.yaw = 0;
      modAGyro.pitch = 0;
      modAGyro.smoothedYaw = 0;
      modAGyro.smoothedPitch = 0;
      player.pitch = 0;
      if (camera && State.mode === '3d') {
        camera.rotation.set(0, player.rotY, 0, 'YXZ');
      }
      updateSensorDiagnosticsUI();
      return {
        yaw: 0,
        pitch: 0,
        rawAzimuthDeg,
        rawElevationDeg
      };
    }

    modAGyro.calibratedQuaternion.copy(modAGyro.baseQuaternion).invert().multiply(q).normalize();

    const smoothing = immediate ? 1.0 : 0.35;
    const azStep = shortestAngleDeltaDeg(rawAzimuthDeg, modAGyro.smoothedAzimuthDeg) * smoothing;
    modAGyro.smoothedAzimuthDeg = ((modAGyro.smoothedAzimuthDeg + azStep) % 360 + 360) % 360;
    modAGyro.smoothedElevationDeg += (rawElevationDeg - modAGyro.smoothedElevationDeg) * smoothing;

    // Kira perubahan sudut relatif terhadap rujukan kalibrasi (bebas gimbal lock & selamat merentasi 0°/360°)
    const deltaAzimuthDeg = shortestAngleDeltaDeg(modAGyro.smoothedAzimuthDeg, modAGyro.baseAzimuthDeg);
    const deltaElevationDeg = THREE.MathUtils.clamp(
      modAGyro.smoothedElevationDeg - modAGyro.baseElevationDeg,
      -65,
      65
    );

    // Dalam Three.js Euler 'YXZ':
    // - Pusing kiri (deltaAzimuthDeg < 0) -> +yaw (kamera pusing kiri)
    // - Pusing kanan (deltaAzimuthDeg > 0) -> -yaw (kamera pusing kanan)
    // - Dongak atas (deltaElevationDeg > 0) -> +pitch (kamera pandang atas)
    // - Tunduk bawah (deltaElevationDeg < 0) -> -pitch (kamera pandang bawah)
    modAGyro.yaw = THREE.MathUtils.degToRad(-deltaAzimuthDeg);
    modAGyro.pitch = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(deltaElevationDeg), -1.05, 1.05);
    modAGyro.smoothedYaw = modAGyro.yaw;
    modAGyro.smoothedPitch = modAGyro.pitch;

    if (camera && State.mode === '3d' && (!renderer || !renderer.xr || !renderer.xr.isPresenting)) {
      camera.rotation.set(modAGyro.pitch, player.rotY + modAGyro.yaw, 0, 'YXZ');
    }

    updateSensorDiagnosticsUI();

    return {
      yaw: modAGyro.yaw,
      pitch: modAGyro.pitch,
      rawAzimuthDeg,
      rawElevationDeg,
      deltaAzimuthDeg,
      deltaElevationDeg
    };
  }

  function onModADeviceOrientation(e) {
    updateDeviceOrientation(e, false);
  }

  async function requestOrientationPermission() {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        // Panggil serta-merta sebagai langkah pertama untuk mengekalkan status user gesture Safari iPadOS
        const response = await DeviceOrientationEvent.requestPermission();
        if (response === 'granted') {
          modAGyro.permissionState = 'granted';
          initializeOrientation();
          modAGyro.enabled = true;
          modAGyro.active = true;
          modAGyro.touchOnlyChosen = false;
          resetModAGyroCalibrationState(false);
          bindModADeviceOrientationListenerOnce();
          alertToast('🧭 Sensor pandangan 360° diaktifkan & dikalibrasi!');
          return true;
        }
        modAGyro.permissionState = 'denied';
      } catch (err) {
        console.warn('Orientation permission error:', err);
        modAGyro.permissionState = 'prompt';
      }
      initializeOrientation();
      modAGyro.active = false;
      updateSensorDiagnosticsUI();
      return false;
    }

    initializeOrientation();
    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      modAGyro.permissionState = 'not-required';
      modAGyro.enabled = true;
      modAGyro.active = true;
      modAGyro.touchOnlyChosen = false;
      resetModAGyroCalibrationState(false);
      bindModADeviceOrientationListenerOnce();
      alertToast('🧭 Sensor pandangan 360° diaktifkan & dikalibrasi!');
      return true;
    }
    modAGyro.permissionState = 'unsupported';
    modAGyro.active = false;
    updateSensorDiagnosticsUI();
    return false;
  }

  async function enableModAGyroscope() {
    return requestOrientationPermission();
  }

  function calibrateForwardDirection(showToast = true) {
    // Jika sensor belum aktif tetapi tidak memerlukan prompt iOS, aktifkan listener dengan selamat
    if (!modAGyro.listenerBound && typeof window !== 'undefined' && 'DeviceOrientationEvent' in window &&
        typeof DeviceOrientationEvent.requestPermission !== 'function') {
      modAGyro.permissionState = 'not-required';
      modAGyro.enabled = true;
      modAGyro.active = true;
      bindModADeviceOrientationListenerOnce();
    }

    if (modAGyro.hasCalibrated || modAGyro.baseAzimuthDeg !== null) {
      modAGyro.baseAzimuthDeg = modAGyro.smoothedAzimuthDeg;
      modAGyro.baseElevationDeg = modAGyro.smoothedElevationDeg;
      modAGyro.baseAlpha = modAGyro.currentAlpha;
      modAGyro.baseBeta = modAGyro.currentBeta;
      modAGyro.baseGamma = modAGyro.currentGamma;
      if (modAGyro.baseQuaternion && modAGyro.quaternion) {
        modAGyro.baseQuaternion.copy(modAGyro.quaternion);
      }
      if (modAGyro.calibratedQuaternion) modAGyro.calibratedQuaternion.identity();
      modAGyro.calibrated = true;
    } else {
      modAGyro.calibrated = false;
      modAGyro.baseAzimuthDeg = null;
      modAGyro.baseElevationDeg = null;
    }

    modAGyro.yaw = 0;
    modAGyro.pitch = 0;
    modAGyro.smoothedYaw = 0;
    modAGyro.smoothedPitch = 0;
    player.pitch = 0;

    if (camera && State.mode === '3d' && (!renderer || !renderer.xr || !renderer.xr.isPresenting)) {
      camera.rotation.set(0, player.rotY, 0, 'YXZ');
    }

    updateSensorDiagnosticsUI();

    if (showToast) {
      alertToast('🎯 Pandangan dikalibrasi semula ke arah hadapan & paras mendatar!');
    }
    return {
      baseAzimuthDeg: modAGyro.baseAzimuthDeg,
      baseElevationDeg: modAGyro.baseElevationDeg,
      yaw: modAGyro.yaw,
      pitch: modAGyro.pitch
    };
  }

  function resetViewDirection(showToast = false) {
    player.rotY = 0;
    player.pitch = 0;
    return calibrateForwardDirection(showToast);
  }

  function calibrateModAGyroHeading(showToast = true) {
    return calibrateForwardDirection(showToast);
  }

  function showCellCorePrompt() {
    if (!DOM.promptContainer) return;
    DOM.promptContainer.style.setProperty('--station-color', '#06b6d4');
    DOM.promptContainer.style.setProperty('--station-glow', 'rgba(6, 182, 212, 0.5)');
    DOM.promptIcon.textContent = '⚡';
    if (State.cellCoreActivated) {
      DOM.promptTitle.textContent = 'Teras Sel Aktif! Makmal ARSELNEL Selamat!';
      DOM.promptActionBtn.innerHTML = '<span>Telah Aktif</span><span class="cq-prompt-key">✓</span>';
    } else {
      DOM.promptTitle.textContent = 'Bilik Teras: Teras Tenaga Utama Makmal';
      DOM.promptActionBtn.innerHTML = '<span>Aktifkan Teras</span><span class="cq-prompt-key">E</span>';
    }
    DOM.promptContainer.classList.add('active');
    if (DOM.mobileInteractBtn) DOM.mobileInteractBtn.classList.add('visible');
  }

  async function activateCellCoreCrystal() {
    if (State.cellCoreActivated) {
      openLab3DCrystalVictoryModal();
      return;
    }
    State.cellCoreActivated = true;
    SoundFX.victory();
    alertToast('⚡ TERAS TENAGA TELAH DIAKTIFKAN! MAKMAL ARSELNEL PULIH SEPENUHNYA!');

    if (cellCoreCrystalGroup) {
      animatedObjects.push({
        progress: 0,
        update() {
          if (this.progress < 2.0) {
            this.progress += 0.05;
            cellCoreCrystalGroup.rotation.y += 0.08;
          }
        }
      });
    }

    showCellCorePrompt();
    State.score += 500;
    State.isCompleted = true;
    clearInterval(State.timerInterval);
    await saveLearningRecord();

    setTimeout(() => {
      openLab3DCrystalVictoryModal();
    }, 1200);
  }

  function handlePlayerInteract() {
    const distToCrystal = Math.hypot(player.x - 0, player.z - (-19.0));
    if (distToCrystal <= 3.5 && exitDoorMeshes && exitDoorMeshes.unlocked) {
      State.nearCellCoreCrystal = true;
    }
    if (State.nearCellCoreCrystal) {
      activateCellCoreCrystal();
      return;
    }
    if (State.nearbyStationIndex >= 0 && !DOM.stationModal.classList.contains('open')) {
      openStationModal(State.nearbyStationIndex);
      return;
    }
    if (State.nearSecretDoor) {
      if (!exitDoorMeshes || !exitDoorMeshes.unlocked) {
        alertToast('🔒 Pintu Teras Sel masih terkunci! Selesaikan 8 cabaran stesen untuk membukanya.');
        SoundFX.interact();
      } else {
        alertToast('⚡ Pintu Teras Sel terbuka! Masuk ke hadapan untuk meneroka Bilik Teras Sel.');
        SoundFX.interact();
      }
    }
  }

  function updatePlayerMovement() {
    if (State.isPaused || (DOM.stationModal && DOM.stationModal.classList.contains('open')) ||
        (DOM.lab3dStoryMissionModal && DOM.lab3dStoryMissionModal.classList.contains('open')) ||
        (DOM.lab3dCalibrationModal && DOM.lab3dCalibrationModal.classList.contains('open')) ||
        (DOM.lab3dCrystalVictoryModal && DOM.lab3dCrystalVictoryModal.classList.contains('open'))) return;

    // In Three.js standard coordinates, the camera looks down -Z when rotY = 0.
    // CAMERA-RELATIVE MOVEMENT:
    // Compute the actual horizontal look heading (yaw), blending player.rotY with
    // modAGyro.yaw when device orientation / gyroscope is active on iPad or mobile.
    let currentLookYaw = player.rotY;
    if (State.mode === '3d' && modAGyro.active) {
      currentLookYaw += modAGyro.yaw;
    }

    const forwardX = -Math.sin(currentLookYaw);
    const forwardZ = -Math.cos(currentLookYaw);
    const rightX = Math.cos(currentLookYaw);
    const rightZ = -Math.sin(currentLookYaw);

    let inputFwd = 0;
    let inputStr = 0;

    // Keyboard inputs
    if (player.keys.forward) inputFwd += 1;
    if (player.keys.backward) inputFwd -= 1;
    if (player.keys.right) inputStr += 1;
    if (player.keys.left) inputStr -= 1;

    // Virtual Joystick inputs (smooth analog blending)
    if (joystickState.active) {
      inputFwd += joystickState.y; // Positive is forward
      inputStr += joystickState.x; // Positive is right
    }

    // Combine direction vectors
    let moveX = (inputFwd * forwardX) + (inputStr * rightX);
    let moveZ = (inputFwd * forwardZ) + (inputStr * rightZ);

    // Normalize diagonal or composite movement so diagonal is not faster
    const inputMagnitude = Math.hypot(moveX, moveZ);
    if (inputMagnitude > 0) {
      const scale = (Math.min(inputMagnitude, 1.0) / inputMagnitude) * player.speed;
      moveX *= scale;
      moveZ *= scale;
    }

    // Candidate new player coordinates
    const nextX = player.x + moveX;
    const nextZ = player.z + moveZ;

    // Multi-Zone Collision System (Main Lab, Corridor, & Bilik Teras Sel)
    let candidateX = nextX;
    let candidateZ = nextZ;
    // Pintu hanya boleh dilalui apabila pintu dalam keadaan 'OPEN' (atau openProgress >= 0.75)
    const isDoorPassable = exitDoorMeshes && (exitDoorMeshes.state === 'OPEN' || exitDoorMeshes.openProgress >= 0.75);

    if (candidateZ < -10.2) {
      // Hendak melangkah melepasi dinding hadapan / ambang pintu ke lorong atau bilik teras
      if (!isDoorPassable) {
        // Pintu masih TERKUNCI atau sedang MEMBUKA: sekat pergerakan pada Z = -10.2
        candidateZ = -10.2;
        candidateX = Math.max(-8.2, Math.min(8.2, candidateX));
      } else {
        // Pintu telah DIBUKA SEPENUHNYA
        if (candidateZ >= -14.0) {
          // Di dalam lorong penghubung (-14.0 <= Z <= -10.2):
          // Ruang bukaan lorong adalah antara X = -1.7 hingga X = 1.7 (lebar 3.4m)
          candidateX = Math.max(-1.7, Math.min(1.7, candidateX));
        } else {
          // Di dalam Bilik Teras Sel (Pusat bilik oktagon: X = 0, Z = -19.0)
          if (candidateZ <= -14.8 && !State.hasShownChamberWelcome) {
            State.hasShownChamberWelcome = true;
            alertToast('✨ SELAMAT DATANG KE BILIK TERAS SEL!\nAnda telah berjaya membuka bilik rahsia. Aktifkan kristal tenaga untuk menyelesaikan misi!');
          }

          const chamberCenterZ = -19.0;
          const distToChamberCenter = Math.hypot(candidateX, candidateZ - chamberCenterZ);
          if (distToChamberCenter > 5.5) {
            // Pemain berada di dalam lingkungan radius bilik 5.5m; benarkan keluar semula ke lorong di utara
            if (candidateZ > -15.0 && Math.abs(candidateX) <= 1.7) {
              // Melangkah kembali ke lorong
            } else {
              const angle = Math.atan2(candidateZ - chamberCenterZ, candidateX);
              candidateX = Math.cos(angle) * 5.5;
              candidateZ = chamberCenterZ + Math.sin(angle) * 5.5;
            }
          }
          // Penghadang kristal teras pusat (radius 0.85m sekeliling 0, -19.0)
          const distToCrystal = Math.hypot(candidateX, candidateZ - chamberCenterZ);
          if (distToCrystal < 0.85) {
            const angle = Math.atan2(candidateZ - chamberCenterZ, candidateX);
            candidateX = Math.cos(angle) * 0.85;
            candidateZ = chamberCenterZ + Math.sin(angle) * 0.85;
          }
        }
      }
    } else {
      // Di dalam Makmal Utama (-10.2 <= Z <= 10.2)
      candidateX = Math.max(-8.2, Math.min(8.2, candidateX));
      candidateZ = Math.min(10.2, candidateZ);

      // Perlanggaran Meja Penyelidikan Tugu Pusat Makmal (Radius 2.6m)
      const distToCenter = Math.hypot(candidateX, candidateZ);
      if (distToCenter < 2.6) {
        const angle = Math.atan2(candidateZ, candidateX);
        candidateX = Math.cos(angle) * 2.6;
        candidateZ = Math.sin(angle) * 2.6;
      }
    }

    player.x = candidateX;
    player.z = candidateZ;

    // Update Three.js camera from player coordinates
    if (!renderer.xr.isPresenting) {
      camera.position.set(player.x, player.y, player.z);

      if (State.mode === '3d' && modAGyro.active) {
        // Single sensor ownership: jika sensor Mod A menerima bacaan aktif, gunakan yaw/pitch gyroscope tanpa ditimpa drag
        const combinedPitch = modAGyro.sensorReceived
          ? Math.max(-1.05, Math.min(1.05, modAGyro.pitch))
          : Math.max(-1.05, Math.min(1.05, player.pitch + modAGyro.pitch));
        camera.rotation.set(combinedPitch, player.rotY + modAGyro.yaw, 0, 'YXZ');
      } else if (gyroState.active && State.mode === 'camera-ar') {
        const radYaw = THREE.MathUtils.degToRad(gyroState.alpha - (gyroState.initialAlpha || 0));
        camera.rotation.set(player.pitch, player.rotY - radYaw, 0, 'YXZ');
      } else {
        camera.rotation.set(player.pitch, player.rotY, 0, 'YXZ');
      }
    }

    // Proximity detection to Cell Core Crystal in Bilik Teras Sel (Center Z = -19.0)
    const distToCrystal = Math.hypot(player.x - 0, player.z - (-19.0));
    if (distToCrystal <= 3.4 && exitDoorMeshes && exitDoorMeshes.unlocked) {
      State.nearCellCoreCrystal = true;
      State.nearbyStationIndex = -1;
      showCellCorePrompt();
    } else {
      State.nearCellCoreCrystal = false;
      // Proximity detection to 8 stations in main lab
      checkStationProximity();
    }

    // Proximity detection to Secret Door
    if (Math.abs(player.x) < 2.5 && player.z < -8.5 && player.z > -12.0) {
      State.nearSecretDoor = true;
    } else {
      State.nearSecretDoor = false;
    }
  }

  // Check proximity to stations (~3.2 meters threshold)
  function checkStationProximity() {
    let closestIndex = -1;
    let closestDist = Infinity;

    stationMeshes.forEach(stn => {
      const dist = Math.hypot(player.x - stn.data.pos.x, player.z - stn.data.pos.z);
      // Lazy-load the real 3D GLB model when player approaches within 11.5m viewing range
      if (dist <= 11.5 && stn.group && stn.group.userData && !stn.group.userData.glbRequested && typeof stn.group.userData.lazyMountGLB === 'function') {
        stn.group.userData.lazyMountGLB();
      }
      if (dist < 3.4 && dist < closestDist) {
        closestDist = dist;
        closestIndex = stn.index;
      }
    });

    if (closestIndex !== State.nearbyStationIndex) {
      State.nearbyStationIndex = closestIndex;
      updatePromptUI();
    }
  }

  function updatePromptUI() {
    if (State.nearbyStationIndex >= 0) {
      const stn = State.stations[State.nearbyStationIndex];
      const isDone = State.completedStations.has(stn.number);

      DOM.promptContainer.style.setProperty('--station-color', stn.color);
      DOM.promptContainer.style.setProperty('--station-glow', `${stn.color}66`);
      DOM.promptIcon.textContent = isDone ? '✓' : stn.number;
      DOM.promptTitle.textContent = isDone ? `${stn.title} (Selesai)` : `Stesen ${stn.number}: ${stn.title}`;
      DOM.promptActionBtn.innerHTML = `<span>${isDone ? 'Ulang Kaji' : 'Teroka Organel'}</span><span class="cq-prompt-key">E</span>`;
      DOM.promptContainer.classList.add('active');

      if (DOM.mobileInteractBtn) {
        DOM.mobileInteractBtn.classList.add('visible');
      }

      SoundFX.interact();
    } else {
      DOM.promptContainer.classList.remove('active');
      if (DOM.mobileInteractBtn) {
        DOM.mobileInteractBtn.classList.remove('visible');
      }
    }
  }

  // Raycasting 3D untuk memilih model organel (termasuk semua child mesh GLB) menggunakan metadata parent group
  function handle3DStationRaycastTap(clientX, clientY) {
    if (!renderer || !camera || State.mode !== '3d') return false;
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;

    arPointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    arPointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    arRaycaster.setFromCamera(arPointer, camera);

    const targets = [];
    if (walkthroughStationsGroup) targets.push(walkthroughStationsGroup);
    if (erExhibitGroup) targets.push(erExhibitGroup);
    if (!targets.length) return false;

    const hits = arRaycaster.intersectObjects(targets, true);
    if (!hits.length) return false;

    for (const hit of hits) {
      let node = hit.object;
      while (node) {
        if (node.userData && node.userData.isSupplementaryExhibit) {
          SoundFX.interact();
          alertToast(`🧬 ${node.userData.title}: ${node.userData.description}`);
          speakExplanation(`${node.userData.title}. ${node.userData.description}`);
          return true;
        }
        if (node.userData && typeof node.userData.stationIndex === 'number' && node.userData.stationIndex >= 0) {
          const stnIdx = node.userData.stationIndex;
          State.nearbyStationIndex = stnIdx;
          updatePromptUI();
          openStationModal(stnIdx);
          return true;
        }
        if (node.userData && node.userData.stationId) {
          const foundIdx = State.stations.findIndex(s => s.id === node.userData.stationId);
          if (foundIdx >= 0) {
            State.nearbyStationIndex = foundIdx;
            updatePromptUI();
            openStationModal(foundIdx);
            return true;
          }
        }
        node = node.parent;
      }
    }
    return false;
  }

  // ==============================================================================
  // 3D INTERACTIVE ORGANELLE PREVIEW BOX IN MODAL
  // ==============================================================================

  let isPreviewDraggingGlobal = false;
  const previewZoomState = {
    distance: 2.35,
    defaultDistance: 2.35,
    minDistance: 0.35,
    maxDistance: 4.8,
    isPinching: false,
    startPinchDist: 0,
    startZoomDist: 2.35
  };

  function applyPreviewCameraDistance() {
    if (!previewCamera) return;
    previewCamera.position.set(0, 0.25, previewZoomState.distance);
    previewCamera.lookAt(0, 0, 0);
  }

  function setPreviewZoom(targetDist) {
    if (!previewCamera) return;
    const clamped = Math.max(previewZoomState.minDistance, Math.min(previewZoomState.maxDistance, targetDist));
    previewZoomState.distance = clamped;
    applyPreviewCameraDistance();
  }

  function recalculatePreviewBounds() {
    if (!previewModelGroup || !previewCamera) return;
    previewModelGroup.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(previewModelGroup);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;

    // Fasa A.3: Had jarak dinamik mengikut saiz fizikal bounding box model
    previewZoomState.minDistance = Math.max(0.25, maxDim * 0.45);
    previewZoomState.maxDistance = Math.max(3.2, maxDim * 3.4);
    previewZoomState.defaultDistance = Math.max(1.6, maxDim * 1.75);
    previewZoomState.distance = previewZoomState.defaultDistance;

    // Perlindungan satah pemotongan hadapan kamera (near clipping plane 0.02)
    previewCamera.near = Math.min(0.02, previewZoomState.minDistance * 0.1);
    previewCamera.updateProjectionMatrix();

    applyPreviewCameraDistance();
  }

  function initStationPreview() {
    if (!DOM.stnPreviewCanvas) return;

    previewScene = new THREE.Scene();
    previewCamera = new THREE.PerspectiveCamera(40, 2, 0.02, 50);
    previewCamera.position.set(0, 0.25, previewZoomState.distance);
    previewCamera.lookAt(0, 0, 0);

    previewRenderer = new THREE.WebGLRenderer({
      canvas: DOM.stnPreviewCanvas,
      antialias: true,
      alpha: true
    });
    previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    previewRenderer.outputEncoding = THREE.sRGBEncoding;
    previewRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    previewRenderer.toneMappingExposure = 1.35;

    if (previewRenderer.domElement) {
      previewRenderer.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        crashDiagState.webglEvents.previewLost += 1;
        recordDiagEvent('preview_webgl_context_lost', { activeStation: State.activeStationIndex });
        persistDiagSnapshotOnIncident('preview_webglcontextlost');
        saveAdventureProgress('preview_webglcontextlost', { quiet: true });
      });
      previewRenderer.domElement.addEventListener('webglcontextrestored', () => {
        crashDiagState.webglEvents.previewRestored += 1;
        recordDiagEvent('preview_webgl_context_restored', {});
      });
    }

    // Studio PBR Lights for preview (Pencahayaan dipertingkatkan untuk organel & rongga dalaman)
    const ambLight = new THREE.AmbientLight(0xffffff, 1.45);
    previewScene.add(ambLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.20);
    hemiLight.position.set(0, 10, 0);
    previewScene.add(hemiLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.45);
    dirLight1.position.set(3, 5, 4);
    previewScene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xe0f2fe, 1.05);
    dirLight2.position.set(-3, 2, -2);
    previewScene.add(dirLight2);

    // Lampu Hadapan Pandangan Kamera (Camera-view fill) untuk menerangi permukaan hadapan & rongga Nukleus
    const frontFillLight = new THREE.DirectionalLight(0xffffff, 1.15);
    frontFillLight.position.set(0, 0.5, 3.5);
    previewScene.add(frontFillLight);

    // Warm laboratory accent light
    const accentLight = new THREE.PointLight(0x38bdf8, 1.20, 10);
    accentLight.position.set(-2, 3, 2);
    previewScene.add(accentLight);

    // Interactive Drag to Rotate & Deep Zoom (Pinch / Wheel / Toolbar)
    let prevX = 0;
    let prevY = 0;
    const host = DOM.stnPreviewHost || DOM.stnPreviewCanvas;

    const onStart = (clientX, clientY) => {
      isPreviewDraggingGlobal = true;
      prevX = clientX;
      prevY = clientY;
    };
    const onMove = (clientX, clientY) => {
      if (!isPreviewDraggingGlobal || !previewModelGroup) return;
      const dx = clientX - prevX;
      const dy = clientY - prevY;
      prevX = clientX;
      prevY = clientY;

      previewModelGroup.rotation.y += dx * 0.015;
      previewModelGroup.rotation.x = Math.max(-0.6, Math.min(0.6, previewModelGroup.rotation.x + dy * 0.015));
    };

    // Mouse Controls (Rotate & Wheel Zoom)
    host.addEventListener('mousedown', (e) => onStart(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', () => { isPreviewDraggingGlobal = false; });

    host.addEventListener('wheel', (e) => {
      e.preventDefault();
      const step = (previewZoomState.maxDistance - previewZoomState.minDistance) * 0.08;
      const delta = Math.sign(e.deltaY) * step;
      setPreviewZoom(previewZoomState.distance + delta);
    }, { passive: false });

    // Touch Controls (Single-touch rotate & 2-finger Pinch Zoom for iPad Safari)
    host.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        onStart(e.touches[0].clientX, e.touches[0].clientY);
      } else if (e.touches.length === 2) {
        isPreviewDraggingGlobal = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        previewZoomState.isPinching = true;
        previewZoomState.startPinchDist = Math.hypot(dx, dy);
        previewZoomState.startZoomDist = previewZoomState.distance;
      }
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (previewZoomState.isPinching && e.touches.length === 2) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const curDist = Math.hypot(dx, dy);
        if (previewZoomState.startPinchDist > 0) {
          const ratio = curDist / previewZoomState.startPinchDist;
          setPreviewZoom(previewZoomState.startZoomDist / ratio);
        }
      } else if (isPreviewDraggingGlobal && e.touches.length === 1) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });

    window.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) {
        previewZoomState.isPinching = false;
      }
      if (e.touches.length === 0) {
        isPreviewDraggingGlobal = false;
      }
    }, { passive: true });

    // Toolbar Buttons Zoom (+ / - / Fit)
    const btnIn = document.getElementById('cq-zoom-in-btn');
    const btnOut = document.getElementById('cq-zoom-out-btn');
    const btnFit = document.getElementById('cq-zoom-fit-btn');

    if (btnIn) {
      btnIn.onclick = (e) => {
        e.stopPropagation();
        const step = (previewZoomState.maxDistance - previewZoomState.minDistance) * 0.15;
        setPreviewZoom(previewZoomState.distance - step);
      };
    }
    if (btnOut) {
      btnOut.onclick = (e) => {
        e.stopPropagation();
        const step = (previewZoomState.maxDistance - previewZoomState.minDistance) * 0.15;
        setPreviewZoom(previewZoomState.distance + step);
      };
    }
    if (btnFit) {
      btnFit.onclick = (e) => {
        e.stopPropagation();
        setPreviewZoom(previewZoomState.defaultDistance);
        if (previewModelGroup) {
          previewModelGroup.rotation.set(0, 0, 0);
        }
      };
    }
  }

  function startStationPreviewLoop() {
    cancelAnimationFrame(previewAnimId);
    isPreviewLoopActive = false;
    function animatePreview() {
      if (DOM.stationModal && DOM.stationModal.classList.contains('open')) {
        isPreviewLoopActive = true;
        previewAnimId = requestAnimationFrame(animatePreview);
        if (previewModelGroup && !isPreviewDraggingGlobal && !previewZoomState.isPinching) {
          previewModelGroup.rotation.y += 0.006; // Putaran pameran lembut
        }
        if (previewModelGroup && previewModelGroup.userData && previewModelGroup.userData.isCytoplasmGel && previewModelGroup.userData.gelVisual) {
          previewModelGroup.userData.gelVisual.userData.updateAnimation(performance.now() * 0.001);
        }
        if (previewRenderer && previewScene && previewCamera) {
          previewRenderer.render(previewScene, previewCamera);
        }
      } else {
        isPreviewLoopActive = false;
      }
    }
    animatePreview();
  }

  function updateStationPreview(stn) {
    if (!previewScene) return;

    // Bersihkan model preview lama daripada scene.
    // JANGAN sesekali panggil child.geometry.dispose() atau child.material.dispose() di sini
    // kerana objek berkongsi buffer geometri bersama cache master GLB (cachedOrganelleGLBs)!
    if (previewModelGroup) {
      previewScene.remove(previewModelGroup);
      previewModelGroup = null;
    }

    // Bina perwakilan visual organel (fallback prosedur + peningkatan GLB untuk semua 8 stesen)
    previewModelGroup = buildStylizedOrganelle(stn.number, stn.colorHex);
    previewModelGroup.scale.set(1.4, 1.4, 1.4);
    previewModelGroup.rotation.set(0, 0, 0);
    previewScene.add(previewModelGroup);
    recalculatePreviewBounds();

    const previewGLBMap = {
      1: 'nucleus',
      2: 'membrane',
      3: 'cytoplasm',
      4: 'mitochondria',
      5: 'chloroplast',
      6: 'wall',
      7: 'vacuole'
    };
    const glbKey = previewGLBMap[stn.number];
    if (glbKey) {
      previewModelGroup.scale.set(1, 1, 1);
      mountGLBIntoContainer(previewModelGroup, glbKey, 'preview', {
        stationId: stn.id,
        stationNumber: stn.number,
        organelleId: glbKey,
        alignOnTable: false
      }).then(() => {
        recalculatePreviewBounds();
        startStationPreviewLoop();
      });
    } else if (stn.number === 8) {
      previewModelGroup.scale.set(1, 1, 1);
      const compGroup = previewModelGroup.children[0];
      if (compGroup && compGroup.children.length >= 2) {
        const leftAnimal = new THREE.Group();
        leftAnimal.position.set(-0.52, 0.04, 0);
        const rightPlant = new THREE.Group();
        rightPlant.position.set(0.52, 0.04, 0);
        const erCenter = new THREE.Group();
        erCenter.position.set(0, 0.32, 0.04);
        compGroup.clear();
        compGroup.add(leftAnimal, rightPlant, erCenter);
        Promise.all([
          mountGLBIntoContainer(leftAnimal, 'animal', 'preview', { customTargetSize: 0.85, alignOnTable: false }),
          mountGLBIntoContainer(rightPlant, 'plant', 'preview', { customTargetSize: 0.88, alignOnTable: false })
        ]).then(() => {
          recalculatePreviewBounds();
          startStationPreviewLoop();
        });
      }
    }

    // Resize preview renderer to match container
    const rect = DOM.stnPreviewCanvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      previewCamera.aspect = rect.width / rect.height;
      previewCamera.updateProjectionMatrix();
      previewRenderer.setSize(rect.width, rect.height);
    }

    startStationPreviewLoop();
  }

  // ==============================================================================
  // STATION MODAL & QUIZ CHALLENGE
  // ==============================================================================

  function openStationModal(index) {
    State.activeStationIndex = index;
    const stn = State.stations[index];
    if (!stn) return;
    const stnMeshEntry = stationMeshes[index];
    if (stnMeshEntry && stnMeshEntry.group && stnMeshEntry.group.userData && typeof stnMeshEntry.group.userData.lazyMountGLB === 'function') {
      stnMeshEntry.group.userData.lazyMountGLB();
    }
    State.currentStationId = stn.id;
    State.exploredOrganelles.add(stn.id);
    State.isSubmittingQuiz = false;
    recordDiagEvent('open_station_modal', { stationNumber: stn.number, stationId: stn.id });

    const locStn = getLocalizedStation(stn);
    DOM.stationModal.style.setProperty('--current-color', stn.color);
    DOM.stationNumberChip.textContent = advLang() === 'en'
      ? `STATION ${stn.number} • ${locStn.organelle.toUpperCase()}`
      : `STESEN ${stn.number} • ${locStn.organelle.toUpperCase()}`;
    DOM.stationNumberChip.style.background = `${stn.color}22`;
    DOM.stationNumberChip.style.color = stn.color;
    DOM.stationTitle.textContent = locStn.title;
    DOM.stationDesc.textContent = locStn.description;

    const stnSpeechBtn = document.getElementById('stn-speech-btn');
    if (stnSpeechBtn) {
      stnSpeechBtn.onclick = (e) => {
        e.stopPropagation();
        const curLoc = getLocalizedStation(stn);
        speakExplanation(`${curLoc.title}. ${curLoc.description}`);
      };
    }

    DOM.quizQuestion.textContent = locStn.question;
    DOM.quizQuestion.dataset.questionId = locStn.questionId;
    renderQuizOptions(stn);
    DOM.stationModal.classList.add('open');

    // Update 3D Interactive Preview Box SELEPAS modal dibuka supaya saiz kanvas > 0 dan gelung animasi berjalan
    updateStationPreview(stn);
    startStationPreviewLoop();

    saveAdventureProgress('enter_station', { quiet: true });
    SoundFX.interact();
  }

  function closeStationModal() {
    stopTTS();
    logARDiagnostic('MODAL', 'close_station_modal', { activeStation: State.activeStationIndex });
    recordDiagEvent('close_station_modal', { activeStation: State.activeStationIndex });
    DOM.stationModal.classList.remove('open');
    cancelAnimationFrame(previewAnimId);
    isPreviewLoopActive = false;
    State.activeStationIndex = -1;
    State.isSubmittingQuiz = false;
    saveAdventureProgress('close_station_modal', { quiet: true });

    // Fasa A.4: Pastikan strim video kamera diteruskan semula jika dihentikan oleh WebKit iPad
    if ((State.mode === 'camera-ar' || State.mode === 'marker-ar') && DOM.cameraFeed && cameraStream) {
      if (DOM.cameraFeed.paused) {
        DOM.cameraFeed.play().catch(e => {
          logARDiagnostic('CAMERA', 'resume_on_station_modal_close_err', { error: String(e) });
        });
      }
    }

    // Jika semua 8 stesen selesai, paparkan modal Treasure Hunt secara kemas SELEPAS modal stesen ditutup
    if (State.completedStations.size >= 8 && State.treasureHuntUnlocked && !State.treasureHuntCompleted && !State.treasureHuntActive) {
      setTimeout(() => {
        showTreasureHuntIntroModal();
      }, 350);
    }
  }

  function selectQuizOption(stn, optIdx) {
    if (!stn || State.isSubmittingQuiz) return;
    if (State.submittedAnswers[stn.id] !== undefined) return; // Already submitted (retry required to change)
    if (typeof optIdx !== 'number' || optIdx < 0 || optIdx >= stn.options.length) return;

    State.selectedAnswers[stn.id] = optIdx;
    const allBtns = DOM.quizOptions.querySelectorAll('.cq-quiz-opt');
    allBtns.forEach((b, idx) => {
      const isSel = (idx === optIdx);
      b.classList.toggle('selected', isSel);
      b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    });

    const submitBtn = document.getElementById('quiz-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = false;
    }

    // Persist unsubmitted selection immediately (never evaluates or counts attempt yet!)
    saveAdventureProgress('select_answer', { quiet: true });
  }

  function renderQuizOptions(stn) {
    DOM.quizOptions.innerHTML = '';
    const locStn = getLocalizedStation(stn);
    const letters = ['A', 'B', 'C', 'D'];
    const alreadySubmitted = State.submittedAnswers[stn.id] !== undefined;
    const alreadyCompleted = State.completedStations.has(stn.number);
    const savedSelected = State.selectedAnswers[stn.id];
    const submittedIdx = State.submittedAnswers[stn.id];

    locStn.options.forEach((optText, optIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cq-quiz-opt';
      btn.dataset.optionIndex = String(optIdx);
      btn.dataset.optionId = OPTION_IDS[optIdx];
      btn.dataset.questionId = locStn.questionId;
      btn.dataset.stationId = stn.id;
      btn.setAttribute('aria-pressed', savedSelected === optIdx ? 'true' : 'false');
      btn.innerHTML = `<span class="cq-opt-letter">${letters[optIdx]}</span><span>${optText.replace(/^[A-D]\.\s*/, '')}</span>`;

      if (alreadySubmitted || alreadyCompleted) {
        btn.disabled = true;
        if (optIdx === stn.correct && (alreadyCompleted || submittedIdx !== undefined)) {
          btn.classList.add('correct');
        }
        if (submittedIdx === optIdx && optIdx !== stn.correct) {
          btn.classList.add('incorrect');
        }
      } else {
        if (savedSelected === optIdx) {
          btn.classList.add('selected');
        }
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          selectQuizOption(stn, optIdx);
        });
      }
      DOM.quizOptions.appendChild(btn);
    });

    const submitWrap = document.getElementById('quiz-submit-wrap');
    const submitBtn = document.getElementById('quiz-submit-btn');
    if (submitWrap && submitBtn) {
      // Replace onclick cleanly to prevent stale event listeners from evaluating another question
      submitBtn.onclick = null;
      if (alreadyCompleted || alreadySubmitted) {
        submitWrap.style.display = 'none';
        submitBtn.disabled = true;
      } else {
        submitWrap.style.display = 'flex';
        submitBtn.disabled = (savedSelected === undefined || savedSelected === null);
        submitBtn.onclick = (e) => {
          e.stopPropagation();
          submitQuizAnswer(stn);
        };
      }
    }

    // Restore feedback state if station was already completed or submitted
    if (alreadyCompleted) {
      const rec = State.answerRecords[stn.id];
      const earnedPts = rec && rec.points ? rec.points : 100;
      DOM.quizFeedback.className = 'cq-feedback-box correct';
      DOM.quizFeedback.innerHTML = advLang() === 'en'
        ? `
        <strong>🎉 Well done! Your answer is correct.</strong>
        <p style="margin-top: 6px;">${locStn.explanation}</p>
        <div class="cq-feedback-badge-reward">
          <span style="font-size: 22px;">🎖️</span>
          <span>Station ${stn.number} completed (${earnedPts} Points recorded).</span>
        </div>
      `
        : `
        <strong>🎉 Tahniah! Jawapan anda betul.</strong>
        <p style="margin-top: 6px;">${locStn.explanation}</p>
        <div class="cq-feedback-badge-reward">
          <span style="font-size: 22px;">🎖️</span>
          <span>Stesen ${stn.number} telah diselesaikan (${earnedPts} Mata direkodkan).</span>
        </div>
      `;
      DOM.quizFeedback.style.display = 'block';
    } else if (alreadySubmitted && submittedIdx !== stn.correct) {
      renderIncorrectFeedback(stn);
    } else {
      DOM.quizFeedback.style.display = 'none';
    }
  }

  function renderIncorrectFeedback(stn) {
    const locStn = getLocalizedStation(stn);
    DOM.quizFeedback.className = 'cq-feedback-box incorrect';
    DOM.quizFeedback.innerHTML = advLang() === 'en'
      ? `
      <strong>❌ Not quite right.</strong>
      <p style="margin-top: 6px;">${locStn.explanation}</p>
      <div class="cq-feedback-next-wrap">
        <button type="button" class="cq-btn-secondary" id="retry-question-btn" style="padding: 8px 16px; font-size: 13.5px; min-height: 42px;">
          🔄 Try Again
        </button>
      </div>
    `
      : `
      <strong>❌ Jawapan anda kurang tepat.</strong>
      <p style="margin-top: 6px;">${locStn.explanation}</p>
      <div class="cq-feedback-next-wrap">
        <button type="button" class="cq-btn-secondary" id="retry-question-btn" style="padding: 8px 16px; font-size: 13.5px; min-height: 42px;">
          🔄 Cuba Lagi
        </button>
      </div>
    `;
    DOM.quizFeedback.style.display = 'block';

    const retryBtn = document.getElementById('retry-question-btn');
    if (retryBtn) {
      retryBtn.onclick = (e) => {
        e.stopPropagation();
        delete State.selectedAnswers[stn.id];
        delete State.submittedAnswers[stn.id];
        State.isSubmittingQuiz = false;
        renderQuizOptions(stn);
        DOM.quizFeedback.style.display = 'none';
        saveAdventureProgress('retry_question', { quiet: true });
      };
    }
  }

  function submitQuizAnswer(stn) {
    if (!stn) return;
    // Guard against double-tap, duplicate submission, or stale station
    if (State.isSubmittingQuiz) return;
    if (State.submittedAnswers[stn.id] !== undefined) return;
    const selectedIdx = State.selectedAnswers[stn.id];
    if (selectedIdx === undefined || selectedIdx === null) return;

    State.isSubmittingQuiz = true;
    try {
      recordDiagEvent('station_quiz_answer', { stationNumber: stn.number, selectedIdx });

      const allBtns = DOM.quizOptions.querySelectorAll('.cq-quiz-opt');
      allBtns.forEach(b => { b.disabled = true; b.classList.remove('selected'); });
      const submitBtn = document.getElementById('quiz-submit-btn');
      const submitWrap = document.getElementById('quiz-submit-wrap');
      if (submitBtn) submitBtn.disabled = true;
      if (submitWrap) submitWrap.style.display = 'none';

      State.attemptsCount[stn.number] = (State.attemptsCount[stn.number] || 0) + 1;
      const attemptNum = State.attemptsCount[stn.number];
      State.submittedAnswers[stn.id] = selectedIdx;

      const isCorrect = (selectedIdx === stn.correct);
      const optBtn = allBtns[selectedIdx];

      if (isCorrect) {
        if (optBtn) optBtn.classList.add('correct');
        SoundFX.correct();

        // Points calculation: 1st try = 100, 2nd try = 70, 3rd+ = 50 (awarded ONCE — zero duplicate scoring!)
        let points = 50;
        if (attemptNum === 1) points = 100;
        else if (attemptNum === 2) points = 70;

        let awardedNow = false;
        if (!State.completedStations.has(stn.number)) {
          State.completedStations.add(stn.number);
          State.score += points;
          State.starsCollected = State.completedStations.size + (State.treasureHuntCompletedCount || 0);
          markStationCompleted(stn.number, { silentSave: true });
          awardedNow = true;
        }

        State.answerRecords[stn.id] = {
          stationId: stn.id,
          stationNumber: stn.number,
          selectedIdx,
          isCorrect: true,
          points: awardedNow ? points : (State.answerRecords[stn.id]?.points || points),
          attempts: attemptNum,
          submittedAt: new Date().toISOString()
        };

        const nextIdx = (typeof findNextUncompletedStation === 'function')
          ? findNextUncompletedStation(State.activeStationIndex)
          : State.stations.findIndex(s => !State.completedStations.has(s.number));
        const hasNext = (typeof nextIdx === 'number' && nextIdx >= 0 && nextIdx < State.stations.length);
        const nextBtnLabel = hasNext ? 'Soalan Seterusnya' : 'Teruskan';

        DOM.quizFeedback.className = 'cq-feedback-box correct';
        DOM.quizFeedback.innerHTML = `
          <strong>🎉 Tahniah! Jawapan anda betul.</strong>
          <p style="margin-top: 6px;">${stn.explanation}</p>
          <div class="cq-feedback-badge-reward">
            <span style="font-size: 24px;">🎖️</span>
            <span>${awardedNow ? ('+' + points + ' Mata Diperoleh! Lencana Stesen ' + stn.number + ' Diterima!') : ('Stesen ' + stn.number + ' telah diselesaikan.')}</span>
          </div>
          <div class="cq-feedback-next-wrap">
            <button type="button" class="cq-btn-primary" id="quiz-continue-btn" style="padding: 9px 16px; font-size: 13.5px; min-height: 44px;">
              <span>${nextBtnLabel}</span>
              <span class="material-symbols-outlined" style="font-size:18px">arrow_forward</span>
            </button>
          </div>
        `;
        DOM.quizFeedback.style.display = 'block';

        const continueBtn = document.getElementById('quiz-continue-btn');
        if (continueBtn) {
          continueBtn.onclick = (e) => {
            e.stopPropagation();
            closeStationModal();
          };
        }

        if (State.completedStations.size === 8) {
          unlockExitDoor();
        }
      } else {
        if (optBtn) optBtn.classList.add('incorrect');
        SoundFX.incorrect();

        if (allBtns[stn.correct]) {
          allBtns[stn.correct].classList.add('correct');
        }

        State.answerRecords[stn.id] = {
          stationId: stn.id,
          stationNumber: stn.number,
          selectedIdx,
          isCorrect: false,
          points: 0,
          attempts: attemptNum,
          submittedAt: new Date().toISOString()
        };

        renderIncorrectFeedback(stn);
      }

      updateHUD();
      saveAdventureProgress(isCorrect ? 'station_completed' : 'answer_submitted', { quiet: false });
    } finally {
      State.isSubmittingQuiz = false;
    }
  }

  // Backward-compatible alias for any external callers
  function handleQuizAnswer(stn, selectedIdx) {
    selectQuizOption(stn, selectedIdx);
    submitQuizAnswer(stn);
  }

  // Station completed visual feedback in 3D world, AR mini lab & HUD
  function markStationCompleted(stationNumber, opts = {}) {
    State.completedStations.add(stationNumber);
    State.lastCompletedStationNumber = stationNumber;
    State.starsCollected = State.completedStations.size + (State.treasureHuntCompletedCount || 0);
    if (!opts.silentSave) {
      saveAdventureProgress('mark_station_completed', { quiet: true });
    }
    const stnMesh = stationMeshes.find(s => s.data.number === stationNumber);
    if (stnMesh) {
      stnMesh.halo.material.color.setHex(0x10b981);
      stnMesh.beacon.children[0].material.color.setHex(0x10b981);
      stnMesh.beacon.children[0].material.emissive.setHex(0x064e3b);
    }

    const miniBadge = document.getElementById(`mini-badge-${stationNumber}`);
    if (miniBadge) {
      miniBadge.classList.add('completed');
      miniBadge.textContent = '✓';
    }

    // Also update mini lab AR beacon if present
    if (arMiniLabHolder && arMiniLabHolder.children[0]?.userData?.stationMeshesMini) {
      const miniStn = arMiniLabHolder.children[0].userData.stationMeshesMini.find(m => m.stationNumber === stationNumber);
      if (miniStn && miniStn.beacon) {
        miniStn.beacon.children[0]?.material?.color?.setHex?.(0x10b981);
        miniStn.beacon.children[0]?.material?.emissive?.setHex?.(0x064e3b);
      }
    }

    // Update 8 World-Locked AR Stations & Marker Anchors
    arWorldState.stationGroups.forEach(group => {
      if (group.userData && group.userData.stationConfig && group.userData.stationConfig.stationNumber === stationNumber) {
        const cfg = group.userData.stationConfig;
        if (group.userData.beacon && group.userData.beacon.children && group.userData.beacon.children[0]?.material) {
          group.userData.beacon.children[0].material.color.setHex(0x10b981);
        }
        const oldLabel = group.userData.labelGroup;
        if (oldLabel && cfg) {
          const elevStr = cfg.elevationDeg > 0 ? `+${cfg.elevationDeg}°` : `${cfg.elevationDeg}°`;
          const labelTitle = `Stesen ${cfg.stationNumber}: ${cfg.label}`;
          const labelSub = `Arah ${cfg.directionName} (${cfg.azimuthDeg}°, Elevasi ${elevStr}) • Selesai ✓`;
          const newLabel = buildStationLabel(labelTitle, labelSub, cfg.icon, cfg.color, cfg.stationNumber);
          newLabel.position.copy(oldLabel.position);
          group.remove(oldLabel);
          group.add(newLabel);
          group.userData.labelGroup = newLabel;
        }
      }
    });

    arMarkerState.anchors.forEach(anchor => {
      if (anchor.userData && anchor.userData.stationConfig && anchor.userData.stationConfig.stationNumber === stationNumber) {
        const cfg = anchor.userData.stationConfig;
        const oldLabel = anchor.userData.labelGroup;
        if (oldLabel && cfg) {
          const labelTitle = `Kad #${cfg.markerId}: ${cfg.label}`;
          const labelSub = `Stesen ${cfg.stationNumber} • Selesai ✓`;
          const newLabel = buildStationLabel(labelTitle, labelSub, cfg.icon, cfg.color, cfg.stationNumber);
          newLabel.position.copy(oldLabel.position);
          newLabel.scale.copy(oldLabel.scale);
          anchor.remove(oldLabel);
          anchor.add(newLabel);
          anchor.userData.labelGroup = newLabel;
        }
      }
    });

    if (arWorldState.active) {
      updateARWorldCompass();
    }

    if (DOM.arStationsDrawer && DOM.arStationsDrawer.classList.contains('open')) {
      renderARStationsDrawer();
    }

    // Update active AR card badge if open
    if (DOM.arCardBadge && State.completedStations.has(stationNumber)) {
      DOM.arCardBadge.textContent = `Lencana Stesen ${stationNumber} Selesai ✓`;
      DOM.arCardBadge.classList.add('completed');
    }

    if (DOM.arMissionStatusText) {
      DOM.arMissionStatusText.textContent = `Stesen Dipulihkan: ${State.completedStations.size}/8`;
    }
    updateSecretDoorSign(`PINTU TERAS SEL • TERKUNCI (${State.completedStations.size}/8 DIPULIHKAN)`, 0xf59e0b);
    alertToast('TAHNIAH! Tenaga organel berjaya dipulihkan!');

    // Semak sama ada semua 8 stesen telah selesai
    if (State.completedStations.size >= 8) {
      unlockExitDoor();
      // MOD A: Terus buka Pintu Teras Sel ke Bilik Teras Sel (TIADA PETI HARTA KARUN DALAM MOD A)
      if (State.mode !== '3d') {
        State.treasureHuntUnlocked = true;
        // Paparan modal Treasure Hunt akan dipicu secara selamat di closeStationModal()
        // sebaik sahaja murid selesai membaca maklum balas dan menutup modal stesen 8.
      }
    } else if (arWorldState.active) {
      // Auto-Next Station: Tukar sasaran Smart Radar kepada stesen seterusnya yang belum selesai
      const nextIdx = findNextUncompletedStation(arWorldState.targetStationIdx);
      if (nextIdx >= 0) {
        selectRadarTargetStation(nextIdx, false);
        const nextCfg = AR_WORLD_STATIONS[nextIdx];
        if (nextCfg) {
          alertToast(`🎯 Sasaran Seterusnya: Stesen ${nextCfg.stationNumber} (${nextCfg.label})`);
        }
      }
    }
  }

  // Cari stesen seterusnya yang belum selesai mengikut urutan bulatan 1..8 (Auto-Next Station)
  function findNextUncompletedStation(fromIdx = 0) {
    if (typeof fromIdx !== 'number' || fromIdx < 0) fromIdx = 0;
    for (let offset = 1; offset <= 8; offset++) {
      const idx = (fromIdx + offset) % 8;
      const stnNum = AR_WORLD_STATIONS[idx]?.stationNumber;
      if (stnNum && !State.completedStations.has(stnNum)) {
        return idx;
      }
    }
    return -1; // Semua 8 stesen telah selesai
  }

  function showTreasureHuntIntroModal() {
    if (DOM.treasureHuntIntroModal) {
      DOM.treasureHuntIntroModal.classList.add('open');
      SoundFX.fanfare();
    }
  }

  function hideTreasureHuntIntroModal() {
    if (DOM.treasureHuntIntroModal) {
      DOM.treasureHuntIntroModal.classList.remove('open');
    }
    if ((State.mode === 'camera-ar' || State.mode === 'marker-ar') && DOM.cameraFeed && cameraStream) {
      if (DOM.cameraFeed.paused) {
        DOM.cameraFeed.play().catch(() => {});
      }
    }
  }

  // Unlock Exit Door when all 8 stations are cleared
  function unlockExitDoor() {
    if (!exitDoorMeshes || exitDoorMeshes.unlocked) return;
    exitDoorMeshes.unlocked = true;
    exitDoorMeshes.state = 'OPENING';
    State.cellCoreChamberUnlocked = true;

    // Tukar lampu pengimbas dan rasuk pintu ke hijau zamrud
    if (exitDoorMeshes.scannerLed) exitDoorMeshes.scannerLed.material.color.setHex(0x10b981);
    if (exitDoorMeshes.doorLight) exitDoorMeshes.doorLight.color.setHex(0x10b981);
    if (exitDoorMeshes.pillarLightL) exitDoorMeshes.pillarLightL.material.color.setHex(0x10b981);
    if (exitDoorMeshes.pillarLightR) exitDoorMeshes.pillarLightR.material.color.setHex(0x10b981);

    // Semua 8 LED indikator stesen menyala hijau zamrud
    if (exitDoorMeshes.statusLeds) {
      exitDoorMeshes.statusLeds.forEach(led => led.material.color.setHex(0x10b981));
    }

    // Kemas kini papan tanda status dengan fasa pembukaan
    updateSecretDoorSign('⚡ MEMBUKA PINTU... AKSES DIBENARKAN (8/8)', 0x22d3ee);

    // Aktifkan laluan berlampu lantai menuju ke bilik teras
    if (floorGuideTrailGroup) {
      floorGuideTrailGroup.visible = true;
      if (floorGuideTrailGroup.userData) floorGuideTrailGroup.userData.active = true;
    }

    // Bunyi futuristik & Notifikasi Pencapaian
    SoundFX.victory();
    alertToast('🌟 SEMUA STESEN BERJAYA DIPULIHKAN! Syabas, Saintis Muda! Pintu Teras Sel kini dibuka. Pergi ke bilik rahsia untuk menyelesaikan misi terakhir!');

    // Animasi kedua-dua panel pintu menggelongsor ke tepi (Left door -> -3.15, Right door -> +3.15)
    // Berjalan lancar selama ~1.8 saat dengan kelonggaran quadratic ease-out
    animatedObjects.push({
      animProgress: 0,
      duration: 1.8,
      update(elapsed, delta) {
        if (!exitDoorMeshes || exitDoorMeshes.state === 'OPEN') return;
        const dt = delta || 0.016;
        this.animProgress = Math.min(1.0, this.animProgress + dt / this.duration);
        const ease = 1.0 - Math.pow(1.0 - this.animProgress, 2);

        // Panel Kiri menggelongsor ke dalam dinding kiri: dari -1.025 ke -3.15 (anjakan 2.125m)
        if (exitDoorMeshes.leftDoor) {
          exitDoorMeshes.leftDoor.position.x = -1.025 - (2.125 * ease);
        }
        // Panel Kanan menggelongsor ke dalam dinding kanan: dari +1.025 ke +3.15 (anjakan 2.125m)
        if (exitDoorMeshes.rightDoor) {
          exitDoorMeshes.rightDoor.position.x = 1.025 + (2.125 * ease);
        }

        // Penghadang tenaga memudar dan hilang sepenuhnya
        if (exitDoorMeshes.shield) {
          exitDoorMeshes.shield.material.opacity = Math.max(0, 0.35 * (1.0 - ease));
          if (this.animProgress >= 0.7) {
            exitDoorMeshes.shield.visible = false;
          }
        }

        exitDoorMeshes.openProgress = this.animProgress;

        // Setelah selesai sepenuhnya, tukar state ke OPEN & kemas kini papan tanda
        if (this.animProgress >= 1.0) {
          exitDoorMeshes.state = 'OPEN';
          if (exitDoorMeshes.shield) exitDoorMeshes.shield.visible = false;
          updateSecretDoorSign('⚡ SILA MASUK — BILIK TERAS SEL', 0x10b981);
        }
      }
    });
  }

  function alertToast(msg) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed; top: 110px; left: 50%; transform: translateX(-50%);
      background: linear-gradient(135deg, #0d9488, #10b981); color: #fff;
      padding: 12px 22px; border-radius: 999px; font-weight: 800; font-size: 14px;
      z-index: 9999; box-shadow: 0 10px 30px rgba(0,0,0,0.5); pointer-events: none;
      animation: fadeIn 0.4s ease; text-align: center; max-width: 90vw;
    `;
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.5s';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 500);
    }, 4000);
  }

  // ==============================================================================
  // VICTORY CELEBRATION & DIGITAL CERTIFICATE
  // ==============================================================================

  async function completeMission() {
    if (State.isCompleted) return;
    State.isCompleted = true;
    clearInterval(State.timerInterval);

    SoundFX.victory();

    const studentName = (State.user && (State.user.name || State.user.nickname)) 
      ? (State.user.name || State.user.nickname) 
      : 'Saintis Muda';

    DOM.certStudentName.textContent = studentName;
    DOM.certScore.textContent = `${State.score} Mata`;
    DOM.certTime.textContent = formatTime(State.durationSeconds);
    DOM.certDate.textContent = new Date().toLocaleDateString('ms-MY', {
      day: 'numeric', month: 'long', year: 'numeric'
    });

    DOM.victoryModal.classList.add('open');
    await saveLearningRecord();
  }

  async function saveLearningRecord() {
    const totalQuestions = State.stations.length;
    const correctCount = State.completedStations.size;

    const recordData = {
      id: `cq_adv_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      quiz_id: 'cellquest-ar-adventure',
      quizId: 'cellquest-ar-adventure',
      game_id: 'cellquest-ar-adventure',
      score: State.score,
      correct: correctCount,
      correct_answers: correctCount,
      total: totalQuestions,
      total_questions: totalQuestions,
      duration_seconds: State.durationSeconds,
      durationSeconds: State.durationSeconds,
      completedAt: new Date().toISOString(),
      meta: {
        game_title: 'CellQuest AR Adventure — Misi Jelajah Dunia Sel',
        badges_collected: correctCount,
        attempts: State.attemptsCount,
        mode: State.mode
      }
    };

    try {
      if (window.ARSupabase && typeof window.ARSupabase.saveGameRecord === 'function') {
        const res = await window.ARSupabase.saveGameRecord(recordData);
        console.log('Record saved successfully:', res);
      } else {
        const list = JSON.parse(localStorage.getItem('cellquest_adventure_records') || '[]');
        list.push(recordData);
        localStorage.setItem('cellquest_adventure_records', JSON.stringify(list));
      }
    } catch (err) {
      console.warn('Failed to save record to Supabase, cached locally:', err);
    }
  }

  function printOrSaveCertificate() {
    window.print();
  }

  function closeVictoryModal() {
    DOM.victoryModal.classList.remove('open');
  }

  function restartGame(opts = {}) {
    if (!opts || opts.confirmed !== true) {
      // Voluntary restart from mid-adventure asks confirmation unless already confirmed or post-victory
      if (hasMeaningfulProgress(buildAdventureSaveSnapshot()) && !State.isCompleted) {
        openRestartConfirmDialog();
        return;
      }
    }
    State.sessionId = 'cqa_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    State.completedStations.clear();
    State.score = 0;
    State.starsCollected = 0;
    State.durationSeconds = 0;
    State.attemptsCount = {};
    State.exploredOrganelles = new Set();
    State.selectedAnswers = {};
    State.submittedAnswers = {};
    State.answerRecords = {};
    State.currentStationId = null;
    State.activeStationIndex = -1;
    State.isSubmittingQuiz = false;
    State.isCompleted = false;
    State.lastCompletedStationNumber = null;
    clearActiveAdventureSave();

    // Reset Misi Akhir: Treasure Hunt ARSELNel
    State.treasureHuntUnlocked = false;
    State.treasureHuntActive = false;
    State.treasureHuntCompleted = false;
    State.treasureHuntBonusClaimed = false;
    State.treasureHuntQuestions = [];
    State.treasureHuntCurrentQIndex = 0;
    State.treasureHuntCorrectCount = 0;
    arWorldState.isTreasureHuntActive = false;
    arWorldState.isChestLidOpen = false;
    if (arWorldState.treasureChestGroup) {
      arWorldState.treasureChestGroup.visible = false;
      if (arWorldState.chestLidPivot) arWorldState.chestLidPivot.rotation.x = 0;
      if (arWorldState.chestLight) arWorldState.chestLight.intensity = 0.6;
    }

    player.x = 0;
    player.z = 8.5;
    player.rotY = 0; // Look down -Z towards lab center

    buildMiniBadgeStrip();
    stationMeshes.forEach(stn => {
      stn.halo.material.color.setHex(stn.data.colorHex);
      stn.beacon.children[0].material.color.setHex(0xfacc15);
      stn.beacon.children[0].material.emissive.setHex(0x713f12);
    });

    if (exitDoorMeshes) {
      exitDoorMeshes.unlocked = false;
      exitDoorMeshes.shield.material.color.setHex(0xef4444);
      exitDoorMeshes.leftDoor.position.x = -1.05;
      exitDoorMeshes.rightDoor.position.x = 1.05;
    }

    startTimer();
    updateHUD();
    closeVictoryModal();
    hideTreasureRewardModal();
    hideTreasureHuntIntroModal();
    closeTreasureChestModal();
  }

  // ==============================================================================
  // MISI AKHIR: PETI HARTA KARUN ARSELNEL (SELEPAS 8/8 STESEN SELESAI)
  // 3 Soalan Bonus Biologi (Perbandingan Sel Haiwan & Sel Tumbuhan KSSM)
  // Ganjaran: +300 Mata Bonus Sekali Sahaja & Lencana Khas: Penjelajah Dunia Sel
  // ==============================================================================

  const BONUS_TREASURE_QUESTIONS = [
    {
      question: "Organel manakah yang hanya hadir dalam sel tumbuhan dan berfungsi menyerap tenaga cahaya untuk fotosintesis?",
      options: ["Mitokondrion", "Kloroplas", "Nukleus", "Vakuol"],
      correctIndex: 1,
      explanation: "Kloroplas mengandungi pigmen klorofil yang menyerap cahaya matahari untuk fotosintesis. Organel ini hanya wujud dalam sel tumbuhan."
    },
    {
      question: "Struktur manakah yang tegar, diperbuat daripada selulosa, dan memberikan sokongan mekanikal serta bentuk tetap kepada sel tumbuhan?",
      options: ["Membran Sel", "Dinding Sel", "Sitoplasma", "Jasad Golgi"],
      correctIndex: 1,
      explanation: "Dinding sel terbina daripada gentian selulosa tegar untuk mengekalkan bentuk sel tumbuhan. Sel haiwan tidak mempunyai dinding sel."
    },
    {
      question: "Apakah fungsi utama Mitokondrion yang terdapat dalam kedua-dua sel haiwan dan sel tumbuhan?",
      options: ["Menghasilkan tenaga (ATP) melalui respirasi sel", "Mengawal pembahagian nukleus", "Menyimpan air dan garam mineral", "Membina dinding sel"],
      correctIndex: 0,
      explanation: "Mitokondrion ialah 'penjana tenaga' (powerhouse) sel yang menjalankan respirasi sel untuk menjana tenaga bagi aktiviti biokimia sel."
    },
    {
      question: "Vakuol yang besar dan matang dalam sel tumbuhan diisi dengan sejenis cecair penting yang dikenali sebagai apa?",
      options: ["Air suling tulen", "Sap sel", "Sitoplasma pekat", "Nukleoplasma"],
      correctIndex: 1,
      explanation: "Vakuol sel tumbuhan mengandungi sap sel yang terdiri daripada air, gula, asid organik dan garam mineral untuk mengekalkan kesegahan sel."
    },
    {
      question: "Struktur sel yang mengandungi kromosom (DNA) dan bertindak sebagai pusat kawalan seluruh aktiviti sel ialah...",
      options: ["Nukleus", "Membran Plasma", "Ribosom", "Retikulum Endoplasma"],
      correctIndex: 0,
      explanation: "Nukleus mengandungi maklumat genetik (DNA) dan mengawal sintesis protein serta seluruh aktiviti metabolisme sel."
    },
    {
      question: "Mengapakah sel haiwan mempunyai bentuk yang fleksibel / tidak tetap berbanding sel tumbuhan?",
      options: ["Kerana sel haiwan tiada nukleus", "Kerana sel haiwan ketiadaan kloroplas", "Kerana sel haiwan tidak mempunyai dinding sel", "Kerana membran sel haiwan sangat keras"],
      correctIndex: 2,
      explanation: "Sel haiwan hanya diliputi membran plasma fleksibel tanpa dinding sel selulosa tegar, menyebabkan bentuknya fleksibel dan boleh berubah mengikut fungsi."
    }
  ];

  // Dapatkan nama arah kardinal daripada darjah azimut (0..360)

  // ==============================================================================
  // MOD A ONLY — LAUNCH & SAFE CLEANUP (Mod B/C AR Orientasi Dunia & Radar AR Permanently Excluded)
  // ==============================================================================
  let isLobbyActive = false;
  const cachedGltfScenes = {};
  function logARDiagnostic() {}
  function stopARWorldExploration() {}
  function stopMarkerAR() {}
  function stopInteractiveCamera() {}
  function teardownDeviceOrientation() {}
  function showTreasureHuntIntroModal() {}
  function hideTreasureHuntIntroModal() {}
  function openModeDialog() {}
  function closeModeDialog() {}

  async function selectMode(mode) {
    // Only Mod A ('3d' — Makmal Eksplorasi 3D Maya) is active
    closeScienceLabLobby();
    if (!State.timerInterval) startTimer();
    State.mode = '3d';
    document.body.classList.remove('cq-ar-mode');

    scene.background = new THREE.Color(0x0a161e);
    scene.fog = new THREE.FogExp2(0x0a161e, 0.025);
    renderer.setClearColor(0x0a161e, 1);
    if (renderer.xr) renderer.xr.enabled = false;

    if (labEnvironmentGroup) labEnvironmentGroup.visible = true;
    if (walkthroughStationsGroup) walkthroughStationsGroup.visible = true;
    State.treasureHuntActive = false;

    if (DOM.walkthroughHud) DOM.walkthroughHud.style.display = 'flex';
    if (DOM.badgeStrip) DOM.badgeStrip.style.display = 'flex';
    if (DOM.crosshair) DOM.crosshair.style.display = 'flex';
    if (DOM.touchZone) DOM.touchZone.style.display = 'block';
    if (DOM.virtualJoystick) DOM.virtualJoystick.style.display = 'block';
    if (DOM.hudModeIcon) DOM.hudModeIcon.textContent = '🖥️';
    if (DOM.hudModeText) DOM.hudModeText.textContent = 'Makmal Eksplorasi 3D';
    if (DOM.gyroResetBtn) DOM.gyroResetBtn.style.display = 'inline-flex';

    initializeOrientation();
    resetModAGyroCalibrationState(true);
    startRenderLoop();

    camera.position.set(player.x, player.y, player.z);
    camera.rotation.set(0, player.rotY, 0, 'YXZ');

    const needsIOSPermission = isIOSGesturePermissionRequired();
    if (!needsIOSPermission) {
      if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window && !modAGyro.touchOnlyChosen) {
        modAGyro.permissionState = 'not-required';
        modAGyro.enabled = true;
        modAGyro.active = true;
        bindModADeviceOrientationListenerOnce();
      }
    } else {
      if (modAGyro.permissionState === 'granted' && !modAGyro.touchOnlyChosen) {
        modAGyro.enabled = true;
        modAGyro.active = true;
        bindModADeviceOrientationListenerOnce();
      } else if (!modAGyro.touchOnlyChosen && (!DOM.lab3dCalibrationModal || !DOM.lab3dCalibrationModal.classList.contains('open'))) {
        openLab3DCalibrationModal();
      }
    }
    updateSensorDiagnosticsUI();
    alertToast('🖥️ Makmal Eksplorasi 3D Maya Aktif: Terokai 8 stesen organel menggunakan kayu ria, kekunci atau pandangan 360°.');
  }

  function getScreenOrientationAngle() {
    if (typeof window.arSimulatedScreenOrientation === 'number') {
      return window.arSimulatedScreenOrientation;
    }
    let angle = null;
    if (typeof window.orientation !== 'undefined' && Number.isFinite(window.orientation)) {
      angle = window.orientation;
    }
    if (angle === null && window.screen && window.screen.orientation && Number.isFinite(window.screen.orientation.angle)) {
      angle = window.screen.orientation.angle;
    }
    if (angle === -90) angle = 270;
    const isLandscape = (typeof window !== 'undefined' && window.innerWidth > window.innerHeight);
    if (isLandscape && (angle === 0 || angle === 180 || angle === null)) {
      angle = 90;
    } else if (!isLandscape && (angle === 90 || angle === 270)) {
      angle = 0;
    }
    return angle || 0;
  }

  const _EARTH_TO_THREE_MOD = new THREE.Matrix4().set(
    1,  0,  0,  0,
    0,  0,  1,  0,
    0, -1,  0,  0,
    0,  0,  0,  1
  );

  // Kira kuaternion orientasi 3D kamera dunia daripada matriks putaran W3C DeviceOrientation
  // bagi menghapuskan gimbal lock Euler pada iPad Safari (Portrait 0°, Landscape 90°/270°/-90°)
  function computeDeviceWorldQuaternion(alphaDeg, betaDeg, gammaDeg, screenAngleDeg) {
    const degToRad = THREE.MathUtils.degToRad;
    const a = degToRad(typeof alphaDeg === 'number' && Number.isFinite(alphaDeg) ? alphaDeg : 0);
    const b = degToRad(typeof betaDeg === 'number' && Number.isFinite(betaDeg) ? betaDeg : 90);
    const g = degToRad(typeof gammaDeg === 'number' && Number.isFinite(gammaDeg) ? gammaDeg : 0);
    const orient = degToRad(typeof screenAngleDeg === 'number' && Number.isFinite(screenAngleDeg) ? screenAngleDeg : 0);

    const cX = Math.cos(b);
    const cY = Math.cos(g);
    const cZ = Math.cos(a);
    const sX = Math.sin(b);
    const sY = Math.sin(g);
    const sZ = Math.sin(a);

    // Matriks W3C Device-to-Earth (R = Rz * Rx * Ry)
    const m = new THREE.Matrix4().set(
      cZ * cY - sZ * sX * sY,   -cX * sZ,   cY * sZ * sX + cZ * sY,  0,
      cY * sZ + cZ * sX * sY,    cX * cZ,   sZ * sY - cZ * cY * sX,  0,
      -cX * sY,                  sX,        cX * cY,                 0,
      0,                         0,         0,                       1
    );

    // Pampasan putaran skrin iPad/telefon
    const mCamToDevice = new THREE.Matrix4().set(
       Math.cos(orient),  Math.sin(orient), 0, 0,
      -Math.sin(orient),  Math.cos(orient), 0, 0,
       0,                 0,                1, 0,
       0,                 0,                0, 1
    );

    const mCamToEarth = new THREE.Matrix4().multiplyMatrices(m, mCamToDevice);
    const mCamToThree = new THREE.Matrix4().multiplyMatrices(_EARTH_TO_THREE_MOD, mCamToEarth);
    return new THREE.Quaternion().setFromRotationMatrix(mCamToThree);
  }

  // Ekstrak azimut ikut jam (0°..360°) dan elevasi dongak/tunduk (-60°..+60°) daripada kuaternion kamera
  function extractCameraAzimuthAndElevation( alphaDeg, betaDeg, gammaDeg ) {
    const screenAngle = getScreenOrientationAngle();
    arWorldState.screenOrientationAngle = screenAngle;
    const q = computeDeviceWorldQuaternion(alphaDeg, betaDeg, gammaDeg, screenAngle);
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(q).normalize();

    const rawAzimuthDeg = ((THREE.MathUtils.radToDeg(Math.atan2(forward.x, -forward.z)) % 360) + 360) % 360;
    const rawElevationDeg = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, forward.y))));
    return {
      rawAzimuthDeg,
      rawElevationDeg: Math.max(-60, Math.min(60, rawElevationDeg)),
      quaternion: q
    };
  }

  // Kira perbezaan sudut terpendek dalam julat [-180°, +180°]
  function shortestAngleDeltaDeg(targetAngleDeg, currentAngleDeg) {
    return ((targetAngleDeg - currentAngleDeg + 540) % 360) - 180;
  }

  function openExitConfirmDialog(e) {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    SoundFX.interact();
    if (DOM.exitConfirmModal) {
      DOM.exitConfirmModal.classList.add('open');
    }
  }

  function closeExitConfirmDialog(e) {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    SoundFX.interact();
    if (DOM.exitConfirmModal) {
      DOM.exitConfirmModal.classList.remove('open');
    }
  }

  function startRenderLoop() {
    if (!renderer || typeof renderer.setAnimationLoop !== 'function') return false;
    if (!isRenderLoopActive) {
      renderer.setAnimationLoop(renderLoop);
      isRenderLoopActive = true;
      updateSensorDiagnosticsUI();
    }
    return true;
  }

  function stopRenderLoop() {
    if (renderer && typeof renderer.setAnimationLoop === 'function') {
      try {
        renderer.setAnimationLoop(null);
      } catch (_) {}
    }
    isRenderLoopActive = false;
    updateSensorDiagnosticsUI();
  }

  function disposeLabGPUResources() {
    stopRenderLoop();
    teardownModAOrientation();
    teardownDeviceOrientation();
    if (State.timerInterval) {
      clearInterval(State.timerInterval);
      State.timerInterval = null;
    }
    try {
      if (scene && typeof scene.traverse === 'function') {
        scene.traverse((obj) => {
          if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (!m) return;
              for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) {
                if (m[k] && typeof m[k].dispose === 'function') m[k].dispose();
              }
              if (typeof m.dispose === 'function') m.dispose();
            });
          }
        });
      }
      if (typeof cachedOrganelleGLBs === 'object' && cachedOrganelleGLBs) {
        Object.keys(cachedOrganelleGLBs).forEach((k) => {
          const obj = cachedOrganelleGLBs[k];
          if (obj && typeof obj.traverse === 'function') {
            obj.traverse((n) => {
              if (n.geometry && typeof n.geometry.dispose === 'function') n.geometry.dispose();
              if (n.material) {
                (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => m && m.dispose && m.dispose());
              }
            });
          }
          delete cachedOrganelleGLBs[k];
        });
      }
      if (typeof cachedGltfScenes === 'object' && cachedGltfScenes) {
        Object.keys(cachedGltfScenes).forEach((k) => { delete cachedGltfScenes[k]; });
      }
      if (typeof previewRenderer !== 'undefined' && previewRenderer) {
        if (typeof previewRenderer.setAnimationLoop === 'function') previewRenderer.setAnimationLoop(null);
        if (typeof previewRenderer.dispose === 'function') previewRenderer.dispose();
        if (typeof previewRenderer.forceContextLoss === 'function') previewRenderer.forceContextLoss();
      }
      if (renderer && typeof renderer.dispose === 'function') {
        renderer.dispose();
        if (typeof renderer.forceContextLoss === 'function') renderer.forceContextLoss();
      }
      if (window.__arselnelSharedDracoLoader && typeof window.__arselnelSharedDracoLoader.dispose === 'function') {
        window.__arselnelSharedDracoLoader.dispose();
        window.__arselnelSharedDracoLoader = null;
      }
    } catch (_) {}
  }

  function handleModAPageHide(e) {
    stopRenderLoop();
    teardownModAOrientation();
    teardownDeviceOrientation();
    stopInteractiveCamera();
    if (!e || !e.persisted) {
      disposeLabGPUResources();
    }
  }

  function handleModAPageShow(e) {
    const restoredFromBFCache = !!(e && e.persisted);
    if (State.mode !== '3d' || isLobbyActive) {
      if ((State.mode === 'camera-ar' || State.mode === 'marker-ar') && !isLobbyActive) {
        if (restoredFromBFCache || !isRenderLoopActive) {
          startRenderLoop();
          setupDeviceOrientation();
        }
        if (DOM.cameraFeed && cameraStream && DOM.cameraFeed.paused) {
          DOM.cameraFeed.play().catch(() => {});
        }
      }
      return;
    }

    if (restoredFromBFCache || !isRenderLoopActive || !modAGyro.listenerBound) {
      initializeOrientation();
      resetModAGyroCalibrationState(true);
      startRenderLoop();
      const needsIOSPerm = isIOSGesturePermissionRequired();
      if (!needsIOSPerm && !modAGyro.touchOnlyChosen && typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
        modAGyro.permissionState = 'not-required';
        modAGyro.enabled = true;
        modAGyro.active = true;
        bindModADeviceOrientationListenerOnce();
      } else if (needsIOSPerm && modAGyro.permissionState === 'granted' && !modAGyro.touchOnlyChosen) {
        modAGyro.enabled = true;
        modAGyro.active = true;
        bindModADeviceOrientationListenerOnce();
      } else if (needsIOSPerm && !modAGyro.touchOnlyChosen) {
        openLab3DCalibrationModal();
      }
      updateSensorDiagnosticsUI();
    }
  }

  function handleModAVisibilityChange() {
    if (State.mode !== '3d' || isLobbyActive) return;
    if (document.hidden) {
      stopRenderLoop();
      modAGyro.calibrated = false;
      updateSensorDiagnosticsUI();
    } else {
      startRenderLoop();
      if (modAGyro.active && !modAGyro.listenerBound) {
        bindModADeviceOrientationListenerOnce();
      }
      updateSensorDiagnosticsUI();
    }
  }

  function bindModALifecycleHandlers() {
    if (modALifecycleBound || typeof window === 'undefined') return;
    modALifecycleBound = true;
    window.addEventListener('pagehide', handleModAPageHide);
    window.addEventListener('pageshow', handleModAPageShow);
    document.addEventListener('visibilitychange', handleModAVisibilityChange);
  }

  async function confirmExitToCellQuest(e, forceRedirect = false) {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    if (hasMeaningfulProgress(buildAdventureSaveSnapshot())) {
      saveAdventureProgress('leave_adventure', { quiet: true });
    }
    if (DOM.exitConfirmModal) {
      DOM.exitConfirmModal.classList.remove('open');
    }

    // 1. Tutup sesi AR dengan kemas (WebXR, Mod B World AR, Mod C Marker AR)
    if (xrSession) {
      try { await xrSession.end(); } catch (_) {}
      xrSession = null;
    }
    stopARWorldExploration();
    stopMarkerAR();

    // 2. Hentikan semua camera stream tracks & sensor orientation listeners (termasuk Mod A)
    stopInteractiveCamera();
    teardownDeviceOrientation();
    teardownModAOrientation();
    if (State.timerInterval) {
      clearInterval(State.timerInterval);
      State.timerInterval = null;
    }

    // 3. Navigasi kembali ke Lobi Makmal Sains (atau redirect ke code.html jika diminta)
    if (forceRedirect) {
      stopRenderLoop();
      const targetUrl = 'code.html';
      arWorldState.lastExitTargetUrl = targetUrl;
      if (!window.CellQuestAR || !window.CellQuestAR.preventRedirectInTest) {
        window.location.href = targetUrl;
      }
      return targetUrl;
    }

    openScienceLabLobby();
    arWorldState.lastExitTargetUrl = 'lobby';
    return 'lobby';
  }

  // Fasa 4E-E.1: Navigasi Kembali ke Kotak ARSELNEL dengan Pembersihan Lifecycle Penuh
  const KOTAK_ARSELNEL_RETURN_URL = '/kotak_arselnel/code.html';

  async function returnToKotakARSELNEL(e) {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    if (hasMeaningfulProgress(buildAdventureSaveSnapshot())) {
      saveAdventureProgress('return_kotak', { quiet: true });
    }
    if (DOM.exitConfirmModal) {
      DOM.exitConfirmModal.classList.remove('open');
    }

    // 1. Tutup sebarang sesi WebXR atau AR aktif
    if (xrSession) {
      try { await xrSession.end(); } catch (_) {}
      xrSession = null;
    }
    stopARWorldExploration();
    stopMarkerAR();
    stopInteractiveCamera();

    // 2. Nyahaktifkan semua listener sensor orientasi & gyroscope Mod A
    teardownDeviceOrientation();
    teardownModAOrientation();

    // 3. Hentikan pemasa, gelung animasi dan bersihkan sumber GPU Three.js/Draco dengan selamat
    disposeLabGPUResources();

    // 4. Simpan penanda kepulangan dalam sessionStorage
    try {
      sessionStorage.setItem('arselnel_returned_from_jelajah3d', 'true');
      sessionStorage.removeItem('arselnel_return_to_kotak');
    } catch (_) {}

    // 5. Navigasi kembali ke halaman Kotak ARSELNEL
    arWorldState.lastExitTargetUrl = KOTAK_ARSELNEL_RETURN_URL;
    if (!window.CellQuestAR || !window.CellQuestAR.preventRedirectInTest) {
      window.location.href = KOTAK_ARSELNEL_RETURN_URL;
    }
    return KOTAK_ARSELNEL_RETURN_URL;
  }

  function requestiOSOrientationPermission() {
    if (typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function') {
      return DeviceOrientationEvent.requestPermission()
        .then(response => {
          if (response === 'granted') {
            if (!deviceOrientationBound) {
              window.addEventListener('deviceorientation', onDeviceOrientationEvent);
              deviceOrientationBound = true;
            }
            alertToast('📡 Sensor orientasi iPad/iOS diaktifkan!');
            return true;
          } else {
            arWorldState.isSimulationFallback = true;
            updateARTrackingStatusBanner('warning', '⚠️ Kebenaran sensor ditolak. Mod Simulasi Manual aktif (seret skrin untuk memusing pandangan).');
            return false;
          }
        })
        .catch(() => {
          arWorldState.isSimulationFallback = true;
          return false;
        });
    }
    setupDeviceOrientation();
    return Promise.resolve(true);
  }

  function resetGyroOrientation() {
    calibrateARWorldHeading();
  }

  // ------------------------------------------------------------------------------
  // 6.1 MOD A: SPATIAL AR (WEBXR IMMERSIVE-AR DENGAN HIT-TEST & ANCHOR DUNIA)
  // ------------------------------------------------------------------------------
  async function startWebXRAR() {
    if (!navigator.xr || typeof navigator.xr.isSessionSupported !== 'function') {
      showARUnsupportedNotice('Pelayar ini (cth. iPad Safari) tidak menyokong WebXR immersive-ar. Membuka Mod C (AR Orientasi Dunia) sebagai alternatif.');
      await selectMode('camera-ar');
      return;
    }

    let isSupported = false;
    try {
      isSupported = await navigator.xr.isSessionSupported('immersive-ar');
    } catch (_) {
      isSupported = false;
    }

    if (!isSupported) {
      showARUnsupportedNotice('Peranti ini tidak menyokong sesi WebXR immersive-ar. Beralih ke Mod C (AR Orientasi Dunia).');
      await selectMode('camera-ar');
      return;
    }

    try {
      const sessionInit = {
        requiredFeatures: ['local', 'hit-test'],
        optionalFeatures: ['anchors', 'dom-overlay']
      };
      if (DOM.arOverlay) {
        sessionInit.domOverlay = { root: DOM.arOverlay };
      }
      const session = await navigator.xr.requestSession('immersive-ar', sessionInit);

      xrSession = session;
      renderer.xr.enabled = true;
      await renderer.xr.setSession(session);

      xrRefSpace = await session.requestReferenceSpace('local');
      const viewerSpace = await session.requestReferenceSpace('viewer');
      xrHitTestSource = await session.requestHitTestSource({ space: viewerSpace });

      document.body.classList.add('cq-ar-mode');
      scene.background = null;
      scene.fog = null;
      renderer.setClearColor(0x000000, 0);

      // Hide 3D virtual room, walkthrough stations, and centered overlay
      if (labEnvironmentGroup) labEnvironmentGroup.visible = false;
      if (walkthroughStationsGroup) walkthroughStationsGroup.visible = false;
      if (arObjectGroup) arObjectGroup.visible = false;

      // Hide walkthrough HUD & controls
      if (DOM.walkthroughHud) DOM.walkthroughHud.style.display = 'none';
      if (DOM.badgeStrip) DOM.badgeStrip.style.display = 'none';
      if (DOM.crosshair) DOM.crosshair.style.display = 'none';
      if (DOM.touchZone) DOM.touchZone.style.display = 'none';
      if (DOM.virtualJoystick) DOM.virtualJoystick.style.display = 'none';

      // Show AR HUD overlay with spatial placement tools
      if (DOM.arOverlay) DOM.arOverlay.style.display = 'flex';
      if (DOM.arSpatialTools) DOM.arSpatialTools.style.display = 'flex';
      if (DOM.arPrintMarkersBtn) DOM.arPrintMarkersBtn.style.display = 'none';
      if (DOM.arStatusBadge) {
        if (DOM.arBadgeIcon) DOM.arBadgeIcon.textContent = '✨';
        if (DOM.arBadgeText) DOM.arBadgeText.textContent = 'Mod A: Spatial AR (WebXR)';
      }
      if (DOM.arHintBanner) {
        DOM.arHintBanner.innerHTML = '<span>✨ Halakan peranti ke lantai/meja dan tekan <strong>Letak 8 Stesen di Ruang Ini</strong> • Ketik organel untuk teroka</span>';
      }

      // Aktifkan 8 stesen world-locked untuk Mod A (Spatial AR)
      arWorldState.active = true;
      arWorldState.subMode = 'spatial';
      arState.isPlaced = false;
      buildARWorldStations();
      buildARWorldCompass();
      // Letakkan 8 stesen pada koordinat awal ruang XR (0, 0, -1.5) sehingga pengguna memilih titik permukaan hit-test
      positionARWorldStationsSpatial(new THREE.Vector3(0, -0.25, -1.4), 0);

      updateHUD();
      renderARStationsDrawer();
      setupARReticle();

      updateARTrackingStatusBanner('ok', '✨ Spatial AR (WebXR) Aktif: Gerakkan kamera perlahan untuk mengesan permukaan & letakkan 8 stesen.');

      session.addEventListener('end', () => {
        xrSession = null;
        xrHitTestSource = null;
        if (reticleMesh) reticleMesh.visible = false;
        selectMode('3d');
      });

      alertToast('✨ Mod A (Spatial AR WebXR) Aktif: 8 stesen ditempatkan di sekeliling ruang fizikal anda.');
    } catch (err) {
      console.warn('WebXR AR session request failed:', err);
      showARUnsupportedNotice('Sesi WebXR AR tidak dapat dimulakan. Beralih ke Mod C (AR Orientasi Dunia).');
      await selectMode('camera-ar');
    }
  }

  // Letakkan 8 stesen dalam koordinat dunia sebenar (Mod A Spatial WebXR)
  function openScienceLabLobby() {
    isLobbyActive = true;

    // 1. Matikan sebarang penstriman kamera dan pengesan orientasi dengan bersih (Zero Camera in Lobby)
    stopInteractiveCamera();
    teardownDeviceOrientation();
    stopARWorldExploration();
    stopMarkerAR();

    // 2. Sembunyikan semua HUD dalam permainan
    if (DOM.walkthroughHud) DOM.walkthroughHud.style.display = 'none';
    if (DOM.badgeStrip) DOM.badgeStrip.style.display = 'none';
    if (DOM.crosshair) DOM.crosshair.style.display = 'none';
    if (DOM.promptContainer) DOM.promptContainer.classList.remove('active');
    if (DOM.mobileControls) DOM.mobileControls.style.display = 'none';
    if (DOM.mobileInteractBtn) DOM.mobileInteractBtn.style.display = 'none';
    if (DOM.arOverlay) DOM.arOverlay.style.display = 'none';
    if (DOM.touchZone) DOM.touchZone.style.display = 'none';

    // 3. Jeda pemasa permainan semasa berada di lobi
    if (State.timerInterval) {
      clearInterval(State.timerInterval);
      State.timerInterval = null;
    }

    // 4. Paparkan Lobi Makmal Sains
    if (DOM.lobbyScreen) {
      DOM.lobbyScreen.classList.add('active');
      DOM.lobbyScreen.style.display = 'flex';
      DOM.lobbyScreen.scrollTop = 0;
    }

    // 5. Kemas kini status murid
    if (DOM.lobbyUserName && State.user && State.user.nama) {
      DOM.lobbyUserName.textContent = State.user.nama;
    }
    if (DOM.lobbyStatBadges) {
      DOM.lobbyStatBadges.textContent = `${State.completedStations ? State.completedStations.size : 0}/8`;
    }

    // 6. Pastikan persekitaran makmal 3D kekal aktif sebagai latar belakang estetik
    if (labEnvironmentGroup) labEnvironmentGroup.visible = true;
    if (walkthroughStationsGroup) walkthroughStationsGroup.visible = true;
    if (arObjectGroup) arObjectGroup.visible = false;
    if (scene) {
      scene.background = new THREE.Color(0x0a161e);
      scene.fog = new THREE.FogExp2(0x0a161e, 0.025);
    }
  }

  function closeScienceLabLobby() {
    isLobbyActive = false;
    if (DOM.lobbyScreen) {
      DOM.lobbyScreen.classList.remove('active');
      DOM.lobbyScreen.style.display = 'none';
    }
  }

  // ==============================================================================
  // PHASE 4.3.6 — DIRECT MARKERLESS 3DoF LAB PERMISSION GATE & DIAGNOSTIC API
  // ==============================================================================
  function _getDirectLabCopy() {
    const isEn = Boolean(window.ArselnelI18n && typeof window.ArselnelI18n.getLang === 'function' && window.ArselnelI18n.getLang() === 'en');
    return isEn ? {
      badge: 'Markerless • 3DoF',
      title: '3D Exploration Lab',
      desc: 'Move your device naturally to look around the 3D laboratory using motion orientation sensors (3DoF). No QR code or printed marker is required.',
      startBtn: 'Start 3D Lab',
      sensorBtn: 'Allow Motion Sensor Access',
      cameraBtn: 'Allow Camera Access',
      touchBtn: 'Continue with Touch Controls',
      backBtn: 'Back to CellQuest',
      deniedNotice: 'Motion sensor permission was declined. Manual touch controls are active (not sensor-based 3DoF).',
      cameraDeniedNotice: 'Camera access was declined. Continuing in 3D laboratory mode without camera feed.'
    } : {
      badge: 'Tanpa Marker • 3DoF',
      title: 'Makmal Eksplorasi 3D',
      desc: 'Gerakkan peranti anda secara semula jadi untuk melihat sekeliling makmal 3D menggunakan sensor orientasi (3DoF). Tiada kod QR atau kad marker diperlukan.',
      startBtn: 'Mulakan Makmal 3D',
      sensorBtn: 'Benarkan Akses Sensor',
      cameraBtn: 'Benarkan Akses Kamera',
      touchBtn: 'Teruskan dengan Kawalan Sentuhan',
      backBtn: 'Kembali ke CellQuest',
      deniedNotice: 'Akses sensor orientasi ditolak. Mod kawalan sentuhan manual aktif (bukan 3DoF berasaskan sensor).',
      cameraDeniedNotice: 'Akses kamera ditolak. Meneruskan dalam mod makmal 3D tanpa paparan kamera.'
    };
  }

  function showDirectLab3DoFPermissionGate() {
    const existing = document.getElementById('ars-direct-lab3d-gate');
    if (existing) existing.remove();
    const copy = _getDirectLabCopy();
    const gate = document.createElement('div');
    gate.id = 'ars-direct-lab3d-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'ars-lab3d-gate-title');
    gate.style.cssText = 'position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(2,6,23,0.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);';
    gate.innerHTML = `
      <div style="width:min(92vw,420px);background:rgba(15,23,42,0.96);border:1px solid rgba(45,212,191,0.45);border-radius:22px;padding:24px;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,0.6);text-align:center;">
        <div style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;background:rgba(13,148,136,0.22);border:1px solid rgba(94,234,212,0.4);color:#5eead4;font-size:12px;font-weight:800;margin-bottom:12px;">
          <span class="material-symbols-outlined" style="font-size:16px;" aria-hidden="true">deployed_code</span>
          <span id="ars-lab3d-gate-badge">${copy.badge}</span>
        </div>
        <h2 id="ars-lab3d-gate-title" style="margin:0 0 10px;font-size:21px;font-weight:900;color:#ffffff;">${copy.title}</h2>
        <p id="ars-lab3d-gate-desc" style="margin:0 0 18px;font-size:14px;line-height:1.55;color:#cbd5e1;">${copy.desc}</p>
        <div id="ars-lab3d-gate-status" role="status" aria-live="polite" style="display:none;margin:0 0 14px;padding:10px 12px;border-radius:12px;background:rgba(245,158,11,0.16);border:1px solid rgba(251,191,36,0.45);color:#fde68a;font-size:12.5px;font-weight:700;"></div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button type="button" id="ars-lab3d-start-btn" style="min-height:48px;border:none;border-radius:14px;background:linear-gradient(135deg,#0d9488,#0f766e);color:#fff;font-size:15px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;padding:12px 18px;">
            <span class="material-symbols-outlined" style="font-size:20px;" aria-hidden="true">screen_rotation</span>
            <span>${copy.startBtn}</span>
          </button>
          <button type="button" id="ars-lab3d-touch-btn" style="min-height:42px;border:1px solid rgba(148,163,184,0.35);border-radius:12px;background:rgba(30,41,59,0.75);color:#e2e8f0;font-size:13px;font-weight:700;cursor:pointer;padding:10px 14px;">${copy.touchBtn}</button>
          <a href="code.html" id="ars-lab3d-back-btn" style="display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;color:#94a3b8;font-size:13px;font-weight:700;text-decoration:none;">
            <span class="material-symbols-outlined" style="font-size:17px;" aria-hidden="true">arrow_back</span>
            <span>${copy.backBtn}</span>
          </a>
        </div>
      </div>
    `;
    document.body.appendChild(gate);

    const startBtn = document.getElementById('ars-lab3d-start-btn');
    const touchBtn = document.getElementById('ars-lab3d-touch-btn');
    const statusEl = document.getElementById('ars-lab3d-gate-status');

    if (startBtn) {
      startBtn.addEventListener('click', async () => {
        try {
          if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
            const resp = await DeviceOrientationEvent.requestPermission();
            if (resp === 'granted') {
              modAGyro.permissionState = 'granted';
              modAGyro.enabled = true;
              modAGyro.active = true;
              modAGyro.touchOnlyChosen = false;
              initializeOrientation();
              bindModADeviceOrientationListenerOnce();
              gate.remove();
              return;
            }
            modAGyro.permissionState = 'denied';
            modAGyro.enabled = false;
            modAGyro.active = false;
            modAGyro.touchOnlyChosen = true;
            if (statusEl) {
              statusEl.textContent = _getDirectLabCopy().deniedNotice;
              statusEl.style.display = 'block';
            }
            updateSensorDiagnosticsUI();
            return;
          }
          // Non-iOS path
          initializeOrientation();
          modAGyro.enabled = true;
          modAGyro.active = true;
          bindModADeviceOrientationListenerOnce();
          gate.remove();
        } catch (_) {
          modAGyro.permissionState = 'denied';
          modAGyro.enabled = false;
          modAGyro.active = false;
          modAGyro.touchOnlyChosen = true;
          if (statusEl) {
            statusEl.textContent = _getDirectLabCopy().deniedNotice;
            statusEl.style.display = 'block';
          }
          updateSensorDiagnosticsUI();
        }
      });
    }

    if (touchBtn) {
      touchBtn.addEventListener('click', () => {
        modAGyro.touchOnlyChosen = true;
        modAGyro.active = false;
        gate.remove();
        updateSensorDiagnosticsUI();
      });
    }
    return gate;
  }

  window.__ARSELNEL_LAB3D = {
    getState() {
      const p = new URLSearchParams(window.location.search || '');
      return {
        modeParam: p.get('mode'),
        activeMode: State.mode,
        lobbyActive: isLobbyActive,
        gyroSupported: modAGyro.supported,
        gyroPermission: modAGyro.permissionState,
        gyroActive: modAGyro.active,
        gyroListenerCount: modAGyro.listenerCount,
        touchOnlyChosen: modAGyro.touchOnlyChosen,
        hasRenderer: Boolean(renderer),
        hasScene: Boolean(scene),
        stationCount: Array.isArray(stationMeshes) ? stationMeshes.length : 0,
        mindarLoaded: Boolean(window.MINDAR)
      };
    },
    showDirectGate: showDirectLab3DoFPermissionGate,
    handleCameraDenial() {
      const copy = _getDirectLabCopy();
      if (typeof showToast === 'function') showToast(copy.cameraDeniedNotice);
      return { handled: true, notice: copy.cameraDeniedNotice, fallbackMode: State.mode };
    },
    cleanup() {
      handleModAPageHide({ persisted: false });
      return { listenerCount: modAGyro.listenerCount, gyroActive: modAGyro.active, renderLoopActive: isRenderLoopActive };
    }
  };

  async function launchMode(mode) {
    if (mode === 'lobby') {
      SoundFX.interact();
      openScienceLabLobby();
      return;
    }
    SoundFX.interact();
    closeScienceLabLobby();
    await selectMode(mode);
    if (!State.timerInterval) {
      startTimer();
    }
  }

  // Fungsi Buka & Tutup Modal Arahan Misi Pra-Permainan AR Orientasi (Mod B)
  

  

  function openCellGalleryModal(type) {
    SoundFX.interact();
  }

  function closeCellGalleryModal() {
    SoundFX.interact();
  }

  // ==============================================================================
  // HOW TO PLAY DIALOG (CARA BERMAIN)
  // ==============================================================================

  function openHowToPlayDialog() {
    DOM.howToModal.classList.add('open');
  }

  function closeHowToPlayDialog() {
    DOM.howToModal.classList.remove('open');
  }

  // ==============================================================================
  // HUD, TIMER & UTILITIES
  // ==============================================================================

  function updateHUD() {
    if (DOM.arMissionStatusText) {
      DOM.arMissionStatusText.textContent = `Stesen Dipulihkan: ${State.completedStations.size}/8`;
    }
    if (DOM.badgeCount) DOM.badgeCount.textContent = `${State.completedStations.size}/8`;
    if (DOM.score) DOM.score.textContent = String(State.score);
    if (DOM.arHudBadges) DOM.arHudBadges.textContent = `${State.completedStations.size}/8`;
    if (DOM.arHudScore) DOM.arHudScore.textContent = String(State.score);
    if (DOM.arStnDoneCount) DOM.arStnDoneCount.textContent = `${State.completedStations.size}/8`;

    // Fasa A.4: Kemas kini stat cip Peti Harta Karun (0/3, 1/3, 2/3, 3/3)
    if (DOM.arHudChests) {
      DOM.arHudChests.textContent = `${State.treasureHuntCompletedCount || 0}/3`;
    }
    if (DOM.arHudChestChip) {
      if (State.treasureHuntUnlocked || State.completedStations.size >= 8) {
        DOM.arHudChestChip.style.display = 'inline-flex';
      }
    }
  }

  function startTimer() {
    clearInterval(State.timerInterval);
    State.startTime = Date.now();
    State.timerInterval = setInterval(() => {
      if (!State.isPaused && !State.isCompleted) {
        State.durationSeconds++;
        const formatted = formatTime(State.durationSeconds);
        if (DOM.timer) DOM.timer.textContent = formatted;
        if (DOM.arHudTimer) DOM.arHudTimer.textContent = formatted;
      }
    }, 1000);
  }

  function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function toggleSound() {
    SoundFX.muted = !SoundFX.muted;
    if (DOM.soundIcon) {
      DOM.soundIcon.textContent = SoundFX.muted ? 'volume_off' : 'volume_up';
    }
    if (DOM.arSoundIcon) {
      DOM.arSoundIcon.textContent = SoundFX.muted ? 'volume_off' : 'volume_up';
    }
  }

  function togglePause() {
    State.isPaused = !State.isPaused;
    if (DOM.arPauseIcon) {
      DOM.arPauseIcon.textContent = State.isPaused ? 'play_arrow' : 'pause';
    }
    if (State.isPaused) {
      alertToast('⏸️ Permainan Dijeda');
    } else {
      alertToast('▶️ Permainan Disambung');
    }
  }

  // ==============================================================================
  // MAIN ANIMATION LOOP
  // ==============================================================================

  const clock = new THREE.Clock();

  function animate() {
    startRenderLoop();
  }

  function renderLoop(timestamp, frame) {
    // 0. Optimumkan Prestasi: Jeda rendering Three.js semasa Lobi Makmal aktif untuk elakkan beban GPU & lag
    if (isLobbyActive) {
      return;
    }

    const delta = clock.getDelta();
    const elapsedTime = clock.getElapsedTime();

    // 1. Update Mode Specific Logic
    if (State.mode === '3d') {
      updatePlayerMovement();
    }

    // 2. Update Animated 3D Objects
    animatedObjects.forEach(obj => {
      if (typeof obj.update === 'function') obj.update(elapsedTime, delta);
    });

    // 3. Render Three.js Scene
    renderer.render(scene, camera);
  }

  // ==============================================================================
  // PUBLIC DIAGNOSTIC & AUTOMATED VERIFICATION API (UJIAN 1 - UJIAN 12)
  // ==============================================================================
  window.CellQuestAR = {
    getState: () => State,
    // Mod A Enhanced Public API Helpers
    openLab3DStoryMissionModal,
    closeLab3DStoryMissionModal,
    openLab3DCalibrationModal,
    closeLab3DCalibrationModal,
    openLab3DCrystalVictoryModal,
    closeLab3DCrystalVictoryModal,
    activateCellCoreCrystal,
    enableModAGyroscope,
    calibrateModAGyroHeading,
    initializeOrientation,
    requestOrientationPermission,
    getScreenOrientationAngle,
    computeDeviceWorldQuaternion,
    updateDeviceOrientation,
    calibrateForwardDirection,
    resetViewDirection,
    resetModAGyroCalibrationState,
    teardownModAOrientation,
    startRenderLoop,
    stopRenderLoop,
    getSensorDiagnostics,
    setDiagnosticsVisible,
    handleModAPageHide,
    handleModAPageShow,
    simulateModADeviceOrientation: (alpha, beta, gamma, screenAngle = 0) => {
      window.arSimulatedScreenOrientation = screenAngle;
      modAGyro.enabled = true;
      modAGyro.active = true;
      bindModADeviceOrientationListenerOnce();
      const res = updateDeviceOrientation({ alpha, beta, gamma }, true);
      updatePlayerMovement();
      return {
        ...res,
        cameraPitch: camera ? camera.rotation.x : 0,
        cameraYaw: camera ? camera.rotation.y : 0,
        playerPitch: player.pitch,
        playerRotY: player.rotY,
        gyroPitch: modAGyro.pitch,
        gyroYaw: modAGyro.yaw
      };
    },
    setJoystickInput: (x, y, active = true) => {
      joystickState.x = x;
      joystickState.y = y;
      joystickState.active = active;
      updatePlayerMovement();
      return {
        x: player.x,
        z: player.z,
        rotY: player.rotY,
        pitch: player.pitch,
        cameraYaw: camera ? camera.rotation.y : 0,
        cameraPitch: camera ? camera.rotation.x : 0
      };
    },
    inspectAll3DStationMaterials: () => {
      return stationMeshes.map((st) => {
        const meshes = [];
        const root = st.organelleMesh || st.organelleVisual;
        if (root) {
          root.traverse((node) => {
            if (!node.isMesh || !node.visible) return;
            // Skip decorative 2D plane labels and flat aura rings when auditing 3D organelle materials
            if (node.geometry && (node.geometry.type === 'PlaneGeometry' || node.geometry.type === 'RingGeometry')) {
              return;
            }
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            mats.forEach((m) => {
              if (!m) return;
              meshes.push({
                nodeName: node.name || 'unnamed',
                visible: node.visible,
                frustumCulled: node.frustumCulled,
                materialType: m.type,
                colorHex: m.color ? '#' + m.color.getHexString() : null,
                emissiveHex: m.emissive ? '#' + m.emissive.getHexString() : null,
                emissiveIntensity: m.emissiveIntensity,
                roughness: m.roughness,
                metalness: m.metalness,
                vertexColors: !!m.vertexColors,
                hasMap: !!m.map,
                mapImageValid: !!(m.map && m.map.image && (m.map.image.width > 0 || m.map.image.naturalWidth > 0))
              });
            });
          });
        }
        return {
          stationId: st.data.id,
          stationNum: st.data.number || st.data.num,
          stationName: st.data.title || st.data.name,
          meshCount: meshes.length,
          meshes
        };
      });
    },
    handlePlayerInteract,
    updateSecretDoorSign,
    getModAGyroState: () => modAGyro,
    getJoystickState: () => joystickState,
    getCurrentLookYaw: () => player.rotY + (State.mode === '3d' && modAGyro.active ? modAGyro.yaw : 0),
    getCellCoreCrystalGroup: () => cellCoreCrystalGroup,
    getFloorGuideTrailGroup: () => floorGuideTrailGroup,
    getExitDoorMeshes: () => exitDoorMeshes,
    getARState: () => arState,
    getWorldState: () => arWorldState,
    getMarkerState: () => arMarkerState,
    getStationsConfig: () => AR_WORLD_STATIONS,
    getStationMeshes: () => stationMeshes,
    getERExhibit: () => erExhibitGroup,
    getGLBDiagnostics: () => glbDiagnostics,
    getStationGLBMap: () => STATION_GLB_MAP,
    preloadAllGLBs: () => Promise.all(Object.keys(STATION_GLB_MAP).map(k => loadAndCacheOrganelleGLB(k))),
    getCamera: () => camera,
    getScene: () => scene,
    getRenderer: () => renderer,
    setPlayerPose: (x, z, rotY, pitch = 0) => {
      player.x = x;
      player.z = z;
      player.rotY = rotY;
      player.pitch = pitch;
      if (z <= -14.8 && !State.hasShownChamberWelcome) {
        State.hasShownChamberWelcome = true;
        alertToast('✨ SELAMAT DATANG KE BILIK TERAS SEL!\nAnda telah berjaya membuka bilik rahsia. Aktifkan kristal tenaga untuk menyelesaikan misi!');
      }
      camera.position.set(player.x, player.y, player.z);
      camera.rotation.set(player.pitch, player.rotY, 0, 'YXZ');
    },
    selectMode: (m) => selectMode(m),

    lookAtHeading: (deg, pitchDeg) => lookAtARHeading(deg, pitchDeg),
    selectRadarTarget: (idx, autoTurn = false) => selectRadarTargetStation(idx, autoTurn),
    setWorldStationsConfig: (list) => setARWorldStationsConfig(list),
    setDiscoveryTolerance: (h, v) => {
      if (typeof h === 'number') arWorldState.horizontalToleranceDeg = h;
      if (typeof v === 'number') arWorldState.verticalToleranceDeg = v;
      checkARWorldStationVisibility();
      updateARWorldCompass();
    },
    simulateDeviceOrientation: (alpha, beta, gamma, screenAngle = 0) => {
      window.arSimulatedScreenOrientation = screenAngle;
      arWorldState.screenOrientationAngle = screenAngle;
      onDeviceOrientationEvent({ alpha, beta, gamma });
      // Untuk simulasi langkah-demi-langkah dalam ujian automatik, kemas kini nilai smoothed serta-merta
      arWorldState.smoothedSensorAzimuthDeg = arWorldState.rawSensorAzimuthDeg;
      arWorldState.smoothedSensorElevationDeg = arWorldState.rawSensorElevationDeg;
      updateARWorldCamera(alpha, beta, gamma);
      return {
        rawAzimuthDeg: arWorldState.rawSensorAzimuthDeg,
        rawElevationDeg: arWorldState.rawSensorElevationDeg,
        currentHeadingDeg: arWorldState.currentHeadingDeg,
        currentPitchDeg: arWorldState.currentPitchDeg
      };
    },
    simulateMarkerPose: (markerId, opts = {}) => {
      arMarkerState.simulatedMarkerId = markerId;
      arMarkerState.simulatedPoseOffset = opts;
      if (typeof markerId === 'number' && markerId >= 0) {
        arMarkerState.simulatedCornersMap[markerId] = projectSyntheticMarkerCorners(opts);
      }
      updateMarkerARTracking(0);
      return arMarkerState.trackedMap[markerId] || null;
    },
    calibrateHeading: () => calibrateARWorldHeading(),
    togglePosture: () => toggleARPostureMode(),

    openExitConfirmDialog: () => openExitConfirmDialog(),
    closeExitConfirmDialog: () => closeExitConfirmDialog(),
    confirmExitToCellQuest: (skipRedirect = false) => confirmExitToCellQuest(skipRedirect),
    returnToKotakARSELNEL: (e) => returnToKotakARSELNEL(e),
    KOTAK_ARSELNEL_RETURN_URL,
    isCameraStreamActive: () => !!cameraStream,
    isSensorBound: () => !!(deviceOrientationBound || screenOrientationBound),
    placeSpatialStations: (pos, yaw) => positionARWorldStationsSpatial(pos, yaw),
    checkVisibility: () => checkARWorldStationVisibility(),
    tapAt: (x, y) => handleARWorldTap(x, y),
    raycast3DAt: (x, y) => handle3DStationRaycastTap(x, y),
    selectOrganelle: (id, num) => selectAROrganelle(id, num),
    openQuiz: (idx) => openStationModal(idx),
    teleportTo: (x, z, yawRad = 0) => {
      player.x = x;
      player.z = z;
      player.rotY = yawRad;
      if (camera) {
        camera.position.set(player.x, player.y, player.z);
        camera.rotation.set(0, player.rotY, 0, 'YXZ');
      }
      checkStationProximity();
    },
    getPreviewZoomState: () => previewZoomState,
    getPreviewModelGroup: () => previewModelGroup,
    getPreviewCamera: () => previewCamera,
    getTreasureHuntState: () => ({
      unlocked: State.treasureHuntUnlocked,
      active: State.treasureHuntActive,
      completed: State.treasureHuntCompleted,
      bonusClaimed: State.treasureHuntBonusClaimed,
      isChestLidOpen: arWorldState.isChestLidOpen,
      chestGroup: arWorldState.treasureChestGroup,
      chestGroups: arWorldState.treasureChestGroups || [],
      glbLoaded: !!cachedTreasureChestGLTF,
      glbUrl: TREASURE_CHEST_GLB_URL,
      chestConfig: arWorldState.treasureChestConfig,
      currentChestIndex: State.treasureHuntCurrentChestIndex,
      completedCount: State.treasureHuntCompletedCount,
      chests: State.treasureHuntChests
    }),
    loadTreasureChestGLB: () => loadAndCacheTreasureChestGLB(),
    getTreasureChestGroups: () => arWorldState.treasureChestGroups || [],
    applyChestOpenPose: (grp, p) => applyChestOpenPose(grp, p),
    getDiagnosticsLog: () => (window.__AR_DIAG_LOGS || []),
    getCrashDiagnostics: () => getCrashDiagnosticsSnapshot(),
    getCurrentChestIndex: () => State.treasureHuntCurrentChestIndex,
    spawnChest: (idx) => spawnOrRelocateTreasureChest(idx),
    advanceChest: () => onTreasureNextButtonClicked(),
    checkARCamera: () => checkAndRecoverARCamera(),
    getRewardChestPlacement: () => getRewardChestPlacement(),
    startTreasureHunt: () => startTreasureHuntMission(),

    answerBonusQuestion: (choiceIdx) => checkTreasureBonusAnswer(choiceIdx),
    nextBonusQuestion: () => onTreasureNextButtonClicked(),

    findNextUncompletedStation: (fromIdx) => findNextUncompletedStation(fromIdx),
    markStationCompleted: (num) => markStationCompleted(num),
    openScienceLabLobby: () => openScienceLabLobby(),
    closeScienceLabLobby: () => closeScienceLabLobby(),
    isLobbyActive: () => isLobbyActive,
    launchMode: (m) => launchMode(m),

    openCellGalleryModal: (t) => openCellGalleryModal(t),
    closeCellGalleryModal: () => closeCellGalleryModal(),
    getLobbyState: () => ({
      active: isLobbyActive,
      user: State.user,
      completedCount: State.completedStations ? State.completedStations.size : 0
    }),
    getPersistenceSnapshot: () => buildAdventureSaveSnapshot(),
    readLocalSave: () => readLocalAdventureSave(),
    saveNow: (reason) => saveAdventureProgress(reason || 'manual'),
    resumeSavedSession: (snap) => resumeSavedAdventure(snap),
    openRestartConfirm: () => openRestartConfirmDialog(),
    closeRestartConfirm: () => closeRestartConfirmDialog(),
    openStationModal: (idx) => openStationModal(idx),
    closeStationModal: () => closeStationModal(),
    selectQuizOption: (idx) => {
      const stn = State.stations[State.activeStationIndex];
      if (stn) selectQuizOption(stn, idx);
    },
    submitQuizAnswer: () => {
      const stn = State.stations[State.activeStationIndex];
      if (stn) submitQuizAnswer(stn);
    },
    getStateSummary: () => ({
      sessionId: State.sessionId,
      score: State.score,
      starsCollected: State.starsCollected,
      completedStations: Array.from(State.completedStations || []),
      currentStationId: State.currentStationId,
      activeStationIndex: State.activeStationIndex,
      selectedAnswers: { ...(State.selectedAnswers || {}) },
      submittedAnswers: { ...(State.submittedAnswers || {}) },
      attemptsCount: { ...(State.attemptsCount || {}) },
      cellCoreChamberUnlocked: Boolean(State.cellCoreChamberUnlocked),
      cellCoreActivated: Boolean(State.cellCoreActivated),
      playerPos: camera ? { x: +camera.position.x.toFixed(2), z: +camera.position.z.toFixed(2) } : null
    }),
    getI18nStats: () => ({
      lang: advLang(),
      registered3DSigns: dynamicSignRegistry.length,
      signRefreshCount,
      disposedSignTexturesCount,
      ttsStopCount,
      gpuTextures: (renderer && renderer.info && renderer.info.memory) ? renderer.info.memory.textures : -1,
      gpuGeometries: (renderer && renderer.info && renderer.info.memory) ? renderer.info.memory.geometries : -1,
      canvasCount: document.querySelectorAll('canvas').length
    }),
    refreshAll3DSigns: () => refreshAll3DSigns(),
    speakExplanation: (txt) => speakExplanation(txt)
  };
  window.CellQuestTestAPI = window.CellQuestAR;

  // Live bilingual handler for Virtual 3D Exploration Lab (NO scene rebuild, NO state reset!)
  if (window.ArselnelI18n && typeof window.ArselnelI18n.onChange === 'function') {
    window.ArselnelI18n.onChange(() => {
      stopTTS();
      refreshAll3DSigns();
      // If a station modal is currently open, re-render its localized text while preserving unsubmitted selected answer!
      if (State.activeStationIndex >= 0 && DOM.stationModal && DOM.stationModal.classList.contains('open')) {
        const stn = State.stations[State.activeStationIndex];
        if (stn) {
          const locStn = getLocalizedStation(stn);
          if (DOM.stationNumberChip) {
            DOM.stationNumberChip.textContent = advLang() === 'en'
              ? `STATION ${stn.number} • ${locStn.organelle.toUpperCase()}`
              : `STESEN ${stn.number} • ${locStn.organelle.toUpperCase()}`;
          }
          if (DOM.stationTitle) DOM.stationTitle.textContent = locStn.title;
          if (DOM.stationDesc) DOM.stationDesc.textContent = locStn.description;
          if (DOM.quizQuestion) {
            DOM.quizQuestion.textContent = locStn.question;
            DOM.quizQuestion.dataset.questionId = locStn.questionId;
          }
          renderQuizOptions(stn);
        }
      }
      // Refresh proximity prompt title if near a station
      if (State.nearbyStationIndex >= 0 && DOM.promptTitle) {
        const nearStn = State.stations[State.nearbyStationIndex];
        if (nearStn) DOM.promptTitle.textContent = getLocalizedStation(nearStn).title;
      }
    });
  }

  // Run initialization when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
