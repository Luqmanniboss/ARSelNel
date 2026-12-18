/**
 * ARSELNEL — MANUAL PENGGUNAAN 2.0 (PANDUAN SAINTIS MUDA)
 * Interactive Controller for 8 Form-1 Science Missions
 *
 * Supports:
 * - 8 Mission Tabs with Icons and Numbers
 * - Progress Bar Tracking with Percentage
 * - Full Step-by-Step Numbered Instructions
 * - Real Screenshots with Lightbox Image Zoom
 * - "Cuba Sekarang!" Action Links
 * - Keyboard Navigation (ArrowLeft, ArrowRight, Home, End)
 * - LocalStorage State Persistence per Student
 */

(function () {
  'use strict';

  // =========================================================================
  // 0. BULLETPROOF SVG ICONS DICTIONARY (OFFLINE & NETWORK RESILIENCE)
  // =========================================================================
  const SVG_ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
    auto_stories: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M19 1l-5 5v11l5-4.5V1zM4 6v11.5L9 22V6.5L4 6zm17-2.5V16c0 .55-.45 1-1 1h-5l-4 3.5V3.5c0-.55.45-1 1-1h6.5c.38 0 .73.22.89.56l1.61 3.44z"/></svg>',
    play_circle: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>',
    smart_toy: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M20 9V7c0-1.1-.9-2-2-2h-3c0-1.66-1.34-3-3-3S9 3.34 9 5H6c-1.1 0-2 .9-2 2v2c-1.66 0-3 1.34-3 3s1.34 3 3 3v4c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4c1.66 0 3-1.34 3-3s-1.34-3-3-3zM7.5 11.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S9.83 13 9 13s-1.5-.67-1.5-1.5zM16 17H8v-2h8v2zm-1-4c-.83 0-1.5-.67-1.5-1.5S14.17 10 15 10s1.5.67 1.5 1.5S15.83 13 15 13z"/></svg>',
    sports_esports: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M21.58 16.09l-1.09-7.66C20.21 6.46 18.52 5 16.53 5H7.47C5.48 5 3.79 6.46 3.51 8.43l-1.09 7.66C2.2 17.63 3.39 19 4.94 19c.68 0 1.32-.27 1.8-.75L9 16h6l2.25 2.25c.48.48 1.13.75 1.8.75 1.56 0 2.75-1.37 2.53-2.91zM11 11H9v2H8v-2H6v-1h2V8h1v2h2v1zm4-1.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm2 3c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>',
    view_in_ar: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M19 7h-2V5c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zm-7-2h2v2h-2V5zm6 14H6V9h12v10zm-6-8l4 2.5v5l-4 2.5-4-2.5v-5l4-2.5z"/></svg>',
    qr_code_scanner: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M9.5 6.5v3h-3v-3h3M11 5H5v6h6V5zm-1.5 9.5v3h-3v-3h3M11 13H5v6h6v-6zm9.5-6.5v3h-3v-3h3M20 5h-6v6h6V5zm-2 10h-2v2h2v-2zm-2-2h-2v2h2v-2zm-2 2h-2v2h2v-2zm2 2h-2v2h2v-2zm2 2h-2v2h2v-2zM2 2h5v2H4v3H2V2zm20 0v5h-2V4h-3V2h5zM4 20v-3H2v5h5v-2H4zm18-3v5h-5v-2h3v-3h2z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>',
    arrow_back: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
    arrow_forward: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>',
    explore: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm2.4-12.4l-4.8 2.4-2.4 4.8 4.8-2.4 2.4-4.8z"/></svg>',
    school: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z"/></svg>',
    restart_alt: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg>',
    zoom_in: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zm.5-7H9v2H7v1h2v2h1v-2h2V9h-2z"/></svg>',
    lightbulb: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7zm2.85 11.1l-.85.6V16h-4v-1.3l-.85-.6A4.997 4.997 0 0 1 7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.63-.8 3.16-2.15 4.1z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    task_alt: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M22 5.18L10.59 16.6l-4.24-4.24 1.41-1.41 2.83 2.83 10-10L22 5.18zM19.79 10.22C19.92 10.79 20 11.39 20 12c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8c1.58 0 3.04.46 4.28 1.25l1.44-1.44A9.9 9.9 0 0 0 12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-1.19-.22-2.33-.6-3.39l-1.61 1.61z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>',
    notifications: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>',
    local_fire_department: '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/></svg>'
  };

  function renderIcon(iconName, extraClass = '') {
    return `<span class="material-symbols-outlined ${extraClass}" data-icon="${iconName}" aria-hidden="true">${iconName}</span>`;
  }

  // =========================================================================
  // 1. DATA 8 MISI UTAMA ARSELNEL SCIENCE ADVENTURE
  // =========================================================================
  const MISSIONS = [
    {
      id: 'misi-1',
      num: 1,
      badge: 'MISI 01 • ASAS SISTEM',
      icon: 'home',
      color: '#4f46e5',
      bgLight: '#eef2ff',
      shortTitle: 'Kenali ARSelNel',
      title: 'Misi 1: Kenali ARSelNel — Pintu Masuk Pengembaraan Sains',
      lead: 'Terokai cara mendaftar akaun dengan nama kelas bebas dan jantina, log masuk, menggunakan penukar bahasa BM/EN serta menguasai Dashboard dan bar sisi mudah alih ARSelNel.',
      routeLabel: 'halaman_utama/code.html',
      actionUrl: '../halaman_utama/code.html',
      actionText: 'Buka Dashboard',
      screenshot: '../assets/manual/misi1_dashboard_v528.webp?v=5.2.8',
      caption: 'Paparan Dashboard ARSelNel terkini dengan kad Daily Active Streak, ikon api bar atas, penukar BM/EN dan bar sisi navigasi.',
      steps: [
        {
          title: 'Daftar Akaun Baharu (Kelas Bebas & Jantina)',
          desc: 'Buka halaman pendaftaran. Tahap ditetapkan kepada Tingkatan 1, masukkan nama kelas sekolah anda secara bebas (contoh: 1 Amanah, 1 STEM), dan pilih jantina (Lelaki/Perempuan) untuk menetapkan avatar lalai moden secara automatik.'
        },
        {
          title: 'Log Masuk & Keserasian Akaun Lama',
          desc: 'Masukkan emel dan kata laluan akaun anda. Murid sedia ada (akaun lama) kekal boleh log masuk tanpa perlu mendaftar semula atau mengisi jantina secara paksa.'
        },
        {
          title: 'Navigasi Dashboard & Penukar Bahasa BM / EN',
          desc: 'Dashboard memaparkan kad Daily Active Streak, cadangan harian, statistik kemajuan, dan pautan pantas modul. Tukar Bahasa Melayu (KSSM) atau English (DLP) secara langsung pada bar atas tanpa memuat semula halaman.'
        },
        {
          title: 'Bar Sisi Desktop & Bar Sisi Mudah Alih Boleh Tatal',
          desc: 'Gunakan bar sisi di sebelah kiri (atau ketik ikon menu pada telefon dan tatal ke atas/bawah) untuk mencapai semua menu: Dashboard, CellQuest, Nota, Video, Tanya AI, Kuiz & Permainan, Profil, Tetapan dan Log Keluar.'
        }
      ],
      tip: 'Setiap halaman mempunyai butang Panduan Halaman (ikon ?) di bar atas untuk memaparkan panduan langkah demi langkah secara interaktif.'
    },
    {
      id: 'misi-2',
      num: 2,
      badge: 'MISI 02 • SMART NOTES',
      icon: 'auto_stories',
      color: '#0d9488',
      bgLight: '#f0fdfa',
      shortTitle: 'Nota Interaktif',
      title: 'Misi 2: Smart Notes — Nota Slaid Interaktif Sains KSSM',
      lead: 'Baca ringkasan padat silibus Bab 2, conteng nota menggunakan pen digital, dan muat turun slaid ke fail PDF.',
      routeLabel: 'nota_pembelajaran/slaid_interaktif.html',
      actionUrl: '../nota_pembelajaran/code.html',
      actionText: 'Buka Modul Nota',
      screenshot: '../assets/manual/misi2_nota_interaktif.png?v=2.1.0',
      caption: 'Penonton slaid pintar ARSELNEL dengan sokongan pen conteng digital, pemadam, zum, dan muat turun PDF.',
      steps: [
        {
          title: 'Pilih Topik Nota Sains',
          desc: 'Tekan menu "Nota" pada bar sisi. Pilih topik seperti Struktur Sel Haiwan & Tumbuhan, Fungsi Organel, atau Jadual Perbandingan Sel.'
        },
        {
          title: 'Buka Pembaca Slaid Pintar',
          desc: 'Tekan butang "Buka Slaid" untuk memulakan mod pembacaan slaid beranimasi yang dioptimumkan untuk skrin komputer dan tablet.'
        },
        {
          title: 'Navigasi Halaman Slaid',
          desc: 'Tekan butang anak panah kiri (←) atau kanan (→), atau leret jari anda pada skrin sentuh telefon/iPad untuk bertukar helaian slaid.'
        },
        {
          title: 'Gunakan Pen Digital & Pemadam Anotasi',
          desc: 'Tekan ikon pen untuk menconteng, membulatkan istilah sains penting, atau mencatat nota terus di atas slaid! Tekan pemadam jika ingin membetulkannya.'
        },
        {
          title: 'Zum Masuk & Mod Skrin Penuh',
          desc: 'Gunakan butang zum (+) untuk melihat gambar rajah sel secara terperinci, dan butang skrin penuh (⛶) untuk ruang bacaan luas tanpa gangguan.'
        },
        {
          title: 'Muat Turun Nota ke Fail PDF',
          desc: 'Tekan butang "Muat Turun PDF" untuk menyimpan dokumen nota sains lengkap ke peranti anda bagi rujukan ulangkaji di rumah.'
        }
      ],
      tip: 'Contengan pen digital anda disimpan secara automatik pada peranti anda, membolehkan anda mengulangkaji nota peribadi bila-bila masa!'
    },
    {
      id: 'misi-3',
      num: 3,
      badge: 'MISI 03 • TEATER SAINS',
      icon: 'play_circle',
      color: '#ea580c',
      bgLight: '#fff7ed',
      shortTitle: 'Video Pembelajaran',
      title: 'Misi 3: Teater Sains — Tonton Animasi 3D & Eksperimen Makmal',
      lead: 'Fahami proses biologi mikroskopik melalui simulasi 3D dan tonton demonstrasi penyediaan slaid sel di makmal sains.',
      routeLabel: 'perpustakaan_video/code.html',
      actionUrl: '../perpustakaan_video/code.html',
      actionText: 'Tonton Video Sains',
      screenshot: '../assets/manual/misi3_video_pembelajaran.png?v=2.1.0',
      caption: 'Perpustakaan video pembelajaran ARSELNEL dengan pemain video interaktif dan ringkasan konsep KSSM.',
      steps: [
        {
          title: 'Buka Perpustakaan Video Sains',
          desc: 'Klik menu "Video" pada bar sisi untuk melihat senarai video animasi 3D dan eksperimen makmal mikroskop yang disediakan.'
        },
        {
          title: 'Pilih Video yang Ingin Dipelajari',
          desc: 'Pilih tajuk seperti "Simulasi Respirasi di Mitokondria" atau "Penyediaan Slaid Sel Pipi & Sel Bawang" untuk memulakan tayangan.'
        },
        {
          title: 'Kawal Main & Jeda Video',
          desc: 'Tekan butang Main (▶) untuk mula menonton dan butang Jeda (⏸) apabila anda ingin berhenti seketika untuk mencatat fakta sains.'
        },
        {
          title: 'Garis Masa & Pelarasan Audio',
          desc: 'Seret penunjuk garis masa untuk mengulang babak eksperimen yang sukar, dan laraskan kelantangan audio menggunakan ikon pembesar suara.'
        },
        {
          title: 'Tonton dalam Mod Skrin Penuh',
          desc: 'Tekan ikon skrin penuh di penjuru video untuk visual teater yang jelas. Di bahagian bawah video, baca ringkasan fakta penting KSSM.'
        }
      ],
      tip: 'Tonton video demonstrasi penyediaan slaid sel pipi sebelum kelas amali makmal sekolah anda bermula supaya eksperimen anda berjalan lancar!'
    },
    {
      id: 'misi-4',
      num: 4,
      badge: 'MISI 04 • TUTOR MAYA',
      icon: 'smart_toy',
      color: '#0284c7',
      bgLight: '#f0f9ff',
      shortTitle: 'SelBot AI',
      title: 'Misi 4: Tanya SelBot AI — Pembantu Sains Pintar Peribadi Anda',
      lead: 'Tanya apa sahaja kemusykilan biologi sel Tingkatan 1 kepada SelBot AI yang dikuasakan oleh kecerdasan buatan Google Gemini.',
      routeLabel: 'selbot_ai/code.html',
      actionUrl: '../selbot_ai/code.html',
      actionText: 'Buka Tanya AI',
      screenshot: '../assets/manual/misi4_selbot_ai.png?v=2.1.0',
      caption: 'Antaramuka sembang pintar SelBot AI dengan cadangan soalan pantas dan sejarah perbualan awan.',
      steps: [
        {
          title: 'Buka Modul Tanya AI',
          desc: 'Klik menu "Tanya AI" pada bar sisi untuk memasuki bilik sembang pintar bersama SelBot.'
        },
        {
          title: 'Taipkan Soalan Sains Anda',
          desc: 'Taipkan soalan anda pada kotak input (contohnya: "Apakah fungsi nukleus dalam sel?") dan tekan butang Hantar (➤) atau kekunci Enter.'
        },
        {
          title: 'Gunakan Cip Tindakan Pantas',
          desc: 'Malas menaip? Klik sahaja cip soalan pantas seperti 🧬 Fungsi Nukleus, 🌿 Haiwan vs Tumbuhan, atau ⚡ Fungsi Mitokondria untuk jawapan segera!'
        },
        {
          title: 'Mulakan Perbualan Baharu',
          desc: 'Tekan butang "+ Baharu" di bar atas bilik sembang apabila anda ingin memulakan topik perbincangan sains yang berbeza.'
        },
        {
          title: 'Buka Sejarah Sembang Terdahulu',
          desc: 'Tekan butang "Sejarah" untuk menyemak semula sesi soal jawab anda yang terdahulu. Semua perbualan disimpan dengan selamat di awan Supabase.'
        },
        {
          title: 'Gunakan AI Secara Berhemah',
          desc: 'Tanya soalan yang berkaitan dengan silibus sains sekolah dan sentiasa buat semakan silang jawapan bersama buku teks KSSM anda.'
        }
      ],
      tip: 'SelBot AI ialah modul bilik sembang utama — ia TIDAK memerlukan kad marker fizikal dan boleh diakses secara langsung bila-bila masa!'
    },
    {
      id: 'misi-5',
      num: 5,
      badge: 'MISI 05 • ARKED GAMIFIKASI',
      icon: 'sports_esports',
      color: '#7c3aed',
      bgLight: '#f5f3ff',
      shortTitle: 'Kuiz & Permainan',
      title: 'Misi 5: Arked Gamifikasi — 5 Cabaran Permainan Sains',
      lead: 'Uji kefahaman sains sel anda melalui 5 permainan arked interaktif, kumpul markah tinggi dan takluki papan pendahulu!',
      routeLabel: 'hab_permainan/code.html',
      actionUrl: '../hab_permainan/code.html',
      actionText: 'Masuk Hab Permainan',
      screenshot: '../assets/manual/misi5_permainan_sains.png?v=2.1.0',
      caption: 'Hab Permainan Sains ARSELNEL dengan 5 pilihan arked interaktif dan paparan skor pencapaian.',
      steps: [
        {
          title: 'Buka Hab Permainan Sains',
          desc: 'Klik menu "Kuiz & Permainan" pada bar sisi untuk melihat 5 cabaran permainan yang tersedia untuk dimainkan.'
        },
        {
          title: 'Game 1: Labelkan Organel Sel',
          desc: 'Tarik dan lepaskan label nama organel sel pada gambar rajah sel haiwan dan sel tumbuhan dengan tepat sebelum masa tamat.'
        },
        {
          title: 'Game 2: Maze Chase (Misi Sel)',
          desc: 'Permainan arked 2D! Gunakan Joystick Maya pada skrin sentuh telefon/iPad (atau kekunci WASD). Baca soalan sains, tuju ke zon jawapan betul, dan elak virus!'
        },
        {
          title: 'Game 3: Susun Organisasi Kehidupan',
          desc: 'Susun hierarki organisasi hidupan mengikut urutan sains yang betul: Sel → Tisu → Organ → Sistem → Organisma.'
        },
        {
          title: 'Game 4: Kuiz Saintis Muda',
          desc: 'Jawab soalan aneka pilihan secara pantas dan tepat untuk menguji kefahaman konsep asas Bab 2 dan mengumpul bintang ganjaran.'
        },
        {
          title: 'Game 5: Misi Makmal Sains',
          desc: 'Pengembaraan makmal 2D! Gunakan Joystick Maya untuk bergerak membersihkan makmal, kutip 10 radas sains (mikroskop, bikar, dll.), dan selesaikan soalan eksperimen.'
        },
        {
          title: 'Semak Skor di Papan Pendahulu',
          desc: 'Setiap mata yang anda peroleh disimpan ke akaun profil anda. Klik "Papan Pendahulu" untuk melihat kedudukan anda berbanding rakan sekelas!'
        }
      ],
      tip: 'Gunakan joystick maya dengan ibu jari kiri pada skrin telefon anda, dan perhatikan baki nyawa (hati) semasa bermain Maze Chase!'
    },
    {
      id: 'misi-6',
      num: 6,
      badge: 'MISI 06 • MODEL SPASIAL',
      icon: 'view_in_ar',
      color: '#059669',
      bgLight: '#ecfdf5',
      shortTitle: 'CellQuest 3D',
      title: 'Misi 6: CellQuest 3D — Exploded View, Terokai Organel & Living Cell',
      lead: 'Putar model 3D Sel Haiwan dan Sel Tumbuhan, pisahkan organel melalui Exploded View, fokuskan setiap organel secara individu, dan tonton 11 animasi fungsi Living Cell!',
      routeLabel: 'cellquest/code.html',
      actionUrl: '../cellquest/code.html',
      actionText: 'Terokai CellQuest 3D',
      screenshot: '../assets/manual/cellquest_guide/08_living_cell_wall_running.webp',
      caption: 'CellQuest 3D terkini dengan pentas makmal, Exploded View, Terokai Organel 360° dan Living Cell (11 organel • 46 langkah).',
      steps: [
        {
          title: 'Asas CellQuest: Sel Haiwan vs Sel Tumbuhan & Kawalan Kamera',
          desc: 'Tukar antara Sel Haiwan dan Sel Tumbuhan di atas pentas 3D. Komputer: seret kiri untuk pusing 360°, roda tetikus untuk zum, seret kanan untuk anjak. Telefon: seret 1 jari untuk pusing, cubit 2 jari untuk zum, seret 2 jari untuk anjak. Pilih organel pada model atau senarai Kenali Struktur Sel (Struktur utama KSSM & Struktur tambahan).'
        },
        {
          title: 'Exploded View (Slider 0% – 100% & Kawalan Lengkap)',
          desc: 'Buka bar EXPLODED VIEW di bawah model untuk memisahkan organel dari 0% (Paparan Normal) ke 50% hingga 100% dengan label dinamik. Gunakan butang Pisahkan Organel, Cantumkan Semula, Fokus Organel, Muatkan Semua, Reset Pandangan, Papar/Sembunyi Label, ikon ? dan butang lipat/kembang. (Visualisasi pendidikan — dalam sel hidup, organel kekal dalam sitoplasma.)'
        },
        {
          title: 'Terokai Organel (Fokus Individu 360°)',
          desc: 'Pilih organel pada model atau senarai → baca penerangan pada panel maklumat → tekan "🔬 Terokai Organel" untuk fokus dekat di pusat skrin termasuk keratan rentas dalaman (Nukleus, Mitokondrion, Kloroplas) dan tukar Keratan Rentas / Pandangan Luar jika tersedia.'
        },
        {
          title: 'Living Cell (11 Organel • 46 Langkah & 11 Kawalan)',
          desc: 'Tekan "✨ Lihat Fungsi" untuk menonton animasi 3D berpandu (label terapung, anak panah 3D, partikel & rangka struktur konseptual) dalam BM/EN. Kawal dengan: ← Sebelum, Seterusnya →, Berpandu/Auto, ❚❚ Jeda/▶ Main, 🔊 Audio, ↺ Ulang, ✕ Keluar, Zum (−/＋), Putaran (⟲/⟳), ↺ Reset dan ← Kembali ke Sel.'
        },
        {
          title: 'Panduan Halaman 4 Kategori & Makmal Eksplorasi 3D Maya',
          desc: 'Tekan "Panduan Halaman" di bahagian atas CellQuest pada bila-bila masa untuk memilih panduan bergambar (A. Asas CellQuest, B. Exploded View, C. Terokai Organel, D. Living Cell) serta Jelajah Interaktif kontekstual tanpa mengubah kedudukan model anda.'
        }
      ],
      tip: 'Semua ikon organel menggunakan ikon anatomi SVG yang jelas dan konsisten merentasi CellQuest 3D serta Kotak ARSelNel.'
    },
    {
      id: 'misi-7',
      num: 7,
      badge: 'MISI 07 • WEBAR INTERAKTIF',
      icon: 'qr_code_scanner',
      color: '#9333ea',
      bgLight: '#faf5ff',
      shortTitle: 'Kotak ARSelNel',
      title: 'Misi 7: Kotak ARSelNel — 5 Kad AR, Kunci Pandangan 3DoF & 4 Modul Serentak',
      lead: 'Imbas 5 kad penanda MindAR rasmi untuk menghidupkan Video, Nota, Sel Haiwan 3D, Sel Tumbuhan 3D dan Makmal Eksplorasi 3D Maya secara langsung pada kamera anda!',
      routeLabel: 'kotak_arselnel/code.html',
      actionUrl: '../kotak_arselnel/code.html',
      actionText: 'Buka Kotak ARSelNel',
      screenshot: '../assets/manual/misi7_cetak_kad_ar.png?v=2.1.0',
      caption: 'Galeri Cetak Kad AR memaparkan 5 kad penanda rasmi MindAR yang boleh dicetak pada kertas A4.',
      steps: [
        {
          title: 'Kenali 5 Kad Penanda MindAR Rasmi',
          desc: '• Muka 1 (Index 0): Video Pembelajaran<br>• Muka 2 (Index 1): Nota Interaktif KSSM<br>• Muka 4 (Index 3): Model 3D Sel Haiwan<br>• Muka 5 (Index 4): Model 3D Sel Tumbuhan<br>• Muka 6 (Index 5): Makmal Eksplorasi 3D Maya<br><em>Nota: Kandungan AR hanya muncul selepas kad sebenar diimbas menggunakan kamera.</em>'
        },
        {
          title: 'Cetak Kad AR, Muat Turun PDF & Benarkan Akses Kamera',
          desc: 'Cetak kad pada skala 100% A4 daripada CellQuest → Cetak Kad AR (atau gunakan butang Muat Turun PDF Kad AR di iPhone/Android), kemudian buka Kotak ARSelNel dan benarkan akses kamera. Imbas pada jarak 20–40 cm di bawah pencahayaan yang terang dan sekata.'
        },
        {
          title: 'Kunci Pandangan 3DoF (POV Lock) & Alih Arah',
          desc: 'Tekan "Kunci Pandangan" untuk menambat panel atau sel 3D di ruang 360° walaupun kad dialihkan. Tekan "Alih Arah" untuk memindahkan kedudukan modul, atau "Keluar Pandangan" untuk kembali mengikut kad.'
        },
        {
          title: 'Seret, Ubah Saiz Bebas & Mod Imersif (150%–300%)',
          desc: 'Seret panel secara mendatar atau menegak, pilih saiz S / M / L / Saiz Bebas, atau aktifkan Mod Imersif (150%–300%) bagi paparan nota dan video bersaiz besar.'
        },
        {
          title: '4 Modul Serentak + Tambah Imbasan Baharu',
          desc: 'Selepas mengunci satu modul, tekan "+ Tambah Imbasan Baharu" untuk mengimbas kad lain. Video, Nota, Sel Haiwan 3D dan Sel Tumbuhan 3D boleh aktif secara serentak!'
        },
        {
          title: 'Exploded View, Terokai Organel & Living Cell dalam AR',
          desc: 'Pada Sel Haiwan atau Sel Tumbuhan 3D, gunakan Exploded View, Terokai Organel, dan 11 animasi Living Cell dengan tetingkap kompak mesra telefon (Compact / Expanded / Focus).'
        },
        {
          title: 'Tutup & Buka Kamera + Panduan Bergambar',
          desc: 'Tekan "Tutup Kamera" untuk menjimatkan bateri tanpa menutup modul yang dikunci, dan tekan "Buka Kamera" semula bila mahu mengimbas. Menu Panduan turut menyediakan Panduan Interaktif, Panduan Bergambar dan Panduan Kad AR.'
        }
      ],
      tip: 'Jika kad sukar dikesan, elakkan pantulan lampu terus pada kertas berkilat dan pastikan keseluruhan bingkai kad kelihatan jelas dalam kamera.'
    },
    {
      id: 'misi-8',
      num: 8,
      badge: 'MISI 08 • PERIBADI & TETAPAN',
      icon: 'settings',
      color: '#475569',
      bgLight: '#f8fafc',
      shortTitle: 'Profil & Tetapan',
      title: 'Misi 8: Pendaftaran Fleksibel, 8 Avatar Moden, Profil & Tetapan',
      lead: 'Sesuaikan avatar Saintis Muda anda, kemas kini nama kelas Tingkatan 1 bebas dan jantina di Tetapan, serta laraskan bahasa BM/EN dan keselesaan paparan.',
      routeLabel: 'profil/code.html',
      actionUrl: '../profil/code.html',
      actionText: 'Buka Profil Saya',
      screenshot: '../assets/manual/misi8_profil_tetapan_v528.webp?v=5.2.8',
      caption: 'Halaman Profil dengan 8 pilihan avatar moden SVG Tingkatan 1, muat naik gambar profil dan pautan ke Tetapan Akaun.',
      steps: [
        {
          title: '8 Avatar Moden SVG & Muat Naik Gambar Sendiri',
          desc: 'Di halaman Profil Saya, pilih mana-mana daripada 8 avatar Saintis Muda Tingkatan 1 (4 lelaki, 4 perempuan) atau muat naik gambar profil sendiri (PNG, JPG, WebP bawah 8 MB). Avatar baharu disegerakkan pada Dashboard, Bar Sisi dan Bar Atas.'
        },
        {
          title: 'Nama Paparan, Nama Panggilan & Tahap Tingkatan 1',
          desc: 'Kemas kini nama paparan dan nama panggilan anda. Tahap pembelajaran kekal ditetapkan kepada Tingkatan 1 mengikut skop Sains Tingkatan 1 KSSM/DLP.'
        },
        {
          title: 'Tetapan → Maklumat Akaun Murid (Kelas Bebas & Jantina)',
          desc: 'Buka Tetapan untuk mengemas kini nama kelas sekolah anda secara bebas (contoh: 1 Amanah, 1 Bestari, 1 STEM) dan jantina akaun. Akaun lama tanpa rekod jantina kekal berfungsi tanpa paksaan.'
        },
        {
          title: 'Penukar Bahasa BM / EN (DLP) Secara Langsung',
          desc: 'Tukar bahasa antara Bahasa Melayu (lalai) dan English (DLP) di bar atas atau di halaman Tetapan secara langsung tanpa memuat semula halaman.'
        },
        {
          title: 'Paparan Cerah/Gelap, Saiz Tulisan & Aksesibiliti',
          desc: 'Laraskan mod Cerah/Gelap, saiz teks (90%–125%), Kontras Tinggi, dan Kurangkan Pergerakan supaya selesa di semua skrin.'
        },
        {
          title: 'Log Masuk Google (OAuth)',
          desc: 'Bagi murid baharu yang mendaftar menggunakan Google, sistem menyediakan langkah ringkas untuk melengkapkan nama kelas Tingkatan 1 dan jantina selepas log masuk.'
        }
      ],
      tip: 'Akaun sedia ada dengan avatar lama atau foto muat naik kekal dipelihara sepenuhnya dan tidak akan ditimpa secara automatik.'
    },
    {
      id: 'misi-9',
      num: 9,
      badge: 'MISI 09 • DAILY ACTIVE STREAK',
      icon: 'local_fire_department',
      color: '#ea580c',
      bgLight: '#fff7ed',
      shortTitle: 'Daily Streak',
      title: 'Misi 9: Daily Active Streak, Streak Freeze & 6 Lencana Sains',
      lead: 'Bina tabiat belajar konsisten setiap hari! Buka ARSelNel dengan akaun murid yang sah untuk merekodkan hari aktif secara automatik dan kumpul 6 lencana eksklusif.',
      routeLabel: 'halaman_utama/code.html',
      actionUrl: '../halaman_utama/code.html',
      actionText: 'Lihat Streak Saya',
      screenshot: '../assets/manual/misi9_daily_streak_v528.webp?v=5.2.8',
      caption: 'Kad Daily Active Streak, kalendar aktiviti bulanan, baki Streak Freeze (2/2) dan 6 lencana pencapaian sains.',
      steps: [
        {
          title: 'Cara Memperoleh Daily Active Streak (1 Check-in Sehari)',
          desc: 'Anda hanya perlu membuka ARSelNel menggunakan sesi akaun murid yang sah sekali sehari (mengikut waktu Malaysia, <strong>Asia/Kuala_Lumpur</strong>). Anda <strong>tidak perlu</strong> menjawab kuiz, menonton video, atau log keluar dan masuk semula. <em>(Sesi tersimpan pada peranti yang tidak dibuka tidak dikira sebagai hari aktif.)</em>'
        },
        {
          title: 'Ikon Api Bar Atas, Kad Dashboard & Popup Sambutan',
          desc: 'Ikon api di bar atas menunjukkan bilangan hari Streak semasa di setiap halaman. Di Dashboard, kad Daily Active Streak memaparkan Streak Semasa, Streak Terpanjang, Jumlah Hari Aktif dan jalur aktiviti mingguan. Popup sambutan harian muncul sekali sahaja apabila hari baharu direkodkan.'
        },
        {
          title: 'Kalendar Bulanan (Aktif • Dilindungi • Tidak Aktif)',
          desc: 'Ketik kad Streak atau ikon api untuk membuka tetingkap butiran dan menyemak kalendar bulanan: hari jingga menandakan <strong>Hari Aktif</strong>, hari biru ais menandakan <strong>Dilindungi Freeze</strong>, dan hari kelabu menandakan <strong>Tidak Aktif</strong>.'
        },
        {
          title: '2 Streak Freeze Percuma & Isi Semula Automatik',
          desc: 'Setiap murid bermula dengan <strong>2/2 Streak Freeze</strong> percuma (maksimum 2). Jika anda terlepas sehari, 1 Freeze digunakan secara automatik supaya Streak tidak terputus. Hari yang dilindungi Freeze <strong>tidak dikira sebagai hari aktif</strong>. Anda menerima <strong>+1 Streak Freeze</strong> semula (sehingga maksimum 2) selepas setiap <strong>7 hari aktif sebenar</strong>.'
        },
        {
          title: '6 Lencana Pencapaian Sains Rasmi',
          desc: '• <strong>3 Hari (Gangsa / Bronze):</strong> Peneroka Baharu <em>(New Explorer)</em><br>• <strong>7 Hari (Perak / Silver):</strong> Peneroka Aktif <em>(Active Explorer)</em><br>• <strong>14 Hari (Emas / Gold):</strong> Saintis Muda <em>(Young Scientist)</em><br>• <strong>30 Hari (Platinum):</strong> Pakar Sel <em>(Cell Specialist)</em><br>• <strong>60 Hari (Berlian / Diamond):</strong> Saintis Elit <em>(Elite Scientist)</em><br>• <strong>100 Hari (Legenda / Legendary):</strong> Legenda ARSelNel <em>(ARSelNel Legend)</em>'
        },
        {
          title: 'Tabiat Harian, Bukan Skor Penguasaan',
          desc: 'Daily Active Streak direka untuk menggalakkan disiplin dan semangat hadir belajar setiap hari — ia bukan markah peperiksaan atau pengganti penilaian kuiz sains anda.'
        }
      ],
      tip: 'Semua rekod Streak, kalendar dan lencana disahkan secara selamat oleh pelayan mengikut waktu Malaysia (Asia/Kuala_Lumpur) dan terasing sepenuhnya bagi setiap akaun murid.'
    }
  ];

  // English (DLP) mirror of all 9 Missions
  const MISSIONS_EN = [
    {
      id: 'misi-1', num: 1, badge: 'MISSION 01 • GETTING STARTED', icon: 'home', color: '#4f46e5', bgLight: '#eef2ff',
      shortTitle: 'Meet ARSelNel',
      title: 'Mission 1: Meet ARSelNel — Your Gateway to Form 1 Science',
      lead: 'Learn how to register with a flexible class name and gender, sign in, switch BM/EN live, and navigate the ARSelNel Dashboard and scrollable mobile sidebar.',
      routeLabel: 'halaman_utama/code.html', actionUrl: '../halaman_utama/code.html', actionText: 'Open Dashboard',
      screenshot: '../assets/manual/misi1_dashboard_v528.webp?v=5.2.8',
      caption: 'ARSelNel Dashboard featuring the Daily Active Streak card, topbar flame pill, BM/EN switcher, and navigation sidebar.',
      steps: [
        { title: 'Register a New Account (Flexible Class & Gender)', desc: 'Open the registration page. Learning level is fixed to Form 1; type your school’s actual class name freely (e.g. 1 Amanah, 1 STEM) and choose Male or Female to receive a smart default modern avatar.' },
        { title: 'Sign In & Legacy Account Compatibility', desc: 'Sign in with your email and password. Existing legacy student accounts remain fully compatible without re-registering or being forced to enter gender.' },
        { title: 'Dashboard & Live BM / EN Switcher', desc: 'Your Dashboard shows your Daily Active Streak card, daily study recommendation, and quick module links. Switch between Bahasa Melayu (KSSM) and English (DLP) live in the topbar without reloading.' },
        { title: 'Desktop Sidebar & Scrollable Mobile Sidebar', desc: 'Use the left sidebar on desktop — or tap the menu icon on mobile and scroll smoothly up and down — to reach Dashboard, CellQuest, Notes, Videos, Ask AI, Quizzes & Games, Profile, Settings, and Log Out.' }
      ],
      tip: 'Every module page includes a Page Guide (?) button in the topbar to replay the step-by-step interactive walkthrough anytime.'
    },
    {
      id: 'misi-2', num: 2, badge: 'MISSION 02 • SMART NOTES', icon: 'auto_stories', color: '#0d9488', bgLight: '#f0fdfa',
      shortTitle: 'Smart Notes',
      title: 'Mission 2: Smart Notes — Interactive Form 1 Science Slides',
      lead: 'Read concise Chapter 1 & Chapter 2 notes, filter by chapter or keyword, and track your reading progress automatically.',
      routeLabel: 'nota_pembelajaran/code.html', actionUrl: '../nota_pembelajaran/code.html', actionText: 'Open Smart Notes',
      screenshot: '../assets/manual/misi2_nota_interaktif.png?v=2.1.0',
      caption: 'Interactive Form 1 Science Notes library with chapter filters and quick keyword search.',
      steps: [
        { title: 'Open Interactive Notes', desc: 'Select Notes from the sidebar to browse Form 1 KSSM/DLP science topics.' },
        { title: 'Filter by Chapter or Search', desc: 'Use chapter filter tabs or type organelle keywords such as "nucleus" or "chloroplast" to find notes immediately.' },
        { title: 'Read Slides & Track Progress', desc: 'Tap any note card to open the slide/PDF viewer. Completed reading updates your profile statistics automatically.' }
      ],
      tip: 'Reviewing Smart Notes before playing Quizzes & Games helps you earn higher scores and XP.'
    },
    {
      id: 'misi-3', num: 3, badge: 'MISSION 03 • VIDEO LIBRARY', icon: 'play_circle', color: '#e11d48', bgLight: '#fff1f2',
      shortTitle: 'Learning Videos',
      title: 'Mission 3: Video Library — Visual Cell Biology Lessons',
      lead: 'Watch curated Form 1 Science learning videos with concise concept summaries and next-video recommendations.',
      routeLabel: 'perpustakaan_video/code.html', actionUrl: '../perpustakaan_video/code.html', actionText: 'Watch Videos',
      screenshot: '../assets/manual/misi3_video_pembelajaran.png?v=2.1.0',
      caption: 'ARSelNel Video Library organised by chapter and Form 1 Science topic.',
      steps: [
        { title: 'Browse or Search Videos', desc: 'Open Video from the sidebar and filter by chapter or keyword.' },
        { title: 'Play with Concept Summaries', desc: 'Tap any video card to open the player alongside key scientific takeaways.' },
        { title: 'Continue with Recommended Videos', desc: 'Pick related lessons below the player to keep your revision flowing.' }
      ],
      tip: 'Pause and replay tricky organelle sections to master scientific terms cleanly.'
    },
    {
      id: 'misi-4', num: 4, badge: 'MISSION 04 • AI TUTOR', icon: 'smart_toy', color: '#7c3aed', bgLight: '#f5f3ff',
      shortTitle: 'SelBot AI',
      title: 'Mission 4: SelBot AI — Your Form 1 Science Study Buddy',
      lead: 'Ask science questions in BM or English, request simple analogies or HOTS questions, and review saved chat history.',
      routeLabel: 'selbot_ai/code.html', actionUrl: '../selbot_ai/code.html', actionText: 'Chat with SelBot AI',
      screenshot: '../assets/manual/misi4_selbot_ai.png?v=2.1.0',
      caption: 'SelBot AI chat workspace with quick actions, suggested prompts, and saved conversation history.',
      steps: [
        { title: 'Type a Question or Tap a Prompt Chip', desc: 'Ask about any Form 1 Science topic or tap quick suggestion chips such as nucleus function or animal vs plant cell differences.' },
        { title: 'Use Quick Action Buttons', desc: 'Ask SelBot to simplify explanations, give daily-life analogies, or quiz you with HOTS questions in one tap.' },
        { title: 'Start New Chats & Review History', desc: 'Use New Chat to switch topics; previous conversations stay safely saved in your History drawer.' }
      ],
      tip: 'Your own messages and past conversation history are preserved as written when switching BM/EN.'
    },
    {
      id: 'misi-5', num: 5, badge: 'MISSION 05 • SCIENCE GAMES', icon: 'sports_esports', color: '#d97706', bgLight: '#fffbeb',
      shortTitle: 'Quizzes & Games',
      title: 'Mission 5: Quizzes & Science Games — Learn Through Play',
      lead: 'Challenge yourself with 5 active learning games and quizzes, earn XP, and climb the Young Scientist Leaderboard!',
      routeLabel: 'hab_permainan/code.html', actionUrl: '../hab_permainan/code.html', actionText: 'Open Games Hub',
      screenshot: '../assets/manual/misi5_permainan_sains.png?v=2.1.0',
      caption: 'ARSelNel Games Hub featuring interactive Form 1 Science games, quizzes, and leaderboard.',
      steps: [
        { title: 'Explore 5 Active Games & Quizzes', desc: 'Play Label the Organelles, Maze Chase 2D, Organisation of Life, Science Lab Mission, and the Interactive Quiz.' },
        { title: 'Earn XP & Achievement Badges', desc: 'Accurate answers award points and unlock learning badges shown on your Profile.' },
        { title: 'Check the Leaderboard', desc: 'Open the Young Scientist Leaderboard to view top scores across classes.' }
      ],
      tip: 'On mobile, use the on-screen touch D-Pad in 2D arcade games; on desktop, use Arrow or WASD keys.'
    },
    {
      id: 'misi-6', num: 6, badge: 'MISSION 06 • 3D CELL LAB', icon: 'view_in_ar', color: '#059669', bgLight: '#ecfdf5',
      shortTitle: 'CellQuest 3D',
      title: 'Mission 6: CellQuest 3D — Exploded View, Organelle Inspection & Living Cell',
      lead: 'Rotate 3D Animal and Plant cells, separate organelles with Exploded View, inspect individual organelles in 360°, and watch 11 Living Cell functional animations!',
      routeLabel: 'cellquest/code.html', actionUrl: '../cellquest/code.html', actionText: 'Explore CellQuest 3D',
      screenshot: '../assets/manual/cellquest_guide/08_living_cell_wall_running.webp',
      caption: 'Latest CellQuest 3D lab stage with Exploded View, 360° Organelle Inspection, and Living Cell (11 organelles • 46 steps).',
      steps: [
        { title: 'CellQuest Basics: Animal vs Plant Cell & Camera Controls', desc: 'Switch between Animal and Plant cells above the 3D stage. Computer: left-drag to rotate 360°, scroll to zoom, right-drag to pan. Phone: 1-finger drag to rotate, 2-finger pinch to zoom, 2-finger drag to pan. Select organelles on the model or from Explore Cell Structure (KSSM Core & Additional Structures).' },
        { title: 'Exploded View (0% – 100% Slider & Full Controls)', desc: 'Use the EXPLODED VIEW bar below the model to separate organelles from 0% (Normal View) to 50% and 100% with dynamic labels. Includes Explode Cell, Reassemble Cell, Focus Organelle, Fit All, Reset View, Show/Hide Labels, ? help, and collapse toggle. (Educational visualisation — real organelles remain inside cytoplasm.)' },
        { title: 'Explore Organelle (Individual 360° Focus)', desc: 'Select an organelle on the model or list → read its description → tap "🔬 Explore Organelle" to inspect it up close in 360° including cutaway views (Nucleus, Mitochondrion cristae, Chloroplast grana) and Cross-section / Exterior toggle where available.' },
        { title: 'Living Cell (11 Organelles • 46 Steps & 11 Controls)', desc: 'Tap "✨ See Function" to watch guided 3D scientific animations (floating labels, 3D arrows, particles & structural outlines) in BM/EN. Full controls: ← Prev, Next →, Guided/Auto, ❚❚ Pause/▶ Play, 🔊 Audio, ↺ Replay, ✕ Exit, Zoom (−/＋), Rotate (⟲/⟳), ↺ Reset, and ← Back to Cell.' },
        { title: '4-Category Page Guide & Virtual 3D Lab', desc: 'Tap "Page Guide" in CellQuest anytime to choose illustrated guides (A. Basics, B. Exploded View, C. Explore Organelle, D. Living Cell) plus a contextual Interactive Tour without altering your current 3D model state.' }
      ],
      tip: 'All organelle lists use consistent anatomical SVG icons across CellQuest 3D and Kotak ARSelNel.'
    },
    {
      id: 'misi-7', num: 7, badge: 'MISSION 07 • INTERACTIVE WEBAR', icon: 'qr_code_scanner', color: '#9333ea', bgLight: '#faf5ff',
      shortTitle: 'Kotak ARSelNel',
      title: 'Mission 7: Kotak ARSelNel — 5 AR Cards, 3DoF POV Lock & Multi-Module AR',
      lead: 'Scan the 5 official MindAR marker cards to launch Video, Notes, 3D Animal Cell, 3D Plant Cell, and the Virtual 3D Cell Lab in live camera AR!',
      routeLabel: 'kotak_arselnel/code.html', actionUrl: '../kotak_arselnel/code.html', actionText: 'Open Kotak ARSelNel',
      screenshot: '../assets/manual/misi7_cetak_kad_ar.png?v=2.1.0',
      caption: 'AR Card print gallery showing the 5 official MindAR marker cards ready for A4 printing.',
      steps: [
        { title: 'Know the 5 Official MindAR Markers', desc: '• Face 1 (Index 0): Learning Videos<br>• Face 2 (Index 1): Interactive Notes<br>• Face 4 (Index 3): 3D Animal Cell<br>• Face 5 (Index 4): 3D Plant Cell<br>• Face 6 (Index 5): Virtual 3D Exploration Lab<br><em>Note: AR content only appears after you physically scan a card with your camera.</em>' },
        { title: 'Print AR Cards, Download PDF & Allow Camera Access', desc: 'Print cards at 100% A4 scale from CellQuest → Print AR Cards (or use Download AR Cards PDF on iPhone/Android), open Kotak ARSelNel, allow camera access, and scan from 20–40 cm in bright, even lighting.' },
        { title: '3DoF POV Lock & Reposition', desc: 'Tap Lock View to anchor a panel or 3D cell in 360° space even after moving the card away. Use Reposition to place it in a new direction, or Unlock View to resume card tracking.' },
        { title: 'Drag, Free Resize & Immersive Mode (150%–300%)', desc: 'Drag panels horizontally or vertically, choose S / M / L / Free Resize, or activate Immersive Mode (150%–300%) for large-screen reading and viewing.' },
        { title: '4 Simultaneous Modules + Add New Scan', desc: 'After locking one module, tap "+ Add New Scan" to scan another card. Video, Notes, Animal Cell, and Plant Cell can stay active together!' },
        { title: 'Exploded View, Explore Organelle & Living Cell in AR', desc: 'Inside 3D Animal or Plant cells, use Exploded View, Explore Organelle, and 11 Living Cell animations with the mobile-friendly 3-state bottom sheet (Compact / Expanded / Focus).' },
        { title: 'Turn Off / Turn On Camera & Illustrated Guide', desc: 'Tap Turn Off Camera to save battery while keeping locked modules active, and Turn On Camera anytime to scan again. Tap Guide for Interactive, Illustrated, and AR Card guides.' }
      ],
      tip: 'If a card takes long to detect, tilt slightly to avoid overhead glare and keep the full card border inside the camera frame.'
    },
    {
      id: 'misi-8', num: 8, badge: 'MISSION 08 • PROFILE & SETTINGS', icon: 'settings', color: '#475569', bgLight: '#f8fafc',
      shortTitle: 'Profile & Settings',
      title: 'Mission 8: Flexible Registration, 8 Modern Avatars, Profile & Settings',
      lead: 'Pick from 8 modern Form 1 avatars, update your free-text class name and gender in Settings, and customise language and visual comfort.',
      routeLabel: 'profil/code.html', actionUrl: '../profil/code.html', actionText: 'Open My Profile',
      screenshot: '../assets/manual/misi8_profil_tetapan_v528.webp?v=5.2.8',
      caption: 'My Profile page with 8 modern Form 1 SVG avatars, custom photo upload, and link to Account Settings.',
      steps: [
        { title: '8 Modern SVG Avatars & Custom Photo Upload', desc: 'In My Profile, pick from 8 modern Form 1 Young Scientist avatars (4 male, 4 female) or upload your own photo (PNG, JPG, WebP under 8 MB). Your avatar syncs instantly across Dashboard, Sidebar, and Topbar.' },
        { title: 'Display Name, Nickname & Fixed Form 1 Level', desc: 'Edit your display name and nickname anytime. Learning level stays fixed to Form 1 for Form 1 KSSM/DLP Science.' },
        { title: 'Settings → Student Account Info (Flexible Class & Gender)', desc: 'Open Settings to edit your school’s class name freely (e.g. 1 Amanah, 1 Bestari, 1 STEM) and update your gender. Legacy accounts without gender continue working smoothly.' },
        { title: 'Live BM / EN Language Switch (DLP)', desc: 'Switch between Bahasa Melayu (default) and English (DLP) live in the topbar or Settings without reloading.' },
        { title: 'Light/Dark Theme, Font Size & Accessibility', desc: 'Adjust Light/Dark theme, font size (90%–125%), High Contrast, and Reduced Motion for comfortable study on any screen.' },
        { title: 'Google Sign-In (OAuth)', desc: 'New students signing in with Google are guided through a quick lightweight step to enter their Form 1 class name and gender.' }
      ],
      tip: 'Existing accounts with legacy avatars or uploaded photos are fully preserved and never overwritten automatically.'
    },
    {
      id: 'misi-9', num: 9, badge: 'MISSION 09 • DAILY ACTIVE STREAK', icon: 'local_fire_department', color: '#ea580c', bgLight: '#fff7ed',
      shortTitle: 'Daily Streak',
      title: 'Mission 9: Daily Active Streak, Streak Freeze & 6 Science Badges',
      lead: 'Build a consistent daily study habit! Open ARSelNel with a signed-in student account to automatically record your active day and unlock 6 exclusive badges.',
      routeLabel: 'halaman_utama/code.html', actionUrl: '../halaman_utama/code.html', actionText: 'View My Streak',
      screenshot: '../assets/manual/misi9_daily_streak_v528.webp?v=5.2.8',
      caption: 'Daily Active Streak card, monthly calendar, Streak Freeze balance (2/2), and 6 science achievement medals.',
      steps: [
        { title: 'How to Earn Your Daily Active Streak (1 Check-in/Day)', desc: 'Simply open ARSelNel once a day with a valid signed-in student session (Malaysia Time, <strong>Asia/Kuala_Lumpur</strong>). You do <strong>not</strong> need to finish a quiz, watch a video, or log out and back in. <em>(An idle device that is never opened does not count as an active day.)</em>' },
        { title: 'Topbar Flame Icon, Dashboard Card & Daily Celebration', desc: 'The topbar flame pill shows your current streak across every page. Your Dashboard card displays Current Streak, Longest Streak, Total Active Days, and your weekly strip. The Daily Celebration popup appears once when a new day is recorded.' },
        { title: 'Monthly Calendar (Active • Protected • Inactive)', desc: 'Tap the Streak card or topbar flame to open the detail modal and monthly calendar: orange marks <strong>Active Days</strong>, icy blue marks <strong>Freeze-Protected Days</strong>, and grey marks <strong>Inactive Days</strong>.' },
        { title: '2 Free Streak Freezes & Automatic Replenishment', desc: 'Every student starts with <strong>2/2 free Streak Freezes</strong> (max 2). If you miss a day, 1 Freeze protects your streak automatically. Freeze-protected days <strong>do not count as active days</strong>. You earn <strong>+1 Streak Freeze</strong> back (up to 2) after every <strong>7 actual active days</strong>.' },
        { title: '6 Official Science Achievement Badges', desc: '• <strong>3 Days (Bronze):</strong> New Explorer <em>(Peneroka Baharu)</em><br>• <strong>7 Days (Silver):</strong> Active Explorer <em>(Peneroka Aktif)</em><br>• <strong>14 Days (Gold):</strong> Young Scientist <em>(Saintis Muda)</em><br>• <strong>30 Days (Platinum):</strong> Cell Specialist <em>(Pakar Sel)</em><br>• <strong>60 Days (Diamond):</strong> Elite Scientist <em>(Saintis Elit)</em><br>• <strong>100 Days (Legendary):</strong> ARSelNel Legend <em>(Legenda ARSelNel)</em>' },
        { title: 'Daily Habit, Not an Exam Mastery Score', desc: 'Daily Active Streak celebrates daily consistency and showing up to learn — it is not a test grade or replacement for science quiz mastery.' }
      ],
      tip: 'All streak records, calendar days, and badges are server-confirmed in Malaysia Time (Asia/Kuala_Lumpur) and strictly isolated per student account.'
    }
  ];

  function isEnglish() {
    return Boolean(window.ArselnelI18n && typeof window.ArselnelI18n.getLang === 'function' && window.ArselnelI18n.getLang() === 'en');
  }

  function getActiveMissions() {
    return isEnglish() ? MISSIONS_EN : MISSIONS;
  }

  function syncStaticChromeLanguage() {
    const en = isEnglish();
    const setText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    setText('manual-top-back-label', en ? 'Back to Dashboard' : 'Kembali ke Dashboard');
    setText('manual-brand-pill-label', en ? 'Form 1 Science KSSM / DLP' : 'Sains Tingkatan 1 KSSM / DLP');
    setText('manual-hero-badge-label', en ? 'ARSELNEL SCIENCE ADVENTURE • YOUNG SCIENTIST GUIDE' : 'ARSELNEL SCIENCE ADVENTURE • PANDUAN SAINTIS MUDA');
    setText('manual-hero-title', en ? 'ARSelNel User Manual 2.0' : 'Manual Penggunaan ARSelNel 2.0');
    setText('manual-hero-desc', en
      ? 'Welcome, Young Scientist! Follow these 9 interactive missions to master Daily Active Streak, 3D cell models (Exploded View & Living Cell), Kotak ARSelNel, Smart Notes, videos, SelBot AI, science games, and your profile & 8 modern avatars!'
      : 'Selamat datang, Saintis Muda! Ikuti 9 misi pembelajaran interaktif ini untuk menguasai Daily Active Streak, model sel 3D (Exploded View & Living Cell), Kotak ARSelNel, nota pintar, video animasi, SelBot AI, permainan sains, serta profil & 8 avatar moden!');
    setText('manual-progress-label', en ? 'Guide Reading Progress:' : 'Kemajuan Membaca Panduan:');
    setText('manual-reset-label', en ? 'Start Over' : 'Mula Semula');
    const chips = document.getElementById('manual-hero-chips');
    if (chips) {
      chips.innerHTML = en
        ? '<span class="manual-hero-chip">🧭 9 Complete Missions</span><span class="manual-hero-chip">🔥 Daily Active Streak</span><span class="manual-hero-chip">🌐 Bilingual BM / EN</span><span class="manual-hero-chip">📱 All Devices</span>'
        : '<span class="manual-hero-chip">🧭 9 Misi Lengkap</span><span class="manual-hero-chip">🔥 Daily Active Streak</span><span class="manual-hero-chip">🌐 Dwibahasa BM / EN</span><span class="manual-hero-chip">📱 Semua Peranti</span>';
    }
    if (btnPrev) {
      const sp = btnPrev.querySelector('span:last-child');
      if (sp) sp.textContent = en ? 'Previous Mission' : 'Misi Sebelum';
    }
  }

  // =========================================================================
  // 2. DOM REFERENCES
  // =========================================================================
  let activeIndex = 0;
  const storageKey = 'arselnel_manual_v2_active_mission';

  // Restore saved position
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) {
      const idx = parseInt(saved, 10);
      if (!isNaN(idx) && idx >= 0 && idx < MISSIONS.length) {
        activeIndex = idx;
      }
    }
  } catch (_) {}

  // Elements
  const tabsContainer = document.getElementById('manual-missions-tabs');
  const panelContainer = document.getElementById('manual-mission-display');
  const progressBadge = document.getElementById('manual-progress-badge');
  const progressFill = document.getElementById('manual-progress-fill');
  const btnPrev = document.getElementById('manual-btn-prev');
  const btnNext = document.getElementById('manual-btn-next');
  const stepCounterText = document.getElementById('manual-step-counter-text');
  const btnReset = document.getElementById('manual-btn-reset');

  // Lightbox elements
  const lightboxBackdrop = document.getElementById('manual-lightbox');
  const lightboxImg = document.getElementById('manual-lightbox-img');
  const lightboxTitle = document.getElementById('manual-lightbox-title');
  const lightboxCloseBtn = document.getElementById('manual-lightbox-close');

  // =========================================================================
  // 3. RENDER FUNCTIONS
  // =========================================================================
  function renderMissionTabs() {
    if (!tabsContainer) return;
    tabsContainer.innerHTML = '';
    const list = getActiveMissions();
    const en = isEnglish();

    list.forEach((m, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `manual-mission-tab-btn ${idx === activeIndex ? 'is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');
      btn.setAttribute('aria-label', `${en ? 'Mission' : 'Misi'} ${m.num}: ${m.shortTitle}`);
      btn.id = `tab-mission-${m.num}`;

      btn.innerHTML = `
        <div class="manual-tab-icon-wrap" style="${idx === activeIndex ? `background:${m.color};color:#ffffff;` : ''}">
          <span class="material-symbols-outlined" data-icon="${m.icon}">${m.icon}</span>
        </div>
        <span class="manual-tab-number">${en ? 'Mission' : 'Misi'} ${m.num}</span>
        <span class="manual-tab-title">${m.shortTitle}</span>
      `;

      btn.addEventListener('click', () => {
        setMission(idx);
      });

      tabsContainer.appendChild(btn);
    });
  }

  function renderMissionPanel() {
    if (!panelContainer) return;
    const list = getActiveMissions();
    const en = isEnglish();
    const m = list[activeIndex] || list[0];

    // Update Progress Indicators
    if (progressBadge) {
      progressBadge.textContent = en ? `Mission ${m.num} of ${list.length}` : `Misi ${m.num} daripada ${list.length}`;
    }
    if (progressFill) {
      const pct = ((activeIndex + 1) / list.length) * 100;
      progressFill.style.width = `${pct}%`;
      progressFill.setAttribute('aria-valuenow', String(activeIndex + 1));
    }
    if (stepCounterText) {
      stepCounterText.textContent = `${en ? 'Mission' : 'Misi'} ${m.num} / ${list.length} (${m.shortTitle})`;
    }

    // Render Steps HTML
    const stepsHtml = m.steps.map((st, i) => `
      <div class="manual-step-item">
        <div class="manual-step-num" style="background:${m.bgLight};color:${m.color};">${i + 1}</div>
        <div class="manual-step-text-wrap">
          <h4 class="manual-step-title">${st.title}</h4>
          <p class="manual-step-desc">${st.desc}</p>
        </div>
      </div>
    `).join('');

    // Render Full Panel HTML
    panelContainer.innerHTML = `
      <article class="manual-mission-panel" id="panel-mission-${m.num}" role="tabpanel" aria-labelledby="tab-mission-${m.num}">
        <!-- Header -->
        <header class="manual-panel-header">
          <div class="manual-panel-header-left">
            <div class="manual-panel-icon-circle" style="background:${m.bgLight};color:${m.color};">
              <span class="material-symbols-outlined" data-icon="${m.icon}">${m.icon}</span>
            </div>
            <div>
              <div class="manual-panel-badge-group">
                <span class="manual-panel-badge" style="background:${m.bgLight};color:${m.color};border:1px solid ${m.color}33;">
                  ${m.badge}
                </span>
                <span class="manual-panel-route-tag">
                  <span class="material-symbols-outlined" data-icon="link" style="font-size:14px;">link</span>
                  <span>${m.routeLabel}</span>
                </span>
              </div>
              <h3 class="manual-panel-title">${m.title}</h3>
            </div>
          </div>
          <div class="manual-panel-quick-action">
            <a href="${m.actionUrl}" class="manual-btn-cuba-sekarang" title="Buka ${m.shortTitle} sekarang">
              <span>🚀 ${m.actionText}</span>
              <span class="material-symbols-outlined" data-icon="arrow_forward">arrow_forward</span>
            </a>
          </div>
        </header>

        <!-- Body: 2 Columns (Left: Instructions, Right: Real Screenshot) -->
        <div class="manual-panel-body">
          <!-- Left Column: Lead, Steps & Callout Tip -->
          <div class="manual-panel-left">
            <div class="manual-lead-box" style="border-left-color:${m.color};">
              <p class="manual-lead-text">${m.lead}</p>
            </div>

            <div class="manual-steps-section">
              ${stepsHtml}
            </div>

            <!-- Tip Callout Box -->
            <div class="manual-tip-box">
              <span class="material-symbols-outlined manual-tip-icon" data-icon="lightbulb">lightbulb</span>
              <div class="manual-tip-content">
                <h4>${en ? 'Young Scientist’s Tip' : 'Tip Saintis Pintar'}</h4>
                <p>${m.tip}</p>
              </div>
            </div>
          </div>

          <!-- Right Column: Interactive Real Screenshot Card -->
          <div class="manual-panel-right">
            <div class="manual-screenshot-card" id="screenshot-trigger-${m.num}" title="${en ? 'Click to enlarge screenshot' : 'Klik untuk besarkan gambar screenshot'}" tabindex="0" role="button" aria-label="${en ? 'Enlarge screenshot' : 'Besarkan screenshot'} ${m.shortTitle}">
              <!-- Skeleton Loading Shimmer -->
              <div class="manual-screenshot-skeleton" id="screenshot-skeleton-${m.num}" aria-hidden="true">
                <span class="manual-skeleton-shimmer"></span>
                <span class="manual-skeleton-text">📸 ${en ? 'Loading screenshot' : 'Memuatkan screenshot'} ${m.shortTitle}...</span>
              </div>

              <!-- Real Screenshot Image -->
              <img src="${m.screenshot}" alt="${m.title}" class="manual-screenshot-img" id="screenshot-img-${m.num}" loading="${m.num === 1 ? 'eager' : 'lazy'}" decoding="async" />

              <!-- Fallback Error Card -->
              <div class="manual-screenshot-fallback" id="screenshot-fallback-${m.num}" style="display:none;">
                <span class="material-symbols-outlined manual-fallback-icon" data-icon="broken_image">broken_image</span>
                <p class="manual-fallback-text">${en ? 'The screenshot is taking a moment to load.' : 'Gambar screenshot mengambil sedikit masa untuk dimuatkan.'}</p>
                <button type="button" class="manual-fallback-retry-btn" id="screenshot-retry-${m.num}">
                  <span class="material-symbols-outlined" data-icon="refresh">refresh</span>
                  <span>${en ? 'Retry Image' : 'Cuba Muat Semula Gambar'}</span>
                </button>
              </div>

              <!-- Zoom Badge Overlay -->
              <div class="manual-screenshot-overlay" id="screenshot-overlay-${m.num}">
                <span class="manual-screenshot-zoom-badge">
                  <span class="material-symbols-outlined" data-icon="zoom_in" style="font-size:16px;">zoom_in</span>
                  <span>${en ? 'Click to Enlarge' : 'Klik untuk Besarkan'}</span>
                </span>
              </div>
            </div>
            <p class="manual-screenshot-caption">📸 ${m.caption}</p>
          </div>
        </div>

        <!-- Footer Navigation Inside Panel -->
        <footer class="manual-footer-nav">
          <button type="button" class="manual-nav-btn manual-btn-prev" id="inner-btn-prev" ${activeIndex === 0 ? 'disabled' : ''}>
            <span class="material-symbols-outlined" data-icon="arrow_back">arrow_back</span>
            <span>${en ? 'Previous Mission' : 'Misi Sebelum'}</span>
          </button>

          <a href="../halaman_utama/code.html" class="manual-nav-btn manual-btn-dashboard" title="${en ? 'Back to Main Dashboard' : 'Kembali ke Dashboard Utama'}">
            <span class="material-symbols-outlined" data-icon="home">home</span>
            <span>${en ? 'Back to Dashboard' : 'Kembali ke Dashboard'}</span>
          </a>

          <button type="button" class="manual-nav-btn manual-btn-next" id="inner-btn-next">
            <span>${activeIndex === list.length - 1 ? (en ? '🎉 Finish Guide' : '🎉 Selesai Baca Panduan') : (en ? 'Next Mission' : 'Misi Seterusnya')}</span>
            <span class="material-symbols-outlined" data-icon="${activeIndex === list.length - 1 ? 'task_alt' : 'arrow_forward'}">${activeIndex === list.length - 1 ? 'task_alt' : 'arrow_forward'}</span>
          </button>
        </footer>
      </article>
    `;

    // Hook screenshot load & error handling
    const imgEl = document.getElementById(`screenshot-img-${m.num}`);
    const skeletonEl = document.getElementById(`screenshot-skeleton-${m.num}`);
    const fallbackEl = document.getElementById(`screenshot-fallback-${m.num}`);
    const retryBtn = document.getElementById(`screenshot-retry-${m.num}`);

    if (imgEl) {
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        if (skeletonEl) skeletonEl.style.display = 'none';
      } else {
        imgEl.addEventListener('load', () => {
          if (skeletonEl) skeletonEl.style.display = 'none';
          if (fallbackEl) fallbackEl.style.display = 'none';
        });
        imgEl.addEventListener('error', () => {
          if (skeletonEl) skeletonEl.style.display = 'none';
          if (fallbackEl) fallbackEl.style.display = 'flex';
        });
      }
    }

    if (retryBtn) {
      retryBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (fallbackEl) fallbackEl.style.display = 'none';
        if (skeletonEl) skeletonEl.style.display = 'flex';
        if (imgEl) {
          const sep = m.screenshot.includes('?') ? '&' : '?';
          imgEl.src = m.screenshot + sep + 'retry=' + Date.now();
        }
      });
    }

    // Hook inner nav buttons
    const innerPrev = document.getElementById('inner-btn-prev');
    const innerNext = document.getElementById('inner-btn-next');
    if (innerPrev) {
      innerPrev.addEventListener('click', () => setMission(activeIndex - 1));
    }
    if (innerNext) {
      innerNext.addEventListener('click', () => {
        if (activeIndex === MISSIONS.length - 1) {
          window.location.href = '../halaman_utama/code.html';
        } else {
          setMission(activeIndex + 1);
        }
      });
    }

    // Hook screenshot lightbox trigger
    const trigger = document.getElementById(`screenshot-trigger-${m.num}`);
    if (trigger) {
      trigger.addEventListener('click', () => openLightbox(m.screenshot, m.title));
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(m.screenshot, m.title);
        }
      });
    }

    // Update Bottom Outer Controls
    if (btnPrev) btnPrev.disabled = activeIndex === 0;
    if (btnNext) {
      btnNext.querySelector('span:first-child').textContent = activeIndex === list.length - 1
        ? (en ? 'Finish Guide' : 'Selesai Panduan')
        : (en ? 'Next Mission' : 'Misi Seterusnya');
    }

    // Persist position
    try {
      localStorage.setItem(storageKey, String(activeIndex));
    } catch (_) {}
  }

  function setMission(index) {
    if (index < 0 || index >= MISSIONS.length) return;
    activeIndex = index;
    renderMissionTabs();
    renderMissionPanel();

    // Smooth scroll to panel top if scrolled down
    const panel = document.getElementById('manual-mission-display');
    if (panel) {
      const topOffset = panel.getBoundingClientRect().top + window.scrollY - 80;
      if (window.scrollY > topOffset) {
        window.scrollTo({ top: topOffset, behavior: 'smooth' });
      }
    }
  }

  // =========================================================================
  // 4. LIGHTBOX MODAL HANDLERS
  // =========================================================================
  function openLightbox(imgSrc, title) {
    if (!lightboxBackdrop || !lightboxImg) return;
    lightboxImg.src = imgSrc;
    lightboxImg.alt = title;
    if (lightboxTitle) lightboxTitle.textContent = title;
    lightboxBackdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (lightboxCloseBtn) lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    if (!lightboxBackdrop) return;
    lightboxBackdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', closeLightbox);
  }
  if (lightboxBackdrop) {
    lightboxBackdrop.addEventListener('click', (e) => {
      if (e.target === lightboxBackdrop) closeLightbox();
    });
  }

  // =========================================================================
  // 5. KEYBOARD ACCESSIBILITY
  // =========================================================================
  document.addEventListener('keydown', (e) => {
    // ESC closes lightbox
    if (e.key === 'Escape') {
      closeLightbox();
      return;
    }

    // Ignore keyboard nav if typing in an input
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      return;
    }

    // Left Arrow: Previous Mission
    if (e.key === 'ArrowLeft' && activeIndex > 0) {
      setMission(activeIndex - 1);
    }
    // Right Arrow: Next Mission
    else if (e.key === 'ArrowRight' && activeIndex < MISSIONS.length - 1) {
      setMission(activeIndex + 1);
    }
    // Home: First Mission
    else if (e.key === 'Home') {
      setMission(0);
    }
    // End: Last Mission
    else if (e.key === 'End') {
      setMission(MISSIONS.length - 1);
    }
  });

  // =========================================================================
  // 6. BOTTOM OUTER CONTROLS
  // =========================================================================
  if (btnPrev) {
    btnPrev.addEventListener('click', () => setMission(activeIndex - 1));
  }
  if (btnNext) {
    btnNext.addEventListener('click', () => {
      if (activeIndex === MISSIONS.length - 1) {
        window.location.href = '../halaman_utama/code.html';
      } else {
        setMission(activeIndex + 1);
      }
    });
  }
  if (btnReset) {
    btnReset.addEventListener('click', () => setMission(0));
  }

  // =========================================================================
  // 6.5 ICON SAFETY & FALLBACK CONTROLLER
  // =========================================================================
  function checkAndApplyIconFallbacks() {
    const testSpan = document.createElement('span');
    testSpan.className = 'material-symbols-outlined';
    testSpan.textContent = 'sports_esports';
    testSpan.style.cssText = 'position:absolute;left:-9999px;top:-9999px;font-size:24px;visibility:hidden;';
    document.body.appendChild(testSpan);

    const evaluateIcons = () => {
      // If font ligature collapses, width is <= 32px. If text string rendered, width is > 100px.
      const isLigatureWorking = testSpan.getBoundingClientRect().width <= 32;
      if (!isLigatureWorking) {
        document.querySelectorAll('.material-symbols-outlined').forEach(el => {
          const iconKey = el.getAttribute('data-icon') || el.textContent.trim();
          if (SVG_ICONS[iconKey] && !el.querySelector('svg')) {
            el.innerHTML = SVG_ICONS[iconKey];
          }
        });
      }
      if (testSpan.parentNode) testSpan.parentNode.removeChild(testSpan);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(evaluateIcons).catch(evaluateIcons);
    } else {
      setTimeout(evaluateIcons, 400);
    }
  }

  function forceSvgIcons() {
    document.querySelectorAll('.material-symbols-outlined').forEach(el => {
      const iconKey = el.getAttribute('data-icon') || el.textContent.trim();
      if (SVG_ICONS[iconKey]) {
        el.innerHTML = SVG_ICONS[iconKey];
      }
    });
  }

  // =========================================================================
  // 7. INITIAL BOOTSTRAP
  // =========================================================================
  function init() {
    syncStaticChromeLanguage();
    renderMissionTabs();
    renderMissionPanel();
    checkAndApplyIconFallbacks();
    window.addEventListener('arselnel:langchange', () => {
      syncStaticChromeLanguage();
      renderMissionTabs();
      renderMissionPanel();
      checkAndApplyIconFallbacks();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose for QA test automation
  window.__ARSELNEL_MANUAL__ = {
    MISSIONS,
    SVG_ICONS,
    getActiveIndex: () => activeIndex,
    setMission: (idx) => {
      setMission(idx);
      checkAndApplyIconFallbacks();
    },
    openLightbox,
    closeLightbox,
    forceSvgIcons
  };
})();
