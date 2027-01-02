/**
 * ARSELNEL — MODAL GALERI & CETAK KAD AR KOTAK ARSELNEL (FASA 4E-G.3 + PHASE 2.11)
 * Pengurusan Paparan Galeri, Pemilihan Marker, Cetakan A4 Terasing & Penjanaan PDF A4
 */

(function () {
  'use strict';

  // Senarai Lengkap 5 Sasaran Aktif MindAR (Phase 4.3.5: Susunan rasmi Index 0 -> 1 -> 2 -> 3 -> 4)
  const KOTAK_MARKERS = [
    {
      id: 'marker-video-01',
      targetIndex: 0,
      muka: 'Video Pembelajaran 01',
      title: 'Tingkatan 1 | Bab 2 | Sel Haiwan & Sel Tumbuhan',
      category: 'ARSELNEL TV • Video 01',
      categoryColor: '#EA580C',
      categoryBg: '#FFEDD5',
      categoryBorder: '#FDBA74',
      icon: 'smart_display',
      image: '../kotak_arselnel/assets/markers/marker-video-01.png',
      aspectRatio: '16:9',
      size: '160 × 90 MM (16:9)',
      description: 'Imbas lakaran gambar video ini dalam ARSELNEL TV untuk memainkan Video 01 secara terus dalam Mod Fokus.'
    },
    {
      id: 'marker-nota',
      targetIndex: 1,
      muka: 'Nota Interaktif',
      title: 'Sel Tumbuhan Vs Sel Haiwan',
      category: 'ARSELNEL TV • Nota',
      categoryColor: '#0D9488',
      categoryBg: '#CCFBF1',
      categoryBorder: '#5EEAD4',
      icon: 'auto_stories',
      image: '../kotak_arselnel/assets/markers/marker-nota.png',
      aspectRatio: '16:9',
      size: '160 × 90 MM (16:9)',
      description: 'Imbas kulit nota interaktif ini dalam ARSELNEL TV untuk membuka buku teks digital Bab 2 (21 halaman PDF) secara terus dalam Mod Fokus.'
    },
    {
      id: 'marker-video-02',
      targetIndex: 2,
      muka: 'Video Pembelajaran 02',
      title: 'Lagu Tentang Tingkatan 1 Bab 2 : Sel Haiwan & Sel Tumbuhan',
      category: 'ARSELNEL TV • Video 02',
      categoryColor: '#EA580C',
      categoryBg: '#FFEDD5',
      categoryBorder: '#FDBA74',
      icon: 'smart_display',
      image: '../kotak_arselnel/assets/markers/marker-video-02.png',
      aspectRatio: '16:9',
      size: '160 × 90 MM (16:9)',
      description: 'Imbas lakaran gambar video ini dalam ARSELNEL TV untuk memainkan Video 02 secara terus dalam Mod Fokus.'
    },
    {
      id: 'marker-sel-haiwan',
      targetIndex: 3,
      muka: 'Model 3D Sel Haiwan',
      title: 'Model 3D Sel Haiwan (CellQuest)',
      category: 'ARSELNEL TV • Sel Haiwan 3D',
      categoryColor: '#2563EB',
      categoryBg: '#DBEAFE',
      categoryBorder: '#93C5FD',
      icon: 'biotech',
      image: '../kotak_arselnel/assets/markers/marker-sel-haiwan.png',
      aspectRatio: '16:9',
      size: '160 × 90 MM (16:9)',
      description: 'Imbas kulit Sel Haiwan ini dalam ARSELNEL TV untuk memunculkan model 3D Sel Haiwan sebenar terus daripada skrin.'
    },
    {
      id: 'marker-sel-tumbuhan',
      targetIndex: 4,
      muka: 'Model 3D Sel Tumbuhan',
      title: 'Model 3D Sel Tumbuhan (CellQuest)',
      category: 'ARSELNEL TV • Sel Tumbuhan 3D',
      categoryColor: '#059669',
      categoryBg: '#D1FAE5',
      categoryBorder: '#6EE7B7',
      icon: 'potted_plant',
      image: '../kotak_arselnel/assets/markers/marker-sel-tumbuhan.png',
      aspectRatio: '16:9',
      size: '160 × 90 MM (16:9)',
      description: 'Imbas kulit Sel Tumbuhan ini dalam ARSELNEL TV untuk memunculkan model 3D Sel Tumbuhan sebenar dengan kloroplas dan dinding sel.'
    }
  ];

  const OFFICIAL_PDF_URL = '../kotak_arselnel/assets/Kad_AR_Kotak_ARSELNEL_Rasmi.pdf';

  // State
  const selectedMarkerIds = new Set(KOTAK_MARKERS.map((m) => m.id));
  const imageCache = new Map();
  let activePrintFrame = null;
  let activePrintCleanupTimer = null;

  function resolveAssetUrl(relativePath) {
    try {
      return new URL(relativePath, window.location.href).href;
    } catch (_) {
      return relativePath;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showStatusNotice(message, isError = true) {
    const notice = document.getElementById('ar-print-status-notice');
    if (notice) {
      if (!message) {
        notice.style.display = 'none';
        notice.textContent = '';
        return;
      }
      notice.style.display = 'block';
      notice.style.background = isError ? '#FEF2F2' : '#F0FDF4';
      notice.style.borderColor = isError ? '#FECACA' : '#BBF7D0';
      notice.style.color = isError ? '#991B1B' : '#166534';
      notice.textContent = message;
    }
  }

  function preloadImages() {
    KOTAK_MARKERS.forEach((m) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = resolveAssetUrl(m.image);
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || 600;
          canvas.height = img.naturalHeight || 600;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          imageCache.set(m.id, canvas.toDataURL('image/png'));
        } catch (_) {}
      };
    });
  }

  function getBase64Image(marker) {
    if (imageCache.has(marker.id)) {
      return Promise.resolve(imageCache.get(marker.id));
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const resolvedUrl = resolveAssetUrl(marker.image);
      img.onload = async () => {
        try {
          if (typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || 600;
          canvas.height = img.naturalHeight || 600;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const dataUrl = canvas.toDataURL('image/png');
          imageCache.set(marker.id, dataUrl);
          resolve(dataUrl);
        } catch (e) {
          resolve(resolvedUrl);
        }
      };
      img.onerror = () => reject(new Error(`Gagal memuatkan imej marker: ${marker.title}`));
      img.src = resolvedUrl;
    });
  }

  function openPrintModal() {
    const backdrop = document.getElementById('ar-print-modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('hidden');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    showStatusNotice('');
    updateSelectionUI();
  }

  function closePrintModal() {
    const backdrop = document.getElementById('ar-print-modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.add('hidden');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    showStatusNotice('');
  }

  function toggleMarkerSelection(markerId, forceState) {
    if (forceState !== undefined) {
      if (forceState) selectedMarkerIds.add(markerId);
      else selectedMarkerIds.delete(markerId);
    } else {
      if (selectedMarkerIds.has(markerId)) selectedMarkerIds.delete(markerId);
      else selectedMarkerIds.add(markerId);
    }
    showStatusNotice('');
    updateSelectionUI();
  }

  function toggleSelectAll(selectAll) {
    if (selectAll) {
      KOTAK_MARKERS.forEach((m) => selectedMarkerIds.add(m.id));
    } else {
      selectedMarkerIds.clear();
    }
    showStatusNotice('');
    updateSelectionUI();
  }

  function updateSelectionUI() {
    const countEl = document.getElementById('marker-selected-count');
    const selectAllCb = document.getElementById('cb-select-all-markers');
    const btnPrint = document.getElementById('btn-print-selected');
    const btnPdf = document.getElementById('btn-download-pdf');

    const total = KOTAK_MARKERS.length;
    const selectedCount = selectedMarkerIds.size;

    if (countEl) {
      countEl.textContent = `${selectedCount} daripada ${total} kad dipilih`;
    }

    if (selectAllCb) {
      selectAllCb.checked = selectedCount === total;
      selectAllCb.indeterminate = selectedCount > 0 && selectedCount < total;
    }

    if (btnPrint) {
      btnPrint.setAttribute('aria-disabled', selectedCount === 0 ? 'true' : 'false');
      btnPrint.style.opacity = selectedCount === 0 ? '0.6' : '1';
    }

    if (btnPdf) {
      btnPdf.setAttribute('aria-disabled', selectedCount === 0 ? 'true' : 'false');
      btnPdf.style.opacity = selectedCount === 0 ? '0.6' : '1';
    }

    KOTAK_MARKERS.forEach((m) => {
      const cardEl = document.getElementById(`card-${m.id}`);
      const cbEl = document.getElementById(`cb-${m.id}`);
      const isSelected = selectedMarkerIds.has(m.id);

      if (cbEl) cbEl.checked = isSelected;
      if (cardEl) {
        cardEl.classList.toggle('selected', isSelected);
      }
    });
  }

  function getSelectedMarkers() {
    return KOTAK_MARKERS.filter((m) => selectedMarkerIds.has(m.id));
  }

  /**
   * Build a clean, isolated A4 portrait HTML document containing ONLY the selected markers.
   * Uses real <img> elements with resolved absolute URLs so marker images always print even
   * when browser background graphics printing is disabled.
   */
  function buildPrintDocumentHtml(list) {
    const pagesHtml = list.map((m) => {
      const imgUrl = resolveAssetUrl(m.image);
      return `
        <section class="print-page" data-marker-id="${escapeHtml(m.id)}" data-target-index="${m.targetIndex}">
          <header class="print-header">
            <div class="print-brand">ARSELNEL • KOTAK ARSELNEL (KAD MARKER RASMI WEBAR)</div>
            <h1 class="print-title">${escapeHtml(m.muka)}: ${escapeHtml(m.title)}</h1>
            <div class="print-meta">
              <span>Sasaran MindAR: Index ${m.targetIndex}</span>
              <span>•</span>
              <span>${escapeHtml(m.category)}</span>
              <span>•</span>
              <span>Skala Asal: ${escapeHtml(m.size)}</span>
            </div>
          </header>

          <div class="print-cut-zone">
            <div class="print-cut-label">GARISAN GUNTING KAD MARKER (POTONG MENGIKUT BINGKAI PUTUS-PUTUS)</div>
            <div class="print-marker-frame ${m.aspectRatio === '16:9' ? 'is-wide-16x9' : ''}">
              <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(m.title)}" class="print-marker-img ${m.aspectRatio === '16:9' ? 'is-wide-16x9' : ''}" decoding="sync" loading="eager" />
            </div>
          </div>

          <footer class="print-footer">
            <p class="print-desc"><strong>Fungsi Modul:</strong> ${escapeHtml(m.description)}</p>
            <div class="print-guide">
              <strong>PANDUAN PENGIMBASAN AR (TINGKATAN 1):</strong>
              <ol>
                <li>Cetak pada kertas A4 (100% Actual Size) tanpa memotong atau mengubah nisbah aspek imej marker.</li>
                <li>Gunting mengikut garisan putus-putus dan lekatkan pada permukaan rata atau kadbod tebal.</li>
                <li>Buka <strong>ARSELNEL &gt; Imbas Kotak ARSELNEL</strong> pada telefon pintar atau iPad dalam pencahayaan sekata.</li>
                <li>Halakan kamera tepat ke arah kad marker (jarak 20–40 cm) untuk memaparkan kandungan AR interaktif.</li>
              </ol>
            </div>
          </footer>
        </section>
      `;
    }).join('');

    return `<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="utf-8" />
  <title>Cetak Kad AR Kotak ARSELNEL (A4)</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      background: #FFFFFF !important;
      color: #0F172A !important;
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
      width: 100%;
      height: auto;
      overflow: visible !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .print-page {
      width: 100%;
      min-height: 268mm;
      max-height: 272mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #FFFFFF;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .print-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    .print-header {
      border-bottom: 1.5pt solid #CBD5E1;
      padding-bottom: 3.5mm;
    }
    .print-brand {
      font-size: 9pt;
      font-weight: 800;
      letter-spacing: 0.4px;
      color: #334155;
      margin-bottom: 1.5mm;
    }
    .print-title {
      font-size: 16pt;
      font-weight: 900;
      color: #0F172A;
      margin-bottom: 1.5mm;
      line-height: 1.2;
    }
    .print-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 6pt;
      font-size: 8.5pt;
      font-weight: 700;
      color: #475569;
    }
    .print-cut-zone {
      border: 1.5pt dashed #334155;
      border-radius: 3mm;
      padding: 4.5mm;
      margin: 4mm auto;
      text-align: center;
      background: #FFFFFF;
      width: 162mm;
    }
    .print-cut-label {
      font-size: 7.5pt;
      font-weight: 800;
      color: #475569;
      letter-spacing: 0.35px;
      margin-bottom: 3mm;
    }
    .print-marker-frame {
      width: 145mm;
      height: 145mm;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #FFFFFF;
    }
    .print-marker-frame.is-wide-16x9 {
      width: 160mm;
      height: 90mm;
    }
    .print-marker-img {
      width: 145mm;
      height: 145mm;
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      display: block;
    }
    .print-marker-img.is-wide-16x9 {
      width: 160mm;
      height: 90mm;
    }
    .print-footer {
      border: 1pt solid #CBD5E1;
      border-radius: 2.5mm;
      padding: 4mm 5mm;
      background: #FFFFFF;
    }
    .print-desc {
      font-size: 9pt;
      line-height: 1.45;
      color: #1E293B;
      margin-bottom: 2.5mm;
    }
    .print-guide {
      font-size: 8.5pt;
      line-height: 1.45;
      color: #334155;
    }
    .print-guide ol {
      margin-top: 1.5mm;
      padding-left: 5mm;
    }
    .print-guide li {
      margin-bottom: 1mm;
    }
  </style>
</head>
<body>${pagesHtml}</body>
</html>`;
  }

  function cleanupPrintFrame() {
    if (activePrintCleanupTimer) {
      clearTimeout(activePrintCleanupTimer);
      activePrintCleanupTimer = null;
    }
    if (activePrintFrame && activePrintFrame.parentNode) {
      activePrintFrame.parentNode.removeChild(activePrintFrame);
    }
    activePrintFrame = null;
  }

  async function waitForIframeImagesAndLayout(iframeDoc, iframeWin) {
    const imgs = Array.from(iframeDoc.querySelectorAll('img'));
    const failedUrls = [];

    await Promise.all(imgs.map((img) => new Promise((resolve) => {
      const done = async () => {
        if (img.naturalWidth > 0) {
          if (typeof img.decode === 'function') {
            try { await img.decode(); } catch (_) {}
          }
          resolve();
        } else {
          failedUrls.push(img.src);
          resolve();
        }
      };
      if (img.complete) {
        done();
      } else {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', () => {
          failedUrls.push(img.src);
          resolve();
        }, { once: true });
      }
    })));

    // Wait two animation frames so print layout and dimensions settle cleanly
    await new Promise((resolve) => {
      const raf = iframeWin && iframeWin.requestAnimationFrame ? iframeWin.requestAnimationFrame.bind(iframeWin) : requestAnimationFrame;
      raf(() => raf(resolve));
    });

    return { total: imgs.length, failedUrls };
  }

  function isIOSBrowser() {
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function populateParentPrintSheet(markerList) {
    const sheet = document.getElementById('ar-print-sheet');
    if (!sheet) return;
    sheet.setAttribute('aria-hidden', 'false');
    sheet.innerHTML = markerList.map((m, idx) => {
      const imgUrl = resolveAssetUrl(m.image);
      const isLast = idx === markerList.length - 1;
      return `
        <section class="ar-print-page" style="page-break-after:${isLast ? 'auto' : 'always'};break-after:${isLast ? 'auto' : 'page'};padding:10mm;background:#fff;color:#0f172a;text-align:center;">
          <div style="font-weight:800;font-size:15pt;margin-bottom:4mm;">${m.muka}: ${m.title}</div>
          <div style="font-size:9pt;color:#475569;margin-bottom:6mm;">ARSelNel • Kotak ARSelNel • Index ${m.targetIndex} • ${m.size}</div>
          <div style="width:${m.aspectRatio === '16:9' ? '168mm' : '155mm'};height:${m.aspectRatio === '16:9' ? '98mm' : '155mm'};margin:0 auto;border:1.5pt dashed #334155;display:flex;align-items:center;justify-content:center;padding:4mm;background:#fff;">
            <img src="${imgUrl}" alt="${m.muka}: ${m.title}" decoding="sync" style="width:${m.aspectRatio === '16:9' ? '160mm' : '145mm'};height:${m.aspectRatio === '16:9' ? '90mm' : '145mm'};object-fit:contain;display:block;" />
          </div>
          <p style="margin-top:5mm;font-size:9pt;color:#334155;">Cetak pada skala 100% (Actual Size) di atas kertas A4 dan imbas melalui Kotak ARSelNel.</p>
        </section>
      `;
    }).join('');
  }

  /**
   * Reliable isolated print flow (Phase 5.2.8.2 iOS Safari Blank-Page Fix):
   * - On iOS/iPadOS Safari, iframe.contentWindow.print() prints the parent document
   *   instead of the hidden iframe, causing a blank A4 page. Therefore iOS Safari
   *   routes directly to the standalone print-ready page `kotak_arselnel/marker-print.html`
   *   with selected card IDs + `autoprint=1`.
   * - On desktop/Android, populates #ar-print-sheet as belt-and-suspenders protection
   *   AND prints from the isolated A4 iframe after all marker images decode.
   */
  async function printMarkers(markerList, options = {}) {
    const list = Array.isArray(markerList) ? markerList : getSelectedMarkers();
    if (list.length === 0) {
      showStatusNotice('Sila pilih sekurang-kurangnya satu kad AR untuk dicetak.', true);
      return { ok: false, reason: 'empty-selection' };
    }

    // Belt-and-suspenders: never leave #ar-print-sheet empty if browser prints parent document
    populateParentPrintSheet(list);

    // iOS / iPadOS Safari standalone A4 print page (eliminates WebKit hidden-iframe blank page bug)
    if (isIOSBrowser() && !options.skipPrintDialog && !options.forceIframe) {
      const ids = list.map((m) => m.id).join(',');
      const standaloneUrl = `../kotak_arselnel/marker-print.html?cards=${encodeURIComponent(ids)}&autoprint=1`;
      showStatusNotice('Membuka halaman cetakan A4 sedia Safari...', false);
      if (typeof options.onNavigate === 'function') {
        options.onNavigate(standaloneUrl);
      } else {
        window.location.href = standaloneUrl;
      }
      return { ok: true, mode: 'ios-standalone-print-page', url: standaloneUrl, count: list.length };
    }

    showStatusNotice('Menyediakan paparan cetakan A4...', false);
    cleanupPrintFrame();

    const html = buildPrintDocumentHtml(list);

    const iframe = document.createElement('iframe');
    iframe.id = 'ar-isolated-print-frame';
    iframe.setAttribute('title', 'Dokumen Cetakan Kad AR A4');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    iframe.style.zIndex = '-1';

    document.body.appendChild(iframe);
    activePrintFrame = iframe;

    try {
      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
      const iframeWin = iframe.contentWindow;
      iframeDoc.open();
      iframeDoc.write(html);
      iframeDoc.close();

      const imgStatus = await waitForIframeImagesAndLayout(iframeDoc, iframeWin);
      if (imgStatus.failedUrls.length > 0) {
        cleanupPrintFrame();
        showStatusNotice('Sebahagian imej kad AR gagal dimuatkan. Sila semak sambungan atau gunakan Muat Turun PDF.', true);
        return { ok: false, reason: 'image-load-failed', failedUrls: imgStatus.failedUrls };
      }

      showStatusNotice('');

      if (!options.skipPrintDialog) {
        const handleAfterPrint = () => {
          iframeWin.removeEventListener('afterprint', handleAfterPrint);
          cleanupPrintFrame();
        };
        iframeWin.addEventListener('afterprint', handleAfterPrint);
        activePrintCleanupTimer = setTimeout(cleanupPrintFrame, 60000);

        iframeWin.focus();
        iframeWin.print();
      }

      return {
        ok: true,
        mode: 'isolated-iframe',
        count: list.length,
        imagesDecoded: imgStatus.total,
        iframe
      };
    } catch (err) {
      console.error('[KotakMarkerModal] Ralat cetakan terasing:', err);
      cleanupPrintFrame();
      showStatusNotice('Gagal membuka dialog cetakan. Anda boleh menggunakan butang Muat Turun PDF.', true);
      return { ok: false, reason: 'print-error', error: err.message };
    }
  }

  function printAllMarkers(options = {}) {
    return printMarkers([...KOTAK_MARKERS], options);
  }

  function triggerStaticPdfDownload() {
    const a = document.createElement('a');
    a.href = resolveAssetUrl(OFFICIAL_PDF_URL);
    a.download = 'Kad_AR_Kotak_ARSELNEL_Rasmi.pdf';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function generateA4Pdf(markerList, options = {}) {
    const list = Array.isArray(markerList) ? markerList : getSelectedMarkers();
    if (list.length === 0) {
      showStatusNotice('Sila pilih sekurang-kurangnya satu kad AR untuk dimuat turun sebagai PDF.', true);
      return { ok: false, reason: 'empty-selection' };
    }

    const btnPdf = document.getElementById('btn-download-pdf');
    const originalText = btnPdf ? btnPdf.innerHTML : '';
    if (btnPdf) {
      btnPdf.disabled = true;
      btnPdf.innerHTML = `
        <span class="material-symbols-outlined" style="animation: spin 1s infinite linear;">refresh</span>
        <span>Menjana PDF...</span>
      `;
    }
    showStatusNotice('');

    try {
      const jsPdfClass = window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF : null;
      if (!jsPdfClass) {
        if (list.length === KOTAK_MARKERS.length) {
          triggerStaticPdfDownload();
          return { ok: true, mode: 'static-pdf-fallback', pageCount: list.length };
        }
        throw new Error('Pustaka jsPDF tidak ditemui.');
      }

      const doc = new jsPdfClass({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pageWidth = 210;

      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        if (i > 0) doc.addPage('a4', 'portrait');

        // Clean white paper background
        doc.setFillColor(255, 255, 255);
        doc.rect(0, 0, 210, 297, 'F');

        // Minimal high-contrast header
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.5);
        doc.line(12, 30, 198, 30);

        doc.setTextColor(51, 65, 85);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.text('ARSELNEL  •  KOTAK ARSELNEL (KAD MARKER RASMI WEBAR)', 12, 14);

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(15);
        doc.text(`${m.muka}: ${m.title}`, 12, 22);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        doc.text(`Sasaran MindAR: Index ${m.targetIndex}  •  ${m.category}  •  Skala Asal: ${m.size}`, 12, 27.5);

        // Marker Cutout Box (160mm x 90mm for 16:9 natural-image targets, 145mm x 145mm for legacy 1:1)
        const isWide = m.aspectRatio === '16:9';
        const markerW = isWide ? 160 : 145;
        const markerH = isWide ? 90 : 145;
        const markerX = (pageWidth - markerW) / 2;
        const markerY = 44;

        doc.setDrawColor(51, 65, 85);
        doc.setLineDashPattern([2.5, 2], 0);
        doc.setLineWidth(0.6);
        doc.rect(markerX - 4, markerY - 4, markerW + 8, markerH + 8, 'S');
        doc.setLineDashPattern([], 0);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(71, 85, 105);
        doc.text('GARISAN GUNTING KAD MARKER (POTONG MENGIKUT BINGKAI PUTUS-PUTUS)', markerX - 4, markerY - 6);

        const base64Data = await getBase64Image(m);
        doc.addImage(base64Data, 'PNG', markerX, markerY, markerW, markerH, undefined, 'FAST');

        // Clean instruction box
        const footerY = markerY + markerH + 14;
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.4);
        doc.rect(12, footerY, 186, 76, 'S');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text('Fungsi Modul:', 16, footerY + 7);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        const splitDesc = doc.splitTextToSize(m.description, 178);
        doc.text(splitDesc, 16, footerY + 12.5);

        const guideY = footerY + 25;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text('PANDUAN PENGIMBASAN AR (TINGKATAN 1):', 16, guideY);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(51, 65, 85);
        const steps = [
          '1. Cetak dokumen ini pada kertas A4 dengan skala 100% (Actual Size) tanpa ubah nisbah aspek.',
          '2. Gunting mengikut garisan putus-putus dan lekatkan pada kotak atau kadbod tebal.',
          '3. Pastikan permukaan marker rata, jelas dan tidak terlipat pada kawasan corak imej.',
          '4. Buka ARSELNEL > Imbas Kotak ARSELNEL pada telefon/iPad dalam pencahayaan sekata.',
          '5. Halakan kamera tepat ke arah kad marker (jarak 20-40 cm) untuk pengalaman AR interaktif.'
        ];
        steps.forEach((st, idx) => {
          doc.text(st, 16, guideY + 6 + (idx * 5.2));
        });
      }

      const filename = list.length === 1
        ? `Kad_AR_${list[0].id}.pdf`
        : 'Kad_AR_Kotak_ARSELNEL.pdf';

      if (!options.skipSave) {
        doc.save(filename);
      }

      return {
        ok: true,
        mode: 'jspdf',
        filename,
        pageCount: doc.getNumberOfPages(),
        arrayBuffer: options.returnBuffer ? doc.output('arraybuffer') : null
      };
    } catch (err) {
      console.error('[KotakMarkerModal] Ralat muat turun PDF:', err);
      if (list.length === KOTAK_MARKERS.length) {
        triggerStaticPdfDownload();
        return { ok: true, mode: 'static-pdf-fallback', pageCount: list.length };
      }
      showStatusNotice('Gagal menjana PDF secara langsung. Sila gunakan butang Cetak Kad dan pilih Simpan sebagai PDF.', true);
      return { ok: false, reason: 'pdf-error', error: err.message };
    } finally {
      if (btnPdf) {
        btnPdf.disabled = false;
        btnPdf.innerHTML = originalText;
        updateSelectionUI();
      }
    }
  }

  function initListeners() {
    const btnOpen = document.getElementById('btn-open-print-modal');
    if (btnOpen) {
      btnOpen.addEventListener('click', (e) => {
        e.preventDefault();
        openPrintModal();
      });
    }

    const btnClose = document.getElementById('btn-close-print-modal');
    if (btnClose) btnClose.addEventListener('click', closePrintModal);

    const btnCancel = document.getElementById('btn-modal-cancel');
    if (btnCancel) btnCancel.addEventListener('click', closePrintModal);

    const backdrop = document.getElementById('ar-print-modal-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closePrintModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePrintModal();
    });

    const cbSelectAll = document.getElementById('cb-select-all-markers');
    if (cbSelectAll) {
      cbSelectAll.addEventListener('change', (e) => {
        toggleSelectAll(e.target.checked);
      });
    }

    const btnPrintSelected = document.getElementById('btn-print-selected');
    if (btnPrintSelected) {
      btnPrintSelected.addEventListener('click', () => printMarkers(getSelectedMarkers()));
    }

    const btnPrintAll = document.getElementById('btn-print-all');
    if (btnPrintAll) {
      btnPrintAll.addEventListener('click', () => printAllMarkers());
    }

    const btnDownloadPdf = document.getElementById('btn-download-pdf');
    if (btnDownloadPdf) {
      btnDownloadPdf.addEventListener('click', () => generateA4Pdf(getSelectedMarkers()));
    }

    KOTAK_MARKERS.forEach((m) => {
      const card = document.getElementById(`card-${m.id}`);
      const cb = document.getElementById(`cb-${m.id}`);
      const btnSinglePrint = document.getElementById(`btn-print-single-${m.id}`);

      if (card) {
        card.addEventListener('click', (e) => {
          if (e.target.closest('input[type="checkbox"]') || e.target.closest('button')) return;
          toggleMarkerSelection(m.id);
        });
      }

      if (cb) {
        cb.addEventListener('change', (e) => {
          toggleMarkerSelection(m.id, e.target.checked);
        });
      }

      if (btnSinglePrint) {
        btnSinglePrint.addEventListener('click', (e) => {
          e.stopPropagation();
          printMarkers([m]);
        });
      }
    });

    preloadImages();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initListeners);
  } else {
    initListeners();
  }

  window.KotakMarkerManager = {
    MARKERS: KOTAK_MARKERS,
    OFFICIAL_PDF_URL,
    openModal: openPrintModal,
    closeModal: closePrintModal,
    toggleMarker: toggleMarkerSelection,
    toggleAll: toggleSelectAll,
    getSelected: getSelectedMarkers,
    buildPrintDocumentHtml,
    print: printMarkers,
    printAll: printAllMarkers,
    cleanupPrintFrame,
    generatePdf: generateA4Pdf
  };

})();
