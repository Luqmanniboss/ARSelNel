/**
 * ARSelNel Phase 5.2.8.6 — Complete CellQuest 3D Interactive Guide Hub
 *
 * - Replaces the brief 1-track Page Guide trigger on CellQuest 3D with a structured
 *   4-category Interactive Guide Hub (A. Asas CellQuest, B. Exploded View,
 *   C. Terokai Organel, D. Living Cell + Panduan Lengkap A-D).
 * - Uses real Phase 5.2.8.5 WebP screenshots with tap-to-zoom Lightbox.
 * - Launches Contextual Interactive Guided Tours that NEVER point at hidden elements
 *   and NEVER mutate/reset the user's 3D camera, zoom, exploded %, selected organelle,
 *   or Living Cell animation state.
 * - 100% live BM / EN bilingual via ArselnelI18n without page reload.
 * - Strictly scoped to CellQuest 3D — zero changes to Kotak ARSelNel, GLB, or SQL.
 */
(function (global) {
  'use strict';

  const IMG_BASE = '../assets/manual/cellquest_guide/';
  const VID_BASE = '../assets/manual/videos/';

  const MICRO_VIDEOS = {
    basics: {
      file: 'cq_01_rotate_zoom.mp4',
      poster: 'cq_01_rotate_zoom_poster.webp',
      dur: '0:10',
      ms: { title: 'Video Mikro: Putar 360° & Zum Model 3D', desc: 'Tonton cara menyeret untuk memusing model sel dan mengezum masuk/keluar.' },
      en: { title: 'Micro Video: Rotate 360° & Zoom 3D Model', desc: 'Watch how to drag to rotate the 3D cell model and zoom in or out smoothly.' },
      cues: [
        { from: 0, to: 2, ms: 'Lihat model 3D Sel Haiwan pada pentas interaktif.', en: 'View the 3D Animal Cell model on the interactive stage.' },
        { from: 2, to: 5, ms: 'Seret untuk memusing model 360°.', en: 'Drag smoothly to rotate the 3D model 360°.' },
        { from: 5, to: 8, ms: 'Zum masuk dan keluar untuk melihat lebih dekat.', en: 'Zoom in and out to see organelles up close.' },
        { from: 8, to: 11, ms: 'Sudut pandangan 3D sedia untuk diterokai.', en: 'Your 3D view is ready to explore.' }
      ]
    },
    exploded: {
      file: 'cq_02_exploded_view.mp4',
      poster: 'cq_02_exploded_view_poster.webp',
      dur: '0:10',
      ms: { title: 'Video Mikro: Exploded View 0%–100%', desc: 'Tonton cara menyeret slider Exploded View untuk memisahkan organel dari 0% hingga 100%.' },
      en: { title: 'Micro Video: Exploded View 0%–100%', desc: 'Watch how to drag the Exploded View slider to separate organelles from 0% to 100%.' },
      cues: [
        { from: 0, to: 2, ms: 'Model sel bermula dalam keadaan normal (0%).', en: 'The cell model starts in Normal View (0%).' },
        { from: 2, to: 4, ms: 'Cari slider Exploded View di bawah model 3D.', en: 'Locate the Exploded View slider below the 3D model.' },
        { from: 4, to: 8, ms: 'Gerakkan slider untuk memisahkan organel (0% → 100%).', en: 'Drag the slider to separate organelles (0% → 100%).' },
        { from: 8, to: 11, ms: 'Semua organel dipisahkan dengan label dinamik yang jelas.', en: 'All organelles are clearly separated with dynamic labels.' }
      ]
    },
    inspect: {
      file: 'cq_03_explore_organelle.mp4',
      poster: 'cq_03_explore_organelle_poster.webp',
      dur: '0:10',
      ms: { title: 'Video Mikro: Pilih & Terokai Organel 360°', desc: 'Tonton cara memilih Nukleus, menekan Terokai Organel dan melihat struktur dalaman.' },
      en: { title: 'Micro Video: Select & Explore Organelle 360°', desc: 'Watch how to select the Nucleus, press Explore Organelle, and inspect internal detail.' },
      cues: [
        { from: 0, to: 2, ms: 'Lihat model sel dan senarai organel di sebelah kanan.', en: 'View the cell model and organelle list on the right.' },
        { from: 2, to: 4, ms: 'Pilih organel — contohnya Nukleus.', en: 'Select an organelle — for example, the Nucleus.' },
        { from: 4, to: 6, ms: 'Tekan butang Terokai Organel.', en: 'Press the Explore Organelle button.' },
        { from: 6, to: 8, ms: 'Model organel individu difokuskan secara dekat.', en: 'The individual organelle is framed up close.' },
        { from: 8, to: 11, ms: 'Perhatikan struktur dalaman keratan rentas dengan jelas.', en: 'Inspect the internal cross-section detail clearly.' }
      ]
    },
    living: {
      file: 'cq_04_living_cell.mp4',
      poster: 'cq_04_living_cell_poster.webp',
      dur: '0:10',
      ms: { title: 'Video Mikro: Living Cell & Animasi Fungsi', desc: 'Tonton cara menekan Lihat Fungsi dan menggunakan butang Seterusnya untuk melihat fungsi organel.' },
      en: { title: 'Micro Video: Living Cell Functional Animation', desc: 'Watch how to press See Function and use Next to step through organelle functions.' },
      cues: [
        { from: 0, to: 2, ms: 'Organel sedang difokuskan pada Panel Fokus Organel.', en: 'The organelle is focused in the Organelle Focus panel.' },
        { from: 2, to: 4, ms: 'Tekan butang Lihat Fungsi untuk memulakan Living Cell.', en: 'Press See Function to launch Living Cell.' },
        { from: 4, to: 8, ms: 'Lihat bagaimana organel berfungsi dan tekan Seterusnya.', en: 'Watch how the organelle works and press Next.' },
        { from: 8, to: 11, ms: 'Baca penerangan langkah dan perhatikan label serta anak panah 3D.', en: 'Read the step explanation and follow the 3D labels and arrows.' }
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

  const GUIDE_COPY = {
    ms: {
      modalTitle: 'Panduan Lengkap CellQuest 3D',
      modalSub: 'Pilih topik panduan atau mulakan jelajah interaktif mengikut keadaan paparan anda.',
      chooserTitle: 'Pilih Kaedah Panduan CellQuest 3D',
      chooserSub: 'Gunakan Jelajah Interaktif terus pada halaman atau buka Panduan Lengkap bergambar & video mikro.',
      choiceATitle: 'A. Jelajah Interaktif',
      choiceABadge: 'SPOTLIGHT HALAMAN',
      choiceADesc: 'Panduan spotlight terus pada elemen sebenar halaman CellQuest (seperti Dashboard) — lengkap dengan langkah, Seterusnya, Kembali, Langkau & Jangan tunjuk lagi.',
      choiceABtn: '🎯 Mula Jelajah Interaktif',
      choiceBTitle: 'B. Panduan Lengkap',
      choiceBBadge: 'BERGAMBAR & VIDEO MIKRO',
      choiceBDesc: 'Panduan tersusun 5 tab (Asas, Exploded View, Terokai Organel, Living Cell, Panduan Lengkap) beserta tangkapan skrin sebenar & 4 video demonstrasi mikro (< 10 saat).',
      choiceBBtn: '📖 Buka Panduan Lengkap',
      vidPlay: '▶ Main',
      vidPause: '❚❚ Jeda',
      vidReplay: '↺ Ulang',
      vidFull: '⛶ Skrin Penuh',
      vidBadge: 'VIDEO MIKRO',
      closeAria: 'Tutup Panduan CellQuest 3D',
      closeBtn: 'Tutup',
      zoomHint: 'Ketik gambar untuk besarkan',
      dontShow: 'Jangan papar panduan automatik lagi pada halaman ini',
      startTourBtn: '🎯 Mula Jelajah Interaktif',
      startFullTourBtn: '✨ Mula Jelajah Lengkap',
      tabs: {
        basics: 'A. Asas CellQuest',
        exploded: 'B. Exploded View',
        inspect: 'C. Terokai Organel',
        living: 'D. Living Cell',
        all: 'Panduan Lengkap'
      },
      ctxReady: 'Elemen aktif dikesan — jelajah akan menyorot kawalan sebenar di skrin.',
      ctxNotOpen: 'Tip: Jika mod belum dibuka, jelajah akan memaparkan arahan langkah membuka tanpa mengubah kedudukan model 3D anda.',
      sections: {
        basics: {
          badge: 'KATEGORI A • ASAS',
          title: 'Asas Penerokaan CellQuest 3D',
          intro: 'Kenali cara mengawal model 3D Sel Haiwan dan Sel Tumbuhan dengan mudah di komputer mahupun telefon pintar.',
          tourId: 'cellquest_basics',
          cards: [
            {
              num: '1',
              title: 'Pilih Sel Haiwan atau Sel Tumbuhan',
              body: 'Gunakan tab "🐾 Sel Haiwan" dan "🌿 Sel Tumbuhan" di bahagian atas pentas 3D untuk bertukar model dengan satu ketikan. Perhatikan kehadiran Dinding Sel tegar, Kloroplas dan Vakuol pusat besar pada Sel Tumbuhan.',
              imgs: [
                { src: '01_animal_overview.webp', cap: 'Model 3D Sel Haiwan & panel Kenali Struktur Sel' },
                { src: '02_plant_overview.webp', cap: 'Model 3D Sel Tumbuhan (Dinding sel, Kloroplas, Vakuol)' }
              ]
            },
            {
              num: '2',
              title: 'Kawalan Kamera: Komputer vs Telefon Pintar',
              body: 'Model 3D boleh diputar 360°, dizum dan dianjak tanpa had.',
              compare: {
                desktopTitle: '💻 Komputer / Laptop',
                desktopItems: [
                  'Pusing 360°: Klik kiri & seret pada model 3D',
                  'Zum Masuk / Keluar: Pusing roda tetikus (scroll)',
                  'Anjak (Pan): Klik kanan & seret pada pentas 3D',
                  'Reset Pandangan: Tekan butang "⟳ Tetapkan semula"'
                ],
                mobileTitle: '📱 Telefon Pintar / Tablet',
                mobileItems: [
                  'Pusing 360°: Seret dengan 1 jari pada model 3D',
                  'Zum Masuk / Keluar: Cubit (pinch) dengan 2 jari',
                  'Anjak (Pan): Seret menggunakan 2 jari serentak',
                  'Reset Pandangan: Ketik butang "⟳ Tetapkan semula"'
                ]
              }
            },
            {
              num: '3',
              title: 'Pilih Organel & Bezakan Struktur Utama KSSM vs Tambahan',
              body: 'Anda boleh memilih organel dengan dua cara: (1) ketik terus pada model 3D atau label terapung, atau (2) pilih daripada senarai pada panel "Kenali Struktur Sel" di sebelah kanan (atau di bawah pada telefon).',
              bullets: [
                'Struktur utama KSSM: Organel teras sukatan Sains Tingkatan 1 (Nukleus, Mitokondrion, Membran sel, Sitoplasma, dan tambahan Dinding sel, Kloroplas, Vakuol bagi sel tumbuhan).',
                'Struktur tambahan: Organel pengayaan untuk penerokaan lanjut biologi sel (Jasad Golgi, Retikulum endoplasma, Lisosom, Sentriol).'
              ],
              imgs: [{ src: '10_mobile_view.webp', cap: 'Paparan responsif pada telefon pintar (model di atas, panel penerangan di bawah)' }]
            }
          ]
        },
        exploded: {
          badge: 'KATEGORI B • EXPLODED VIEW',
          title: 'Panduan Exploded View (Pisahkan Organel)',
          intro: 'Pisahkan organel secara berlapis dari 0% hingga 100% supaya struktur dalaman mudah dilihat dan dipilih.',
          tourId: 'cellquest_exploded',
          eduNote: 'Nota Pendidikan: Pemisahan organel ialah visualisasi pendidikan sahaja — dalam sel hidup sebenar, semua organel kekal berada di dalam sitoplasma.',
          cards: [
            {
              num: '1',
              title: 'Buka Panel & Laraskan Slider 0% – 100%',
              body: 'Bar EXPLODED VIEW terletak tepat di bawah pentas model 3D. Ketik ikon ▾ / ▴ untuk membuka atau melipat panel, dan ketik ikon "?" untuk panduan ringkas. Seret pelungsur dari 0% (cantum) ke 100% (terpisah penuh) — label dinamik akan sentiasa mengekori setiap organel.',
              imgs: [
                { src: '03_exploded_0.webp', cap: '0% — Paparan Normal (organel bercantum dalam sel)' },
                { src: '04_exploded_50.webp', cap: '50% — Pemisahan Sederhana (organel mula merebak)' },
                { src: '05_exploded_100.webp', cap: '100% — Pemisahan Penuh dengan label dinamik' }
              ]
            },
            {
              num: '2',
              title: 'Fungsi Setiap Butang Exploded View',
              body: 'Semua butang kawalan sebenar dalam bar Exploded View:',
              controlsGrid: [
                { btn: 'Pisahkan Organel', desc: 'Memisahkan semua organel secara lancar ke tahap 100%.' },
                { btn: 'Cantumkan Semula', desc: 'Mengembalikan semua organel ke kedudukan asal (0% Paparan Normal).' },
                { btn: 'Fokus Organel', desc: 'Mendekatkan kamera terus ke organel yang sedang dipilih.' },
                { btn: 'Muatkan Semua', desc: 'Melaraskan kamera supaya keseluruhan sel (termasuk organel terpisah) muat dalam skrin.' },
                { btn: 'Reset Pandangan', desc: 'Mengembalikan sudut kamera asal tanpa mengubah peratus pemisahan semasa.' },
                { btn: 'Papar / Sembunyi Label', desc: 'Menghidupkan atau menyembunyikan label terapung organel pada model.' },
                { btn: '? & ▾ / ▴', desc: 'Membuka tip pantas dan melipat/mengembangkan bar Exploded View.' }
              ]
            }
          ]
        },
        inspect: {
          badge: 'KATEGORI C • TEROKAI ORGANEL',
          title: 'Panduan Terokai Organel (Fokus Individu 360°)',
          intro: 'Periksa setiap organel secara dekat di pusat skrin termasuk pandangan keratan rentas dalaman.',
          tourId: 'cellquest_inspect',
          cards: [
            {
              num: '1',
              title: '7 Langkah Sebenar Menerokai Organel Secara Individu',
              stepsList: [
                'Pilih organel pada model 3D atau daripada senarai di panel "Kenali Struktur Sel".',
                'Baca nama organel, penerangan fungsi dan fakta sains pada panel maklumat.',
                'Tekan butang "🔬 Terokai Organel" di bawah kotak fakta.',
                'Model organel akan dibesarkan secara automatik di tengah pentas 3D untuk fokus penuh.',
                'Perhatikan struktur dalaman (seperti krista Mitokondrion, grana Kloroplas dan nukleolus Nukleus). Jika organel mempunyai dua varian model, gunakan butang "Keratan Rentas / Pandangan Luar".',
                'Gunakan kawalan Zum (− / ＋), Putaran (⟲ / ⟳) dan Reset (↺) atau seret terus pada model.',
                'Tekan butang "✨ Lihat Fungsi" pada Panel Fokus Organel untuk memulakan animasi Living Cell.'
              ],
              imgs: [
                { src: '06_select_explore_btn.webp', cap: 'Langkah 1–3: Pilih organel & tekan butang 🔬 Terokai Organel' },
                { src: '07_individual_organelle_focus.webp', cap: 'Langkah 4–6: Fokus individu 360° dengan struktur dalaman jelas' }
              ]
            }
          ]
        },
        living: {
          badge: 'KATEGORI D • LIVING CELL',
          title: 'Panduan Living Cell (11 Organel • 46 Langkah)',
          intro: 'Fahami bagaimana setiap organel menjalankan fungsinya melalui simulasi animasi 3D berpandu langkah demi langkah dalam BM & EN.',
          tourId: 'cellquest_living',
          eduNote: 'DSKP Tingkatan 1 vs Pengetahuan Tambahan: Penerangan utama selaras dengan sukatan Sains Tingkatan 1 KSSM/DLP, manakala ruangan "Pengetahuan Tambahan" menyediakan pengayaan konsep tanpa membebankan asas murid.',
          cards: [
            {
              num: '1',
              title: '7 Contoh Visual Animasi Living Cell (Terkini)',
              body: 'Living Cell merangkumi kesemua 11 organel (46 langkah berpandu). Antara contoh utama:',
              bullets: [
                'Nukleus: Kawalan aktiviti sel dan penyampaian maklumat genetik (DNA → utusan mRNA, dengan spiral DNA 3D).',
                'Mitokondrion: Respirasi sel aerob dan penghasilan tenaga ATP (gelombang tenaga emas pada krista).',
                'Kloroplas: Fotosintesis menyerap tenaga cahaya matahari (alur sinar cahaya + grana & tilakoid).',
                'Membran sel: Mengawal pergerakan bahan masuk dan keluar secara separa telap.',
                'Vakuol: Penyimpanan air dan pengekalan tekanan turgor sel tumbuhan.',
                'Dinding sel: Rangka heksagon selulosa hijau yang memberi sokongan dan mengekalkan bentuk tetap (melawan tekanan dalaman).',
                'Jasad Golgi (Struktur Tambahan): Pengubahsuaian, pengisihan dan pembungkusan protein melalui vesikel.'
              ],
              imgs: [{ src: '08_living_cell_wall_running.webp', cap: 'Visual terkini Dinding Sel Living Cell (rangka heksagon hijau & anak panah sokongan)' }]
            },
            {
              num: '2',
              title: 'Maksud Elemen Visual Konseptual dalam Animasi',
              bullets: [
                'Label Terapung: Menamakan bahan atau proses sebenar (contoh: DNA, ATP, H₂O, CO₂, Rintangan Sokongan).',
                'Anak Panah 3D Bergerak: Menunjukkan arah pergerakan bahan atau arah daya saintifik.',
                'Partikel & Vesikel: Mewakili molekul, titisan air atau vesikel protein yang sedang bergerak.',
                'Highlight & Rangka Struktur: Menyerlahkan bahagian organel yang sedang diterangkan (visualisasi konseptual pendidikan).'
              ]
            },
            {
              num: '3',
              title: 'Penerangan Lengkap Semua 11 Butang & Panel Living Cell',
              body: 'Panel Fokus Organel memaparkan Tajuk Proses Saintifik, Nombor Langkah (contoh: 3/4), Progress Bar kemajuan, Penerangan Langkah dan kotak Pengetahuan Tambahan:',
              imgs: [{ src: '09_living_cell_controls.webp', cap: 'Panel Fokus Organel dengan kesemua 11 butang kawalan animasi & kamera' }],
              controlsGrid: [
                { btn: '← Sebelum', desc: 'Kembali ke langkah animasi sebelumnya.' },
                { btn: 'Seterusnya →', desc: 'Maju ke langkah animasi seterusnya (butang utama).' },
                { btn: 'Berpandu / Auto', desc: 'Tukar antara Mod Berpandu (kawal sendiri — lalai) atau Mod Auto (langkah bertukar automatik).' },
                { btn: '❚❚ Jeda / ▶ Main', desc: 'Hentikan sebentar atau sambung semula pergerakan animasi.' },
                { btn: '🔊 Audio', desc: 'Membaca penerangan langkah semasa secara suara (BM/EN).' },
                { btn: '↺ Ulang', desc: 'Memulakan semula animasi daripada Langkah 1.' },
                { btn: '✕ Keluar', desc: 'Menutup animasi Living Cell dan kembali ke paparan Terokai Organel.' },
                { btn: '− / ＋ (Zum)', desc: 'Mengezum keluar atau masuk ke arah organel yang sedang difokuskan.' },
                { btn: '⟲ / ⟳ (Putaran)', desc: 'Memutar sudut pandangan organel ke kiri atau ke kanan.' },
                { btn: '↺ Reset', desc: 'Mengembalikan kedudukan kamera organel ke sudut fokus optimum asal.' },
                { btn: '← Kembali ke Sel', desc: 'Keluar daripada fokus organel individu dan kembali ke keseluruhan sel.' }
              ]
            }
          ]
        }
      }
    },
    en: {
      modalTitle: 'Complete CellQuest 3D Guide',
      modalSub: 'Choose a guide topic or start a contextual interactive tour matching your current view.',
      chooserTitle: 'Choose CellQuest 3D Guide Mode',
      chooserSub: 'Start the live Spotlight Interactive Tour or open the Complete Guide with screenshots & micro videos.',
      choiceATitle: 'A. Interactive Tour',
      choiceABadge: 'PAGE SPOTLIGHT',
      choiceADesc: 'Live spotlight guide directly on CellQuest page controls (same as Dashboard) — with step progress, Next, Back, Skip & Don\'t show again.',
      choiceABtn: '🎯 Start Interactive Tour',
      choiceBTitle: 'B. Complete Guide',
      choiceBBadge: 'VISUAL & MICRO VIDEOS',
      choiceBDesc: '5-tab illustrated guide (Basics, Exploded View, Explore Organelle, Living Cell, Complete Guide) with real screenshots & 4 micro video demos (< 10s).',
      choiceBBtn: '📖 Open Complete Guide',
      vidPlay: '▶ Play',
      vidPause: '❚❚ Pause',
      vidReplay: '↺ Replay',
      vidFull: '⛶ Fullscreen',
      vidBadge: 'MICRO VIDEO',
      closeAria: 'Close CellQuest 3D Guide',
      closeBtn: 'Close',
      zoomHint: 'Tap image to zoom',
      dontShow: "Don't show automatic tour again on this page",
      startTourBtn: '🎯 Start Interactive Tour',
      startFullTourBtn: '✨ Start Full Tour',
      tabs: {
        basics: 'A. CellQuest Basics',
        exploded: 'B. Exploded View',
        inspect: 'C. Explore Organelle',
        living: 'D. Living Cell',
        all: 'Complete Guide'
      },
      ctxReady: 'Active UI detected — the tour will spotlight live controls on your screen.',
      ctxNotOpen: 'Tip: If a mode is not open yet, the tour shows a visual instruction on how to open it without changing your 3D model state.',
      sections: {
        basics: {
          badge: 'CATEGORY A • BASICS',
          title: 'CellQuest 3D Exploration Basics',
          intro: 'Learn how to control the 3D Animal Cell and Plant Cell models effortlessly on both computer and smartphone.',
          tourId: 'cellquest_basics',
          cards: [
            {
              num: '1',
              title: 'Switch Between Animal Cell and Plant Cell',
              body: 'Use the "🐾 Animal Cell" and "🌿 Plant Cell" tabs above the 3D stage to switch models in one tap. Notice the rigid Cell Wall, Chloroplasts, and large central Vacuole in the Plant Cell.',
              imgs: [
                { src: '01_animal_overview.webp', cap: '3D Animal Cell & Explore Cell Structure panel' },
                { src: '02_plant_overview.webp', cap: '3D Plant Cell (Cell Wall, Chloroplast, Vacuole)' }
              ]
            },
            {
              num: '2',
              title: 'Camera Controls: Computer vs Smartphone',
              body: 'Rotate 360°, zoom, and pan the 3D model freely.',
              compare: {
                desktopTitle: '💻 Computer / Laptop',
                desktopItems: [
                  'Rotate 360°: Left-click and drag on the 3D model',
                  'Zoom In / Out: Scroll the mouse wheel',
                  'Pan / Move: Right-click and drag on the 3D stage',
                  'Reset View: Click "⟳ Reset view"'
                ],
                mobileTitle: '📱 Smartphone / Tablet',
                mobileItems: [
                  'Rotate 360°: Drag with 1 finger on the 3D model',
                  'Zoom In / Out: Pinch in or out with 2 fingers',
                  'Pan / Move: Drag with 2 fingers together',
                  'Reset View: Tap "⟳ Reset view"'
                ]
              }
            },
            {
              num: '3',
              title: 'Select Organelles & KSSM Core vs Additional Structures',
              body: 'Select any organelle in two ways: (1) tap directly on the 3D model or floating label, or (2) pick it from the "Explore Cell Structure" list on the right (or below on phones).',
              bullets: [
                'KSSM Core Structures: Form 1 Science syllabus organelles (Nucleus, Mitochondrion, Cell membrane, Cytoplasm, plus Cell wall, Chloroplast, Vacuole in plant cells).',
                'Additional Structures: Enrichment organelles for deeper cell biology exploration (Golgi apparatus, Endoplasmic reticulum, Lysosome, Centrioles).'
              ],
              imgs: [{ src: '10_mobile_view.webp', cap: 'Responsive smartphone layout (3D model on top, info panel below)' }]
            }
          ]
        },
        exploded: {
          badge: 'CATEGORY B • EXPLODED VIEW',
          title: 'Exploded View Guide (Separate Organelles)',
          intro: 'Separate organelles cleanly from 0% to 100% so internal structures are easy to see and select.',
          tourId: 'cellquest_exploded',
          eduNote: 'Educational Note: Separating organelles is an educational visualisation — in a real living cell, all organelles remain inside the cytoplasm.',
          cards: [
            {
              num: '1',
              title: 'Open the Bar & Drag the 0% – 100% Slider',
              body: 'The EXPLODED VIEW bar sits directly below the 3D stage. Tap ▾ / ▴ to expand or collapse it, and "?" for a quick guide. Drag the slider from 0% (normal) to 100% (fully separated) — dynamic labels automatically follow each organelle.',
              imgs: [
                { src: '03_exploded_0.webp', cap: '0% — Normal View (organelles assembled inside cell)' },
                { src: '04_exploded_50.webp', cap: '50% — Partial Separation' },
                { src: '05_exploded_100.webp', cap: '100% — Full Separation with dynamic labels' }
              ]
            },
            {
              num: '2',
              title: 'What Every Exploded View Button Does',
              body: 'Actual controls available inside the Exploded View bar:',
              controlsGrid: [
                { btn: 'Explode Cell', desc: 'Smoothly separates all organelles to 100%.' },
                { btn: 'Reassemble Cell', desc: 'Returns all organelles back to 0% Normal View.' },
                { btn: 'Focus Organelle', desc: 'Smoothly aims the camera at the currently selected organelle.' },
                { btn: 'Fit All', desc: 'Frames the entire cell (including separated organelles) inside the viewport.' },
                { btn: 'Reset View', desc: 'Restores the default camera angle without resetting separation %.' },
                { btn: 'Show / Hide Labels', desc: 'Toggles floating organelle labels on or off.' },
                { btn: '? & ▾ / ▴', desc: 'Opens the quick tip and collapses/expands the Exploded View bar.' }
              ]
            }
          ]
        },
        inspect: {
          badge: 'CATEGORY C • EXPLORE ORGANELLE',
          title: 'Explore Organelle Guide (Individual 360° Focus)',
          intro: 'Inspect each organelle up close at screen centre, including internal cross-section detail.',
          tourId: 'cellquest_inspect',
          cards: [
            {
              num: '1',
              title: '7 Steps to Inspect an Organelle Individually',
              stepsList: [
                'Select an organelle on the 3D model or in the "Explore Cell Structure" list.',
                'Read its structure description and science fact in the info panel.',
                'Tap "🔬 Explore Organelle" below the fact box.',
                'The selected organelle frames up close in the centre of the 3D stage.',
                'Inspect internal structures (Mitochondrion cristae, Chloroplast grana, Nucleus nucleolus). Where both model variants exist, switch with "Cross-section / Exterior View".',
                'Use Zoom (− / ＋), Rotate (⟲ / ⟳), and Reset (↺), or drag directly on the model.',
                'Tap "✨ See Function" in the Organelle Focus panel to launch Living Cell animations.'
              ],
              imgs: [
                { src: '06_select_explore_btn.webp', cap: 'Steps 1–3: Select an organelle & press 🔬 Explore Organelle' },
                { src: '07_individual_organelle_focus.webp', cap: 'Steps 4–6: Individual 360° focus showing internal cristae detail' }
              ]
            }
          ]
        },
        living: {
          badge: 'CATEGORY D • LIVING CELL',
          title: 'Living Cell Guide (11 Organelles • 46 Steps)',
          intro: 'Watch how every organelle performs its biological function through step-by-step guided 3D animations in BM & EN.',
          tourId: 'cellquest_living',
          eduNote: 'Form 1 Core vs Additional Knowledge: Core explanations follow the Form 1 KSSM/DLP syllabus, while the "Additional Knowledge" box provides optional enrichment.',
          cards: [
            {
              num: '1',
              title: '7 Real Living Cell Visual Examples (Latest)',
              body: 'Living Cell covers all 11 organelles (46 guided steps). Key examples:',
              bullets: [
                'Nucleus: Controls cell activities via genetic information (DNA → mRNA messenger, with 3D DNA helix).',
                'Mitochondrion: Aerobic cellular respiration producing ATP energy (golden energy waves on cristae).',
                'Chloroplast: Photosynthesis absorbing sunlight energy (sunbeam rays + grana & thylakoids).',
                'Cell membrane: Selectively controls substances entering and leaving the cell.',
                'Vacuole: Stores water and maintains plant cell turgor pressure.',
                'Cell wall: Rigid emerald hexagonal cellulose framework providing support and fixed shape against internal pressure.',
                'Golgi apparatus (Additional Structure): Modifies, sorts, and packages proteins in vesicles.'
              ],
              imgs: [{ src: '08_living_cell_wall_running.webp', cap: 'Latest Cell Wall Living Cell animation (hexagonal cellulose frame & support arrows)' }]
            },
            {
              num: '2',
              title: 'Understanding Conceptual Visual Elements',
              bullets: [
                'Floating Labels: Name the real substances or processes (e.g., DNA, ATP, H₂O, CO₂, Structural Support).',
                'Moving 3D Arrows: Show substance transport direction or scientific force vectors.',
                'Particles & Vesicles: Represent moving molecules, water droplets, or protein vesicles.',
                'Highlights & Structural Outlines: Emphasise the active organelle region (educational conceptual visualisation).'
              ]
            },
            {
              num: '3',
              title: 'Complete Guide to All 11 Living Cell & Focus Controls',
              body: 'The Organelle Focus panel displays the Scientific Process Title, Step Counter (e.g., 3/4), Progress Bar, Step Explanation, and Additional Knowledge box:',
              imgs: [{ src: '09_living_cell_controls.webp', cap: 'Organelle Focus panel with all 11 animation & camera controls' }],
              controlsGrid: [
                { btn: '← Prev', desc: 'Go back to the previous animation step.' },
                { btn: 'Next →', desc: 'Advance to the next guided step (primary action).' },
                { btn: 'Guided / Auto', desc: 'Switch between Guided Mode (self-paced default) and Auto Mode (auto-advances).' },
                { btn: '❚❚ Pause / ▶ Play', desc: 'Pause or resume the 3D animation.' },
                { btn: '🔊 Audio', desc: 'Reads the current step aloud in BM or EN.' },
                { btn: '↺ Replay', desc: 'Restart the animation from Step 1.' },
                { btn: '✕ Exit', desc: 'Close Living Cell animation and return to Organelle Focus.' },
                { btn: '− / ＋ (Zoom)', desc: 'Zoom out or zoom closer to the focused organelle.' },
                { btn: '⟲ / ⟳ (Rotate)', desc: 'Rotate the organelle view left or right.' },
                { btn: '↺ Reset', desc: 'Return camera to the optimal default organelle framing.' },
                { btn: '← Back to Cell', desc: 'Exit individual organelle focus and return to the whole cell.' }
              ]
            }
          ]
        }
      }
    }
  };

  function injectStyles() {
    if (document.getElementById('cq-guide-hub-css')) return;
    const style = document.createElement('style');
    style.id = 'cq-guide-hub-css';
    style.textContent = `
      .cq-gh-backdrop{position:fixed;inset:0;z-index:11500;display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:rgba(15,23,42,.68);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}
      .cq-gh-backdrop[hidden]{display:none!important}
      .cq-gh-modal{width:min(960px,100%);max-height:min(90dvh,860px);display:flex;flex-direction:column;background:#ffffff;color:#0f172a;border-radius:24px;border:1.5px solid rgba(139,92,246,.32);box-shadow:0 24px 64px rgba(15,23,42,.38);overflow:hidden;font-family:'Nunito','Inter',system-ui,sans-serif;box-sizing:border-box}
      .cq-gh-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:linear-gradient(120deg,#4c1d95 0%,#6d28d9 52%,#0891b2 100%);color:#fff;flex-shrink:0}
      .cq-gh-head-copy h2{margin:0;font-size:19px;font-weight:900;line-height:1.2}
      .cq-gh-head-copy p{margin:3px 0 0;font-size:12.5px;font-weight:700;opacity:.92;line-height:1.4}
      .cq-gh-close{width:44px;height:44px;min-width:44px;min-height:44px;border-radius:12px;border:1.5px solid rgba(255,255,255,.35);background:rgba(255,255,255,.15);color:#fff;font-size:20px;font-weight:900;cursor:pointer;display:grid;place-items:center;flex-shrink:0}
      .cq-gh-close:hover{background:rgba(255,255,255,.28)}
      .cq-gh-tabs{display:flex;flex-wrap:wrap;gap:7px;padding:12px 18px;background:#f8fafc;border-bottom:1px solid #e2e8f0;flex-shrink:0}
      .cq-gh-tab{min-height:40px;padding:7px 13px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;color:#334155;font:800 12.5px 'Nunito',sans-serif;cursor:pointer;transition:.15s;white-space:nowrap}
      .cq-gh-tab:hover{border-color:#8b5cf6;color:#5b21b6;background:#f5f3ff}
      .cq-gh-tab.active{background:linear-gradient(135deg,#7c3aed,#4f46e5);border-color:transparent;color:#fff;box-shadow:0 4px 12px rgba(109,40,217,.28)}
      .cq-gh-body{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:18px 20px;display:flex;flex-direction:column;gap:18px}
      .cq-gh-sec{display:flex;flex-direction:column;gap:14px}
      .cq-gh-sec-head{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,#f5f3ff 0%,#ecfeff 100%);border:1.5px solid #ddd6fe}
      .cq-gh-badge{display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:.06em;padding:3px 10px;border-radius:999px;background:#7c3aed;color:#fff;margin-bottom:5px}
      .cq-gh-sec-head h3{margin:0;font-size:17.5px;font-weight:900;color:#1e1b4b}
      .cq-gh-sec-head p{margin:4px 0 0;font-size:13.5px;font-weight:700;color:#475569;line-height:1.5;max-width:560px}
      .cq-gh-tour-btn{min-height:44px;padding:9px 16px;border-radius:12px;border:none;background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;font:900 13px 'Nunito',sans-serif;cursor:pointer;box-shadow:0 5px 14px rgba(109,40,217,.28);white-space:nowrap}
      .cq-gh-tour-btn:hover{filter:brightness(1.06)}
      .cq-gh-ctx-pill{padding:9px 13px;border-radius:12px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;font-size:12.5px;font-weight:800;line-height:1.45}
      .cq-gh-edu-note{padding:11px 14px;border-radius:13px;background:#fefce8;border:1.5px solid #fde047;color:#713f12;font-size:13px;font-weight:800;line-height:1.5}
      .cq-gh-card{padding:15px 16px;border-radius:16px;background:#fff;border:1.5px solid #e2e8f0;box-shadow:0 4px 14px rgba(15,23,42,.04);display:flex;flex-direction:column;gap:10px}
      .cq-gh-card-head{display:flex;align-items:center;gap:10px}
      .cq-gh-num{width:30px;height:30px;min-width:30px;border-radius:10px;background:linear-gradient(135deg,#7c3aed,#06b6d4);color:#fff;font-size:14px;font-weight:900;display:grid;place-items:center}
      .cq-gh-card h4{margin:0;font-size:15.5px;font-weight:900;color:#0f172a}
      .cq-gh-card p{margin:0;font-size:13.5px;font-weight:700;color:#334155;line-height:1.6}
      .cq-gh-list,.cq-gh-ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:700;color:#1e293b;line-height:1.55}
      .cq-gh-compare{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      .cq-gh-compare-box{padding:12px 14px;border-radius:13px;background:#f8fafc;border:1px solid #cbd5e1}
      .cq-gh-compare-box h5{margin:0 0 8px;font-size:13.5px;font-weight:900;color:#4c1d95}
      .cq-gh-compare-box ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:700;color:#334155;line-height:1.45}
      .cq-gh-imgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
      .cq-gh-fig{margin:0;border-radius:13px;overflow:hidden;border:1.5px solid #cbd5e1;background:#f8fafc;cursor:zoom-in;transition:transform .15s,box-shadow .15s}
      .cq-gh-fig:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(15,23,42,.12)}
      .cq-gh-fig img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}
      .cq-gh-fig figcaption{padding:7px 10px;font-size:11.5px;font-weight:800;color:#334155;display:flex;align-items:center;justify-content:space-between;gap:6px}
      .cq-gh-zoom-tag{font-size:10.5px;font-weight:900;color:#6d28d9;white-space:nowrap}
      .cq-gh-ctrl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}
      .cq-gh-ctrl-item{padding:10px 12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;flex-direction:column;gap:4px}
      .cq-gh-ctrl-btn{display:inline-block;align-self:flex-start;padding:3px 9px;border-radius:8px;background:#ede9fe;color:#5b21b6;font-size:12px;font-weight:900}
      .cq-gh-ctrl-desc{font-size:12.5px;font-weight:700;color:#334155;line-height:1.45}
      .cq-gh-foot{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:12px 18px;background:#f8fafc;border-top:1px solid #e2e8f0;flex-shrink:0}
      .cq-gh-dont{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:800;color:#475569;cursor:pointer;min-height:36px}
      .cq-gh-dont input{width:18px;height:18px;accent-color:#7c3aed}
      .cq-gh-foot-btns{display:flex;gap:8px;flex-wrap:wrap}
      .cq-gh-foot-close{min-height:44px;padding:8px 16px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;color:#1e293b;font:800 13px 'Nunito',sans-serif;cursor:pointer}
      .cq-gh-lb{position:fixed;inset:0;z-index:12500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px;background:rgba(2,6,23,.88);backdrop-filter:blur(6px)}
      .cq-gh-lb[hidden]{display:none!important}
      .cq-gh-lb img{max-width:min(96vw,1120px);max-height:78dvh;border-radius:14px;border:2px solid rgba(255,255,255,.28);box-shadow:0 18px 48px rgba(0,0,0,.6)}
      .cq-gh-lb p{margin:0;color:#f8fafc;font:800 13.5px 'Nunito',sans-serif;text-align:center;max-width:720px}
      .cq-gh-lb button{min-height:44px;padding:8px 20px;border-radius:12px;border:1.5px solid rgba(255,255,255,.4);background:rgba(255,255,255,.15);color:#fff;font:900 13px 'Nunito',sans-serif;cursor:pointer}
      /* Phase 5.2.8.7: 2-Choice Page Guide Chooser & Contextual Micro Video Cards */
      .cq-gc-modal{width:min(680px,100%);background:#fff;color:#0f172a;border-radius:24px;border:1.5px solid rgba(139,92,246,.35);box-shadow:0 24px 64px rgba(15,23,42,.42);overflow:hidden;font-family:'Nunito','Inter',system-ui,sans-serif;box-sizing:border-box}
      .cq-gc-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:18px 20px}
      .cq-gc-card{display:flex;flex-direction:column;justify-content:space-between;gap:12px;padding:16px;border-radius:18px;border:1.5px solid #e2e8f0;background:linear-gradient(180deg,#ffffff 0%,#f8fafc 100%);box-shadow:0 4px 14px rgba(15,23,42,.05);transition:border-color .15s,transform .15s}
      .cq-gc-card:hover{border-color:#8b5cf6;transform:translateY(-2px)}
      .cq-gc-badge{display:inline-block;align-self:flex-start;font-size:10px;font-weight:900;letter-spacing:.06em;padding:3px 9px;border-radius:999px;background:#ede9fe;color:#5b21b6}
      .cq-gc-card.is-hub .cq-gc-badge{background:#cffafe;color:#0e7490}
      .cq-gc-card h3{margin:6px 0 4px;font-size:16.5px;font-weight:900;color:#1e1b4b}
      .cq-gc-card p{margin:0;font-size:13px;font-weight:700;color:#475569;line-height:1.55}
      .cq-gc-btn{width:100%;min-height:44px;padding:10px 14px;border-radius:12px;border:none;font:900 13.5px 'Nunito',sans-serif;cursor:pointer;color:#fff;background:linear-gradient(135deg,#7c3aed,#4f46e5);box-shadow:0 5px 14px rgba(109,40,217,.26)}
      .cq-gc-card.is-hub .cq-gc-btn{background:linear-gradient(135deg,#0891b2,#0d9488);box-shadow:0 5px 14px rgba(8,145,178,.26)}
      .cq-vid-card{padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,#f8fafc 0%,#f5f3ff 100%);border:1.5px solid #ddd6fe;display:flex;flex-direction:column;gap:10px}
      .cq-vid-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
      .cq-vid-title-wrap{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
      .cq-vid-pill{font-size:10px;font-weight:900;letter-spacing:.05em;padding:3px 9px;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#06b6d4);color:#fff}
      .cq-vid-dur{font-size:11.5px;font-weight:900;padding:3px 9px;border-radius:999px;background:#0f172a;color:#fff;font-variant-numeric:tabular-nums}
      .cq-vid-card h4{margin:0;font-size:15px;font-weight:900;color:#1e1b4b}
      .cq-vid-card p{margin:0;font-size:13px;font-weight:700;color:#475569;line-height:1.45}
      .cq-vid-stage{position:relative;border-radius:13px;overflow:hidden;border:1.5px solid #cbd5e1;background:#0f172a;aspect-ratio:16/9}
      .cq-vid-stage video{display:block;width:100%;height:100%;object-fit:cover}
      .cq-vid-play-overlay{position:absolute;inset:0;display:grid;place-items:center;background:rgba(15,23,42,.26);border:none;cursor:pointer;transition:background .15s}
      .cq-vid-play-overlay:hover{background:rgba(15,23,42,.38)}
      .cq-vid-play-circle{width:62px;height:62px;border-radius:50%;background:rgba(124,58,237,.92);color:#fff;font-size:24px;display:grid;place-items:center;box-shadow:0 8px 24px rgba(15,23,42,.42);border:2.5px solid #fff;padding-left:4px}
      .cq-vid-stage.is-playing .cq-vid-play-overlay{display:none}
      .cq-vid-ctrls{display:flex;flex-wrap:wrap;gap:8px}
      .cq-vid-caption{padding:8px 12px;border-radius:10px;background:#ffffff;border:1px solid #ddd6fe;border-left:4px solid #7c3aed;color:#1e1b4b;font-size:13px;font-weight:800;line-height:1.45;min-height:22px}
      .ars-dark .cq-vid-caption{background:#111b2b;border-color:#334966;border-left-color:#8b5cf6;color:#f1f5f9}
      .cq-vid-btn{min-height:40px;min-width:44px;padding:7px 13px;border-radius:10px;border:1.5px solid #cbd5e1;background:#fff;color:#1e293b;font:800 12.5px 'Nunito',sans-serif;cursor:pointer}
      .cq-vid-btn.primary{background:linear-gradient(135deg,#7c3aed,#4f46e5);border-color:transparent;color:#fff}
      .ars-dark .cq-gc-modal{background:#162235;color:#f1f5f9;border-color:#3b4f69}
      .ars-dark .cq-gc-card,.ars-dark .cq-vid-card{background:#1b2a41;border-color:#334966}
      .ars-dark .cq-gc-card h3,.ars-dark .cq-vid-card h4{color:#f8fafc}
      .ars-dark .cq-gc-card p,.ars-dark .cq-vid-card p{color:#cbd5e1}
      .ars-dark .cq-vid-btn:not(.primary){background:#162235;border-color:#3b4f69;color:#e2e8f0}
      @media(max-width:760px){
        .cq-gc-grid{grid-template-columns:1fr;padding:14px 12px}
        .cq-vid-btn{min-height:44px;flex:1 1 auto}
      }
      .ars-dark .cq-gh-modal{background:#162235;color:#f1f5f9;border-color:#3b4f69}
      .ars-dark .cq-gh-tabs,.ars-dark .cq-gh-foot{background:#111b2b;border-color:#26374f}
      .ars-dark .cq-gh-tab,.ars-dark .cq-gh-card,.ars-dark .cq-gh-compare-box,.ars-dark .cq-gh-ctrl-item,.ars-dark .cq-gh-fig,.ars-dark .cq-gh-foot-close{background:#1b2a41;border-color:#334966;color:#e2e8f0}
      .ars-dark .cq-gh-sec-head{background:#1e2c45;border-color:#4c1d95}
      .ars-dark .cq-gh-sec-head h3,.ars-dark .cq-gh-card h4,.ars-dark .cq-gh-compare-box h5{color:#f8fafc}
      .ars-dark .cq-gh-sec-head p,.ars-dark .cq-gh-card p,.ars-dark .cq-gh-list,.ars-dark .cq-gh-ol,.ars-dark .cq-gh-compare-box ul,.ars-dark .cq-gh-ctrl-desc,.ars-dark .cq-gh-fig figcaption,.ars-dark .cq-gh-dont{color:#cbd5e1}
      @media(max-width:760px){
        .cq-gh-modal{max-height:94dvh;border-radius:18px}
        .cq-gh-head{padding:13px 14px}
        .cq-gh-head-copy h2{font-size:16.5px}
        .cq-gh-tabs{padding:10px 12px;gap:6px}
        .cq-gh-tab{min-height:44px;flex:1 1 calc(50% - 6px);text-align:center;font-size:12px;padding:7px 8px}
        .cq-gh-body{padding:14px 12px}
        .cq-gh-compare{grid-template-columns:1fr}
        .cq-gh-imgs{grid-template-columns:1fr}
        .cq-gh-tour-btn{width:100%}
        .cq-gh-foot{padding:10px 12px}
      }
    `;
    document.head.appendChild(style);
  }

  class CellQuestGuideHub {
    constructor() {
      this.activeTab = 'basics';
      this.chooserEl = null;
      this.chooserOpen = false;
      this.backdropEl = null;
      this.lightboxEl = null;
      this.isOpen = false;
      this._prevOverflow = '';
      injectStyles();
      this._buildDOM();
      this._bindEvents();
    }

    _getTourDontShow() {
      try {
        const raw = localStorage.getItem('arselnel_tour_state_v1');
        if (!raw) return false;
        const st = JSON.parse(raw);
        return Boolean(st && st.cellquest && st.cellquest.dontShowAgain);
      } catch (_) {
        return false;
      }
    }

    _setTourDontShow(checked) {
      try {
        if (global.ArselnelTour && typeof global.ArselnelTour.saveTourState === 'function') {
          global.ArselnelTour.saveTourState('cellquest', { dontShowAgain: Boolean(checked) });
        } else {
          const raw = localStorage.getItem('arselnel_tour_state_v1');
          const st = raw ? JSON.parse(raw) : {};
          st.cellquest = Object.assign({}, st.cellquest || {}, { dontShowAgain: Boolean(checked) });
          localStorage.setItem('arselnel_tour_state_v1', JSON.stringify(st));
        }
      } catch (_) {}
    }

    _buildDOM() {
      const bd = document.createElement('div');
      bd.id = 'cq-guide-hub-modal';
      bd.className = 'cq-gh-backdrop';
      bd.hidden = true;
      bd.setAttribute('role', 'dialog');
      bd.setAttribute('aria-modal', 'true');
      bd.setAttribute('aria-labelledby', 'cq-gh-title');
      bd.innerHTML = `
        <div class="cq-gh-modal">
          <header class="cq-gh-head">
            <div class="cq-gh-head-copy">
              <h2 id="cq-gh-title"></h2>
              <p id="cq-gh-sub"></p>
            </div>
            <button type="button" class="cq-gh-close" id="cq-gh-close-x" aria-label="Tutup">✕</button>
          </header>
          <nav class="cq-gh-tabs" id="cq-gh-tabs" role="tablist"></nav>
          <div class="cq-gh-body" id="cq-gh-body"></div>
          <footer class="cq-gh-foot">
            <label class="cq-gh-dont" for="cq-gh-dont-show">
              <input type="checkbox" id="cq-gh-dont-show" />
              <span id="cq-gh-dont-label"></span>
            </label>
            <div class="cq-gh-foot-btns">
              <button type="button" class="cq-gh-tour-btn" id="cq-gh-start-full"></button>
              <button type="button" class="cq-gh-foot-close" id="cq-gh-close-btn"></button>
            </div>
          </footer>
        </div>
      `;
      document.body.appendChild(bd);
      this.backdropEl = bd;

      const lb = document.createElement('div');
      lb.id = 'cq-guide-lightbox';
      lb.className = 'cq-gh-lb';
      lb.hidden = true;
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = `
        <img id="cq-gh-lb-img" alt="" />
        <p id="cq-gh-lb-cap"></p>
        <button type="button" id="cq-gh-lb-close">✕</button>
      `;
      document.body.appendChild(lb);
      this.lightboxEl = lb;

      // Two-Choice Page Guide Chooser (A. Interactive Spotlight Tour vs B. Complete Guide)
      const ch = document.createElement('div');
      ch.id = 'cq-guide-chooser';
      ch.className = 'cq-gh-backdrop';
      ch.hidden = true;
      ch.setAttribute('role', 'dialog');
      ch.setAttribute('aria-modal', 'true');
      ch.setAttribute('aria-labelledby', 'cq-gc-title');
      ch.innerHTML = `
        <div class="cq-gc-modal">
          <header class="cq-gh-head">
            <div class="cq-gh-head-copy">
              <h2 id="cq-gc-title"></h2>
              <p id="cq-gc-sub"></p>
            </div>
            <button type="button" class="cq-gh-close" id="cq-gc-close-x" aria-label="Tutup">✕</button>
          </header>
          <div class="cq-gc-grid">
            <article class="cq-gc-card is-tour">
              <div>
                <span class="cq-gc-badge" id="cq-gc-a-badge"></span>
                <h3 id="cq-gc-a-title"></h3>
                <p id="cq-gc-a-desc"></p>
              </div>
              <button type="button" class="cq-gc-btn" id="cq-gc-btn-tour"></button>
            </article>
            <article class="cq-gc-card is-hub">
              <div>
                <span class="cq-gc-badge" id="cq-gc-b-badge"></span>
                <h3 id="cq-gc-b-title"></h3>
                <p id="cq-gc-b-desc"></p>
              </div>
              <button type="button" class="cq-gc-btn" id="cq-gc-btn-hub"></button>
            </article>
          </div>
          <footer class="cq-gh-foot">
            <label class="cq-gh-dont" for="cq-gc-dont-show">
              <input type="checkbox" id="cq-gc-dont-show" />
              <span id="cq-gc-dont-label"></span>
            </label>
            <button type="button" class="cq-gh-foot-close" id="cq-gc-close-btn"></button>
          </footer>
        </div>
      `;
      document.body.appendChild(ch);
      this.chooserEl = ch;
    }

    _renderVideoCardHTML(secKey, copy, lang) {
      const mv = MICRO_VIDEOS[secKey];
      if (!mv) return '';
      const txt = mv[lang] || mv.ms;
      return `
        <article class="cq-vid-card" data-vid-card="${secKey}">
          <div class="cq-vid-top">
            <div class="cq-vid-title-wrap">
              <span class="cq-vid-pill">${copy.vidBadge}</span>
              <h4>${txt.title}</h4>
            </div>
            <span class="cq-vid-dur">${mv.dur}</span>
          </div>
          <p>${txt.desc}</p>
          <div class="cq-vid-stage">
            <video preload="none" playsinline muted poster="${VID_BASE}${mv.poster}" data-video-src="${VID_BASE}${mv.file}" data-vid-key="${secKey}" aria-label="${txt.title.replace(/"/g, '&quot;')}"></video>
            <button type="button" class="cq-vid-play-overlay" data-vid-action="toggle" aria-label="${copy.vidPlay}">
              <span class="cq-vid-play-circle">▶</span>
            </button>
          </div>
          <div class="cq-vid-caption" data-vid-caption aria-live="polite">${mv.cues && mv.cues[0] ? (mv.cues[0][lang] || mv.cues[0].ms) : txt.desc}</div>
          <div class="cq-vid-ctrls">
            <button type="button" class="cq-vid-btn primary" data-vid-action="toggle">${copy.vidPlay}</button>
            <button type="button" class="cq-vid-btn" data-vid-action="replay">${copy.vidReplay}</button>
            <button type="button" class="cq-vid-btn" data-vid-action="fullscreen">${copy.vidFull}</button>
          </div>
        </article>
      `;
    }

    _stopAllVideos() {
      if (!this.backdropEl) return;
      this.backdropEl.querySelectorAll('video').forEach((v) => {
        try { v.pause(); v.currentTime = 0; } catch (_) {}
        const stage = v.closest('.cq-vid-stage');
        if (stage) stage.classList.remove('is-playing');
      });
    }

    _isContextTargetVisible(tabKey) {
      const vis = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
      };
      if (tabKey === 'basics') return vis('#cell-stage');
      if (tabKey === 'exploded') return vis('.ars-exp-dock');
      if (tabKey === 'inspect') return vis('#cq-explore-organelle-btn') || vis('#arselnel-inspector-bar:not(.hidden)');
      if (tabKey === 'living') return vis('#arselnel-inspector-bar [data-insp="livingBox"]:not(.hidden)');
      return vis('#cell-stage');
    }

    _renderSectionHTML(secKey, copy) {
      const sec = copy.sections[secKey];
      if (!sec) return '';
      const ready = this._isContextTargetVisible(secKey);
      const ctxMsg = ready ? copy.ctxReady : copy.ctxNotOpen;

      const cardsHtml = sec.cards.map((c) => {
        let extra = '';
        if (c.compare) {
          extra += `
            <div class="cq-gh-compare">
              <div class="cq-gh-compare-box">
                <h5>${c.compare.desktopTitle}</h5>
                <ul>${c.compare.desktopItems.map(i => `<li>${i}</li>`).join('')}</ul>
              </div>
              <div class="cq-gh-compare-box">
                <h5>${c.compare.mobileTitle}</h5>
                <ul>${c.compare.mobileItems.map(i => `<li>${i}</li>`).join('')}</ul>
              </div>
            </div>`;
        }
        if (c.bullets) {
          extra += `<ul class="cq-gh-list">${c.bullets.map(b => `<li>${b}</li>`).join('')}</ul>`;
        }
        if (c.stepsList) {
          extra += `<ol class="cq-gh-ol">${c.stepsList.map(s => `<li>${s}</li>`).join('')}</ol>`;
        }
        if (c.controlsGrid) {
          extra += `<div class="cq-gh-ctrl-grid">${c.controlsGrid.map(it => `
            <div class="cq-gh-ctrl-item">
              <span class="cq-gh-ctrl-btn">${it.btn}</span>
              <span class="cq-gh-ctrl-desc">${it.desc}</span>
            </div>`).join('')}</div>`;
        }
        if (c.imgs && c.imgs.length) {
          extra += `<div class="cq-gh-imgs">${c.imgs.map(im => `
            <figure class="cq-gh-fig" data-zoom-src="${IMG_BASE}${im.src}" data-zoom-cap="${im.cap.replace(/"/g, '&quot;')}">
              <img src="${IMG_BASE}${im.src}" alt="${im.cap.replace(/"/g, '&quot;')}" loading="lazy" decoding="async" />
              <figcaption><span>${im.cap}</span><span class="cq-gh-zoom-tag">🔍</span></figcaption>
            </figure>`).join('')}</div>`;
        }
        return `
          <article class="cq-gh-card">
            <div class="cq-gh-card-head">
              <span class="cq-gh-num">${c.num}</span>
              <h4>${c.title}</h4>
            </div>
            ${c.body ? `<p>${c.body}</p>` : ''}
            ${extra}
          </article>
        `;
      }).join('');

      const lang = getLang();
      const videoHtml = this._renderVideoCardHTML(secKey, copy, lang);
      return `
        <section class="cq-gh-sec" data-sec="${secKey}">
          <div class="cq-gh-sec-head">
            <div>
              <span class="cq-gh-badge">${sec.badge}</span>
              <h3>${sec.title}</h3>
              <p>${sec.intro}</p>
            </div>
            <button type="button" class="cq-gh-tour-btn" data-launch-tour="${sec.tourId}">${copy.startTourBtn}</button>
          </div>
          <div class="cq-gh-ctx-pill">${ctxMsg}</div>
          ${sec.eduNote ? `<div class="cq-gh-edu-note">💡 ${sec.eduNote}</div>` : ''}
          ${videoHtml}
          ${cardsHtml}
        </section>
      `;
    }

    render() {
      const lang = getLang();
      const copy = GUIDE_COPY[lang] || GUIDE_COPY.ms;
      this.backdropEl.querySelector('#cq-gh-title').textContent = copy.modalTitle;
      this.backdropEl.querySelector('#cq-gh-sub').textContent = copy.modalSub;
      this.backdropEl.querySelector('#cq-gh-close-x').setAttribute('aria-label', copy.closeAria);
      this.backdropEl.querySelector('#cq-gh-close-btn').textContent = copy.closeBtn;
      this.backdropEl.querySelector('#cq-gh-dont-label').textContent = copy.dontShow;
      this.backdropEl.querySelector('#cq-gh-start-full').textContent = copy.startFullTourBtn;
      this.backdropEl.querySelector('#cq-gh-dont-show').checked = this._getTourDontShow();
      this.lightboxEl.querySelector('#cq-gh-lb-close').textContent = `✕ ${copy.closeBtn}`;

      const tabOrder = ['basics', 'exploded', 'inspect', 'living', 'all'];
      const tabsEl = this.backdropEl.querySelector('#cq-gh-tabs');
      tabsEl.innerHTML = tabOrder.map((k) => `
        <button type="button" role="tab" class="cq-gh-tab${this.activeTab === k ? ' active' : ''}" aria-selected="${this.activeTab === k}" data-gh-tab="${k}">${copy.tabs[k]}</button>
      `).join('');

      const bodyEl = this.backdropEl.querySelector('#cq-gh-body');
      if (this.activeTab === 'all') {
        bodyEl.innerHTML = ['basics', 'exploded', 'inspect', 'living'].map(k => this._renderSectionHTML(k, copy)).join('');
      } else {
        bodyEl.innerHTML = this._renderSectionHTML(this.activeTab, copy);
      }
      bodyEl.scrollTop = 0;
    }

    renderChooser() {
      const lang = getLang();
      const copy = GUIDE_COPY[lang] || GUIDE_COPY.ms;
      this.chooserEl.querySelector('#cq-gc-title').textContent = copy.chooserTitle;
      this.chooserEl.querySelector('#cq-gc-sub').textContent = copy.chooserSub;
      this.chooserEl.querySelector('#cq-gc-close-x').setAttribute('aria-label', copy.closeAria);
      this.chooserEl.querySelector('#cq-gc-close-btn').textContent = copy.closeBtn;
      this.chooserEl.querySelector('#cq-gc-a-badge').textContent = copy.choiceABadge;
      this.chooserEl.querySelector('#cq-gc-a-title').textContent = copy.choiceATitle;
      this.chooserEl.querySelector('#cq-gc-a-desc').textContent = copy.choiceADesc;
      this.chooserEl.querySelector('#cq-gc-btn-tour').textContent = copy.choiceABtn;
      this.chooserEl.querySelector('#cq-gc-b-badge').textContent = copy.choiceBBadge;
      this.chooserEl.querySelector('#cq-gc-b-title').textContent = copy.choiceBTitle;
      this.chooserEl.querySelector('#cq-gc-b-desc').textContent = copy.choiceBDesc;
      this.chooserEl.querySelector('#cq-gc-btn-hub').textContent = copy.choiceBBtn;
      this.chooserEl.querySelector('#cq-gc-dont-label').textContent = copy.dontShow;
      this.chooserEl.querySelector('#cq-gc-dont-show').checked = this._getTourDontShow();
    }

    openChooser() {
      this.renderChooser();
      this._prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      this.chooserEl.hidden = false;
      this.chooserOpen = true;
      const btn = this.chooserEl.querySelector('#cq-gc-btn-tour');
      if (btn) btn.focus();
    }

    closeChooser() {
      if (!this.chooserOpen) return;
      this.chooserEl.hidden = true;
      if (!this.isOpen) document.body.style.overflow = this._prevOverflow || '';
      this.chooserOpen = false;
    }

    open(tab) {
      this.closeChooser();
      if (tab && ['basics', 'exploded', 'inspect', 'living', 'all'].includes(tab)) {
        this.activeTab = tab;
      }
      this.render();
      this._prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      this.backdropEl.hidden = false;
      this.isOpen = true;
      const closeBtn = this.backdropEl.querySelector('#cq-gh-close-x');
      if (closeBtn) closeBtn.focus();
    }

    close() {
      if (!this.isOpen) return;
      this._stopAllVideos();
      this.closeLightbox();
      this.backdropEl.hidden = true;
      document.body.style.overflow = this._prevOverflow || '';
      this.isOpen = false;
    }

    openLightbox(src, cap) {
      this.lightboxEl.querySelector('#cq-gh-lb-img').src = src;
      this.lightboxEl.querySelector('#cq-gh-lb-img').alt = cap || '';
      this.lightboxEl.querySelector('#cq-gh-lb-cap').textContent = cap || '';
      this.lightboxEl.hidden = false;
    }

    closeLightbox() {
      if (this.lightboxEl) this.lightboxEl.hidden = true;
    }

    _bindEvents() {
      // Intercept Panduan Halaman button ONLY on CellQuest page (capture phase) -> show 2-choice chooser
      document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-ars-tour], .ars-tour-help-btn, .ars-tour-replay-trigger, .ars-tour-btn-replay');
        if (!trigger) return;
        const path = (global.location && global.location.pathname || '').toLowerCase();
        if (!path.includes('cellquest') || path.includes('adventure')) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        this.openChooser();
      }, true);

      // Chooser events
      this.chooserEl.addEventListener('click', (e) => {
        if (e.target === this.chooserEl) { this.closeChooser(); }
      });
      this.chooserEl.querySelector('#cq-gc-close-x').addEventListener('click', () => this.closeChooser());
      this.chooserEl.querySelector('#cq-gc-close-btn').addEventListener('click', () => this.closeChooser());
      this.chooserEl.querySelector('#cq-gc-btn-tour').addEventListener('click', () => {
        this.closeChooser();
        if (global.ArselnelTour && typeof global.ArselnelTour.startTour === 'function') {
          global.ArselnelTour.startTour('cellquest', true);
        }
      });
      this.chooserEl.querySelector('#cq-gc-btn-hub').addEventListener('click', () => {
        this.open('basics');
      });
      this.chooserEl.querySelector('#cq-gc-dont-show').addEventListener('change', (e) => {
        this._setTourDontShow(e.target.checked);
      });

      this.backdropEl.addEventListener('click', (e) => {
        if (e.target === this.backdropEl) { this.close(); return; }
        const tabBtn = e.target.closest('[data-gh-tab]');
        if (tabBtn) {
          this._stopAllVideos();
          this.activeTab = tabBtn.getAttribute('data-gh-tab');
          this.render();
          return;
        }
        const vidActionEl = e.target.closest('[data-vid-action]');
        if (vidActionEl) {
          const card = vidActionEl.closest('.cq-vid-card');
          const video = card && card.querySelector('video');
          const stage = card && card.querySelector('.cq-vid-stage');
          const toggleBtn = card && card.querySelector('.cq-vid-ctrls [data-vid-action="toggle"]');
          const act = vidActionEl.getAttribute('data-vid-action');
          const copy = GUIDE_COPY[getLang()] || GUIDE_COPY.ms;
          if (!video) return;
          // Lazy source assignment: video file is NEVER requested until user clicks Play/Replay!
          if (!video.getAttribute('src') && video.dataset.videoSrc) {
            video.setAttribute('src', video.dataset.videoSrc);
            try { video.load(); } catch (_) {}
            const capEl = card && card.querySelector('[data-vid-caption]');
            const vKey = video.getAttribute('data-vid-key');
            const mvDef = vKey ? MICRO_VIDEOS[vKey] : null;
            video.ontimeupdate = () => {
              if (!capEl || !mvDef || !mvDef.cues) return;
              const t = video.currentTime || 0;
              const curLang = getLang();
              const cue = mvDef.cues.find(c => t >= c.from && t < c.to) || mvDef.cues[mvDef.cues.length - 1];
              if (cue) capEl.textContent = cue[curLang] || cue.ms;
            };
            video.onended = () => {
              if (stage) stage.classList.remove('is-playing');
              if (toggleBtn) toggleBtn.textContent = (GUIDE_COPY[getLang()] || GUIDE_COPY.ms).vidPlay;
            };
          }
          if (act === 'toggle') {
            if (video.paused) {
              this._stopAllVideos();
              video.play().then(() => {
                if (stage) stage.classList.add('is-playing');
                if (toggleBtn) toggleBtn.textContent = copy.vidPause;
              }).catch(() => {});
            } else {
              video.pause();
              if (stage) stage.classList.remove('is-playing');
              if (toggleBtn) toggleBtn.textContent = copy.vidPlay;
            }
          } else if (act === 'replay') {
            this._stopAllVideos();
            video.currentTime = 0;
            video.play().then(() => {
              if (stage) stage.classList.add('is-playing');
              if (toggleBtn) toggleBtn.textContent = copy.vidPause;
            }).catch(() => {});
          } else if (act === 'fullscreen') {
            if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
            else if (video.webkitEnterFullscreen) { try { video.webkitEnterFullscreen(); } catch (_) {} }
          }
          return;
        }
        const tourBtn = e.target.closest('[data-launch-tour]');
        if (tourBtn) {
          const tid = tourBtn.getAttribute('data-launch-tour');
          this.close();
          if (global.ArselnelTour && typeof global.ArselnelTour.startTour === 'function') {
            global.ArselnelTour.startTour(tid, true);
          }
          return;
        }
        const fig = e.target.closest('[data-zoom-src]');
        if (fig) {
          this.openLightbox(fig.getAttribute('data-zoom-src'), fig.getAttribute('data-zoom-cap'));
        }
      });

      this.backdropEl.querySelector('#cq-gh-close-x').addEventListener('click', () => this.close());
      this.backdropEl.querySelector('#cq-gh-close-btn').addEventListener('click', () => this.close());
      this.backdropEl.querySelector('#cq-gh-start-full').addEventListener('click', () => {
        this.close();
        if (global.ArselnelTour && typeof global.ArselnelTour.startTour === 'function') {
          global.ArselnelTour.startTour('cellquest', true);
        }
      });
      this.backdropEl.querySelector('#cq-gh-dont-show').addEventListener('change', (e) => {
        this._setTourDontShow(e.target.checked);
      });

      this.lightboxEl.addEventListener('click', (e) => {
        if (e.target === this.lightboxEl || e.target.id === 'cq-gh-lb-close') this.closeLightbox();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (this.lightboxEl && !this.lightboxEl.hidden) { this.closeLightbox(); return; }
        if (this.chooserOpen) { this.closeChooser(); return; }
        if (this.isOpen) this.close();
      });

      const onLang = () => {
        if (this.chooserOpen) this.renderChooser();
        if (this.isOpen) this.render();
      };
      global.addEventListener('arselnel:language-changed', onLang);
      global.addEventListener('arselnel:langchange', onLang);
    }
  }

  function init() {
    if (global.CellQuestGuideHub) return;
    global.CellQuestGuideHub = new CellQuestGuideHub();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
