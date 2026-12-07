/**
 * ARSelNel Phase 3.3 — Lightweight Lossless Bilingual Bridge for Virtual 3D Exploration Lab
 * Translates static & dynamic HTML UI in adventure.html without touching Three.js canvas,
 * WebGL state, player position, quiz state, or student name.
 */
(function (global) {
  'use strict';

  const PHRASE_MAP = [
    // Titles & Lobby
    ['CellQuest AR Adventure — Misi Jelajah Dunia Sel | ARSelNel', 'Virtual 3D Exploration Lab — CellQuest | ARSelNel'],
    ['Menyediakan Makmal Eksplorasi Sel ARSelNel…', 'Preparing ARSelNel Virtual 3D Exploration Lab…'],
    ['Kembali ke Kotak ARSELNEL', 'Back to ARSelNel Box'],
    ['Kembali ke Kotak ARSelNel', 'Back to ARSelNel Box'],
    ['Kembali ke CellQuest', 'Back to CellQuest'],
    ['MAKMAL EKSPLORASI BIOLOGI TINGKATAN 1', 'FORM 1 BIOLOGY EXPLORATION LAB (DLP)'],
    ['Terokai Dunia AR:', 'Explore the 3D Lab:'],
    ['Pengembaraan Sel', 'Cell Adventure'],
    ['Jelajahi dunia sel haiwan dan sel tumbuhan melalui pengalaman 3D dan Augmented Reality (AR) yang menyeronokkan!', 'Explore animal cells and plant cells through an interactive 3D virtual laboratory experience!'],
    ['Pilih Mod Pengembaraan', 'Choose Exploration Mode'],
    ['Pilihan mod pengembaraan sains mengikut kesesuaian peranti anda', 'Select the science exploration mode best suited for your device'],
    ['MOD A • TANPA KAMERA', 'MODE A • NO CAMERA'],
    ['MOD A — Jelajah Makmal 3D', 'MODE A — Virtual 3D Exploration Lab'],
    ['MOD A • JELAJAH MAKMAL 3D', 'MODE A • VIRTUAL 3D LAB'],
    ['Jelajah Makmal 3D', 'Virtual 3D Exploration Lab'],
    ['Terokai makmal maya, temui 8 stesen organel dan selesaikan cabaran sains.', 'Explore the virtual lab, visit 8 organelle stations, and complete science challenges.'],
    ['Mula Jelajah 3D', 'Start 3D Exploration'],
    ['Pusat Pembelajaran ARSELNEL', 'ARSelNel Learning Hub'],
    ['Ulang kaji struktur sel melalui nota interaktif dan video pembelajaran sebelum memulakan pengembaraan.', 'Review cell structures with interactive notes and learning videos before starting your exploration.'],
    ['Terokai nota, slaid dan bahan pembelajaran tentang struktur sel haiwan, sel tumbuhan serta fungsi organel.', 'Explore notes, slides, and learning materials on animal cells, plant cells, and organelle functions.'],
    ['Tonton video pembelajaran untuk memahami struktur, ciri dan fungsi organel sel dengan lebih mudah.', 'Watch learning videos to understand cell organelle structures, features, and functions easily.'],
    ['Nota Interaktif', 'Interactive Notes'],
    ['Video Pembelajaran', 'Learning Videos'],
    ['Panduan Halaman', 'Page Guide'],
    ['Bantuan & Cara Bermain', 'Help & How to Play'],
    ['Bantuan', 'Help'],

    // HUD & Mobile Menu
    ['Misi Jelajah Dunia Sel', 'Virtual 3D Exploration Lab'],
    ['Makmal Eksplorasi 3D • Sains Tingkatan 1', 'Virtual 3D Lab • Form 1 Science (DLP)'],
    ['Makmal 3D Maya', 'Virtual 3D Lab'],
    ['Lobi Makmal', 'Lab Lobby'],
    ['Mod Jelajah 3D', '3D Exploration Mode'],
    ['Lencana:', 'Badges:'],
    ['Markah:', 'Score:'],
    ['Kalibrasi Semula', 'Recalibrate'],
    ['Kalibrasi 360°', 'Calibrate 360°'],
    ['Bunyi (Hidup / Mati)', 'Sound (On / Off)'],
    ['Jeda / Sambung', 'Pause / Resume'],
    ['Stesen Pembelajaran Berdekatan', 'Nearby Learning Station'],
    ['Teroka Organel', 'Explore Organelle'],
    ['Disimpan pada peranti', 'Saved on device'],

    // VR Calibration, Sensor Permission & Station Modal Polish (Phase 3.3 Section A)
    ['KAWALAN PANDANGAN VR', 'VR VIEW CONTROLS'],
    ['Kawalan Pandangan VR', 'VR View Controls'],
    ['SEDIA UNTUK MENEROKA?', 'READY TO EXPLORE?'],
    ['Sedia untuk Meneroka?', 'Ready to Explore?'],
    ['Pegang telefon atau iPad pada kedudukan yang selesa, kemudian tekan', 'Hold your phone or iPad in a comfortable position, then tap'],
    ['Kalibrasi Pandangan', 'Calibrate View'],
    ['untuk menetapkan arah pandangan anda. Anda juga boleh bermain menggunakan kawalan sentuhan.', 'to set your viewing direction. You can also play using touch controls.'],
    ['Kalibrasi Pandangan & Aktifkan Sensor', 'Calibrate View & Enable Sensors'],
    ['Gunakan Kawalan Sentuhan (Tanpa Sensor)', 'Use Touch Controls (Without Sensors)'],
    ['CABARAN SAINS SAINTIS MUDA', 'YOUNG SCIENTIST’S SCIENCE CHALLENGE'],
    ['Cabaran Sains Saintis Muda', 'Young Scientist’s Science Challenge'],
    ['Seret untuk putar • Cubit / Roda tetikus untuk zum mendalam', 'Drag to rotate • Pinch / Scroll to zoom in'],
    ['Seret untuk putar', 'Drag to rotate'],
    ['Cubit / Roda tetikus untuk zum mendalam', 'Pinch / Scroll to zoom in'],
    ['Kebenaran Kamera Diperlukan', 'Camera Permission Required'],
    ['Pelayar tidak dapat mengakses kamera peranti. Anda masih boleh menikmati keseluruhan pengembaraan makmal sel dalam Mod Jelajah 3D!', 'Your browser cannot access the device camera. You can still enjoy the entire cell laboratory adventure in 3D Exploration Mode!'],
    ['Cuba Semula Kamera', 'Retry Camera'],
    ['Beralih ke Mod Jelajah 3D', 'Switch to 3D Exploration Mode'],
    ['Buka Menu Makmal', 'Open Lab Menu'],
    ['Menu Makmal', 'Lab Menu'],
    ['Bunyi (Hidup/Mati)', 'Sound (On/Off)'],
    ['Kalibrasi Semula Arah Pandangan Kamera', 'Recalibrate Camera View Direction'],
    ['Lencana Stesen Dikumpul', 'Station Badges Collected'],
    ['Markah Cabaran Sains', 'Science Challenge Score'],
    ['Masa Eksplorasi', 'Exploration Time'],
    ['Mod Permainan Semasa', 'Current Mode'],

    // Station Modal & Quiz
    ['Dengar Penerangan', 'Listen to Explanation'],
    ['Cabaran Kuiz Stesen', 'Organelle Station Quiz'],
    ['Hantar Jawapan', 'Submit Answer'],
    ['Teruskan Jelajah Makmal', 'Continue Exploring Lab'],
    ['Cuba Lagi', 'Try Again'],
    ['Sila pilih satu jawapan sebelum menekan Hantar Jawapan.', 'Please select an answer before tapping Submit Answer.'],
    ['Makmal Eksplorasi 3D Maya Aktif: Terokai 8 stesen organel menggunakan kayu ria, kekunci atau pandangan 360°.', 'Virtual 3D Exploration Lab Active: Explore all 8 organelle stations using the joystick, keyboard, or 360° view.'],
    ['SEMUA STESEN BERJAYA DIPULIHKAN! Syabas, Saintis Muda! Pintu Teras Sel kini dibuka. Pergi ke bilik rahsia untuk menyelesaikan misi terakhir!', 'ALL STATIONS RESTORED! Well done, Young Scientist! The Cell Core Door is now open. Enter the Cell Core Room to complete the final mission!'],
    ['SEMUA STESEN BERJAYA DIPULIHKAN! Syabas, Saintis Muda! Pintu Pakar Sel kini dibuka. Pergi ke bilik rahsia untuk menyelesaikan misi terakhir!', 'ALL STATIONS RESTORED! Well done, Young Scientist! The Cell Core Door is now open. Enter the Cell Core Room to complete the final mission!'],

    // Mission Briefing & How To Play
    ['MISI RAHSIA: SELAMATKAN MAKMAL ARSELNEL!', 'SECRET MISSION: SAVE THE ARSELNEL LAB!'],
    ['🔬 Jom jadi Saintis Muda! Terokai makmal 3D, selesaikan 8 cabaran dan buka pintu rahsia! 🧪', '🔬 Become a Young Scientist! Explore the 3D lab, complete 8 challenges, and unlock the secret door! 🧪'],
    ['AMARAN! MAKMAL ARSELNEL MEMERLUKAN BANTUAN!', 'ALERT! THE ARSELNEL LAB NEEDS YOUR HELP!'],
    ['Oh tidak! Sistem tenaga Makmal ARSELNEL telah mengalami kerosakan misteri!', 'Oh no! The ARSelNel Lab power system has suffered a mysterious failure!'],
    ['Lapan stesen organel di dalam makmal telah kehilangan tenaga dan pintu menuju ke Bilik Teras Sel telah terkunci.', 'Eight organelle stations inside the lab have lost power and the door to the Cell Core Room is locked.'],
    ['Lapan stesen organel di dalam makmal telah kehilangan tenaga dan pintu menuju ke', 'Eight organelle stations inside the lab have lost power and the door to the'],
    ['telah terkunci.', 'is locked.'],
    ['Sebagai Saintis Muda, anda telah dipilih untuk menyelamatkan makmal ini! Terokai makmal 3D, cari 8 stesen organel, pelajari fungsi setiap organel dan jawab cabaran sains.', 'As a Young Scientist, you have been chosen to save this lab! Explore the 3D lab, locate all 8 organelle stations, learn each organelle’s function, and answer the science challenges.'],
    ['Setiap cabaran yang berjaya diselesaikan akan memulihkan satu bahagian tenaga makmal.', 'Each completed challenge restores one section of lab power.'],
    ['Apabila kesemua 8 stesen berjaya dipulihkan,', 'Once all 8 stations are restored,'],
    ['pintu rahsia akan terbuka!', 'the secret door will unlock!'],
    ['Teras Tenaga Utama', 'Main Power Core'],
    ['CARA BERMAIN (6 LANGKAH MUDAH)', 'HOW TO PLAY (6 EASY STEPS)'],
    ['Cara Bermain', 'How to Play'],
    ['Panduan kawalan dan penerokaan Makmal Eksplorasi Sel ARSelNel', 'Controls and exploration guide for the ARSelNel Virtual 3D Exploration Lab'],
    ['SEDIA, MAIN! 🚀', 'READY, EXPLORE! 🚀'],

    // Resume / Restart / Exit / Victory / Certificate Modals
    ['🧭 PENGEMBARAAN DISIMPAN', '🧭 SAVED EXPLORATION'],
    ['Selamat Kembali!', 'Welcome Back!'],
    ['Kemajuan pengembaraan anda telah disimpan.', 'Your exploration progress has been saved.'],
    ['Stesen Selesai', 'Stations Completed'],
    ['Kemajuan', 'Progress'],
    ['Stesen Semasa', 'Current Station'],
    ['Soalan Semasa', 'Current Question'],
    ['Bintang & Skor', 'Stars & Score'],
    ['Terakhir Disimpan', 'Last Saved'],
    ['Baru sahaja', 'Just now'],
    ['Sambung Pengembaraan', 'Resume Progress'],
    ['Sambung Kemajuan', 'Resume Progress'],
    ['Mula Semula', 'Restart'],
    ['Mulakan Semula', 'Restart'],
    ['Mulakan semula pengembaraan?', 'Restart exploration?'],
    ['Kemajuan pengembaraan semasa akan dikosongkan dan anda akan bermula dari Stesen 1.', 'Your current progress will be cleared and you will start from Station 1.'],
    ['Ya, Mulakan Semula', 'Yes, Restart'],
    ['Batal', 'Cancel'],
    ['Kembali ke Lobi Makmal Sains?', 'Return to Science Lab Lobby?'],
    ['Adakah anda pasti ingin keluar dari mod ini? Anda akan kembali ke Lobi Makmal Sains dan kemajuan sesi anda akan disimpan.', 'Are you sure you want to leave this mode? You will return to the Lab Lobby and your session progress will be saved.'],
    ['Teruskan Bermain', 'Continue Playing'],
    ['Kembali ke Lobi Makmal', 'Return to Lab Lobby'],

    // Cell Core Room & Victory Certificate
    ['SIJIL PENCAPAIAN DIGITAL', 'DIGITAL CERTIFICATE OF ACHIEVEMENT'],
    ['Sains Tingkatan 1 KSSM • Bab 2: Sel Sebagai Unit Asas Hidupan', 'Form 1 Science (DLP) • Chapter 2: Cell as the Basic Unit of Life'],
    ['Dengan ini diperakui bahawa', 'This is to certify that'],
    ['Telah berjaya menyelesaikan kesemua 8 stesen cabaran organel dalam', 'Has successfully completed all 8 organelle challenge stations in the'],
    ['Makmal Eksplorasi Sel ARSelNel', 'ARSelNel Virtual 3D Exploration Lab'],
    ['dan diiktiraf secara rasmi sebagai:', 'and is officially recognised as:'],
    ['⭐ PAKAR SEL MUDA ARSELNEL ⭐', '⭐ ARSELNEL YOUNG CELL MASTER ⭐'],
    ['JUMLAH MARKAH', 'TOTAL SCORE'],
    ['LENCANA TERKUMPUL', 'BADGES EARNED'],
    ['8 / 8 Lencana', '8 / 8 Badges'],
    ['TEMPOH MASA', 'TIME TAKEN'],
    ['Main Semula', 'Restart'],
    ['Cetak / Simpan Sijil', 'Print / Save Certificate'],
    ['Bilik Teras Sel', 'Cell Core Room'],
    ['Kristal Teras Sel', 'Cell Core Crystal'],
    ['Pintu Teras Sel', 'Cell Core Door'],
    ['Sel Haiwan vs Sel Tumbuhan', 'Animal Cell vs Plant Cell'],
    ['Perbandingan Sel', 'Cell Comparison'],
    ['Sel Haiwan', 'Animal Cell'],
    ['Sel Tumbuhan', 'Plant Cell'],
    ['Membran Sel', 'Cell Membrane'],
    ['Dinding Sel', 'Cell Wall'],
    ['Sitoplasma', 'Cytoplasm'],
    ['Mitokondrion', 'Mitochondrion'],
    ['Mitokondria', 'Mitochondria'],
    ['Kloroplas', 'Chloroplast'],
    ['Nukleus', 'Nucleus'],
    ['Vakuol', 'Vacuole'],
    ['Kembali', 'Back'],
    ['Tutup', 'Close']
  ];

  PHRASE_MAP.sort((a, b) => b[0].length - a[0].length);

  const SKIP_SELECTOR = [
    '[data-ars-lang-btn]',
    '.adv-lang-control',
    '[data-no-translate]',
    '#cert-student-name',
    '#lobby-user-name',
    '#hud-score',
    '#hud-timer',
    '#hud-badge-count',
    '#canvas-container',
    'canvas',
    'svg',
    'script',
    'style'
  ].join(', ');

  const origText = new WeakMap();
  const origTitle = new WeakMap();
  const origAria = new WeakMap();
  let isApplying = false;
  let observer = null;
  let moTimer = null;
  let observerCount = 0;

  function translateStr(bm, lang) {
    if (lang !== 'en') return bm;
    let out = bm;
    const trimmed = out.trim();
    for (const [k, v] of PHRASE_MAP) {
      if (trimmed === k) return out.replace(k, v);
      if (k.length >= 5 && out.includes(k)) out = out.split(k).join(v);
    }
    out = out.replace(/Stesen\s+(\d+)/g, 'Station $1');
    out = out.replace(/STESEN\s+(\d+)/g, 'STATION $1');
    out = out.replace(/Soalan\s+(\d+)/g, 'Question $1');
    out = out.replace(/(\d+)\s+Mata/g, '$1 Points');
    return out;
  }

  function walk(root, lang) {
    if (!root || isApplying) return;
    isApplying = true;
    if (observer) observer.disconnect();
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const p = node.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          if (p.classList.contains('material-symbols-outlined')) return NodeFilter.FILTER_REJECT;
          if (p.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      let n;
      while ((n = walker.nextNode())) {
        if (!origText.has(n)) origText.set(n, n.nodeValue);
        const next = translateStr(origText.get(n), lang);
        if (n.nodeValue !== next) n.nodeValue = next;
      }
      if (root.querySelectorAll) {
        root.querySelectorAll('[title]').forEach((el) => {
          if (el.closest(SKIP_SELECTOR)) return;
          if (!origTitle.has(el)) origTitle.set(el, el.getAttribute('title') || '');
          const nextT = translateStr(origTitle.get(el), lang);
          if (el.getAttribute('title') !== nextT) el.setAttribute('title', nextT);
        });
        root.querySelectorAll('[aria-label]').forEach((el) => {
          if (el.closest(SKIP_SELECTOR)) return;
          if (!origAria.has(el)) origAria.set(el, el.getAttribute('aria-label') || '');
          const nextA = translateStr(origAria.get(el), lang);
          if (el.getAttribute('aria-label') !== nextA) el.setAttribute('aria-label', nextA);
        });
      }
      document.title = translateStr('CellQuest AR Adventure — Misi Jelajah Dunia Sel | ARSelNel', lang);
    } finally {
      isApplying = false;
      if (observer && document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      }
    }
  }

  function apply() {
    const lang = global.ArselnelI18n ? global.ArselnelI18n.getLang() : 'ms';
    walk(document.body, lang);
    document.querySelectorAll('.adv-lang-control [data-ars-lang-btn]').forEach((btn) => {
      const active = btn.getAttribute('data-ars-lang-btn') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function startObserver() {
    if (observer || !document.body || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver((mutations) => {
      if (isApplying) return;
      const lang = global.ArselnelI18n ? global.ArselnelI18n.getLang() : 'ms';
      if (lang !== 'en') return;
      const relevant = mutations.some((m) => m.type === 'childList' && m.addedNodes.length > 0 && !(m.target.closest && m.target.closest(SKIP_SELECTOR)));
      if (!relevant) return;
      if (moTimer) return;
      moTimer = setTimeout(() => {
        moTimer = null;
        walk(document.body, 'en');
      }, 80);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    observerCount = 1;
  }

  function destroy() {
    if (moTimer) { clearTimeout(moTimer); moTimer = null; }
    if (observer) { observer.disconnect(); observer = null; observerCount = 0; }
  }

  function boot() {
    document.querySelectorAll('.adv-lang-control [data-ars-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const l = btn.getAttribute('data-ars-lang-btn');
        if (global.ArselnelI18n) global.ArselnelI18n.setLang(l);
      });
    });
    apply();
    startObserver();
    if (global.ArselnelI18n) {
      global.ArselnelI18n.onChange(() => apply());
    }
    global.addEventListener('pagehide', destroy, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  global.AdventureI18nBridge = { apply, destroy, getStats: () => ({ observerCount }) };
})(window);
