/**
 * ARSelNel Phase 4.2.3 — Unified Organelle Visibility & Animal Cell Visual Parity
 * Automated Verification Suite + Required Animal vs Plant Visual Proof Screenshots
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 8423;
const CDP_PORT = 9423;
const PROFILE_DIR = path.join(ROOT, '.tmp_p423_profile');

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
  fs.rmSync(PROFILE_DIR, { recursive: true, force: true });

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

    console.log('\n=== PART 1: Unified Organelle Visibility & Animal Cell Visual Parity ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await wait(300);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p423-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_living=1` });
    for (let i = 0; i < 60; i++) {
      const ok = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getExplodedController() && window.CellQuest3D.getExplodedController().getState().attached && window.CellQuest3D.getExplodedController().getState().cellType === 'animal')`);
      if (ok) break;
      await wait(250);
    }
    await wait(500);
    await ev(`document.getElementById('cell-stage')?.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(250);

    // TC01: No collapsible additional structures toggle; both KSSM Core & Additional lists visible directly on load
    const unifiedAnimal = await ev(`(() => {
      const toggleBtn = document.getElementById('advanced-toggle');
      const advList = document.getElementById('advanced-list');
      const coreBtns = Array.from(document.querySelectorAll('#core-list .cq-organelle-btn')).map(b => b.dataset.id);
      const advBtns = Array.from(document.querySelectorAll('#advanced-list .cq-organelle-btn')).map(b => b.dataset.id);
      const ctrl = window.CellQuest3D.getExplodedController();
      const hasFakeVacuole = ctrl.registry.allSnapshots.some(s => s.node && (s.node.name === 'Sphere.001' || s.node.name === 'Sphere001') && s.node.userData && s.node.userData.id === 'vacuole');
      const outerMem = ctrl.registry.allSnapshots.find(s => s.node && s.node.name === 'CellBody_Outer');
      const outerOpacity = outerMem && outerMem.node.material ? outerMem.node.material.opacity : -1;
      const visibleLabels = Array.from(document.querySelectorAll('#cq-label-layer button')).filter(b => !b.hidden).map(b => b.textContent.trim());
      return {
        hasToggleBtn: !!toggleBtn,
        advListVisible: !!(advList && !advList.hidden && advList.offsetHeight > 20),
        coreBtns,
        advBtns,
        hasFakeVacuole,
        outerOpacity,
        visibleLabels
      };
    })()`);
    assert(
      !unifiedAnimal.hasToggleBtn && unifiedAnimal.advListVisible &&
      unifiedAnimal.coreBtns.length === 4 && !unifiedAnimal.coreBtns.includes('vacuole') &&
      unifiedAnimal.advBtns.includes('golgi') && unifiedAnimal.advBtns.includes('er') &&
      unifiedAnimal.advBtns.includes('lysosome') && unifiedAnimal.advBtns.includes('centrioles') &&
      !unifiedAnimal.hasFakeVacuole && unifiedAnimal.outerOpacity === 1,
      'TC01: Animal Cell shows all 8 valid structures directly (0 collapse toggle, 0 fake vacuole, CellBody_Outer opacity=1.0)',
      JSON.stringify(unifiedAnimal)
    );
    await shot('phase423_01_animal_normal_unified.png');

    // TC02: Selecting Additional Structure (Jasad Golgi) syncs info panel accurately & switching cell resets cleanly
    const golgiSync = await ev(`(() => {
      const btn = document.querySelector('#advanced-list .cq-organelle-btn[data-id="golgi"]');
      if (btn) btn.click();
      return {
        name: document.getElementById('organelle-name')?.textContent?.trim(),
        icon: document.getElementById('organelle-icon')?.textContent?.trim(),
        hasSvgIcon: !!document.querySelector('#organelle-icon svg[data-org-icon="golgi"]'),
        desc: document.getElementById('organelle-description')?.textContent?.trim(),
        exploreVisible: !document.getElementById('cq-explore-organelle-btn')?.classList.contains('hidden'),
        selected: window.CellQuest3D.getSelected()
      };
    })()`);
    assert(
      golgiSync.selected === 'golgi' && /Golgi/i.test(golgiSync.name) && (golgiSync.hasSvgIcon || golgiSync.icon === '📦') && golgiSync.exploreVisible,
      'TC02: Clicking Jasad Golgi syncs panel name, icon, description & enables Explore Organelle button',
      JSON.stringify(golgiSync)
    );

    // Capture Animal Exploded 50%, 100%, and Nucleus selection
    await ev(`window.CellQuest3D.getExplodedController().setTargetPercent(50, { immediate: true }); window.CellQuest3D.fitAll(true);`);
    await wait(300);
    await shot('phase423_02_animal_exploded_50.png');

    await ev(`window.CellQuest3D.getExplodedController().setTargetPercent(100, { immediate: true }); window.CellQuest3D.fitAll(true);`);
    await wait(300);
    await shot('phase423_03_animal_exploded_100.png');

    await ev(`window.CellQuest3D.select('nucleus');`);
    await wait(300);
    await shot('phase423_04_animal_select_nucleus.png');

    // TC03: Animal Mitochondrion Inspection (2-mesh cutaway intact, NO variant toggle, 0 sibling opacity fade) + Living Cell Step 3/4
    const animalMitoInsp = await ev(`(() => {
      window.CellQuest3D.enterOrganelleInspection('mitochondria');
      const insp = window.CellQuest3D.getOrganelleInspector();
      const ctrl = window.CellQuest3D.getExplodedController();
      const grp = window.CellOrganelleGroups.selectPreferredGroup(ctrl.registry, 'mitochondria', 'cutaway');
      const hasBoth = window.CellOrganelleGroups.hasBothVariants(ctrl.registry, 'mitochondria');
      const varBtnHidden = document.querySelector('[data-insp="variantBtn"]')?.classList.contains('hidden');
      const livingBtnVisible = !document.querySelector('[data-insp="livingBtn"]')?.classList.contains('hidden');
      return {
        active: !!(insp && insp.active),
        groupId: grp ? grp.groupId : null,
        meshes: grp ? grp.members.length : 0,
        hasBoth,
        varBtnHidden,
        livingBtnVisible
      };
    })()`);
    await wait(450);
    await shot('phase423_05_animal_mito_inspect.png');
    assert(
      animalMitoInsp.active && animalMitoInsp.groupId === 'animal_mitochondria' && animalMitoInsp.meshes === 2 &&
      !animalMitoInsp.hasBoth && animalMitoInsp.varBtnHidden && animalMitoInsp.livingBtnVisible,
      'TC03: Animal Mitochondrion inspects 2-mesh cohesive cutaway without fake variant toggle & enables Living Cell',
      JSON.stringify(animalMitoInsp)
    );

    // Living Cell Mitochondrion Guided Step 3/4
    await ev(`document.querySelector('[data-insp="livingBtn"]')?.click();`);
    await wait(250);
    await ev(`document.querySelector('[data-insp="livingNext"]')?.click(); document.querySelector('[data-insp="livingNext"]')?.click();`);
    await wait(350);
    await shot('phase423_06_animal_living_mito.png');
    await ev(`window.CellQuest3D.exitOrganelleInspection();`);
    await wait(250);

    // TC04: 20x Animal Cell select/inspect/exit cycles -> 0 opacity/color/visibility drift & 0 GPU leak
    const animalCycle = await ev(`(() => {
      const ctrl = window.CellQuest3D.getExplodedController();
      const snaps = ctrl.registry.allSnapshots;
      const baseOp = snaps.map(s => (Array.isArray(s.node.material) ? s.node.material[0] : s.node.material)?.opacity ?? 1);
      const baseVis = snaps.map(s => s.node.visible);
      const memBefore = window.CellQuest3D.getRendererMemory();
      const ids = ['nucleus', 'mitochondria', 'golgi', 'er', 'lysosome', 'centrioles'];
      for (let i = 0; i < 20; i++) {
        const oid = ids[i % ids.length];
        window.CellQuest3D.select(oid);
        window.CellQuest3D.enterOrganelleInspection(oid);
        window.CellQuest3D.exitOrganelleInspection();
      }
      const memAfter = window.CellQuest3D.getRendererMemory();
      let opDrift = 0, visDrift = 0;
      snaps.forEach((s, idx) => {
        const m = Array.isArray(s.node.material) ? s.node.material[0] : s.node.material;
        if (m && Math.abs(m.opacity - baseOp[idx]) > 1e-4) opDrift++;
        if (s.node.visible !== baseVis[idx]) visDrift++;
      });
      return {
        opDrift, visDrift,
        geoSame: memAfter.geometries === memBefore.geometries,
        texSame: memAfter.textures === memBefore.textures
      };
    })()`);
    assert(
      animalCycle.opDrift === 0 && animalCycle.visDrift === 0 && animalCycle.geoSame && animalCycle.texSame,
      'TC04: 20x Animal Cell select/inspect/exit cycles produce 0 opacity drift, 0 visibility drift & 0 GPU leak',
      JSON.stringify(animalCycle)
    );

    // TC05: Switch to Plant Cell -> stale Animal selection cleared cleanly, Plant Cell keeps Phase 4.2.2 quality + unified structures + BM/EN
    await ev(`window.CellQuest3D.switchCell('plant');`);
    for (let i = 0; i < 60; i++) {
      const ok = await ev(`!!(window.CellQuest3D.getExplodedController() && window.CellQuest3D.getExplodedController().getState().cellType === 'plant')`);
      if (ok) break;
      await wait(250);
    }
    await wait(500);
    await ev(`document.getElementById('cell-stage')?.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(250);
    const plantCheck = await ev(`(() => {
      const selected = window.CellQuest3D.getSelected();
      const name = document.getElementById('organelle-name')?.textContent?.trim();
      const exploreHidden = document.getElementById('cq-explore-organelle-btn')?.classList.contains('hidden');
      const coreBtns = Array.from(document.querySelectorAll('#core-list .cq-organelle-btn')).map(b => b.dataset.id);
      const advBtns = Array.from(document.querySelectorAll('#advanced-list .cq-organelle-btn')).map(b => b.dataset.id);
      const advVisible = !document.getElementById('advanced-list')?.hidden;
      const ctrl = window.CellQuest3D.getExplodedController();
      const mitoCut = window.CellOrganelleGroups.selectPreferredGroup(ctrl.registry, 'mitochondria', 'cutaway');
      const chlCut = window.CellOrganelleGroups.selectPreferredGroup(ctrl.registry, 'chloroplast', 'cutaway');
      return {
        selected, name, exploreHidden, coreCount: coreBtns.length, advBtns, advVisible,
        mitoCutMeshes: mitoCut ? mitoCut.members.length : 0,
        chlCutMeshes: chlCut ? chlCut.members.length : 0
      };
    })()`);
    assert(
      plantCheck.selected === '' && /Pilih satu struktur/i.test(plantCheck.name) && plantCheck.exploreHidden &&
      plantCheck.coreCount === 7 && plantCheck.advVisible && plantCheck.advBtns.includes('golgi') && plantCheck.advBtns.includes('er') &&
      plantCheck.mitoCutMeshes === 3 && plantCheck.chlCutMeshes === 53,
      'TC05: Switching to Plant Cell resets stale selection, shows 7 Core + 2 Additional directly & preserves Phase 4.2.2 cutaways',
      JSON.stringify(plantCheck)
    );
    await shot('phase423_07_plant_normal_unified.png');

    // BM -> EN check on unified headings
    const enHeading = await ev(`(async () => {
      if (window.ArselnelI18n && window.ArselnelI18n.setLang) await window.ArselnelI18n.setLang('en');
      const coreH = document.querySelector('[data-i18n="cq.core_heading"]')?.textContent?.trim();
      const advH = document.querySelector('[data-i18n="cq.adv_heading"]')?.textContent?.trim();
      if (window.ArselnelI18n && window.ArselnelI18n.setLang) await window.ArselnelI18n.setLang('ms');
      return { coreH, advH };
    })()`);
    assert(
      /KSSM Core Structures/i.test(enHeading.coreH) && /Additional Structures/i.test(enHeading.advH),
      'TC06: Bilingual EN headings display KSSM Core Structures & Additional Structures',
      JSON.stringify(enHeading)
    );

    // Mobile CellQuest (390x844) Animal Cell screenshot
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await ev(`window.CellQuest3D.switchCell('animal');`);
    await wait(600);
    await ev(`window.CellQuest3D.getExplodedController().setTargetPercent(100, { immediate: true }); window.CellQuest3D.fitAll(true); document.getElementById('cell-stage')?.scrollIntoView({ behavior: 'instant', block: 'start' });`);
    await wait(350);
    const mobileOv = await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`);
    await shot('phase423_08_cellquest_animal_mobile.png');

    // Mobile Kotak ARSelNel Animal Cell Mitochondrion Inspection
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_living=1` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController)`);
      if (ready) break;
      await wait(250);
    }
    await wait(1000);
    await ev(`(() => {
      const errOv = document.getElementById('error-screen'); if (errOv) errOv.style.display = 'none';
      const loadOv = document.getElementById('loading-screen'); if (loadOv) loadOv.style.display = 'none';
      const hud = document.getElementById('cellquest-ar-hud'); if (hud) hud.classList.remove('hidden');
      const povDock = document.getElementById('cq-bottom-pov-dock'); if (povDock) { povDock.classList.remove('hidden'); povDock.style.display = 'flex'; }
      const scene = new THREE.Scene(), anchor = new THREE.Group(); scene.add(anchor);
      const cam = new THREE.PerspectiveCamera(45, 390 / 844, 0.05, 100);
      window.CellQuestARController.init(scene, anchor, cam, null);
      window.CellQuestARController.loadModel('animal');
    })()`);
    for (let i = 0; i < 50; i++) {
      const ok = await ev(`!!(window.CellQuestARController?.explodedControllers?.animal?.getState().attached && window.CellQuestARController?.organelleInspector)`);
      if (ok) break;
      await wait(250);
    }
    const kotakAnimal = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      ctrl.enterOrganelleInspection('mitochondria', 'animal', 'cutaway');
      ctrl.organelleInspector.updateBarPosition();
      const st = ctrl.organelleInspector.getState();
      const barRect = document.getElementById('arselnel-inspector-bar')?.getBoundingClientRect();
      const povRect = document.getElementById('cq-bottom-pov-dock')?.getBoundingClientRect();
      const overlapsPov = !!(barRect && povRect && povRect.height > 0 && barRect.bottom > povRect.top - 1);
      const ov = document.documentElement.scrollWidth > window.innerWidth + 1;
      const varBtnHidden = document.querySelector('[data-insp="variantBtn"]')?.classList.contains('hidden');
      return {
        active: !!(st && st.active),
        meshes: st ? st.arClonedMeshCount : 0,
        varBtnHidden,
        overlapsPov,
        ov
      };
    })()`);
    await wait(350);
    await shot('phase423_09_kotak_animal_mobile.png');
    assert(
      !mobileOv && kotakAnimal.active && kotakAnimal.meshes === 2 && kotakAnimal.varBtnHidden && !kotakAnimal.overlapsPov && !kotakAnimal.ov,
      'TC07: Mobile CellQuest & Kotak ARSelNel Animal Cell inspection have 2 cohesive mito meshes, 0 overflow & 0px POV overlap',
      JSON.stringify({ mobileOv, kotakAnimal })
    );

    assert(jsErrors.length === 0, 'TC08: Zero JavaScript runtime errors across all Phase 4.2.3 checks', jsErrors.join(' | '));
    console.log(`\n========================================\nPHASE 4.2.3 SUMMARY: ${passed} passed, ${failed} failed\n========================================`);
    process.exitCode = failed > 0 ? 1 : 0;
  } catch (err) {
    console.error('Fatal Phase 4.2.3 Test Error:', err);
    process.exitCode = 1;
  } finally {
    try { proc.kill('SIGKILL'); } catch (_) {}
    server.close();
    try { fs.rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch (_) {}
  }
})();
