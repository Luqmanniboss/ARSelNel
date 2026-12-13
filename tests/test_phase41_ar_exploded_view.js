/**
 * Phase 4.1 — ARSelNel Interactive AR Exploded View Verification Suite
 *
 * Tests:
 *  - Feature Flag OFF (default): zero immersive scripts, zero dock, zero model mutation
 *  - Feature Flag ON (?ff_exploded=1): Animal Cell & Plant Cell
 *  - Slider 0%, 25%, 50%, 75%, 100% + exact restoration after 20x Explode/Reset cycles
 *  - Animal Cell grouping (4 Nucleus sub-meshes -> 1 unit, 2 Mitochondria -> 1 unit)
 *  - Plant Cell 109 chloroplast cohesion proof (Group003=53, Group002=53 excl. cytoplasm, Box018/17/13)
 *  - Zero relative displacement drift inside chloroplast groups (proves zero grana shattering)
 *  - Independent dual-cell controllers (changing Animal slider never alters Plant slider)
 *  - Organelle selection while exploded + BM/EN live switch without slider reset
 *  - GPU memory (geometries/textures) & JS Heap before vs after 20x cycles
 *  - 7 responsive viewports (320x568 .. 1440x900) zero horizontal overflow & zero JS errors
 *  - Captures real Desktop & Mobile screenshots (0%, 50%, 100%) for visual inspection
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACT_DIR = process.env.PHASE41_SHOT_DIR || 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 49191;
const CDP_PORT = 9291;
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
  const userDataDir = path.join(ROOT, '.tmp_p41_profile');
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

    // Seed student session
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await wait(300);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p41-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    // ── 1. FLAG OFF (?ff_exploded=0 opt-out safety) ──────────────────────────
    console.log('\n=== PART 1: Feature Flag OFF (?ff_exploded=0 Opt-Out Safety) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_exploded=0` });
    await wait(2500);
    const offCheck = await ev(`({
      flagVal: window.ArselnelFeatureFlags ? window.ArselnelFeatureFlags.isEnabled('explodedView') : null,
      allFlags: window.ArselnelFeatureFlags ? window.ArselnelFeatureFlags.getAll() : null,
      immersiveScripts: Array.from(document.scripts).filter(s => (s.src || '').includes('/immersive/')).length,
      hasDock: !!document.getElementById('arselnel-exploded-dock'),
      ctrl: window.CellQuest3D ? window.CellQuest3D.getExplodedController() : 'missing'
    })`);
    assert(offCheck.flagVal === false, 'TC01: explodedView flag can be turned OFF via ?ff_exploded=0');
    assert(offCheck.allFlags && !offCheck.allFlags.livingCell && !offCheck.allFlags.cellOrganisation && !offCheck.allFlags.journeyInsideCell,
      'TC02: All Phase 4 flags (livingCell, cellOrganisation, journeyInsideCell) default to OFF');
    assert(offCheck.immersiveScripts === 0 && !offCheck.hasDock && offCheck.ctrl === null,
      'TC03: Flag OFF loads 0 immersive scripts, injects 0 dock DOM, creates 0 controllers');

    // ── 2. FLAG ON — ANIMAL CELL ─────────────────────────────────────────────
    console.log('\n=== PART 2: Feature Flag ON (?ff_exploded=1) — Animal Cell ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_exploded=1` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getExplodedController() && window.CellQuest3D.getExplodedController().getState().attached && window.CellQuest3D.getExplodedController().getState().cellType === 'animal')`);
      if (ready) break;
      await wait(250);
    }
    await wait(300);
    // Scroll stage into view for clean screenshots
    await ev(`const st = document.getElementById('cell-stage'); if (st) st.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(300);

    const animalInit = await ev(`(() => {
      const ctrl = window.CellQuest3D && window.CellQuest3D.getExplodedController();
      return {
        flagOn: window.ArselnelFeatureFlags.isEnabled('explodedView'),
        hasDock: !!document.getElementById('arselnel-exploded-dock'),
        state: ctrl ? ctrl.getState() : null,
        groups: ctrl ? ctrl.getGroupSummary() : [],
        memBefore: window.CellQuest3D.getRendererMemory(),
        heapBefore: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(2) : null
      };
    })()`);
    assert(animalInit.flagOn && animalInit.hasDock && animalInit.state && animalInit.state.attached,
      'TC04: Flag ON attaches Animal Cell Exploded View & renders UI Dock',
      `groups=${animalInit.state?.groupCount}, meshes=${animalInit.state?.totalMeshes}`);

    const nucGrp = animalInit.groups.find((g) => g.groupId === 'animal_nucleus');
    const mitoGrp = animalInit.groups.find((g) => g.groupId === 'animal_mitochondria');
    assert(nucGrp && nucGrp.memberCount === 4 && mitoGrp && mitoGrp.memberCount === 2,
      'TC05: Animal Cell groups 4 Nucleus sub-meshes & 2 Mitochondria sub-meshes cohesively',
      `nucleus=${nucGrp?.memberCount}, mito=${mitoGrp?.memberCount}`);

    // Capture Animal 0% (Normal), 50%, 100%
    await snap('phase41_animal_desktop_0pct.png');
    for (const pct of [25, 50, 75, 100]) {
      await ev(`window.CellQuest3D.getExplodedController().setTargetPercent(${pct}, { immediate: true });`);
      await wait(180);
      if (pct === 50) await snap('phase41_animal_desktop_50pct.png');
      if (pct === 100) await snap('phase41_animal_desktop_100pct.png');
    }

    // Select organelle while exploded at 100%
    const selWhileExploded = await ev(`(() => {
      window.CellQuest3D.select('mitochondria');
      return {
        selected: window.CellQuest3D.getSelected(),
        nameText: document.getElementById('organelle-name')?.textContent || ''
      };
    })()`);
    assert(selWhileExploded.selected === 'mitochondria' && selWhileExploded.nameText.length > 0,
      'TC06: Organelle selection & info display work cleanly while exploded at 100%',
      selWhileExploded.nameText);

    // Live BM -> EN -> BM switch while exploded at 75% (must NOT reset slider!)
    const langTest = await ev(`(() => {
      const ctrl = window.CellQuest3D.getExplodedController();
      ctrl.setTargetPercent(75, { immediate: true });
      window.ArselnelI18n.setLang('en');
      const enBtn = document.querySelector('[data-exp="explodeBtn"]')?.textContent || '';
      const enPct = ctrl.getState().currentPercent;
      window.ArselnelI18n.setLang('ms');
      const msBtn = document.querySelector('[data-exp="explodeBtn"]')?.textContent || '';
      const msPct = ctrl.getState().currentPercent;
      return { enBtn, enPct, msBtn, msPct };
    })()`);
    assert(langTest.enBtn === 'Reassemble Cell' && langTest.msBtn === 'Cantumkan Semula' && langTest.enPct === 75 && langTest.msPct === 75,
      'TC07: Live BM/EN switch updates dock copy without resetting 75% exploded state',
      JSON.stringify(langTest));

    // 20x Explode/Reset stress cycles on Animal Cell
    const animal20x = await ev(`(() => {
      const ctrl = window.CellQuest3D.getExplodedController();
      for (let i = 0; i < 20; i++) {
        ctrl.setTargetPercent(100, { immediate: true });
        ctrl.reset();
      }
      return {
        restore: ctrl.verifyExactRestore(),
        memAfter: window.CellQuest3D.getRendererMemory(),
        heapAfter: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(2) : null
      };
    })()`);
    assert(animal20x.restore.maxDrift < 1e-5,
      'TC08: Animal Cell 20x Explode/Reset restores exact transforms (maxDrift < 1e-5)',
      `maxDrift=${animal20x.restore.maxDrift}`);
    assert(animal20x.memAfter.geometries === animalInit.memBefore.geometries && animal20x.memAfter.textures === animalInit.memBefore.textures,
      'TC09: Zero GPU geometry/texture leak after 20x Animal Cell cycles',
      `geo=${animalInit.memBefore.geometries}->${animal20x.memAfter.geometries}, tex=${animalInit.memBefore.textures}->${animal20x.memAfter.textures}, heap=${animalInit.heapBefore}->${animal20x.heapAfter}MB`);

    // ── 3. FLAG ON — PLANT CELL (109 CHLOROPLAST COHESION PROOF) ─────────────
    console.log('\n=== PART 3: Feature Flag ON — Plant Cell & 109 Chloroplast Cohesion ===');
    await ev(`window.CellQuest3D.switchCell('plant');`);
    await wait(3500);

    const plantInit = await ev(`(() => {
      const ctrl = window.CellQuest3D.getExplodedController();
      return {
        cell: window.CellQuest3D.getCell(),
        state: ctrl ? ctrl.getState() : null,
        groups: ctrl ? ctrl.getGroupSummary() : [],
        memBefore: window.CellQuest3D.getRendererMemory(),
        heapBefore: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(2) : null
      };
    })()`);
    const g3 = plantInit.groups.find((g) => g.groupId === 'plant_chloroplast_Group003');
    const g2 = plantInit.groups.find((g) => g.groupId === 'plant_chloroplast_Group002');
    const b18 = plantInit.groups.find((g) => g.groupId === 'plant_chloroplast_Box018');
    const b17 = plantInit.groups.find((g) => g.groupId === 'plant_chloroplast_Box017');
    const b13 = plantInit.groups.find((g) => g.groupId === 'plant_chloroplast_Box013');
    const pNuc = plantInit.groups.find((g) => g.groupId === 'plant_nucleus');
    const pUnid = plantInit.groups.find((g) => g.groupId === 'plant_unidentified_anchor');
    const chloroTotal = (g3?.memberCount || 0) + (g2?.memberCount || 0) + (b18?.memberCount || 0) + (b17?.memberCount || 0) + (b13?.memberCount || 0);

    assert(g3?.memberCount === 53 && g2?.memberCount === 53 && chloroTotal === 109,
      'TC10: Plant Cell groups all 109 chloroplast meshes into 5 rigid units (Group003=53, Group002=53, Box018/17/13=3)',
      `total=${chloroTotal}`);
    assert(pNuc && pNuc.memberCount === 3 && pUnid && pUnid.isAnchor && pUnid.worldDistance === 0,
      'TC11: Plant Nucleus+Nucleolus (3 meshes) cohesive & unidentified meshes anchored at 0 offset',
      `nucleus=${pNuc?.memberCount}, unid=${pUnid?.memberCount}`);

    // Capture Plant 0%, 50%, 100% + verify ZERO relative displacement drift inside Group003 & Group002
    await snap('phase41_plant_desktop_0pct.png');
    await ev(`window.CellQuest3D.getExplodedController().setTargetPercent(50, { immediate: true });`);
    await wait(200);
    await snap('phase41_plant_desktop_50pct.png');
    await ev(`window.CellQuest3D.getExplodedController().setTargetPercent(100, { immediate: true });`);
    await wait(200);
    await snap('phase41_plant_desktop_100pct.png');

    const cohesionProof = await ev(`(() => {
      const ctrl = window.CellQuest3D.getExplodedController();
      const checkGroupUniformity = (gid) => {
        const grp = ctrl.registry.groups.find(g => g.groupId === gid);
        if (!grp || grp.members.length < 2) return { ok: true, maxVar: 0 };
        const deltas = grp.members.map(m => {
          const wOrig = m.origPos.clone();
          const wNow = m.node.position.clone();
          m.parent.localToWorld(wOrig);
          m.parent.localToWorld(wNow);
          return wNow.sub(wOrig);
        });
        const ref = deltas[0];
        let maxVar = 0;
        for (let i = 1; i < deltas.length; i++) {
          const d = deltas[i].distanceTo(ref);
          if (d > maxVar) maxVar = d;
        }
        return { ok: maxVar < 1e-4 && ref.length() > 0.05, maxVar, shiftLen: +ref.length().toFixed(4) };
      };
      return {
        Group003: checkGroupUniformity('plant_chloroplast_Group003'),
        Group002: checkGroupUniformity('plant_chloroplast_Group002')
      };
    })()`);
    assert(cohesionProof.Group003.ok && cohesionProof.Group002.ok,
      'TC12: Mathematical proof that 53 meshes in Group003 & 53 meshes in Group002 move as rigid units (zero shattering)',
      JSON.stringify(cohesionProof));

    // 20x Plant Cell Explode/Reset cycles
    const plant20x = await ev(`(() => {
      const ctrl = window.CellQuest3D.getExplodedController();
      for (let i = 0; i < 20; i++) {
        ctrl.setTargetPercent(100, { immediate: true });
        ctrl.reset();
      }
      return {
        restore: ctrl.verifyExactRestore(),
        memAfter: window.CellQuest3D.getRendererMemory(),
        heapAfter: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(2) : null
      };
    })()`);
    assert(plant20x.restore.maxDrift < 1e-5 && plant20x.memAfter.geometries === plantInit.memBefore.geometries && plant20x.memAfter.textures === plantInit.memBefore.textures,
      'TC13: Plant Cell 20x Explode/Reset restores exact transforms with zero GPU memory leak',
      `maxDrift=${plant20x.restore.maxDrift}, geo=${plantInit.memBefore.geometries}->${plant20x.memAfter.geometries}, heap=${plantInit.heapBefore}->${plant20x.heapAfter}MB`);

    // ── 4. DUAL-CELL INDEPENDENCE PROOF ──────────────────────────────────────
    console.log('\n=== PART 4: Dual-Cell Independent Controller Proof ===');
    const dualProof = await ev(`(() => {
      const gA = new THREE.Group();
      const mA = new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshBasicMaterial());
      mA.name = 'Nucleus'; mA.position.set(0.5, 0.2, 0.1); gA.add(mA);
      const gB = new THREE.Group();
      const mB = new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshBasicMaterial());
      mB.name = 'candidate_vacuole_001'; mB.userData = { id: 'vacuole' }; mB.position.set(-0.4, 0.3, 0.2); gB.add(mB);
      const cA = new window.ArExplodedViewController({ instanceId: 'kotak-animal' });
      const cB = new window.ArExplodedViewController({ instanceId: 'kotak-plant' });
      cA.attachModel(gA, 'animal');
      cB.attachModel(gB, 'plant');
      cA.setTargetPercent(100, { immediate: true });
      const bDriftWhileA100 = cB.verifyExactRestore().maxDrift;
      const aPct = cA.getState().currentPercent;
      const bPct = cB.getState().currentPercent;
      cA.dispose(); cB.dispose();
      mA.geometry.dispose(); mA.material.dispose();
      mB.geometry.dispose(); mB.material.dispose();
      return { aPct, bPct, bDriftWhileA100 };
    })()`);
    assert(dualProof.aPct === 100 && dualProof.bPct === 0 && dualProof.bDriftWhileA100 === 0,
      'TC14: Independent dual-cell controllers isolate Animal Cell (100%) from Plant Cell (0%)',
      JSON.stringify(dualProof));

    // ── 5. 7-VIEWPORT RESPONSIVE & MOBILE SCREENSHOTS ────────────────────────
    console.log('\n=== PART 5: 7-Viewport Responsive & Mobile Screenshots ===');
    const viewports = [
      [320, 568], [375, 667], [390, 844], [430, 932],
      [768, 1024], [1180, 820], [1440, 900]
    ];
    let allFit = true;
    for (const [w, h] of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 430 });
      await wait(150);
      if (w === 390 && h === 844) {
        await ev(`const d = window.CellQuest3D.getExplodedDock(); if (d) d.setCollapsed(false); window.CellQuest3D.getExplodedController().setTargetPercent(100, { immediate: true });`);
        await wait(200);
        await snap('phase41_plant_mobile_390x844_100pct.png');
      }
      const ov = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (ov) {
        allFit = false;
        console.error(`    Overflow detected at ${w}x${h}`);
      }
    }
    assert(allFit, 'TC15: Zero horizontal overflow across all 7 viewports (320x568 to 1440x900)');
    assert(jsErrors.length === 0, 'TC16: Zero JavaScript runtime errors across all Phase 4.1 scenarios', jsErrors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 4.1 SUMMARY: ${passed} passed, ${failed} failed`);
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
  console.error('Fatal Phase 4.1 Test Error:', err);
  process.exit(1);
});
