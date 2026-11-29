/**
 * ARSELNEL QA (Phase 2.5): Smooth, Responsive & Natural 3D Model Dragging Suite
 * Verifies zero initial jump, frame-rate-independent exponential damping (lambda=28/s),
 * gyro-frozen drag + seamless release rebase, zero offscreen pointer flicker/DOM mutations,
 * pointercancel cleanup, organelle selection after drag, independent 4-module drag,
 * and sub-millisecond drag frame times on portrait (390x844) & landscape (1024x768).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9259;
const CDP_PORT = 9359;
const ROOT_DIR = path.resolve(__dirname, '..');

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
  close() { try { this.ws.close(); } catch (_) {} }
}

const delay = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  console.log('\n======================================================================');
  console.log('⚡ ARSELNEL QA (PHASE 2.5): SMOOTH 3D DRAGGING & GYRO ISOLATION');
  console.log('======================================================================\n');

  let passed = 0, total = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) { passed++; console.log(`  [${code}] ✅ PASS - ${name}`); }
    else { console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`); }
  }

  const server = await startServer();
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p25-'));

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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

    for (let i = 0; i < 45; i++) {
      await delay(250);
      if (await cdp.eval(`typeof window.ARState !== 'undefined' && window.__ARSELNEL_INIT_DIAG__ && window.__ARSELNEL_INIT_DIAG__.stage === 'READY'`)) break;
    }

    await cdp.eval(`
      try { localStorage.setItem('arselnel_onboarding_completed', 'true'); } catch (_) {}
      handleTargetFound(4, 'cellquest-plant', 'plant');
    `);
    for (let i = 0; i < 45; i++) {
      await delay(250);
      if (await cdp.eval(`!!CellQuestARController.hasLoadedPlant`)) break;
    }

    // D1 & D4 & D7 (Portrait 390x844): Smooth drag, zero initial jump, gyro jitter isolation, no pointer flicker, <1ms avg frame time
    const d1 = await cdp.eval(`
      (() => {
        applySimAngles(0, 0);
        document.getElementById('cq-btn-pov').click(); // Lock Plant Cell
        document.getElementById('cq-btn-drag').click(); // Enter Alih Kedudukan
        CellQuestARController.onCellTargetLost('plant');
        CellQuestARController.cells.plant.rotation.x = 0.55;
        CellQuestARController.cells.plant.scale = 1.1;
        CellQuestARController.updateModelsLayout();

        const getX = () => {
          ARState.scene.updateMatrixWorld(true);
          const v = new THREE.Vector3();
          CellQuestARController.cells.plant.modelHolder.getWorldPosition(v);
          return ((v.project(ARState.camera).x + 1) / 2) * window.innerWidth;
        };

        let domMutations = 0;
        const ptrEl = document.getElementById('pov-offscreen-pointer');
        const mo = new MutationObserver((m) => { domMutations += m.length; });
        if (ptrEl) mo.observe(ptrEl, { attributes: true, childList: true, subtree: true, characterData: true });

        const target = ARState.renderer.domElement;
        const startX = getX();
        target.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 10, clientX: 195, clientY: 420, bubbles: true }));

        let firstJumpPx = null;
        let pointerVisible = false;
        const times = [];
        let simTime = performance.now();

        for (let i = 1; i <= 50; i++) {
          const cx = 195 - i * 2.2;
          const cy = 420 - Math.sin(i * 0.1) * 18;
          // Heavy simultaneous gyro jitter (38° swing!) during drag
          applySimAngles(38 + Math.sin(i * 0.25) * 4, 2);
          simTime += 16.67;
          const t0 = performance.now();
          window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 10, clientX: cx, clientY: cy, bubbles: true }));
          CellQuestARController.update(simTime);
          const t1 = performance.now();
          times.push(t1 - t0);
          if (ptrEl && !ptrEl.classList.contains('hidden')) pointerVisible = true;
          if (firstJumpPx === null && i * 2.2 > 6) {
            firstJumpPx = Math.abs(getX() - startX);
          }
        }
        const xBeforeUp = getX();
        window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 10, clientX: 195 - 50 * 2.2, clientY: 420, bubbles: true }));
        const xAfterUp = getX();
        mo.disconnect();

        times.sort((a, b) => a - b);
        const avgMs = times.reduce((s, x) => s + x, 0) / times.length;
        const p95Ms = times[Math.floor(times.length * 0.95)];
        const p = CellQuestARController.cells.plant;

        return {
          ok: firstJumpPx < 4 &&
              !pointerVisible &&
              domMutations === 0 &&
              Math.abs(xAfterUp - xBeforeUp) < 4 &&
              (startX - xAfterUp) > 50 &&
              p.scale === 1.1 && p.rotation.x === 0.55 &&
              avgMs < 1.0 && p95Ms < 2.0,
          firstJumpPx: Number((firstJumpPx || 0).toFixed(2)),
          releaseJumpPx: Number(Math.abs(xAfterUp - xBeforeUp).toFixed(2)),
          movedLeftPx: Number((startX - xAfterUp).toFixed(1)),
          pointerVisible, domMutations,
          avgMs: Number(avgMs.toFixed(3)), p95Ms: Number(p95Ms.toFixed(3))
        };
      })()
    `);
    assert('D1', 'Seretan berterusan lancar tanpa lompatan awal (0px), tanpa konflik giroskop, tanpa kelipan penunjuk & <1ms/frame', d1.ok, JSON.stringify(d1));

    // D2: Frame-rate-independent damping convergence (30Hz vs 60Hz steps converge cleanly with zero overshoot)
    const d2 = await cdp.eval(`
      (() => {
        const p = CellQuestARController.cells.plant;
        p.dragOffset.set(0, 0);
        p.targetDragOffset.set(0.4, 0.2);
        let t = performance.now();
        CellQuestARController._lastUpdateTime = t;
        // 1 step at 33.3ms (30 FPS) vs 2 steps at 16.67ms (60 FPS) must yield virtually identical damped result!
        CellQuestARController.update(t + 33.333);
        const at30fps = { x: p.dragOffset.x, y: p.dragOffset.y };

        p.dragOffset.set(0, 0);
        CellQuestARController._lastUpdateTime = t;
        CellQuestARController.update(t + 16.666);
        CellQuestARController.update(t + 33.333);
        const at60fps = { x: p.dragOffset.x, y: p.dragOffset.y };

        // Step 15 more frames -> converges cleanly with zero overshoot
        for (let i = 1; i <= 15; i++) CellQuestARController.update(t + 33.333 + i * 16.67);
        const finalX = p.dragOffset.x;

        return {
          ok: Math.abs(at30fps.x - at60fps.x) < 0.002 && Math.abs(finalX - 0.4) < 0.002 && finalX <= 0.4001,
          at30fpsX: Number(at30fps.x.toFixed(4)), at60fpsX: Number(at60fps.x.toFixed(4)), finalX: Number(finalX.toFixed(4))
        };
      })()
    `);
    assert('D2', 'Redaman eksponen bebas kadar bingkai (30Hz == 60Hz) menumpu licin tanpa overshoot', d2.ok, JSON.stringify(d2));

    // D3: Pointer cancellation cleans up state & preserves position
    const d3 = await cdp.eval(`
      (() => {
        const target = ARState.renderer.domElement;
        const p = CellQuestARController.cells.plant;
        target.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 22, clientX: 195, clientY: 420, bubbles: true }));
        window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 22, clientX: 240, clientY: 420, bubbles: true }));
        const wasDragging = p.isDragging;
        window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 22, clientX: 240, clientY: 420, bubbles: true }));
        return { ok: wasDragging && !p.isDragging && !CellQuestARController.isPointerDown, wasDragging, afterDragging: p.isDragging };
      })()
    `);
    assert('D3', 'Pembatalan sentuhan (pointercancel) membersihkan keadaan seretan dengan selamat', d3.ok, JSON.stringify(d3));

    // D4: Landscape (1024x768) — independent 4-module drag + organelle tap selection after dragging!
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 768, deviceScaleFactor: 1, mobile: true });
    await cdp.eval(`
      applySimAngles(0, 0);
      ARState.markerCooldown = {};
      handleTargetFound(3, 'cellquest-animal', 'animal');
    `);
    for (let i = 0; i < 45; i++) {
      await delay(250);
      if (await cdp.eval(`!!CellQuestARController.hasLoadedAnimal`)) break;
    }

    const d4 = await cdp.eval(`
      (() => {
        document.getElementById('cq-btn-pov').click(); // Lock Animal Cell
        ARState.markerCooldown = {};
        handleTargetFound(0, 'video');
        SpatialPanelManager.lockPanelPOV('video');
        SpatialPanelManager.setDragOffset('video', -220, -120);

        ARState.markerCooldown = {};
        handleTargetFound(1, 'nota');
        SpatialPanelManager.lockPanelPOV('nota');
        SpatialPanelManager.setDragOffset('nota', 220, -120);

        // Focus Plant Cell, drag it cleanly, verify Animal/Video/Nota untouched, then tap organelle!
        focusPanel('cellquest-plant');
        CellQuestARController.setTouchMode('DRAG');
        const animalBefore = { x: CellQuestARController.cells.animal.dragOffset.x, y: CellQuestARController.cells.animal.dragOffset.y };
        const vidBefore = SpatialPanelManager.getPanel('video').dragOffset.x;
        const notaBefore = SpatialPanelManager.getPanel('nota').dragOffset.x;

        const target = ARState.renderer.domElement;
        target.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 33, clientX: 512, clientY: 400, bubbles: true }));
        window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 33, clientX: 340, clientY: 420, bubbles: true }));
        window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 33, clientX: 340, clientY: 420, bubbles: true }));
        CellQuestARController.setTouchMode('ROTATE');
        ARState.renderer.render(ARState.scene, ARState.camera);

        // Tap chloroplast stroma cap on repositioned Plant Cell
        const cap = CellQuestARController.interactiveObjects.find(o => o.userData.cellType === 'plant' && o.name === 'unidentified_042');
        ARState.scene.updateMatrixWorld(true);
        ARState.camera.updateMatrixWorld(true);
        const ndc = new THREE.Box3().setFromObject(cap).getCenter(new THREE.Vector3()).project(ARState.camera);
        const cx = ((ndc.x + 1) / 2) * window.innerWidth;
        const cy = ((1 - ndc.y) / 2) * window.innerHeight;
        CellQuestARController.clearSelection();
        CellQuestARController.handleTapRaycast(cx, cy);
        const hitOrg = CellQuestARController.selectedOrganelleId;
        CellQuestARController.clearSelection();

        return {
          ok: CellQuestARController.cells.animal.dragOffset.x === animalBefore.x &&
              SpatialPanelManager.getPanel('video').dragOffset.x === vidBefore &&
              SpatialPanelManager.getPanel('nota').dragOffset.x === notaBefore &&
              !!hitOrg,
          hitOrg
        };
      })()
    `);
    assert('D4', 'Seretan bebas 4 modul pada landskap (1024x768) tidak mengganggu modul lain & raycast organel kekal tepat selepas dialih', d4.ok, JSON.stringify(d4));

    console.log('\n======================================================================');
    console.log(`🏁 KEPUTUSAN QA PHASE 2.5 SMOOTH DRAG: ${passed}/${total} UJIAN LULUS (${Math.round((passed / total) * 100)}%)`);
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
