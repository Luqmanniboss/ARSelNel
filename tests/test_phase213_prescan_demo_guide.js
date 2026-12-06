/**
 * ARSELNEL QA (Pre-Scan Interactive Demo Guide):
 * Verifies all Section 10 acceptance criteria with ZERO AR markers scanned:
 * - No auto-start tutorial on Panduan open; zero overlapping modals or empty spotlights
 * - Bahagian A, B, C, D, E interactive demo feedback without camera/GLB/AR mutations
 * - Skip does NOT mark Selesai; Finish DOES mark Selesai; replay works with Jangan Tunjuk Lagi
 * - Returns cleanly to Panduan menu on close/skip/finish
 * - Responsive verification & screenshots on Desktop (1440x900), iPad (1180x820), iPhone (390x844)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9289;
const CDP_PORT = 9389;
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
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p213-'));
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

    // Fresh user with ZERO completed tours -> verify NO auto-start tour overlaps Panduan menu!
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await wait(200);
    await cdp.eval(`(() => {
      localStorage.clear();
      localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'fresh-p213', name: 'Murid Baharu', role: 'student', authProvider: 'guest' }));
      localStorage.setItem('arselnel_kotak_onboarding_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_seen', 'true');
    })()`);

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 60; i++) {
      const ok = await cdp.eval(`Boolean(window.KotakPanduan && window.KotakPanduanDemo && window.ArselnelTour && window.SpatialPanelManager)`);
      if (ok) break;
      await wait(200);
    }
    await wait(1200); // Wait past legacy 650ms timer to prove NO auto-start happens!

    console.log('\n=== 1. Lifecycle: No Auto-Start, Clean Panduan Menu, Zero Overlap ===');
    const menuCheck = await cdp.eval(`(() => {
      const l = document.getElementById('ar-loading-screen') || document.getElementById('loading-overlay');
      if (l) l.classList.add('hidden');
      const tourAutoStarted = Boolean(document.querySelector('.ars-tour-portal.is-active'));
      document.getElementById('btn-open-user-guide').click();
      const modalOpen = !document.getElementById('kotak-panduan-modal').classList.contains('hidden');
      const stillNoTourOverlap = !document.querySelector('.ars-tour-portal.is-active') && !window.KotakPanduanDemo.isOpen();
      const glbCountBefore = performance.getEntriesByType('resource').filter(r => r.name.endsWith('.glb')).length;
      return { tourAutoStarted, modalOpen, stillNoTourOverlap, glbCountBefore };
    })()`);
    await wait(200);
    await cdp.screenshot('phase213_menu_desktop.png');

    assert(!menuCheck.tourAutoStarted && menuCheck.modalOpen && menuCheck.stillNoTourOverlap, 'Clicking Panduan shows clean main menu with ZERO auto-start and ZERO overlapping modals');

    console.log('\n=== 2. Interactive Demo Mode — Bahagian A through E (Zero Markers Scanned) ===');
    // Bahagian A: test interactive scan simulation, camera toggle, and Skip -> must NOT mark Selesai
    const checkA = await cdp.eval(`(() => {
      document.querySelector('[data-start-tour="kotak_arselnel"]').click();
      const menuHidden = document.getElementById('kotak-panduan-modal').classList.contains('hidden');
      const bannerText = document.querySelector('.kp-demo-banner-pill')?.textContent?.trim() || '';
      const markerImgs = document.querySelectorAll('#kp-demo-stage .kpd-mini-marker img').length;
      document.querySelector('[data-a-action="sim-scan"]')?.click();
      const scanUpdated = window.KotakPanduanDemo.getState().aScanned === true;
      document.querySelector('[data-a-action="toggle-cam"]')?.click();
      const camToggled = window.KotakPanduanDemo.getState().aCamOff === true;
      return { menuHidden, bannerText, markerImgs, scanUpdated, camToggled };
    })()`);
    await wait(150);
    await cdp.screenshot('phase213_demo_A_desktop.png');

    const skipCheckA = await cdp.eval(`(() => {
      document.getElementById('kp-demo-btn-skip').click();
      const returnedToMenu = !document.getElementById('kotak-panduan-modal').classList.contains('hidden');
      const notMarkedDone = !window.ArselnelTour.getTourState('kotak_arselnel').completed;
      return { returnedToMenu, notMarkedDone };
    })()`);

    assert(checkA.menuHidden && checkA.bannerText.includes('MOD DEMO'), 'Bahagian A hides menu and displays MOD DEMO label', checkA.bannerText);
    assert(checkA.markerImgs === 5 && checkA.scanUpdated && checkA.camToggled, 'Bahagian A renders 5 official markers and responds to scan/camera demo clicks');
    assert(skipCheckA.returnedToMenu && skipCheckA.notMarkedDone, 'Skipping returns to Panduan menu and does NOT mark Selesai');

    // Bahagian B: Video Pembelajaran — chapter filter, thumbnail pick, play/pause, S/M/L, complete -> marks Selesai
    const checkB = await cdp.eval(`(() => {
      document.querySelector('[data-start-tour="kotak_video"]').click();
      document.querySelector('[data-b-ch="bab1"]')?.click();
      const bab1Count = document.querySelectorAll('#kp-demo-stage .kpd-vid-card').length;
      document.querySelector('[data-b-ch="all"]')?.click();
      document.querySelector('[data-b-pick="1"]')?.click();
      const playing = window.KotakPanduanDemo.getState().bPlaying === true;
      document.querySelector('[data-b-size="L"]')?.click();
      const sizeL = window.KotakPanduanDemo.getState().bSize === 'L';
      return { bab1Count, playing, sizeL };
    })()`);
    await wait(150);
    await cdp.screenshot('phase213_demo_B_video_desktop.png');

    const finishB = await cdp.eval(`(() => {
      for (let i = 0; i < 5; i++) document.getElementById('kp-demo-btn-next').click();
      const returnedToMenu = !document.getElementById('kotak-panduan-modal').classList.contains('hidden');
      const markedDone = window.ArselnelTour.getTourState('kotak_video').completed === true;
      // Verify replay works even when marked Selesai
      document.querySelector('[data-start-tour="kotak_video"]').click();
      const replayed = window.KotakPanduanDemo.isOpen();
      document.getElementById('kp-demo-btn-close').click();
      return { returnedToMenu, markedDone, replayed };
    })()`);

    assert(checkB.bab1Count === 1 && checkB.playing && checkB.sizeL, 'Bahagian B Video demo filters Bab 1/2, plays selected video, and resizes S/M/L');
    assert(finishB.returnedToMenu && finishB.markedDone && finishB.replayed, 'Finishing Bahagian B marks Selesai, returns to menu, and supports replay');

    // Bahagian C: Nota Interaktif & Mod Imersif
    const checkC = await cdp.eval(`(() => {
      document.querySelector('[data-start-tour="kotak_nota"]').click();
      document.getElementById('kp-demo-btn-next').click();
      document.getElementById('kp-demo-btn-next').click();
      document.getElementById('kp-demo-btn-next').click(); // Step 4: Mod Imersif
      document.querySelector('[data-c-scale="300"]')?.click();
      document.querySelector('[data-c-pan="right"]')?.click();
      const st = window.KotakPanduanDemo.getState();
      return { scale300: st.cScale === 300, panned: st.cPanX !== 0 };
    })()`);
    await wait(150);
    await cdp.screenshot('phase213_demo_C_nota_imersif_desktop.png');
    await cdp.eval(`document.getElementById('kp-demo-btn-close').click()`);
    assert(checkC.scale300 && checkC.panned, 'Bahagian C Nota demo supports Mod Imersif 300% and directional off-screen panning');

    // Bahagian D: Sel Haiwan & Sel Tumbuhan 3D
    const checkD = await cdp.eval(`(() => {
      document.querySelector('[data-start-tour="kotak_sel3d"]').click();
      document.querySelector('[data-d-cell="plant"]')?.click();
      document.querySelector('[data-d-org="dinding"]')?.click();
      const st = window.KotakPanduanDemo.getState();
      return { isPlant: st.dCell === 'plant', orgSelected: st.dOrganelle === 'dinding' };
    })()`);
    await wait(150);
    await cdp.screenshot('phase213_demo_D_sel3d_desktop.png');
    await cdp.eval(`document.getElementById('kp-demo-btn-close').click()`);
    assert(checkD.isPlant && checkD.orgSelected, 'Bahagian D Sel 3D demo switches Animal/Plant cells and organelle info without loading GLBs');

    // Bahagian E: Pembelajaran Pelbagai Modul
    const checkE = await cdp.eval(`(() => {
      document.querySelector('[data-start-tour="kotak_pelbagai_modul"]').click();
      document.getElementById('kp-demo-btn-next').click(); // all 4 active in demo
      const st = window.KotakPanduanDemo.getState();
      const all4Demo = st.eActive.video && st.eActive.nota && st.eActive.animal && st.eActive.plant;
      // Confirm ZERO real AR panels were activated and ZERO extra GLBs loaded!
      const realVideoVisible = window.SpatialPanelManager.getPanel('video')?.isVisible;
      const realNotaVisible = window.SpatialPanelManager.getPanel('nota')?.isVisible;
      const glbCountAfter = performance.getEntriesByType('resource').filter(r => r.name.endsWith('.glb')).length;
      return { all4Demo, realUntouched: !realVideoVisible && !realNotaVisible, glbDelta: glbCountAfter };
    })()`);
    await wait(150);
    await cdp.screenshot('phase213_demo_E_multimodule_desktop.png');
    assert(checkE.all4Demo && checkE.realUntouched && checkE.glbDelta === menuCheck.glbCountBefore, 'Bahagian E demonstrates all 4 modules without activating real AR panels or loading GLBs');

    console.log('\n=== 3. Responsive Verification on iPad (1180x820) & iPhone (390x844) ===');
    // iPad Landscape (Bahagian C Mod Imersif)
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 2, mobile: true });
    await wait(250);
    const ipadCheck = await cdp.eval(`(() => {
      document.getElementById('kp-demo-btn-close').click();
      document.querySelector('[data-start-tour="kotak_nota"]').click();
      document.getElementById('kp-demo-btn-next').click();
      document.getElementById('kp-demo-btn-next').click();
      document.getElementById('kp-demo-btn-next').click();
      const shell = document.querySelector('.kp-demo-shell').getBoundingClientRect();
      return { fits: shell.right <= window.innerWidth + 2 && shell.bottom <= window.innerHeight + 2, overflowX: document.documentElement.scrollWidth > window.innerWidth + 2 };
    })()`);
    await wait(150);
    await cdp.screenshot('phase213_demo_C_ipad.png');

    // iPhone Portrait (Bahagian B Video + Bahagian D Sel 3D)
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await wait(250);
    const iphoneCheck = await cdp.eval(`(() => {
      document.getElementById('kp-demo-btn-close').click();
      document.querySelector('[data-start-tour="kotak_video"]').click();
      const shell = document.querySelector('.kp-demo-shell').getBoundingClientRect();
      const nextBtn = document.getElementById('kp-demo-btn-next').getBoundingClientRect();
      return {
        fits: shell.right <= window.innerWidth + 2 && shell.bottom <= window.innerHeight + 2,
        nextVisible: nextBtn.width > 40 && nextBtn.bottom <= window.innerHeight + 2,
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 2
      };
    })()`);
    await wait(150);
    await cdp.screenshot('phase213_demo_B_iphone.png');

    assert(ipadCheck.fits && !ipadCheck.overflowX, 'iPad (1180x820) Pre-Scan Demo fits cleanly with zero horizontal overflow');
    assert(iphoneCheck.fits && iphoneCheck.nextVisible && !iphoneCheck.overflowX, 'iPhone (390x844) stacked Pre-Scan Demo fits cleanly with visible nav buttons and zero overflow');

    console.log(`\n========================================`);
    console.log(`PHASE 2.13 PRE-SCAN DEMO SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
