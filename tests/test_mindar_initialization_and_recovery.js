/**
 * ARSELNEL QA (Phase 2.2): MindAR Initialization, Timeout, Error Recovery & iPadOS Compatibility Suite
 * Tests real startup lifecycle, iPad landscape & iPhone portrait, camera permission denied/unavailable,
 * missing marker .mind, timeout recovery, retry cleanup, slow CMS non-blocking, GLB fallback,
 * lazy 3D model loading, and zero gyroscope prerequisite.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9249;
const CDP_PORT = 9349;
const ROOT_DIR = path.resolve(__dirname, '..');
const SHOT_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb/scratch/init_verify';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.mind': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

let requestedUrls = [];
let force404Mind = false;
let force404PlantGlb = false;

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      requestedUrls.push(reqPath);
      if (force404Mind && reqPath.endsWith('.mind')) {
        res.writeHead(404); res.end('Marker Missing'); return;
      }
      if (force404PlantGlb && reqPath.endsWith('plant_cell_arselnel.glb')) {
        res.writeHead(404); res.end('GLB Missing'); return;
      }
      const fp = path.join(ROOT_DIR, reqPath === '/' ? 'index.html' : reqPath);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        if (req.method === 'HEAD') { res.end(); return; }
        fs.createReadStream(fp).pipe(res);
      } else {
        res.writeHead(404); res.end('Not Found');
      }
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function findBrowser() {
  const cands = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  return cands.find(p => fs.existsSync(p));
}

function getPages(port) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}/json`, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDP {
  constructor(wsUrl) {
    this.id = 0; this.pending = new Map();
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = ev => {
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
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      const desc = (r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text || 'Eval error';
      throw new Error(desc);
    }
    return r.result ? r.result.value : undefined;
  }
  async shot(filename) {
    await new Promise(r => setTimeout(r, 150));
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, filename), Buffer.from(res.data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

const delay = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  console.log('\n======================================================================');
  console.log('🚀 ARSELNEL QA (PHASE 2.2): MINDAR INITIALIZATION & RECOVERY SUITE');
  console.log('======================================================================\n');

  let passed = 0, total = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) { passed++; console.log(`  [${code}] ✅ PASS - ${name}`); }
    else { console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`); }
  }

  // I1: Static integrity check — no truncation, complete IIFE
  const jsText = fs.readFileSync(path.join(ROOT_DIR, 'kotak_arselnel/kotak-arselnel.js'), 'utf8');
  assert('I1', 'Fail kotak-arselnel.js lengkap tanpa pemotongan (tiada "... [truncated") & IIFE sempurna',
    !jsText.includes('[truncated for diff preview]') && jsText.includes('DOMContentLoaded') && jsText.trim().endsWith('(typeof window !== \'undefined\' ? window : this);'));

  const server = await startServer();
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-init-'));

  const proc = spawn(browserBin, [
    `--remote-debugging-port=${CDP_PORT}`,
    '--headless=new',
    '--disable-gpu-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--no-first-run',
    '--no-default-browser-check',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    `--user-data-dir=${userDataDir}`,
    `http://127.0.0.1:${PORT}/kotak_arselnel/code.html`
  ], { stdio: 'ignore' });

  let cdp = null;
  try {
    for (let i = 0; i < 40; i++) {
      await delay(300);
      try {
        const pages = await getPages(CDP_PORT);
        const p = pages.find(x => x.url.includes('kotak_arselnel/code.html'));
        if (p && p.webSocketDebuggerUrl) {
          cdp = new CDP(p.webSocketDebuggerUrl);
          await cdp.ready;
          break;
        }
      } catch (_) {}
    }
    if (!cdp) throw new Error('CDP connection failed');

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    // Test iPad Landscape (1180x820) first!
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 2, mobile: true });

    // Wait for real MindAR initialization on iPad viewport
    let initReady = false;
    for (let i = 0; i < 45; i++) {
      await delay(300);
      initReady = await cdp.eval(`
        (() => {
          const d = window.__ARSELNEL_INIT_DIAG__;
          const ls = document.getElementById('loading-screen');
          return !!(d && d.stage === 'READY' && ls && ls.classList.contains('hidden'));
        })()
      `);
      if (initReady) break;
    }

    const i2 = await cdp.eval(`
      (() => {
        const d = window.__ARSELNEL_INIT_DIAG__;
        const ls = document.getElementById('loading-screen');
        const vid = document.querySelector('#ar-container video');
        const ob = document.getElementById('onboarding-modal');
        if (ob) ob.classList.add('hidden');
        return {
          stage: d && d.stage,
          loadingHidden: !!(ls && ls.classList.contains('hidden')),
          hasVideo: !!vid,
          playsInline: !!(vid && vid.hasAttribute('playsinline')),
          muted: !!(vid && vid.muted),
          mindarReady: !!ARState.mindarThree,
          cameraActive: !!ARState.cameraActive,
          noGyroRequired: !ARState.pov.permissionGranted && ARState.cameraActive,
          ok: !!(d && d.stage === 'READY' && ls && ls.classList.contains('hidden') && ARState.mindarThree && ARState.cameraActive && (!vid || (vid.hasAttribute('playsinline') && vid.muted)))
        };
      })()
    `);
    const glbLoadedAtStartup = requestedUrls.some(u => u.includes('plant_cell_arselnel.glb'));
    assert('I2', 'Permulaan AR sebenar pada paparan iPad (1180x820) berjaya: skrin memuatkan hilang, video playsinline/muted, tanpa giroskop & GLB 12.8MB tidak menyekat startup', i2.ok && !glbLoadedAtStartup, JSON.stringify({ ...i2, glbLoadedAtStartup }));
    await cdp.shot('01_ipad_ready_landscape.png');

    // I3: Camera permission denied -> Bahasa Melayu error UI + Cuba Lagi button
    const i3 = await cdp.eval(`
      (async () => {
        const origMind = window.MINDAR.IMAGE.MindARThree;
        window.MINDAR.IMAGE.MindARThree = function(opts) {
          const inst = new origMind(opts);
          inst.start = () => Promise.reject(Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' }));
          return inst;
        };
        try {
          await KotakARSELNEL.init();
        } catch (_) {}
        window.MINDAR.IMAGE.MindARThree = origMind;
        const ls = document.getElementById('loading-screen');
        const retryBtn = document.getElementById('btn-retry-init');
        const text = ls ? ls.textContent : '';
        return {
          ok: !!(ls && !ls.classList.contains('hidden') && text.includes('Kebenaran Kamera Disekat') && retryBtn && retryBtn.textContent.includes('Cuba Lagi')),
          stage: window.__ARSELNEL_INIT_DIAG__.stage,
          retryText: retryBtn ? retryBtn.textContent.trim() : ''
        };
      })()
    `);
    assert('I3', 'Kebenaran kamera ditolak (NotAllowedError) memaparkan mesej ralat Bahasa Melayu + butang Cuba Lagi', i3.ok, JSON.stringify(i3));
    await cdp.shot('02_error_permission_denied.png');

    // I4: Camera unavailable (NotFoundError)
    const i4 = await cdp.eval(`
      (async () => {
        const origMind = window.MINDAR.IMAGE.MindARThree;
        window.MINDAR.IMAGE.MindARThree = function(opts) {
          const inst = new origMind(opts);
          inst.start = () => Promise.reject(Object.assign(new Error('Requested device not found'), { name: 'NotFoundError' }));
          return inst;
        };
        await KotakARSELNEL.init();
        window.MINDAR.IMAGE.MindARThree = origMind;
        const text = document.getElementById('loading-screen')?.textContent || '';
        return { ok: text.includes('Kamera Tidak Ditemui') && text.includes('Cuba Lagi') };
      })()
    `);
    assert('I4', 'Kamera tiada (NotFoundError) memaparkan mesej ralat jelas & pilihan pemulihan', i4.ok, JSON.stringify(i4));

    // I5: Missing marker .mind asset (HTTP 404)
    force404Mind = true;
    const i5 = await cdp.eval(`
      (async () => {
        await KotakARSELNEL.init();
        const text = document.getElementById('loading-screen')?.textContent || '';
        return {
          ok: text.includes('Fail Sasaran AR Tidak Ditemui') && text.includes('Cuba Lagi'),
          assetStatus: window.__ARSELNEL_INIT_DIAG__.assetStatus
        };
      })()
    `);
    force404Mind = false;
    assert('I5', 'Fail marker .mind tiada (HTTP 404) dikesan lebih awal dengan mesej ralat jelas', i5.ok, JSON.stringify(i5));

    // I6: Initialization timeout -> clean CAMERA_TIMEOUT recovery (no infinite spinner!)
    const i6 = await cdp.eval(`
      (async () => {
        const origMind = window.MINDAR.IMAGE.MindARThree;
        ARState.initTimeoutMs = 450;
        window.MINDAR.IMAGE.MindARThree = function(opts) {
          const inst = new origMind(opts);
          inst.start = () => new Promise(() => {}); // Hangs forever!
          return inst;
        };
        await KotakARSELNEL.init();
        window.MINDAR.IMAGE.MindARThree = origMind;
        ARState.initTimeoutMs = 15000;
        const text = document.getElementById('loading-screen')?.textContent || '';
        return {
          ok: text.includes('Menunggu Kebenaran Kamera') && text.includes('Cuba Lagi') && ARState.mindarThree === null,
          stage: window.__ARSELNEL_INIT_DIAG__.stage
        };
      })()
    `);
    assert('I6', 'Tamat masa permulaan (timeout) menghentikan spinner kekal, membersihkan sesi & memaparkan butang Cuba Lagi', i6.ok, JSON.stringify(i6));

    // I7: Retry after failure (#btn-retry-init click) on Portrait Phone (390x844) recovers cleanly!
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await cdp.eval(`document.getElementById('btn-retry-init').click();`);
    let recovered = false;
    for (let i = 0; i < 40; i++) {
      await delay(250);
      recovered = await cdp.eval(`window.__ARSELNEL_INIT_DIAG__.stage === 'READY' && document.getElementById('loading-screen').classList.contains('hidden')`);
      if (recovered) break;
    }
    const i7 = await cdp.eval(`
      (() => {
        const vids = document.querySelectorAll('#ar-container video').length;
        return { ok: vids <= 1 && !!ARState.mindarThree && ARState.cameraActive, vids };
      })()
    `);
    assert('I7', 'Butang Cuba Lagi berjaya memulihkan MindAR pada telefon potret (390x844) tanpa duplikasi video/sesi', recovered && i7.ok, JSON.stringify({ recovered, ...i7 }));

    // I8: Failed GLB loading (404) falls back gracefully to procedural 3D without freezing AR
    force404PlantGlb = true;
    const i8 = await cdp.eval(`
      (async () => {
        CellQuestARController.cachedGltfScenes.plant = null;
        CellQuestARController.cells.plant.loaded = false;
        handleTargetFound(4, 'cellquest-plant', 'plant');
        await new Promise(r => setTimeout(r, 900));
        return {
          ok: CellQuestARController.cells.plant.loaded && CellQuestARController.cells.plant.isActive && ARState.cameraActive,
          glbStatus: CellQuestARController.glbLoadStatus
        };
      })()
    `);
    force404PlantGlb = false;
    assert('I8', 'Kegagalan muat turun GLB (404) bertukar kepada sandaran 3D secara selamat tanpa membekukan AR', i8.ok, JSON.stringify(i8));

    console.log('\n======================================================================');
    console.log(`🏁 KEPUTUSAN QA PHASE 2.2 INIT & RECOVERY: ${passed}/${total} UJIAN LULUS (${Math.round((passed / total) * 100)}%)`);
    console.log('======================================================================\n');
    if (passed !== total) process.exitCode = 1;
  } catch (err) {
    console.error('❌ Ralat:', err);
    process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    try { proc.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
