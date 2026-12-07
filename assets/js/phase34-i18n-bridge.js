/**
 * ARSelNel Phase 3.4 — Unified Non-Invasive Bilingual Bridge for Learning Modules
 * Supports: Hab Permainan, 4 Science Games, Kuiz Interaktif, Nota Pembelajaran,
 * Perpustakaan Video, Pemain Video, and SelBot AI.
 *
 * Guarantees:
 * - Zero page reload, zero timer/score/game/quiz/chat state reset.
 * - WeakMap-backed lossless BM <-> EN restoration.
 * - Singleton MutationObserver with pause-while-applying & pagehide cleanup.
 * - Never translates SelBot chat history messages, user inputs, user names, or CMS content titles.
 * - Displays honest "BM Content" badge & Malay availability notice on Notes/Video pages in EN mode.
 */
(function (global) {
  'use strict';

  const PHRASE_MAP = [
    // Hab Permainan (Phase 3.4 Section A Polish)
    ['Pengembaraan Kampus Sains ARSelNel', 'ARSelNel Science Campus Adventure'],
    ['Mod Pengembaraan 2D Baharu', 'New 2D Adventure Mode'],
    ['Terokai kampus sains 2D interaktif, kumpul 10 burger rahsia, jawab soalan biologi sel dan buka pintu gerbang penamat!', 'Explore the interactive 2D science campus, collect 10 secret burgers, answer cell biology questions, and unlock the finish gate!'],
    ['Mula Pengembaraan 2D', 'Start 2D Adventure'],
    ['Koleksi Permainan', 'Games Collection'],
    ['Pilih Permainan Kuiz', 'Choose a Quiz Game'],
    ['Pilih cabaran interaktif mengikut topik sains untuk menguji pemahaman anda.', 'Choose an interactive challenge by science topic to test your understanding.'],
    ['Tarik dan lepas nama organel pada gambar sel haiwan dan tumbuhan dengan betul.', 'Drag and drop organelle names onto the animal and plant cell diagrams accurately.'],
    ['Terokai maze 2D, cari jawapan yang betul dan elakkan virus yang mengejar anda! Uji pengetahuan tentang sel haiwan dan sel tumbuhan melalui 10 cabaran interaktif.', 'Explore the 2D maze, find the correct answers, and dodge chasing viruses! Test your knowledge of animal and plant cells across 10 interactive challenges.'],
    ['Susun urutan organisasi kehidupan bermula dari sel, tisu, organ, sistem hingga organisma.', 'Arrange the sequence of organisation of life from cell, tissue, organ, system to organism.'],
    ['Jawab soalan objektif rawak tentang keseluruhan bab sel dalam masa terpantas.', 'Answer random multiple-choice questions on the entire cell chapter in the fastest time.'],
    ['Bantu cikgu mengemas makmal sains! Terokai makmal 2D, elakkan halangan, kumpulkan 10 peralatan dan jawab soalan tentang sel haiwan serta sel tumbuhan sebelum membuka pintu keluar.', 'Help the teacher tidy up the science lab! Explore the 2D lab, avoid obstacles, collect 10 apparatus items, and answer animal and plant cell questions before unlocking the exit door.'],
    ['MENCABAR', 'CHALLENGING'],
    ['Mencabar', 'Challenging'],
    ['Kuiz Rawak', 'Random Quiz'],
    ['Tingkatan 1', 'Form 1'],
    ['Saintis Unggul', 'Top Scientist'],
    ['Hab Kuiz & Permainan Sains', 'Science Quizzes & Games Hub'],
    ['Hab Permainan Sains', 'Science Games Hub'],
    ['Hab Permainan', 'Games Hub'],
    ['Papan Skor Saintis Muda', 'Young Scientist Leaderboard'],
    ['Papan Skor', 'Leaderboard'],
    ['Labelkan Organel', 'Label the Organelles'],
    ['Klasifikasi Sel', 'Cell Classification'],
    ['Maze Chase: Misi Sel Haiwan & Tumbuhan', 'Maze Chase: Animal & Plant Cell Mission'],
    ['Susun Organisasi Kehidupan', 'Arrange Organisation of Life'],
    ['Organisasi Kehidupan', 'Organisation of Life'],
    ['Kuiz Saintis Muda', 'Young Scientist Quiz'],
    ['Kuiz Interaktif', 'Interactive Quiz'],
    ['Misi Makmal Sains', 'Science Lab Mission'],
    ['Operasi Kemas Makmal', 'Lab Tidy-Up Operation'],
    ['Main Sekarang', 'Play Now'],
    ['Main Semula', 'Play Again'],
    ['Mula Permainan', 'Start Game'],
    ['Mula Kuiz', 'Start Quiz'],
    ['Markah Tertinggi', 'Best Score'],
    ['Kembali ke Hab Permainan', 'Back to Games Hub'],
    ['Tahap Kesukaran', 'Difficulty'],
    ['Sederhana', 'Medium'],
    ['Mudah', 'Easy'],
    ['Sukar', 'Hard'],
    ['Interaktif', 'Interactive'],

    // 4 Games — Core Science Terms (KSSM Form 1 DLP)
    ['Kedua-dua Sel Haiwan & Sel Tumbuhan', 'Both Animal and Plant Cells'],
    ['Kedua-dua Sel', 'Both Animal and Plant Cells'],
    ['Organisma Multisel', 'Multicellular Organism'],
    ['Organisma Unisel', 'Unicellular Organism'],
    ['Organisasi Sel', 'Cell Organisation'],
    ['Sel → Tisu → Organ → Sistem → Organisma', 'Cell → Tissue → Organ → System → Organism'],
    ['Tisu → Sel → Organ → Sistem → Organisma', 'Tissue → Cell → Organ → System → Organism'],
    ['Organ → Sel → Tisu → Organisma → Sistem', 'Organ → Cell → Tissue → Organism → System'],
    ['Sistem → Organ → Tisu → Sel → Organisma', 'System → Organ → Tissue → Cell → Organism'],
    ['Retikulum Endoplasma', 'Endoplasmic Reticulum'],
    ['Jalinan Endoplasma', 'Endoplasmic Reticulum'],
    ['Jasad Golgi', 'Golgi Apparatus'],
    ['Membran Plasma', 'Cell Membrane'],
    ['Membran Sel', 'Cell Membrane'],
    ['Dinding Sel', 'Cell Wall'],
    ['Sel Haiwan', 'Animal Cell'],
    ['Sel Tumbuhan', 'Plant Cell'],
    ['Mitokondrion', 'Mitochondrion'],
    ['Mitokondria', 'Mitochondria'],
    ['Sitoplasma', 'Cytoplasm'],
    ['Kloroplas', 'Chloroplast'],
    ['Nukleolus', 'Nucleolus'],
    ['Nukleus', 'Nucleus'],
    ['Vakuol', 'Vacuole'],
    ['Ribosom', 'Ribosome'],
    ['Sentriol', 'Centriole'],
    ['Lisosom', 'Lysosome'],
    ['Organisma', 'Organism'],
    ['Sistem', 'System'],
    ['Organ', 'Organ'],
    ['Tisu', 'Tissue'],
    ['Semak Jawapan', 'Check Answer'],
    ['Hantar Jawapan', 'Submit Answer'],
    ['Soalan Seterusnya', 'Next Question'],
    ['Pusingan Seterusnya', 'Next Round'],
    ['Cuba Semula', 'Try Again'],
    ['Cuba Lagi', 'Try Again'],
    ['Petunjuk', 'Hint'],
    ['Nyawa', 'Lives'],
    ['Skor', 'Score'],
    ['Markah', 'Score'],
    ['Masa', 'Time'],

    // Kuiz Interaktif — 5 Bundled Questions & Explanations (KSSM Form 1 DLP)
    ['Apakah organel yang berfungsi sebagai "pusat kawalan" segala aktiviti sel dan mengandungi maklumat genetik (DNA)?', 'Which organelle acts as the "control centre" of all cell activities and contains genetic information (DNA)?'],
    ['Nukleus mengandungi kromosom dengan DNA dan mengawal semua sintesis protein serta pembahagian sel.', 'The nucleus contains chromosomes with DNA and controls all protein synthesis and cell division.'],
    ['Sel tumbuhan mempunyai dinding sel tetap yang diperbuat daripada selulosa, manakala sel haiwan tidak mempunyai dinding sel.', 'Plant cells have a rigid cell wall made of cellulose, whereas animal cells do not have a cell wall.'],
    ['Dinding selulosa memberikan sokongan mekanikal dan bentuk yang tetap kepada sel tumbuhan.', 'The cellulose cell wall provides mechanical support and a fixed shape to plant cells.'],
    ['Organel manakah yang dikenali sebagai "stesen janakuasa sel" kerana menghasilkan tenaga dalam bentuk ATP melalui respirasi sel aerob?', 'Which organelle is known as the "powerhouse of the cell" because it releases energy as ATP through aerobic cellular respiration?'],
    ['Mitokondria mengoksidakan glukosa bagi membebaskan tenaga kimia yang diperlukan oleh sel organisma.', 'Mitochondria oxidise glucose to release the chemical energy needed by living cells.'],
    ['Semua sel haiwan mengandungi kloroplas untuk menghasilkan makanan mereka sendiri melalui fotosintesis.', 'All animal cells contain chloroplasts to make their own food through photosynthesis.'],
    ['Sel haiwan tidak mempunyai kloroplas. Hanya sel tumbuhan berklorofil dan alga tertentu yang menjalankan fotosintesis.', 'Animal cells do not have chloroplasts. Only green plant cells containing chlorophyll and certain algae carry out photosynthesis.'],
    ['Pilih urutan hierarki organisasi sel daripada peringkat paling ringkas kepada paling kompleks dalam organisma multisel.', 'Choose the correct sequence of cellular organisation from the simplest level to the most complex in a multicellular organism.'],
    ['Sel membina tisu yang serupa fungsinya, tisu membina organ, organ membentuk sistem organ, dan sistem menyokong organisma lengkap.', 'Similar cells form tissues, tissues form organs, organs form organ systems, and systems work together to form a complete organism.'],
    ['Pusat Kawalan Sel & Bahan Genetik', 'Cell Control Centre & Genetic Material'],
    ['Perbezaan Dinding Sel Tumbuhan', 'Plant Cell Wall Difference'],
    ['Stesen Janakuasa Sel (ATP)', 'Powerhouse of the Cell (ATP)'],
    ['Kloroplas & Fotosintesis', 'Chloroplasts & Photosynthesis'],
    ['Hierarki Organisasi Sel', 'Hierarchy of Cell Organisation'],
    ['Betul', 'True'],
    ['Salah', 'False'],

    // Nota Pembelajaran & Perpustakaan Video UI
    ['Nota Pembelajaran Interaktif', 'Interactive Learning Notes'],
    ['Nota Pembelajaran', 'Learning Notes'],
    ['Perpustakaan Video Pembelajaran', 'Learning Video Library'],
    ['Perpustakaan Video', 'Video Library'],
    ['Video Pembelajaran', 'Learning Videos'],
    ['Terokai dunia sel melalui video pembelajaran yang menarik dan interaktif untuk memahami struktur, fungsi dan keunikan sel haiwan serta sel tumbuhan dengan lebih mudah.', 'Explore the world of cells through engaging, interactive learning videos to easily understand the structure, functions, and unique features of animal and plant cells.'],
    ['Video interaktif • Rujukan • Penerangan', 'Interactive Videos • Reference • Explanations'],
    ['Struktur Sel', 'Cell Structure'],
    ['Fungsi Organel', 'Organelle Functions'],
    ['Semua', 'All'],
    ['Bab 1: Pengenalan kepada Penyiasatan Saintifik', 'Chapter 1: Introduction to Scientific Investigation'],
    ['Bab 2: Sel sebagai Unit Asas Hidupan', 'Chapter 2: Cell as the Basic Unit of Life'],
    ['Bab 2: Sel Sebagai Unit Asas Hidupan', 'Chapter 2: Cell as the Basic Unit of Life'],
    ['Semua Bab', 'All Chapters'],
    ['Bab 1', 'Chapter 1'],
    ['Bab 2', 'Chapter 2'],
    ['Buka Nota', 'Open Notes'],
    ['Tonton Video', 'Watch Video'],
    ['Muat Turun PDF', 'Download PDF'],
    ['Muat Turun', 'Download'],

    // SelBot AI UI (never translates old chat messages!)
    ['Tanya apa-apa soalan tentang sel haiwan, sel tumbuhan, organel dan fungsi sel. Saya sedia membantu mengulang kaji!', 'Ask any question about animal cells, plant cells, organelles, and cell functions. I’m here to help you revise!'],
    ['Dikuasakan oleh Gemini AI', 'Powered by Gemini AI'],
    ['KSSM Sains Tingkatan 1', 'KSSM Form 1 Science (DLP)'],
    ['Kurikulum T1', 'Form 1 Syllabus'],
    ['Hai, Saintis Muda! Saya', 'Hi, Young Scientist! I’m'],
    [', pembantu pembelajaran Sains Tingkatan 1 anda. Tanyakan apa-apa sahaja tentang sel haiwan, sel tumbuhan, organel, atau organisasi sel. Anda juga boleh menggunakan', ', your Form 1 Science (DLP) learning assistant. Ask anything about animal cells, plant cells, organelles, or cell organisation. You can also use the'],
    ['di bawah!', 'below!'],
    ['Tindakan Pantas:', 'Quick Actions:'],
    ['Tindakan Pantas', 'Quick Actions'],
    ['Klik untuk minta SelBot bertindak', 'Click to ask SelBot to act'],
    ['Cadangan:', 'Suggestions:'],
    ['Apakah fungsi nukleus?', 'What is the function of the nucleus?'],
    ['Beza sel haiwan & tumbuhan?', 'What are the differences between animal and plant cells?'],
    ['Fungsi mitokondria?', 'Function of mitochondria?'],
    ['Organisasi sel?', 'Cell organisation?'],
    ['Unisel vs Multisel?', 'Unicellular vs Multicellular?'],
    ['Tanya soalan KBAT', 'Ask a HOTS Question'],
    ['Kuiz saya', 'Quiz Me'],
    ['Beri contoh', 'Give Examples'],
    ['Panduan & Topik Popular', 'Guide & Popular Topics'],
    ['Topik Popular', 'Popular Topics'],
    ['Tips Bertanya', 'Tips for Asking Questions'],
    ['Panduan berinteraksi dengan SelBot.', 'Guide to interacting with SelBot.'],
    ['Tulis soalan yang jelas supaya SelBot boleh memberikan jawapan yang lebih tepat.', 'Write clear questions so SelBot can give more accurate answers.'],
    ['"Apakah fungsi mitokondria?"', '"What is the function of mitochondria?"'],
    ['"Bandingkan sel haiwan dan tumbuhan."', '"Compare animal cells and plant cells."'],
    ['"Apakah fungsi nukleus dalam sel?"', '"What is the function of the nucleus in a cell?"'],
    ['Ruang Sembang Pintar', 'Smart Chat Area'],
    ['Memuatkan sejarah...', 'Loading history...'],
    ['Tiada sejarah perbualan lagi.', 'No chat history yet.'],
    ['Mulakan soalan sains pertama anda!', 'Ask your first science question!'],
    ['Tekan Enter untuk hantar', 'Press Enter to send'],
    ['Mod Kurikulum', 'Curriculum Mode'],
    ['Seterusnya', 'Next'],
    ['Status: Sedia', 'Status: Ready'],
    ['Sejarah Sembang', 'Chat History'],
    ['Sejarah', 'History'],
    ['Tutor Pintar Sains Tingkatan 1 KSSM', 'Form 1 Science (DLP) Smart Tutor'],
    ['Sejarah Perbualan', 'Chat History'],
    ['Perbualan Baharu', 'New Chat'],
    ['Sesi Baharu', 'New Chat'],
    ['Baharu', 'New'],
    ['Sedang berfikir...', 'SelBot is thinking...'],
    ['Salin jawapan', 'Copy answer'],
    ['Terangkan lebih mudah', 'Explain more simply'],
    ['Beri contoh harian', 'Give daily examples'],
    ['Buat analogi', 'Create an analogy'],
    ['Soalan KBAT', 'HOTS Question'],
    ['Uji saya', 'Quiz me'],
    ['Hantar', 'Send'],
    ['Kembali', 'Back'],
    ['Tutup', 'Close']
  ];

  PHRASE_MAP.sort((a, b) => b[0].length - a[0].length);

  // Explicitly skip chat history bubbles, user inputs, user names, CMS titles, scores, timers, canvases
  const SKIP_SELECTOR = [
    '[data-ars-lang-btn]',
    '[data-no-translate]',
    '[data-user-name]',
    '[data-cms-content]',
    '.p34-bm-banner',
    '.p34-bm-pill',
    '#chat-feed .msg-bubble',
    '#chat-feed .message-text',
    '#chat-feed .chat-message-body',
    '.chat-bubble',
    '.note-card-title',
    '.video-card-title',
    'canvas',
    'iframe',
    'video',
    'svg',
    'script',
    'style',
    'textarea',
    'input'
  ].join(', ');

  const origText = new WeakMap();
  const origPlaceholder = new WeakMap();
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
    out = out.replace(/Soalan\s+(\d+)\s*\/\s*(\d+)/g, 'Question $1 / $2');
    out = out.replace(/Soalan\s+(\d+)\s+daripada\s+(\d+)/g, 'Question $1 of $2');
    out = out.replace(/(\d+)\s+Mata/g, '$1 Points');
    out = out.replace(/(\d+)\s+Minit/gi, '$1 mins');
    out = out.replace(/(\d+)\s+minit/gi, '$1 mins');
    return out;
  }

  function syncBmContentNotice(lang) {
    const p = (location.pathname || '').toLowerCase();
    const isLearningContentPage = p.includes('nota_pembelajaran') || p.includes('perpustakaan_video') || p.includes('pemain_video');
    if (!isLearningContentPage) return;

    let banner = document.getElementById('p34-bm-content-notice');
    if (!banner) {
      const host = document.querySelector('main, .main-content, .notes-container, .videos-container') || document.body;
      banner = document.createElement('div');
      banner.id = 'p34-bm-content-notice';
      banner.className = 'p34-bm-banner';
      banner.setAttribute('data-no-translate', 'true');
      banner.style.cssText = 'display:none;align-items:center;flex-wrap:wrap;gap:8px;margin:0 0 14px;padding:10px 14px;border-radius:12px;background:#EFF6FF;border:1px solid #BFDBFE;color:#1E3A8A;font-size:13px;font-weight:600;';
      banner.innerHTML = '<span class="p34-bm-pill" style="display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;background:#1D4ED8;color:#fff;font-size:11px;font-weight:800;">BM Content</span><span>This learning material is currently available in Malay.</span>';
      host.insertBefore(banner, host.firstChild);
    }
    banner.style.display = lang === 'en' ? 'flex' : 'none';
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
        root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((inp) => {
          if (!origPlaceholder.has(inp)) origPlaceholder.set(inp, inp.getAttribute('placeholder') || '');
          const bmPh = origPlaceholder.get(inp);
          const nextPh = lang === 'en'
            ? bmPh
                .replace(/Tanya apa-apa soalan.*/i, 'Ask any Form 1 Science question about cells...')
                .replace(/Taip soalan sains.*/i, 'Type your science question here...')
                .replace(/Tanya SelBot.*/i, 'Ask SelBot a science question...')
                .replace(/Cari tajuk nota.*/i, 'Search note title...')
                .replace(/Cari tajuk video.*/i, 'Search video title...')
                .replace(/Cari nota.*/i, 'Search notes...')
                .replace(/Cari video.*/i, 'Search videos...')
            : bmPh;
          if (inp.getAttribute('placeholder') !== nextPh) inp.setAttribute('placeholder', nextPh);
        });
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

      syncBmContentNotice(lang);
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
    apply();
    startObserver();
    if (global.ArselnelI18n && typeof global.ArselnelI18n.onChange === 'function') {
      global.ArselnelI18n.onChange(() => apply());
    }
    global.addEventListener('pagehide', destroy, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  global.Phase34I18nBridge = { apply, destroy, getStats: () => ({ observerCount }) };
})(window);
