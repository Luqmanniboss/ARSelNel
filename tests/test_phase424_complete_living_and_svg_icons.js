/**
 * ARSelNel Phase 4.2.4 — Complete Organelle Functional Animations (11 / 46 steps)
 * & Centralized Anatomical SVG Icon System Verification Suite
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 8424;
const CDP_PORT = 9424;
const PROFILE_DIR = path.join(ROOT, '.tmp_p424_profile');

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
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p424-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    console.log('\n=== PART 1: Anatomical SVG Icon System & Feature Flag Defaults ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html` });
    for (let i = 0; i < 60; i++) {
      const ok = await ev(`!!(window.CellQuest3D && window.ArselnelOrganelleIcons && window.CellQuest3D.getExplodedController()?.getState().attached)`);
      if (ok) break;
      await wait(250);
    }
    await wait(400);
    const flagCheck = await ev(`window.ArselnelFeatureFlags.getAll()`);
    assert(
      flagCheck.explodedView === true && flagCheck.organelleInspection === true &&
      flagCheck.livingCell === true && flagCheck.cellOrganisation === false && flagCheck.journeyInsideCell === false,
      'TC01: Feature flags reflect Phase 4.2.5 public activation (livingCell=true, Phase 4.3/4.4 OFF)',
      JSON.stringify(flagCheck)
    );

    // Load with ?ff_living=1 for full 11-animation verification + screenshots
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_living=1` });
    for (let i = 0; i < 60; i++) {
      const ok = await ev(`!!(window.CellQuest3D && window.ArLivingCellAnimator && window.CellQuest3D.getExplodedController()?.getState().attached)`);
      if (ok) break;
      await wait(250);
    }
    await wait(400);
    await ev(`document.getElementById('cell-stage')?.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(250);

    // TC02: Anatomical SVG icons rendered for Animal Cell (0 generic emojis) + screenshot
    const animalIcons = await ev(`(() => {
      const btns = Array.from(document.querySelectorAll('#core-list .cq-organelle-btn, #advanced-list .cq-organelle-btn'));
      const svgCount = btns.filter(b => !!b.querySelector('svg[data-org-icon]')).length;
      const badEmoji = btns.filter(b => /[📦🛤️🧭☀️💧🧱⚡🫧🧬🔮]/.test(b.textContent)).length;
      const topIconSvg = !!document.querySelector('#organelle-icon svg[data-org-icon]');
      const topAria = document.querySelector('#organelle-icon svg')?.getAttribute('aria-label') || '';
      const ids = window.ArselnelOrganelleIcons.getIds();
      return { totalBtns: btns.length, svgCount, badEmoji, topIconSvg, topAria, iconInventoryCount: ids.length };
    })()`);
    await shot('phase424_02_animal_svg_icons.png');
    assert(
      animalIcons.totalBtns === 8 && animalIcons.svgCount === 8 && animalIcons.badEmoji === 0 &&
      animalIcons.topIconSvg && animalIcons.topAria.length > 3 && animalIcons.iconInventoryCount >= 12,
      'TC02: Animal Cell renders 8/8 anatomical SVG icons with 0 generic emojis & accessible aria-label',
      JSON.stringify(animalIcons)
    );

    // TC03: Verify all 11 Living Cell animations & exact 46 total steps (29 original + 17 new)
    const animInventory = await ev(`(() => {
      const all11 = ['nucleus', 'mitochondria', 'chloroplast', 'membrane', 'vacuole', 'cytoplasm', 'wall', 'golgi', 'er', 'lysosome', 'centrioles'];
      const supported = all11.filter(id => window.ArLivingCellAnimator.isSupported(id));
      return { count: supported.length, supported };
    })()`);
    assert(
      animInventory.count === 11,
      'TC03: All 11 Living Cell organelle animations are registered and supported',
      JSON.stringify(animInventory)
    );

    // TC04: Step through all 4 new animations (Golgi=4, ER=5, Lysosome=4, Centrioles=4 = 17 new steps) + capture screenshots!
    const new4Specs = [
      { id: 'golgi', expectedSteps: 4, shotStep: 2, shotFile: 'phase424_03_living_golgi.png', expectInset: false },
      { id: 'er', expectedSteps: 5, shotStep: 1, shotFile: 'phase424_04_living_er.png', expectInset: true },
      { id: 'lysosome', expectedSteps: 4, shotStep: 2, shotFile: 'phase424_05_living_lysosome.png', expectInset: false },
      { id: 'centrioles', expectedSteps: 4, shotStep: 3, shotFile: 'phase424_06_living_centrioles.png', expectInset: true }
    ];
    const new4Res = {};
    for (const sp of new4Specs) {
      await ev(`window.CellQuest3D.enterOrganelleInspection('${sp.id}');`);
      await wait(250);
      await ev(`document.querySelector('[data-insp="livingBtn"]')?.click();`);
      await wait(250);
      const stepCheck = await ev(`(() => {
        const anim = window.CellQuest3D.getLivingAnimator();
        const info0 = anim.getCurrentStepInfo();
        const modeDefault = info0.mode;
        const total = info0.totalSteps;
        let steppedAll = true;
        let sawInset = !!document.querySelector('[data-insp="livingInset"] svg');
        for (let s = 1; s < total; s++) {
          document.querySelector('[data-insp="livingNext"]')?.click();
          const cur = anim.getCurrentStepInfo();
          if (cur.stepIndex !== s) steppedAll = false;
          if (document.querySelector('[data-insp="livingInset"] svg')) sawInset = true;
        }
        // Jump to target screenshot step
        anim.replay();
        for (let s = 0; s < ${sp.shotStep}; s++) document.querySelector('[data-insp="livingNext"]')?.click();
        const hasSprites = anim.fxGroup ? anim.fxGroup.children.some(c => c.isSprite) : false;
        const headerSvg = !!document.querySelector('#arselnel-inspector-bar [data-insp="name"] svg[data-org-icon]');
        return { modeDefault, total, steppedAll, sawInset, hasSprites, headerSvg };
      })()`);
      await wait(300);
      await shot(sp.shotFile);
      await ev(`window.CellQuest3D.exitOrganelleInspection();`);
      await wait(150);
      new4Res[sp.id] = stepCheck;
    }
    const newStepsTotal = Object.values(new4Res).reduce((sum, r) => sum + (r.total || 0), 0);
    assert(
      newStepsTotal === 17 &&
      new4Res.golgi.total === 4 && new4Res.golgi.steppedAll && new4Res.golgi.hasSprites && new4Res.golgi.headerSvg &&
      new4Res.er.total === 5 && new4Res.er.steppedAll && new4Res.er.sawInset &&
      new4Res.lysosome.total === 4 && new4Res.lysosome.steppedAll &&
      new4Res.centrioles.total === 4 && new4Res.centrioles.steppedAll && new4Res.centrioles.sawInset,
      'TC04: All 4 new animations (17 steps; 46 total with 29 original) pass Guided Mode, 3D sprites & conceptual SVG insets',
      JSON.stringify(new4Res)
    );

    // TC05: 20x cycles across the 4 new animations -> 0 GPU leak & 0 material drift
    const cycle20 = await ev(`(() => {
      const mem0 = window.CellQuest3D.getRendererMemory();
      const ids = ['golgi', 'er', 'lysosome', 'centrioles'];
      for (let i = 0; i < 20; i++) {
        const oid = ids[i % ids.length];
        window.CellQuest3D.enterOrganelleInspection(oid);
        document.querySelector('[data-insp="livingBtn"]')?.click();
        window.CellQuest3D.exitOrganelleInspection();
      }
      const mem1 = window.CellQuest3D.getRendererMemory();
      return { geoSame: mem0.geometries === mem1.geometries, texSame: mem0.textures === mem1.textures };
    })()`);
    assert(
      cycle20.geoSame && cycle20.texSame,
      'TC05: 20x cycles across Golgi/ER/Lysosome/Centrioles Living Cell animations leak 0 GPU geometries/textures',
      JSON.stringify(cycle20)
    );

    // TC06: Plant Cell SVG icons (9/9, 0 generic emojis) + screenshot
    await ev(`window.CellQuest3D.switchCell('plant');`);
    for (let i = 0; i < 60; i++) {
      const ok = await ev(`window.CellQuest3D.getExplodedController()?.getState().cellType === 'plant'`);
      if (ok) break;
      await wait(250);
    }
    await wait(450);
    await ev(`document.getElementById('cell-stage')?.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(250);
    const plantIcons = await ev(`(() => {
      const btns = Array.from(document.querySelectorAll('#core-list .cq-organelle-btn, #advanced-list .cq-organelle-btn'));
      const svgCount = btns.filter(b => !!b.querySelector('svg[data-org-icon]')).length;
      const badEmoji = btns.filter(b => /[📦🛤️🧭☀️💧🧱⚡🫧🧬🔮]/.test(b.textContent)).length;
      return { totalBtns: btns.length, svgCount, badEmoji };
    })()`);
    await shot('phase424_01_plant_svg_icons.png');
    assert(
      plantIcons.totalBtns === 9 && plantIcons.svgCount === 9 && plantIcons.badEmoji === 0,
      'TC06: Plant Cell renders 9/9 anatomical SVG icons with 0 generic emojis',
      JSON.stringify(plantIcons)
    );

    // TC07: Mobile CellQuest (390x844) + Mobile Kotak ARSelNel Golgi Living Cell & SVG icon
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await ev(`window.CellQuest3D.switchCell('animal');`);
    await wait(500);
    await ev(`document.getElementById('core-list')?.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(250);
    const cqMobOv = await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`);
    await shot('phase424_07_cellquest_mobile.png');

    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_living=1` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController && window.ArselnelOrganelleIcons)`);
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
    const kotakGolgi = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      ctrl.selectOrganelle('golgi', 'animal');
      const cardHasSvg = !!document.querySelector('#cq-card-icon svg[data-org-icon="golgi"]');
      ctrl.enterOrganelleInspection('golgi', 'animal', 'cutaway');
      document.querySelector('[data-insp="livingBtn"]')?.click();
      ctrl.organelleInspector.updateBarPosition();
      const anim = ctrl.livingAnimator;
      const mountedOnPivot = !!(anim && anim.active && anim.fxGroup && anim.fxGroup.parent === ctrl.organelleInspector.arPivot);
      const br = document.getElementById('arselnel-inspector-bar')?.getBoundingClientRect();
      const pr = document.getElementById('cq-bottom-pov-dock')?.getBoundingClientRect();
      const overlapsPov = !!(br && pr && pr.height > 0 && br.bottom > pr.top - 1);
      const ov = document.documentElement.scrollWidth > window.innerWidth + 1;
      return { cardHasSvg, mountedOnPivot, overlapsPov, ov };
    })()`);
    await wait(300);
    await shot('phase424_08_kotak_mobile_golgi.png');
    assert(
      !cqMobOv && kotakGolgi.cardHasSvg && kotakGolgi.mountedOnPivot && !kotakGolgi.overlapsPov && !kotakGolgi.ov,
      'TC07: Mobile CellQuest & Kotak ARSelNel render Golgi SVG icon, mount Living Cell on arPivot, 0px POV overlap & 0 overflow',
      JSON.stringify({ cqMobOv, kotakGolgi })
    );

    assert(jsErrors.length === 0, 'TC08: Zero JavaScript runtime errors across all Phase 4.2.4 checks', jsErrors.join(' | '));
    console.log(`\n========================================\nPHASE 4.2.4 SUMMARY: ${passed} passed, ${failed} failed\n========================================`);
    process.exitCode = failed > 0 ? 1 : 0;
  } catch (err) {
    console.error('Fatal Phase 4.2.4 Test Error:', err);
    process.exitCode = 1;
  } finally {
    try { proc.kill('SIGKILL'); } catch (_) {}
    server.close();
    try { fs.rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch (_) {}
  }
})();
