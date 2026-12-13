/**
 * Phase 4.1.1 — Exploded View UX, Dynamic Labels, Focus Camera, Fit All & Kotak ARSelNel Fix Suite
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACT_DIR = process.env.PHASE411_SHOT_DIR || 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 49192;
const CDP_PORT = 9292;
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
  const userDataDir = path.join(ROOT, '.tmp_p411_profile');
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
        jsErrors.push(m.params?.exceptionDetails?.text || 'Unknown JS exception');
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
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p411-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    // ── PART 1: CELLQUEST 3D DYNAMIC LABELS, FOCUS, BACK TO CELL, FIT ALL ────
    console.log('\n=== PART 1: CellQuest 3D — Dynamic Labels, Focus & Fit All ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_exploded=1` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getExplodedController()?.getState().attached)`);
      if (ready) break;
      await wait(250);
    }
    await ev(`const st = document.getElementById('cell-stage'); if (st) st.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(300);

    // Check link propagation to Kotak ARSelNel preserves ?ff_exploded=1
    const kotakLinkHref = await ev(`document.querySelector('a[href*="kotak_arselnel/code.html"]')?.getAttribute('href') || ''`);
    assert(kotakLinkHref.includes('ff_exploded=1'), 'TC01: CellQuest -> Kotak ARSelNel link preserves ?ff_exploded=1 when tester opted in', kotakLinkHref);

    // Dynamic Label Tracking: 0% vs 100% vs 0%
    const labTrack = await ev(`(() => {
      const ctrl = window.CellQuest3D.getExplodedController();
      const pos0 = window.CellQuest3D.getLabelPositions();
      ctrl.setTargetPercent(100, { immediate: true });
      const pos100 = window.CellQuest3D.getLabelPositions();
      ctrl.reset();
      const posBack = window.CellQuest3D.getLabelPositions();
      const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      return {
        nucShift: +dist(pos0.nucleus, pos100.nucleus).toFixed(3),
        mitoShift: +dist(pos0.mitochondria, pos100.mitochondria).toFixed(3),
        nucRestoreDrift: +dist(pos0.nucleus, posBack.nucleus).toFixed(6),
        mitoRestoreDrift: +dist(pos0.mitochondria, posBack.mitochondria).toFixed(6)
      };
    })()`);
    assert(labTrack.nucShift > 0.35 && labTrack.mitoShift > 0.35 && labTrack.nucRestoreDrift < 1e-4 && labTrack.mitoRestoreDrift < 1e-4,
      'TC02: Animal Cell labels dynamically track exploded organelles at 100% and restore exactly at 0%',
      JSON.stringify(labTrack));

    // Explode to 100% + Fit All screenshot
    await ev(`window.CellQuest3D.getExplodedController().setTargetPercent(100, { immediate: true }); window.CellQuest3D.fitAll(true);`);
    await wait(250);
    await snap('phase411_fit_all_100pct_desktop.png');

    // Focus Organelle (Nucleus) -> verify controls.target moves to exploded Nucleus centroid!
    await ev(`window.CellQuest3D.focusOrganelle('nucleus');`);
    await wait(650);
    const focusRes = await ev(`(() => {
      const tgt = window.CellQuest3D.getCameraTarget();
      const nuc = window.CellQuest3D.getLabelPositions().nucleus;
      const d = Math.hypot(tgt.x - nuc.x, tgt.y - nuc.y, tgt.z - nuc.z);
      const backVisible = document.querySelector('[data-exp="backCellBtn"]')?.style.display !== 'none';
      return { tgt, nuc, targetDistToNucleus: +d.toFixed(3), backVisible };
    })()`);
    assert(focusRes.targetDistToNucleus < 0.2 && focusRes.backVisible,
      'TC03: Focus Organelle smoothly aims OrbitControls.target at exploded Nucleus centroid',
      JSON.stringify(focusRes));
    await snap('phase411_focus_nucleus_desktop.png');

    // Back to Cell preserves 100% exploded state
    await ev(`window.CellQuest3D.backToCell();`);
    await wait(600);
    const backRes = await ev(`({
      pct: window.CellQuest3D.getExplodedController().getState().currentPercent,
      backHidden: document.querySelector('[data-exp="backCellBtn"]')?.style.display === 'none'
    })`);
    assert(backRes.pct === 100 && backRes.backHidden,
      'TC04: Back to Cell preserves 100% Exploded View state while returning camera to cell',
      JSON.stringify(backRes));

    // Reset View restores default camera WITHOUT resetting 100% exploded state
    await ev(`window.CellQuest3D.resetCameraOnly();`);
    await wait(550);
    const resetCamRes = await ev(`({
      cam: window.CellQuest3D.getCameraState(),
      pct: window.CellQuest3D.getExplodedController().getState().currentPercent
    })`);
    assert(Math.abs(resetCamRes.cam.x - 4.3) < 0.15 && resetCamRes.pct === 100,
      'TC05: Reset View restores default camera without forcing 0% reassembly',
      JSON.stringify(resetCamRes));

    // Show/Hide Labels toggle
    const toggleLabRes = await ev(`(() => {
      window.CellQuest3D.toggleLabels(false);
      const hiddenAll = Object.values(window.CellQuest3D.getLabelPositions()).every(l => l.hidden);
      window.CellQuest3D.toggleLabels(true);
      const someVisible = Object.values(window.CellQuest3D.getLabelPositions()).some(l => !l.hidden);
      return { hiddenAll, someVisible };
    })()`);
    assert(toggleLabRes.hiddenAll && toggleLabRes.someVisible,
      'TC06: Show/Hide Labels toggle hides and restores dynamic labels cleanly',
      JSON.stringify(toggleLabRes));

    // Plant Cell dynamic labels (Nucleus + Chloroplast + Vacuole)
    await ev(`window.CellQuest3D.switchCell('plant');`);
    for (let i = 0; i < 40; i++) {
      const ok = await ev(`window.CellQuest3D.getExplodedController()?.getState().cellType === 'plant'`);
      if (ok) break;
      await wait(250);
    }
    const plantLab = await ev(`(() => {
      const ctrl = window.CellQuest3D.getExplodedController();
      const p0 = window.CellQuest3D.getLabelPositions();
      ctrl.setTargetPercent(100, { immediate: true });
      const p100 = window.CellQuest3D.getLabelPositions();
      const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      return {
        nucShift: +dist(p0.nucleus, p100.nucleus).toFixed(3),
        chloroShift: +dist(p0.chloroplast, p100.chloroplast).toFixed(3),
        vacShift: +dist(p0.vacuole, p100.vacuole).toFixed(3)
      };
    })()`);
    assert(plantLab.nucShift > 0.35 && plantLab.chloroShift > 0.35 && plantLab.vacShift > 0.35,
      'TC07: Plant Cell dynamic labels track Nucleus, Chloroplast & Vacuole at 100%',
      JSON.stringify(plantLab));

    // Mobile 390x844 screenshot with dynamic labels + Fit All
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await ev(`window.CellQuest3D.resize(); window.CellQuest3D.fitAll(true); const d = window.CellQuest3D.getExplodedDock(); if (d) d.setCollapsed(false);`);
    await wait(300);
    const mobOv = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
    assert(!mobOv, 'TC08: Zero horizontal overflow on 390x844 Mobile with Exploded View & Dynamic Labels');
    await snap('phase411_cellquest_mobile_390x844.png');

    // ── PART 2: KOTAK ARSELNEL — REAL AR CONTROLLER & UI FIX PROOF ───────────
    console.log('\n=== PART 2: Kotak ARSelNel — AR Exploded View Visibility & Transform Proof ===');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    // 2a. Flag OFF (?ff_exploded=0) in Kotak ARSelNel -> 0 immersive scripts, 0 dock
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_exploded=0` });
    await wait(1200);
    const kotakOff = await ev(`({
      flag: window.ArselnelFeatureFlags?.isEnabled('explodedView'),
      immScripts: Array.from(document.scripts).filter(s => (s.src || '').includes('/immersive/')).length,
      hasDock: !!document.getElementById('arselnel-exploded-dock')
    })`);
    assert(kotakOff.flag === false && kotakOff.immScripts === 0 && !kotakOff.hasDock,
      'TC09: Kotak ARSelNel Flag OFF (?ff_exploded=0) loads 0 immersive scripts & injects 0 dock',
      JSON.stringify(kotakOff));

    // 2b. Flag ON (?ff_exploded=1) in Kotak ARSelNel -> initialize AR scene & trigger real Animal & Plant model loads!
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_exploded=1` });
    await wait(1500);
    // Simulate MindAR scene initialization (since headless Chrome has no physical webcam) + marker detection
    await ev(`(() => {
      if (window.CellQuestARController && window.THREE) {
        if (!window.CellQuestARController.animalHolder) {
          const simScene = new THREE.Scene();
          const simAnchor = new THREE.Group();
          const simCam = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 100);
          simScene.add(simAnchor);
          window.CellQuestARController.init(simScene, simAnchor, simCam, null);
        }
        window.CellQuestARController.loadModel('animal');
      }
    })()`);
    for (let i = 0; i < 40; i++) {
      const ok = await ev(`!!(window.CellQuestARController?.explodedControllers?.animal?.getState().attached)`);
      if (ok) break;
      await wait(250);
    }

    const kotakAnimal = await ev(`(() => {
      const dock = document.getElementById('arselnel-exploded-dock');
      const style = dock ? window.getComputedStyle(dock) : null;
      const ctrl = window.CellQuestARController?.explodedControllers?.animal;
      if (!ctrl) return { attached: false };
      const nucSnap = ctrl.registry.groups.find(g => g.groupId === 'animal_nucleus')?.members[0];
      const posBefore = nucSnap ? nucSnap.node.position.clone() : null;
      ctrl.setTargetPercent(100, { immediate: true });
      const posAfter = nucSnap ? nucSnap.node.position.clone() : null;
      const shift = (posBefore && posAfter) ? +posBefore.distanceTo(posAfter).toFixed(3) : 0;
      ctrl.reset();
      const restoreDrift = ctrl.verifyExactRestore().maxDrift;
      // Keep at 100% for screenshot
      ctrl.setTargetPercent(100, { immediate: true });
      return {
        attached: ctrl.getState().attached,
        dockVisible: !!(dock && !dock.classList.contains('ars-exp-hidden') && style.display !== 'none'),
        dockZIndex: style ? Number(style.zIndex) : 0,
        nucleusMeshShift: shift,
        restoreDrift
      };
    })()`);
    assert(kotakAnimal.attached && kotakAnimal.dockVisible && kotakAnimal.dockZIndex >= 2500 && kotakAnimal.nucleusMeshShift > 0.3 && kotakAnimal.restoreDrift < 1e-5,
      'TC10: Kotak ARSelNel dock visible above AR HUD (z-index>=2500) & transforms real AR GLB meshes',
      JSON.stringify(kotakAnimal));

    // Also load Plant Cell simultaneously -> verify independent dual-cell controllers & tabs!
    await ev(`if (window.CellQuestARController) { window.CellQuestARController.loadModel('plant'); }`);
    for (let i = 0; i < 40; i++) {
      const ok = await ev(`!!(window.CellQuestARController?.explodedControllers?.plant?.getState().attached)`);
      if (ok) break;
      await wait(250);
    }
    const kotakDual = await ev(`(() => {
      const cA = window.CellQuestARController?.explodedControllers?.animal;
      const cP = window.CellQuestARController?.explodedControllers?.plant;
      const tabs = document.querySelectorAll('.ars-exp-cell-tab').length;
      return {
        animalPct: cA?.getState().currentPercent,
        plantPct: cP?.getState().currentPercent,
        cellTabsCount: tabs
      };
    })()`);
    assert(kotakDual.animalPct === 100 && kotakDual.plantPct === 0 && kotakDual.cellTabsCount === 2,
      'TC11: Kotak ARSelNel dual-cell controllers independent (Animal=100%, Plant=0%, 2 cell tabs)',
      JSON.stringify(kotakDual));
    await snap('phase411_kotak_exploded_dock_desktop.png');

    assert(jsErrors.length === 0, 'TC12: Zero JavaScript runtime errors across all Phase 4.1.1 tests', jsErrors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 4.1.1 SUMMARY: ${passed} passed, ${failed} failed`);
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
  console.error('Fatal Phase 4.1.1 Test Error:', err);
  process.exit(1);
});
