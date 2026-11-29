/**
 * ARSELNEL QA (Phase 2.3): Responsive 3D Model Fitting, Balanced Lighting & Zero-Overlap UI Suite
 * Tests all 6 required viewports: 390x844, 844x390, 768x1024, 1024x768, 1280x800, 1920x1080.
 * Verifies actual projected 3D model bounding box inside usable AR area, zero header/toolbar overlap,
 * balanced scene lighting + ACESFilmicToneMapping, and preservation of user rotation/zoom on resize.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9251;
const CDP_PORT = 9351;
const ROOT_DIR = path.resolve(__dirname, '..');
const SHOT_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb/scratch/phase23_verify';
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

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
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

const VIEWPORTS = [
  { name: '390x844', w: 390, h: 844, mobile: true, shot: '01_iphone_portrait_390x844.png' },
  { name: '844x390', w: 844, h: 390, mobile: true },
  { name: '768x1024', w: 768, h: 1024, mobile: true },
  { name: '1024x768', w: 1024, h: 768, mobile: true, shot: '02_ipad_landscape_1024x768.png' },
  { name: '1280x800', w: 1280, h: 800, mobile: false },
  { name: '1920x1080', w: 1920, h: 1080, mobile: false, shot: '03_desktop_1920x1080.png' }
];

(async () => {
  console.log('\n======================================================================');
  console.log('📐 ARSELNEL QA (PHASE 2.3): RESPONSIVE 3D FIT, LIGHTING & ZERO OVERLAP');
  console.log('======================================================================\n');

  let passed = 0, total = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) { passed++; console.log(`  [${code}] ✅ PASS - ${name}`); }
    else { console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`); }
  }

  const server = await startServer();
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p23-'));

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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 768, deviceScaleFactor: 1, mobile: true });

    for (let i = 0; i < 45; i++) {
      await delay(250);
      const ready = await cdp.eval(`typeof window.ARState !== 'undefined' && window.__ARSELNEL_INIT_DIAG__ && window.__ARSELNEL_INIT_DIAG__.stage === 'READY'`);
      if (ready) break;
    }

    // Dismiss onboarding & guided tour cleanly, scan Plant Cell, lock POV
    await cdp.eval(`
      (() => {
        try {
          localStorage.setItem('arselnel_onboarding_completed', 'true');
          localStorage.setItem('arselnel_tour_kotak_arselnel', JSON.stringify({ completed: true, dontShowAgain: true }));
        } catch (_) {}
        if (window.ArselnelTour && typeof window.ArselnelTour.endTour === 'function') {
          try { window.ArselnelTour.endTour(true); } catch (_) {}
        }
        document.querySelectorAll('.guided-tour-spotlight-overlay, .guided-tour-tooltip, #onboarding-backdrop, .arselnel-tour-overlay, .arselnel-tour-tooltip').forEach(el => el.remove());
        const ls = document.getElementById('loading-screen');
        if (ls) ls.classList.add('hidden');
        handleTargetFound(4, 'cellquest-plant', 'plant');
      })()
    `);

    let loaded = false;
    for (let i = 0; i < 45; i++) {
      await delay(250);
      loaded = await cdp.eval(`!!CellQuestARController.hasLoadedPlant`);
      if (loaded) break;
    }

    // Activate POV Lock & tilt model slightly so top organelles are clearly visible
    await cdp.eval(`
      applySimAngles(0, 0);
      document.getElementById('cq-btn-pov').click();
      CellQuestARController.cells.plant.rotation.x = 0.55;
      CellQuestARController.updateModelsLayout();
    `);

    // L1: Verify balanced lighting & ACESFilmicToneMapping (no per-cell duplicated lights!)
    const l1 = await cdp.eval(`
      (() => {
        const countLights = (grp) => {
          let n = 0;
          if (grp) grp.traverse(o => { if (o.isLight) n++; });
          return n;
        };
        const animalLights = countLights(CellQuestARController.cells.animal.rootGroup);
        const plantLights = countLights(CellQuestARController.cells.plant.rootGroup);
        const r = ARState.renderer;
        return {
          ok: animalLights === 0 && plantLights === 0 && r && r.toneMapping === THREE.ACESFilmicToneMapping && r.toneMappingExposure <= 1.0,
          animalLights, plantLights, toneMapping: r ? r.toneMapping : null, exposure: r ? r.toneMappingExposure : null
        };
      })()
    `);
    assert('L1', 'Pencahayaan seimbang (0 lampu duplikasi per-sel) + ACESFilmicToneMapping (exposure <= 1.0)', l1.ok, JSON.stringify(l1));

    // Check all 6 viewports for ZERO UI overlap and full 3D model containment
    for (const vp of VIEWPORTS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.mobile });
      await cdp.eval(`
        (() => {
          if (ARState.camera) {
            ARState.camera.aspect = ${vp.w} / ${vp.h};
            ARState.camera.updateProjectionMatrix();
          }
          if (ARState.renderer) ARState.renderer.setSize(${vp.w}, ${vp.h});
          window.dispatchEvent(new Event('resize'));
          CellQuestARController.updateResponsiveFit();
          if (ARState.renderer && ARState.scene && ARState.camera) {
            ARState.renderer.render(ARState.scene, ARState.camera);
          }
        })()
      `);
      await delay(150);

      const res = await cdp.eval(`
        (() => {
          const vw = window.innerWidth, vh = window.innerHeight;
          const ids = ['cq-hud-btn-back', 'cq-hud-cell-name', 'cq-tracking-status', 'cq-btn-pov', 'cq-btn-toggle-cam'];
          const rects = [];
          ids.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden') return;
            const target = (id === 'cq-hud-cell-name' && el.closest('.cq-hud-badge')) ? el.closest('.cq-hud-badge') : el;
            const r = target.getBoundingClientRect();
            if (r.width > 1 && r.height > 1) rects.push({ id, left: r.left, right: r.right, top: r.top, bottom: r.bottom });
          });

          const overlaps = [];
          for (let i = 0; i < rects.length; i++) {
            for (let j = i + 1; j < rects.length; j++) {
              const a = rects[i], b = rects[j];
              const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (ox > 2 && oy > 2) overlaps.push(a.id + '<->' + b.id);
            }
          }

          const headerRect = document.querySelector('.cq-hud-header')?.getBoundingClientRect();
          const barEl = document.getElementById('ar-multi-panel-bar');
          const barRect = (barEl && !barEl.classList.contains('hidden')) ? barEl.getBoundingClientRect() : null;
          const headerBarOverlap = !!(headerRect && barRect && (headerRect.bottom > barRect.top + 2));

          // Project all 8 corners of the ACTUAL visible Plant Cell fitGroup bounding box to screen pixels
          ARState.scene.updateMatrixWorld(true);
          ARState.camera.updateMatrixWorld(true);
          const targetObj = CellQuestARController.cells.plant.fitGroup || CellQuestARController.cells.plant.modelHolder;
          const box = new THREE.Box3().setFromObject(targetObj);
          const topHudHidden = !document.querySelector('.ar-top-hud') || getComputedStyle(document.querySelector('.ar-top-hud')).display === 'none';
          const corners = [
            new THREE.Vector3(box.min.x, box.min.y, box.min.z),
            new THREE.Vector3(box.min.x, box.min.y, box.max.z),
            new THREE.Vector3(box.min.x, box.max.y, box.min.z),
            new THREE.Vector3(box.min.x, box.max.y, box.max.z),
            new THREE.Vector3(box.max.x, box.min.y, box.min.z),
            new THREE.Vector3(box.max.x, box.min.y, box.max.z),
            new THREE.Vector3(box.max.x, box.max.y, box.min.z),
            new THREE.Vector3(box.max.x, box.max.y, box.max.z)
          ];
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          corners.forEach(c => {
            const p = c.project(ARState.camera);
            const sx = ((p.x + 1) / 2) * vw;
            const sy = ((1 - p.y) / 2) * vh;
            if (sx < minX) minX = sx;
            if (sx > maxX) maxX = sx;
            if (sy < minY) minY = sy;
            if (sy > maxY) maxY = sy;
          });
          const modelFitsViewport = (minX >= -12 && maxX <= vw + 12 && minY >= 40 && maxY <= vh + 8);
          const noHOverflow = document.documentElement.scrollWidth <= vw + 2;

          return {
            ok: overlaps.length === 0 && !headerBarOverlap && topHudHidden && modelFitsViewport && noHOverflow,
            overlaps,
            headerBarOverlap,
            topHudHidden,
            headerBottom: headerRect ? Math.round(headerRect.bottom) : 0,
            barTop: barRect ? Math.round(barRect.top) : 0,
            modelBoxPx: { minX: Math.round(minX), maxX: Math.round(maxX), minY: Math.round(minY), maxY: Math.round(maxY) },
            modelFitsViewport,
            noHOverflow
          };
        })()
      `);
      assert(`VP-${vp.name}`, `Paparan ${vp.name}: 0 pertindihan HUD/Bar & model 3D muat penuh dalam viewport`, res.ok, JSON.stringify(res));
      if (vp.shot) await cdp.shot(vp.shot);
    }

    // R1: Verify manual user rotation & zoom are preserved across viewport resize
    const r1 = await cdp.eval(`
      (() => {
        const p = CellQuestARController.cells.plant;
        p.rotation.y = 0.72;
        p.scale = 1.25;
        CellQuestARController.updateModelsLayout();
        CellQuestARController.updateResponsiveFit();
        return {
          ok: Math.abs(p.rotation.y - 0.72) < 0.001 && Math.abs(p.scale - 1.25) < 0.001,
          rotY: p.rotation.y, scale: p.scale
        };
      })()
    `);
    assert('R1', 'Putaran & zum manual pengguna dikekalkan (tidak diset semula) semasa saiz semula responsif', r1.ok, JSON.stringify(r1));

    console.log('\n======================================================================');
    console.log(`🏁 KEPUTUSAN QA PHASE 2.3 RESPONSIVE AR & UI: ${passed}/${total} UJIAN LULUS (${Math.round((passed / total) * 100)}%)`);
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
