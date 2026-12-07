/**
 * ARSelNel i18n Dictionary — Phase 3.2 ARSelNel Box (British English — DLP)
 * Strictly adheres to Section F approved terminology:
 * ARSelNel Box, Add New Scan, Lock View, Unlock View, Reposition, Custom Size,
 * Immersive Mode, Centre Panel, Reset Size, Animal Cell, Plant Cell,
 * Virtual 3D Exploration Lab, Start 3D Exploration, Interactive Guide,
 * Visual Guide, Young Scientist’s Tip.
 */
(function (global) {
  'use strict';
  if (!global.ArselnelI18n) return;

  global.ArselnelI18n.register('en', {
    // Top Navigation & HUD
    'kotak.page_title': 'ARSelNel Box — Interactive AR Scanner | ARSelNel',
    'kotak.back_arselnel': 'Back to ARSelNel',
    'kotak.brand_pill': 'ARSELNEL BOX • SCAN & LEARN',
    'kotak.camera_off': 'Turn Off Camera',
    'kotak.camera_on': 'Turn On Camera',
    'kotak.guide_btn': 'Guide',
    'kotak.add_scan': '+ Add New Scan',
    'kotak.active_panels': '{count} Active Panels',
    'kotak.mod_video': 'Video',
    'kotak.mod_nota': 'Notes',
    'kotak.mod_animal': 'Animal Cell',
    'kotak.mod_plant': 'Plant Cell',

    // Scanning & Camera Status
    'kotak.scan_ready_title': 'Ready to Scan!',
    'kotak.scan_ready_desc': 'Point your camera at an AR card and wait for the learning module to appear.',
    'kotak.scan_tip_1': 'Keep the card at a comfortable distance.',
    'kotak.scan_tip_2': 'Avoid bright glare or reflections.',
    'kotak.scan_tip_3': 'Ensure the entire card pattern is visible.',
    'kotak.scan_tip_4': 'Hold your device steady.',
    'kotak.camera_paused_title': 'Camera Turned Off',
    'kotak.camera_paused_desc': 'Tap Turn On Camera at the top whenever you want to scan a new AR card.',
    'kotak.marker_detected': 'AR Card Detected',
    'kotak.sensor_detecting': 'Detecting Sensors...',
    'kotak.pov_unlocked': 'View Unlocked',
    'kotak.pov_locked_banner': 'View Locked! Move or turn your device to view the panel in 360° space.',
    'kotak.pov_lock': 'Lock View',
    'kotak.pov_unlock': 'Unlock View',
    'kotak.reposition': 'Reposition',
    'kotak.reposition_confirm': 'Place Here',

    // Size Controls & Immersive Mode
    'kotak.size_label': 'SIZE:',
    'kotak.custom_size': 'Custom Size',
    'kotak.immersive_mode': 'Immersive Mode',
    'kotak.centre_panel': 'Centre Panel',
    'kotak.reset_size': 'Reset Size',
    'kotak.close': 'Close',

    // Video Panel
    'kotak.video_header': '1. LEARNING VIDEOS',
    'kotak.video_switch': 'Switch Video',
    'kotak.video_search_placeholder': 'Search video title...',
    'kotak.chapter_all': 'All Chapters',
    'kotak.chapter_1': 'Chapter 1',
    'kotak.chapter_2': 'Chapter 2',
    'kotak.content_lang_bm': 'Content language: Bahasa Melayu',

    // Notes Panel
    'kotak.notes_header': '2. INTERACTIVE NOTES',
    'kotak.notes_switch': 'Switch Notes',
    'kotak.notes_prev': 'Previous',
    'kotak.notes_next': 'Next',
    'kotak.notes_page': 'Page',
    'kotak.notes_search_placeholder': 'Search note title...',

    // 3D Cell Panels
    'kotak.animal_cell': 'Animal Cell',
    'kotak.plant_cell': 'Plant Cell',
    'kotak.controlling_label': 'CONTROLLING:',
    'kotak.tap_organelle_hint': 'Tap any organelle to view its function.',

    // Virtual 3D Lab Intro Modal (Index 5)
    'kotak.lab_badge': 'TARGET 5 • 3D EXPLORATION AR CARD',
    'kotak.lab_title': 'Virtual 3D Exploration Lab',
    'kotak.lab_desc': 'Explore an interactive 3D virtual laboratory featuring 8 organelle learning stations, interactive quizzes, and the Cell Core Chamber.',
    'kotak.lab_feat_1': '8 organelle learning stations',
    'kotak.lab_feat_2': 'Joystick controls & 360° view',
    'kotak.lab_feat_3': 'Organelle quizzes, badges & certificate',
    'kotak.lab_feat_4': 'Cell Core Door & Chamber',
    'kotak.lab_start_btn': 'Start 3D Exploration',
    'kotak.lab_confirm_title': 'Open Virtual 3D Exploration Lab?',
    'kotak.lab_confirm_desc': 'The AR camera and active panels will pause so the Virtual 3D Exploration Lab runs smoothly. You can return to ARSelNel Box at any time.',
    'kotak.lab_stay_btn': 'Stay in ARSelNel Box',

    // Exit Confirmation Modal
    'kotak.exit_title': 'Leave ARSelNel Box?',
    'kotak.exit_desc': 'The AR camera will turn off and you will return to the ARSelNel dashboard.',
    'kotak.exit_stay': 'Cancel',
    'kotak.exit_confirm': 'Yes, Leave',

    // Panduan Menu & Tabs
    'panduan.kicker': 'USER GUIDE • FORM 1 SCIENCE (DLP)',
    'panduan.title': 'ARSelNel Box Guide',
    'panduan.tab_interactive': 'Interactive Guide',
    'panduan.tab_visual': 'Visual Guide',
    'panduan.tab_cards': 'AR Card Guide',
    'panduan.intro_interactive': 'Choose a section below. Each guide can be explored using Demo Mode without scanning an AR card first.',
    'panduan.start_guide': 'Start Guide →',
    'panduan.done_badge': '✓ Completed',
    'panduan.demo_banner': 'DEMO MODE — No AR card scan required.',
    'panduan.part_a_badge': 'Part A',
    'panduan.part_a_title': 'ARSelNel Box Basics',
    'panduan.part_a_desc': 'Camera permissions, scanning AR cards, Add New Scan, active module bar, Turn Off/On Camera, and Guide menu.',
    'panduan.part_b_badge': 'Part B',
    'panduan.part_b_title': 'Learning Videos',
    'panduan.part_b_desc': 'Filter chapters, search & play 16:9 videos, Switch Video, panel sizing, Lock View, and Unlock View.',
    'panduan.part_c_badge': 'Part C',
    'panduan.part_c_title': 'Interactive Notes & Immersive Mode',
    'panduan.part_c_desc': 'Chapter 1 (blue) & Chapter 2 (green), PDF page & zoom, S/M/L sizes, Custom Size, Immersive Mode (150%–300%), Centre Panel, and Reset Size.',
    'panduan.part_d_badge': 'Part D',
    'panduan.part_d_title': '3D Animal Cell & Plant Cell',
    'panduan.part_d_desc': 'Blue/green pointers, tap organelles, Lock View, Reposition using device motion, and independent controls for both cells.',
    'panduan.part_e_badge': 'Part E',
    'panduan.part_e_title': 'Multi-Module Learning',
    'panduan.part_e_desc': 'Scan and lock all four modules simultaneously (Video, Notes, Animal Cell, Plant Cell) and control each independently.',
    'panduan.cards_intro': 'Use the 5 official AR cards below (MindAR Index 0, 1, 3, 4, 5). The exact same physical AR cards work in both Bahasa Melayu and English.',
    'panduan.cards_print_btn': 'Open AR Card Print Page',
    'panduan.cards_pdf_btn': 'Download Official A4 PDF (5 Cards)',

    // AR Marker Printing UI (marker-print.html & kotak-marker-modal.js)
    'print.page_title': 'Print Official AR Cards — ARSelNel Box',
    'print.heading': 'Print ARSelNel Box AR Cards (5 Official Cards)',
    'print.subtitle': 'Official MindAR marker patterns are preserved 100%. Print on white A4 paper at 100% scale.',
    'print.btn_print_selected': 'Print Selected Cards',
    'print.btn_print_all': 'Print All Cards (5)',
    'print.btn_download_pdf': 'Download A4 PDF',
    'print.btn_print_single': 'Print This Card',
    'print.btn_close': 'Close',
    'print.btn_open_scanner': 'Open AR Scanner',
    'print.empty_selection': 'Please select at least one AR card to print.',
    'print.footer_verified': 'Official markers match the MindAR tracking target file 100% (5 active targets).'
  });
})(window);
