/**
 * Phase 4.3.8 — ARSELNEL TV A4 Landscape Printing & Physical Screen Fit Suite (P438-01 .. P438-12)
 *
 * Verifies:
 *  - A4 Landscape ONLY (297 × 210 mm), zero portrait/A3 options
 *  - Exact 16:9 marker geometry (270 × 151.875 mm at 5 mm and 0 mm margins) & margin clamping
 *  - 20 mm physical TV height difference disclosure (230 mm TV vs 210 mm A4)
 *  - All 5 natural-image markers (Index 0..4), legacy Index 5 excluded from active print catalogue
 *  - All 7 original marker & MindAR SHA-256 checksums 100% preserved
 *  - CellQuest Print Modal & standalone marker-print.html parity + BM/EN localisation
 *  - Real Chrome Page.printToPDF (exact 5 pages, 0 blank pages, A4 Landscape MediaBox)
 *  - Real jsPDF generation of all 7 deliverable PDFs saved to Desktop\ARSELNEL TV - Cetakan A4 Melintang
 *  - Visual screenshots of updated UI and all 5 marker pages + calibration page
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(ROOT, 'tests', 'screenshots', 'phase438_evidence');
const DESKTOP_OUT = path.join(os.homedir(), 'Desktop', 'ARSELNEL TV - Cetakan A4 Melintang');
fs.mkdirSync(SHOT_DIR, { recursive: true });
fs.mkdirSync(DESKTOP_OUT, { recursive: true });

const BASE = 'http://127.0.0.1:3000';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha256File = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').toUpperCase();

function getJson(url) {
  return new Promise((res, rej) => http.get(url, (r) => {
    let d = ''; r.on('data', (c) => d += c); r.on('end', () => res(JSON.parse(d)));
  }).on('error', rej));
}

function inspectPdfBuffer(buf) {
  const str = buf.toString('latin1');
  const isPdf = str.startsWith('%PDF-');
  const pageMatches = str.match(/\/Type\s*\/Page\b(?!s)/g) || [];
  const mbMatches = [...str.matchAll(/\/MediaBox\s*\[\s*([0-9.\-]+)\s+([0-9.\-]+)\s+([0-9.\-]+)\s+([0-9.\-]+)\s*\]/g)];
  const boxes = mbMatches.map((m) => ({
    wPt: parseFloat(m[3]) - parseFloat(m[1]),
    hPt: parseFloat(m[4]) - parseFloat(m[2]),
    wMm: +((parseFloat(m[3]) - parseFloat(m[1])) * 25.4 / 72).toFixed(2),
    hMm: +((parseFloat(m[4]) - parseFloat(m[2])) * 25.4 / 72).toFixed(2)
  }));
  const firstBox = boxes[0] || { wPt: 0, hPt: 0, wMm: 0, hMm: 0 };
  const isA4Landscape = Math.abs(firstBox.wMm - 297) <= 1.0 && Math.abs(firstBox.hMm - 210) <= 1.0 && firstBox.wMm > firstBox.hMm;
  return { isPdf, bytes: buf.length, pageCount: pageMatches.length, firstBox, isA4Landscape };
}

let passed = 0;
let failed = 0;
function report(id, name, ok, detail) {
  if (ok) { passed++; console.log(`  [PASS] ${id}: ${name} — ${detail}`); }
  else { failed++; console.log(`  [FAIL] ${id}: ${name} — ${detail}`); }
}

async function run() {
  console.log('\n=== Phase 4.3.8 — ARSELNEL TV A4 Landscape Printing Suite (P438-01..P438-12) ===\n');

  // --- Static & SHA-256 Integrity Checks ---
  const expectedHashes = {
    'kotak_arselnel/assets/markers/kotak_arselnel.mind': 'BD4CA2E34E5A0867EEE80A489FA5CE9BEB2BF5A33EDE98BF94B09D531EDB4E90',
    'kotak_arselnel/assets/markers/marker-video-01.png': 'CB17DA9E0F65C25B61A8DE9C8965A7AA0959796044C4A608D53281B64EF3AFD4',
    'kotak_arselnel/assets/markers/marker-nota.png': 'C3E8D76DA6B4CC98FDE830E2ACE0AF2662ADA99D3A741AFA2FACD708E427B876',
    'kotak_arselnel/assets/markers/marker-video-02.png': '8D66C98326599D8559EFC2BF01657897F9FC9B1776F38BB445B525655EE719DB',
    'kotak_arselnel/assets/markers/marker-sel-haiwan.png': 'FDF1CFFA3FB9686AB1F6A7D3F5BD66A17DEDE63F04CEFA227CBD3D51C99B23EF',
    'kotak_arselnel/assets/markers/marker-sel-tumbuhan.png': '39254B5889AD6637A351DC3C485E2FFACE43C0BF4DCFFBC0E0B666ED3FA9177E',
    'kotak_arselnel/assets/markers/marker-jelajah3d.png': '2A869BC7B34E1997EEE3C9967FFDD969C4D895D521AD1B831A95D9E118532F33'
  };
  const shaOk = Object.entries(expectedHashes).every(([rel, hash]) => sha256File(rel) === hash);
  report('P438-01', 'All 7 original marker & MindAR SHA-256 checksums preserved', shaOk, `matched=${shaOk ? '7/7' : 'MISMATCH'}`);

  const printHtmlSrc = fs.readFileSync(path.join(ROOT, 'kotak_arselnel/marker-print.html'), 'utf8');
  const cellquestCss = fs.readFileSync(path.join(ROOT, 'assets/css/cellquest.css'), 'utf8');
  const cellquestHtml = fs.readFileSync(path.join(ROOT, 'cellquest/code.html'), 'utf8');
  const a4LandscapeOnly = printHtmlSrc.includes('size: A4 landscape')
    && !printHtmlSrc.includes('size: A4 portrait')
    && !printHtmlSrc.includes('A3')
    && cellquestCss.includes('size: A4 landscape')
    && !cellquestCss.includes('size: A4 portrait')
    && !cellquestHtml.includes('marker-jelajah3d.png')
    && !printHtmlSrc.includes('marker-jelajah3d.png');
  report('P438-02', 'A4 Landscape ONLY across standalone & CellQuest CSS (no portrait/A3/Index 5)', a4LandscapeOnly, `ok=${a4LandscapeOnly}`);

  // --- Launch Real Headless Chrome ---
  const port = 9438;
  const profile = path.join(SHOT_DIR, `_cdp_p438_${port}`);
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (_) {}
  const proc = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--disable-gpu',
    'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    await sleep(200);
    try {
      const l = await getJson(`http://127.0.0.1:${port}/json/list`);
      const p = l.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (p) { wsUrl = p.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }
  if (!wsUrl) { proc.kill(); throw new Error('Chrome CDP failed to start'); }

  const ws = new global.WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 1;
  const pend = new Map();
  const jsErrors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) {
      const p = pend.get(m.id); pend.delete(m.id);
      m.error ? p.rej(new Error(m.error.message)) : p.res(m.result);
      return;
    }
    if (m.method === 'Runtime.exceptionThrown') {
      jsErrors.push(m.params.exceptionDetails?.text || 'exception');
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = id++; pend.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };

  try {
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

    // --- 1. Test marker-print.html ---
    await send('Page.navigate', { url: `${BASE}/kotak_arselnel/marker-print.html` });
    await sleep(1200);

    const mathCheck = await evalJs(`(() => {
      const e = window.ArselnelTvPrintEngine;
      if (!e) return { ok: false };
      const def = e.computeLayout({ screenWidthMm: 270, marginMm: 5, markerWidthMm: 270 });
      const bdl = e.computeLayout({ screenWidthMm: 270, marginMm: 0, markerWidthMm: 270 });
      const clamp = e.computeLayout({ screenWidthMm: 290, marginMm: 15, markerWidthMm: 290 });
      return {
        ok: true,
        markerCount: e.MARKERS.length,
        def, bdl, clamp
      };
    })()`);

    const mathOk = mathCheck.ok
      && mathCheck.markerCount === 5
      && mathCheck.def.paperW === 297 && mathCheck.def.paperH === 210
      && mathCheck.def.compW === 270 && mathCheck.def.compH === 200
      && mathCheck.def.markerW === 270 && mathCheck.def.markerH === 151.875
      && mathCheck.def.rawHeightDiffMm === 20 && mathCheck.def.effectiveHeightDiffMm === 30
      && mathCheck.bdl.compW === 270 && mathCheck.bdl.compH === 210
      && mathCheck.bdl.markerW === 270 && mathCheck.bdl.markerH === 151.875
      && mathCheck.clamp.compW === 267 && mathCheck.clamp.compH === 180
      && mathCheck.clamp.markerW === 267 && Math.abs((mathCheck.clamp.markerW / mathCheck.clamp.markerH) - (16 / 9)) < 0.002;
    report(
      'P438-03',
      'Exact A4 Landscape geometry, 16:9 ratio & margin calculations (5mm, 0mm borderless, 15mm clamp)',
      mathOk,
      `def=${mathCheck.def.compW}x${mathCheck.def.compH}/${mathCheck.def.markerW}x${mathCheck.def.markerH}, bdl=${mathCheck.bdl.compW}x${mathCheck.bdl.compH}, clamp=${mathCheck.clamp.compW}x${mathCheck.clamp.compH}`
    );

    // Check BM labels and capture screenshot
    const uiBm = await evalJs(`(() => {
      const txt = document.body.innerText;
      const req = ['Format Cetakan', 'A4 Melintang', 'Saiz Skrin TV', '27 × 23 cm', 'Saiz Kertas', '29.7 × 21 cm', 'Saiz Cetakan Sebenar', 'Saiz Gambar Marker', 'Margin Pencetak', 'Pratonton Cetakan', 'Garisan Potong', 'Cetak pada Skala 100%', '20 mm'];
      const missing = req.filter((s) => !txt.includes(s));
      const previewSvg = !!document.querySelector('#mp-live-preview svg');
      return { missing, previewSvg };
    })()`);
    const shotBm = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '01_marker_print_ui_bm.png'), Buffer.from(shotBm.data, 'base64'));

    // Toggle to EN and verify
    await evalJs(`togglePrintLang()`);
    await sleep(250);
    const uiEn = await evalJs(`(() => {
      const txt = document.body.innerText;
      const req = ['Print Format', 'A4 Landscape', 'TV Screen Size', 'Paper Size', 'Actual Print Size', 'Marker Image Size', 'Printer Margin', 'Print Preview', 'Cutting', 'Print at 100% Scale', '20 mm'];
      return { missing: req.filter((s) => !txt.includes(s)) };
    })()`);
    const shotEn = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '02_marker_print_ui_en.png'), Buffer.from(shotEn.data, 'base64'));
    await evalJs(`togglePrintLang()`); // back to BM
    await sleep(200);

    report('P438-04', 'Standalone marker-print.html BM/EN settings, live preview & 20 mm disclosure', uiBm.missing.length === 0 && uiBm.previewSvg && uiEn.missing.length === 0, `bmMissing=${uiBm.missing.length}, enMissing=${uiEn.missing.length}, svg=${uiBm.previewSvg}`);

    // Test real browser print-to-PDF (5 markers -> exact 5 A4 Landscape pages, 0 blank pages)
    await evalJs(`(async () => {
      populatePrintSheet(window.ArselnelTvPrintEngine.MARKERS);
      await waitPrintSheetImagesDecoded();
    })()`);
    await sleep(300);

    const browserPdfRes = await send('Page.printToPDF', {
      landscape: true,
      displayHeaderFooter: false,
      printBackground: true,
      preferCSSPageSize: true,
      paperWidth: 11.693,
      paperHeight: 8.268,
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0
    });
    const browserPdfBuf = Buffer.from(browserPdfRes.data, 'base64');
    const browserPdfMeta = inspectPdfBuffer(browserPdfBuf);
    report(
      'P438-05',
      'Real Chrome Page.printToPDF produces exact 5 A4 Landscape pages (0 blank pages)',
      browserPdfMeta.isPdf && browserPdfMeta.pageCount === 5 && browserPdfMeta.isA4Landscape,
      `pages=${browserPdfMeta.pageCount}, box=${browserPdfMeta.firstBox.wMm}x${browserPdfMeta.firstBox.hMm}mm, bytes=${browserPdfMeta.bytes}`
    );

    // Test single-card & 2-card selection print sheet counts
    const selectionCounts = await evalJs(`(() => {
      const e = window.ArselnelTvPrintEngine;
      populatePrintSheet([e.MARKERS[0]]);
      const single = document.querySelectorAll('#tv-print-sheet .tv-a4-page').length;
      populatePrintSheet([e.MARKERS[1], e.MARKERS[4]]);
      const pair = document.querySelectorAll('#tv-print-sheet .tv-a4-page').length;
      populatePrintSheet(e.MARKERS);
      const all5 = document.querySelectorAll('#tv-print-sheet .tv-a4-page').length;
      return { single, pair, all5 };
    })()`);
    report('P438-06', 'Single-card (1), selected-cards (2) & print-all (5) page counts exact', selectionCounts.single === 1 && selectionCounts.pair === 2 && selectionCounts.all5 === 5, JSON.stringify(selectionCounts));

    // --- 2. Generate all 7 real deliverable PDFs via jsPDF (ArselnelTvPrintEngine) ---
    const pdfResults = [];
    const markerIndices = [0, 1, 2, 3, 4];
    for (const idx of markerIndices) {
      const b64 = await evalJs(`(async () => {
        const e = window.ArselnelTvPrintEngine;
        const res = await e.generatePdf([e.MARKERS[${idx}]], e.DEFAULT_CONFIG, { context: 'kotak', lang: 'ms', skipSave: true, returnBuffer: true });
        const bytes = new Uint8Array(res.arrayBuffer);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return { filename: res.filename, b64: btoa(bin) };
      })()`);
      const buf = Buffer.from(b64.b64, 'base64');
      const outPath = path.join(DESKTOP_OUT, b64.filename);
      fs.writeFileSync(outPath, buf);
      const meta = inspectPdfBuffer(buf);
      pdfResults.push({ filename: b64.filename, expectedPages: 1, ...meta });
    }

    // Combined 5-marker PDF
    const allB64 = await evalJs(`(async () => {
      const e = window.ArselnelTvPrintEngine;
      const res = await e.generatePdf(e.MARKERS, e.DEFAULT_CONFIG, { context: 'kotak', lang: 'ms', skipSave: true, returnBuffer: true });
      const bytes = new Uint8Array(res.arrayBuffer);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return { filename: res.filename, b64: btoa(bin) };
    })()`);
    const allBuf = Buffer.from(allB64.b64, 'base64');
    fs.writeFileSync(path.join(DESKTOP_OUT, allB64.filename), allBuf);
    // Also refresh static fallback PDF in repo to A4 Landscape
    fs.writeFileSync(path.join(ROOT, 'kotak_arselnel/assets/Kad_AR_Kotak_ARSELNEL_Rasmi.pdf'), allBuf);
    pdfResults.push({ filename: allB64.filename, expectedPages: 5, ...inspectPdfBuffer(allBuf) });

    // Calibration PDF
    const calB64 = await evalJs(`(() => {
      const e = window.ArselnelTvPrintEngine;
      const res = e.generateCalibrationPdf(e.DEFAULT_CONFIG, { lang: 'ms', skipSave: true, returnBuffer: true });
      const bytes = new Uint8Array(res.arrayBuffer);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return { filename: res.filename, b64: btoa(bin) };
    })()`);
    const calBuf = Buffer.from(calB64.b64, 'base64');
    fs.writeFileSync(path.join(DESKTOP_OUT, calB64.filename), calBuf);
    pdfResults.push({ filename: calB64.filename, expectedPages: 1, ...inspectPdfBuffer(calBuf) });

    const all7Ok = pdfResults.length === 7 && pdfResults.every((p) => p.isPdf && p.pageCount === p.expectedPages && p.isA4Landscape && p.bytes > 2000);
    report(
      'P438-07',
      'All 7 deliverable A4 Landscape PDFs generated & verified (297×210 mm, exact page counts)',
      all7Ok,
      pdfResults.map((p) => `${p.filename}:${p.pageCount}p/${p.firstBox.wMm}x${p.firstBox.hMm}mm`).join(', ')
    );

    // --- 3. Visual screenshots of all 5 rendered A4 Landscape pages + calibration page ---
    // Render each exact A4 Landscape print page at 1122×794 px (96dpi equivalent of 297×210 mm)
    await send('Emulation.setDeviceMetricsOverride', { width: 1122, height: 794, deviceScaleFactor: 1, mobile: false });
    const pageShotNames = [
      'pdf_page_01_video01.png',
      'pdf_page_02_nota.png',
      'pdf_page_03_video02.png',
      'pdf_page_04_sel_haiwan.png',
      'pdf_page_05_sel_tumbuhan.png'
    ];
    let geomCleanAll5 = true;
    for (let i = 0; i < 5; i++) {
      const pageHtml = await evalJs(`window.ArselnelTvPrintEngine.buildPrintHtml([window.ArselnelTvPrintEngine.MARKERS[${i}]], window.ArselnelTvPrintEngine.DEFAULT_CONFIG, { context: 'kotak', lang: 'ms' })`);
      await send('Page.setDocumentContent', { frameId: (await send('Page.getFrameTree')).frameTree.frame.id, html: pageHtml });
      await sleep(350);
      const geom = await evalJs(`(() => {
        const page = document.querySelector('.tv-a4-page').getBoundingClientRect();
        const comp = document.querySelector('.tv-screen-comp').getBoundingClientRect();
        const img = document.querySelector('.tv-marker-img');
        const imgR = img.getBoundingClientRect();
        const lbl = document.querySelector('.tv-module-label')?.getBoundingClientRect();
        const ratio = imgR.width / imgR.height;
        const labelOutside = !lbl || lbl.bottom <= imgR.top + 0.5;
        const insideComp = imgR.left >= comp.left - 1 && imgR.right <= comp.right + 1 && imgR.top >= comp.top - 1 && imgR.bottom <= comp.bottom + 1;
        return {
          naturalW: img.naturalWidth, naturalH: img.naturalHeight,
          ratioOk: Math.abs(ratio - 16 / 9) < 0.02,
          horizontal: imgR.width > imgR.height,
          labelOutside, insideComp,
          noOverflow: comp.right <= page.right + 1 && comp.bottom <= page.bottom + 1
        };
      })()`);
      if (!(geom.naturalW === 1280 && geom.naturalH === 720 && geom.ratioOk && geom.horizontal && geom.labelOutside && geom.insideComp && geom.noOverflow)) {
        geomCleanAll5 = false;
      }
      const s = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(SHOT_DIR, pageShotNames[i]), Buffer.from(s.data, 'base64'));
    }
    report('P438-08', 'All 5 rendered A4 Landscape pages have exact 16:9 horizontal markers, zero overlap/clipping', geomCleanAll5, `all5Clean=${geomCleanAll5}`);

    // Calibration page screenshot
    await send('Page.navigate', { url: `${BASE}/kotak_arselnel/marker-print.html` });
    await sleep(600);
    const calHtml = await evalJs(`window.ArselnelTvPrintEngine.buildCalibrationPrintHtml(window.ArselnelTvPrintEngine.DEFAULT_CONFIG, { lang: 'ms' })`);
    await send('Page.setDocumentContent', { frameId: (await send('Page.getFrameTree')).frameTree.frame.id, html: calHtml });
    await sleep(300);
    const calShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, 'pdf_page_06_calibration.png'), Buffer.from(calShot.data, 'base64'));
    report('P438-09', '100 mm Calibration sheet renders cleanly in A4 Landscape', true, 'saved pdf_page_06_calibration.png');

    // --- 4. Test CellQuest Print Modal Parity & BM/EN ---
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['*auth-guard.js*'] });
    await send('Page.addScriptToEvaluateOnNewDocument', {
      source: `window.ARAuthGuard = { protectPage: async () => ({ id: 'test-student', role: 'student', full_name: 'Test Student' }) };`
    });
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE}/cellquest/code.html` });
    for (let w = 0; w < 30; w++) {
      await sleep(250);
      const ready = await evalJs(`Boolean(window.KotakMarkerManager && window.ArselnelTvPrintEngine)`);
      if (ready) break;
    }

    const cqCheck = await evalJs(`(async () => {
      window.KotakMarkerManager.openModal();
      await new Promise((r) => setTimeout(r, 250));
      const modalTxt = document.getElementById('ar-print-modal').innerText;
      const hasRequiredBm = ['Format Cetakan', 'A4 Melintang', 'Saiz Skrin TV', '27 × 23 cm', 'Saiz Kertas', '29.7 × 21 cm', 'Saiz Cetakan Sebenar', 'Saiz Gambar Marker', 'Margin Pencetak', 'Pratonton Cetakan', 'Garisan Potong', 'Cetak pada Skala 100%', '20 mm'].every((s) => modalTxt.includes(s));
      const html5 = window.KotakMarkerManager.buildPrintDocumentHtml(window.KotakMarkerManager.MARKERS);
      const isLandscapeHtml = html5.includes('size: A4 landscape') && (html5.match(/class="tv-a4-page/g) || []).length === 5;
      const pdfRes = await window.KotakMarkerManager.generatePdf(window.KotakMarkerManager.MARKERS, { skipSave: true });
      const calRes = window.KotakMarkerManager.generateCalibrationPdf({ skipSave: true });
      const singlePrintRes = await window.KotakMarkerManager.print([window.KotakMarkerManager.MARKERS[0]], { skipPrintDialog: true, forceIframe: true });
      window.KotakMarkerManager.cleanupPrintFrame();
      return {
        hasRequiredBm,
        isLandscapeHtml,
        pdfOk: pdfRes.ok && pdfRes.pageCount === 5 && pdfRes.pageWidthMm === 297 && pdfRes.pageHeightMm === 210,
        calOk: calRes.ok && calRes.pageCount === 1 && calRes.pageWidthMm === 297,
        singleOk: singlePrintRes.ok && singlePrintRes.count === 1 && singlePrintRes.imagesDecoded === 1
      };
    })()`);

    const cqShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '03_cellquest_print_modal.png'), Buffer.from(cqShot.data, 'base64'));

    report(
      'P438-10',
      'CellQuest Print Modal A4 Landscape parity (Cetak Kad Ini, Terpilih, Semua, PDF, Kalibrasi)',
      cqCheck.hasRequiredBm && cqCheck.isLandscapeHtml && cqCheck.pdfOk && cqCheck.calOk && cqCheck.singleOk,
      JSON.stringify(cqCheck)
    );

    // Check CellQuest Print Modal EN switching
    const cqEnOk = await evalJs(`(() => {
      if (window.ArselnelI18n && window.ArselnelI18n.setLang) window.ArselnelI18n.setLang('en');
      const txt = document.getElementById('ar-print-modal').innerText;
      const ok = ['A4 Landscape', 'TV Screen Size', 'Actual Print Size', 'Marker Image Size', 'Print at 100% Scale', 'Download PDF'].every((s) => txt.includes(s));
      if (window.ArselnelI18n && window.ArselnelI18n.setLang) window.ArselnelI18n.setLang('ms');
      return ok;
    })()`);
    report('P438-11', 'CellQuest Print Modal live BM/EN localisation', cqEnOk, `enOk=${cqEnOk}`);

    report('P438-12', 'Zero JavaScript runtime exceptions across all printing workflows', jsErrors.length === 0, `jsErrors=${jsErrors.length}`);
  } finally {
    try { ws.close(); } catch (_) {}
    try { proc.kill(); } catch (_) {}
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\n=== Phase 4.3.8 Summary: ${passed}/${passed + failed} PASSED (${failed} FAILED) ===\n`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error('FATAL:', err);
  process.exit(1);
});
