/**
 * ARSelNel Guided Tour Configurations (guided-tour-config.js)
 * Step-by-step contextual tours tailored for Form 1 Science students (13 y/o).
 * Clean Bahasa Melayu instructions, real DOM selectors, and responsive placements.
 */

(function (global) {
  'use strict';

  const TOUR_CONFIGS = {
    // ------------------------------------------------------------------------
    // A. DASHBOARD (halaman_utama/code.html)
    // ------------------------------------------------------------------------
    dashboard: {
      id: 'dashboard',
      version: 2,
      title: 'Panduan Dashboard Utama',
      theme: 'dashboard',
      steps: [
        {
          target: '.ars-mobile-menu, [data-ars-menu], #hamburger-btn, #ars-sidebar',
          titleKey: 'tour.dashboard.s1_title', descKey: 'tour.dashboard.s1_desc', tipKey: 'tour.dashboard.s1_tip',
          title: 'Menu Navigasi Utama',
          desc: 'Akses pantas ke CellQuest, Nota Pintar, Teater Video, Tanya AI, Kuiz & Permainan, Profil serta Tetapan.',
          tip: 'Di telefon pintar, ketik ikon menu ini dan tatal ke atas atau bawah untuk mencapai semua menu termasuk Profil, Tetapan dan Log Keluar.',
          placement: 'bottom'
        },
        {
          target: '.ars-tour-help-btn, .ars-tour-btn-replay',
          titleKey: 'tour.dashboard.s2_title', descKey: 'tour.dashboard.s2_desc', tipKey: 'tour.dashboard.s2_tip',
          title: 'Butang Bantuan Panduan',
          desc: 'Perlukan bimbingan semula? Ketik butang Bantuan ini pada bila-bila masa untuk memainkan semula panduan interaktif.',
          tip: 'Setiap halaman modul ARSelNel mempunyai panduan khas yang boleh dibuka semula.',
          placement: 'bottom'
        },
        {
          target: '#ars-dashboard-streak-card, #ars-streak-nav-pill',
          titleKey: 'tour.dashboard.s_streak_title', descKey: 'tour.dashboard.s_streak_desc', tipKey: 'tour.dashboard.s_streak_tip',
          title: 'Daily Active Streak & Lencana',
          desc: 'Buka ARSelNel setiap hari dengan akaun murid yang sah untuk menambah Streak Harian secara automatik (waktu Malaysia). Ketik kad ini atau ikon api di bar atas untuk melihat kalendar bulanan, 2 Streak Freeze percuma dan 6 lencana pencapaian.',
          tip: 'Tidak perlu menjawab kuiz untuk merekodkan hari aktif — Streak mengukur konsistensi kehadiran harian, bukan markah peperiksaan.',
          placement: 'bottom'
        },
        {
          target: '#hero-title, .hero h1',
          titleKey: 'tour.dashboard.s3_title', descKey: 'tour.dashboard.s3_desc', tipKey: 'tour.dashboard.s3_tip',
          title: 'Struktur & Organisasi Sel',
          desc: 'Selamat datang, Saintis Muda! Terokai keajaiban dunia sains sel, eksperimen makmal, dan visualisasi hologram 3D.',
          tip: 'Mulakan sesi pembelajaran anda dengan memilih salah satu butang di bawah.',
          placement: 'bottom'
        },
        {
          target: '.hero a[href*="cellquest"], #btn-hero-explore',
          titleKey: 'tour.dashboard.s4_title', descKey: 'tour.dashboard.s4_desc', tipKey: 'tour.dashboard.s4_tip',
          title: 'Mula Teroka Sel (CellQuest 3D)',
          desc: 'Ketik butang ini untuk memasuki pengembaraan 3D dan Realiti Terimbuh (AR) bagi organel sel haiwan dan sel tumbuhan.',
          tip: 'Anda boleh memutar, mengezum dan memilih setiap organel secara interaktif.',
          placement: 'bottom'
        },
        {
          target: '.hero a[href*="hab_permainan"], #btn-hero-games',
          titleKey: 'tour.dashboard.s5_title', descKey: 'tour.dashboard.s5_desc', tipKey: 'tour.dashboard.s5_tip',
          title: 'Mulakan Cabaran Sains',
          desc: 'Uji kehebatan minda sains anda melalui permainan arked Misi Makmal 2D, Maze Chase, dan Kuiz Saintis Muda!',
          tip: 'Kumpul mata skor dan cipta rekod baharu di Papan Skor tertinggi.',
          placement: 'top'
        },
        {
          target: '.manual-dashboard-card, .module-grid',
          titleKey: 'tour.dashboard.s6_title', descKey: 'tour.dashboard.s6_desc', tipKey: 'tour.dashboard.s6_tip',
          title: 'Manual Penggunaan & Modul Lengkap',
          desc: 'Akses Manual Penggunaan 2.0 berserta 8 misi panduan lengkap atau pilih modul nota dan video untuk belajar.',
          tip: 'Gunakan panduan manual untuk melihat cara penggunaan setiap ciri ARSELNEL.',
          placement: 'top'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // B. NOTA INTERAKTIF (nota_pembelajaran/code.html)
    // ------------------------------------------------------------------------
    notes: {
      id: 'notes',
      version: 2,
      title: 'Panduan Nota Interaktif',
      theme: 'notes',
      steps: [
        {
          target: '#search-input',
          title: 'Cari Nota Pantas',
          desc: 'Taip nama organel, bab atau kata kunci seperti "mitokondria" atau "kloroplas" untuk mencari slaid nota dengan pantas.',
          tip: 'Hasil carian akan dipaparkan secara langsung semasa anda menaip.',
          placement: 'bottom'
        },
        {
          target: '.slide-filter-pill[data-chapter="all"], .slide-filter-pill',
          title: 'Penapis Mengikut Bab',
          desc: 'Pilih bab sains tertentu (Bab 1, Bab 2, atau Bab 3) untuk melihat nota yang tersusun mengikut sukatan pelajaran KSSM.',
          tip: 'Tekan "Semua Bab" untuk memaparkan semula keseluruhan koleksi slaid.',
          placement: 'bottom'
        },
        {
          target: '#interactive-slides-grid > div:first-child, .note-card:first-of-type, #interactive-slides-grid',
          title: 'Kad Slaid Pembelajaran',
          desc: 'Setiap kad memaparkan bab, tajuk, jenis bahan (PDF, PPTX, Web), dan bilangan slaid sains yang padat dan jelas.',
          tip: 'Pilih slaid mengikut topik yang ingin anda pelajari atau ulang kaji.',
          placement: 'top'
        },
        {
          target: '#interactive-slides-grid > div:first-child a[href*="slaid_interaktif"], #interactive-slides-grid a[href*="slaid_interaktif"]',
          title: 'Buka Pembaca Slaid & Anotasi',
          desc: 'Ketik butang kuning ini untuk melancarkan pembaca slaid interaktif lengkap dengan pen digital, penyerlah dan pemadam.',
          tip: 'Anda boleh membaca nota sambil mencatat anotasi peribadi terus pada skrin.',
          placement: 'top'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // B2. PEMBACA SLAID INTERAKTIF (nota_pembelajaran/slaid_interaktif.html)
    // ------------------------------------------------------------------------
    slides: {
      id: 'slides',
      version: 1,
      title: 'Panduan Pembaca Slaid & Anotasi',
      theme: 'notes',
      steps: [
        {
          target: '#viewer-note-title',
          title: 'Tajuk Slaid & Status Simpanan',
          desc: 'Di sini dipaparkan tajuk nota semasa. Setiap anotasi atau coretan anda akan disimpan secara automatik ke dalam pelayan.',
          tip: 'Lencana "Disimpan" berwarna hijau menandakan nota anda selamat.',
          placement: 'bottom'
        },
        {
          target: '#tool-pen',
          title: 'Pen Digital',
          desc: 'Pilih pen ini untuk menulis, melukis rajah sel atau mencatat penerangan penting terus pada slaid nota.',
          tip: 'Ketik sekali lagi atau gunakan pemilih warna untuk menukar warna pen.',
          placement: 'bottom'
        },
        {
          target: '#tool-highlighter',
          title: 'Penyerlah (Highlighter)',
          desc: 'Gunakan penyerlah semi-telus ini untuk menonjolkan fakta sains dan definisi penting tanpa menutup teks asal.',
          tip: 'Terdapat pelbagai warna penyerlah yang cerah dan kemas.',
          placement: 'bottom'
        },
        {
          target: '#tool-eraser',
          title: 'Pemadam Anotasi',
          desc: 'Padam garisan pen atau penyerlah yang tersilap dengan mudah menggunakan alat pemadam ini.',
          tip: 'Anda juga boleh menekan butang Undo (Ctrl+Z) untuk membatalkan coretan terakhir.',
          placement: 'bottom'
        },
        {
          target: '#btn-color-picker',
          title: 'Warna & Ketebalan Garisan',
          desc: 'Sesuaikan warna dakwat pen dan ubah ketebalan garisan mengikut keselesaan mencatat anda.',
          tip: 'Gunakan garisan nipis untuk tulisan teks dan garisan tebal untuk melabel.',
          placement: 'bottom'
        },
        {
          target: '#top-zoom-label',
          title: 'Kawalan Zum Skrin',
          desc: 'Zum masuk untuk melihat butiran rajah sel dengan lebih jelas, atau zum keluar untuk melihat keseluruhan halaman slaid.',
          tip: 'Ketik peratusan zum untuk menetapkan semula saiz paparan (100% Fit).',
          placement: 'bottom'
        },
        {
          target: '#btn-export',
          title: 'Eksport ke PDF',
          desc: 'Muat turun slaid lengkap berserta anotasi peribadi anda dalam format fail PDF untuk diulang kaji di luar talian.',
          tip: 'Sangat berguna untuk dicetak atau dikongsi bersama rakan sekelas.',
          placement: 'bottom'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // C. PERPUSTAKAAN VIDEO (perpustakaan_video/code.html)
    // ------------------------------------------------------------------------
    videos: {
      id: 'videos',
      version: 1,
      title: 'Panduan Perpustakaan Video',
      theme: 'videos',
      steps: [
        {
          target: '#search-input',
          title: 'Cari Video Sains',
          desc: 'Cari animasi sel atau video eksperimen makmal dengan menaip tajuk atau konsep sains yang ingin ditonton.',
          tip: 'Contoh carian: "organel", "sel pipi", atau "mikroskop".',
          placement: 'bottom'
        },
        {
          target: 'button[data-category="all"], button[data-category]',
          title: 'Penapis Kategori Video',
          desc: 'Tapis video mengikut topik: Struktur Sel, Fungsi Organel, atau Organisasi Sel untuk memudahkan fokus pembelajaran.',
          tip: 'Ketik butang kategori untuk menyaring senarai video serta-merta.',
          placement: 'bottom'
        },
        {
          target: '#video-grid-container',
          title: 'Senarai Video Pembelajaran',
          desc: 'Ketik mana-mana kad video untuk membuka pemain video berdefinisi tinggi lengkap dengan penerangan sains.',
          tip: 'Setiap video disertakan durasi dan ringkasan pembelajaran.',
          placement: 'top'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // C2. PEMAIN VIDEO (pemain_video/code.html)
    // ------------------------------------------------------------------------
    player: {
      id: 'player',
      version: 1,
      title: 'Panduan Pemain Video Sains',
      theme: 'videos',
      steps: [
        {
          target: '#btn-back-to-library',
          title: 'Kembali ke Senarai Video',
          desc: 'Ketik butang ini pada bila-bila masa untuk kembali ke perpustakaan video sains utama.',
          tip: 'Pilihan video anda tidak akan hilang semasa anda kembali.',
          placement: 'bottom'
        },
        {
          target: '#player-container',
          title: 'Pemain Video Interaktif',
          desc: 'Tonton video animasi sains dalam resolusi tinggi. Gunakan kawalan main/jeda (Play/Pause), peluncur garis masa, kawalan audio dan mod skrin penuh pada pemain.',
          tip: 'Ketik dua kali atau gunakan bar kawalan di bahagian bawah pemain untuk mengawal video.',
          placement: 'inner-top-right'
        },
        {
          target: '#video-title, #video-category',
          title: 'Tajuk & Kategori Video',
          desc: 'Ketahui topik khusus dan sukatan bab yang diterangkan dalam video ini.',
          tip: 'Diselaraskan dengan standard kurikulum KSSM Tingkatan 1.',
          placement: 'top'
        },
        {
          target: '#video-description',
          title: 'Penerangan Konsep',
          desc: 'Baca nota ringkas dan poin penting yang berkaitan dengan video untuk mengukuhkan kefahaman anda.',
          tip: 'Catat kata kunci penting dalam buku nota sains anda.',
          placement: 'top'
        },
        {
          target: '#related-videos-container',
          title: 'Cadangan Video Seterusnya',
          desc: 'Teruskan pembelajaran dengan memilih video berkaitan yang dicadangkan di bahagian bawah.',
          tip: 'Ketik mana-mana video cadangan untuk terus memainkannya.',
          placement: 'top'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // D. CELLQUEST (cellquest/code.html)
    // ------------------------------------------------------------------------
    cellquest: {
      id: 'cellquest',
      version: 1,
      title: 'Panduan Makmal Sel 3D & AR',
      theme: 'cellquest',
      steps: [
        {
          target: '#animal-tab, #plant-tab',
          title: 'Pilih Jenis Sel',
          desc: 'Beralih antara model 3D Sel Haiwan dan Sel Tumbuhan dengan satu ketikan.',
          tip: 'Perhatikan perbezaan bentuk dan kehadiran dinding sel tegar pada sel tumbuhan.',
          placement: 'bottom'
        },
        {
          target: '#cell-stage',
          title: 'Pentas Model 3D Interaktif',
          desc: 'Seret untuk memutar model 360°, gunakan roda tetikus atau cubit untuk zum, dan seret dua jari untuk menginjak kedudukan sel.',
          tip: 'Ketik mana-mana bahagian atau organel untuk melihat penerangan terperinci.',
          placement: 'top'
        },
        {
          target: '#reset-view',
          title: 'Tetapkan Semula Kedudukan',
          desc: 'Jika kedudukan model sel teranjak terlalu jauh, ketik butang ini untuk mengembalikannya ke posisi asal.',
          tip: 'Sangat berguna selepas anda mengezum masuk ke organel halus.',
          placement: 'top'
        },
        {
          target: '#toggle-labels, #toggle-cutaway',
          title: 'Label & Keratan Rentas',
          desc: 'Paparkan atau sembunyikan penunjuk nama organel, serta aktifkan mod keratan rentas untuk melihat bahagian dalam sel.',
          tip: 'Mod keratan rentas membolehkan anda melihat nukleus, mitokondrion dan kloroplas dengan lebih jelas.',
          placement: 'top'
        },
        {
          target: '.ars-exp-dock, #cell-stage',
          title: 'Exploded View, Terokai Organel & Living Cell',
          desc: 'Gunakan bar Exploded View untuk memisahkan organel, tekan Terokai Organel bagi fokus individu 360°, dan aktifkan Living Cell untuk melihat 11 animasi fungsi organel (46 langkah berpandu).',
          tip: 'Anda juga boleh meneroka Makmal Eksplorasi 3D Maya (8 stesen pembelajaran) melalui kad AR Muka 6 atau mod penerokaan sel.',
          placement: 'top'
        },
        {
          target: '#organelle-name, #core-list',
          title: 'Pusat Maklumat Organel',
          desc: 'Di sini dipaparkan nama struktur, penerangan fungsi sains, serta fakta menarik tentang organel yang dipilih.',
          tip: 'Pilih nama organel daripada senarai untuk memfokuskan kamera terus ke struktur tersebut.',
          placement: 'left'
        },
        {
          target: '#btn-open-print-modal',
          title: 'Galeri & Cetak Kad AR',
          desc: 'Buka galeri kad penanda AR untuk mencetak atau memaparkan kad fizikal bagi pengimbasan Realiti Terimbuh.',
          tip: 'Terdapat 5 kad penanda aktif yang boleh anda cetak untuk Kotak ARSELNEL.',
          placement: 'top'
        },
        {
          target: '#btn-open-kotak-arselnel',
          title: 'Pengimbas Kotak ARSELNEL',
          desc: 'Ketik butang ini apabila anda bersedia untuk mengimbas kad penanda AR menggunakan kamera telefon atau komputer riba.',
          tip: 'Pastikan kawasan anda cukup terang sebelum memulakan imbasan AR.',
          placement: 'top'
        }
      ]
    },

    // D1–D4: Contextual CellQuest 3D Sub-Tours (Phase 5.2.8.6)
    cellquest_basics: {
      id: 'cellquest_basics',
      version: 1,
      title: 'Asas CellQuest 3D',
      theme: 'cellquest',
      steps: [
        {
          target: '#animal-tab, #plant-tab',
          title: 'Pilih Sel Haiwan atau Sel Tumbuhan',
          desc: 'Beralih antara model 3D Sel Haiwan dan Sel Tumbuhan dengan satu ketikan. Perhatikan Dinding Sel, Kloroplas dan Vakuol pusat pada Sel Tumbuhan.',
          tip: 'Gunakan tab ini pada bila-bila masa untuk membandingkan kedua-dua jenis sel.',
          placement: 'bottom',
          allowFloating: true
        },
        {
          target: '#cell-stage',
          title: 'Kawalan Kamera 3D (Komputer & Telefon)',
          desc: 'Komputer: seret kiri untuk pusing 360°, roda tetikus untuk zum, seret kanan untuk anjak. Telefon: seret 1 jari untuk pusing, cubit 2 jari untuk zum, seret 2 jari untuk anjak.',
          tip: 'Ketik terus pada mana-mana organel untuk memilihnya.',
          placement: 'top',
          allowFloating: true
        },
        {
          target: '#reset-view',
          title: 'Tetapkan Semula Pandangan',
          desc: 'Tekan butang Tetapkan semula untuk mengembalikan kamera ke sudut asal jika model teranjak terlalu jauh.',
          tip: 'Fungsi ini mengekalkan pilihan sel semasa anda.',
          placement: 'top',
          allowFloating: true
        },
        {
          target: '#core-list, #advanced-list',
          title: 'Struktur Utama KSSM vs Struktur Tambahan',
          desc: 'Pilih organel melalui senarai Kenali Struktur Sel. Struktur utama KSSM ialah teras Sains Tingkatan 1, manakala Struktur tambahan ialah pengayaan penerokaan.',
          tip: 'Semua ikon menggunakan ikon anatomi SVG yang konsisten.',
          placement: 'left',
          allowFloating: true
        }
      ]
    },

    cellquest_exploded: {
      id: 'cellquest_exploded',
      version: 1,
      title: 'Panduan Exploded View',
      theme: 'cellquest',
      steps: [
        {
          target: '.ars-exp-dock',
          title: 'Bar Exploded View & Slider 0%–100%',
          desc: 'Seret slider dari 0% (Paparan Normal) hingga 100% untuk memisahkan organel secara berlapis. Label dinamik akan sentiasa mengekori kedudukan organel.',
          tip: 'Pemisahan ialah visualisasi pendidikan — dalam sel hidup sebenar, organel kekal di dalam sitoplasma.',
          placement: 'top',
          allowFloating: true
        },
        {
          target: '.ars-exp-dock .ars-exp-actions',
          title: 'Kawalan Exploded View',
          desc: 'Gunakan Pisahkan Organel (100%), Cantumkan Semula (0%), Fokus Organel, Muatkan Semua, Reset Pandangan, Papar/Sembunyi Label, serta ikon ? dan lipat/kembang panel.',
          tip: 'Jika panel sedang dilipat, ketik tajuk EXPLODED VIEW untuk membukanya.',
          placement: 'top',
          allowFloating: true
        }
      ]
    },

    cellquest_inspect: {
      id: 'cellquest_inspect',
      version: 1,
      title: 'Panduan Terokai Organel',
      theme: 'cellquest',
      steps: [
        {
          target: '#cq-explore-organelle-btn',
          title: 'Tekan Butang Terokai Organel',
          desc: 'Selepas memilih organel pada model atau senarai Kenali Struktur Sel, tekan butang "🔬 Terokai Organel" untuk memfokuskan organel tersebut secara individu.',
          tip: 'Jika butang belum muncul, pilih mana-mana organel terlebih dahulu pada model atau senarai di sebelah kanan.',
          placement: 'left',
          allowFloating: true
        },
        {
          target: '#arselnel-inspector-bar .ars-insp-controls',
          title: 'Kawalan Fokus Individu 360°',
          desc: 'Apabila Panel Fokus Organel dibuka, gunakan butang Zum (− / ＋), Putaran (⟲ / ⟳), Reset (↺), Keratan Rentas / Pandangan Luar (jika tersedia), dan Kembali ke Sel.',
          tip: 'Seterusnya, tekan "✨ Lihat Fungsi" untuk memulakan animasi Living Cell.',
          placement: 'top',
          allowFloating: true
        }
      ]
    },

    cellquest_living: {
      id: 'cellquest_living',
      version: 1,
      title: 'Panduan Living Cell (11 Organel • 46 Langkah)',
      theme: 'cellquest',
      steps: [
        {
          target: '#arselnel-inspector-bar [data-insp="livingBox"]',
          title: 'Animasi Fungsi Organel & Progress Bar',
          desc: 'Living Cell memaparkan 11 organel dan 46 langkah berpandu (BM/EN) dengan label terapung, anak panah 3D, partikel dan rangka struktur konseptual. Rujuk Tajuk Proses, Nombor Langkah, Progress Bar dan kotak Pengetahuan Tambahan.',
          tip: 'Jika animasi belum dibuka: pilih organel → tekan Terokai Organel → tekan ✨ Lihat Fungsi.',
          placement: 'top',
          allowFloating: true
        },
        {
          target: '#arselnel-inspector-bar .ars-insp-living-ctrls',
          title: '11 Kawalan Animasi & Kamera Living Cell',
          desc: 'Gunakan ← Sebelum, Seterusnya →, Berpandu/Auto, ❚❚ Jeda/▶ Main, 🔊 Audio, ↺ Ulang, ✕ Keluar, serta kawalan Zum (−/＋), Putaran (⟲/⟳), Reset dan ← Kembali ke Sel.',
          tip: 'Mod Berpandu ialah mod lalai supaya murid boleh belajar mengikut rentak sendiri.',
          placement: 'top',
          allowFloating: true
        }
      ]
    },

    // ------------------------------------------------------------------------
    // E. SELBOT AI (selbot_ai/code.html)
    // ------------------------------------------------------------------------
    ai: {
      id: 'ai',
      version: 1,
      title: 'Panduan SelBot AI',
      theme: 'ai',
      steps: [
        {
          target: '#chat-feed',
          title: 'Ruang Sembang Pintar',
          desc: 'Semua jawapan, penerangan konsep dan analogi daripada SelBot akan dipaparkan di sini dalam gaya perbualan yang mudah.',
          tip: 'SelBot dilatih khas dengan silibus Sains Tingkatan 1 KSSM.',
          placement: 'top'
        },
        {
          target: '.quick-action-btn[data-action="explain_easy"], .quick-action-btn',
          title: 'Tindakan Pantas',
          desc: 'Minta SelBot menerangkan semula dengan lebih mudah, beri contoh praktikal harian, buat analogi menarik, atau beri soalan KBAT!',
          tip: 'Satu klik sahaja tanpa perlu menaip panjang.',
          placement: 'top'
        },
        {
          target: '.suggestion-chip-container, .suggestion-chip:first-of-type, .suggestion-chip',
          title: 'Soalan Cadangan Lazim',
          desc: 'Ketik cip soalan cadangan ini untuk bertanyakan soalan popular seperti fungsi nukleus atau beza sel haiwan dan tumbuhan.',
          tip: 'Sangat sesuai jika anda tidak pasti soalan apa yang hendak ditanya.',
          placement: 'top'
        },
        {
          target: '.composer-container, #chat-input',
          title: 'Ruang Menaip Soalan',
          desc: 'Taipkan apa-apa soalan sains anda di sini dan tekan butang Hantar (ikon pesawat kertas) atau tekan kekunci Enter.',
          tip: 'Tulis soalan yang jelas dan ringkas untuk mendapatkan jawapan paling tepat.',
          placement: 'top'
        },
        {
          target: '#new-chat-btn',
          title: 'Mulakan Sesi Baharu',
          desc: 'Ketik butang "Baharu" untuk memulakan sesi perbualan segar tentang topik sains lain.',
          tip: 'Perbualan lama anda tidak akan hilang, ia disimpan secara automatik dalam sejarah.',
          placement: 'bottom'
        },
        {
          target: '#toggle-history-btn',
          title: 'Sejarah Perbualan',
          desc: 'Buka laci sejarah sembang untuk membaca semula perbincangan terdahulu anda bersama SelBot pada bila-bila masa.',
          tip: 'Disimpan dengan selamat di pelayan Supabase akaun anda.',
          placement: 'bottom'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // F. HAB KUIZ & PERMAINAN (hab_permainan/code.html)
    // ------------------------------------------------------------------------
    games: {
      id: 'games',
      version: 1,
      title: 'Panduan Hab Permainan Sains',
      theme: 'games',
      steps: [
        {
          target: '#btn-main-leaderboard',
          title: 'Papan Skor Saintis Muda',
          desc: 'Ketik butang ini untuk melihat kedudukan markah tertinggi, lencana pencapaian dan sejarah permainan anda.',
          tip: 'Kumpulkan mata sebanyak mungkin untuk berada di kedudukan teratas!',
          placement: 'bottom'
        },
        {
          target: '#card-game-labelkan, a[href*="labelkan-organel.html"]',
          title: 'Permainan: Labelkan Organel',
          desc: 'Uji daya ingatan anda dengan menarik dan melepaskan label organel pada rajah sel haiwan dan sel tumbuhan yang betul.',
          tip: 'Ganjaran +150 mata dengan had masa 3 minit.',
          placement: 'top'
        },
        {
          target: '#card-game-maze, a[href*="klasifikasi-sel.html"]',
          title: 'Permainan: Maze Chase 2D',
          desc: 'Kawal avatar anda merentasi laluan maze, elakkan virus yang mengejar dan capai zon jawapan sains yang betul!',
          tip: 'Ganjaran lumayan sehingga +1000 mata untuk cabaran penuh aksi.',
          placement: 'top'
        },
        {
          target: '#card-game-organisasi, a[href*="organisasi-kehidupan.html"]',
          title: 'Permainan: Susun Organisasi',
          desc: 'Susun urutan hierarki kehidupan daripada peringkat sel, tisu, organ, sistem sehinggalah organisma lengkap.',
          tip: 'Cabaran menarik untuk menguasai konsep pembahagian kerja sel.',
          placement: 'top'
        },
        {
          target: '#card-game-kuiz, a[href*="kuiz_interaktif"]',
          title: 'Kuiz Saintis Muda',
          desc: 'Jawab soalan aneka pilihan secara pantas dan tepat untuk menguji kefahaman keseluruhan bab sel.',
          tip: 'Ulang kaji nota sebelum memulakan kuiz untuk markah maksimum.',
          placement: 'top'
        },
        {
          target: '#card-game-makmal, a[href*="misi-makmal-sains.html"]',
          title: 'Pengembaraan: Misi Makmal Sains',
          desc: 'Bantu cikgu sains mengemas makmal 2D! Kumpulkan 10 radas makmal dan selesaikan soalan biologi sel sebelum masa tamat.',
          tip: 'Gunakan joystick atau kekunci anak panah untuk bergerak dalam makmal.',
          placement: 'top'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // F2. MISI MAKMAL SAINS (games/misi-makmal-sains.html)
    // ------------------------------------------------------------------------
    lab: {
      id: 'lab',
      version: 1,
      title: 'Panduan Misi Makmal Sains',
      theme: 'games',
      steps: [
        {
          target: '#lab-hud-score, #lab-hud-lives',
          title: 'Skor & Nyawa Pemain',
          desc: 'Pantau mata yang berjaya dikumpul dan baki nyawa saintis muda anda sepanjang misi mengemas makmal.',
          tip: 'Elakkan menyentuh halangan agar nyawa anda tidak berkurangan.',
          placement: 'bottom'
        },
        {
          target: '#lab-hud-equipment, #lab-hud-inventory-btn',
          title: 'Status Kutipan Radas Makmal',
          desc: 'Matlamat anda adalah mencari dan mengutip 10 radas seperti bikar, mikroskop dan kelalang kon yang berterabur di makmal.',
          tip: 'Ketik butang inventori untuk melihat senarai radas yang telah dikutip.',
          placement: 'bottom'
        },
        {
          target: '#lab-mobile-dpad, #lab-canvas',
          title: 'Kawalan Pergerakan Avatar',
          desc: 'Gunakan D-Pad maya pada skrin telefon atau kekunci anak panah (WASD) pada papan kekunci komputer untuk menggerakkan watak.',
          tip: 'Gerakkan watak mendekati radas untuk mengutipnya secara automatik.',
          placement: 'top'
        },
        {
          target: '#lab-hud-pause-btn, #lab-hud-exit-btn',
          title: 'Kawalan Jeda & Keluar',
          desc: 'Perlukan rehat seketika? Tekan butang jeda (Esc / P) pada bila-bila masa tanpa kehilangan kemajuan permainan anda.',
          tip: 'Ketik butang keluar apabila anda ingin kembali ke Hab Permainan.',
          placement: 'bottom'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // F3. MAZE CHASE (games/klasifikasi-sel.html)
    // ------------------------------------------------------------------------
    maze: {
      id: 'maze',
      version: 1,
      title: 'Panduan Maze Chase 2D',
      theme: 'games',
      steps: [
        {
          target: '#maze-sticky-question-panel, #maze-question-text',
          title: 'Soalan Cabaran Semasa',
          desc: 'Baca soalan biologi sel di bahagian atas skrin. Kenal pasti pilihan jawapan yang tepat sebelum melangkah ke laluan maze.',
          tip: 'Pilihan jawapan (Zon A, B, C, D) ditandakan dengan jelas dalam kawasan maze.',
          placement: 'bottom'
        },
        {
          target: '#maze-hud-score, #maze-hud-lives',
          title: 'Mata Ganjaran & Nyawa',
          desc: 'Kumpulkan mata bagi setiap jawapan yang betul. Berhati-hati dengan virus yang meronda di lorong-lorong maze!',
          tip: 'Kutip kuasa tambahan (power-up) untuk meningkatkan kelajuan avatar anda.',
          placement: 'bottom'
        },
        {
          target: '#maze-mobile-dpad, #maze-canvas',
          title: 'Kawalan Pergerakan Maze',
          desc: 'Kawal arah avatar menggunakan D-Pad sentuhan atau kekunci anak panah. Rancang laluan anda dengan bijak.',
          tip: 'Jangan terperangkap di sudut mati semasa virus sedang mendekat!',
          placement: 'top'
        },
        {
          target: '#maze-hud-pause-btn',
          title: 'Jeda Permainan',
          desc: 'Ketik butang ini untuk menjeda permainan dan membaca semula objektif misi secara tenang.',
          tip: 'Masa dan kedudukan avatar anda akan kekal disimpan semasa jeda.',
          placement: 'bottom'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // G. KOTAK ARSELNEL — 5 PANDUAN KONTEKSTUAL (PHASE 2.12)
    // ------------------------------------------------------------------------
    kotak_arselnel: {
      id: 'kotak_arselnel',
      version: 3,
      title: 'Panduan Asas Kotak ARSelNel',
      theme: 'ar',
      steps: [
        {
          target: '.ar-title-badge, .ar-top-hud, #btn-back-dashboard',
          title: 'Selamat Datang ke Kotak ARSelNel!',
          desc: 'Benarkan akses kamera apabila diminta, kemudian halakan kamera ke mana-mana 5 kad AR rasmi untuk menghidupkan Video, Nota, Sel Haiwan 3D, Sel Tumbuhan 3D atau Makmal Sel.',
          tip: 'Pastikan pencahayaan bilik terang dan sekata supaya pengesanan kad AR pantas.',
          placement: 'bottom'
        },
        {
          target: '.scanner-frame, #scanner-overlay, .ar-top-hud',
          title: 'Cara Mengimbas Kad AR',
          desc: 'Posisikan kad AR di dalam bingkai pengimbas pada jarak 20–40 cm. Elakkan pantulan lampu terus pada permukaan kad.',
          tip: 'Anda boleh mengimbas kad bercetak A4 atau paparan kad pada skrin lain.',
          placement: 'top',
          allowFloating: true
        },
        {
          target: '#btn-add-new-scan, #ar-multi-panel-bar',
          title: 'Tambah Imbasan Baharu & Bar Modul Aktif',
          desc: 'Selepas satu modul terbuka, gunakan bar ini untuk menambah imbasan kad AR baharu, bertukar antara modul aktif, atau menutup modul tertentu sahaja melalui butang ×.',
          tip: 'Modul yang telah dikunci pandangan kekal aktif di ruang 360° semasa anda mengimbas kad seterusnya.',
          placement: 'bottom',
          requiresMarker: 'mana-mana Kad AR (Video, Nota, Sel Haiwan atau Sel Tumbuhan)'
        },
        {
          target: '#btn-global-toggle-cam, .btn-global-cam-toggle',
          title: 'Tutup & Buka Kamera',
          desc: 'Ketik Tutup Kamera untuk menjimatkan bateri ketika membaca nota atau menonton video. Ketik Buka Kamera semula apabila mahu mengimbas kad baharu.',
          tip: 'Panel yang telah dikunci pandangan dan model sel 3D kekal berfungsi walaupun kamera ditutup.',
          placement: 'bottom'
        },
        {
          target: '#btn-open-user-guide, .ar-hud-user-guide-btn',
          title: 'Buka Semula Menu Panduan',
          desc: 'Ketik butang Panduan pada bila-bila masa untuk memilih Panduan Interaktif mengikut modul, Panduan Bergambar, atau Panduan Kad AR.',
          tip: 'Anda boleh ulang mana-mana panduan tanpa menjejaskan modul yang sedang dibuka.',
          placement: 'bottom',
          finishText: 'Selesai, Jom Imbas!'
        }
      ]
    },

    kotak_video: {
      id: 'kotak_video',
      version: 3,
      title: 'Panduan Video Pembelajaran',
      theme: 'video',
      steps: [
        {
          target: '#pov-video-lib-controls, #video-lib-controls',
          title: 'Tapis Bab & Cari Video',
          desc: 'Gunakan tab Semua / Bab 1 / Bab 2 dan kotak carian untuk mencari video Sains Tingkatan 1 dengan pantas.',
          tip: 'Setiap bab mempunyai warna dan label bab tersendiri supaya mudah dibezakan.',
          placement: 'bottom',
          requiresMarker: 'Muka 1: Video Pembelajaran (Index 0)'
        },
        {
          target: '#pov-video-cards-scroll, #video-cards-scroll',
          title: 'Pilih Video daripada Pustaka',
          desc: 'Setiap kad video memaparkan lakaran 16:9, tajuk penuh, kategori dan tempoh masa. Ketik mana-mana kad untuk mula memainkan video.',
          tip: 'Video hanya dimuatkan apabila anda memilihnya bagi menjimatkan data dan bateri.',
          placement: 'top',
          requiresMarker: 'Muka 1: Video Pembelajaran (Index 0)'
        },
        {
          target: '#pov-player-frame, #pov-btn-change-video',
          title: 'Mainkan Video & Tukar Video',
          desc: 'Mainkan atau jeda video terus di dalam panel AR. Ketik Tukar Video pada bila-bila masa untuk kembali ke pustaka tanpa perlu mengimbas semula kad.',
          tip: 'Pilihan bab dan carian terakhir anda dikekalkan apabila anda menekan Tukar Video.',
          placement: 'top',
          requiresMarker: 'Muka 1: Video Pembelajaran (Index 0)'
        },
        {
          target: '#pov-toolbar',
          title: 'Kawalan Saiz Panel Video',
          desc: 'Pilih saiz S, M, L, Saiz Bebas atau Mod Imersif untuk membesarkan panel video. Nisbah aspek 16:9 video kekal tepat tanpa herotan.',
          tip: 'Gunakan Pusatkan Panel atau Reset Saiz apabila mahu kembali ke paparan normal.',
          placement: 'bottom',
          requiresMarker: 'Muka 1: Video Pembelajaran (Index 0)'
        },
        {
          target: '#pov-btn-anchor, #pov-btn-exit-pov',
          title: 'Kunci Pandangan & Keluar Pandangan',
          desc: 'Ketik Kunci Pandangan untuk meletakkan panel video pada arah ruang 360° pilihan anda. Ketik Keluar Pandangan untuk melepaskan kunci arah.',
          tip: 'Anda boleh mengunci Video di sebelah kiri dan Nota di sebelah kanan serentak!',
          placement: 'top',
          requiresMarker: 'Muka 1: Video Pembelajaran (Index 0)',
          finishText: 'Faham!'
        }
      ]
    },

    kotak_nota: {
      id: 'kotak_nota',
      version: 3,
      title: 'Panduan Nota Interaktif',
      theme: 'notes',
      steps: [
        {
          target: '#pov-nota-lib-controls, #nota-lib-controls',
          title: 'Pilih Bab 1 atau Bab 2 & Cari Nota',
          desc: 'Tapis nota mengikut bab menggunakan tab berwarna — biru untuk Bab 1 dan hijau untuk Bab 2 — atau taip tajuk di kotak carian.',
          tip: 'Semua nota disusun mengikut urutan sukatan pelajaran KSSM (Topik 1, 2, 3 dan rumusan).',
          placement: 'bottom',
          requiresMarker: 'Muka 2: Nota Interaktif (Index 1)'
        },
        {
          target: '#pov-nota-cards-scroll, #pov-nota-btn-change-content',
          title: 'Buka Nota & Tukar Nota',
          desc: 'Ketik kad nota untuk mula membaca. Gunakan butang Tukar Nota untuk kembali memilih nota lain tanpa membuka kunci pandangan.',
          tip: 'Label "Sedang Dibuka" menandakan nota yang sedang aktif.',
          placement: 'top',
          requiresMarker: 'Muka 2: Nota Interaktif (Index 1)'
        },
        {
          target: '#pov-btn-nota-next, #pov-btn-nota-zoom-in, .nota-reader-toolbar',
          title: 'Halaman PDF & Zum Kandungan',
          desc: 'Gunakan Sebelum / Seterusnya untuk bertukar halaman, dan butang zum (+ / −) untuk membesarkan teks atau rajah di dalam nota.',
          tip: 'Zum PDF adalah berasingan daripada ubah saiz panel — menukar satu tidak menetapkan semula yang lain.',
          placement: 'bottom',
          requiresMarker: 'Muka 2: Nota Interaktif (Index 1)'
        },
        {
          target: '#pov-nota-size-free, #pov-nota-size-immersive, #pov-nota-toolbar',
          title: 'Saiz S/M/L, Saiz Bebas & Mod Imersif',
          desc: 'Selain S, M dan L, aktifkan Saiz Bebas (tarik sisi/bucu panel) atau Mod Imersif (150%–300%) supaya panel menjadi lebih besar daripada skrin seperti skrin pawagam maya. Pusing atau dongakkan peranti untuk melihat bahagian lain panel!',
          tip: 'Gunakan Pusatkan Panel dan Reset Saiz pada bar atas atau bar kawalan bawah untuk kembali ke saiz asal.',
          placement: 'bottom',
          requiresMarker: 'Muka 2: Nota Interaktif (Index 1)'
        },
        {
          target: '#pov-nota-btn-anchor, #pov-nota-btn-exit-pov',
          title: 'Kunci Pandangan & Keluar Pandangan',
          desc: 'Kunci panel Nota pada arah ruang 360° pilihan anda supaya anda boleh merujuk nota sambil meneroka model sel 3D.',
          tip: 'Ketik Keluar Pandangan pada bila-bila masa untuk melepaskan kunci arah.',
          placement: 'top',
          requiresMarker: 'Muka 2: Nota Interaktif (Index 1)',
          finishText: 'Faham!'
        }
      ]
    },

    kotak_sel3d: {
      id: 'kotak_sel3d',
      version: 3,
      title: 'Panduan Sel Haiwan & Sel Tumbuhan 3D',
      theme: 'cellquest',
      steps: [
        {
          target: '#cq-hud-overlay, #ar-multi-panel-bar',
          title: 'Imbas & Bezakan Sel Haiwan dan Sel Tumbuhan',
          desc: 'Imbas Muka 4 (Index 3) untuk Sel Haiwan (penunjuk biru) dan Muka 5 (Index 4) untuk Sel Tumbuhan (penunjuk hijau). Kedua-duanya boleh aktif serentak!',
          tip: 'Pilih sel yang mahu dikawal menggunakan butang penukar Sel Haiwan / Sel Tumbuhan pada bar kawalan bawah.',
          placement: 'top',
          requiresMarker: 'Muka 4 (Sel Haiwan) atau Muka 5 (Sel Tumbuhan)'
        },
        {
          target: '#cq-organelle-card, #cq-hint-pill',
          title: 'Sentuh Organel, Exploded View & Living Cell',
          desc: 'Ketik mana-mana organel pada model 3D untuk membaca fungsinya. Gunakan bar Exploded View untuk memisahkan organel, tekan Terokai Organel bagi fokus individu, dan tonton 11 animasi fungsi Living Cell (46 langkah).',
          tip: 'Bandingkan kehadiran dinding sel, kloroplas dan vakuol pusat besar antara Sel Haiwan dan Sel Tumbuhan.',
          placement: 'top',
          requiresMarker: 'Muka 4 (Sel Haiwan) atau Muka 5 (Sel Tumbuhan)'
        },
        {
          target: '#cq-btn-pov-lock, #cq-btn-reposition',
          title: 'Kunci Pandangan 3DoF, Alih Arah & Ubah Saiz',
          desc: 'Ketik Kunci Pandangan untuk menambat sel di ruang 360°. Gunakan Alih Arah untuk meletakkan model di arah baharu, atau seret dan laras saiz model dengan selesa.',
          tip: 'Anda boleh mengunci Video, Nota, Sel Haiwan dan Sel Tumbuhan secara serentak tanpa gangguan.',
          placement: 'top',
          requiresMarker: 'Muka 4 (Sel Haiwan) atau Muka 5 (Sel Tumbuhan)'
        },
        {
          target: '#cq-btn-exit-pov, #cq-active-cell-switcher',
          title: 'Kawalan Bebas & Keluar Pandangan',
          desc: 'Setiap sel mempunyai kawalan kunci arah yang bebas. Membuka kunci atau menutup Sel Haiwan tidak akan mengganggu Sel Tumbuhan.',
          tip: 'Ketik Keluar Pandangan untuk mengembalikan sel supaya mengikuti kad AR semula.',
          placement: 'top',
          requiresMarker: 'Muka 4 (Sel Haiwan) atau Muka 5 (Sel Tumbuhan)',
          finishText: 'Faham!'
        }
      ]
    },

    kotak_pelbagai_modul: {
      id: 'kotak_pelbagai_modul',
      version: 3,
      title: 'Panduan Pembelajaran Pelbagai Modul',
      theme: 'ar',
      steps: [
        {
          target: '#ar-multi-panel-bar, .ar-top-hud',
          title: 'Langkah 1: Imbas & Kunci Video + Nota',
          desc: '1) Imbas kad Video (Muka 1) dan tekan Kunci Pandangan. 2) Tekan + Tambah Imbasan Baharu, imbas kad Nota (Muka 2) dan kunci Nota pada arah berbeza.',
          tip: 'Letakkan Video di kiri dan Nota di kanan seperti meja belajar maya 360°!',
          placement: 'bottom',
          allowFloating: true
        },
        {
          target: '#ar-multi-panel-bar, #btn-add-new-scan',
          title: 'Langkah 2: Tambah Sel Haiwan & Sel Tumbuhan 3D',
          desc: '3) Imbas kad Sel Haiwan (Muka 4) dan kunci pandangannya. 4) Imbas kad Sel Tumbuhan (Muka 5) dan kunci secara berasingan.',
          tip: 'Keempat-empat modul (Video, Nota, Sel Haiwan, Sel Tumbuhan) boleh aktif serentak.',
          placement: 'bottom',
          allowFloating: true
        },
        {
          target: '#ar-multi-panel-bar, #btn-global-toggle-cam',
          title: 'Langkah 3: Teroka 360° & Urus Modul Secara Bebas',
          desc: 'Pusingkan telefon atau iPad anda untuk melihat setiap modul yang dikunci. Pilih, alih arah, atau tutup (×) modul tertentu sahaja daripada bar atas tanpa mengganggu modul lain.',
          tip: 'Anda boleh menekan Tutup Kamera selepas semua modul dikunci untuk menjimatkan bateri.',
          placement: 'bottom',
          allowFloating: true,
          finishText: 'Siap Meneroka!'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // H1. PROFIL (profil/code.html)
    // ------------------------------------------------------------------------
    profile: {
      id: 'profile',
      version: 1,
      title: 'Panduan Profil Saintis Muda',
      theme: 'profile',
      steps: [
        {
          target: '#profile-avatar-preview, .ars-avatar-list, .ars-big-avatar',
          title: '8 Avatar Moden & Muat Naik Gambar',
          desc: 'Pilih daripada 8 avatar Saintis Muda Tingkatan 1 yang moden (avatar lalai ditetapkan secara automatik mengikut jantina) atau muat naik gambar profil anda sendiri.',
          tip: 'Avatar baharu disegerakkan serta-merta pada Dashboard, Bar Sisi, Bar Atas dan Profil. Format PNG, JPG atau WebP disokong.',
          placement: 'bottom'
        },
        {
          target: '#profile-nickname, #profile-name, #profile-edit-settings-link',
          title: 'Nama Paparan, Nama Panggilan & Maklumat Kelas',
          desc: 'Kemaskini nama paparan dan nama panggilan anda di sini. Tahap pembelajaran ditetapkan kepada Tingkatan 1, manakala nama kelas bebas dan jantina boleh dikemas kini melalui halaman Tetapan.',
          tip: 'Akaun lama kekal serasi sepenuhnya tanpa perlu mendaftar semula.',
          placement: 'top'
        },
        {
          target: '#profile-quiz-count, #profile-lesson-count',
          title: 'Statistik Aktiviti Pembelajaran',
          desc: 'Pantau bilangan kuiz yang telah anda selesaikan, nota yang telah dibaca, dan markah terbaik yang pernah dicapai.',
          tip: 'Statistik ini dikemas kini secara automatik setiap kali anda belajar.',
          placement: 'top'
        },
        {
          target: '#profile-badges',
          title: 'Lencana Pencapaian',
          desc: 'Koleksi lencana kejayaan anda seperti Saintis Unggul, Pakar Sel, dan Penjelajah Makmal yang berjaya dibuka!',
          tip: 'Selesaikan lebih banyak kuiz dan misi untuk membuka kesemua lencana.',
          placement: 'top'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // H2. TETAPAN (tetapan/code.html)
    // ------------------------------------------------------------------------
    settings: {
      id: 'settings',
      version: 1,
      title: 'Panduan Tetapan Sistem',
      theme: 'settings',
      steps: [
        {
          target: '#settings-account-info-card, #setting-class-name',
          title: 'Maklumat Akaun Murid (Kelas & Jantina)',
          desc: 'Masukkan nama kelas Tingkatan 1 sekolah anda secara bebas (contoh: 1 Amanah, 1 STEM) dan pilih atau kemas kini jantina akaun anda.',
          tip: 'Perubahan disimpan terus ke akaun anda. Akaun lama tanpa jantina kekal berfungsi tanpa paksaan.',
          placement: 'bottom'
        },
        {
          target: '#settings-language-card, #setting-language',
          title: 'Penukar Bahasa BM / EN (DLP)',
          desc: 'Tukar antara Bahasa Melayu (lalai KSSM) dan English (DLP) secara langsung tanpa memuat semula halaman.',
          tip: 'Pilihan bahasa disimpan secara konsisten merentasi semua modul ARSelNel.',
          placement: 'bottom'
        },
        {
          target: '#setting-appearance',
          title: 'Tema Penampilan (Cerah / Gelap)',
          desc: 'Pilih tema paparan cerah untuk suasana belajar waktu siang atau mod gelap yang selesa untuk mata pada waktu malam.',
          tip: 'Pilihan tema akan diaplikasikan ke seluruh halaman ARSelNel.',
          placement: 'bottom'
        },
        {
          target: '#setting-font, #setting-font-value',
          title: 'Saiz Tulisan (Tipografi)',
          desc: 'Laraskan saiz tulisan (Kecil, Sederhana, Besar) supaya teks nota dan arahan dapat dibaca dengan mudah dan selesa.',
          tip: 'Saiz tulisan yang sesuai mengelakkan keletihan mata.',
          placement: 'bottom'
        },
        {
          target: '#setting-contrast, #setting-reduced-motion',
          title: 'Aksesibiliti & Pengurangan Animasi',
          desc: 'Aktifkan mod kontras tinggi untuk teks lebih jelas, atau kurangkan animasi jika anda mengalami sensitiviti pergerakan skrin.',
          tip: 'Direka untuk memastikan semua murid dapat belajar dengan selesa.',
          placement: 'top'
        },
        {
          target: '#setting-sound, #reset-progress',
          title: 'Bunyi & Pengurusan Kemajuan',
          desc: 'Kawal kesan bunyi permainan dan latar belakang, atau tetapkan semula kemajuan pembelajaran anda jika ingin mengulang kaji dari awal.',
          tip: 'Tetapan anda disimpan dengan selamat dalam storan peranti anda.',
          placement: 'top'
        }
      ]
    }
  };

  // Expose to global namespace
  global.ARSELNEL_TOUR_CONFIGS = TOUR_CONFIGS;

})(typeof window !== 'undefined' ? window : this);
