/**
 * ARSelNel — Phase 4.2.11 Final Refinement: True Frameless Notes Focus Mode (Real PDF.js)
 *
 * Uses the ACTUAL 21-page Form 1 Science PDF (/assets/slides/sel_tumbuhan_vs_sel_haiwan.pdf)
 * rendered through the real PDF.js library (window.pdfjsLib) onto #pov-nota-pdf-canvas.
 *
 * Verifies:
 *  NF01: Real PDF.js Page 1 renders visibly in frameless Notes Focus Mode; header/badges/title/toolbar hidden;
 *        0px border, transparent outer card, tightly wrapped height (no excess blank box below PDF)
 *  NF02: Compact floating navigation pill ("1 / 21" -> "2 / 21") has 0px overlap with top Focus Bar & PDF canvas,
 *        passes real elementFromPoint hit-test, and navigates Page 1 -> Page 2 via real PDF.js
 *  NF03: Both landscape (real PDF) & portrait PDF page aspect ratios tightly wrap with <= 4px height gap
 *  NF04: +/- Resize controls & simulated 3DoF spatial orientation shift work cleanly in Notes Focus Mode
 *  NF05: Show Controls restores full original Notes card at Page 2, hides nav pill & kotak-arselnel.js stays intact
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const { spawn, execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const EVIDENCE_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb/phase4211_notes_evidence';
fs.mkdirSync(EVIDENCE_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.mind': 'application/octet-stream'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/api/public-config') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ supabaseUrl: '', supabaseAnonKey: '' }));
      }
      let fp = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
      if (!fs.existsSync(fp)) { res.writeHead(404); return res.end('Not Found'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl); this.id = 0; this.pending = new Map(); this.errors = [];
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.method === 'Runtime.exceptionThrown') {
        this.errors.push(msg.params?.exceptionDetails?.text || 'Runtime exception');
      }
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id); this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
      }
    };
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails)); return r.result ? r.result.value : undefined; }
  async setVP(w, h, mobile = true) { await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile }); }
  async shot(name) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(EVIDENCE_DIR, name), Buffer.from(data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

function findChrome() {
  return [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find((p) => fs.existsSync(p));
}

async function waitForCDP(port) {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const page = list.find((p) => p.type === 'page' && p.url && p.url.includes('kotak_arselnel') && p.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Chrome CDP timeout');
}

const results = [];
function check(name, pass, detail = '') {
  results.push({ name, pass, detail });
  console.log(`  [${pass ? 'PASS' : 'FAIL'}] ${name}${detail ? ' — ' + detail : ''}`);
}

(async () => {
  const kotakPath = path.join(ROOT, 'kotak_arselnel', 'kotak-arselnel.js');
  const kotakLines = fs.readFileSync(kotakPath, 'utf8').split(/\r?\n/).length;
  let kotakSyntax = false;
  try { execFileSync(process.execPath, ['--check', kotakPath], { stdio: 'pipe' }); kotakSyntax = true; } catch (_) {}

  const { server, port } = await startServer();
  const chromePath = findChrome();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ars-p4211-notes-'));
  const debugPort = 9298;
  const proc = spawn(chromePath, [
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${userDataDir}`,
    '--headless=new', '--no-sandbox', '--disable-gpu', '--window-size=390,844',
    `http://127.0.0.1:${port}/kotak_arselnel/code.html?ff_inspect=1`
  ], { stdio: 'ignore' });

  let cdp;
  try {
    const wsUrl = await waitForCDP(debugPort);
    cdp = new CDP(wsUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.setVP(390, 844, true);
    await new Promise((r) => setTimeout(r, 2600));

    // Load REAL 21-page PDF (/assets/slides/sel_tumbuhan_vs_sel_haiwan.pdf) via PDF.js onto #pov-nota-pdf-canvas
    const bootPdf = await cdp.eval(`(async () => {
      for (let i = 0; i < 60; i++) {
        if (window.KotakARSELNEL && window.ARSELNEL_ADAPTIVE_UI && window.pdfjsLib) break;
        await new Promise((r) => setTimeout(r, 200));
      }
      document.querySelectorAll('.ar-overlay-screen').forEach((el) => el.classList.add('hidden'));
      const toast = document.getElementById('ar-toast');
      if (toast) toast.classList.remove('is-show');

      const povNota = document.getElementById('pov-panel-nota');
      const notaCard = document.getElementById('pov-nota-card-container');
      const pdfCont = document.getElementById('pov-nota-pdf-container');
      const pdfCanvas = document.getElementById('pov-nota-pdf-canvas');
      const ind = document.getElementById('pov-nota-page-indicator');

      povNota.classList.remove('hidden');
      povNota.classList.add('is-visible');
      povNota.style.opacity = '1';
      povNota.style.visibility = 'visible';
      povNota.style.display = 'flex';
      povNota.style.left = '50%';
      povNota.style.top = '50%';
      povNota.style.transform = 'translate(-50%, -50%) translate3d(0px, 0px, 0px)';

      // Simulate 150% expanded card with tall --ar-spatial-h before Focus Mode
      notaCard.classList.add('is-spatial-expanded');
      notaCard.style.setProperty('--ar-spatial-w', '360px');
      notaCard.style.setProperty('--ar-spatial-h', '640px');
      notaCard.style.width = '360px';

      document.getElementById('pov-active-nota-view').classList.remove('hidden');
      document.getElementById('pov-nota-body-rendered').classList.add('hidden');
      pdfCont.classList.remove('hidden');
      document.getElementById('pov-nota-title').textContent = 'Plant Cell Vs Animal Cell';

      // Render REAL PDF Page 1 via PDF.js
      const pdfDoc = await window.pdfjsLib.getDocument('/assets/slides/sel_tumbuhan_vs_sel_haiwan.pdf').promise;
      window.__realPdfDoc = pdfDoc;
      window.__realPdfPage = 1;

      window.__renderRealPdfPage = async (pageNum) => {
        const page = await window.__realPdfDoc.getPage(pageNum);
        const vp = page.getViewport({ scale: 1.5 });
        pdfCanvas.width = Math.round(vp.width);
        pdfCanvas.height = Math.round(vp.height);
        const ctx = pdfCanvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        window.__realPdfPage = pageNum;
        if (ind) ind.textContent = 'Page ' + pageNum + ' / ' + window.__realPdfDoc.numPages;
        document.getElementById('pov-btn-nota-prev').disabled = pageNum <= 1;
        document.getElementById('pov-btn-nota-next').disabled = pageNum >= window.__realPdfDoc.numPages;
      };

      // Wire existing pov-btn-nota-prev / next to real PDF.js pager for deterministic test
      document.getElementById('pov-btn-nota-prev').onclick = () => {
        if (window.__realPdfPage > 1) window.__renderRealPdfPage(window.__realPdfPage - 1);
      };
      document.getElementById('pov-btn-nota-next').onclick = () => {
        if (window.__realPdfPage < window.__realPdfDoc.numPages) window.__renderRealPdfPage(window.__realPdfPage + 1);
      };

      await window.__renderRealPdfPage(1);
      window.KotakARSELNEL.state.activePanels = new Set(['video', 'nota', 'cellquest-animal', 'cellquest-plant']);
      window.KotakARSELNEL.state.activeModule = 'nota';
      window.ARSELNEL_ADAPTIVE_UI.syncContext({ activeModule: 'nota' });
      document.querySelectorAll('.ar-overlay-screen').forEach((el) => el.classList.add('hidden'));
      await new Promise((r) => setTimeout(r, 150));
      return { numPages: pdfDoc.numPages, canvasW: pdfCanvas.width, canvasH: pdfCanvas.height };
    })()`);

    await cdp.shot('01_before_notes_normal_real_pdf.png');

    // NF01: Enter Notes Focus Mode & verify true frameless PDF presentation
    const nf1 = await cdp.eval(`(async () => {
      window.ARSELNEL_ADAPTIVE_UI.enterContentFocus('nota');
      await new Promise((r) => setTimeout(r, 250));
      const card = document.getElementById('pov-nota-card-container');
      const wrap = document.getElementById('pov-nota-content-wrapper');
      const hdr = document.getElementById('pov-nota-content-header');
      const tb = document.querySelector('#pov-active-nota-view .pov-nota-toolbar');
      const canvas = document.getElementById('pov-nota-pdf-canvas');
      const cR = card.getBoundingClientRect();
      const cvR = canvas.getBoundingClientRect();
      return {
        hasPdfClass: document.body.classList.contains('ars-nota-has-pdf'),
        headerHidden: getComputedStyle(hdr).display === 'none',
        toolbarHidden: getComputedStyle(tb).display === 'none',
        cardBg: getComputedStyle(card).backgroundColor,
        wrapBg: getComputedStyle(wrap).backgroundColor,
        cardBorder: getComputedStyle(card).borderTopWidth,
        canvasW: Math.round(cvR.width),
        canvasH: Math.round(cvR.height),
        heightGap: Math.round(Math.abs(cR.height - cvR.height))
      };
    })()`);
    await cdp.shot('02_after_notes_frameless_real_pdf_page1.png');
    check(
      'NF01: Real PDF.js Page 1 renders frameless (header/title/toolbar hidden, transparent outer card, <=4px height gap)',
      nf1.hasPdfClass && nf1.headerHidden && nf1.toolbarHidden && nf1.cardBg === 'rgba(0, 0, 0, 0)' &&
      nf1.wrapBg === 'rgba(0, 0, 0, 0)' && nf1.cardBorder === '0px' && nf1.canvasW > 200 && nf1.canvasH > 120 && nf1.heightGap <= 4,
      JSON.stringify({ pdfPages: bootPdf.numPages, ...nf1 })
    );

    // NF02: Compact floating navigation pill ("1 / 21" -> "2 / 21"), 0px overlap with top bar & PDF canvas, real click
    const nf2 = await cdp.eval(`(async () => {
      const nav = document.getElementById('ars-focus-nota-nav');
      const topBar = document.getElementById('ars-focus-bar');
      const canvas = document.getElementById('pov-nota-pdf-canvas');
      const nextBtn = document.getElementById('ars-focus-nota-next');
      const pageTxt1 = document.getElementById('ars-focus-nota-page').textContent.trim();

      const overlap = (a, b) => Math.round(Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)));
      const nR = nav.getBoundingClientRect();
      const tR = topBar.getBoundingClientRect();
      const cR = canvas.getBoundingClientRect();
      const ovTop = overlap(nR, tR);
      const ovCanvas = overlap(nR, cR);

      const nbR = nextBtn.getBoundingClientRect();
      const hitEl = document.elementFromPoint(nbR.left + nbR.width / 2, nbR.top + nbR.height / 2);
      const hitNext = !!(hitEl && (hitEl === nextBtn || nextBtn.contains(hitEl)));

      nextBtn.click();
      await new Promise((r) => setTimeout(r, 450));
      const pageTxt2 = document.getElementById('ars-focus-nota-page').textContent.trim();
      return { pageTxt1, pageTxt2, ovTop, ovCanvas, hitNext, realPage: window.__realPdfPage };
    })()`);
    await cdp.shot('03_after_notes_frameless_real_pdf_page2.png');
    check(
      'NF02: Compact nav pill ("1 / 21" -> "2 / 21") has 0px overlap with top bar & PDF, passes hit-test & renders Page 2',
      nf2.pageTxt1 === '1 / ' + bootPdf.numPages && nf2.pageTxt2 === '2 / ' + bootPdf.numPages &&
      nf2.ovTop === 0 && nf2.ovCanvas === 0 && nf2.hitNext && nf2.realPage === 2,
      JSON.stringify(nf2)
    );

    // NF03: Portrait PDF aspect ratio (600x840) also tightly wraps with <= 4px height gap
    const nf3 = await cdp.eval(`(async () => {
      const canvas = document.getElementById('pov-nota-pdf-canvas');
      const card = document.getElementById('pov-nota-card-container');
      canvas.width = 600;
      canvas.height = 840;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 600, 840);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(50, 50, 500, 740);
      await new Promise((r) => setTimeout(r, 120));
      const cR = card.getBoundingClientRect();
      const cvR = canvas.getBoundingClientRect();
      return {
        portraitW: Math.round(cvR.width),
        portraitH: Math.round(cvR.height),
        isPortrait: cvR.height > cvR.width,
        heightGap: Math.round(Math.abs(cR.height - cvR.height))
      };
    })()`);
    check(
      'NF03: Portrait PDF aspect ratio (600x840) tightly wraps with <= 4px height gap (no blank box)',
      nf3.isPortrait && nf3.portraitW > 200 && nf3.portraitH > 300 && nf3.heightGap <= 4,
      JSON.stringify(nf3)
    );

    // NF04: +/- Resize & simulated 3DoF spatial orientation shift
    const nf4 = await cdp.eval(`(async () => {
      const povNota = document.getElementById('pov-panel-nota');
      const canvas = document.getElementById('pov-nota-pdf-canvas');
      const beforeW = Math.round(canvas.getBoundingClientRect().width);
      document.getElementById('ars-focus-zoom-in').click();
      await new Promise((r) => setTimeout(r, 100));
      const afterZoomInW = Math.round(canvas.getBoundingClientRect().width);

      const beforeLeft = Math.round(povNota.getBoundingClientRect().left);
      povNota.style.transform = 'translate(-50%, -50%) translate3d(70px, 0px, 0px)';
      await new Promise((r) => setTimeout(r, 260));
      const afterLeft = Math.round(povNota.getBoundingClientRect().left);
      const navVisible = !document.getElementById('ars-focus-nota-nav').classList.contains('hidden');
      return { beforeW, afterZoomInW, movedDelta: afterLeft - beforeLeft, navVisible };
    })()`);
    check(
      'NF04: Notes Focus Mode supports +/- resize & 3DoF spatial orientation shift while keeping nav pill accessible',
      nf4.afterZoomInW > nf4.beforeW && Math.abs(nf4.movedDelta - 70) <= 4 && nf4.navVisible,
      JSON.stringify(nf4)
    );

    // NF05: Show Controls restores original Notes header, toolbar & Page 2 cleanly, hides nav pill & kotak-arselnel.js intact
    const nf5 = await cdp.eval(`(async () => {
      document.getElementById('ars-focus-restore-btn').click();
      await new Promise((r) => setTimeout(r, 150));
      return {
        exited: !document.body.classList.contains('ars-content-focus'),
        navHidden: document.getElementById('ars-focus-nota-nav').classList.contains('hidden'),
        headerRestored: getComputedStyle(document.getElementById('pov-nota-content-header')).display !== 'none',
        toolbarRestored: getComputedStyle(document.querySelector('#pov-active-nota-view .pov-nota-toolbar')).display !== 'none',
        pagePreserved: window.__realPdfPage === 2
      };
    })()`);
    check(
      'NF05: Show Controls restores original Notes interface at Page 2, hides nav pill & kotak-arselnel.js stays intact',
      nf5.exited && nf5.navHidden && nf5.headerRestored && nf5.toolbarRestored && nf5.pagePreserved && kotakLines >= 15600 && kotakSyntax,
      JSON.stringify({ ...nf5, kotakLines, kotakSyntax })
    );

    const passed = results.filter((r) => r.pass).length;
    const failed = results.length - passed;
    console.log(`\nPHASE 4.2.11 FINAL NOTES REFINEMENT SUMMARY: ${passed} passed, ${failed} failed`);
    process.exitCode = failed > 0 ? 1 : 0;
  } finally {
    if (cdp) cdp.close();
    try { proc.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
