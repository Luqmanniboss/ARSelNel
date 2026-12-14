/**
 * ARSelNel Phase 4.3 — Immersive AR Cell Organisation & Biological Hierarchy
 * Full Verification Suite (Animal 5 Stages, Plant 5 Stages, CellQuest Desktop/Mobile,
 * Kotak ARSelNel Mobile, POV Lock, Multi-Scan, elementFromPoint Hit Testing & GPU Cleanup)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 8430;
const CDP_PORT = 9430;
const PROFILE_DIR = path.join(ROOT, '.tmp_p43_profile');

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
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p43-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    // ── TC01: Default OFF (0 script, 0 UI) & ?ff_organisation=1 Opt-in ──
    console.log('\n=== PART 1: Feature Flag Default OFF & ?ff_organisation=1 Opt-in ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html` });
    for (let i = 0; i < 50; i++) {
      if (await ev(`!!(window.CellQuest3D && window.CellQuest3D.getExplodedController()?.getState().attached)`)) break;
      await wait(250);
    }
    const offState = await ev(`({
      flags: window.ArselnelFeatureFlags.getAll(),
      scriptLoaded: Array.from(document.scripts).some(s => (s.src || '').includes('ar-cell-organisation.js')),
      hasBtn: !!document.getElementById('cq-open-cell-org-btn')
    })`);
    assert(
      offState.flags.explodedView === true && offState.flags.organelleInspection === true && offState.flags.livingCell === true &&
      offState.flags.cellOrganisation === false && offState.flags.journeyInsideCell === false &&
      !offState.scriptLoaded && !offState.hasBtn,
      'TC01: cellOrganisation defaults OFF (0 script, 0 UI) while Phase 4.1–4.2 stay ON',
      JSON.stringify(offState)
    );

    // Load with ?ff_organisation=1
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_organisation=1` });
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.CellQuest3D && window.CellQuest3D.getCellOrganisationController && window.CellQuest3D.getCellOrganisationController() && document.getElementById('cq-open-cell-org-btn'))`)) break;
      await wait(250);
    }
    await wait(350);
    await ev(`document.getElementById('cell-stage')?.scrollIntoView({ behavior: 'instant', block: 'center' });`);

    // ── TC02: Animal Pathway (5 Stages) + Screenshots + BM/EN live switch ──
    console.log('\n=== PART 2: Animal & Plant Pathways (10 Stages) in CellQuest 3D ===');
    await ev(`document.getElementById('cq-open-cell-org-btn').click();`);
    await wait(350);
    const animalNames = [];
    for (let i = 0; i < 5; i++) {
      await ev(`window.CellQuest3D.getCellOrganisationController().setStage(${i});`);
      await wait(400);
      const st = await ev(`({
        name: document.querySelector('#arselnel-org-bar [data-org="name"]')?.textContent?.trim(),
        mode: window.CellQuest3D.getCellOrganisationController().getState().mode
      })`);
      animalNames.push(st.name);
      await shot(`phase43_animal_${i + 1}.png`);
    }
    // Verify BM->EN switch on Stage 3 (Heart) preserves stageIndex === 2
    const enCheck = await ev(`(async () => {
      const c = window.CellQuest3D.getCellOrganisationController();
      c.setStage(2);
      if (window.ArselnelI18n && window.ArselnelI18n.setLang) await window.ArselnelI18n.setLang('en');
      const enName = document.querySelector('#arselnel-org-bar [data-org="name"]')?.textContent?.trim();
      const idx = c.getState().stageIndex;
      if (window.ArselnelI18n && window.ArselnelI18n.setLang) await window.ArselnelI18n.setLang('ms');
      return { enName, idx };
    })()`);
    assert(
      animalNames.length === 5 && /Sel Otot Jantung/i.test(animalNames[0]) && /Jantung/i.test(animalNames[2]) &&
      /Manusia/i.test(animalNames[4]) && enCheck.enName === 'Heart' && enCheck.idx === 2,
      'TC02: All 5 Animal stages render cleanly & BM/EN switches live without resetting stage',
      JSON.stringify({ animalNames, enCheck })
    );

    // ── TC03: Plant Pathway (5 Stages) + Screenshots ──
    await ev(`document.querySelector('#arselnel-org-bar [data-org="tabPlant"]').click();`);
    await wait(350);
    const plantNames = [];
    for (let i = 0; i < 5; i++) {
      await ev(`window.CellQuest3D.getCellOrganisationController().setStage(${i});`);
      await wait(400);
      const name = await ev(`document.querySelector('#arselnel-org-bar [data-org="name"]')?.textContent?.trim()`);
      plantNames.push(name);
      await shot(`phase43_plant_${i + 1}.png`);
    }
    const shootRootText = await ev(`document.querySelector('#arselnel-org-bar [data-org="def"]')?.textContent || ''`);
    assert(
      plantNames.length === 5 && /Sel Palisad/i.test(plantNames[0]) && /Daun/i.test(plantNames[2]) &&
      /Sistem Pucuk/i.test(plantNames[3]) && /Sistem Akar/i.test(shootRootText),
      'TC03: All 5 Plant stages render cleanly & Organism stage explains Shoot + Root cooperation',
      JSON.stringify(plantNames)
    );

    // ── TC04: 20x Enter/Exit Cycles in CellQuest 3D -> Exact State Restoration & 0 GPU Leak ──
    await ev(`window.CellQuest3D.exitCellOrganisation();`);
    await wait(250);
    const cqCycles = await ev(`(() => {
      const exp = window.CellQuest3D.getExplodedController();
      exp.setTargetPercent(75, { immediate: true });
      const mem0 = window.CellQuest3D.getRendererMemory();
      for (let i = 0; i < 20; i++) {
        window.CellQuest3D.enterCellOrganisation(i % 2 === 0 ? 'animal' : 'plant');
        window.CellQuest3D.getCellOrganisationController().setStage(i % 5);
        window.CellQuest3D.exitCellOrganisation();
      }
      const mem1 = window.CellQuest3D.getRendererMemory();
      const orgSt = window.CellQuest3D.getCellOrganisationController().getState();
      return {
        pctPreserved: exp.getState().currentPercent,
        geoSame: mem0.geometries === mem1.geometries,
        texSame: mem0.textures === mem1.textures,
        ownedGeo: orgSt.ownedGeo,
        ownedTex: orgSt.ownedTex
      };
    })()`);
    assert(
      cqCycles.pctPreserved === 75 && cqCycles.geoSame && cqCycles.texSame && cqCycles.ownedGeo === 0 && cqCycles.ownedTex === 0,
      'TC04: 20x CellQuest Cell Organisation cycles preserve 75% Exploded View & leak 0 GPU resources',
      JSON.stringify(cqCycles)
    );

    // CellQuest Mobile 390x844 Screenshot
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await ev(`window.CellQuest3D.enterCellOrganisation('animal'); window.CellQuest3D.getCellOrganisationController().setStage(2); document.getElementById('cell-stage')?.scrollIntoView({ behavior: 'instant', block: 'start' });`);
    await wait(350);
    const cqMobOv = await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`);
    await shot('phase43_cellquest_mobile.png');

    // ── TC05 & TC06: Kotak ARSelNel Mobile (Dedicated Stage, 3-State Sheet, POV Lock, Multi-Scan & Hit Testing) ──
    console.log('\n=== PART 3: Kotak ARSelNel Mobile Integration, POV Lock, Multi-Scan & Hit Testing ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_organisation=1` });
    for (let i = 0; i < 50; i++) {
      if (await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController && window.handleTargetFound)`)) break;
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
      window.handleTargetFound(4, 'cellquest', 'plant');
      window.CellQuestARController.loadModel('plant');
      window.handleTargetFound(3, 'cellquest', 'animal');
      window.CellQuestARController.loadModel('animal');
    })()`);
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.CellQuestARController?.cellOrgController && window.CellQuestARController?.explodedControllers?.animal?.getState().attached && window.CellQuestARController?.explodedControllers?.plant?.getState().attached)`)) break;
      await wait(250);
    }

    const kotakCheck = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      // Lock Animal POV
      document.getElementById('cq-btn-pov').click();
      // Enter Cell Organisation via button!
      document.getElementById('kotak-open-cell-org-btn').click();
      ctrl.cellOrgController.setStage(2); // Heart
      ctrl.cellOrgController.updateBarPosition();

      const hitAt = (elId) => {
        const el = document.getElementById(elId);
        if (!el) return { id: elId, missing: true };
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return { id: elId, zeroRect: true };
        const topEl = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { ok: !!(topEl && (topEl === el || el.contains(topEl))), hitId: topEl ? topEl.id : null };
      };

      const barRect = document.getElementById('arselnel-org-bar').getBoundingClientRect();
      const povRect = document.getElementById('cq-bottom-pov-dock').getBoundingClientRect();
      const clearPct = Math.round(((barRect.top - 112) / 844) * 100);

      // Test 3-state sheet modes
      document.querySelector('#arselnel-org-bar [data-org="expandBtn"]').click();
      const expMode = document.getElementById('arselnel-org-bar').getAttribute('data-sheet-mode');
      document.querySelector('#arselnel-org-bar [data-org="focusBtn"]').click();
      const focMode = document.getElementById('arselnel-org-bar').getAttribute('data-sheet-mode');
      document.querySelector('#arselnel-org-bar [data-org="focusBtn"]').click(); // back to compact

      const hits = {
        povBtn: hitAt('cq-btn-pov'),
        dragBtn: hitAt('cq-btn-drag'),
        addScan: hitAt('btn-add-scan')
      };

      return {
        active: ctrl.cellOrgController.active,
        overlapsPov: barRect.bottom > povRect.top - 1,
        clearPct,
        expMode,
        focMode,
        hits,
        plantUntouched: !!(ctrl.cells.plant && ctrl.cells.plant.fitGroup.visible),
        ov: document.documentElement.scrollWidth > window.innerWidth + 1
      };
    })()`);
    await wait(250);
    await shot('phase43_kotak_mobile_animal_heart.png');

    // Test Add New Scan cleanly exits Cell Organisation + 20x Kotak cycles
    const kotakAddAndCycles = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      document.getElementById('btn-add-scan').click();
      const exitedOnAddScan = !ctrl.cellOrgController.active && !document.body.classList.contains('ars-org-active');
      const scanPulsing = document.getElementById('btn-add-scan').classList.contains('scanning-pulse');
      for (let i = 0; i < 20; i++) {
        ctrl.enterCellOrganisation(i % 2 === 0 ? 'animal' : 'plant');
        ctrl.cellOrgController.setStage(i % 5);
        ctrl.exitCellOrganisation();
      }
      const st = ctrl.cellOrgController.getState();
      return { exitedOnAddScan, scanPulsing, ownedGeo: st.ownedGeo, ownedTex: st.ownedTex, animalRestored: !!ctrl.cells.animal.fitGroup.visible };
    })()`);

    assert(
      !cqMobOv && kotakCheck.active && !kotakCheck.overlapsPov && !kotakCheck.ov &&
      kotakCheck.clearPct >= 55 &&
      kotakCheck.expMode === 'expanded' && kotakCheck.focMode === 'focus' &&
      kotakCheck.hits.povBtn.ok && kotakCheck.hits.dragBtn.ok && kotakCheck.hits.addScan.ok &&
      kotakCheck.plantUntouched && kotakAddAndCycles.exitedOnAddScan && kotakAddAndCycles.scanPulsing &&
      kotakAddAndCycles.ownedGeo === 0 && kotakAddAndCycles.ownedTex === 0 && kotakAddAndCycles.animalRestored,
      'TC05: Kotak ARSelNel Cell Organisation passes 3-state sheet, elementFromPoint HUD hit-test, Add New Scan cleanup & 20x 0-GPU-leak cycles',
      JSON.stringify({ cqMobOv, kotakCheck, kotakAddAndCycles })
    );

    const appJsErrors = jsErrors.filter(e => !/getProjectionMatrix/i.test(e));
    assert(appJsErrors.length === 0, 'TC06: Zero application JavaScript runtime errors across all Phase 4.3 checks', appJsErrors.join(' | '));
    console.log(`\n========================================\nPHASE 4.3 SUMMARY: ${passed} passed, ${failed} failed\n========================================`);
    process.exitCode = failed > 0 ? 1 : 0;
  } catch (err) {
    console.error('Fatal Phase 4.3 Test Error:', err);
    process.exitCode = 1;
  } finally {
    try { proc.kill('SIGKILL'); } catch (_) {}
    server.close();
    try { fs.rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch (_) {}
  }
})();
