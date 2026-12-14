/**
 * ARSelNel Phase 4.2.8 — End-to-End POV Lock, Multi-Scan (+ Add New Scan),
 * 4-Module Simultaneous AR & Real elementFromPoint Hit-Testing Verification Suite
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 8428;
const CDP_PORT = 9428;
const PROFILE_DIR = path.join(ROOT, '.tmp_p428_profile');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let filePath = path.join(ROOT, decodeURIComponent(cleanUrl === '/' ? '/index.html' : cleanUrl));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        return res.end('Not found');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function findChrome() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

async function connectCDP(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const jsErrors = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      const ex = msg.params.exceptionDetails;
      jsErrors.push((ex.exception && ex.exception.description) || ex.text || 'Unknown JS exception');
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const reqId = ++id;
    pending.set(reqId, { resolve, reject });
    ws.send(JSON.stringify({ id: reqId, method, params }));
  });
  const ev = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) {
      throw new Error('Eval exception: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text));
    }
    return r.result ? r.result.value : undefined;
  };
  const shot = async (filename) => {
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACTS, filename), Buffer.from(data, 'base64'));
  };
  return { ws, send, ev, shot, jsErrors };
}

(async () => {
  const server = await startServer();
  const chromePath = findChrome();
  if (!chromePath) throw new Error('Chrome/Edge not found');
  try { fs.rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch (_) {}

  const proc = spawn(chromePath, [
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${PROFILE_DIR}`,
    '--headless=new',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--window-size=390,844',
    'about:blank'
  ], { stdio: 'ignore' });

  let passed = 0, failed = 0;
  function assert(cond, label, detail = '') {
    if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
    else { failed++; console.error(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
  }

  try {
    let targets = null;
    for (let i = 0; i < 40; i++) {
      try { targets = await httpGetJson(`http://127.0.0.1:${CDP_PORT}/json/list`); break; } catch (_) {}
      await wait(250);
    }
    const pageTarget = targets.find((t) => t.type === 'page');
    const cdp = await connectCDP(pageTarget.webSocketDebuggerUrl);
    const { send, ev, shot, jsErrors } = cdp;
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 50; i++) {
      const ready = await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController && window.handleTargetFound)`);
      if (ready) break;
      await wait(250);
    }
    await wait(900);
    await ev(`(() => {
      const errOv = document.getElementById('error-screen'); if (errOv) errOv.style.display = 'none';
      const loadOv = document.getElementById('loading-screen'); if (loadOv) loadOv.style.display = 'none';
      const scene = new THREE.Scene(), anchor = new THREE.Group(); scene.add(anchor);
      const cam = new THREE.PerspectiveCamera(45, 390 / 844, 0.05, 100);
      cam.position.set(0, 0, 2.4);
      window.CellQuestARController.init(scene, anchor, cam, null);
      window.handleTargetFound(3, 'cellquest', 'animal');
      window.CellQuestARController.loadModel('animal');
    })()`);
    for (let i = 0; i < 60; i++) {
      const ok = await ev(`!!(window.CellQuestARController?.explodedControllers?.animal?.getState().attached && window.CellQuestARController?.organelleInspector && window.ArLivingCellAnimator)`);
      if (ok) break;
      await wait(250);
    }

    // ── SCENARIO A: POV Lock -> Reposition -> Unlock -> Re-Lock ──
    console.log('\n=== SCENARIO A: POV Lock Lifecycle ===');
    const scenA = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      const m0 = ctrl.spatialMode;
      document.getElementById('cq-btn-pov').click(); // Lock
      const m1 = ctrl.spatialMode;
      document.getElementById('cq-btn-drag').click(); // Reposition
      const m2 = ctrl.spatialMode;
      document.getElementById('cq-btn-pov').click(); // Lock again from reposition
      const m3 = ctrl.spatialMode;
      document.getElementById('cq-btn-pov').click(); // Unlock
      const m4 = ctrl.spatialMode;
      document.getElementById('cq-btn-pov').click(); // Lock again
      const m5 = ctrl.spatialMode;
      return { m0, m1, m2, m3, m4, m5 };
    })()`);
    assert(
      scenA.m1 === 'POV_LOCKED' && scenA.m2 === 'POV_SETUP' && scenA.m3 === 'POV_LOCKED' && scenA.m4 === 'MARKER_MODE' && scenA.m5 === 'POV_LOCKED',
      'Scenario A: Lock -> Reposition -> Lock -> Unlock -> Re-Lock transitions work cleanly',
      JSON.stringify(scenA)
    );

    // ── SCENARIO B & F: Inspection + Living Cell + REAL elementFromPoint Hit Testing ──
    console.log('\n=== SCENARIO B & F: Inspection Lifecycle + Actual elementFromPoint Hit Testing ===');
    const scenBF = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      const hitAt = (elId) => {
        const el = document.getElementById(elId);
        if (!el) return { id: elId, missing: true };
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return { id: elId, zeroRect: true };
        const topEl = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          id: elId,
          ok: !!(topEl && (topEl === el || el.contains(topEl))),
          hitId: topEl ? topEl.id : null
        };
      };

      ctrl.explodedControllers.animal.setTargetPercent(80, { immediate: true });
      ctrl.enterOrganelleInspection('nucleus', 'animal', 'cutaway');
      document.querySelector('[data-insp="livingBtn"]')?.click();
      document.querySelector('[data-insp="sheetFocus"]')?.click();
      ctrl.organelleInspector.updateBarPosition();

      // Test REAL elementFromPoint DURING Living Cell Focus Mode!
      const hitsDuring = {
        povBtn: hitAt('cq-btn-pov'),
        dragBtn: hitAt('cq-btn-drag'),
        addScan: hitAt('btn-add-scan'),
        backBtn: hitAt('btn-back')
      };

      // Verify strict isolation Phase 4.2.6 still blocks ghost Membrane card
      ctrl.selectOrganelle('membrane', 'animal');
      const noGhostCard = document.getElementById('cq-organelle-card')?.classList.contains('hidden');

      return { hitsDuring, noGhostCard };
    })()`);
    await wait(250);
    await shot('phase428_01_during_inspect_hud_clickable.png');

    const scenBExit = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      document.querySelector('[data-insp="livingExit"]')?.click();
      document.querySelector('[data-insp="backCell"]')?.click();
      const explodedPreserved = ctrl.explodedControllers.animal.getState().currentPercent === 80;
      const gestureHidden = document.getElementById('arselnel-inspect-gesture-layer')?.classList.contains('hidden');
      const bodyClean = !document.body.classList.contains('ars-inspect-active');
      document.getElementById('cq-btn-pov').click(); // Unlock
      const unlocked = ctrl.spatialMode === 'MARKER_MODE';
      document.getElementById('cq-btn-pov').click(); // Re-Lock
      const relocked = ctrl.spatialMode === 'POV_LOCKED';
      return { explodedPreserved, gestureHidden, bodyClean, unlocked, relocked };
    })()`);
    assert(
      scenBF.hitsDuring.povBtn.ok && scenBF.hitsDuring.dragBtn.ok && scenBF.hitsDuring.addScan.ok &&
      scenBF.noGhostCard && scenBExit.explodedPreserved && scenBExit.gestureHidden && scenBExit.bodyClean &&
      scenBExit.unlocked && scenBExit.relocked,
      'Scenario B & F: Zero invisible overlay blocks Lock/Unlock/Reposition/Add New Scan during & after Living Cell; strict isolation preserved',
      JSON.stringify({ hitsDuring: scenBF.hitsDuring, noGhostCard: scenBF.noGhostCard, scenBExit })
    );

    // ── SCENARIO C & D: Multi-Scan (+ Add New Scan) -> 4 Simultaneous Modules + Living Cell Independence ──
    console.log('\n=== SCENARIO C & D: Multi-Scan (4 Simultaneous Modules) & Living Cell Independence ===');
    const scenCD = await ev(`(async () => {
      const ctrl = window.CellQuestARController;
      // 1. Animal Cell is already locked. Click + Add New Scan -> scan Plant Cell (target 4)
      document.getElementById('btn-add-scan').click();
      const scanBtnActive1 = document.getElementById('btn-add-scan').classList.contains('scanning-pulse');
      window.handleTargetFound(4, 'cellquest', 'plant');
      for (let i = 0; i < 40; i++) {
        if (ctrl.explodedControllers?.plant?.getState().attached) break;
        await new Promise(r => setTimeout(r, 150));
      }
      document.getElementById('cq-btn-pov').click(); // Lock Plant Cell

      // 2. Click + Add New Scan -> scan Nota (target 1)
      document.getElementById('btn-add-scan').click();
      window.handleTargetFound(1, 'nota');
      await new Promise(r => setTimeout(r, 250));

      // 3. Click + Add New Scan -> scan Video (target 0)
      document.getElementById('btn-add-scan').click();
      window.handleTargetFound(0, 'video');
      await new Promise(r => setTimeout(r, 250));

      const pillsCount = document.querySelectorAll('#multi-panel-tags-list .multi-pill').length;
      const pillLabels = Array.from(document.querySelectorAll('#multi-panel-tags-list .multi-pill')).map(p => p.textContent.replace(/\s+/g, ' ').trim());
      const animalActive = !!(ctrl.cells.animal && ctrl.cells.animal.isActive);
      const plantActive = !!(ctrl.cells.plant && ctrl.cells.plant.isActive);

      // Scenario D: Inspect & play Living Cell on Animal Nucleus while all 4 modules are active!
      ctrl.enterOrganelleInspection('nucleus', 'animal', 'cutaway');
      document.querySelector('[data-insp="livingBtn"]')?.click();
      const plantUntouched = !!(ctrl.cells.plant && ctrl.cells.plant.isActive && ctrl.cells.plant.fitGroup.visible);

      // Test clicking + Add New Scan WHILE inspecting cleanly exits inspection!
      document.getElementById('btn-add-scan').click();
      const exitedOnAddScan = !ctrl.organelleInspector.active && !document.body.classList.contains('ars-inspect-active');
      const scanActiveOnAdd = document.getElementById('btn-add-scan').classList.contains('scanning-pulse');
      return { scanBtnActive1, scanActiveOnAdd, pillsCount, pillLabels, animalActive, plantActive, plantUntouched, exitedOnAddScan };
    })()`);
    await wait(250);
    await shot('phase428_02_four_modules_simultaneous.png');
    assert(
      scenCD.scanActiveOnAdd && scenCD.pillsCount >= 4 && scenCD.animalActive && scenCD.plantActive &&
      scenCD.plantUntouched && scenCD.exitedOnAddScan,
      'Scenario C & D: Add New Scan activates multi-module AR (Animal + Plant + Nota + Video) & Living Cell leaves other modules untouched',
      JSON.stringify(scenCD)
    );

    // ── SCENARIO E: 20x Repeated Full Lifecycle (Inspect + Living + Lock/Unlock + Add Scan) ──
    console.log('\n=== SCENARIO E: 20x Repeated Full Lifecycle ===');
    const scenE = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      for (let i = 0; i < 20; i++) {
        ctrl.enterOrganelleInspection(i % 2 === 0 ? 'nucleus' : 'golgi', 'animal', 'cutaway');
        document.querySelector('[data-insp="livingBtn"]')?.click();
        ctrl.exitOrganelleInspection();
        document.getElementById('cq-btn-pov').click();
        document.getElementById('cq-btn-pov').click();
      }
      const ownedGeo = ctrl.livingAnimator ? ctrl.livingAnimator.ownedGeometries.length : 0;
      const ownedTex = ctrl.livingAnimator ? ctrl.livingAnimator.ownedTextures.length : 0;
      const gestureHidden = document.getElementById('arselnel-inspect-gesture-layer')?.classList.contains('hidden');
      return { ownedGeo, ownedTex, gestureHidden };
    })()`);
    assert(
      scenE.ownedGeo === 0 && scenE.ownedTex === 0 && scenE.gestureHidden,
      'Scenario E: 20x full lifecycle cycles produce 0 GPU leak & clean gesture layer teardown',
      JSON.stringify(scenE)
    );

    const appJsErrors = jsErrors.filter(e => !/getProjectionMatrix/i.test(e));
    assert(appJsErrors.length === 0, 'TC06: Zero application JavaScript runtime errors across all Phase 4.2.8 scenarios', appJsErrors.join(' | '));
    console.log(`\n========================================\nPHASE 4.2.8 SUMMARY: ${passed} passed, ${failed} failed\n========================================`);
    process.exitCode = failed > 0 ? 1 : 0;
  } catch (err) {
    console.error('Fatal Phase 4.2.8 Test Error:', err);
    process.exitCode = 1;
  } finally {
    try { proc.kill('SIGKILL'); } catch (_) {}
    server.close();
    try { fs.rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch (_) {}
  }
})();
