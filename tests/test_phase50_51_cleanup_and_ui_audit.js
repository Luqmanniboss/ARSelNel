/**
 * ARSelNel Phase 5.0 & 5.1 — Safe Cleanup, Guardrails & UI/A11y Audit Verification Suite
 *
 * Covers:
 *  - TC01: Journey (Phase 4.4) & Phase 4.3 completely removed; original organisation content & guardrails intact
 *  - TC02: Only accepted Phase 4 flags remain (explodedView, organelleInspection, livingCell); 0 retired scripts/buttons
 *  - TC03: CellQuest 3D accepted features (Exploded View, Inspection, Living Cell, BM/EN) + 7 viewports 0 overflow
 *  - TC04: Phase 5.1 P1 fixes verified (games/klasifikasi-sel.html 0 mobile BM/EN overflow; cellquest/adventure.html main landmark)
 *  - TC05: Kotak ARSelNel HUD hit-testing (POV Lock, Reposition, Add New Scan, Camera Toggle), multi-module & Living Cell
 *  - TC06: Zero critical application JavaScript runtime errors
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = process.cwd();
const ARTIFACTS = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 9350;
const CDP_PORT = 9250;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2'
};

let passed = 0, failed = 0;
function assert(cond, label, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.log(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const fp = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  } else { res.writeHead(404); res.end(); }
});

async function run() {
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const tmpProfile = path.join(ROOT, '.tmp_p50_verify');
  fs.rmSync(tmpProfile, { recursive: true, force: true });

  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new', '--disable-gpu-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl',
    `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${tmpProfile}`,
    '--no-first-run', '--no-default-browser-check', '--window-size=1440,900', 'about:blank'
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
      const p = list.find((x) => x.type === 'page');
      if (p && p.webSocketDebuggerUrl) { wsUrl = p.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 1;
  const pending = new Map();
  const appErrors = [];
  ws.addEventListener('message', (ev) => {
    const o = JSON.parse(ev.data);
    if (o.id && pending.has(o.id)) { pending.get(o.id)(o); pending.delete(o.id); }
    else if (o.method === 'Runtime.exceptionThrown') {
      const t = o.params?.exceptionDetails?.exception?.description || o.params?.exceptionDetails?.text || '';
      if (!/MindAR|getUserMedia|Permissions|NotAllowedError|supabase|Failed to fetch|ERR_CONNECTION/i.test(t)) {
        appErrors.push(t.slice(0, 140));
      }
    }
  });
  const send = (method, params = {}) => new Promise((r) => { const mid = id++; pending.set(mid, r); ws.send(JSON.stringify({ id: mid, method, params })); });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    if (r.result?.data && fs.existsSync(ARTIFACTS)) fs.writeFileSync(path.join(ARTIFACTS, name), Buffer.from(r.result.data, 'base64'));
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `try { localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p50-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' })); } catch (_) {}`
  });

  try {
    // TC01: Filesystem & Guardrails Check
    console.log('\n=== PART 1: Phase 4.3 & 4.4 Removal + Permanent Guardrails ===');
    const fsCheck = {
      noP43Js: !fs.existsSync(path.join(ROOT, 'assets/js/immersive/ar-cell-organisation.js')),
      noP43Test: !fs.existsSync(path.join(ROOT, 'tests/test_phase43_cell_organisation.js')),
      noP44Js: !fs.existsSync(path.join(ROOT, 'assets/js/immersive/ar-journey-inside-cell.js')),
      noP44Test: !fs.existsSync(path.join(ROOT, 'tests/test_phase44_journey_inside_cell.js')),
      hasAgents: fs.existsSync(path.join(ROOT, 'AGENTS.md')),
      hasArch: fs.existsSync(path.join(ROOT, 'docs/ARCHITECTURE.md')),
      hasOrigOrgGame: fs.existsSync(path.join(ROOT, 'games/organisasi-kehidupan.html'))
    };
    assert(Object.values(fsCheck).every(Boolean), 'TC01: Phase 4.3 & 4.4 files removed; AGENTS.md, docs/ARCHITECTURE.md & original organisation game preserved', JSON.stringify(fsCheck));

    // TC02 & TC03: CellQuest 3D Accepted Features + 7 Viewports
    console.log('\n=== PART 2: CellQuest 3D Feature Flags, Accepted Features & 7 Viewports ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_journey=1&ff_org=1` });
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.CellQuest3D?.getExplodedController?.()?.getState().attached && window.CellQuest3D?.getOrganelleInspector?.())`)) break;
      await wait(250);
    }
    const cqFlags = await ev(`(() => ({
      flags: window.ArselnelFeatureFlags.getAll(),
      orgOn: window.ArselnelFeatureFlags.isEnabled('cellOrganisation'),
      jrnOn: window.ArselnelFeatureFlags.isEnabled('journeyInsideCell'),
      noJrnBtn: !document.getElementById('cq-enter-journey-btn'),
      noOrgBtn: !document.getElementById('cq-open-cell-org-btn'),
      noRetiredScripts: !Array.from(document.scripts).some(s => /ar-journey-inside-cell|ar-cell-organisation/.test(s.src || ''))
    }))()`);
    assert(
      cqFlags.flags.explodedView === true && cqFlags.flags.organelleInspection === true && cqFlags.flags.livingCell === true &&
      !('cellOrganisation' in cqFlags.flags) && !('journeyInsideCell' in cqFlags.flags) &&
      !cqFlags.orgOn && !cqFlags.jrnOn && cqFlags.noJrnBtn && cqFlags.noOrgBtn && cqFlags.noRetiredScripts,
      'TC02: Only accepted Phase 4 flags exist; ?ff_journey=1 and ?ff_org=1 cannot activate retired features',
      JSON.stringify(cqFlags)
    );

    const cqCore = await ev(`(() => {
      const exp = window.CellQuest3D.getExplodedController();
      exp.setTargetPercent(65, { immediate: true });
      window.CellQuest3D.enterOrganelleInspection('nucleus');
      const inspActive = window.CellQuest3D.getOrganelleInspector().active;
      window.ArselnelI18n.setLang('en');
      const enLang = document.documentElement.lang;
      window.ArselnelI18n.setLang('ms');
      window.CellQuest3D.exitOrganelleInspection();
      return { pct: exp.getState().currentPercent, inspActive, enLang };
    })()`);
    const vps = [[320,568,true],[375,667,true],[390,844,true],[430,932,true],[768,1024,true],[1180,820,false],[1440,900,false]];
    let allVpZeroOv = true;
    for (const [w, h, mob] of vps) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: mob });
      await wait(120);
      if (await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`)) allVpZeroOv = false;
    }
    assert(cqCore.pct === 65 && cqCore.inspActive && cqCore.enLang === 'en' && allVpZeroOv,
      'TC03: CellQuest 3D Exploded View, Inspection, BM/EN & all 7 viewports pass with 0 horizontal overflow',
      JSON.stringify({ cqCore, allVpZeroOv }));

    // TC04: Phase 5.1 P1 Fixes (klasifikasi-sel.html mobile overflow + adventure.html main landmark)
    console.log('\n=== PART 3: Phase 5.1 P1 UI & Accessibility Fixes ===');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/games/klasifikasi-sel.html` });
    await wait(900);
    const klasif = await ev(`(() => {
      const ovBm = document.documentElement.scrollWidth > window.innerWidth + 1;
      if (window.ArselnelI18n) window.ArselnelI18n.setLang('en');
      const ovEn = document.documentElement.scrollWidth > window.innerWidth + 1;
      if (window.ArselnelI18n) window.ArselnelI18n.setLang('ms');
      return { ovBm, ovEn };
    })()`);
    await shot('phase51_after_mob_klasifikasi_sel.png');

    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/adventure.html` });
    await wait(900);
    const advMain = await ev(`!!document.querySelector('main, [role="main"]')`);
    assert(!klasif.ovBm && !klasif.ovEn && advMain,
      'TC04: Phase 5.1 P1 fixes verified (klasifikasi-sel 0px mobile BM/EN overflow; adventure.html has main landmark)',
      JSON.stringify({ klasif, advMain }));

    // TC05: Kotak ARSelNel Locked Baseline & Real HUD Hit-Testing
    console.log('\n=== PART 4: Kotak ARSelNel Locked Baseline & HUD Hit-Testing ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController && window.handleTargetFound)`)) break;
      await wait(250);
    }
    await wait(700);
    await ev(`(() => {
      const e = document.getElementById('error-screen'); if (e) e.style.display = 'none';
      const l = document.getElementById('loading-screen'); if (l) l.style.display = 'none';
      const s = new THREE.Scene(), a = new THREE.Group(); s.add(a);
      const c = new THREE.PerspectiveCamera(45, 390/844, 0.05, 100); c.position.set(0, 0, 2.4);
      window.CellQuestARController.init(s, a, c, null);
      window.handleTargetFound(4, 'cellquest', 'plant'); window.CellQuestARController.loadModel('plant');
      window.handleTargetFound(3, 'cellquest', 'animal'); window.CellQuestARController.loadModel('animal');
    })()`);
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.ArLivingCellAnimator && window.CellQuestARController?.organelleInspector && window.CellQuestARController?.explodedControllers?.animal?.getState().attached)`)) break;
      await wait(250);
    }
    const kotak = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      document.getElementById('cq-btn-pov').click();
      const inspOk = ctrl.enterOrganelleInspection('nucleus', 'animal');
      const livingBtn = document.querySelector('[data-insp="livingBtn"]');
      if (livingBtn) livingBtn.click();
      const livOn = !!(ctrl.livingAnimator && ctrl.livingAnimator.active);
      ctrl.exitOrganelleInspection();
      const hitAt = (id) => {
        const el = document.getElementById(id); if (!el) return false;
        const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) return false;
        const top = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2);
        return !!(top && (top === el || el.contains(top)));
      };
      return {
        povLocked: ctrl.cells.animal.spatialMode === 'POV_LOCKED',
        inspOk,
        livOn,
        noJrnBtn: !document.getElementById('kotak-enter-journey-btn'),
        povHit: hitAt('cq-btn-pov'),
        dragHit: hitAt('cq-btn-drag'),
        addScanHit: hitAt('btn-add-scan'),
        camHit: hitAt('btn-global-toggle-cam') || hitAt('cq-btn-toggle-cam') || hitAt('btn-toggle-cam'),
        noGhostCard: document.getElementById('cq-organelle-card').classList.contains('hidden')
      };
    })()`);
    assert(
      kotak.povLocked && kotak.livOn && kotak.noJrnBtn && kotak.povHit && kotak.dragHit && kotak.addScanHit && kotak.camHit && kotak.noGhostCard,
      'TC05: Kotak ARSelNel POV Lock, Living Cell, Camera Toggle, Reposition & Add New Scan pass real elementFromPoint hit-testing',
      JSON.stringify(kotak)
    );

    // TC06: Zero Critical JS Errors
    assert(appErrors.length === 0, 'TC06: Zero critical application JavaScript runtime errors across all Phase 5.0/5.1 checks', appErrors.join(' | '));
  } finally {
    ws.close(); chrome.kill(); server.close();
    await wait(400);
    try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch (_) {}
  }

  console.log('\n========================================');
  console.log(`PHASE 5.0/5.1 SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('========================================');
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => { console.error('Fatal Phase 5.0/5.1 Test Error:', err); process.exit(1); });
