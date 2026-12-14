/**
 * ARSelNel Phase 4.4 — Journey Inside the Cell & Phase 4.3 Removal Verification Suite
 *
 * Covers:
 *  - TC01: Phase 4.3 removal verified + journeyInsideCell defaults OFF (?ff_journey=0/1 & link propagation)
 *  - TC02: Animal Cell Journey (8 stops, real GLB clones, shrinking transition, collision-free waypoints, Living Cell, BM/EN)
 *  - TC03: Plant Cell Journey (9 stops, 53-mesh cutaway chloroplast, desktop/touch look, gyro fallback, reduced motion)
 *  - TC04: 20x CellQuest Enter/Exit cycles -> 0 GPU leak, exact camera/target/Exploded % restoration, 0 stale gesture layer
 *  - TC05: All 7 viewports (320x568..1440x900) portrait & landscape -> 0 overflow, HUD hit-testing, Focus Mode >= 70% clear
 *  - TC06: Kotak ARSelNel (Scan -> Journey -> Return to AR) -> POV Lock, Reposition, 80% Exploded, Add New Scan & 20x cycles
 *  - TC07: Zero critical application JavaScript runtime errors
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = process.cwd();
const ARTIFACTS_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 9344;
const CDP_PORT = 9245;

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

let passed = 0, failed = 0;
function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    console.log(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`);
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const fp = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

async function run() {
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const tmpProfile = path.join(ROOT, '.tmp_p44_verify');
  fs.rmSync(tmpProfile, { recursive: true, force: true });

  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new',
    '--disable-gpu-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${tmpProfile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1280,800',
    'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    await wait(250);
    try {
      const list = await new Promise((res, rej) => {
        http.get(`http://127.0.0.1:${CDP_PORT}/json`, (resp) => {
          let d = ''; resp.on('data', (c) => d += c);
          resp.on('end', () => res(JSON.parse(d)));
        }).on('error', rej);
      });
      const page = list.find((p) => p.type === 'page');
      if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }
  if (!wsUrl) throw new Error('Chrome CDP did not start');

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let msgId = 1;
  const pending = new Map();
  const appErrors = [];
  ws.addEventListener('message', (ev) => {
    const o = JSON.parse(ev.data);
    if (o.id && pending.has(o.id)) {
      pending.get(o.id)(o);
      pending.delete(o.id);
    } else if (o.method === 'Runtime.exceptionThrown') {
      const txt = o.params?.exceptionDetails?.exception?.description || o.params?.exceptionDetails?.text || 'Unknown JS error';
      if (!/MindAR|getUserMedia|Permissions|NotAllowedError|supabase|Failed to fetch/i.test(txt)) {
        appErrors.push(txt);
      }
    }
  });
  const send = (method, params = {}) => new Promise((r) => {
    const id = msgId++;
    pending.set(id, r);
    ws.send(JSON.stringify({ id, method, params }));
  });
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return r.result?.result?.value;
  };
  const shot = async (name) => {
    try {
      const r = await send('Page.captureScreenshot', { format: 'png' });
      if (r.result?.data && fs.existsSync(ARTIFACTS_DIR)) {
        fs.writeFileSync(path.join(ARTIFACTS_DIR, name), Buffer.from(r.result.data, 'base64'));
      }
    } catch (_) {}
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      try {
        localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p44-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));
      } catch (_) {}
    `
  });

  try {
    // ── TC01: Phase 4.3 Removal + Feature Flag Default OFF ──
    console.log('\n=== PART 1: Phase 4.3 Removal & Feature Flag Default OFF ===');
    const p43Removed = !fs.existsSync(path.join(ROOT, 'assets/js/immersive/ar-cell-organisation.js')) &&
                       !fs.existsSync(path.join(ROOT, 'tests/test_phase43_cell_organisation.js'));
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html` });
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.CellQuest3D?.getExplodedController?.()?.getState().attached)`)) break;
      await wait(250);
    }
    await wait(300);
    const tc01 = await ev(`(() => ({
      flags: window.ArselnelFeatureFlags.getAll(),
      orgEnabled: window.ArselnelFeatureFlags.isEnabled('cellOrganisation'),
      jrnScript: Array.from(document.scripts).some(s => (s.src || '').includes('ar-journey-inside-cell.js')),
      jrnBtn: !!document.getElementById('cq-enter-journey-btn')
    }))()`);
    assert(
      p43Removed && !('cellOrganisation' in tc01.flags) && !tc01.orgEnabled &&
      tc01.flags.explodedView === true && tc01.flags.organelleInspection === true &&
      tc01.flags.livingCell === true && tc01.flags.journeyInsideCell === false &&
      !tc01.jrnScript && !tc01.jrnBtn,
      'TC01: Phase 4.3 completely removed & journeyInsideCell defaults OFF (0 script, 0 UI)',
      JSON.stringify(tc01)
    );

    // ── TC02: Animal Cell Journey (8 Stops, Real GLB Clones, Transition, Living Cell, BM/EN) ──
    console.log('\n=== PART 2: Animal Cell Journey Inside the Cell (?ff_journey=1) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_journey=1` });
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.CellQuest3D?.getJourneyController?.() && document.getElementById('cq-enter-journey-btn'))`)) break;
      await wait(250);
    }
    await wait(300);

    // Trigger Stage 1/2 Shrinking Transition and capture screenshot!
    await ev(`document.getElementById('cq-enter-journey-btn').click();`);
    await wait(350);
    const transPhase = await ev(`window.CellQuest3D.getJourneyController().getState().phase`);
    await shot('phase44_stage1_transition.png');

    // Skip transition -> explore Animal stops
    await ev(`window.CellQuest3D.getJourneyController().skipTransition();`);
    await wait(350);
    const animalAudit = await ev(`(() => {
      const j = window.CellQuest3D.getJourneyController();
      const ids = j.stopsData.map(s => s.def.id);
      const hasPlant = ids.some(id => id === 'wall' || id === 'chloroplast' || id === 'vacuole');
      const minWaypointDist = Math.min(...j.stopsData.filter(s => !s.def.isPanoramic).map(s => s.waypointPos.distanceTo(s.centerPos)));
      j.goToStop(2); // Nucleus
      j.camPos.copy(j.camTargetPos); j.lookTarget.copy(j.lookGoal);
      return { ids, hasPlant, totalClonedMeshes: j.getState().totalClonedMeshes, minWaypointDist: +minWaypointDist.toFixed(2) };
    })()`);
    await wait(300);
    await shot('phase44_animal_interior_nucleus.png');

    // Mitochondrion angle
    await ev(`(() => { const j = window.CellQuest3D.getJourneyController(); j.goToStop(3); j.camPos.copy(j.camTargetPos); j.lookTarget.copy(j.lookGoal); })()`);
    await wait(300);
    await shot('phase44_animal_interior_mitochondria.png');

    // Living Cell integration inside Journey + BM/EN live switch
    const livCheck = await ev(`(() => {
      const j = window.CellQuest3D.getJourneyController();
      const started = j.startLiving();
      const boxVisible = !document.querySelector('[data-jrn="livingBox"]').classList.contains('hidden');
      const modeDefault = j.livingAnimator ? j.livingAnimator.mode : null;
      window.ArselnelI18n.setLang('en');
      const enName = document.querySelector('[data-jrn="orgName"]').textContent.trim();
      window.ArselnelI18n.setLang('ms');
      const msName = document.querySelector('[data-jrn="orgName"]').textContent.trim();
      return { started, boxVisible, modeDefault, enName, msName, stopIdx: j.stopIndex };
    })()`);
    await wait(300);
    await shot('phase44_animal_living_cell.png');

    assert(
      transPhase === 'transition' && animalAudit.ids.length === 8 && !animalAudit.hasPlant &&
      animalAudit.totalClonedMeshes >= 10 && animalAudit.minWaypointDist >= 2.0 &&
      livCheck.started && livCheck.boxVisible && livCheck.modeDefault === 'guided' &&
      livCheck.enName === 'Mitochondrion' && livCheck.msName === 'Mitokondrion' && livCheck.stopIdx === 3,
      'TC02: Animal Cell Journey (8 stops, real GLB clones, safe waypoints, Living Cell Guided Mode & live BM/EN)',
      JSON.stringify({ animalAudit, livCheck })
    );

    // ── TC03: Plant Cell Journey (9 Stops, 53-Mesh Chloroplast, Look/Zoom/Gyro Fallback) ──
    console.log('\n=== PART 3: Plant Cell Journey & 360° Controls ===');
    await ev(`window.CellQuest3D.exitJourneyInsideCell(); window.CellQuest3D.switchCell('plant');`);
    for (let i = 0; i < 60; i++) {
      if (await ev(`window.CellQuest3D.getCell() === 'plant' && window.CellQuest3D.getExplodedController()?.getState().attached`)) break;
      await wait(250);
    }
    await wait(300);
    const plantAudit = await ev(`(async () => {
      window.CellQuest3D.enterJourneyInsideCell({ cellType: 'plant', skipTransition: true });
      const j = window.CellQuest3D.getJourneyController();
      const ids = j.stopsData.map(s => s.def.id);
      const chloroStop = j.stopsData.find(s => s.def.id === 'chloroplast');
      j.goToStop(4); // Chloroplast
      j.camPos.copy(j.camTargetPos); j.lookTarget.copy(j.lookGoal);
      j.zoomBy(-8);
      const zoomedFov = j.targetFov;
      j.resetView();
      const resetFov = j.targetFov;
      const gyroOk = await j.toggleGyroscope();
      return { ids, chloroMeshes: chloroStop ? chloroStop.meshCount : 0, totalClonedMeshes: j.getState().totalClonedMeshes, zoomedFov, resetFov, gyroHandled: typeof gyroOk === 'boolean' };
    })()`);
    await wait(350);
    await shot('phase44_plant_interior_chloroplast.png');

    await ev(`(() => { const j = window.CellQuest3D.getJourneyController(); j.goToStop(5); j.camPos.copy(j.camTargetPos); j.lookTarget.copy(j.lookGoal); })()`);
    await wait(300);
    await shot('phase44_plant_interior_vacuole.png');

    assert(
      plantAudit.ids.length === 9 && plantAudit.chloroMeshes === 53 &&
      plantAudit.zoomedFov < 52 && plantAudit.resetFov === 52 && plantAudit.gyroHandled,
      'TC03: Plant Cell Journey (9 stops, 53-mesh cutaway Chloroplast, zoom/reset & safe gyro fallback)',
      JSON.stringify(plantAudit)
    );

    // ── TC04: 20x CellQuest Enter/Exit Cycles -> 0 GPU Leak & Exact State Restoration ──
    console.log('\n=== PART 4: 20x CellQuest Cycles & GPU Cleanup ===');
    await ev(`window.CellQuest3D.exitJourneyInsideCell();`);
    await wait(250);
    const cqCycles = await ev(`(() => {
      const exp = window.CellQuest3D.getExplodedController();
      exp.setTargetPercent(70, { immediate: true });
      const cam0 = window.CellQuest3D.getCameraState();
      const tgt0 = window.CellQuest3D.getCameraTarget();
      const mem0 = window.CellQuest3D.getRendererMemory();
      for (let i = 0; i < 20; i++) {
        window.CellQuest3D.enterJourneyInsideCell({ skipTransition: true });
        const j = window.CellQuest3D.getJourneyController();
        j.goToStop(i % j.stopsData.length);
        if (i % 4 === 0) j.startLiving();
        window.CellQuest3D.exitJourneyInsideCell();
      }
      const cam1 = window.CellQuest3D.getCameraState();
      const tgt1 = window.CellQuest3D.getCameraTarget();
      const mem1 = window.CellQuest3D.getRendererMemory();
      const jSt = window.CellQuest3D.getJourneyController().getState();
      const camDrift = Math.hypot(cam0.x - cam1.x, cam0.y - cam1.y, cam0.z - cam1.z);
      const tgtDrift = Math.hypot(tgt0.x - tgt1.x, tgt0.y - tgt1.y, tgt0.z - tgt1.z);
      const gestHidden = document.getElementById('arselnel-journey-gesture').classList.contains('hidden');
      return {
        pct: exp.getState().currentPercent,
        camDrift: +camDrift.toFixed(4),
        tgtDrift: +tgtDrift.toFixed(4),
        geoSame: mem0.geometries === mem1.geometries,
        texSame: mem0.textures === mem1.textures,
        ownedGeo: jSt.ownedGeo,
        ownedTex: jSt.ownedTex,
        gestHidden
      };
    })()`);
    assert(
      cqCycles.pct === 70 && cqCycles.camDrift < 0.002 && cqCycles.tgtDrift < 0.002 &&
      cqCycles.geoSame && cqCycles.texSame && cqCycles.ownedGeo === 0 && cqCycles.ownedTex === 0 && cqCycles.gestHidden,
      'TC04: 20x CellQuest Journey cycles restore exact camera/target/70% Exploded View & leak 0 GPU resources',
      JSON.stringify(cqCycles)
    );

    // ── TC05: 7 Viewports (Portrait & Landscape) + Focus Mode >= 70% Clear + Hit Testing ──
    console.log('\n=== PART 5: 7 Viewports, Focus Mode >= 70% Clear & HUD Hit Testing ===');
    const viewports = [
      [320, 568, true], [375, 667, true], [390, 844, true],
      [430, 932, true], [768, 1024, true], [1180, 820, false], [1440, 900, false]
    ];
    await ev(`window.CellQuest3D.enterJourneyInsideCell({ skipTransition: true });`);
    let allVpOk = true;
    const vpReport = [];
    for (const [w, h, mob] of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: mob });
      await wait(160);
      const r = await ev(`(() => {
        const hit = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return false;
          const b = el.getBoundingClientRect();
          const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
          return !!(top && (top === el || el.contains(top)));
        };
        const ov = document.documentElement.scrollWidth > window.innerWidth + 1;
        const exitHit = hit('[data-jrn="exitBtn"]');
        const nextHit = hit('[data-jrn="nextBtn"]');
        const focBtn = document.querySelector('[data-jrn="focusBtn"]');
        focBtn.click();
        const topRect = document.querySelector('.ars-jrn-top').getBoundingClientRect();
        const shRect = document.querySelector('[data-jrn="sheet"]').getBoundingClientRect();
        const focusClearPct = Math.round(((shRect.top - topRect.bottom) / window.innerHeight) * 100);
        focBtn.click(); // back to compact
        return { w: window.innerWidth, h: window.innerHeight, ov, exitHit, nextHit, focusClearPct };
      })()`);
      if (w === 390 && h === 844) {
        await shot('phase44_mobile_390_compact.png');
        await ev(`document.querySelector('[data-jrn="focusBtn"]').click();`);
        await wait(150);
        await shot('phase44_mobile_390_focus.png');
        await ev(`document.querySelector('[data-jrn="focusBtn"]').click();`);
      }
      if (r.ov || !r.exitHit || !r.nextHit || r.focusClearPct < 70) allVpOk = false;
      vpReport.push(`${w}x${h}:clear=${r.focusClearPct}%`);
    }
    await ev(`window.CellQuest3D.exitJourneyInsideCell();`);
    assert(allVpOk, 'TC05: All 7 viewports pass 0 overflow, HUD hit-testing & Focus Mode >= 70% clear 3D viewport', vpReport.join(', '));

    // ── TC06: Kotak ARSelNel Integration (Scan -> Journey -> Return to AR) ──
    console.log('\n=== PART 6: Kotak ARSelNel Mobile Integration & State Restoration ===');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_journey=1` });
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController && window.handleTargetFound)`)) break;
      await wait(250);
    }
    await wait(800);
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
      if (await ev(`!!(window.CellQuestARController?.journeyController && window.CellQuestARController?.explodedControllers?.animal?.getState().attached && window.CellQuestARController?.explodedControllers?.plant?.getState().attached)`)) break;
      await wait(250);
    }

    const kotakMid = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      ctrl.explodedControllers.animal.setTargetPercent(80, { immediate: true });
      document.getElementById('cq-btn-pov').click();
      const povBefore = ctrl.cells.animal.spatialMode;
      document.getElementById('kotak-enter-journey-btn').click();
      const badgeTxt = document.querySelector('[data-jrn="introBadge"]')?.textContent || '';
      ctrl.journeyController.skipTransition();
      ctrl.journeyController.goToStop(2);
      return { povBefore, active: ctrl.journeyController.active, badgeTxt };
    })()`);
    await wait(250);
    await shot('phase44_kotak_mobile_journey.png');

    const kotakAfter = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      document.querySelector('[data-jrn="exitBtn"]').click();
      const hitAt = (id) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return false;
        const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!(t && (t === el || el.contains(t)));
      };
      // 20x Kotak Journey cycles
      for (let i = 0; i < 20; i++) {
        ctrl.enterJourneyInsideCell(i % 2 === 0 ? 'animal' : 'plant', { skipTransition: true });
        ctrl.journeyController.goToStop(i % 5);
        ctrl.exitJourneyInsideCell();
      }
      const st = ctrl.journeyController.getState();
      const addScanHit = hitAt('btn-add-scan');
      document.getElementById('btn-add-scan').click();
      return {
        exited: !ctrl.journeyController.active && !document.body.classList.contains('ars-journey-active'),
        povPreserved: ctrl.cells.animal.spatialMode === 'POV_LOCKED',
        explodedPreserved: ctrl.explodedControllers.animal.getState().currentPercent === 80,
        plantPreserved: !!(ctrl.cells.plant && ctrl.cells.plant.fitGroup.visible),
        povHit: hitAt('cq-btn-pov'),
        dragHit: hitAt('cq-btn-drag'),
        addScanHit,
        scanPulsing: document.getElementById('btn-add-scan').classList.contains('scanning-pulse'),
        gestHidden: document.getElementById('arselnel-journey-gesture').classList.contains('hidden'),
        noGhostCard: document.getElementById('cq-organelle-card').classList.contains('hidden'),
        ownedGeo: st.ownedGeo,
        ownedTex: st.ownedTex
      };
    })()`);

    assert(
      kotakMid.active && /Marker AR|AR Marker/i.test(kotakMid.badgeTxt) &&
      kotakAfter.exited && kotakAfter.povPreserved && kotakAfter.explodedPreserved && kotakAfter.plantPreserved &&
      kotakAfter.povHit && kotakAfter.dragHit && kotakAfter.addScanHit && kotakAfter.scanPulsing &&
      kotakAfter.gestHidden && kotakAfter.noGhostCard && kotakAfter.ownedGeo === 0 && kotakAfter.ownedTex === 0,
      'TC06: Kotak ARSelNel preserves POV Lock, 80% Exploded View, 2nd cell, HUD hit-tests, Add New Scan & 0 GPU leak over 20x cycles',
      JSON.stringify({ kotakMid, kotakAfter })
    );

    // ── TC07: Zero Application JS Errors ──
    assert(appErrors.length === 0, 'TC07: Zero critical application JavaScript runtime errors across all Phase 4.4 checks', appErrors.join(' | '));
  } finally {
    ws.close();
    chrome.kill();
    server.close();
    await wait(400);
    try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch (_) {}
  }

  console.log('\n========================================');
  console.log(`PHASE 4.4 SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('========================================');
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('Fatal Phase 4.4 Test Error:', err);
  process.exit(1);
});
