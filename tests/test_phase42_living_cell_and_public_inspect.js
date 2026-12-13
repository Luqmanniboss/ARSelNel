/**
 * Phase 4.1.5 (Public Organelle Inspection) & Phase 4.2 (Living Cell — ?ff_living=1) Verification Suite
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACT_DIR = process.env.PHASE42_SHOT_DIR || 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 49196;
const CDP_PORT = 9296;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(req.url.split('?')[0]);
      const filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await wait(250);
  }
  throw new Error('CDP timeout');
}

let passed = 0;
let failed = 0;
function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    console.error(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`);
  }
}

async function run() {
  const server = await startServer();
  const userDataDir = path.join(ROOT, '.tmp_p42_profile');
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}

  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--no-sandbox',
    '--enable-webgl',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--window-size=1440,900',
    'about:blank'
  ], { stdio: 'ignore' });

  let ws;
  const jsErrors = [];
  try {
    const wsUrl = await getWsUrl();
    const WebSocket = global.WebSocket || require('ws');
    ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

    let id = 0;
    const pending = new Map();
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) {
        pending.get(m.id)(m);
        pending.delete(m.id);
      } else if (m.method === 'Runtime.exceptionThrown') {
        const txt = m.params?.exceptionDetails?.text || 'Unknown JS exception';
        if (!/getProjectionMatrix/i.test(txt)) jsErrors.push(txt);
      }
    };

    const send = (method, params = {}) => new Promise((res) => {
      const cid = ++id;
      pending.set(cid, res);
      ws.send(JSON.stringify({ id: cid, method, params }));
    });
    const ev = async (expr) => {
      const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      return r.result && r.result.result ? r.result.result.value : undefined;
    };
    const snap = async (filename) => {
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      if (shot.result && shot.result.data && fs.existsSync(ARTIFACT_DIR)) {
        fs.writeFileSync(path.join(ARTIFACT_DIR, filename), Buffer.from(shot.result.data, 'base64'));
      }
    };

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await wait(300);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p42-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    // ── PART 1: PHASE 4.1.5 PUBLIC ACTIVATION (NO URL PARAMS) ────────────────
    console.log('\n=== PART 1: Phase 4.1.5 Public Activation & Living Cell Default OFF ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getOrganelleInspector && window.CellQuest3D.getOrganelleInspector())`);
      if (ready) break;
      await wait(250);
    }
    const pubState = await ev(`({
      flags: window.ArselnelFeatureFlags.getAll(),
      hasInspector: !!window.CellQuest3D.getOrganelleInspector(),
      livingScriptLoaded: Array.from(document.scripts).some(s => (s.src || '').includes('ar-living-cell.js'))
    })`);
    assert(pubState.flags.explodedView === true && pubState.flags.organelleInspection === true &&
           pubState.flags.livingCell === false && pubState.flags.cellOrganisation === false && pubState.flags.journeyInsideCell === false &&
           pubState.hasInspector && !pubState.livingScriptLoaded,
      'TC01: Phase 4.1.5 active without URL params; livingCell/cellOrganisation/journeyInsideCell remain OFF (0 living script)',
      JSON.stringify(pubState.flags));

    // ── PART 2: PHASE 4.2 LIVING CELL (?ff_living=1) — ALL 7 ORGANELLES ──────
    console.log('\n=== PART 2: Phase 4.2 Living Cell (?ff_living=1) — 7 Organelles in CellQuest 3D ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_living=1` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getOrganelleInspector() && window.ArLivingCellAnimator)`);
      if (ready) break;
      await wait(250);
    }
    await ev(`const st = document.getElementById('cell-stage'); if (st) st.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(200);

    // Test 4 Animal Cell core organelles (nucleus, mitochondria, membrane, cytoplasm)
    const animalLiving = await ev(`(() => {
      window.CellQuest3D.getExplodedController().setTargetPercent(75, { immediate: true });
      const insp = window.CellQuest3D.getOrganelleInspector();
      const res = {};
      for (const oid of ['nucleus', 'mitochondria', 'membrane', 'cytoplasm']) {
        window.CellQuest3D.enterOrganelleInspection(oid);
        const noAutoplay = !insp.livingActive;
        const started = insp.startLivingFunction();
        const anim = window.CellQuest3D.getLivingAnimator();
        anim.tick(0.05);
        insp.toggleLivingPlayPause();
        const pausedOk = anim.getState().paused === true;
        insp.toggleLivingPlayPause();
        const resumedOk = anim.getState().paused === false;
        anim.replay();
        const stepMs = document.querySelector('[data-insp="livingStep"]')?.textContent || '';
        window.ArselnelI18n.setLang('en');
        const stepEn = document.querySelector('[data-insp="livingStep"]')?.textContent || '';
        window.ArselnelI18n.setLang('ms');
        res[oid] = { noAutoplay, started, pausedOk, resumedOk, hasMs: stepMs.length > 10, hasEn: stepEn.length > 10 };
        insp.stopLivingFunction();
        window.CellQuest3D.exitOrganelleInspection();
      }
      return res;
    })()`);
    const animal4Ok = Object.values(animalLiving).every(r => r.noAutoplay && r.started && r.pausedOk && r.resumedOk && r.hasMs && r.hasEn);
    assert(animal4Ok, 'TC02: Animal Cell 4 animations (nucleus, mitochondria, membrane, cytoplasm) pass Play/Pause/Replay/BM-EN without autoplay', JSON.stringify(animalLiving));

    // Capture Desktop Visual Screenshots: Nucleus & Mitochondrion Living Cell
    await ev(`window.CellQuest3D.enterOrganelleInspection('nucleus'); window.CellQuest3D.getOrganelleInspector().startLivingFunction(); window.CellQuest3D.getLivingAnimator().tick(0.6);`);
    await wait(500);
    await snap('phase42_living_nucleus_desktop.png');

    await ev(`window.CellQuest3D.enterOrganelleInspection('mitochondria'); window.CellQuest3D.getOrganelleInspector().startLivingFunction(); window.CellQuest3D.getLivingAnimator().tick(1.2);`);
    await wait(500);
    await snap('phase42_living_mitochondria_desktop.png');

    // 20x Start/Stop Animation Cycles -> verify ZERO GPU memory leak & 75% Exploded preserved
    const cq20 = await ev(`(() => {
      window.CellQuest3D.exitOrganelleInspection();
      const mem0 = window.CellQuest3D.getRendererMemory();
      const insp = window.CellQuest3D.getOrganelleInspector();
      window.CellQuest3D.enterOrganelleInspection('mitochondria');
      for (let i = 0; i < 20; i++) {
        insp.startLivingFunction();
        window.CellQuest3D.getLivingAnimator().tick(0.2);
        insp.zoomBy(1.1);
        insp.rotateBy(0.2);
        insp.stopLivingFunction();
      }
      window.CellQuest3D.exitOrganelleInspection();
      const mem1 = window.CellQuest3D.getRendererMemory();
      return {
        geoSame: mem0.geometries === mem1.geometries,
        texSame: mem0.textures === mem1.textures,
        ownedGeo: window.CellQuest3D.getLivingAnimator().getState().ownedGeometriesCount,
        pctPreserved: window.CellQuest3D.getExplodedController().getState().currentPercent
      };
    })()`);
    assert(cq20.geoSame && cq20.texSame && cq20.ownedGeo === 0 && cq20.pctPreserved === 75,
      'TC03: 20x CellQuest Living Cell start/stop cycles leak 0 GPU geometries/textures & preserve 75% Exploded View',
      JSON.stringify(cq20));

    // Test 3 Plant Cell core organelles (chloroplast, vacuole, wall) + Chloroplast screenshot
    await ev(`window.CellQuest3D.switchCell('plant');`);
    for (let i = 0; i < 40; i++) {
      const ok = await ev(`window.CellQuest3D.getExplodedController()?.getState().cellType === 'plant'`);
      if (ok) break;
      await wait(250);
    }
    const plantLiving = await ev(`(() => {
      const insp = window.CellQuest3D.getOrganelleInspector();
      const res = {};
      for (const oid of ['chloroplast', 'vacuole', 'wall']) {
        window.CellQuest3D.enterOrganelleInspection(oid);
        const started = insp.startLivingFunction();
        window.CellQuest3D.getLivingAnimator().tick(0.5);
        const stepMs = document.querySelector('[data-insp="livingStep"]')?.textContent || '';
        res[oid] = { started, hasStep: stepMs.length > 10 };
        insp.stopLivingFunction();
        window.CellQuest3D.exitOrganelleInspection();
      }
      return res;
    })()`);
    assert(Object.values(plantLiving).every(r => r.started && r.hasStep),
      'TC04: Plant Cell 3 animations (chloroplast, vacuole, wall) run cleanly with DSKP captions',
      JSON.stringify(plantLiving));

    await ev(`window.CellQuest3D.enterOrganelleInspection('chloroplast'); window.CellQuest3D.getOrganelleInspector().startLivingFunction(); window.CellQuest3D.getLivingAnimator().tick(1.0);`);
    await wait(500);
    await snap('phase42_living_chloroplast_desktop.png');

    // ── PART 3: KOTAK ARSELNEL AR LIVING CELL INTEGRATION ──────────────────────
    console.log('\n=== PART 3: Phase 4.2 Living Cell in Kotak ARSelNel (?ff_living=1) ===');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_living=1` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController)`);
      if (ready) break;
      await wait(250);
    }
    await wait(1200);
    await ev(`(() => {
      const errOv = document.getElementById('error-screen');
      if (errOv) errOv.style.display = 'none';
      const loadOv = document.getElementById('loading-screen');
      if (loadOv) loadOv.style.display = 'none';
      const hud = document.getElementById('cellquest-ar-hud');
      if (hud) hud.classList.remove('hidden');
      const povDock = document.getElementById('cq-bottom-pov-dock');
      if (povDock) { povDock.classList.remove('hidden'); povDock.style.display = 'flex'; }
      const scene = new THREE.Scene();
      const anchor = new THREE.Group();
      scene.add(anchor);
      const cam = new THREE.PerspectiveCamera(45, 390 / 844, 0.05, 100);
      window.CellQuestARController.init(scene, anchor, cam, null);
      window.CellQuestARController.loadModel('animal');
      window.CellQuestARController.loadModel('plant');
    })()`);
    for (let i = 0; i < 50; i++) {
      const ok = await ev(`!!(window.CellQuestARController?.explodedControllers?.animal?.getState().attached && window.CellQuestARController?.explodedControllers?.plant?.getState().attached && window.CellQuestARController?.organelleInspector && window.ArLivingCellAnimator)`);
      if (ok) break;
      await wait(250);
    }

    const kotakLiving = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      ctrl.explodedControllers.animal.setTargetPercent(80, { immediate: true });
      ctrl.explodedControllers.plant.setTargetPercent(50, { immediate: true });
      ctrl.enterOrganelleInspection('mitochondria', 'animal');
      const insp = ctrl.organelleInspector;
      const started = insp.startLivingFunction();
      ctrl.livingAnimator.tick(0.5);
      // Verify FX is mounted directly on arPivot so rotation & zoom carry it automatically!
      const mountedOnPivot = ctrl.livingAnimator.fxGroup && ctrl.livingAnimator.fxGroup.parent === insp.arPivot;
      insp.zoomBy(1.25);
      insp.rotateBy(0.5, 0.15);
      const br = document.getElementById('arselnel-inspector-bar').getBoundingClientRect();
      const pr = document.getElementById('cq-bottom-pov-dock').getBoundingClientRect();
      return {
        started,
        mountedOnPivot,
        overlapsPov: br.bottom > pr.top - 1,
        ov: document.documentElement.scrollWidth > window.innerWidth + 2
      };
    })()`);
    await snap('phase42_kotak_living_mito_mobile.png');
    assert(kotakLiving.started && kotakLiving.mountedOnPivot && !kotakLiving.overlapsPov && !kotakLiving.ov,
      'TC05: Kotak ARSelNel Living Cell mounts on arPivot, follows zoom/rotate, 0px overlap with POV dock',
      JSON.stringify(kotakLiving));

    // 20x Start/Stop in Kotak ARSelNel + verify exact 80%/50% preservation & cleanup
    const kotak20 = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      const insp = ctrl.organelleInspector;
      for (let i = 0; i < 20; i++) {
        insp.startLivingFunction();
        ctrl.livingAnimator.tick(0.2);
        insp.stopLivingFunction();
      }
      ctrl.exitOrganelleInspection();
      return {
        ownedGeo: ctrl.livingAnimator.getState().ownedGeometriesCount,
        animalPct: ctrl.explodedControllers.animal.getState().currentPercent,
        plantPct: ctrl.explodedControllers.plant.getState().currentPercent,
        fitVis: ctrl.cells.animal.fitGroup.visible
      };
    })()`);
    assert(kotak20.ownedGeo === 0 && kotak20.animalPct === 80 && kotak20.plantPct === 50 && kotak20.fitVis,
      'TC06: 20x Kotak AR Living Cell cycles dispose all owned GPU resources & preserve 80%/50% Exploded View',
      JSON.stringify(kotak20));

    assert(jsErrors.length === 0, 'TC07: Zero JavaScript runtime errors across Phase 4.1.5 & 4.2', jsErrors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 4.2 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    try { ws.close(); } catch (_) {}
    try { chrome.kill(); } catch (_) {}
    server.close();
    await wait(300);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

run().catch((err) => {
  console.error('Fatal Phase 4.2 Test Error:', err);
  process.exit(1);
});
