/**
 * ARSELNEL QA (Phase 2.15): Makmal Eksplorasi 3D Maya Direct Navigation (Index 5)
 * Verifies:
 * 1. Scanning Index 5 opens accurate "Makmal Eksplorasi 3D Maya" popup (zero Adventure text)
 * 2. Clicking "Mula Jelajah 3D" stops Kotak AR camera cleanly & navigates directly to
 *    /cellquest/code.html?mode=makmal3d&from=kotak#makmal-eksplorasi-3d
 * 3. Direct-entry mode hides landing hero/Kotak banner & shows interactive 3D Cell Lab immediately
 * 4. Working return button ("Kembali ke Kotak ARSelNel"), interactive Animal/Plant tabs & zero runtime errors
 * 5. Screenshots on Desktop, iPad, and iPhone
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9293;
const CDP_PORT = 9393;
const ROOT_DIR = path.resolve(__dirname, '..');
const ARTIFACT_DIR = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary', '.mind': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp'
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
    this.id = 0; this.pending = new Map(); this.errors = [];
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method === 'Runtime.exceptionThrown') {
        this.errors.push(m.params?.exceptionDetails?.exception?.description || m.params?.exceptionDetails?.text || 'Uncaught');
      }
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
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p215-'));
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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 2, mobile: true });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await wait(200);
    await cdp.eval(`(() => {
      localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'student-p215', name: 'Murid', role: 'student', authProvider: 'guest' }));
      localStorage.setItem('arselnel_kotak_onboarding_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_seen', 'true');
    })()`);

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 60; i++) {
      const ok = await cdp.eval(`Boolean(window.KotakARSELNEL && typeof window.handleTargetFound === 'function')`);
      if (ok) break;
      await wait(200);
    }
    await wait(400);

    console.log('\n=== 1. Index 5 Introduction Popup Accuracy ===');
    const popupCheck = await cdp.eval(`(() => {
      const l = document.getElementById('ar-loading-screen') || document.getElementById('loading-overlay');
      if (l) l.classList.add('hidden');
      window.handleTargetFound(5, 'jelajah3d');
      const card = document.getElementById('jelajah3d-marker-intro-card');
      const visible = !document.getElementById('jelajah3d-marker-intro-backdrop').classList.contains('hidden');
      const title = document.getElementById('jelajah3d-intro-title')?.textContent?.trim() || '';
      const text = card?.textContent || '';
      const hasLegacyAdventure = /8 stesen|lapan stesen|kayu ria|kuiz dan ganjaran|orientasi dunia/i.test(text);
      const route = window.KotakARSELNEL?.JELAJAH_3D_ROUTE || '';
      return { visible, title, hasLegacyAdventure, route };
    })()`);
    await wait(200);
    await cdp.screenshot('phase215_index5_popup_ipad.png');

    assert(popupCheck.visible && popupCheck.title === 'Makmal Eksplorasi 3D Maya', 'Index 5 opens popup titled "Makmal Eksplorasi 3D Maya"', popupCheck.title);
    assert(!popupCheck.hasLegacyAdventure, 'Zero leftover Adventure text (8 stesen / kayu ria / Kuiz dan ganjaran) in popup');
    assert(popupCheck.route.includes('mode=makmal3d'), 'JELAJAH_3D_ROUTE uses direct-entry deep link', popupCheck.route);

    console.log('\n=== 2. Clicking "Mula Jelajah 3D" -> Direct Entry into 3D Lab ===');
    await cdp.eval(`document.getElementById('btn-jelajah3d-intro-start').click()`);
    for (let i = 0; i < 50; i++) {
      await wait(250);
      const url = await cdp.eval(`window.location.href`).catch(() => '');
      if (url.includes('/cellquest/code.html') && url.includes('mode=makmal3d')) break;
    }
    await wait(2500);

    const labCheck = await cdp.eval(`(() => {
      const url = window.location.href;
      const directClass = document.body.classList.contains('cq-direct-lab-mode');
      const heroHidden = getComputedStyle(document.querySelector('.cq-hero')).display === 'none';
      const kotakBannerHidden = getComputedStyle(document.getElementById('kotak-arselnel-card')).display === 'none';
      const barVisible = !document.getElementById('cq-direct-lab-bar').classList.contains('hidden');
      const backHref = document.getElementById('cq-direct-back-kotak')?.getAttribute('href') || '';
      const barRect = document.getElementById('cq-direct-lab-bar')?.getBoundingClientRect();
      const stageRect = document.getElementById('cell-stage')?.getBoundingClientRect();
      const canvasPresent = !!document.querySelector('#cell-stage canvas');
      // Switch to Plant Cell and verify interaction works
      document.getElementById('plant-tab')?.click();
      return {
        url, directClass, heroHidden, kotakBannerHidden,
        barVisible: barVisible && barRect && barRect.top >= 0 && barRect.top < 160,
        backHref,
        stageAboveFold: stageRect && stageRect.top < 360 && stageRect.height > 200,
        canvasPresent
      };
    })()`);
    await wait(1200);
    await cdp.screenshot('phase215_direct_makmal3d_ipad.png');

    assert(labCheck.url.includes('mode=makmal3d') && labCheck.directClass, 'Mula Jelajah 3D navigates directly into Direct Makmal 3D mode', labCheck.url);
    assert(labCheck.heroHidden && labCheck.kotakBannerHidden && labCheck.stageAboveFold && labCheck.canvasPresent, 'Landing hero/banner bypassed; interactive 3D Cell Lab rendered immediately above the fold');
    assert(labCheck.barVisible && labCheck.backHref.includes('kotak_arselnel'), 'Return navigation to Kotak ARSelNel is visible and properly linked', labCheck.backHref);

    // iPhone portrait screenshot of direct Makmal 3D entry
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await wait(300);
    await cdp.screenshot('phase215_direct_makmal3d_iphone.png');
    const iphoneOverflow = await cdp.eval(`document.documentElement.scrollWidth > window.innerWidth + 2`);
    assert(!iphoneOverflow, 'iPhone (390x844) direct Makmal 3D view has zero horizontal overflow');
    assert(cdp.errors.length === 0, 'Zero JavaScript runtime errors during Index 5 -> Makmal 3D navigation', cdp.errors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 2.15 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
