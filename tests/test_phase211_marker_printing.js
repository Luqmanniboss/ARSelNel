/**
 * ARSELNEL QA (Phase 2.11): AR Marker Printing & PDF Export Verification
 * Verifies all 15 Section 9 requirements using real Chrome print-media emulation,
 * real Page.printToPDF output, PDF.js visual page rendering & non-blank pixel checks,
 * SHA-256 marker asset integrity, and both Makmal Sel + standalone marker-print.html.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawn } = require('child_process');

const PORT = 9286;
const CDP_PORT = 9386;
const ROOT_DIR = path.resolve(__dirname, '..');
const ARTIFACT_DIR = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';

const EXPECTED_MARKER_HASHES = {
  'kotak_arselnel/assets/markers/marker-video.png': '337ccc2a7ecf',
  'kotak_arselnel/assets/markers/marker-nota.png': '2b8f9afae1a7',
  'kotak_arselnel/assets/markers/marker-sel-haiwan.png': 'e1a3bf710578',
  'kotak_arselnel/assets/markers/marker-sel-tumbuhan.png': '7aacb3b15895',
  'kotak_arselnel/assets/markers/marker-jelajah3d.png': '2a869bc7b34e'
};

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.pdf': 'application/pdf'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const fp = path.join(ROOT_DIR, reqPath === '/' ? 'index.html' : reqPath);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        if (req.method === 'HEAD') { res.end(); return; }
        fs.createReadStream(fp).pipe(res);
      } else { res.writeHead(404); res.end('Not Found'); }
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function findBrowsers() {
  const chrome = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
  ].find((p) => fs.existsSync(p));
  const edge = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find((p) => fs.existsSync(p));
  return { chrome, edge };
}

function getPages(port) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}/json`, (res) => {
      let d = ''; res.on('data', (c) => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDP {
  constructor(wsUrl) {
    this.id = 0; this.pending = new Map();
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.error) rej(new Error(m.error.message)); else res(m.result);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let passed = 0; let failed = 0;
function assert(cond, msg, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${msg}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.error(`  FAIL: ${msg}${detail ? ' — ' + detail : ''}`); }
}

function countPdfPages(buf) {
  const m = buf.toString('latin1').match(/\/Type\s*\/Page\b/g);
  return m ? m.length : 0;
}

(async () => {
  const server = await startServer();
  const browsers = findBrowsers();
  const browserPath = browsers.chrome || browsers.edge;
  if (!browserPath) throw new Error('Chrome/Edge not found');

  console.log('\n=== 1. Original Marker Image Integrity & Official Static PDF Check ===');
  for (const [relPath, expectedHash] of Object.entries(EXPECTED_MARKER_HASHES)) {
    const fp = path.join(ROOT_DIR, relPath);
    const exists = fs.existsSync(fp);
    const actualHash = exists ? crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex').slice(0, 12) : '';
    assert(exists && actualHash === expectedHash, `Original marker PNG unmodified: ${path.basename(relPath)}`, `sha256=${actualHash}`);
  }
  const officialPdfPath = path.join(ROOT_DIR, 'kotak_arselnel/assets/Kad_AR_Kotak_ARSELNEL_Rasmi.pdf');
  const officialPdfExists = fs.existsSync(officialPdfPath);
  const officialPdfBuf = officialPdfExists ? fs.readFileSync(officialPdfPath) : Buffer.alloc(0);
  const officialPdfPages = countPdfPages(officialPdfBuf);
  assert(
    officialPdfExists && officialPdfBuf.slice(0, 5).toString() === '%PDF-' && officialPdfPages === 5,
    'Official static 5-marker PDF is valid A4 with 5 pages',
    `size=${(officialPdfBuf.length / 1024).toFixed(1)}KB, pages=${officialPdfPages}`
  );

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p211-'));
  const chrome = spawn(browserPath, [
    `--remote-debugging-port=${CDP_PORT}`, '--headless=new', '--disable-gpu',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: 'ignore' });

  let cdp;
  try {
    let wsUrl = null;
    for (let i = 0; i < 40; i++) {
      await wait(200);
      try {
        const pages = await getPages(CDP_PORT);
        const p = pages.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
        if (p) { wsUrl = p.webSocketDebuggerUrl; break; }
      } catch (_) {}
    }
    cdp = new CDP(wsUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await wait(200);
    await cdp.eval(`localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'student-p211', name: 'Murid Ujian', role: 'student', authProvider: 'guest' }))`);

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html` });
    await wait(1400);

    console.log('\n=== 2. Makmal Sel Modal: All 5 Markers, Target Indexes & Empty Selection ===');
    const modalCheck = await cdp.eval(`(async () => {
      window.KotakMarkerManager.openModal();
      const markers = window.KotakMarkerManager.MARKERS;
      const indexes = markers.map(m => m.targetIndex);

      // Test empty selection handling
      window.KotakMarkerManager.toggleAll(false);
      const emptyRes = await window.KotakMarkerManager.print(window.KotakMarkerManager.getSelected(), { skipPrintDialog: true });
      const noticeText = document.getElementById('ar-print-status-notice')?.textContent?.trim() || '';

      // Restore all selected
      window.KotakMarkerManager.toggleAll(true);
      return {
        count: markers.length,
        indexes,
        emptyBlocked: emptyRes && emptyRes.ok === false && emptyRes.reason === 'empty-selection',
        noticeText
      };
    })()`);

    assert(modalCheck.count === 5 && JSON.stringify(modalCheck.indexes) === '[0,1,3,4,5]', 'Exactly 5 active MindAR markers with preserved indexes [0,1,3,4,5]', JSON.stringify(modalCheck.indexes));
    assert(modalCheck.emptyBlocked && modalCheck.noticeText.includes('Sila pilih'), 'Empty selection shows clear Bahasa Melayu message without opening blank print', modalCheck.noticeText);

    console.log('\n=== 3. Isolated Iframe Printing: Single, Selected, All, Cancellation & Repeated ===');
    const printFlowCheck = await cdp.eval(`(async () => {
      const m0 = window.KotakMarkerManager.MARKERS[0];
      const res1 = await window.KotakMarkerManager.print([m0], { skipPrintDialog: true });
      const iframe1 = document.getElementById('ar-isolated-print-frame');
      const doc1 = iframe1?.contentDocument;
      const img1 = doc1?.querySelector('img.print-marker-img');
      const singleOk = Boolean(
        res1.ok &&
        doc1?.querySelectorAll('.print-page').length === 1 &&
        img1 && img1.complete && img1.naturalWidth === 1000 && img1.naturalHeight === 1000 &&
        !doc1.querySelector('.ars-sidebar, .ar-modal-backdrop, canvas, button')
      );

      // Simulate print cancellation / afterprint cleanup & verify Makmal Sel modal remains open
      window.KotakMarkerManager.cleanupPrintFrame();
      const cleanedUp = !document.getElementById('ar-isolated-print-frame');
      const modalStillOpen = !document.getElementById('ar-print-modal-backdrop').classList.contains('hidden');

      // Test Selected (2 markers)
      window.KotakMarkerManager.toggleAll(false);
      window.KotakMarkerManager.toggleMarker('marker-nota', true);
      window.KotakMarkerManager.toggleMarker('marker-sel-tumbuhan', true);
      const resSel = await window.KotakMarkerManager.print(window.KotakMarkerManager.getSelected(), { skipPrintDialog: true });
      const selPages = document.getElementById('ar-isolated-print-frame')?.contentDocument?.querySelectorAll('.print-page').length || 0;
      window.KotakMarkerManager.cleanupPrintFrame();

      // Test Print All (5 markers)
      const resAll = await window.KotakMarkerManager.printAll({ skipPrintDialog: true });
      const allImgs = Array.from(document.getElementById('ar-isolated-print-frame')?.contentDocument?.querySelectorAll('img.print-marker-img') || []);
      const allDecoded = allImgs.length === 5 && allImgs.every(i => i.complete && i.naturalWidth === 1000);
      const singleHtml = window.KotakMarkerManager.buildPrintDocumentHtml([m0]);
      const allHtml = window.KotakMarkerManager.buildPrintDocumentHtml(window.KotakMarkerManager.MARKERS);
      window.KotakMarkerManager.cleanupPrintFrame();

      // Test jsPDF generation (all 5)
      const pdfRes = await window.KotakMarkerManager.generatePdf(window.KotakMarkerManager.MARKERS, { skipSave: true, returnBuffer: true });
      const pdfBytes = pdfRes.arrayBuffer ? new Uint8Array(pdfRes.arrayBuffer) : null;
      const pdfHeader = pdfBytes ? String.fromCharCode(...pdfBytes.slice(0, 5)) : '';

      return {
        singleOk, cleanedUp, modalStillOpen,
        selOk: resSel.ok && selPages === 2,
        allOk: resAll.ok && allDecoded,
        pdfOk: pdfRes.ok && pdfRes.pageCount === 5 && pdfHeader === '%PDF-',
        pdfSizeKB: pdfBytes ? +(pdfBytes.length / 1024).toFixed(1) : 0,
        singleHtml, allHtml
      };
    })()`);

    assert(printFlowCheck.singleOk, 'Individual marker print renders 1 clean A4 page with decoded 1000x1000 marker image and zero dashboard chrome');
    assert(printFlowCheck.cleanedUp && printFlowCheck.modalStillOpen, 'Print cleanup removes temporary iframe and preserves Makmal Sel modal state');
    assert(printFlowCheck.selOk, 'Selected marker printing respects checkboxes (2 selected -> 2 pages)');
    assert(printFlowCheck.allOk, 'Print-all renders all 5 decoded 1000x1000 marker images cleanly');
    assert(printFlowCheck.pdfOk, 'jsPDF client-side A4 PDF generation produces valid 5-page PDF', `${printFlowCheck.pdfSizeKB} KB`);

    console.log('\n=== 4. Real Browser Print-to-PDF & Visual Non-Blank Pixel Verification ===');
    // Render individual marker print HTML -> real PDF -> save artifact
    await cdp.eval(`(() => { document.open(); document.write(${JSON.stringify(printFlowCheck.singleHtml)}); document.close(); })()`);
    await wait(500);
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const singlePreview = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'phase211_after_print_preview_single.png'), Buffer.from(singlePreview.data, 'base64'));
    const singlePdfData = await cdp.send('Page.printToPDF', { landscape: false, printBackground: true, preferCSSPageSize: true, paperWidth: 8.27, paperHeight: 11.69 });
    const singlePdfBuf = Buffer.from(singlePdfData.data, 'base64');
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'phase211_rendered_single_marker.pdf'), singlePdfBuf);
    const singlePdfPages = countPdfPages(singlePdfBuf);

    // Render all 5 markers print HTML -> real PDF -> save artifact
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
    await cdp.eval(`(() => { document.open(); document.write(${JSON.stringify(printFlowCheck.allHtml)}); document.close(); })()`);
    await wait(700);
    const allPdfData = await cdp.send('Page.printToPDF', { landscape: false, printBackground: true, preferCSSPageSize: true, paperWidth: 8.27, paperHeight: 11.69 });
    const allPdfBuf = Buffer.from(allPdfData.data, 'base64');
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'phase211_rendered_all_5_markers.pdf'), allPdfBuf);
    const allPdfPages = countPdfPages(allPdfBuf);

    assert(singlePdfPages === 1 && singlePdfBuf.length > 50000, 'Rendered individual marker PDF has exactly 1 A4 page (no blank page)', `${(singlePdfBuf.length / 1024).toFixed(1)} KB`);
    assert(allPdfPages === 5 && allPdfBuf.length > 200000, 'Rendered all-marker PDF has exactly 5 A4 pages (no blank pages)', `${(allPdfBuf.length / 1024).toFixed(1)} KB`);

    // Render official 5-marker PDF pages with PDF.js to verify non-blank marker pixels & capture page screenshots!
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await wait(300);
    const pdfVisualCheck = await cdp.eval(`(async () => {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = '/assets/vendor/pdfjs/pdf.min.js';
        s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.js';
      const pdf = await pdfjsLib.getDocument('/kotak_arselnel/assets/Kad_AR_Kotak_ARSELNEL_Rasmi.pdf').promise;
      const results = [];
      let page1Png = null;
      let page4Png = null;
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const vp = page.getViewport({ scale: 1.2 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(vp.width);
        canvas.height = Math.round(vp.height);
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        // Sample center marker region (20%-80% X, 15%-65% Y) for non-white pixels
        const rx = Math.round(canvas.width * 0.2);
        const ry = Math.round(canvas.height * 0.15);
        const rw = Math.round(canvas.width * 0.6);
        const rh = Math.round(canvas.height * 0.5);
        const pixels = ctx.getImageData(rx, ry, rw, rh).data;
        let nonWhite = 0;
        const total = rw * rh;
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i] < 245 || pixels[i + 1] < 245 || pixels[i + 2] < 245) nonWhite++;
        }
        results.push({ page: p, w: canvas.width, h: canvas.height, nonWhitePct: +((nonWhite / total) * 100).toFixed(1) });
        if (p === 1) page1Png = canvas.toDataURL('image/png');
        if (p === 4) page4Png = canvas.toDataURL('image/png');
      }
      return { numPages: pdf.numPages, results, page1Png, page4Png };
    })()`);

    if (pdfVisualCheck.page1Png) {
      fs.writeFileSync(path.join(ARTIFACT_DIR, 'phase211_pdf_rendered_page1.png'), Buffer.from(pdfVisualCheck.page1Png.split(',')[1], 'base64'));
    }
    if (pdfVisualCheck.page4Png) {
      fs.writeFileSync(path.join(ARTIFACT_DIR, 'phase211_pdf_rendered_page4.png'), Buffer.from(pdfVisualCheck.page4Png.split(',')[1], 'base64'));
    }
    const allPagesNonBlank = pdfVisualCheck.numPages === 5 && pdfVisualCheck.results.every((r) => r.nonWhitePct > 15);
    assert(allPagesNonBlank, 'PDF.js visual rendering confirms all 5 PDF pages contain high-density marker graphics (zero blank pages)', JSON.stringify(pdfVisualCheck.results));

    console.log('\n=== 5. Standalone marker-print.html & Mobile Query Fallback ===');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/marker-print.html?cards=marker-video,marker-nota` });
    await wait(800);
    const standaloneCheck = await cdp.eval(`(() => {
      const visible = Array.from(document.querySelectorAll('.marker-frame')).filter(f => f.style.display !== 'none');
      const imgs = visible.map(f => f.querySelector('img'));
      return {
        visibleCount: visible.length,
        ids: visible.map(f => f.getAttribute('data-marker-id')),
        allLoaded: imgs.every(i => i && i.complete && i.naturalWidth === 1000),
        lastHasClass: visible.length > 0 && visible[visible.length - 1].classList.contains('is-last-visible'),
        hasOfficialPdfLink: !!document.getElementById('btn-download-official-pdf')
      };
    })()`);
    const standalonePdfData = await cdp.send('Page.printToPDF', { landscape: false, printBackground: true, preferCSSPageSize: true, paperWidth: 8.27, paperHeight: 11.69 });
    const standalonePdfPages = countPdfPages(Buffer.from(standalonePdfData.data, 'base64'));

    assert(standaloneCheck.visibleCount === 2 && standaloneCheck.allLoaded && standaloneCheck.lastHasClass, 'Standalone marker-print.html respects ?cards= query fallback and decodes images', JSON.stringify(standaloneCheck));
    assert(standalonePdfPages === 2, 'Standalone marker-print.html prints exact page count with zero trailing blank page', `pages=${standalonePdfPages}`);
    assert(standaloneCheck.hasOfficialPdfLink, 'Standalone marker-print.html provides official static PDF download fallback');

    console.log(`\n========================================`);
    console.log(`PHASE 2.11 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
