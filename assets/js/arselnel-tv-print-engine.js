/**
 * ARSELNEL TV — Shared A4 Landscape Print & PDF Layout Engine (Phase 4.3.8)
 *
 * Physical specifications:
 * - Paper: A4 Landscape ONLY (297 mm × 210 mm)
 * - Physical cardboard ARSELNEL TV screen: 270 mm × 230 mm
 * - Explicit height difference: 20 mm before printer margins (A4 height 210 mm vs TV screen 230 mm)
 * - Marker artwork: 16:9 horizontal, centred, never cropped/stretched/rotated
 *   Default: 270.0 mm × 151.875 mm (with 5 mm standard printer margins → 270 × 200 mm composition;
 *   or 0 mm borderless → 270 × 210 mm composition)
 * - Shared by both CellQuest Print Modal (kotak-marker-modal.js) and kotak_arselnel/marker-print.html.
 */
(function (global) {
  'use strict';

  const PAPER_W_MM = 297;
  const PAPER_H_MM = 210;
  const TV_SCREEN_W_MM = 270;
  const TV_SCREEN_H_MM = 230;
  const MARKER_ASPECT = 16 / 9;

  // Authoritative 5 active ARSELNEL TV natural-image markers (Index 0 -> 4)
  // Legacy Target Index 5 (marker-jelajah3d.png) is intentionally excluded from active printing.
  const TV_MARKERS = [
    {
      id: 'marker-video-01',
      shortKey: 'video1',
      targetIndex: 0,
      orderNum: '01',
      mukaMs: 'Video Pembelajaran 01',
      mukaEn: 'Learning Video 01',
      titleMs: 'Tingkatan 1 | Bab 2 | Sel Haiwan & Sel Tumbuhan',
      titleEn: 'Form 1 | Ch. 2 | Animal & Plant Cells',
      labelMs: '01 • VIDEO PEMBELAJARAN 01',
      labelEn: '01 • LEARNING VIDEO 01',
      pdfFile: '01_ARSelNel_TV_Video_01_A4_Landscape.pdf',
      category: 'ARSELNEL TV • Video 01',
      categoryColor: '#EA580C',
      categoryBg: '#FFEDD5',
      categoryBorder: '#FDBA74',
      icon: 'smart_display',
      relFromKotak: 'assets/markers/marker-video-01.png',
      relFromCellquest: '../kotak_arselnel/assets/markers/marker-video-01.png',
      aspectRatio: '16:9',
      descriptionMs: 'Imbas lakaran gambar video ini dalam ARSELNEL TV untuk memainkan Video 01 secara terus dalam Mod Fokus.',
      descriptionEn: 'Scan this video thumbnail inside ARSELNEL TV to play Video 01 directly in Focus Mode.'
    },
    {
      id: 'marker-nota',
      shortKey: 'nota',
      targetIndex: 1,
      orderNum: '02',
      mukaMs: 'Nota Interaktif',
      mukaEn: 'Interactive Notes',
      titleMs: 'Sel Tumbuhan Vs Sel Haiwan',
      titleEn: 'Plant Cell vs Animal Cell',
      labelMs: '02 • NOTA INTERAKTIF (BAB 2)',
      labelEn: '02 • INTERACTIVE NOTES (CH. 2)',
      pdfFile: '02_ARSelNel_TV_Nota_A4_Landscape.pdf',
      category: 'ARSELNEL TV • Nota',
      categoryColor: '#0D9488',
      categoryBg: '#CCFBF1',
      categoryBorder: '#5EEAD4',
      icon: 'auto_stories',
      relFromKotak: 'assets/markers/marker-nota.png',
      relFromCellquest: '../kotak_arselnel/assets/markers/marker-nota.png',
      aspectRatio: '16:9',
      descriptionMs: 'Imbas kulit nota interaktif ini dalam ARSELNEL TV untuk membuka buku teks digital Bab 2 (21 halaman PDF) secara terus dalam Mod Fokus.',
      descriptionEn: 'Scan this interactive notes cover inside ARSELNEL TV to open the 21-page Chapter 2 digital textbook in Focus Mode.'
    },
    {
      id: 'marker-video-02',
      shortKey: 'video2',
      targetIndex: 2,
      orderNum: '03',
      mukaMs: 'Video Pembelajaran 02',
      mukaEn: 'Learning Video 02',
      titleMs: 'Lagu Tentang Tingkatan 1 Bab 2 : Sel Haiwan & Sel Tumbuhan',
      titleEn: 'Form 1 Chapter 2 Song: Animal & Plant Cells',
      labelMs: '03 • VIDEO PEMBELAJARAN 02',
      labelEn: '03 • LEARNING VIDEO 02',
      pdfFile: '03_ARSelNel_TV_Video_02_A4_Landscape.pdf',
      category: 'ARSELNEL TV • Video 02',
      categoryColor: '#EA580C',
      categoryBg: '#FFEDD5',
      categoryBorder: '#FDBA74',
      icon: 'smart_display',
      relFromKotak: 'assets/markers/marker-video-02.png',
      relFromCellquest: '../kotak_arselnel/assets/markers/marker-video-02.png',
      aspectRatio: '16:9',
      descriptionMs: 'Imbas lakaran gambar video ini dalam ARSELNEL TV untuk memainkan Video 02 secara terus dalam Mod Fokus.',
      descriptionEn: 'Scan this video thumbnail inside ARSELNEL TV to play Video 02 directly in Focus Mode.'
    },
    {
      id: 'marker-sel-haiwan',
      shortKey: 'haiwan',
      targetIndex: 3,
      orderNum: '04',
      mukaMs: 'Model 3D Sel Haiwan',
      mukaEn: '3D Animal Cell Model',
      titleMs: 'Model 3D Sel Haiwan (CellQuest)',
      titleEn: '3D Animal Cell Model (CellQuest)',
      labelMs: '04 • SEL HAIWAN 3D',
      labelEn: '04 • 3D ANIMAL CELL',
      pdfFile: '04_ARSelNel_TV_Sel_Haiwan_A4_Landscape.pdf',
      category: 'ARSELNEL TV • Sel Haiwan 3D',
      categoryColor: '#2563EB',
      categoryBg: '#DBEAFE',
      categoryBorder: '#93C5FD',
      icon: 'biotech',
      relFromKotak: 'assets/markers/marker-sel-haiwan.png',
      relFromCellquest: '../kotak_arselnel/assets/markers/marker-sel-haiwan.png',
      aspectRatio: '16:9',
      descriptionMs: 'Imbas kulit Sel Haiwan ini dalam ARSELNEL TV untuk memunculkan model 3D Sel Haiwan sebenar terus daripada skrin.',
      descriptionEn: 'Scan this Animal Cell cover inside ARSELNEL TV to emerge the genuine 3D Animal Cell model from the screen.'
    },
    {
      id: 'marker-sel-tumbuhan',
      shortKey: 'tumbuhan',
      targetIndex: 4,
      orderNum: '05',
      mukaMs: 'Model 3D Sel Tumbuhan',
      mukaEn: '3D Plant Cell Model',
      titleMs: 'Model 3D Sel Tumbuhan (CellQuest)',
      titleEn: '3D Plant Cell Model (CellQuest)',
      labelMs: '05 • SEL TUMBUHAN 3D',
      labelEn: '05 • 3D PLANT CELL',
      pdfFile: '05_ARSelNel_TV_Sel_Tumbuhan_A4_Landscape.pdf',
      category: 'ARSELNEL TV • Sel Tumbuhan 3D',
      categoryColor: '#059669',
      categoryBg: '#D1FAE5',
      categoryBorder: '#6EE7B7',
      icon: 'potted_plant',
      relFromKotak: 'assets/markers/marker-sel-tumbuhan.png',
      relFromCellquest: '../kotak_arselnel/assets/markers/marker-sel-tumbuhan.png',
      aspectRatio: '16:9',
      descriptionMs: 'Imbas kulit Sel Tumbuhan ini dalam ARSELNEL TV untuk memunculkan model 3D Sel Tumbuhan sebenar dengan kloroplas dan dinding sel.',
      descriptionEn: 'Scan this Plant Cell cover inside ARSELNEL TV to emerge the genuine 3D Plant Cell model with chloroplasts and cell wall.'
    }
  ];

  const DEFAULT_CONFIG = {
    screenWidthMm: 270,
    marginMm: 5,
    markerWidthMm: 270,
    bgColor: '#0B1120',
    showLabel: true,
    showCutGuides: true
  };

  let currentConfig = Object.assign({}, DEFAULT_CONFIG);
  const imageDataCache = new Map();

  function getLang() {
    try {
      if (global.ArselnelI18n && typeof global.ArselnelI18n.getLang === 'function') {
        return global.ArselnelI18n.getLang() === 'en' ? 'en' : 'ms';
      }
    } catch (_) {}
    return 'ms';
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  function round3(num) {
    return Math.round(num * 1000) / 1000;
  }

  function sanitizeColor(hex) {
    const str = String(hex || '').trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(str)) return str.toUpperCase();
    return DEFAULT_CONFIG.bgColor;
  }

  function hexToRgb(hex) {
    const clean = sanitizeColor(hex).slice(1);
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function isLightColor(hex) {
    const { r, g, b } = hexToRgb(hex);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.62;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Compute exact physical A4 Landscape layout dimensions in millimetres.
   * Guarantees:
   * - Paper is ALWAYS A4 Landscape (297 × 210 mm).
   * - Composition fits strictly within printable area (PAPER - 2 * marginMm).
   * - Marker keeps exact 16:9 horizontal ratio and never overflows composition.
   */
  function computeLayout(rawConfig) {
    const cfg = Object.assign({}, currentConfig, rawConfig || {});
    const marginMm = round3(clamp(Number.isFinite(Number(cfg.marginMm)) ? Number(cfg.marginMm) : 5, 0, 15));
    const maxPrintableW = round3(PAPER_W_MM - 2 * marginMm);
    const maxPrintableH = round3(PAPER_H_MM - 2 * marginMm);

    const requestedScreenW = Number.isFinite(Number(cfg.screenWidthMm)) ? Number(cfg.screenWidthMm) : TV_SCREEN_W_MM;
    const compW = round3(clamp(requestedScreenW, 120, maxPrintableW));
    const compH = maxPrintableH;

    // Max 16:9 marker width that fits inside compW and compH
    const maxMarkerWByHeight = round3(compH * MARKER_ASPECT);
    const maxMarkerW = round3(Math.min(compW, maxMarkerWByHeight));

    const requestedMarkerW = Number.isFinite(Number(cfg.markerWidthMm)) ? Number(cfg.markerWidthMm) : maxMarkerW;
    const markerW = round3(clamp(requestedMarkerW, 100, maxMarkerW));
    const markerH = round3(markerW / MARKER_ASPECT);

    const compX = round3((PAPER_W_MM - compW) / 2);
    const compY = round3((PAPER_H_MM - compH) / 2);
    const markerX = round3((PAPER_W_MM - markerW) / 2);
    const markerY = round3((PAPER_H_MM - markerH) / 2);

    const bandTopMm = round3(Math.max(0, markerY - compY));
    const bandBottomMm = round3(Math.max(0, (compY + compH) - (markerY + markerH)));
    const rawHeightDiffMm = round3(TV_SCREEN_H_MM - PAPER_H_MM); // 20 mm
    const effectiveHeightDiffMm = round3(TV_SCREEN_H_MM - compH); // 30 mm at 5 mm margin, 20 mm at 0 mm borderless

    const bgColor = sanitizeColor(cfg.bgColor);
    const showLabel = cfg.showLabel !== false;
    const showCutGuides = cfg.showCutGuides !== false;

    return {
      orientation: 'landscape',
      paperFormat: 'A4',
      paperW: PAPER_W_MM,
      paperH: PAPER_H_MM,
      tvScreenW: TV_SCREEN_W_MM,
      tvScreenH: TV_SCREEN_H_MM,
      marginMm,
      maxPrintableW,
      maxPrintableH,
      compW,
      compH,
      compX,
      compY,
      markerW,
      markerH,
      markerX,
      markerY,
      maxMarkerW,
      bandTopMm,
      bandBottomMm,
      rawHeightDiffMm,
      effectiveHeightDiffMm,
      bgColor,
      isLightBg: isLightColor(bgColor),
      showLabel,
      showCutGuides,
      canRenderLabelOutsideMarker: showLabel && bandTopMm >= 9
    };
  }

  function getConfig() {
    return Object.assign({}, currentConfig);
  }

  function setConfig(partial) {
    if (!partial || typeof partial !== 'object') return getConfig();
    if (partial.marginMm !== undefined) {
      currentConfig.marginMm = clamp(Number(partial.marginMm) || 0, 0, 15);
    }
    if (partial.screenWidthMm !== undefined) {
      currentConfig.screenWidthMm = clamp(Number(partial.screenWidthMm) || TV_SCREEN_W_MM, 120, PAPER_W_MM);
    }
    if (partial.markerWidthMm !== undefined) {
      currentConfig.markerWidthMm = clamp(Number(partial.markerWidthMm) || TV_SCREEN_W_MM, 100, PAPER_W_MM);
    }
    if (partial.bgColor !== undefined) {
      currentConfig.bgColor = sanitizeColor(partial.bgColor);
    }
    if (partial.showLabel !== undefined) {
      currentConfig.showLabel = Boolean(partial.showLabel);
    }
    if (partial.showCutGuides !== undefined) {
      currentConfig.showCutGuides = Boolean(partial.showCutGuides);
    }
    return getConfig();
  }

  function resolveMarkerImageUrl(marker, context) {
    const rel = context === 'kotak' ? marker.relFromKotak : marker.relFromCellquest;
    try {
      return new URL(rel, global.location.href).href;
    } catch (_) {
      return rel;
    }
  }

  function getMarkerImageDataUrl(marker, context) {
    const cacheKey = `${marker.id}:${context || 'cellquest'}`;
    if (imageDataCache.has(cacheKey)) {
      return Promise.resolve(imageDataCache.get(cacheKey));
    }
    const url = resolveMarkerImageUrl(marker, context);
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = async () => {
        try {
          if (typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || 1280;
          canvas.height = img.naturalHeight || 720;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const dataUrl = canvas.toDataURL('image/png');
          imageDataCache.set(cacheKey, dataUrl);
          resolve(dataUrl);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error(`Failed to load marker image: ${url}`));
      img.src = url;
    });
  }

  /**
   * Build the clean, TV-screen A4 Landscape print HTML document.
   * Uses explicit mm dimensions and @page { size: A4 landscape; margin: 0; }.
   * Each page is 297mm × 209.6mm (0.4mm safety buffer prevents Chromium/WebKit blank trailing pages).
   */
  function buildPrintHtml(markerList, rawConfig, options) {
    const opts = options || {};
    const context = opts.context === 'kotak' ? 'kotak' : 'cellquest';
    const lang = opts.lang || getLang();
    const layout = computeLayout(rawConfig);
    const labelColor = layout.isLightBg ? '#334155' : 'rgba(226, 232, 240, 0.85)';
    const cutStroke = layout.isLightBg ? '#64748B' : '#94A3B8';

    const pagesHtml = markerList.map((m, idx) => {
      const imgUrl = resolveMarkerImageUrl(m, context);
      const labelText = lang === 'en' ? m.labelEn : m.labelMs;
      const isLast = idx === markerList.length - 1;
      return `
        <section class="tv-a4-page${isLast ? ' is-last' : ''}" data-marker-id="${escapeHtml(m.id)}" data-target-index="${m.targetIndex}">
          <div class="tv-screen-comp">
            ${layout.canRenderLabelOutsideMarker ? `<div class="tv-module-label">${escapeHtml(labelText)}</div>` : ''}
            <div class="tv-marker-slot">
              <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(lang === 'en' ? m.mukaEn : m.mukaMs)}" class="tv-marker-img" decoding="sync" loading="eager" />
            </div>
            ${layout.showCutGuides ? `
              <div class="tv-cut-border" aria-hidden="true"></div>
              <div class="tv-join-tick tv-join-left" aria-hidden="true"></div>
              <div class="tv-join-tick tv-join-right" aria-hidden="true"></div>
            ` : ''}
          </div>
        </section>
      `;
    }).join('');

    return `<!DOCTYPE html>
<html lang="${lang === 'en' ? 'en' : 'ms'}">
<head>
  <meta charset="utf-8" />
  <title>ARSELNEL TV — A4 Landscape (${layout.compW}×${layout.compH} mm)</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      width: ${PAPER_W_MM}mm;
      background: #FFFFFF !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .tv-a4-page {
      position: relative;
      width: ${PAPER_W_MM}mm;
      height: 209.6mm;
      background: #FFFFFF;
      overflow: hidden;
      page-break-inside: avoid;
      break-inside: avoid;
      page-break-after: always;
      break-after: page;
    }
    .tv-a4-page.is-last {
      page-break-after: auto;
      break-after: auto;
    }
    .tv-screen-comp {
      position: absolute;
      left: ${layout.compX}mm;
      top: ${layout.compY}mm;
      width: ${layout.compW}mm;
      height: ${layout.compH}mm;
      background: ${layout.bgColor};
      overflow: hidden;
    }
    .tv-marker-slot {
      position: absolute;
      left: ${round3(layout.markerX - layout.compX)}mm;
      top: ${round3(layout.markerY - layout.compY)}mm;
      width: ${layout.markerW}mm;
      height: ${layout.markerH}mm;
      overflow: hidden;
    }
    .tv-marker-img {
      display: block;
      width: ${layout.markerW}mm;
      height: ${layout.markerH}mm;
      object-fit: fill;
    }
    .tv-module-label {
      position: absolute;
      left: 6mm;
      right: 6mm;
      top: ${round3(Math.max(2.5, (layout.bandTopMm - 4.5) / 2))}mm;
      text-align: center;
      font-size: 8.5pt;
      font-weight: 800;
      letter-spacing: 1.4px;
      color: ${labelColor};
      line-height: 1.2;
      pointer-events: none;
    }
    .tv-cut-border {
      position: absolute;
      inset: 0;
      border: 0.35mm dashed ${cutStroke};
      pointer-events: none;
    }
    .tv-join-tick {
      position: absolute;
      top: ${round3(layout.compH / 2)}mm;
      width: 3.5mm;
      height: 0;
      border-top: 0.35mm solid ${cutStroke};
      opacity: 0.65;
      pointer-events: none;
    }
    .tv-join-left { left: 0; }
    .tv-join-right { right: 0; }
  </style>
</head>
<body>${pagesHtml}</body>
</html>`;
  }

  /**
   * Build A4 Landscape Calibration Sheet HTML with exact 100 mm measurement lines.
   */
  function buildCalibrationPrintHtml(rawConfig, options) {
    const lang = (options && options.lang) || getLang();
    const layout = computeLayout(rawConfig);
    const title = lang === 'en'
      ? 'ARSELNEL TV — A4 Landscape Print Scale Calibration (100% Actual Size)'
      : 'ARSELNEL TV — Lembaran Kalibrasi Skala Cetakan A4 Melintang (100% Saiz Sebenar)';
    const sub = lang === 'en'
      ? `Physical TV Screen: 270 × 230 mm | A4 Landscape Paper: 297 × 210 mm (20 mm height difference before margins) | Margin: ${layout.marginMm} mm`
      : `Skrin TV Fizikal: 270 × 230 mm | Kertas A4 Melintang: 297 × 210 mm (beza tinggi 20 mm sebelum margin) | Margin: ${layout.marginMm} mm`;
    const rulerHint = lang === 'en'
      ? 'Measure this line with a ruler. It must equal EXACTLY 100 mm (10.0 cm). If shorter or longer, set Scale = 100% / Actual Size, Landscape, and Headers/Footers = Off.'
      : 'Ukur garisan ini dengan pembaris. Panjang mestilah TEPAT 100 mm (10.0 cm). Jika berbeza, tetapkan Skala = 100% / Saiz Sebenar, Melintang (Landscape), dan matikan Header/Footer.';

    return `<!DOCTYPE html>
<html lang="${lang === 'en' ? 'en' : 'ms'}">
<head>
  <meta charset="utf-8" />
  <title>ARSELNEL TV Print Calibration A4 Landscape</title>
  <style>
    @page { size: A4 landscape; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 297mm;
      height: 209.6mm;
      background: #FFFFFF !important;
      color: #0F172A !important;
      font-family: 'Segoe UI', Arial, sans-serif;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      overflow: hidden;
    }
    .cal-page {
      position: relative;
      width: 297mm;
      height: 209.6mm;
      background: #FFFFFF;
    }
    .cal-comp-box {
      position: absolute;
      left: ${layout.compX}mm;
      top: ${layout.compY}mm;
      width: ${layout.compW}mm;
      height: ${layout.compH}mm;
      border: 0.5mm dashed #334155;
    }
    .cal-marker-box {
      position: absolute;
      left: ${layout.markerX}mm;
      top: ${layout.markerY}mm;
      width: ${layout.markerW}mm;
      height: ${layout.markerH}mm;
      border: 0.6mm solid #0D9488;
      background: rgba(13, 148, 136, 0.05);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 8mm;
      text-align: center;
      gap: 6mm;
    }
    .cal-title { font-size: 13pt; font-weight: 800; color: #0F172A; }
    .cal-sub { font-size: 8.5pt; font-weight: 600; color: #334155; }
    .cal-ruler-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2mm;
    }
    .cal-ruler-100mm {
      position: relative;
      width: 100mm;
      height: 8mm;
      border-bottom: 0.7mm solid #0F172A;
      border-left: 0.7mm solid #0F172A;
      border-right: 0.7mm solid #0F172A;
    }
    .cal-ruler-label { font-size: 10pt; font-weight: 800; color: #EA580C; }
    .cal-hint { font-size: 8.5pt; color: #1E293B; max-width: 210mm; line-height: 1.45; }
  </style>
</head>
<body>
  <div class="cal-page">
    <div class="cal-comp-box"></div>
    <div class="cal-marker-box">
      <div class="cal-title">${escapeHtml(title)}</div>
      <div class="cal-sub">${escapeHtml(sub)}</div>
      <div class="cal-ruler-wrap">
        <div class="cal-ruler-100mm"></div>
        <div class="cal-ruler-label">◀━━━━━━━━ 100 mm (10.0 cm) ━━━━━━━━▶</div>
      </div>
      <div class="cal-hint">${escapeHtml(rulerHint)}</div>
      <div class="cal-sub">Composition: ${layout.compW} × ${layout.compH} mm &nbsp;|&nbsp; 16:9 Marker Box: ${layout.markerW} × ${layout.markerH} mm</div>
    </div>
  </div>
</body>
</html>`;
  }

  /**
   * Generate a genuine 297 × 210 mm A4 Landscape PDF using jsPDF.
   * Each selected marker produces exactly one clean ARSELNEL TV page.
   */
  async function generatePdf(markerList, rawConfig, options) {
    const opts = options || {};
    const list = Array.isArray(markerList) && markerList.length > 0 ? markerList : TV_MARKERS;
    const context = opts.context === 'kotak' ? 'kotak' : 'cellquest';
    const lang = opts.lang || getLang();
    const layout = computeLayout(rawConfig);

    const jsPdfClass = global.jspdf && global.jspdf.jsPDF ? global.jspdf.jsPDF : null;
    if (!jsPdfClass) {
      throw new Error('jsPDF library is not loaded.');
    }

    const doc = new jsPdfClass({
      orientation: 'landscape',
      unit: 'mm',
      format: [PAPER_W_MM, PAPER_H_MM],
      compress: true
    });

    const bgRgb = hexToRgb(layout.bgColor);
    const labelRgb = layout.isLightBg ? { r: 51, g: 65, b: 85 } : { r: 226, g: 232, b: 240 };
    const cutRgb = layout.isLightBg ? { r: 100, g: 116, b: 139 } : { r: 148, g: 163, b: 184 };

    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (i > 0) doc.addPage([PAPER_W_MM, PAPER_H_MM], 'landscape');

      // 1. White A4 landscape sheet
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, PAPER_W_MM, PAPER_H_MM, 'F');

      // 2. Coordinated ARSELNEL TV background composition box
      doc.setFillColor(bgRgb.r, bgRgb.g, bgRgb.b);
      doc.rect(layout.compX, layout.compY, layout.compW, layout.compH, 'F');

      // 3. Original 16:9 marker artwork — centred, untouched, zero overlays
      const dataUrl = await getMarkerImageDataUrl(m, context);
      doc.addImage(dataUrl, 'PNG', layout.markerX, layout.markerY, layout.markerW, layout.markerH, m.id, 'NONE');

      // 4. Optional small module label strictly outside marker artwork (top band)
      if (layout.canRenderLabelOutsideMarker) {
        const labelText = lang === 'en' ? m.labelEn : m.labelMs;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(labelRgb.r, labelRgb.g, labelRgb.b);
        const labelY = layout.compY + Math.max(5.5, layout.bandTopMm / 2 + 1.2);
        doc.text(labelText, PAPER_W_MM / 2, labelY, { align: 'center' });
      }

      // 5. Optional cutting boundary & roller-joining centre ticks strictly outside marker artwork
      if (layout.showCutGuides) {
        doc.setDrawColor(cutRgb.r, cutRgb.g, cutRgb.b);
        doc.setLineWidth(0.3);
        doc.setLineDashPattern([2.5, 2], 0);
        doc.rect(layout.compX, layout.compY, layout.compW, layout.compH, 'S');
        doc.setLineDashPattern([], 0);

        // Subtle roller-join horizontal centre ticks on left/right edges of composition
        const midY = PAPER_H_MM / 2;
        doc.line(layout.compX, midY, layout.compX + 3.5, midY);
        doc.line(layout.compX + layout.compW - 3.5, midY, layout.compX + layout.compW, midY);
      }
    }

    const filename = opts.filename || (
      list.length === 1
        ? list[0].pdfFile
        : (list.length === TV_MARKERS.length
          ? 'ARSelNel_TV_All_5_Markers_A4_Landscape.pdf'
          : `ARSelNel_TV_${list.length}_Markers_A4_Landscape.pdf`)
    );

    if (!opts.skipSave) {
      doc.save(filename);
    }

    return {
      ok: true,
      mode: 'jspdf-a4-landscape',
      filename,
      pageCount: doc.getNumberOfPages(),
      pageWidthMm: PAPER_W_MM,
      pageHeightMm: PAPER_H_MM,
      layout,
      arrayBuffer: opts.returnBuffer ? doc.output('arraybuffer') : null
    };
  }

  /**
   * Generate the 1-page A4 Landscape 100 mm Calibration Sheet PDF via jsPDF.
   */
  function generateCalibrationPdf(rawConfig, options) {
    const opts = options || {};
    const lang = opts.lang || getLang();
    const layout = computeLayout(rawConfig);

    const jsPdfClass = global.jspdf && global.jspdf.jsPDF ? global.jspdf.jsPDF : null;
    if (!jsPdfClass) {
      throw new Error('jsPDF library is not loaded.');
    }

    const doc = new jsPdfClass({
      orientation: 'landscape',
      unit: 'mm',
      format: [PAPER_W_MM, PAPER_H_MM],
      compress: true
    });

    // White sheet
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, PAPER_W_MM, PAPER_H_MM, 'F');

    // Composition outer boundary (dashed)
    doc.setDrawColor(51, 65, 85);
    doc.setLineWidth(0.45);
    doc.setLineDashPattern([3, 2], 0);
    doc.rect(layout.compX, layout.compY, layout.compW, layout.compH, 'S');
    doc.setLineDashPattern([], 0);

    // 16:9 Marker boundary (solid teal)
    doc.setDrawColor(13, 148, 136);
    doc.setLineWidth(0.6);
    doc.rect(layout.markerX, layout.markerY, layout.markerW, layout.markerH, 'S');

    // Title & specs
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(
      lang === 'en'
        ? 'ARSELNEL TV — A4 Landscape Print Calibration (100% Actual Size)'
        : 'ARSELNEL TV — Kalibrasi Cetakan A4 Melintang (100% Saiz Sebenar)',
      PAPER_W_MM / 2,
      58,
      { align: 'center' }
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(
      `Paper: 297.0 × 210.0 mm (A4 Landscape)  |  TV Screen: 270 × 230 mm (20 mm height diff before margins)`,
      PAPER_W_MM / 2,
      67,
      { align: 'center' }
    );
    doc.text(
      `Margin: ${layout.marginMm} mm  |  Print Composition: ${layout.compW} × ${layout.compH} mm  |  16:9 Marker: ${layout.markerW} × ${layout.markerH} mm`,
      PAPER_W_MM / 2,
      74,
      { align: 'center' }
    );

    // Exact 100 mm horizontal measurement ruler (X = 98.5 -> 198.5 mm)
    const rX = (PAPER_W_MM - 100) / 2;
    const rY = 104;
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.6);
    doc.line(rX, rY, rX + 100, rY);
    for (let t = 0; t <= 100; t += 10) {
      const tickH = (t === 0 || t === 50 || t === 100) ? 7 : 4;
      doc.line(rX + t, rY - tickH, rX + t, rY);
      if (t % 20 === 0) {
        doc.setFontSize(7.5);
        doc.setTextColor(15, 23, 42);
        doc.text(`${t}`, rX + t, rY - tickH - 1.8, { align: 'center' });
      }
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(234, 88, 12);
    doc.text('EXACTLY 100.0 mm (10.0 cm) MEASUREMENT LINE', PAPER_W_MM / 2, rY + 8, { align: 'center' });

    // Exact 50 mm vertical check bar on left inside marker box
    const vX = layout.markerX + 18;
    const vY = 80;
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.5);
    doc.line(vX, vY, vX, vY + 50);
    doc.line(vX - 3, vY, vX + 3, vY);
    doc.line(vX - 3, vY + 50, vX + 3, vY + 50);
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text('50 mm', vX + 4, vY + 26);

    // Printer dialog instructions
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    const guideLines = lang === 'en'
      ? [
          '1. Print on A4 matte paper using Actual Size / 100% scale and Landscape orientation.',
          '2. Disable browser Headers and Footers in the print dialog.',
          '3. Verify the 100.0 mm line with a physical ruler before printing all 5 ARSELNEL TV markers.',
          '4. Do not stretch or crop the 16:9 marker artwork. Use matte black backing for the 20 mm TV height gap.'
        ]
      : [
          '1. Cetak pada kertas A4 matte menggunakan skala 100% (Actual Size) dan orientasi Melintang (Landscape).',
          '2. Matikan Header dan Footer pelayar dalam dialog cetakan.',
          '3. Ukur garisan 100.0 mm menggunakan pembaris sebelum mencetak kesemua 5 kad ARSELNEL TV.',
          '4. Jangan regang atau potong gambar marker 16:9. Gunakan lapik hitam/bingkai TV bagi baki tinggi 20 mm.'
        ];
    guideLines.forEach((line, idx) => {
      doc.text(line, PAPER_W_MM / 2, 132 + idx * 6.5, { align: 'center' });
    });

    const filename = opts.filename || 'ARSelNel_TV_Print_Calibration_A4.pdf';
    if (!opts.skipSave) {
      doc.save(filename);
    }

    return {
      ok: true,
      mode: 'jspdf-a4-landscape-calibration',
      filename,
      pageCount: 1,
      pageWidthMm: PAPER_W_MM,
      pageHeightMm: PAPER_H_MM,
      layout,
      arrayBuffer: opts.returnBuffer ? doc.output('arraybuffer') : null
    };
  }

  /**
   * Render a scaled SVG live preview of the A4 Landscape composition inside a container element.
   */
  function renderLivePreviewSvg(container, rawConfig, sampleMarker) {
    if (!container) return;
    const layout = computeLayout(rawConfig);
    const lang = getLang();
    const labelColor = layout.isLightBg ? '#334155' : '#E2E8F0';
    const cutStroke = layout.isLightBg ? '#64748B' : '#94A3B8';
    const sampleText = sampleMarker
      ? (lang === 'en' ? sampleMarker.labelEn : sampleMarker.labelMs)
      : (lang === 'en' ? '01 • LEARNING VIDEO 01' : '01 • VIDEO PEMBELAJARAN 01');

    container.innerHTML = `
      <svg viewBox="0 0 ${PAPER_W_MM} ${PAPER_H_MM}" style="width:100%;max-width:340px;height:auto;display:block;border-radius:6px;box-shadow:0 4px 16px rgba(15,23,42,0.22);background:#FFFFFF;" role="img" aria-label="A4 Landscape Print Preview ${layout.compW}x${layout.compH} mm">
        <rect x="0" y="0" width="${PAPER_W_MM}" height="${PAPER_H_MM}" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>
        <rect x="${layout.compX}" y="${layout.compY}" width="${layout.compW}" height="${layout.compH}" fill="${layout.bgColor}"/>
        <rect x="${layout.markerX}" y="${layout.markerY}" width="${layout.markerW}" height="${layout.markerH}" fill="#0D9488" fill-opacity="0.22" stroke="#2DD4BF" stroke-width="1.2"/>
        <text x="${PAPER_W_MM / 2}" y="${PAPER_H_MM / 2 - 3}" text-anchor="middle" fill="${layout.isLightBg ? '#0F172A' : '#FFFFFF'}" font-size="11" font-weight="800" font-family="sans-serif">16:9 AR MARKER</text>
        <text x="${PAPER_W_MM / 2}" y="${PAPER_H_MM / 2 + 12}" text-anchor="middle" fill="${layout.isLightBg ? '#334155' : '#CBD5E1'}" font-size="9.5" font-weight="700" font-family="sans-serif">${layout.markerW.toFixed(1)} × ${layout.markerH.toFixed(1)} mm</text>
        ${layout.canRenderLabelOutsideMarker ? `<text x="${PAPER_W_MM / 2}" y="${layout.compY + Math.max(8, layout.bandTopMm / 2 + 3)}" text-anchor="middle" fill="${labelColor}" font-size="7.5" font-weight="800" font-family="sans-serif">${escapeHtml(sampleText)}</text>` : ''}
        ${layout.showCutGuides ? `<rect x="${layout.compX}" y="${layout.compY}" width="${layout.compW}" height="${layout.compH}" fill="none" stroke="${cutStroke}" stroke-width="1.1" stroke-dasharray="5 3"/>` : ''}
      </svg>
    `;
  }

  global.ArselnelTvPrintEngine = {
    PAPER_W_MM,
    PAPER_H_MM,
    TV_SCREEN_W_MM,
    TV_SCREEN_H_MM,
    MARKER_ASPECT,
    MARKERS: TV_MARKERS,
    DEFAULT_CONFIG,
    computeLayout,
    getConfig,
    setConfig,
    resolveMarkerImageUrl,
    getMarkerImageDataUrl,
    buildPrintHtml,
    buildCalibrationPrintHtml,
    generatePdf,
    generateCalibrationPdf,
    renderLivePreviewSvg
  };
})(typeof window !== 'undefined' ? window : globalThis);
