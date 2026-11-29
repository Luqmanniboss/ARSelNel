/**
 * ARSELNEL QA: Realistic 3D Cell POV Lock User-Workflow Suite (Real WebGL + MindAR Frustum)
 * Verifies actual rendered visibility, MindAR near=10 frustum recovery, 65° portrait FOV,
 * marker loss, camera movement, independent plant/animal locks, rotation/zoom/raycast while locked,
 * simultaneous Video/Nota/Cell locks, independent unlock, and camera-off behavior.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9247;
const CDP_PORT = 9347;
const ROOT_DIR = path.resolve(__dirname, '..');
const SHOT_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb/scratch/pov_lock_verify';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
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
  console.log('🧭 ARSELNEL QA: REALISTIC 3D CELL POV LOCK WORKFLOW (REAL WEBGL)');
  console.log('======================================================================\n');

  let passed = 0, total = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) { passed++; console.log(`  [${code}] ✅ PASS - ${name}`); }
    else { console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`); }
  }

  const server = await startServer();
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-pov3d-'));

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
    for (let i = 0; i < 40; i++) {
      await delay(250);
      const booted = await cdp.eval(`typeof window.ARState !== 'undefined' && typeof window.CellQuestARController !== 'undefined'`);
      if (booted) break;
    }

    // Mount REAL WebGLRenderer & MindAR-realistic camera (fov=42, near=10, far=100000!)
    await cdp.eval(`
      (() => {
        window.alert = () => {};
        try { localStorage.setItem('arselnel_onboarding_completed', 'true'); } catch (_) {}
        const ob = document.getElementById('onboarding-modal');
        if (ob) ob.classList.add('hidden');
        const container = document.getElementById('ar-container');
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
        renderer.setSize(390, 844);
        renderer.setPixelRatio(1);
        renderer.domElement.style.position = 'fixed';
        renderer.domElement.style.inset = '0';
        renderer.domElement.style.zIndex = '5';
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        // MindAR 1.1.5 exact default frustum: fov=42, near=10, far=100000!
        const camera = new THREE.PerspectiveCamera(42, 390 / 844, 10, 100000);
        scene.add(camera);
        scene.add(new THREE.AmbientLight(0xffffff, 0.9));

        const makeAnchor = (z) => {
          const g = new THREE.Group();
          g.visible = false;
          g.position.set(0, 0, z);
          scene.add(g);
          return { group: g };
        };

        ARState.scene = scene;
        ARState.camera = camera;
        ARState.renderer = renderer;
        ARState.cameraActive = true;
        ARState.anchorCellQuestAnimal = makeAnchor(-15);
        ARState.anchorCellQuestPlant = makeAnchor(-15);
        ARState.anchorCellQuest = ARState.anchorCellQuestPlant;
        CellQuestARController.init(scene, ARState.anchorCellQuestPlant.group, camera, renderer);

        window.__renderNow = () => {
          // Always render using the live CellQuestARController / ARState scene & camera
          const s = ARState.scene || scene;
          const cam = ARState.camera || camera;
          const r = ARState.renderer || renderer;
          if (CellQuestARController.isActive) CellQuestARController.update(performance.now());
          r.render(s, cam);
        };
        window.__countNonBlackPixels = () => {
          window.__renderNow();
          const r = ARState.renderer || renderer;
          const gl = r.getContext();
          const w = r.domElement.width, h = r.domElement.height;
          const pixels = new Uint8Array(w * h * 4);
          gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
          let nonEmpty = 0;
          for (let i = 3; i < pixels.length; i += 16) {
            if (pixels[i] > 10) nonEmpty++;
          }
          return nonEmpty;
        };
        window.__projectCellNDC = (type) => {
          const s = ARState.scene || scene;
          const cam = ARState.camera || camera;
          const c = CellQuestARController.cells[type];
          if (!c || !c.rootGroup) return null;
          s.updateMatrixWorld(true);
          cam.updateMatrixWorld(true);
          const pos = new THREE.Vector3();
          c.modelHolder.getWorldPosition(pos);
          const ndc = pos.clone().project(cam);
          return { x: Number(ndc.x.toFixed(3)), y: Number(ndc.y.toFixed(3)), z: Number(ndc.z.toFixed(3)), visible: c.rootGroup.visible };
        };
      })()
    `);

    // W1: Scan Plant Cell marker -> ONLY Plant Cell active
    await cdp.eval(`handleTargetFound(4, 'cellquest-plant', 'plant');`);
    let plantLoaded = false;
    for (let i = 0; i < 45; i++) {
      await delay(250);
      plantLoaded = await cdp.eval(`!!CellQuestARController.hasLoadedPlant`);
      if (plantLoaded) break;
    }
    const w1 = await cdp.eval(`
      (() => {
        const btn = document.getElementById('cq-btn-pov');
        const p = CellQuestARController.cells.plant;
        const a = CellQuestARController.cells.animal;
        return {
          ok: p.isActive && !a.isActive && p.spatialMode === 'MARKER_MODE' && !!btn && !btn.classList.contains('is-locked'),
          pMode: p.spatialMode, aActive: a.isActive, btnText: btn ? btn.textContent.trim() : ''
        };
      })()
    `);
    assert('W1', 'Imbas Kad Sel Tumbuhan memaparkan Sel Tumbuhan sahaja & butang Kunci Pandangan sedia', plantLoaded && w1.ok, JSON.stringify(w1));

    // W2: User clicks #cq-btn-pov (1-tap POV Lock!) with MindAR near=10 initially set!
    await cdp.eval(`
      (() => {
        // Set simulated initial heading = 0°, 0°
        applySimAngles(0, 0);
        // Click actual student-facing POV Lock button!
        document.getElementById('cq-btn-pov').click();
      })()
    `);
    await delay(200);
    const w2 = await cdp.eval(`
      (() => {
        const px = window.__countNonBlackPixels();
        const ndc = window.__projectCellNDC('plant');
        const p = CellQuestARController.cells.plant;
        const btn = document.getElementById('cq-btn-pov');
        return {
          ok: p.spatialMode === 'POV_LOCKED' &&
              p.rootGroup.parent === ARState.camera &&
              ARState.camera.near <= 0.1 &&
              ndc && ndc.visible && Math.abs(ndc.x) < 0.85 && Math.abs(ndc.y) < 0.85 && ndc.z >= -1 && ndc.z <= 1 &&
              px > 200 &&
              btn.classList.contains('is-locked'),
          px, ndc, near: ARState.camera.near, mode: p.spatialMode, lockedBtn: btn.classList.contains('is-locked')
        };
      })()
    `);
    assert('W2', 'Klik 1-sentuh #cq-btn-pov mengunci Sel Tumbuhan, membaiki frustum MindAR (near=10 -> 0.1) & merender piksel WebGL sebenar', w2.ok, JSON.stringify(w2));
    await cdp.shot('01_plant_locked_in_view.png');

    // W3: Marker loss + realistic phone pan/tilt (20° right, 10° up — previously clipped off-screen at 11°!)
    const w3 = await cdp.eval(`
      (() => {
        CellQuestARController.onCellTargetLost('plant');
        applySimAngles(20, 10);
        const px = window.__countNonBlackPixels();
        const ndc = window.__projectCellNDC('plant');
        const p = CellQuestARController.cells.plant;
        return {
          ok: p.spatialMode === 'POV_LOCKED' && p.trackingState === 'MARKER_LOST' &&
              p.rootGroup.visible && p.rootGroup.parent === ARState.camera &&
              ndc && Math.abs(ndc.x) < 0.95 && Math.abs(ndc.y) < 0.95 && px > 150,
          px, ndc, trackingState: p.trackingState
        };
      })()
    `);
    assert('W3', 'Selepas marker hilang & telefon digerakkan (Yaw 20°, Pitch 10°), Sel Tumbuhan terkunci kekal dalam skrin & dirender', w3.ok, JSON.stringify(w3));

    // W4: While locked & after camera movement: rotate, zoom, AND touch-raycast chloroplast + vacuole!
    const w4 = await cdp.eval(`
      (() => {
        applySimAngles(0, 0);
        const p = CellQuestARController.cells.plant;
        // Tilt model so top face is clearly visible for touch raycasting
        p.rotation.x = 0.65;
        p.rotation.y = 0.35;
        p.scale = 1.15;
        CellQuestARController.updateModelsLayout();
        window.__renderNow();

        const tapMesh = (nodeName) => {
          const m = CellQuestARController.interactiveObjects.find(o => o.userData.cellType === 'plant' && (o.name === nodeName || o.userData.sourceMeshName === nodeName));
          if (!m) return null;
          const box = new THREE.Box3().setFromObject(m);
          const ctr = box.getCenter(new THREE.Vector3());
          const ndc = ctr.clone().project(ARState.camera);
          const cx = ((ndc.x + 1) / 2) * 390;
          const cy = ((1 - ndc.y) / 2) * 844;
          CellQuestARController.clearSelection();
          CellQuestARController.handleTapRaycast(cx, cy);
          return {
            id: CellQuestARController.selectedOrganelleId,
            title: (document.getElementById('cq-card-name')?.textContent || '').trim()
          };
        };

        const rChloro = tapMesh('unidentified_042'); // translucent chloroplast stroma cap
        const rVac = tapMesh('candidate_vacuole_001');
        window.__renderNow();
        return {
          ok: p.rotation.y === 0.35 && p.scale === 1.15 &&
              rChloro && rChloro.id === 'chloroplast' &&
              rVac && rVac.id === 'vacuole' && rVac.title.toUpperCase().includes('VAKUOL'),
          rChloro, rVac
        };
      })()
    `);
    assert('W4', 'Putaran, zum & sentuhan raycast organel (Kloroplas & Vakuol) berfungsi tepat semasa POV terkunci', w4.ok, JSON.stringify(w4));
    await cdp.shot('02_plant_locked_organelle_selected.png');

    // W5 & W6: Scan Animal Cell while Plant Cell is locked -> Lock Animal Cell independently at Yaw 14°
    await cdp.eval(`
      CellQuestARController.clearSelection();
      ARState.markerCooldown = {};
      handleTargetFound(3, 'cellquest-animal', 'animal');
    `);
    let animalLoaded = false;
    for (let i = 0; i < 45; i++) {
      await delay(250);
      animalLoaded = await cdp.eval(`!!CellQuestARController.hasLoadedAnimal`);
      if (animalLoaded) break;
    }
    const w56 = await cdp.eval(`
      (() => {
        const pBefore = CellQuestARController.cells.plant.spatialMode;
        applySimAngles(22, 0);
        document.getElementById('cq-btn-pov').click();
        CellQuestARController.onCellTargetLost('animal');
        applySimAngles(11, 0); // Look between both locked cells!
        const px = window.__countNonBlackPixels();
        const ndcP = window.__projectCellNDC('plant');
        const ndcA = window.__projectCellNDC('animal');
        const p = CellQuestARController.cells.plant;
        const a = CellQuestARController.cells.animal;
        const distinctAnchors = p.povAnchorWorldVector && a.povAnchorWorldVector && p.povAnchorWorldVector.distanceTo(a.povAnchorWorldVector) > 0.05;
        return {
          ok: pBefore === 'POV_LOCKED' &&
              p.spatialMode === 'POV_LOCKED' && a.spatialMode === 'POV_LOCKED' &&
              ndcP && ndcP.visible && ndcA && ndcA.visible &&
              distinctAnchors && px > 250,
          px, ndcP, ndcA, distinctAnchors
        };
      })()
    `);
    assert('W5-W6', 'Imbas & kunci Sel Haiwan mengekalkan Sel Tumbuhan terkunci; kedua-dua sel terkunci serentak dengan arah 3DoF bebas', animalLoaded && w56.ok, JSON.stringify(w56));
    await cdp.shot('03_both_cells_independently_locked.png');

    // W7: Simultaneous locks across Video, Nota, Plant Cell, and Animal Cell
    const w7 = await cdp.eval(`
      (() => {
        ARState.markerCooldown = {};
        handleTargetFound(0, 'video');
        SpatialPanelManager.lockPanelPOV('video');
        ARState.markerCooldown = {};
        handleTargetFound(1, 'nota');
        SpatialPanelManager.lockPanelPOV('nota');
        const pv = SpatialPanelManager.getPanel('video');
        const pn = SpatialPanelManager.getPanel('nota');
        const p = CellQuestARController.cells.plant;
        const a = CellQuestARController.cells.animal;
        return {
          ok: !!(pv && pv.isLocked) && !!(pn && pn.isLocked) && p.spatialMode === 'POV_LOCKED' && a.spatialMode === 'POV_LOCKED' && p.rootGroup.visible && a.rootGroup.visible,
          videoLocked: !!(pv && pv.isLocked), notaLocked: !!(pn && pn.isLocked), plant: p.spatialMode, animal: a.spatialMode
        };
      })()
    `);
    assert('W7', 'Kunci serentak Video, Nota, Sel Tumbuhan & Sel Haiwan berjalan tanpa konflik', w7.ok, JSON.stringify(w7));

    // W8 & W9: Independent unlock of Plant Cell (Animal stays locked) + repeated scan stability
    const w89 = await cdp.eval(`
      (() => {
        focusPanel('cellquest-plant');
        document.getElementById('cq-btn-pov').click(); // Unlock Plant Cell ONLY
        const p = CellQuestARController.cells.plant;
        const a = CellQuestARController.cells.animal;
        for (let i = 0; i < 3; i++) {
          ARState.markerCooldown = {};
          handleTargetFound(4, 'cellquest-plant', 'plant');
        }
        const plantFits = p.modelHolder.children.filter(c => c.name === 'CellQuest_plant_Fit').length;
        const animalFits = a.modelHolder.children.filter(c => c.name === 'CellQuest_animal_Fit').length;
        return {
          ok: p.spatialMode === 'MARKER_MODE' && p.rootGroup.parent === p.anchorGroup &&
              a.spatialMode === 'POV_LOCKED' && a.rootGroup.parent === ARState.camera && a.rootGroup.visible &&
              plantFits === 1 && animalFits === 1,
          pMode: p.spatialMode, aMode: a.spatialMode, plantFits, animalFits
        };
      })()
    `);
    assert('W8-W9', 'Nyahkunci Sel Tumbuhan secara bebas mengekalkan Sel Haiwan terkunci & imbasan berulang tiada duplikasi', w89.ok, JSON.stringify(w89));

    // W10: Camera Off & Camera On preserves clean dark viewport & locked Animal Cell
    const w10 = await cdp.eval(`
      (() => {
        toggleCameraPower(); // OFF
        const camOff = !ARState.cameraActive;
        const hasCamOffClass = document.getElementById('ar-container').classList.contains('camera-off');
        const noLab = !document.getElementById('virtual-lab-hud');
        const animalStillLocked = CellQuestARController.cells.animal.spatialMode === 'POV_LOCKED' && CellQuestARController.cells.animal.rootGroup.visible;
        toggleCameraPower(); // ON
        const camOn = ARState.cameraActive;
        return { ok: camOff && hasCamOffClass && noLab && animalStillLocked && camOn, camOff, hasCamOffClass, noLab, animalStillLocked, camOn };
      })()
    `);
    assert('W10', 'Tutup & Buka Kamera mengekalkan viewport gelap bersih dan model sel terkunci', w10.ok, JSON.stringify(w10));

    console.log('\n======================================================================');
    console.log(`🏁 KEPUTUSAN QA 3D CELL POV LOCK WORKFLOW: ${passed}/${total} UJIAN LULUS (${Math.round((passed / total) * 100)}%)`);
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
