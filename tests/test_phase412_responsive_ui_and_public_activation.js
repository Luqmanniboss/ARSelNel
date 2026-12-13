/**
 * Phase 4.1.2 — Responsive Exploded View UI Polish, Bounding-Rect Non-Overlap & Public Activation Suite
 *
 * Verifies:
 *  - Public activation: explodedView defaults ON without URL params, starting at 0% Normal View
 *  - livingCell, cellOrganisation, journeyInsideCell remain strictly OFF
 *  - ?ff_exploded=0 opt-out disables module cleanly (0 immersive scripts, 0 dock)
 *  - CellQuest 3D inline dock mounts below #cell-stage (0px overlap over 3D viewport)
 *  - Kotak ARSelNel Adaptive Compact Dock:
 *      * Starts compact on mobile
 *      * Bounding-rect check proves ZERO overlap with #cq-bottom-pov-dock (compact & expanded)
 *      * Automatically hides when #cq-organelle-card opens & restores exact state/97% when closed
 *      * Context-aware help copy NEVER mentions "Fokus Organel" / "Focus Organelle" in Kotak
 *  - 7 viewports (320x568 .. 1440x900) portrait & landscape zero horizontal overflow & zero JS errors
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACT_DIR = process.env.PHASE412_SHOT_DIR || 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 49193;
const CDP_PORT = 9293;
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
  const userDataDir = path.join(ROOT, '.tmp_p412_profile');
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
        // Ignore MindAR's internal webcam-absent resize exception in headless emulation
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
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p412-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' }));`);

    // ── PART 1: PUBLIC ACTIVATION WITHOUT URL PARAMS (CELLQUEST 3D) ──────────
    console.log('\n=== PART 1: Public Activation (No URL Params) & CellQuest 3D Inline Layout ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html` });
    for (let i = 0; i < 40; i++) {
      const ready = await ev(`!!(window.CellQuest3D && window.CellQuest3D.getExplodedController()?.getState().attached)`);
      if (ready) break;
      await wait(250);
    }
    await ev(`const st = document.getElementById('cell-stage'); if (st) st.scrollIntoView({ behavior: 'instant', block: 'center' });`);
    await wait(250);

    const pubCheck = await ev(`(() => {
      const flags = window.ArselnelFeatureFlags.getAll();
      const st = window.CellQuest3D.getExplodedController().getState();
      const stageRect = document.getElementById('cell-stage').getBoundingClientRect();
      const dock = document.getElementById('arselnel-exploded-dock');
      const dockRect = dock.getBoundingClientRect();
      return {
        flags,
        initialPct: st.currentPercent,
        isInline: dock.classList.contains('ars-exp-inline'),
        stageBottom: Math.round(stageRect.bottom),
        dockTop: Math.round(dockRect.top),
        overlapsStage: dockRect.top < stageRect.bottom - 1
      };
    })()`);
    assert(pubCheck.flags.explodedView === true && !pubCheck.flags.livingCell && !pubCheck.flags.cellOrganisation && !pubCheck.flags.journeyInsideCell,
      'TC01: explodedView is default ON without URL params while Phase 4.2/4.3/4.4 remain OFF',
      JSON.stringify(pubCheck.flags));
    assert(pubCheck.initialPct === 0,
      'TC02: Model starts at 0% Normal View (not auto-exploded)', `initialPct=${pubCheck.initialPct}`);
    assert(pubCheck.isInline && !pubCheck.overlapsStage,
      'TC03: CellQuest inline dock sits below #cell-stage with 0px overlap over 3D canvas',
      `stageBottom=${pubCheck.stageBottom}, dockTop=${pubCheck.dockTop}`);
    await snap('phase412_cellquest_desktop_inline.png');

    // Mobile 390x844 CellQuest inline check
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await ev(`window.CellQuest3D.resize(); const st = document.getElementById('cell-stage'); if (st) st.scrollIntoView({ behavior: 'instant', block: 'start' });`);
    await wait(250);
    const cqMob = await ev(`(() => {
      const stageRect = document.getElementById('cell-stage').getBoundingClientRect();
      const dockRect = document.getElementById('arselnel-exploded-dock').getBoundingClientRect();
      const ov = document.documentElement.scrollWidth > window.innerWidth + 2;
      return { overlapsStage: dockRect.top < stageRect.bottom - 1, ov };
    })()`);
    assert(!cqMob.overlapsStage && !cqMob.ov,
      'TC04: CellQuest mobile (390x844) inline dock has 0px stage overlap & 0 horizontal overflow',
      JSON.stringify(cqMob));
    await snap('phase412_cellquest_mobile_390x844.png');

    // Verify ?ff_exploded=0 opt-out disables Exploded View
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html?ff_exploded=0` });
    await wait(1200);
    const optOut = await ev(`({
      flag: window.ArselnelFeatureFlags.isEnabled('explodedView'),
      dock: !!document.getElementById('arselnel-exploded-dock'),
      immScripts: Array.from(document.scripts).filter(s => (s.src || '').includes('/immersive/')).length
    })`);
    assert(optOut.flag === false && !optOut.dock && optOut.immScripts === 0,
      'TC05: ?ff_exploded=0 cleanly disables Exploded View (0 scripts, 0 dock)',
      JSON.stringify(optOut));

    // ── PART 2: KOTAK ARSELNEL ADAPTIVE COMPACT DOCK & BOUNDING-RECT CHECKS ──
    console.log('\n=== PART 2: Kotak ARSelNel — Dynamic HUD Layout & Organelle Card State ===');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    // Navigate WITHOUT ?ff_exploded=1 to prove public activation in Kotak!
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    await wait(1500);
    await ev(`(() => {
      // Hide camera-denied overlay so HUD & dock are clearly visible for bounding-rect & visual verification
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
      }
    })()`);
    for (let i = 0; i < 40; i++) {
      const ok = await ev(`!!(window.CellQuestARController?.explodedControllers?.animal?.getState().attached)`);
      if (ok) break;
      await wait(250);
    }

    // Activate POV bottom dock (#cq-bottom-pov-dock) to replicate real iPhone POV Lock layout!
    const kotakCompact = await ev(`(() => {
      const hud = document.getElementById('cellquest-ar-hud');
      if (hud) hud.classList.remove('hidden');
      const povDock = document.getElementById('cq-bottom-pov-dock');
      if (povDock) { povDock.classList.remove('hidden'); povDock.style.display = 'flex'; }
      const dock = window.CellQuestARController.explodedDock;
      window.CellQuestARController.explodedControllers.animal.setTargetPercent(97, { immediate: true });
      dock.updateDynamicPosition();
      const dockRect = dock.rootEl.getBoundingClientRect();
      const povRect = povDock ? povDock.getBoundingClientRect() : null;
      const helpTextMs = dock.els.helpBox.textContent || '';
      window.ArselnelI18n.setLang('en');
      const helpTextEn = dock.els.helpBox.textContent || '';
      window.ArselnelI18n.setLang('ms');
      return {
        startsCollapsed: dock.collapsed,
        dockBottom: Math.round(dockRect.bottom),
        povTop: povRect ? Math.round(povRect.top) : null,
        overlapsPovDock: povRect ? (dockRect.bottom > povRect.top - 1) : false,
        mentionsFocusMs: /Fokus Organel/i.test(helpTextMs),
        mentionsFocusEn: /Focus Organelle/i.test(helpTextEn)
      };
    })()`);
    assert(kotakCompact.startsCollapsed, 'TC06: Kotak ARSelNel Exploded View starts in compact (collapsed) mode on mobile');
    assert(!kotakCompact.overlapsPovDock,
      'TC07: Compact dock has 0px bounding-rect overlap with #cq-bottom-pov-dock (Alih Arah / Keluar Pandangan)',
      `dockBottom=${kotakCompact.dockBottom}, povTop=${kotakCompact.povTop}`);
    assert(!kotakCompact.mentionsFocusMs && !kotakCompact.mentionsFocusEn,
      'TC08: Kotak ARSelNel BM/EN help copy accurately omits Focus Organelle');
    await snap('phase412_kotak_mobile_compact_pov.png');

    // Expand dock -> verify STILL 0px overlap with #cq-bottom-pov-dock!
    const kotakExpanded = await ev(`(() => {
      const dock = window.CellQuestARController.explodedDock;
      dock.setCollapsed(false);
      dock.updateDynamicPosition();
      const dockRect = dock.rootEl.getBoundingClientRect();
      const povRect = document.getElementById('cq-bottom-pov-dock').getBoundingClientRect();
      return {
        dockTop: Math.round(dockRect.top),
        dockBottom: Math.round(dockRect.bottom),
        povTop: Math.round(povRect.top),
        overlapsPovDock: dockRect.bottom > povRect.top - 1
      };
    })()`);
    assert(!kotakExpanded.overlapsPovDock && kotakExpanded.dockTop > 40,
      'TC09: Expanded Kotak dock has 0px bounding-rect overlap with #cq-bottom-pov-dock & stays clear of top HUD',
      JSON.stringify(kotakExpanded));
    await snap('phase412_kotak_mobile_expanded_pov.png');

    // Open Organelle Info Card (#cq-organelle-card) -> dock MUST auto-hide & preserve 97% -> close -> MUST restore!
    const cardState = await ev(`(() => {
      window.CellQuestARController.selectOrganelle('golgi', 'animal');
      const dock = window.CellQuestARController.explodedDock;
      const hiddenWhileCardOpen = window.getComputedStyle(dock.rootEl).display === 'none';
      const pctWhileOpen = window.CellQuestARController.explodedControllers.animal.getState().currentPercent;
      const cardVisible = !document.getElementById('cq-organelle-card').classList.contains('hidden');
      return { hiddenWhileCardOpen, pctWhileOpen, cardVisible };
    })()`);
    await snap('phase412_kotak_mobile_organelle_card.png');

    const cardClosed = await ev(`(() => {
      window.CellQuestARController.clearSelection();
      const dock = window.CellQuestARController.explodedDock;
      const restoredVisible = window.getComputedStyle(dock.rootEl).display !== 'none';
      const pctAfterClose = window.CellQuestARController.explodedControllers.animal.getState().currentPercent;
      const stillExpanded = !dock.collapsed;
      return { restoredVisible, pctAfterClose, stillExpanded };
    })()`);
    assert(cardState.hiddenWhileCardOpen && cardState.cardVisible && cardState.pctWhileOpen === 97,
      'TC10: Opening #cq-organelle-card automatically suspends Exploded View dock while keeping 97% state',
      JSON.stringify(cardState));
    assert(cardClosed.restoredVisible && cardClosed.pctAfterClose === 97 && cardClosed.stillExpanded,
      'TC11: Closing #cq-organelle-card restores Exploded View dock in exact prior expanded state & 97%',
      JSON.stringify(cardClosed));

    // 7-Viewport responsive & bounding-rect sweep (including landscape)
    const viewports = [
      [320, 568], [375, 667], [390, 844], [430, 932],
      [768, 1024], [1180, 820], [1440, 900]
    ];
    let allVpClean = true;
    for (const [w, h] of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 430 });
      await wait(120);
      const vpRes = await ev(`(() => {
        const dock = window.CellQuestARController.explodedDock;
        dock.updateDynamicPosition();
        const ov = document.documentElement.scrollWidth > window.innerWidth + 2;
        const dr = dock.rootEl.getBoundingClientRect();
        const pr = document.getElementById('cq-bottom-pov-dock').getBoundingClientRect();
        const overlap = pr.height > 4 && dr.bottom > pr.top - 1;
        return { ov, overlap };
      })()`);
      if (vpRes.ov || vpRes.overlap) {
        allVpClean = false;
        console.error(`    Issue at ${w}x${h}:`, vpRes);
      }
    }
    assert(allVpClean, 'TC12: Zero overlap & zero horizontal overflow across all 7 viewports (320x568 to 1440x900)');
    assert(jsErrors.length === 0, 'TC13: Zero JavaScript runtime errors across all Phase 4.1.2 checks', jsErrors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 4.1.2 SUMMARY: ${passed} passed, ${failed} failed`);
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
  console.error('Fatal Phase 4.1.2 Test Error:', err);
  process.exit(1);
});
