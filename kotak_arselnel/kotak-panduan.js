/**
 * ARSELNEL — PHASE 2.12: KOTAK ARSELNEL PANDUAN HUB
 * 1. Panduan Interaktif (5 contextual guided tours)
 * 2. Panduan Bergambar (12 real lazy-loaded WebP screenshots + numbered callouts + lightbox)
 * 3. Panduan Kad AR (5 active MindAR markers + Phase 2.11 print & official PDF links)
 */
(function (global) {
  'use strict';

  const INTERACTIVE_TOURS = [
    {
      id: 'kotak_arselnel',
      code: 'A',
      title: 'Asas Kotak ARSelNel',
      accent: '#2563EB',
      desc: 'Kebenaran kamera, cara mengimbas kad AR, Tambah Imbasan Baharu, bar modul aktif, Tutup/Buka Kamera dan menu Panduan.'
    },
    {
      id: 'kotak_video',
      code: 'B',
      title: 'Video Pembelajaran',
      accent: '#EA580C',
      desc: 'Tapis bab, cari & pilih video 16:9, main/jeda, Tukar Video, saiz panel, Kunci Pandangan dan Keluar Pandangan.'
    },
    {
      id: 'kotak_nota',
      code: 'C',
      title: 'Nota Interaktif & Mod Imersif',
      accent: '#16794C',
      desc: 'Bab 1 (biru) & Bab 2 (hijau), halaman & zum PDF, Saiz S/M/L, Saiz Bebas, Mod Imersif (150%–300%), Pusatkan Panel dan Reset Saiz.'
    },
    {
      id: 'kotak_sel3d',
      code: 'D',
      title: 'Sel Haiwan & Sel Tumbuhan 3D',
      accent: '#0284C7',
      desc: 'Bezakan penunjuk biru/hijau, sentuh organel, Kunci Pandangan, Alih Arah mengikut gerakan peranti dan kawalan bebas kedua-dua sel.'
    },
    {
      id: 'kotak_pelbagai_modul',
      code: 'E',
      title: 'Pembelajaran Pelbagai Modul',
      accent: '#7C3AED',
      desc: 'Imbas dan kunci keempat-empat modul serentak (Video, Nota, Sel Haiwan, Sel Tumbuhan) serta kawal setiap satunya secara bebas.'
    }
  ];

  const VISUAL_MANUAL_ITEMS = [
    {
      id: 'imbasan-awal',
      category: 'asas',
      title: '1. Skrin Imbasan Awal & Bar Kawalan Atas',
      img: 'assets/manual/01_imbasan_awal.webp',
      callouts: [
        { x: 12, y: 8, text: 'Butang Kembali ke ARSELNEL untuk pulang ke papan pemuka pelajar.' },
        { x: 78, y: 8, text: 'Butang Tutup Kamera / Buka Kamera global untuk menjimatkan bateri.' },
        { x: 93, y: 8, text: 'Butang Panduan untuk membuka semula menu panduan pada bila-bila masa.' }
      ]
    },
    {
      id: 'video-pustaka',
      category: 'video-nota',
      title: '2. Pustaka Video Mengikut Bab & Carian',
      img: 'assets/manual/02_video_pustaka_bab.webp',
      callouts: [
        { x: 40, y: 40, text: 'Kotak carian video dan tab tapis Bab (Semua / Bab 1 / Bab 2).' },
        { x: 38, y: 66, text: 'Kad video padat 16:9 dengan tajuk penuh, bab, kategori dan tempoh masa.' },
        { x: 60, y: 92, text: 'Butang Tukar Video untuk kembali ke pustaka tanpa mengimbas semula kad.' }
      ]
    },
    {
      id: 'video-pemain',
      category: 'video-nota',
      title: '3. Pemain Video & Kunci Pandangan',
      img: 'assets/manual/03_video_pemain.webp',
      callouts: [
        { x: 35, y: 26, text: 'Kawalan saiz panel (S, M, L, Saiz Bebas, Mod Imersif) tanpa herotan 16:9.' },
        { x: 50, y: 60, text: 'Pemain video interaktif terus di dalam panel AR.' },
        { x: 34, y: 92, text: 'Butang Keluar Pandangan untuk melepaskan kunci arah 360°.' }
      ]
    },
    {
      id: 'nota-pustaka',
      category: 'video-nota',
      title: '4. Pustaka Nota Berwarna Mengikut Bab (Urutan KSSM)',
      img: 'assets/manual/04_nota_pustaka_bab.webp',
      callouts: [
        { x: 34, y: 45, text: 'Carian tajuk nota dan tab Bab 1 (biru) / Bab 2 (hijau) bersama bilangan nota.' },
        { x: 45, y: 68, text: 'Kad nota tersusun mengikut urutan sukatan KSSM (Topik 1, 2, 3 dan rumusan).' }
      ]
    },
    {
      id: 'nota-bacaan-pdf',
      category: 'video-nota',
      title: '5. Kawalan Bacaan Nota & Halaman PDF',
      img: 'assets/manual/05_nota_bacaan_pdf.webp',
      callouts: [
        { x: 38, y: 46, text: 'Butang Sebelum / Seterusnya untuk bertukar halaman slaid atau PDF.' },
        { x: 70, y: 46, text: 'Butang zum (+ / −) untuk membesarkan kandungan dokumen secara berasingan.' }
      ]
    },
    {
      id: 'saiz-bebas-imersif',
      category: 'imersif-pov',
      title: '6. Saiz Bebas, Mod Imersif (150%–300%) & Bar Global',
      img: 'assets/manual/06_saiz_bebas_imersif.webp',
      callouts: [
        { x: 40, y: 25, text: 'Pilih Saiz Bebas atau Mod Imersif (150%, 200%, 300%) — panel boleh melebihi skrin; pusing/dongakkan peranti untuk melihat bahagian lain.' },
        { x: 50, y: 95, text: 'Bar kawalan global sentiasa kelihatan (Pusatkan Panel, Reset Saiz, Keluar Pandangan) walaupun panel besar.' }
      ]
    },
    {
      id: 'kunci-pandangan-alih-arah',
      category: 'imersif-pov',
      title: '7. Kunci Pandangan 360° & Letak di Arah Ini',
      img: 'assets/manual/07_kunci_pandangan_alih_arah.webp',
      callouts: [
        { x: 34, y: 92, text: 'Halakan peranti ke arah pilihan dan tekan Letak di Arah Ini untuk mengunci panel.' },
        { x: 50, y: 12, text: 'Bar modul aktif membolehkan anda menambah imbasan baharu tanpa menutup panel terkunci.' }
      ]
    },
    {
      id: 'sel-haiwan-3d',
      category: 'sel3d',
      title: '8. Model 3D Sel Haiwan (Penunjuk Biru)',
      img: 'assets/manual/08_sel_haiwan_3d.webp',
      callouts: [
        { x: 50, y: 50, text: 'Model 3D Sel Haiwan muncul selepas mengimbas Muka 4 (Index 3).' },
        { x: 50, y: 88, text: 'Bar kawalan bawah dengan penunjuk biru, Alih Arah (gerakkan peranti secara fizikal) dan Kunci Pandangan.' }
      ]
    },
    {
      id: 'sel-tumbuhan-3d',
      category: 'sel3d',
      title: '9. Model 3D Sel Tumbuhan (Penunjuk Hijau) & Info Organel',
      img: 'assets/manual/09_sel_tumbuhan_3d.webp',
      callouts: [
        { x: 50, y: 45, text: 'Sentuh mana-mana organel pada model 3D Sel Tumbuhan (Muka 5, Index 4).' },
        { x: 50, y: 80, text: 'Kad maklumat organel memaparkan nama dan fungsi biologi dengan jelas.' }
      ]
    },
    {
      id: 'pelbagai-modul',
      category: 'sel3d',
      title: '10. Pembelajaran Pelbagai Modul Serentak (4 Modul)',
      img: 'assets/manual/10_pelbagai_modul.webp',
      callouts: [
        { x: 50, y: 11, text: 'Bar atas menunjukkan semua modul aktif (Video, Nota, Sel Haiwan, Sel Tumbuhan). Ketik untuk memilih atau × untuk menutup modul tertentu sahaja.' }
      ]
    },
    {
      id: 'kawalan-kamera',
      category: 'asas',
      title: '11. Kawalan Kamera (Jimat Bateri Tanpa Henti POV)',
      img: 'assets/manual/11_kawalan_kamera.webp',
      callouts: [
        { x: 80, y: 8, text: 'Ketik Tutup Kamera untuk mematikan suapan kamera; tekan Buka Kamera semula apabila ingin mengimbas kad baharu.' }
      ]
    },
    {
      id: 'cetak-kad-ar',
      category: 'kad-ar',
      title: '12. Mencetak Kad AR & Muat Turun PDF A4',
      img: 'assets/manual/12_cetak_kad_ar.webp',
      callouts: [
        { x: 64, y: 38, text: 'Gunakan Cetak Kad Terpilih, Cetak Semua Kad, atau Muat Turun PDF A4.' },
        { x: 28, y: 74, text: 'Atau tekan Cetak Kad Ini pada mana-mana satu daripada 5 kad AR rasmi.' }
      ]
    },
    {
      id: 'makmal-eksplorasi-3d',
      category: 'sel3d',
      title: '13. Makmal Eksplorasi 3D Maya (Kad AR Muka 6 / Index 5)',
      img: 'assets/manual/13_makmal_eksplorasi_3d.webp',
      callouts: [
        { x: 12, y: 8, text: 'Imbas Kad AR Muka 6 (Index 5) dan tekan Mula Jelajah 3D untuk terus masuk makmal. Tekan Kembali ke Kotak ARSELNEL bila-bila masa.' },
        { x: 10, y: 86, text: 'Gunakan kayu ria (atau WASD di komputer) untuk berjalan ke 8 stesen organel, dan seret skrin atau guna giroskop untuk melihat sekeliling 360°.' },
        { x: 50, y: 45, text: 'Selesaikan semua 8 stesen organel untuk membuka Pintu Teras Sel dan memasuki Bilik Teras Sel bagi mengaktifkan Kristal Teras Sel.' }
      ]
    },
    {
      id: 'kuiz-stesen-organel',
      category: 'sel3d',
      title: '14. Kuiz Stesen Organel, Hantar Jawapan & Sambung Kemajuan',
      img: 'assets/manual/14_kuiz_stesen_organel.webp',
      callouts: [
        { x: 50, y: 32, text: 'Dekati dan ketik stesen untuk memutar model 3D organel, membaca nota KSSM dan mendengar penerangan.' },
        { x: 50, y: 80, text: 'Pilih jawapan anda (anda boleh menukar pilihan) sebelum menekan Hantar Jawapan. Kemajuan disimpan automatik untuk disambung semula atau Mulakan Semula dengan pengesahan.' }
      ]
    }
  ];

  const ACTIVE_MARKERS = [
    {
      index: 0,
      muka: '1. Video 01',
      title: 'Video Pembelajaran 01',
      img: 'assets/markers/marker-video-01.png',
      desc: 'Memainkan Video 01 (Sel Haiwan & Sel Tumbuhan) secara terus dalam Mod Fokus ARSELNEL TV.'
    },
    {
      index: 1,
      muka: '2. Nota',
      title: 'Nota Interaktif',
      img: 'assets/markers/marker-nota.png',
      desc: 'Membuka nota interaktif & PDF Bab 2 (21 halaman) dengan Saiz Bebas dan Mod Imersif.'
    },
    {
      index: 2,
      muka: '3. Video 02',
      title: 'Video Pembelajaran 02',
      img: 'assets/markers/marker-video-02.png',
      desc: 'Memainkan Video 02 (Lagu Sel Haiwan & Sel Tumbuhan) secara terus dalam Mod Fokus ARSELNEL TV.'
    },
    {
      index: 3,
      muka: '4. Sel Haiwan',
      title: 'Model 3D Sel Haiwan',
      img: 'assets/markers/marker-sel-haiwan.png',
      desc: 'Memunculkan model 3D Sel Haiwan dengan penunjuk biru dan info organel.'
    },
    {
      index: 4,
      muka: '5. Sel Tumbuhan',
      title: 'Model 3D Sel Tumbuhan',
      img: 'assets/markers/marker-sel-tumbuhan.png',
      desc: 'Memunculkan model 3D Sel Tumbuhan dengan kloroplas, dinding sel dan penunjuk hijau.'
    }
  ];

  let activeTab = 'interaktif';
  let activeManualFilter = 'all';
  let modalEl = null;
  let lightboxEl = null;

  function ensureModal() {
    if (modalEl) return modalEl;

    const backdrop = document.createElement('div');
    backdrop.id = 'kotak-panduan-modal';
    backdrop.className = 'kp-backdrop hidden';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Menu Panduan Kotak ARSelNel');

    backdrop.innerHTML = `
      <div class="kp-dialog">
        <header class="kp-header">
          <div class="kp-header-title-wrap">
            <span class="kp-kicker">PANDUAN PENGGUNA • SAINS TINGKATAN 1</span>
            <h2 class="kp-title">Panduan Kotak ARSelNel</h2>
          </div>
          <button type="button" class="kp-close-btn" id="kp-btn-close" aria-label="Tutup menu panduan">
            <span class="material-symbols-outlined">close</span>
          </button>
        </header>

        <nav class="kp-nav-tabs" role="tablist" aria-label="Pilihan panduan">
          <button type="button" class="kp-nav-tab is-active" role="tab" data-kp-tab="interaktif" id="kp-tab-interaktif" aria-selected="true">
            <span class="material-symbols-outlined" aria-hidden="true">interactive_space</span>
            <span>Panduan Interaktif</span>
          </button>
          <button type="button" class="kp-nav-tab" role="tab" data-kp-tab="bergambar" id="kp-tab-bergambar" aria-selected="false">
            <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
            <span>Panduan Bergambar</span>
          </button>
          <button type="button" class="kp-nav-tab" role="tab" data-kp-tab="kad-ar" id="kp-tab-kad-ar" aria-selected="false">
            <span class="material-symbols-outlined" aria-hidden="true">qr_code_2</span>
            <span>Panduan Kad AR</span>
          </button>
        </nav>

        <div class="kp-body" id="kp-body"></div>
      </div>
    `;

    document.body.appendChild(backdrop);
    modalEl = backdrop;

    // Lightbox for full-image viewing
    const lb = document.createElement('div');
    lb.id = 'kotak-panduan-lightbox';
    lb.className = 'kp-lightbox hidden';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-label', 'Paparan gambar penuh');
    lb.innerHTML = `
      <button type="button" class="kp-lightbox-close" id="kp-lightbox-close" aria-label="Tutup paparan penuh">
        <span class="material-symbols-outlined">close</span>
      </button>
      <img id="kp-lightbox-img" src="" alt="" />
      <div class="kp-lightbox-caption" id="kp-lightbox-caption"></div>
    `;
    document.body.appendChild(lb);
    lightboxEl = lb;

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeMenu();
    });
    backdrop.querySelector('#kp-btn-close').addEventListener('click', closeMenu);
    backdrop.querySelectorAll('.kp-nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-kp-tab')));
    });

    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.closest('#kp-lightbox-close')) {
        lb.classList.add('hidden');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (lightboxEl && !lightboxEl.classList.contains('hidden')) {
          lightboxEl.classList.add('hidden');
        } else if (modalEl && !modalEl.classList.contains('hidden')) {
          closeMenu();
        }
      }
    });

    return modalEl;
  }

  function renderInteractiveTab(body) {
    const tourMgr = global.ArselnelTour || global.__ARSELNEL_TOUR__;
    body.innerHTML = `
      <p class="kp-section-intro">
        Pilih bahagian panduan interaktif di bawah. Setiap panduan menyorot butang sebenar tanpa menjejaskan kamera, kunci pandangan atau modul aktif anda.
      </p>
      <div class="kp-tour-grid">
        ${INTERACTIVE_TOURS.map((t) => {
          const st = tourMgr && typeof tourMgr.getTourState === 'function' ? tourMgr.getTourState(t.id) : {};
          return `
            <button type="button" class="kp-tour-card" data-start-tour="${t.id}" style="--kp-accent:${t.accent};">
              <div class="kp-tour-card-top">
                <span class="kp-tour-badge">Bahagian ${t.code}</span>
                ${st.completed ? '<span class="kp-tour-done">✓ Selesai</span>' : ''}
              </div>
              <h3>${t.title}</h3>
              <p>${t.desc}</p>
              <span class="kp-tour-cta">
                <span>Mula Panduan</span>
                <span class="material-symbols-outlined" style="font-size:16px;">arrow_forward</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    body.querySelectorAll('[data-start-tour]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tourId = btn.getAttribute('data-start-tour');
        closeMenu();
        // Always launch Pre-Scan Interactive Demo Mode so students can see & try every control
        // without needing to scan a physical AR marker or open the camera first, then return to menu.
        if (global.KotakPanduanDemo && typeof global.KotakPanduanDemo.startDemo === 'function') {
          global.KotakPanduanDemo.startDemo(tourId, () => openMenu('interaktif'));
          return;
        }
        const mgr = global.ArselnelTour || global.__ARSELNEL_TOUR__;
        if (mgr && typeof mgr.startTour === 'function') {
          mgr.startTour(tourId, true);
        }
      });
    });
  }

  function renderVisualManualTab(body) {
    const filters = [
      { key: 'all', label: 'Semua (12)' },
      { key: 'asas', label: 'Asas & Kamera' },
      { key: 'video-nota', label: 'Video & Nota' },
      { key: 'imersif-pov', label: 'Imersif & POV' },
      { key: 'sel3d', label: 'Sel 3D & Pelbagai Modul' },
      { key: 'kad-ar', label: 'Cetak Kad AR' }
    ];

    const filtered = activeManualFilter === 'all'
      ? VISUAL_MANUAL_ITEMS
      : VISUAL_MANUAL_ITEMS.filter((item) => item.category === activeManualFilter);

    body.innerHTML = `
      <p class="kp-section-intro">
        Rujukan bergambar sebenar antaramuka terkini Kotak ARSelNel. Ketik mana-mana gambar untuk melihat paparan penuh.
      </p>
      <div class="kp-manual-filters" role="group" aria-label="Tapis bahagian panduan bergambar">
        ${filters.map((f) => `
          <button type="button" class="kp-filter-pill ${activeManualFilter === f.key ? 'is-active' : ''}" data-manual-filter="${f.key}">${f.label}</button>
        `).join('')}
      </div>
      <div class="kp-manual-list">
        ${filtered.map((item, idx) => `
          <details class="kp-manual-card" ${idx === 0 ? 'open' : ''}>
            <summary>
              <span>${item.title}</span>
              <span class="material-symbols-outlined" style="font-size:19px;color:#64748B;">expand_more</span>
            </summary>
            <div class="kp-manual-content">
              <div class="kp-annotated-wrap" data-zoom-img="${item.img}" data-zoom-title="${item.title}">
                <img src="${item.img}" alt="${item.title}" loading="lazy" decoding="async" />
                ${item.callouts.map((c, cIdx) => `
                  <span class="kp-callout-dot" style="left:${c.x}%;top:${c.y}%;" aria-hidden="true">${cIdx + 1}</span>
                `).join('')}
                <span class="kp-zoom-hint">
                  <span class="material-symbols-outlined" style="font-size:14px;">zoom_in</span>
                  <span>Besarkan</span>
                </span>
              </div>
              <ol class="kp-callout-legend">
                ${item.callouts.map((c, cIdx) => `
                  <li>
                    <span class="kp-legend-num">${cIdx + 1}</span>
                    <span>${c.text}</span>
                  </li>
                `).join('')}
              </ol>
            </div>
          </details>
        `).join('')}
      </div>
    `;

    body.querySelectorAll('[data-manual-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeManualFilter = btn.getAttribute('data-manual-filter');
        renderVisualManualTab(body);
      });
    });

    body.querySelectorAll('[data-zoom-img]').forEach((wrap) => {
      wrap.addEventListener('click', () => {
        const src = wrap.getAttribute('data-zoom-img');
        const cap = wrap.getAttribute('data-zoom-title');
        if (lightboxEl) {
          lightboxEl.querySelector('#kp-lightbox-img').src = src;
          lightboxEl.querySelector('#kp-lightbox-img').alt = cap;
          lightboxEl.querySelector('#kp-lightbox-caption').textContent = cap;
          lightboxEl.classList.remove('hidden');
        }
      });
    });
  }

  function renderMarkersTab(body) {
    body.innerHTML = `
      <p class="kp-section-intro">
        Kotak ARSelNel menggunakan <strong>5 kad marker rasmi MindAR</strong>. Gunakan kad asal yang dicetak pada kertas A4 (100% Actual Size) pada jarak 20–40 cm dalam pencahayaan terang.
      </p>
      <div class="kp-marker-actions">
        <a href="marker-print.html" target="_blank" rel="noopener" class="kp-action-btn kp-action-btn-primary" id="kp-btn-open-print-page">
          <span class="material-symbols-outlined" style="font-size:18px;">print</span>
          <span>Cetak Kad AR (A4)</span>
        </a>
        <a href="assets/Kad_AR_Kotak_ARSELNEL_Rasmi.pdf" download="Kad_AR_Kotak_ARSELNEL_Rasmi.pdf" class="kp-action-btn kp-action-btn-secondary" id="kp-btn-download-official-pdf">
          <span class="material-symbols-outlined" style="font-size:18px;">download</span>
          <span>Muat Turun PDF Rasmi (5 Kad)</span>
        </a>
      </div>
      <div class="kp-marker-grid">
        ${ACTIVE_MARKERS.map((m) => `
          <div class="kp-marker-card" data-marker-index="${m.index}">
            <img src="${m.img}" alt="${m.muka}: ${m.title}" loading="lazy" decoding="async" />
            <div class="kp-marker-info">
              <span class="kp-marker-index">Index ${m.index} • ${m.muka}</span>
              <h4>${m.title}</h4>
              <p>${m.desc}</p>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function switchTab(tabKey) {
    activeTab = tabKey || 'interaktif';
    const el = ensureModal();
    el.querySelectorAll('.kp-nav-tab').forEach((btn) => {
      const isMatch = btn.getAttribute('data-kp-tab') === activeTab;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
    const body = el.querySelector('#kp-body');
    if (activeTab === 'interaktif') renderInteractiveTab(body);
    else if (activeTab === 'bergambar') renderVisualManualTab(body);
    else renderMarkersTab(body);
  }

  function openMenu(initialTab = 'interaktif') {
    const tourMgr = global.ArselnelTour || global.__ARSELNEL_TOUR__;
    if (tourMgr && typeof tourMgr.closeTour === 'function') {
      tourMgr.closeTour();
    }
    const povGuide = document.getElementById('ar-pov-interactive-guide');
    if (povGuide) povGuide.classList.add('hidden');
    const el = ensureModal();
    el.classList.remove('hidden');
    switchTab(initialTab);
  }

  function closeMenu() {
    if (modalEl) modalEl.classList.add('hidden');
    if (lightboxEl) lightboxEl.classList.add('hidden');
  }

  function init() {
    const btn = document.getElementById('btn-open-user-guide');
    if (btn) {
      // Remove legacy direct-tour attribute so clicking Panduan opens the 3-option Panduan Menu
      btn.removeAttribute('data-ars-tour');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openMenu('interaktif');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.KotakPanduan = {
    INTERACTIVE_TOURS,
    VISUAL_MANUAL_ITEMS,
    ACTIVE_MARKERS,
    openMenu,
    closeMenu,
    switchTab
  };
})(window);
