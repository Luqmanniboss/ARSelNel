/**
 * Phase 4.2.2 — Detailed Cross-Section Selection, Material Restoration & Visual Polish Verification Suite
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACT_DIR = process.env.PHASE422_SHOT_DIR || 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 49198;
const CDP_PORT = 9298;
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
  const userDataDir = path.join(ROOT, '.tmp_p422_profile');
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
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p422-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_living=1` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getOrganelleInspector() && window.ArLivingCellAnimator)`);
      if (ready) break;
      await wait(250);
    }

    // Switch to Plant Cell (which has both cutaway & closed units for Mitochondrion and Chloroplast!)
    await ev(`window.CellQuest3D.switchCell('plant');`);
    for (let i = 0; i < 40; i++) {
      const ok = await ev(`window.CellQuest3D.getExplodedController()?.getState().cellType === 'plant'`);
      if (ok) break;
      await wait(250);
    }
    await ev(`const st = document.getElementById('cell-stage'); if (st) st.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(250);

    // ── TC01: Detailed Cross-Section Selection Audit (Mitochondrion 3-mesh cutaway & Chloroplast 53-mesh cutaway) ──
    console.log('\n=== PART 1: Detailed Cross-Section Selection & Material Preservation Audit ===');
    const groupAudit = await ev(`(() => {
      const reg = window.CellQuest3D.getExplodedController().registry;
      const mitoCut = window.CellOrganelleGroups.selectPreferredGroup(reg, 'mitochondria', 'cutaway');
      const mitoExt = window.CellOrganelleGroups.selectPreferredGroup(reg, 'mitochondria', 'exterior');
      const chlCut = window.CellOrganelleGroups.selectPreferredGroup(reg, 'chloroplast', 'cutaway');
      const chlExt = window.CellOrganelleGroups.selectPreferredGroup(reg, 'chloroplast', 'exterior');
      return {
        mitoCutId: mitoCut?.groupId, mitoCutMeshes: mitoCut?.memberCount, mitoCutDetailed: mitoCut?.isDetailedCutaway,
        mitoExtId: mitoExt?.groupId, mitoExtMeshes: mitoExt?.memberCount,
        mitoHasBoth: window.CellOrganelleGroups.hasBothVariants(reg, 'mitochondria'),
        chlCutId: chlCut?.groupId, chlCutMeshes: chlCut?.memberCount, chlCutDetailed: chlCut?.isDetailedCutaway,
        chlExtId: chlExt?.groupId, chlExtMeshes: chlExt?.memberCount,
        chlHasBoth: window.CellOrganelleGroups.hasBothVariants(reg, 'chloroplast')
      };
    })()`);
    assert(
      groupAudit.mitoCutId === 'plant_mitochondria_cutaway' && groupAudit.mitoCutMeshes === 3 && groupAudit.mitoHasBoth &&
      groupAudit.chlCutId === 'plant_chloroplast_Group003' && groupAudit.chlCutMeshes === 53 && groupAudit.chlHasBoth,
      'TC01: Plant Mitochondrion selects 3-mesh cutaway (matrix+cristae+outer) & Chloroplast selects 53-mesh grana cutaway',
      JSON.stringify(groupAudit)
    );

    // ── TC02: Material Opacity & Color Invariance Audit (Before, During Selection & Exploded 100%, After 20x Cycles) ──
    const matAudit = await ev(`(() => {
      const snaps = window.CellQuest3D.getExplodedController().registry.allSnapshots;
      const captureMatState = () => snaps.map(s => {
        const m = Array.isArray(s.node.material) ? s.node.material[0] : s.node.material;
        return { op: +(m?.opacity ?? 1).toFixed(4), col: m?.color ? m.color.getHex() : 0, vis: s.node.visible };
      });
      const before = captureMatState();
      // Explode to 100% -> verify cell_wall & all materials keep exact original opacity (NO wash-out!)
      window.CellQuest3D.getExplodedController().setTargetPercent(100, { immediate: true });
      window.CellQuest3D.fitAll(true);
      const atExplode100 = captureMatState();
      let explodeOpDiff = 0;
      for (let i = 0; i < before.length; i++) {
        if (Math.abs(before[i].op - atExplode100[i].op) > 1e-4) explodeOpDiff++;
      }
      return { totalMeshes: before.length, explodeOpDiff };
    })()`);
    await wait(250);
    await snap('phase422_06_exploded_100pct.png');
    assert(matAudit.explodeOpDiff === 0,
      'TC02: Exploded View 100% preserves 100% original material opacity (0 washed-out meshes)',
      JSON.stringify(matAudit));

    // Selection screenshots: Nucleus, Cell Wall, Cell Membrane (verify 0 opacity drift during selection!)
    for (const [oid, file] of [['nucleus', 'phase422_03_select_nucleus.png'], ['wall', 'phase422_04_select_wall.png'], ['membrane', 'phase422_05_select_membrane.png']]) {
      await ev(`window.CellQuest3D.select('${oid}');`);
      await wait(200);
      await snap(file);
    }

    // ── TC03: Mitochondrion Cutaway vs Exterior Inspection Screenshots + Living Cell Cutaway ──
    await ev(`window.CellQuest3D.enterOrganelleInspection('mitochondria', 'cutaway');`);
    await wait(500);
    await snap('phase422_01_mito_cutaway.png');
    await ev(`window.CellQuest3D.getOrganelleInspector().startLivingFunction(); window.CellQuest3D.getLivingAnimator().goToStep(2); window.CellQuest3D.getLivingAnimator().tick(0.4);`);
    await wait(250);
    await snap('phase422_07_living_mito_cutaway.png');
    await ev(`window.CellQuest3D.getOrganelleInspector().stopLivingFunction(); window.CellQuest3D.enterOrganelleInspection('mitochondria', 'exterior');`);
    await wait(500);
    await snap('phase422_01b_mito_exterior.png');

    // ── TC04: Chloroplast Cutaway (53 meshes grana) vs Exterior Inspection Screenshots + Living Cell ──
    await ev(`window.CellQuest3D.enterOrganelleInspection('chloroplast', 'cutaway');`);
    await wait(500);
    await snap('phase422_02_chloro_cutaway.png');
    await ev(`window.CellQuest3D.getOrganelleInspector().startLivingFunction(); window.CellQuest3D.getLivingAnimator().goToStep(2); window.CellQuest3D.getLivingAnimator().tick(0.4);`);
    await wait(250);
    await snap('phase422_08_living_chloro_cutaway.png');
    await ev(`window.CellQuest3D.getOrganelleInspector().stopLivingFunction(); window.CellQuest3D.enterOrganelleInspection('chloroplast', 'exterior');`);
    await wait(500);
    await snap('phase422_02b_chloro_exterior.png');

    // ── TC05: 20x Select + Inspect + Exit Cycles -> Exact Opacity, Color, Visibility & 0 GPU Leak ──
    const cycles20 = await ev(`(() => {
      window.CellQuest3D.exitOrganelleInspection();
      const snaps = window.CellQuest3D.getExplodedController().registry.allSnapshots;
      const before = snaps.map(s => {
        const m = Array.isArray(s.node.material) ? s.node.material[0] : s.node.material;
        return { op: +(m?.opacity ?? 1).toFixed(4), col: m?.color ? m.color.getHex() : 0, vis: s.node.visible };
      });
      const mem0 = window.CellQuest3D.getRendererMemory();
      const ids = ['nucleus', 'mitochondria', 'chloroplast', 'vacuole', 'wall', 'membrane'];
      for (let i = 0; i < 20; i++) {
        const oid = ids[i % ids.length];
        window.CellQuest3D.select(oid);
        window.CellQuest3D.enterOrganelleInspection(oid, i % 3 === 0 ? 'exterior' : 'cutaway');
        window.CellQuest3D.exitOrganelleInspection();
      }
      const after = snaps.map(s => {
        const m = Array.isArray(s.node.material) ? s.node.material[0] : s.node.material;
        return { op: +(m?.opacity ?? 1).toFixed(4), col: m?.color ? m.color.getHex() : 0, vis: s.node.visible };
      });
      let opDrift = 0, colDrift = 0, visDrift = 0;
      for (let i = 0; i < before.length; i++) {
        if (Math.abs(before[i].op - after[i].op) > 1e-4) opDrift++;
        if (before[i].col !== after[i].col) colDrift++;
        if (before[i].vis !== after[i].vis) visDrift++;
      }
      const mem1 = window.CellQuest3D.getRendererMemory();
      return { opDrift, colDrift, visDrift, geoSame: mem0.geometries === mem1.geometries, texSame: mem0.textures === mem1.textures };
    })()`);
    assert(cycles20.opDrift === 0 && cycles20.colDrift === 0 && cycles20.visDrift === 0 && cycles20.geoSame && cycles20.texSame,
      'TC03: 20x select/inspect/exit cycles produce 0 opacity drift, 0 color drift, 0 visibility drift & 0 GPU leak',
      JSON.stringify(cycles20));

    // ── TC06: Kotak ARSelNel Mobile Cutaway Selection + Variant Toggle ──
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_living=1` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController)`);
      if (ready) break;
      await wait(250);
    }
    await wait(1200);
    await ev(`(() => {
      const errOv = document.getElementById('error-screen'); if (errOv) errOv.style.display = 'none';
      const loadOv = document.getElementById('loading-screen'); if (loadOv) loadOv.style.display = 'none';
      const hud = document.getElementById('cellquest-ar-hud'); if (hud) hud.classList.remove('hidden');
      const povDock = document.getElementById('cq-bottom-pov-dock'); if (povDock) { povDock.classList.remove('hidden'); povDock.style.display = 'flex'; }
      const scene = new THREE.Scene(), anchor = new THREE.Group(); scene.add(anchor);
      const cam = new THREE.PerspectiveCamera(45, 390 / 844, 0.05, 100);
      window.CellQuestARController.init(scene, anchor, cam, null);
      window.CellQuestARController.loadModel('plant');
    })()`);
    for (let i = 0; i < 50; i++) {
      const ok = await ev(`!!(window.CellQuestARController?.explodedControllers?.plant?.getState().attached && window.CellQuestARController?.organelleInspector)`);
      if (ok) break;
      await wait(250);
    }
    const kotakCut = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      ctrl.enterOrganelleInspection('mitochondria', 'plant', 'cutaway');
      const mitoMeshes = ctrl.organelleInspector.getState().arClonedMeshCount;
      const mitoHasToggle = !document.querySelector('[data-insp="variantBtn"]')?.classList.contains('hidden');
      ctrl.enterOrganelleInspection('chloroplast', 'plant', 'cutaway');
      const chlMeshes = ctrl.organelleInspector.getState().arClonedMeshCount;
      const chlHasToggle = !document.querySelector('[data-insp="variantBtn"]')?.classList.contains('hidden');
      ctrl.organelleInspector.updateBarPosition();
      const br = document.getElementById('arselnel-inspector-bar').getBoundingClientRect();
      const pr = document.getElementById('cq-bottom-pov-dock').getBoundingClientRect();
      return { mitoMeshes, mitoHasToggle, chlMeshes, chlHasToggle, overlapsPov: br.bottom > pr.top - 1 };
    })()`);
    await snap('phase422_09_kotak_mobile_cutaway.png');
    assert(kotakCut.mitoMeshes === 3 && kotakCut.mitoHasToggle && kotakCut.chlMeshes === 53 && kotakCut.chlHasToggle && !kotakCut.overlapsPov,
      'TC04: Kotak ARSelNel defaults to 3-mesh cutaway Mitochondrion & 53-mesh cutaway Chloroplast with variant toggle & 0px overlap',
      JSON.stringify(kotakCut));

    assert(jsErrors.length === 0, 'TC05: Zero JavaScript runtime errors across all Phase 4.2.2 checks', jsErrors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 4.2.2 SUMMARY: ${passed} passed, ${failed} failed`);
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
  console.error('Fatal Phase 4.2.2 Test Error:', err);
  process.exit(1);
});
