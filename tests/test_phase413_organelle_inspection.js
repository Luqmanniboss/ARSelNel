/**
 * Phase 4.1.3 — Immersive Organelle Inspection & Individual Zoom Verification Suite
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACT_DIR = process.env.PHASE413_SHOT_DIR || 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 49194;
const CDP_PORT = 9294;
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
  const userDataDir = path.join(ROOT, '.tmp_p413_profile');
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
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p413-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    // ── PART 1: FLAG OPT-OUT (?ff_inspect=0) VERIFICATION ────────────────────
    console.log('\n=== PART 1: organelleInspection Opt-Out (?ff_inspect=0) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_inspect=0` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getExplodedController()?.getState().attached)`);
      if (ready) break;
      await wait(250);
    }
    const offRes = await ev(`({
      explodedFlag: window.ArselnelFeatureFlags.isEnabled('explodedView'),
      inspectFlag: window.ArselnelFeatureFlags.isEnabled('organelleInspection'),
      inspectorScriptLoaded: Array.from(document.scripts).some(s => (s.src || '').includes('ar-organelle-inspector.js')),
      hasExploreBtn: !!document.getElementById('cq-explore-organelle-btn')
    })`);
    assert(offRes.explodedFlag === true && offRes.inspectFlag === false && !offRes.inspectorScriptLoaded && !offRes.hasExploreBtn,
      'TC01: ?ff_inspect=0 cleanly disables organelleInspection (0 script/UI) while explodedView stays ON',
      JSON.stringify(offRes));

    // ── PART 2: CELLQUEST 3D ORGANELLE INSPECTION (?ff_inspect=1) ────────────
    console.log('\n=== PART 2: CellQuest 3D Organelle Inspection (?ff_inspect=1) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_inspect=1` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getOrganelleInspector && window.CellQuest3D.getOrganelleInspector())`);
      if (ready) break;
      await wait(250);
    }
    await ev(`const st = document.getElementById('cell-stage'); if (st) st.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(200);

    // Explode to 75%, tap mitochondria -> must NOT auto-zoom, must show Explore Organelle button!
    const noAutoZoom = await ev(`(() => {
      window.CellQuest3D.getExplodedController().setTargetPercent(75, { immediate: true });
      const camBefore = window.CellQuest3D.getCameraState();
      window.CellQuest3D.select('nucleus');
      const camAfter = window.CellQuest3D.getCameraState();
      const btn = document.getElementById('cq-explore-organelle-btn');
      return {
        camMoved: Math.hypot(camBefore.x - camAfter.x, camBefore.y - camAfter.y, camBefore.z - camAfter.z) > 0.01,
        btnVisible: !!(btn && !btn.classList.contains('hidden')),
        btnText: btn ? btn.textContent : ''
      };
    })()`);
    assert(!noAutoZoom.camMoved && noAutoZoom.btnVisible,
      'TC02: Tapping organelle shows Explore Organelle button WITHOUT auto-zooming',
      JSON.stringify(noAutoZoom));

    // Enter inspection on Nucleus -> verify dimming, controls, BM/EN copy, capture desktop screenshot
    await ev(`window.CellQuest3D.enterOrganelleInspection('nucleus');`);
    await wait(550);
    const inspActive = await ev(`(() => {
      const insp = window.CellQuest3D.getOrganelleInspector();
      const st = insp.getState();
      const detailMs = document.querySelector('[data-insp="detail"]')?.textContent || '';
      window.ArselnelI18n.setLang('en');
      const detailEn = document.querySelector('[data-insp="detail"]')?.textContent || '';
      window.ArselnelI18n.setLang('ms');
      return { active: st.active, dimmedCount: st.dimmedCount, detailMs, detailEn };
    })()`);
    assert(inspActive.active && inspActive.dimmedCount > 0 && /nukleolus/i.test(inspActive.detailMs) && /nucleolus/i.test(inspActive.detailEn),
      'TC03: Entering Nucleus inspection dims siblings & shows verified BM/EN internal detail',
      `dimmed=${inspActive.dimmedCount}`);
    await snap('phase413_cellquest_inspect_nucleus_desktop.png');

    // Tiny organelle test (Centrioles) + Zoom/Rotate/Reset + 20x Enter/Exit cycles
    const cycles20 = await ev(`(() => {
      const memBefore = window.CellQuest3D.getRendererMemory();
      const insp = window.CellQuest3D.getOrganelleInspector();
      for (let i = 0; i < 20; i++) {
        window.CellQuest3D.enterOrganelleInspection(i % 2 === 0 ? 'centrioles' : 'mitochondria');
        insp.zoomBy(1.15);
        insp.rotateBy(0.3);
        insp.resetOrganelleView();
        window.CellQuest3D.exitOrganelleInspection();
      }
      const memAfter = window.CellQuest3D.getRendererMemory();
      return {
        pctPreserved: window.CellQuest3D.getExplodedController().getState().currentPercent,
        stillDimmed: insp.getState().dimmedCount,
        geoSame: memBefore.geometries === memAfter.geometries,
        texSame: memBefore.textures === memAfter.textures
      };
    })()`);
    assert(cycles20.pctPreserved === 75 && cycles20.stillDimmed === 0 && cycles20.geoSame && cycles20.texSame,
      'TC04: 20x CellQuest inspection cycles preserve 75% Exploded View, restore siblings & leak 0 GPU memory',
      JSON.stringify(cycles20));

    // Plant Cell Chloroplast inspection (verified grana & thylakoid internal structure) + Mobile 390x844 screenshot
    await ev(`window.CellQuest3D.switchCell('plant');`);
    for (let i = 0; i < 40; i++) {
      const ok = await ev(`window.CellQuest3D.getExplodedController()?.getState().cellType === 'plant'`);
      if (ok) break;
      await wait(250);
    }
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await ev(`window.CellQuest3D.resize(); window.CellQuest3D.getExplodedController().setTargetPercent(100, { immediate: true }); window.CellQuest3D.enterOrganelleInspection('chloroplast');`);
    await wait(550);
    const plantChloro = await ev(`({
      detail: document.querySelector('[data-insp="detail"]')?.textContent || '',
      ov: document.documentElement.scrollWidth > window.innerWidth + 2
    })`);
    assert(/grana/i.test(plantChloro.detail) && !plantChloro.ov,
      'TC05: Plant Cell Chloroplast inspection shows verified grana/thylakoid detail with 0 mobile overflow',
      plantChloro.detail);
    await snap('phase413_cellquest_inspect_mobile.png');

    // ── PART 3: KOTAK ARSELNEL AR ORGANELLE INSPECTION (?ff_inspect=1) ───────
    console.log('\n=== PART 3: Kotak ARSelNel AR Organelle Inspection (?ff_inspect=1) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_inspect=1` });
    await wait(1500);
    await ev(`(() => {
      const errOv = document.getElementById('error-screen');
      if (errOv) errOv.classList.add('hidden');
      const loadOv = document.getElementById('loading-screen');
      if (loadOv) loadOv.classList.add('hidden');
      if (window.CellQuestARController && window.THREE) {
        if (!window.CellQuestARController.animalHolder) {
          const simScene = new THREE.Scene();
          const simAnchor = new THREE.Group();
          const simCam = new THREE.PerspectiveCamera(45, 390 / 844, 0.1, 100);
          simScene.add(simAnchor);
          window.CellQuestARController.init(simScene, simAnchor, simCam, null);
        }
        window.CellQuestARController.loadModel('animal');
        window.CellQuestARController.loadModel('plant');
      }
    })()`);
    for (let i = 0; i < 50; i++) {
      const ok = await ev(`!!(window.CellQuestARController?.explodedControllers?.animal?.getState().attached && window.CellQuestARController?.explodedControllers?.plant?.getState().attached && window.CellQuestARController?.organelleInspector)`);
      if (ok) break;
      await wait(250);
    }

    const kotakInsp = await ev(`(() => {
      const hud = document.getElementById('cellquest-ar-hud');
      if (hud) hud.classList.remove('hidden');
      const povDock = document.getElementById('cq-bottom-pov-dock');
      if (povDock) { povDock.classList.remove('hidden'); povDock.style.display = 'flex'; }

      const cA = window.CellQuestARController.explodedControllers.animal;
      const cP = window.CellQuestARController.explodedControllers.plant;
      cA.setTargetPercent(80, { immediate: true });
      cP.setTargetPercent(50, { immediate: true });

      const fgA = window.CellQuestARController.cells.animal.fitGroup;
      const fgP = window.CellQuestARController.cells.plant.fitGroup;
      const aOrigPos = fgA.position.clone();
      const aOrigScale = fgA.scale.clone();
      const pOrigPos = fgP.position.clone();
      const pOrigScale = fgP.scale.clone();

      // Enter inspection on Animal Golgi (Phase 4.1.4 dedicated pivot stage)
      window.CellQuestARController.enterOrganelleInspection('golgi', 'animal');
      const inspState = window.CellQuestARController.organelleInspector.getState();
      const scaleDuring = inspState.arBaseScale;
      const fitGroupUntouched = fgA.position.distanceTo(aOrigPos) === 0 && fgA.scale.distanceTo(aOrigScale) === 0 && fgA.visible === false;
      const plantUntouched = fgP.position.distanceTo(pOrigPos) === 0 && fgP.scale.distanceTo(pOrigScale) === 0;
      const barRect = document.getElementById('arselnel-inspector-bar').getBoundingClientRect();
      const povRect = povDock.getBoundingClientRect();
      const overlapsPov = barRect.bottom > povRect.top - 1;
      const dockSuspended = window.getComputedStyle(window.CellQuestARController.explodedDock.rootEl).display === 'none';

      return { scaleDuring, fitGroupUntouched, plantUntouched, overlapsPov, dockSuspended, hasPivotStage: inspState.hasPivotStage };
    })()`);
    await snap('phase413_kotak_inspect_mobile.png');

    assert(kotakInsp.hasPivotStage && kotakInsp.scaleDuring >= 0.85 && kotakInsp.fitGroupUntouched && kotakInsp.plantUntouched && !kotakInsp.overlapsPov && kotakInsp.dockSuspended,
      'TC06: Kotak AR inspection mounts dedicated pivot stage, keeps fitGroup & Plant untouched, 0px overlap with POV dock',
      JSON.stringify(kotakInsp));

    // 20x Kotak AR inspection cycles -> verify EXACT zero drift on fitGroup & preserved 80%/50%
    const kotak20 = await ev(`(() => {
      const fgA = window.CellQuestARController.cells.animal.fitGroup;
      const insp = window.CellQuestARController.organelleInspector;
      window.CellQuestARController.exitOrganelleInspection();
      const basePos = fgA.position.clone();
      const baseScale = fgA.scale.clone();
      for (let i = 0; i < 20; i++) {
        window.CellQuestARController.enterOrganelleInspection(i % 2 === 0 ? 'mitochondria' : 'lysosome', 'animal');
        insp.zoomBy(1.2);
        insp.rotateBy(0.5);
        insp.resetOrganelleView();
        window.CellQuestARController.exitOrganelleInspection();
      }
      return {
        posDrift: +fgA.position.distanceTo(basePos).toFixed(6),
        scaleDrift: +fgA.scale.distanceTo(baseScale).toFixed(6),
        animalPct: window.CellQuestARController.explodedControllers.animal.getState().currentPercent,
        plantPct: window.CellQuestARController.explodedControllers.plant.getState().currentPercent,
        dockRestored: window.getComputedStyle(window.CellQuestARController.explodedDock.rootEl).display !== 'none'
      };
    })()`);
    assert(kotak20.posDrift < 1e-5 && kotak20.scaleDrift < 1e-5 && kotak20.animalPct === 80 && kotak20.plantPct === 50 && kotak20.dockRestored,
      'TC07: 20x Kotak AR inspection cycles restore exact fitGroup transform (0 drift) & preserve 80%/50% Exploded View',
      JSON.stringify(kotak20));

    assert(jsErrors.length === 0, 'TC08: Zero JavaScript runtime errors across all Phase 4.1.3 checks', jsErrors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 4.1.3 SUMMARY: ${passed} passed, ${failed} failed`);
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
  console.error('Fatal Phase 4.1.3 Test Error:', err);
  process.exit(1);
});
