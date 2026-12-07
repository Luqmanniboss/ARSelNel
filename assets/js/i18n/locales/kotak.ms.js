/**
 * ARSelNel i18n Dictionary — Phase 3.2 Kotak ARSelNel (Bahasa Melayu — Lalai)
 * Covers: Kotak ARSelNel HUD, AR scanning instructions, camera/marker status,
 * Multi-Panel Bar, Video/Notes/Animal/Plant Cell panels, 3DoF POV Lock,
 * Reposition, Custom Size, Immersive Mode, Virtual 3D Lab Intro Modal,
 * Interactive Guide A–E, Pre-Scan Demo Mode, Visual Guide, AR Card Guide & Print UI.
 */
(function (global) {
  'use strict';
  if (!global.ArselnelI18n) return;

  global.ArselnelI18n.register('ms', {
    // Top Navigation & HUD
    'kotak.page_title': 'Kotak ARSelNel — Pengimbas AR Interaktif | ARSelNel',
    'kotak.back_arselnel': 'Kembali ke ARSelNel',
    'kotak.brand_pill': 'KOTAK ARSELNEL • IMBAS & BELAJAR',
    'kotak.camera_off': 'Tutup Kamera',
    'kotak.camera_on': 'Buka Kamera',
    'kotak.guide_btn': 'Panduan',
    'kotak.add_scan': '+ Tambah Imbasan Baharu',
    'kotak.active_panels': '{count} Panel Aktif',
    'kotak.mod_video': 'Video',
    'kotak.mod_nota': 'Nota',
    'kotak.mod_animal': 'Sel Haiwan',
    'kotak.mod_plant': 'Sel Tumbuhan',

    // Scanning & Camera Status
    'kotak.scan_ready_title': 'Sedia untuk Mengimbas!',
    'kotak.scan_ready_desc': 'Halakan kamera ke arah kad AR dan tunggu sehingga kandungan muncul.',
    'kotak.scan_tip_1': 'Pastikan kad tidak terlalu jauh.',
    'kotak.scan_tip_2': 'Elakkan pantulan cahaya.',
    'kotak.scan_tip_3': 'Pastikan keseluruhan corak kad kelihatan.',
    'kotak.scan_tip_4': 'Pegang kamera dengan stabil.',
    'kotak.camera_paused_title': 'Kamera Dimatikan',
    'kotak.camera_paused_desc': 'Tekan Buka Kamera di bahagian atas apabila anda ingin mengimbas kad AR baharu.',
    'kotak.marker_detected': 'Kad AR Dikesan',
    'kotak.sensor_detecting': 'Mengesan Sensor...',
    'kotak.pov_unlocked': 'Pandangan Belum Dikunci',
    'kotak.pov_locked_banner': 'Pandangan Dikunci! Pusingkan peranti untuk melihat panel dalam ruang 360°.',
    'kotak.pov_lock': 'Kunci Pandangan',
    'kotak.pov_unlock': 'Keluar Pandangan',
    'kotak.reposition': 'Alih Arah',
    'kotak.reposition_confirm': 'Letak di Arah Ini',

    // Size Controls & Immersive Mode
    'kotak.size_label': 'SAIZ:',
    'kotak.custom_size': 'Saiz Bebas',
    'kotak.immersive_mode': 'Mod Imersif',
    'kotak.centre_panel': 'Pusatkan Panel',
    'kotak.reset_size': 'Reset Saiz',
    'kotak.close': 'Tutup',

    // Video Panel
    'kotak.video_header': '1. VIDEO PEMBELAJARAN',
    'kotak.video_switch': 'Tukar Video',
    'kotak.video_search_placeholder': 'Cari tajuk video...',
    'kotak.chapter_all': 'Semua Bab',
    'kotak.chapter_1': 'Bab 1',
    'kotak.chapter_2': 'Bab 2',
    'kotak.content_lang_bm': 'Kandungan: Bahasa Melayu',

    // Notes Panel
    'kotak.notes_header': '2. NOTA INTERAKTIF',
    'kotak.notes_switch': 'Tukar Nota',
    'kotak.notes_prev': 'Sebelum',
    'kotak.notes_next': 'Seterusnya',
    'kotak.notes_page': 'Halaman',
    'kotak.notes_search_placeholder': 'Cari tajuk nota...',

    // 3D Cell Panels
    'kotak.animal_cell': 'Sel Haiwan',
    'kotak.plant_cell': 'Sel Tumbuhan',
    'kotak.controlling_label': 'SEDANG MENGAWAL:',
    'kotak.tap_organelle_hint': 'Sentuh mana-mana organel untuk melihat fungsinya.',

    // Virtual 3D Lab Intro Modal (Index 5)
    'kotak.lab_badge': 'SASARAN 5 • KAD AR JELAJAH 3D',
    'kotak.lab_title': 'Makmal Eksplorasi 3D Maya',
    'kotak.lab_desc': 'Terokai persekitaran makmal maya 3D dengan 8 stesen pembelajaran organel, kuiz interaktif dan Bilik Teras Sel.',
    'kotak.lab_feat_1': '8 stesen pembelajaran organel',
    'kotak.lab_feat_2': 'Kawalan kayu ria & pandangan 360°',
    'kotak.lab_feat_3': 'Kuiz organel, lencana & sijil',
    'kotak.lab_feat_4': 'Pintu & Bilik Teras Sel',
    'kotak.lab_start_btn': 'Mula Jelajah 3D',
    'kotak.lab_confirm_title': 'Buka Makmal Eksplorasi 3D Maya?',
    'kotak.lab_confirm_desc': 'Kamera AR dan paparan aktif semasa akan ditutup sebentar supaya Makmal Eksplorasi 3D Maya berjalan lancar. Anda boleh kembali ke Kotak ARSelNel pada bila-bila masa.',
    'kotak.lab_stay_btn': 'Kekal di Kotak AR',

    // Exit Confirmation Modal
    'kotak.exit_title': 'Keluar dari Kotak ARSelNel?',
    'kotak.exit_desc': 'Kamera AR akan dimatikan dan anda akan kembali ke papan pemuka ARSelNel.',
    'kotak.exit_stay': 'Batal',
    'kotak.exit_confirm': 'Ya, Keluar',

    // Panduan Menu & Tabs
    'panduan.kicker': 'PANDUAN PENGGUNA • SAINS TINGKATAN 1',
    'panduan.title': 'Panduan Kotak ARSelNel',
    'panduan.tab_interactive': 'Panduan Interaktif',
    'panduan.tab_visual': 'Panduan Bergambar',
    'panduan.tab_cards': 'Panduan Kad AR',
    'panduan.intro_interactive': 'Pilih bahagian panduan interaktif di bawah. Setiap panduan boleh dicuba melalui Mod Demo tanpa perlu mengimbas kad AR terlebih dahulu.',
    'panduan.start_guide': 'Mula Panduan →',
    'panduan.done_badge': '✓ Selesai',
    'panduan.demo_banner': 'MOD DEMO — Tidak memerlukan imbasan kad AR.',
    'panduan.part_a_badge': 'Bahagian A',
    'panduan.part_a_title': 'Asas Kotak ARSelNel',
    'panduan.part_a_desc': 'Kebenaran kamera, cara mengimbas kad AR, Tambah Imbasan Baharu, bar modul aktif, Tutup/Buka Kamera dan menu Panduan.',
    'panduan.part_b_badge': 'Bahagian B',
    'panduan.part_b_title': 'Video Pembelajaran',
    'panduan.part_b_desc': 'Tapis bab, cari & pilih video 16:9, main/jeda, Tukar Video, saiz panel, Kunci Pandangan dan Keluar Pandangan.',
    'panduan.part_c_badge': 'Bahagian C',
    'panduan.part_c_title': 'Nota Interaktif & Mod Imersif',
    'panduan.part_c_desc': 'Bab 1 (biru) & Bab 2 (hijau), halaman & zum PDF, Saiz S/M/L, Saiz Bebas, Mod Imersif (150%–300%), Pusatkan Panel dan Reset Saiz.',
    'panduan.part_d_badge': 'Bahagian D',
    'panduan.part_d_title': 'Sel Haiwan & Sel Tumbuhan 3D',
    'panduan.part_d_desc': 'Bezakan penunjuk biru/hijau, sentuh organel, Kunci Pandangan, Alih Arah mengikut gerakan peranti dan kawalan bebas kedua-dua sel.',
    'panduan.part_e_badge': 'Bahagian E',
    'panduan.part_e_title': 'Pembelajaran Pelbagai Modul',
    'panduan.part_e_desc': 'Imbas dan kunci keempat-empat modul serentak (Video, Nota, Sel Haiwan, Sel Tumbuhan) serta kawal setiap satunya secara bebas.',
    'panduan.cards_intro': 'Gunakan 5 kad AR rasmi di bawah (MindAR Index 0, 1, 3, 4, 5). Kad fizikal yang sama boleh digunakan dalam Bahasa Melayu dan English.',
    'panduan.cards_print_btn': 'Buka Halaman Cetakan Kad AR',
    'panduan.cards_pdf_btn': 'Muat Turun PDF A4 Rasmi (5 Kad)',

    // AR Marker Printing UI (marker-print.html & kotak-marker-modal.js)
    'print.page_title': 'Cetak Kad AR Rasmi — Kotak ARSelNel',
    'print.heading': 'Cetak Kad AR Kotak ARSelNel (5 Kad Rasmi)',
    'print.subtitle': 'Corak penanda MindAR rasmi dikekalkan 100%. Cetak pada kertas A4 putih tanpa skalakan semula.',
    'print.btn_print_selected': 'Cetak Kad Terpilih',
    'print.btn_print_all': 'Cetak Semua Kad (5)',
    'print.btn_download_pdf': 'Muat Turun PDF A4',
    'print.btn_print_single': 'Cetak Kad Ini',
    'print.btn_close': 'Tutup',
    'print.btn_open_scanner': 'Buka Pengimbas AR',
    'print.empty_selection': 'Sila pilih sekurang-kurangnya satu kad AR untuk dicetak.',
    'print.footer_verified': 'Marker rasmi sepadan 100% dengan fail enjin pengesanan MindAR (5 sasaran aktif).'
  });
})(window);
