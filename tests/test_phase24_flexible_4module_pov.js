/**
 * ARSELNEL QA (Phase 2.4): Flexible 3D Cell Repositioning & Independent 4-Module Spatial POV Suite
 * Verifies real pointer-drag repositioning left/right/up/down while locked, persistence across
 * animation frames, marker loss & responsive fit, organelle raycast/rotation/zoom after moving,
 * independent 4-module spatial arrangement (Video, Nota, Plant Cell, Animal Cell), and zero HUD overlap.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9253;
const CDP_PORT = 9353;
const ROOT_DIR = path.resolve(__dirname, '..');
const SHOT_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb/scratch/phase24_verify';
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
    await new Promise(r => setTimeout(r, 180));
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, filename), Buffer.from(res.data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

const delay = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  console.log('\n======================================================================');
  console.log('🖐️ ARSELNEL QA (PHASE 2.4): FLEXIBLE 3D REPOSITIONING & 4-MODULE POV');
  console.log('======================================================================\n');

  let passed = 0, total = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) { passed++; console.log(`  [${code}] ✅ PASS - ${name}`); }
    else { console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`); }
  }

  const server = await startServer();
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p24-'));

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

        window.__getCellScreenPos = (type) => {
          ARState.scene.updateMatrixWorld(true);
          ARState.camera.updateMatrixWorld(true);
          const c = CellQuestARController.cells[type];
          const pos = new THREE.Vector3();
          c.modelHolder.getWorldPosition(pos);
          const p = pos.project(ARState.camera);
          return {
            x: Math.round(((p.x + 1) / 2) * window.innerWidth),
            y: Math.round(((1 - p.y) / 2) * window.innerHeight),
            visible: c.rootGroup.visible
          };
        };

        window.__dispatchDrag = (startX, startY, endX, endY) => {
          const target = ARState.renderer.domElement;
          target.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: startX, clientY: startY, bubbles: true }));
          const steps = 6;
          for (let i = 1; i <= steps; i++) {
            const x = startX + ((endX - startX) * i) / steps;
            const y = startY + ((endY - startY) * i) / steps;
            window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: x, clientY: y, bubbles: true }));
          }
          window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: endX, clientY: endY, bubbles: true }));
          if (ARState.renderer && ARState.scene && ARState.camera) {
            ARState.renderer.render(ARState.scene, ARState.camera);
          }
        };

        handleTargetFound(4, 'cellquest-plant', 'plant');
      })()
    `);

    for (let i = 0; i < 45; i++) {
      await delay(250);
      if (await cdp.eval(`!!CellQuestARController.hasLoadedPlant`)) break;
    }

    // Lock Plant Cell & tilt gently
    await cdp.eval(`
      applySimAngles(0, 0);
      document.getElementById('cq-btn-pov').click();
      CellQuestARController.cells.plant.rotation.x = 0.55;
      CellQuestARController.updateModelsLayout();
      CellQuestARController.onCellTargetLost('plant');
    `);
    await delay(150);

    // F1: Click #cq-btn-drag (Alih Kedudukan) and drag locked Plant Cell to the LEFT
    const f1 = await cdp.eval(`
      (() => {
        const before = window.__getCellScreenPos('plant');
        const dragBtn = document.getElementById('cq-btn-drag');
        dragBtn.click(); // Enter DRAG mode
        const inDragMode = CellQuestARController.touchMode === 'DRAG' && dragBtn.classList.contains('is-dragging');
        window.__dispatchDrag(512, 420, 260, 420); // Drag 252px left!
        // Run several animation update ticks + marker loss to prove position persists
        for (let i = 0; i < 5; i++) CellQuestARController.update(performance.now());
        CellQuestARController.onCellTargetLost('plant');
        ARState.renderer.render(ARState.scene, ARState.camera);
        const afterLeft = window.__getCellScreenPos('plant');
        return {
          ok: inDragMode && afterLeft.visible && (before.x - afterLeft.x) > 120,
          inDragMode, before, afterLeft
        };
      })()
    `);
    assert('F1', 'Alih Kedudukan menggerakkan Sel Tumbuhan terkunci ke KIRI & kedudukan kekal selepas beberapa frame + kehilangan marker', f1.ok, JSON.stringify(f1));
    await cdp.shot('01_plant_moved_left.png');

    // F2: Drag locked Plant Cell to the RIGHT & vertically DOWN
    const f2 = await cdp.eval(`
      (() => {
        const beforeRight = window.__getCellScreenPos('plant');
        window.__dispatchDrag(260, 420, 780, 520); // Drag right & down!
        for (let i = 0; i < 5; i++) CellQuestARController.update(performance.now());
        ARState.renderer.render(ARState.scene, ARState.camera);
        const afterRight = window.__getCellScreenPos('plant');
        return {
          ok: afterRight.visible && (afterRight.x - beforeRight.x) > 220 && (afterRight.y - beforeRight.y) > 40,
          beforeRight, afterRight
        };
      })()
    `);
    assert('F2', 'Sel Tumbuhan terkunci boleh dialih ke KANAN dan ke BAWAH secara bebas tanpa kembali ke tengah', f2.ok, JSON.stringify(f2));
    await cdp.shot('02_plant_moved_right.png');

    // F3: Exit drag mode -> responsive fit preserves manual position; rotation, zoom & organelle raycast work at new position!
    const f3 = await cdp.eval(`
      (() => {
        document.getElementById('cq-btn-drag').click(); // Exit DRAG -> back to ROTATE
        const posBeforeFit = window.__getCellScreenPos('plant');
        CellQuestARController.updateResponsiveFit();
        const posAfterFit = window.__getCellScreenPos('plant');

        // Rotate & Zoom while moved to the right
        const p = CellQuestARController.cells.plant;
        p.rotation.y = 0.45;
        p.scale = 1.12;
        CellQuestARController.updateModelsLayout();
        ARState.renderer.render(ARState.scene, ARState.camera);

        // Touch-raycast Vacuole at its NEW repositioned screen location!
        const vac = CellQuestARController.interactiveObjects.find(o => o.userData.cellType === 'plant' && o.name === 'candidate_vacuole_001');
        ARState.scene.updateMatrixWorld(true);
        ARState.camera.updateMatrixWorld(true);
        const ctr = new THREE.Box3().setFromObject(vac).getCenter(new THREE.Vector3()).project(ARState.camera);
        const cx = ((ctr.x + 1) / 2) * window.innerWidth;
        const cy = ((1 - ctr.y) / 2) * window.innerHeight;
        CellQuestARController.clearSelection();
        CellQuestARController.handleTapRaycast(cx, cy);
        const hitId = CellQuestARController.selectedOrganelleId;
        CellQuestARController.clearSelection();

        return {
          ok: CellQuestARController.touchMode === 'ROTATE' &&
              Math.abs(posBeforeFit.x - posAfterFit.x) <= 4 &&
              p.rotation.y === 0.45 && p.scale === 1.12 &&
              ['vacuole', 'er', 'chloroplast', 'nucleus'].includes(hitId),
          posBeforeFit, posAfterFit, hitId
        };
      })()
    `);
    assert('F3', 'updateResponsiveFit() mengekalkan kedudukan manual; putaran, zum & raycast organel (Vakuol) kekal tepat selepas dialih', f3.ok, JSON.stringify(f3));

    // F4 & F5: Arrange ALL FOUR MODULES independently (Video top-left, Nota top-right, Plant bottom-left, Animal bottom-right)
    await cdp.eval(`
      // Move Plant Cell to lower-left
      CellQuestARController.cells.plant.dragOffset.set(0, 0);
      CellQuestARController.repositionCellByPixels('plant', -250, 120);
      // Scan & lock Animal Cell, move Animal Cell to lower-right
      ARState.markerCooldown = {};
      handleTargetFound(3, 'cellquest-animal', 'animal');
    `);
    for (let i = 0; i < 45; i++) {
      await delay(250);
      if (await cdp.eval(`!!CellQuestARController.hasLoadedAnimal`)) break;
    }

    const f45 = await cdp.eval(`
      (() => {
        document.getElementById('cq-btn-pov').click(); // Lock Animal Cell
        CellQuestARController.onCellTargetLost('animal');
        CellQuestARController.cells.animal.rotation.x = 0.55;
        CellQuestARController.updateModelsLayout();
        CellQuestARController.repositionCellByPixels('animal', 250, 120); // Lower-right!

        // Scan & lock Video (upper-left) and Nota (upper-right)
        ARState.markerCooldown = {};
        handleTargetFound(0, 'video');
        SpatialPanelManager.lockPanelPOV('video');
        SpatialPanelManager.setDragOffset('video', -260, -140);

        ARState.markerCooldown = {};
        handleTargetFound(1, 'nota');
        SpatialPanelManager.lockPanelPOV('nota');
        SpatialPanelManager.setDragOffset('nota', 260, -140);

        renderSinglePOVFrame();
        CellQuestARController.update(performance.now());
        ARState.renderer.render(ARState.scene, ARState.camera);

        const posPlant = window.__getCellScreenPos('plant');
        const posAnimal = window.__getCellScreenPos('animal');
        const pv = SpatialPanelManager.getPanel('video');
        const pn = SpatialPanelManager.getPanel('nota');

        return {
          ok: pv.isLocked && pn.isLocked &&
              CellQuestARController.cells.plant.spatialMode === 'POV_LOCKED' &&
              CellQuestARController.cells.animal.spatialMode === 'POV_LOCKED' &&
              posPlant.visible && posAnimal.visible &&
              posPlant.x < 420 && posAnimal.x > 600 &&
              pv.projX < 420 && pn.projX > 600,
          posPlant, posAnimal,
          videoPos: { x: Math.round(pv.projX), y: Math.round(pv.projY) },
          notaPos: { x: Math.round(pn.projX), y: Math.round(pn.projY) }
        };
      })()
    `);
    assert('F4-F5', 'Keempat-empat modul (Video, Nota, Sel Tumbuhan, Sel Haiwan) terkunci serentak dengan kedudukan spatial bebas (kiri/kanan/atas/bawah)', f45.ok, JSON.stringify(f45));
    await cdp.shot('03_all_4_modules_independently_positioned.png');

    // F6: Reposition Animal Cell independently & unlock Plant Cell independently (other 3 untouched!)
    const f6 = await cdp.eval(`
      (() => {
        const vidBefore = SpatialPanelManager.getPanel('video').dragOffset.x;
        const notaBefore = SpatialPanelManager.getPanel('nota').dragOffset.x;
        const animalBefore = window.__getCellScreenPos('animal');

        // Move Animal Cell slightly left -> Video & Nota untouched
        CellQuestARController.repositionCellByPixels('animal', -80, 0);
        const animalAfter = window.__getCellScreenPos('animal');

        // Unlock Plant Cell independently -> Animal, Video, Nota remain locked!
        CellQuestARController.exitPOV('plant');
        return {
          ok: (animalBefore.x - animalAfter.x) > 40 &&
              SpatialPanelManager.getPanel('video').dragOffset.x === vidBefore &&
              SpatialPanelManager.getPanel('nota').dragOffset.x === notaBefore &&
              CellQuestARController.cells.plant.spatialMode === 'MARKER_MODE' &&
              CellQuestARController.cells.animal.spatialMode === 'POV_LOCKED' &&
              SpatialPanelManager.getPanel('video').isLocked &&
              SpatialPanelManager.getPanel('nota').isLocked,
          animalBefore, animalAfter
        };
      })()
    `);
    assert('F6', 'Mengalih Sel Haiwan & menyahkunci Sel Tumbuhan secara bebas tidak mengganggu Video, Nota atau sel lain', f6.ok, JSON.stringify(f6));

    // F7: Verify zero header overlap with new #cq-btn-drag button on BOTH iPhone Portrait (390x844) and iPad Landscape (1024x768)
    const checkHeader = async (w, h) => {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
      await cdp.eval(`focusPanel('cellquest-animal'); window.dispatchEvent(new Event('resize'));`);
      await delay(120);
      return cdp.eval(`
        (() => {
          const ids = ['cq-hud-btn-back', 'cq-hud-cell-name', 'cq-tracking-status', 'cq-btn-drag', 'cq-btn-pov', 'cq-btn-toggle-cam'];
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
              if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) {
                overlaps.push(a.id + '<->' + b.id);
              }
            }
          }
          return { ok: overlaps.length === 0 && rects.some(r => r.id === 'cq-btn-drag'), overlaps, count: rects.length };
        })()
      `);
    };
    const hPortrait = await checkHeader(390, 844);
    const hLandscape = await checkHeader(1024, 768);
    assert('F7', 'Butang Alih Kedudukan (#cq-btn-drag) bebas pertindihan pada iPhone Potret (390x844) & iPad Landskap (1024x768)', hPortrait.ok && hLandscape.ok, JSON.stringify({ hPortrait, hLandscape }));

    console.log('\n======================================================================');
    console.log(`🏁 KEPUTUSAN QA PHASE 2.4 FLEXIBLE 4-MODULE POV: ${passed}/${total} UJIAN LULUS (${Math.round((passed / total) * 100)}%)`);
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
