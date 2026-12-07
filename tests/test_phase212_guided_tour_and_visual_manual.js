/**
 * ARSELNEL QA (Phase 2.12): Updated Interactive Guided Tour & Visual User Manual
 * Verifies all Section 11 requirements using real browser interactions & screenshots
 * across Desktop (1440x900), iPad (1180x820), and iPhone (390x844).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9288;
const CDP_PORT = 9388;
const ROOT_DIR = path.resolve(__dirname, '..');
const ARTIFACT_DIR = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary', '.mind': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.pdf': 'application/pdf'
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

function findBrowser() {
  return [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find((p) => fs.existsSync(p));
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
  async screenshot(name) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, name), Buffer.from(data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let passed = 0; let failed = 0;
function assert(cond, msg, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${msg}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.error(`  FAIL: ${msg}${detail ? ' — ' + detail : ''}`); }
}

(async () => {
  const server = await startServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p212-'));
  const chrome = spawn(findBrowser(), [
    `--remote-debugging-port=${CDP_PORT}`, '--headless=new', '--disable-gpu-sandbox',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await wait(200);
    await cdp.eval(`(() => {
      localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'student-p212', name: 'Murid Ujian', role: 'student', authProvider: 'guest' }));
      localStorage.setItem('arselnel_kotak_onboarding_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_seen', 'true');
      localStorage.setItem('arselnel_tour_student-p212_kotak_arselnel', JSON.stringify({ completed: true, dontShowAgain: true, version: 3 }));
    })()`);

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 60; i++) {
      const ok = await cdp.eval(`Boolean(window.KotakPanduan && window.ArselnelTour && window.SpatialPanelManager && window.ARState)`);
      if (ok) break;
      await wait(200);
    }
    await wait(500);

    console.log('\n=== 1. Zero Preload Overhead & Redesigned 3-Option Panduan Menu ===');
    const initPerf = await cdp.eval(`(() => {
      const l = document.getElementById('ar-loading-screen') || document.getElementById('loading-overlay');
      if (l) l.classList.add('hidden');
      const res = performance.getEntriesByType('resource');
      const manualWebpsLoaded = res.filter(r => r.name.includes('/assets/manual/') && r.name.endsWith('.webp')).length;
      const totalKB = Math.round(res.reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0) / 1024);

      // Click Panduan button
      document.getElementById('btn-open-user-guide').click();
      const modal = document.getElementById('kotak-panduan-modal');
      const tabs = Array.from(modal.querySelectorAll('.kp-nav-tab')).map(b => b.textContent.replace(/\\s+/g, ' ').trim());
      const tourCards = modal.querySelectorAll('.kp-tour-card').length;
      return {
        manualWebpsLoaded,
        totalKB,
        modalVisible: modal && !modal.classList.contains('hidden'),
        tabs,
        tourCards
      };
    })()`);
    await wait(250);
    await cdp.screenshot('phase212_desktop_panduan_menu.png');

    assert(initPerf.manualWebpsLoaded === 0, 'Zero manual WebP screenshots preloaded during initial MindAR load', `preloaded=${initPerf.manualWebpsLoaded}, initialLoad=${initPerf.totalKB}KB`);
    assert(initPerf.modalVisible && initPerf.tabs.length === 3 && initPerf.tourCards === 5, 'Panduan menu opens cleanly with 3 options and 5 contextual tours', JSON.stringify(initPerf.tabs));

    console.log('\n=== 2. Panduan Bergambar (12 Lazy WebP Screenshots + Callouts + Lightbox) ===');
    const visualCheck = await cdp.eval(`(async () => {
      document.getElementById('kp-tab-bergambar').click();
      const imgs = Array.from(document.querySelectorAll('#kotak-panduan-modal .kp-annotated-wrap img'));
      const allLazy = imgs.every(i => i.getAttribute('loading') === 'lazy');
      // Verify every WebP asset loads & decodes cleanly via Image()
      const decodedResults = await Promise.all(imgs.map(img => new Promise(res => {
        const probe = new Image();
        probe.onload = () => res(probe.naturalWidth > 0);
        probe.onerror = () => res(false);
        probe.src = img.src;
      })));
      const loadedCount = decodedResults.filter(Boolean).length;
      const calloutCount = document.querySelectorAll('#kotak-panduan-modal .kp-callout-dot').length;
      // Test lightbox open & close
      document.querySelector('#kotak-panduan-modal .kp-annotated-wrap')?.click();
      const lightboxVisible = !document.getElementById('kotak-panduan-lightbox').classList.contains('hidden');
      document.getElementById('kp-lightbox-close').click();
      return { totalImgs: imgs.length, loadedCount, allLazy, calloutCount, lightboxVisible };
    })()`);
    await wait(250);
    await cdp.screenshot('phase212_visual_manual_desktop.png');

    assert(visualCheck.totalImgs >= 12 && visualCheck.loadedCount === visualCheck.totalImgs, 'All real WebP visual manual screenshots load cleanly', `${visualCheck.loadedCount}/${visualCheck.totalImgs}`);
    assert(visualCheck.calloutCount >= 20 && visualCheck.lightboxVisible, 'Numbered callouts and mobile-friendly full-image lightbox work', `callouts=${visualCheck.calloutCount}`);

    console.log('\n=== 3. Panduan Kad AR (5 Active Markers Only, Zero Removed Module References) ===');
    const markersTabCheck = await cdp.eval(`(() => {
      document.getElementById('kp-tab-kad-ar').click();
      const cards = Array.from(document.querySelectorAll('#kotak-panduan-modal .kp-marker-card'));
      const indexes = cards.map(c => Number(c.getAttribute('data-marker-index')));
      const text = document.getElementById('kotak-panduan-modal').textContent || '';
      const hasRemoved = /orientasi dunia|cellquest adventure|radar ar|muka 7/i.test(text);
      const hasPrintLink = !!document.getElementById('kp-btn-open-print-page');
      const hasPdfLink = !!document.getElementById('kp-btn-download-official-pdf');
      document.getElementById('kp-btn-close').click();
      return { count: cards.length, indexes, hasRemoved, hasPrintLink, hasPdfLink };
    })()`);

    assert(markersTabCheck.count === 5 && JSON.stringify(markersTabCheck.indexes) === '[0,1,3,4,5]', 'Panduan Kad AR lists exactly 5 active MindAR markers [0,1,3,4,5]', JSON.stringify(markersTabCheck.indexes));
    assert(!markersTabCheck.hasRemoved && markersTabCheck.hasPrintLink && markersTabCheck.hasPdfLink, 'Zero AR Orientasi Dunia references; print & official PDF links present');

    console.log('\n=== 4. Context-Aware Guided Tour (Controls, Missing-Target Safety, Persistence & POV Safety) ===');
    const tourCheck = await cdp.eval(`(async () => {
      // Lock Nota panel first to verify tour NEVER alters independent POV lock
      window.handleTargetFound(1, 'nota');
      await window.SpatialPanelManager.enterPanelPOVSetup('nota');
      window.SpatialPanelManager.lockPanelPOV('nota');
      const notaBefore = window.SpatialPanelManager.getPanel('nota').placementMode;

      // Launch Video tour WITHOUT scanning Video marker (missing target safety)
      window.ArselnelTour.startTour('kotak_video', true);
      const tipHtmlMissing = document.getElementById('ars-tour-tip-text')?.innerHTML || '';
      const hasScanPrompt = tipHtmlMissing.includes('Imbas Kad AR Diperlukan');
      const videoStillHidden = !window.SpatialPanelManager.getPanel('video').isVisible;
      document.querySelector('[data-tour-action="skip"]').click();

      // Launch Asas tour and test Seterusnya, Kembali, Jangan tunjuk lagi, and spotlight
      window.ArselnelTour.startTour('kotak_arselnel', true);
      const step1Counter = document.getElementById('ars-tour-step-counter')?.textContent?.trim();
      document.getElementById('ars-tour-btn-next').click();
      const step2Counter = document.getElementById('ars-tour-step-counter')?.textContent?.trim();
      document.getElementById('ars-tour-btn-prev').click();
      const backToStep1 = document.getElementById('ars-tour-step-counter')?.textContent?.trim();
      const cb = document.getElementById('ars-tour-dont-show');
      cb.checked = true;
      cb.dispatchEvent(new Event('change', { bubbles: true }));
      const persisted = window.ArselnelTour.getTourState('kotak_arselnel').dontShowAgain === true;
      const notaAfter = window.SpatialPanelManager.getPanel('nota').placementMode;

      return { hasScanPrompt, videoStillHidden, step1Counter, step2Counter, backToStep1, persisted, povUnchanged: notaBefore === 'POV_LOCKED' && notaAfter === 'POV_LOCKED' };
    })()`);
    await wait(350);
    await cdp.screenshot('phase212_guided_tour_desktop.png');

    assert(tourCheck.hasScanPrompt && tourCheck.videoStillHidden, 'Missing target shows Imbas Kad AR Diperlukan without simulating a scan');
    assert(tourCheck.step1Counter === '1/5' && tourCheck.step2Counter === '2/5' && tourCheck.backToStep1 === '1/5', 'Kembali & Seterusnya step navigation works cleanly', `${tourCheck.step1Counter} -> ${tourCheck.step2Counter} -> ${tourCheck.backToStep1}`);
    assert(tourCheck.persisted, 'Jangan tunjuk lagi preference persists in versioned localStorage');
    assert(tourCheck.povUnchanged, 'Opening and stepping through guided tour preserves independent POV_LOCKED state');

    console.log('\n=== 5. Responsive Verification on iPad (1180x820) & iPhone (390x844) ===');
    // iPad Landscape screenshot (Guided Tour)
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 2, mobile: true });
    await wait(350);
    const ipadGeom = await cdp.eval(`(() => {
      window.ArselnelTour.updateGeometry();
      const tt = document.querySelector('.ars-tour-tooltip')?.getBoundingClientRect();
      return {
        fits: tt && tt.left >= 0 && tt.top >= 0 && tt.right <= window.innerWidth + 2 && tt.bottom <= window.innerHeight + 2,
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 2
      };
    })()`);
    await cdp.screenshot('phase212_guided_tour_ipad.png');

    // iPhone Portrait screenshots (Guided Tour + Panduan Menu)
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await wait(350);
    const iphoneTourGeom = await cdp.eval(`(() => {
      const povG = document.getElementById('ar-pov-interactive-guide'); if (povG) povG.classList.add('hidden');
      window.ArselnelTour.updateGeometry();
      const tt = document.querySelector('.ars-tour-tooltip')?.getBoundingClientRect();
      return {
        fits: tt && tt.left >= -2 && tt.top >= -2 && tt.right <= window.innerWidth + 4 && tt.bottom <= window.innerHeight + 4,
        tt: tt ? { l: Math.round(tt.left), t: Math.round(tt.top), r: Math.round(tt.right), b: Math.round(tt.bottom) } : null,
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 2
      };
    })()`);
    await cdp.screenshot('phase212_guided_tour_iphone.png');

    const iphoneMenuGeom = await cdp.eval(`(() => {
      window.ArselnelTour.closeTour();
      window.KotakPanduan.openMenu('bergambar');
      const dlg = document.querySelector('#kotak-panduan-modal .kp-dialog')?.getBoundingClientRect();
      return {
        fits: dlg && dlg.left >= 0 && dlg.right <= window.innerWidth + 2 && dlg.bottom <= window.innerHeight + 2,
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 2
      };
    })()`);
    await wait(250);
    await cdp.screenshot('phase212_panduan_menu_iphone.png');

    assert(ipadGeom.fits && !ipadGeom.overflowX, 'iPad (1180x820) guided tour fits cleanly within viewport with zero overflow');
    assert(iphoneTourGeom.fits && !iphoneTourGeom.overflowX, 'iPhone (390x844) guided tour fits cleanly within viewport with zero overflow', JSON.stringify(iphoneTourGeom));
    assert(iphoneMenuGeom.fits && !iphoneMenuGeom.overflowX, 'iPhone (390x844) Panduan Bergambar bottom-sheet fits cleanly with zero overflow');

    console.log(`\n========================================`);
    console.log(`PHASE 2.12 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
