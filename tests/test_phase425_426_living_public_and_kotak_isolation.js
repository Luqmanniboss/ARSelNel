/**
 * ARSelNel Phase 4.2.5 & 4.2.6 — Public Living Cell Activation,
 * Strict Kotak ARSelNel Inspection Interaction Isolation & Full 11-Animation Parity
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 8426;
const CDP_PORT = 9426;
const PROFILE_DIR = path.join(ROOT, '.tmp_p426_profile');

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
    '--window-size=1440,900',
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
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await wait(300);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p426-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    // ── PART 1: Phase 4.2.5 Public Living Cell Activation on NORMAL URL ──
    console.log('\n=== PART 1: Phase 4.2.5 Public Living Cell Activation (Normal URL) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html` });
    for (let i = 0; i < 60; i++) {
      const ok = await ev(`!!(window.CellQuest3D && window.ArLivingCellAnimator && window.CellQuest3D.getExplodedController()?.getState().attached)`);
      if (ok) break;
      await wait(250);
    }
    await wait(350);
    await ev(`document.getElementById('cell-stage')?.scrollIntoView({ behavior: 'instant', block: 'center' });`);

    const pubCq = await ev(`(() => {
      const flags = window.ArselnelFeatureFlags.getAll();
      window.CellQuest3D.enterOrganelleInspection('golgi');
      const livingBtnVisible = !document.querySelector('[data-insp="livingBtn"]')?.classList.contains('hidden');
      const noAutoplay = !(window.CellQuest3D.getLivingAnimator() && window.CellQuest3D.getLivingAnimator().active);
      document.querySelector('[data-insp="livingBtn"]')?.click();
      const started = !!(window.CellQuest3D.getLivingAnimator() && window.CellQuest3D.getLivingAnimator().active);
      return { flags, livingBtnVisible, noAutoplay, started };
    })()`);
    await wait(300);
    await shot('phase425_01_cellquest_normal_url_living.png');
    assert(
      pubCq.flags.explodedView === true && pubCq.flags.organelleInspection === true && pubCq.flags.livingCell === true &&
      pubCq.flags.cellOrganisation === false && pubCq.flags.journeyInsideCell === false &&
      pubCq.livingBtnVisible && pubCq.noAutoplay && pubCq.started,
      'TC01: Normal URL activates Living Cell without ?ff_living=1 (no autoplay; Phase 4.3/4.4 remain OFF)',
      JSON.stringify(pubCq)
    );

    // TC02: ?ff_living=0 cleanly disables Living Cell
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_living=0` });
    for (let i = 0; i < 60; i++) {
      const ok = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getOrganelleInspector && window.CellQuest3D.getOrganelleInspector())`);
      if (ok) break;
      await wait(250);
    }
    await wait(250);
    const optOut = await ev(`(() => {
      window.CellQuest3D.enterOrganelleInspection('golgi');
      return {
        flag: window.ArselnelFeatureFlags.isEnabled('livingCell'),
        scriptLoaded: Array.from(document.scripts).some(s => (s.src || '').includes('ar-living-cell.js')),
        livingBtnHidden: document.querySelector('[data-insp="livingBtn"]')?.classList.contains('hidden')
      };
    })()`);
    assert(
      optOut.flag === false && !optOut.scriptLoaded && optOut.livingBtnHidden,
      'TC02: ?ff_living=0 cleanly disables Living Cell (0 script loaded, Lihat Fungsi hidden)',
      JSON.stringify(optOut)
    );

    // ── PART 2: Phase 4.2.6 Kotak ARSelNel Strict Inspection Isolation & Full 11-Animation Parity (NORMAL URL!) ──
    console.log('\n=== PART 2: Phase 4.2.6 Kotak ARSelNel Strict Isolation & 11-Animation Parity (Normal URL) ===');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 50; i++) {
      const ready = await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController && window.ArselnelOrganelleIcons)`);
      if (ready) break;
      await wait(250);
    }
    await wait(900);
    await ev(`(() => {
      const errOv = document.getElementById('error-screen'); if (errOv) errOv.style.display = 'none';
      const loadOv = document.getElementById('loading-screen'); if (loadOv) loadOv.style.display = 'none';
      const hud = document.getElementById('cellquest-ar-hud'); if (hud) hud.classList.remove('hidden');
      const povDock = document.getElementById('cq-bottom-pov-dock'); if (povDock) { povDock.classList.remove('hidden'); povDock.style.display = 'flex'; }
      const scene = new THREE.Scene(), anchor = new THREE.Group(); scene.add(anchor);
      const cam = new THREE.PerspectiveCamera(45, 390 / 844, 0.05, 100);
      cam.position.set(0, 0, 2.2);
      const canvas = document.createElement('canvas');
      canvas.style.cssText = 'position:fixed;inset:0;width:390px;height:844px;';
      document.body.appendChild(canvas);
      const mockRenderer = { domElement: canvas };
      window.CellQuestARController.init(scene, anchor, cam, mockRenderer);
      window.CellQuestARController.loadModel('animal');
      window.CellQuestARController.loadModel('plant');
    })()`);
    for (let i = 0; i < 60; i++) {
      const ok = await ev(`!!(window.CellQuestARController?.explodedControllers?.animal?.getState().attached && window.CellQuestARController?.explodedControllers?.plant?.getState().attached && window.CellQuestARController?.organelleInspector && window.ArLivingCellAnimator)`);
      if (ok) break;
      await wait(250);
    }

    // TC03: CRITICAL BUG FIX — Inspect Jasad Golgi -> Tap Membrane region / empty space / drag / pinch -> ZERO Membrane card!
    const isolationTest = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      ctrl.cells.animal.isActive = true;
      ctrl.cells.animal.rootGroup.visible = true;
      ctrl.cells.animal.modelHolder.visible = true;
      // First select Golgi (simulating user tapping Golgi then pressing Terokai Organel)
      ctrl.selectOrganelle('golgi', 'animal');
      const cardWasOpenBefore = !document.getElementById('cq-organelle-card')?.classList.contains('hidden');
      ctrl.enterOrganelleInspection('golgi', 'animal', 'cutaway');
      const cardClosedOnEnter = document.getElementById('cq-organelle-card')?.classList.contains('hidden');

      // Verify arPivot clones carry exact Golgi userData
      const insp = ctrl.organelleInspector;
      const cloneMetaOk = insp.arPivot.children.length > 0 && insp.arPivot.children.every(ch => ch.userData && ch.userData.id === 'golgi' && ch.userData.isInspectionClone === true);

      // Simulate user zooming, rotating, panning, then tapping right over hidden CellBody_Outer (Membran Sel)!
      insp.zoomBy(1.45);
      insp.rotateBy(1.2, 0.3);
      insp.panBy(0.08, -0.05);
      const gl = document.getElementById('arselnel-inspect-gesture-layer');
      gl.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 195, clientY: 422, pointerId: 1 }));
      gl.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 195, clientY: 422, pointerId: 1 }));
      // Also directly invoke handleTapRaycast at center AND attempt rogue selectOrganelle('membrane', 'animal')
      ctrl.handleTapRaycast(195, 422);
      ctrl.selectOrganelle('membrane', 'animal');

      const cardStillHidden = document.getElementById('cq-organelle-card')?.classList.contains('hidden');
      const stillGolgi = insp.active && insp.organelleId === 'golgi';
      const livingBtnVisible = !document.querySelector('[data-insp="livingBtn"]')?.classList.contains('hidden');
      return { cardWasOpenBefore, cardClosedOnEnter, cloneMetaOk, cardStillHidden, stillGolgi, livingBtnVisible };
    })()`);
    await wait(250);
    await shot('phase426_01_kotak_golgi_isolated_no_membrane_card.png');
    assert(
      isolationTest.cardWasOpenBefore && isolationTest.cardClosedOnEnter && isolationTest.cloneMetaOk &&
      isolationTest.cardStillHidden && isolationTest.stillGolgi && isolationTest.livingBtnVisible,
      'TC03: Inspecting Jasad Golgi strictly blocks hidden Membrane raycast/card pop-up & shows Lihat Fungsi on normal URL',
      JSON.stringify(isolationTest)
    );

    // Start Living Cell on Jasad Golgi via normal URL and capture screenshot
    await ev(`document.querySelector('[data-insp="livingBtn"]')?.click(); window.CellQuestARController.organelleInspector.updateBarPosition();`);
    await wait(300);
    await shot('phase426_02_kotak_normal_url_living_golgi.png');

    // TC04: Full Kotak ARSelNel Parity — ALL 11 Living Cell Animations & 46 Guided Steps via Normal URL!
    const parity11 = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      const plan = [
        ['nucleus', 'animal', 4],
        ['mitochondria', 'animal', 4],
        ['membrane', 'animal', 4],
        ['cytoplasm', 'animal', 4],
        ['golgi', 'animal', 4],
        ['er', 'animal', 5],
        ['lysosome', 'animal', 4],
        ['centrioles', 'animal', 4],
        ['chloroplast', 'plant', 5],
        ['vacuole', 'plant', 4],
        ['wall', 'plant', 4]
      ];
      let totalSteps = 0;
      let allMounted = true;
      let allOverlapFree = true;
      const details = {};
      for (const [oid, cType, expSteps] of plan) {
        ctrl.enterOrganelleInspection(oid, cType, 'cutaway');
        document.querySelector('[data-insp="livingBtn"]')?.click();
        ctrl.organelleInspector.updateBarPosition();
        const anim = ctrl.livingAnimator;
        const info = anim ? anim.getCurrentStepInfo() : null;
        const onPivot = !!(anim && anim.active && anim.fxGroup && anim.fxGroup.parent === ctrl.organelleInspector.arPivot);
        const br = document.getElementById('arselnel-inspector-bar')?.getBoundingClientRect();
        const pr = document.getElementById('cq-bottom-pov-dock')?.getBoundingClientRect();
        const ovPov = !!(br && pr && pr.height > 0 && br.bottom > pr.top - 1);
        if (!onPivot || !info || info.totalSteps !== expSteps) allMounted = false;
        if (ovPov) allOverlapFree = false;
        totalSteps += (info ? info.totalSteps : 0);
        details[oid] = info ? info.totalSteps : 0;
        ctrl.exitOrganelleInspection();
      }
      // Also verify Plant Chloroplast cutaway <-> exterior toggle + Living Cell
      ctrl.enterOrganelleInspection('chloroplast', 'plant', 'cutaway');
      const hasVarToggle = !document.querySelector('[data-insp="variantBtn"]')?.classList.contains('hidden');
      document.querySelector('[data-insp="livingBtn"]')?.click();
      ctrl.organelleInspector.updateBarPosition();
      return { count: Object.keys(details).length, totalSteps, allMounted, allOverlapFree, hasVarToggle };
    })()`);
    await wait(300);
    await shot('phase426_03_kotak_plant_chloro_cutaway_living.png');
    assert(
      parity11.count === 11 && parity11.totalSteps === 46 && parity11.allMounted && parity11.allOverlapFree && parity11.hasVarToggle,
      'TC04: All 11 Living Cell animations (46 guided steps) mount on arPivot in Kotak ARSelNel via normal URL with 0px POV overlap',
      JSON.stringify(parity11)
    );

    // TC05: 20x Inspection + Living Cell cycles preserve Exploded View (80% / 55%), restore selection & leak 0 GPU resources
    const restore20 = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      ctrl.exitOrganelleInspection();
      ctrl.explodedControllers.animal.setTargetPercent(80, { immediate: true });
      ctrl.explodedControllers.plant.setTargetPercent(55, { immediate: true });
      const ids = ['golgi', 'nucleus', 'mitochondria', 'er', 'lysosome', 'centrioles'];
      for (let i = 0; i < 20; i++) {
        ctrl.enterOrganelleInspection(ids[i % ids.length], 'animal', 'cutaway');
        document.querySelector('[data-insp="livingBtn"]')?.click();
        ctrl.exitOrganelleInspection();
      }
      const animalPct = ctrl.explodedControllers.animal.getState().currentPercent;
      const plantPct = ctrl.explodedControllers.plant.getState().currentPercent;
      const ownedGeo = ctrl.livingAnimator ? ctrl.livingAnimator.ownedGeometries.length : 0;
      const ownedTex = ctrl.livingAnimator ? ctrl.livingAnimator.ownedTextures.length : 0;
      // After exit, normal organelle selection works again!
      ctrl.selectOrganelle('membrane', 'animal');
      const membraneCardWorksAfterExit = !document.getElementById('cq-organelle-card')?.classList.contains('hidden') &&
        /MEMBRAN SEL/i.test(document.getElementById('cq-card-name')?.textContent || '');
      ctrl.clearSelection();
      return { animalPct, plantPct, ownedGeo, ownedTex, membraneCardWorksAfterExit };
    })()`);
    assert(
      restore20.animalPct === 80 && restore20.plantPct === 55 && restore20.ownedGeo === 0 && restore20.ownedTex === 0 && restore20.membraneCardWorksAfterExit,
      'TC05: 20x Kotak AR cycles preserve 80%/55% Exploded View, dispose 100% GPU resources & cleanly restore normal selection on exit',
      JSON.stringify(restore20)
    );

    assert(jsErrors.length === 0, 'TC06: Zero JavaScript runtime errors across Phase 4.2.5 & 4.2.6', jsErrors.join(' | '));
    console.log(`\n========================================\nPHASE 4.2.5/4.2.6 SUMMARY: ${passed} passed, ${failed} failed\n========================================`);
    process.exitCode = failed > 0 ? 1 : 0;
  } catch (err) {
    console.error('Fatal Phase 4.2.5/4.2.6 Test Error:', err);
    process.exitCode = 1;
  } finally {
    try { proc.kill('SIGKILL'); } catch (_) {}
    server.close();
    try { fs.rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch (_) {}
  }
})();
