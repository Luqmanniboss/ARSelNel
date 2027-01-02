/**
 * ARSELNEL — MODAL GALERI & CETAK KAD AR KOTAK ARSELNEL (PHASE 4.3.8)
 * Pengurusan Paparan Galeri, Pemilihan Marker, Cetakan A4 Melintang & Penjanaan PDF A4 Melintang
 * Menggunakan enjin kongsi `window.ArselnelTvPrintEngine` untuk pariti penuh dengan marker-print.html.
 */

(function () {
  'use strict';

  const engine = window.ArselnelTvPrintEngine;

  // Senarai Lengkap 5 Sasaran Aktif MindAR (Susunan rasmi Index 0 -> 1 -> 2 -> 3 -> 4)
  const KOTAK_MARKERS = engine ? engine.MARKERS.map((m) => ({
    id: m.id,
    shortKey: m.shortKey,
    targetIndex: m.targetIndex,
    orderNum: m.orderNum,
    muka: m.mukaMs,
    mukaMs: m.mukaMs,
    mukaEn: m.mukaEn,
    title: m.titleMs,
    titleMs: m.titleMs,
    titleEn: m.titleEn,
    labelMs: m.labelMs,
    labelEn: m.labelEn,
    pdfFile: m.pdfFile,
    category: m.category,
    categoryColor: m.categoryColor,
    categoryBg: m.categoryBg,
    categoryBorder: m.categoryBorder,
    icon: m.icon,
    image: m.relFromCellquest,
    relFromKotak: m.relFromKotak,
    relFromCellquest: m.relFromCellquest,
    aspectRatio: '16:9',
    size: '270 × 151.9 MM (16:9 A4 Melintang)',
    description: m.descriptionMs,
    descriptionMs: m.descriptionMs,
    descriptionEn: m.descriptionEn
  })) : [];

  const OFFICIAL_PDF_URL = '../kotak_arselnel/assets/Kad_AR_Kotak_ARSELNEL_Rasmi.pdf';

  const selectedMarkerIds = new Set(KOTAK_MARKERS.map((m) => m.id));
  let activePrintFrame = null;
  let activePrintCleanupTimer = null;

  const I18N_COPY = {
    ms: {
      heading: 'Tetapan Cetakan ARSELNEL TV (A4 Melintang Sahaja)',
      scale_badge: 'Cetak pada Skala 100%',
      lbl_format: 'Format Cetakan:',
      val_format: 'A4 Melintang',
      lbl_tv: 'Saiz Skrin TV:',
      lbl_paper: 'Saiz Kertas:',
      lbl_actual: 'Saiz Cetakan Sebenar:',
      lbl_marker: 'Saiz Gambar Marker:',
      lbl_screen_w: 'Lebar Skrin (mm)',
      lbl_margin: 'Margin Pencetak (mm)',
      lbl_marker_w: 'Saiz Gambar Marker (Lebar mm, 16:9)',
      lbl_bg: 'Warna Latar TV',
      lbl_mod_label: 'Label Modul Kecil (luar gambar)',
      lbl_cut: 'Garisan Potong & Penggelek',
      lbl_preview: 'Pratonton Cetakan (A4 Melintang 297 × 210 mm)',
      btn_cal: 'Kalibrasi 100 mm (PDF)',
      select_all: 'Pilih Semua Kad',
      btn_print_selected: 'Cetak Kad Terpilih',
      btn_print_all: 'Cetak Semua Kad',
      btn_download_pdf: 'Muat Turun PDF',
      subtitle: 'Format A4 Melintang (29.7 × 21 cm) khas untuk skrin ARSELNEL TV fizikal (27 × 23 cm).',
      disclosure: '<strong>Makluman Fizikal (Beza 20 mm):</strong> Tinggi skrin TV ialah 230 mm manakala kertas A4 ialah 210 mm (beza 20 mm sebelum margin pencetak; baki ruang ditutup bingkai TV atau lapik hitam — gambar marker 16:9 tidak diregangkan). Dalam dialog cetakan, pilih <strong>Skala 100% (Actual Size)</strong>, <strong>Melintang (Landscape)</strong>, dan <strong>matikan Header &amp; Footer</strong>.'
    },
    en: {
      heading: 'ARSELNEL TV Print Settings (A4 Landscape Only)',
      scale_badge: 'Print at 100% Scale',
      lbl_format: 'Print Format:',
      val_format: 'A4 Landscape',
      lbl_tv: 'TV Screen Size:',
      lbl_paper: 'Paper Size:',
      lbl_actual: 'Actual Print Size:',
      lbl_marker: 'Marker Image Size:',
      lbl_screen_w: 'Screen Width (mm)',
      lbl_margin: 'Printer Margin (mm)',
      lbl_marker_w: 'Marker Image Size (Width mm, 16:9)',
      lbl_bg: 'TV Background Colour',
      lbl_mod_label: 'Small Module Label (outside image)',
      lbl_cut: 'Cutting & Roller Guides',
      lbl_preview: 'Print Preview (A4 Landscape 297 × 210 mm)',
      btn_cal: '100 mm Calibration (PDF)',
      select_all: 'Select All Cards',
      btn_print_selected: 'Print Selected Cards',
      btn_print_all: 'Print All Cards',
      btn_download_pdf: 'Download PDF',
      subtitle: 'A4 Landscape format (29.7 × 21 cm) tailored for the physical ARSELNEL TV screen (27 × 23 cm).',
      disclosure: '<strong>Physical Fit Disclosure (20 mm Difference):</strong> The physical TV screen is 230 mm tall while A4 paper is 210 mm tall (20 mm difference before printer margins; remaining space is covered by the TV frame or black backing — the 16:9 marker is never stretched). In the print dialog, choose <strong>100% / Actual Size</strong>, <strong>Landscape</strong>, and turn <strong>Headers &amp; Footers Off</strong>.'
    }
  };

  function getLang() {
    try {
      if (window.ArselnelI18n && typeof window.ArselnelI18n.getLang === 'function') {
        return window.ArselnelI18n.getLang() === 'en' ? 'en' : 'ms';
      }
    } catch (_) {}
    return 'ms';
  }

  function resolveAssetUrl(relativePath) {
    try {
      return new URL(relativePath, window.location.href).href;
    } catch (_) {
      return relativePath;
    }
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

  function applyModalI18n() {
    const lang = getLang();
    const copy = I18N_COPY[lang] || I18N_COPY.ms;
    const subEl = document.getElementById('ar-print-modal-subtitle');
    if (subEl) subEl.textContent = copy.subtitle;
    document.querySelectorAll('#ar-print-modal [data-tvp]').forEach((el) => {
      const key = el.getAttribute('data-tvp');
      if (key === 'disclosure') el.innerHTML = copy.disclosure;
      else if (copy[key]) el.textContent = copy[key];
    });
    updateSelectionUI();
    syncConfigUI();
  }

  function syncConfigUI() {
    if (!engine) return;
    const layout = engine.computeLayout();
    const actualEl = document.getElementById('tvp-actual-size');
    const markerEl = document.getElementById('tvp-marker-size');
    const screenWInp = document.getElementById('tvp-screen-w');
    const marginInp = document.getElementById('tvp-margin');
    const markerWInp = document.getElementById('tvp-marker-w');
    const bgInp = document.getElementById('tvp-bg-color');
    const labelCb = document.getElementById('tvp-show-label');
    const cutCb = document.getElementById('tvp-show-cut');
    const previewEl = document.getElementById('tvp-live-preview');

    if (actualEl) actualEl.textContent = `${layout.compW.toFixed(1)} × ${layout.compH.toFixed(1)} mm`;
    if (markerEl) markerEl.textContent = `${layout.markerW.toFixed(1)} × ${layout.markerH.toFixed(1)} mm (16:9)`;
    if (screenWInp && document.activeElement !== screenWInp) screenWInp.value = String(layout.compW);
    if (marginInp && document.activeElement !== marginInp) marginInp.value = String(layout.marginMm);
    if (markerWInp) {
      markerWInp.max = String(Math.floor(layout.maxMarkerW));
      if (document.activeElement !== markerWInp) markerWInp.value = String(layout.markerW);
    }
    if (bgInp) bgInp.value = layout.bgColor;
    if (labelCb) labelCb.checked = layout.showLabel;
    if (cutCb) cutCb.checked = layout.showCutGuides;

    const firstSelected = getSelectedMarkers()[0] || KOTAK_MARKERS[0];
    engine.renderLivePreviewSvg(previewEl, layout, firstSelected);
  }

  function openPrintModal() {
    const backdrop = document.getElementById('ar-print-modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('hidden');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    showStatusNotice('');
    applyModalI18n();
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
    syncConfigUI();
  }

  function toggleSelectAll(selectAll) {
    if (selectAll) {
      KOTAK_MARKERS.forEach((m) => selectedMarkerIds.add(m.id));
    } else {
      selectedMarkerIds.clear();
    }
    showStatusNotice('');
    updateSelectionUI();
    syncConfigUI();
  }

  function updateSelectionUI() {
    const countEl = document.getElementById('marker-selected-count');
    const selectAllCb = document.getElementById('cb-select-all-markers');
    const btnPrint = document.getElementById('btn-print-selected');
    const btnPdf = document.getElementById('btn-download-pdf');

    const total = KOTAK_MARKERS.length;
    const selectedCount = selectedMarkerIds.size;
    const lang = getLang();

    if (countEl) {
      countEl.textContent = lang === 'en'
        ? `${selectedCount} of ${total} cards selected`
        : `${selectedCount} daripada ${total} kad dipilih`;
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
      if (cardEl) cardEl.classList.toggle('selected', isSelected);
    });
  }

  function getSelectedMarkers() {
    return KOTAK_MARKERS.filter((m) => selectedMarkerIds.has(m.id));
  }

  function buildPrintDocumentHtml(list, customConfig) {
    if (!engine) return '';
    return engine.buildPrintHtml(list, customConfig || engine.getConfig(), {
      context: 'cellquest',
      lang: getLang()
    });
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
      if (img.complete) done();
      else {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', () => {
          failedUrls.push(img.src);
          resolve();
        }, { once: true });
      }
    })));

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
    if (!sheet || !engine) return;
    const html = buildPrintDocumentHtml(markerList);
    const bodyMatch = html.match(/<body>([\s\S]*?)<\/body>/i);
    const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
    sheet.setAttribute('aria-hidden', 'false');
    sheet.innerHTML = `${styleMatch ? `<style>@media print { ${styleMatch[1]} }</style>` : ''}${bodyMatch ? bodyMatch[1] : ''}`;
  }

  async function printMarkers(markerList, options = {}) {
    const list = Array.isArray(markerList) ? markerList : getSelectedMarkers();
    if (list.length === 0) {
      showStatusNotice(getLang() === 'en'
        ? 'Please select at least one AR card to print.'
        : 'Sila pilih sekurang-kurangnya satu kad AR untuk dicetak.', true);
      return { ok: false, reason: 'empty-selection' };
    }

    populateParentPrintSheet(list);

    if (isIOSBrowser() && !options.skipPrintDialog && !options.forceIframe) {
      const cfg = engine ? engine.getConfig() : {};
      const params = new URLSearchParams({
        cards: list.map((m) => m.id).join(','),
        margin: String(cfg.marginMm ?? 5),
        screenW: String(cfg.screenWidthMm ?? 270),
        markerW: String(cfg.markerWidthMm ?? 270),
        bg: String(cfg.bgColor || '#0B1120'),
        label: cfg.showLabel === false ? '0' : '1',
        cut: cfg.showCutGuides === false ? '0' : '1',
        autoprint: '1'
      });
      const standaloneUrl = `../kotak_arselnel/marker-print.html?${params.toString()}`;
      showStatusNotice(getLang() === 'en'
        ? 'Opening Safari-ready A4 Landscape print page...'
        : 'Membuka halaman cetakan A4 Melintang sedia Safari...', false);
      if (typeof options.onNavigate === 'function') {
        options.onNavigate(standaloneUrl);
      } else {
        window.location.href = standaloneUrl;
      }
      return { ok: true, mode: 'ios-standalone-print-page', url: standaloneUrl, count: list.length };
    }

    showStatusNotice(getLang() === 'en'
      ? 'Preparing A4 Landscape print view...'
      : 'Menyediakan paparan cetakan A4 Melintang...', false);
    cleanupPrintFrame();

    const html = buildPrintDocumentHtml(list, options.config);

    const iframe = document.createElement('iframe');
    iframe.id = 'ar-isolated-print-frame';
    iframe.setAttribute('title', 'Dokumen Cetakan Kad ARSELNEL TV A4 Melintang');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '297mm';
    iframe.style.height = '210mm';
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
        showStatusNotice('Sebahagian imej kad AR gagal dimuatkan. Sila gunakan Muat Turun PDF.', true);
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
        mode: 'isolated-iframe-a4-landscape',
        count: list.length,
        imagesDecoded: imgStatus.total,
        iframe
      };
    } catch (err) {
      console.error('[KotakMarkerModal] Ralat cetakan terasing:', err);
      cleanupPrintFrame();
      showStatusNotice('Gagal membuka dialog cetakan. Sila gunakan butang Muat Turun PDF.', true);
      return { ok: false, reason: 'print-error', error: err.message };
    }
  }

  function printAllMarkers(options = {}) {
    return printMarkers([...KOTAK_MARKERS], options);
  }

  function triggerStaticPdfDownload() {
    const a = document.createElement('a');
    a.href = resolveAssetUrl(OFFICIAL_PDF_URL);
    a.download = 'ARSelNel_TV_All_5_Markers_A4_Landscape.pdf';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function generateA4Pdf(markerList, options = {}) {
    const list = Array.isArray(markerList) ? markerList : getSelectedMarkers();
    if (list.length === 0) {
      showStatusNotice(getLang() === 'en'
        ? 'Please select at least one AR card to download as PDF.'
        : 'Sila pilih sekurang-kurangnya satu kad AR untuk dimuat turun sebagai PDF.', true);
      return { ok: false, reason: 'empty-selection' };
    }

    const btnPdf = document.getElementById('btn-download-pdf');
    const originalHtml = btnPdf ? btnPdf.innerHTML : '';
    if (btnPdf) {
      btnPdf.disabled = true;
      btnPdf.innerHTML = `<span class="material-symbols-outlined">refresh</span><span>${getLang() === 'en' ? 'Generating PDF...' : 'Menjana PDF...'}</span>`;
    }
    showStatusNotice('');

    try {
      if (!engine || !(window.jspdf && window.jspdf.jsPDF)) {
        if (list.length === KOTAK_MARKERS.length) {
          triggerStaticPdfDownload();
          return { ok: true, mode: 'static-pdf-fallback', pageCount: list.length };
        }
        throw new Error('ArselnelTvPrintEngine atau jsPDF tidak ditemui.');
      }

      return await engine.generatePdf(list, options.config || engine.getConfig(), {
        context: 'cellquest',
        lang: getLang(),
        skipSave: Boolean(options.skipSave),
        returnBuffer: Boolean(options.returnBuffer),
        filename: options.filename
      });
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
        btnPdf.innerHTML = originalHtml;
        updateSelectionUI();
      }
    }
  }

  function generateCalibrationPdf(options = {}) {
    if (!engine) return { ok: false, reason: 'no-engine' };
    return engine.generateCalibrationPdf(options.config || engine.getConfig(), {
      lang: getLang(),
      skipSave: Boolean(options.skipSave),
      returnBuffer: Boolean(options.returnBuffer)
    });
  }

  function bindConfigControls() {
    if (!engine) return;
    const screenWInp = document.getElementById('tvp-screen-w');
    const marginInp = document.getElementById('tvp-margin');
    const markerWInp = document.getElementById('tvp-marker-w');
    const bgInp = document.getElementById('tvp-bg-color');
    const labelCb = document.getElementById('tvp-show-label');
    const cutCb = document.getElementById('tvp-show-cut');

    if (screenWInp) {
      screenWInp.addEventListener('input', () => {
        engine.setConfig({ screenWidthMm: Number(screenWInp.value) });
        syncConfigUI();
      });
    }
    if (marginInp) {
      marginInp.addEventListener('input', () => {
        engine.setConfig({ marginMm: Number(marginInp.value) });
        syncConfigUI();
      });
    }
    const btnM5 = document.getElementById('tvp-margin-5');
    if (btnM5) {
      btnM5.addEventListener('click', () => {
        engine.setConfig({ marginMm: 5 });
        syncConfigUI();
      });
    }
    const btnM0 = document.getElementById('tvp-margin-0');
    if (btnM0) {
      btnM0.addEventListener('click', () => {
        engine.setConfig({ marginMm: 0 });
        syncConfigUI();
      });
    }
    if (markerWInp) {
      markerWInp.addEventListener('input', () => {
        engine.setConfig({ markerWidthMm: Number(markerWInp.value) });
        syncConfigUI();
      });
    }
    if (bgInp) {
      bgInp.addEventListener('input', () => {
        engine.setConfig({ bgColor: bgInp.value });
        syncConfigUI();
      });
    }
    document.querySelectorAll('[data-tvp-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        engine.setConfig({ bgColor: btn.getAttribute('data-tvp-bg') });
        syncConfigUI();
      });
    });
    if (labelCb) {
      labelCb.addEventListener('change', () => {
        engine.setConfig({ showLabel: labelCb.checked });
        syncConfigUI();
      });
    }
    if (cutCb) {
      cutCb.addEventListener('change', () => {
        engine.setConfig({ showCutGuides: cutCb.checked });
        syncConfigUI();
      });
    }
    const btnCal = document.getElementById('btn-download-calibration-pdf');
    if (btnCal) {
      btnCal.addEventListener('click', () => generateCalibrationPdf());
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
      cbSelectAll.addEventListener('change', (e) => toggleSelectAll(e.target.checked));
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
        cb.addEventListener('change', (e) => toggleMarkerSelection(m.id, e.target.checked));
      }

      if (btnSinglePrint) {
        btnSinglePrint.addEventListener('click', (e) => {
          e.stopPropagation();
          printMarkers([m]);
        });
      }
    });

    bindConfigControls();
    applyModalI18n();

    // Re-localise modal live when user switches BM/EN
    if (window.ArselnelI18n && typeof window.ArselnelI18n.onChange === 'function') {
      window.ArselnelI18n.onChange(() => applyModalI18n());
    }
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
    getConfig: () => (engine ? engine.getConfig() : null),
    setConfig: (partial) => {
      if (!engine) return null;
      const cfg = engine.setConfig(partial);
      syncConfigUI();
      return cfg;
    },
    buildPrintDocumentHtml,
    print: printMarkers,
    printAll: printAllMarkers,
    cleanupPrintFrame,
    generatePdf: generateA4Pdf,
    generateCalibrationPdf
  };

})();
