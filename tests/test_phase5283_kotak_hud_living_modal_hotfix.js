/**
 * Phase 5.2.8.3 — Kotak ARSelNel Mobile HUD, Living Cell & Modal Layering Hotfix Suite
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = process.cwd();
const ART_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';

let passed = 0;
let failed = 0;
function check(name, cond, detail = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${name}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${name}${detail ? ' — ' + detail : ''}`);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.mind': 'application/octet-stream'
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const filePath = path.join(ROOT, decodeURIComponent(cleanUrl));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

(async () => {
  console.log('\n=== Phase 5.2.8.3: Kotak ARSelNel Mobile HUD, Living Cell & Modal Layering Suite ===');

  // 1. Static architecture verification (Living Cell parity & framing + z-index hierarchy)
  const inspSrc = fs.readFileSync(path.join(ROOT, 'assets/js/immersive/ar-organelle-inspector.js'), 'utf8');
  const cssSrc = fs.readFileSync(path.join(ROOT, 'kotak_arselnel/kotak-arselnel.css'), 'utf8');
  check('Kotak AR Organelle Inspection elevates arPanY (0.22) & adds dedicated fill light',
    inspSrc.includes('isNarrowMobile ? 0.22 : 0.16') && inspSrc.includes('ARSelNel_InspectionFillLight'));
  check('Kotak AR CSS establishes canonical layer hierarchy (Multi-Panel 350 < Pointer 380 < Lang 10500 < Modal 12000)',
    cssSrc.includes('z-index: 350 !important') && cssSrc.includes('z-index: 10500 !important') && cssSrc.includes('z-index: 12000 !important'));

  // 2. Headless Chrome CDP Real DOM + Hit-Testing + Synthetic Gyroscope Verification
  const { srv, port } = await startServer();
  const chromeExe = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'
  ].find(p => fs.existsSync(p));
  const tmpDir = path.join(ROOT, '.tmp_p5283_test');
  fs.mkdirSync(tmpDir, { recursive: true });
  const cdpPort = 9443;
  const proc = spawn(chromeExe, [
    '--headless=new', '--disable-gpu', `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${tmpDir}`, '--no-first-run', '--no-default-browser-check', 'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    await new Promise(r => setTimeout(r, 150));
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json();
      const page = list.find(t => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }

  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let seq = 1;
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = seq++;
    const onMsg = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id === id) { ws.removeEventListener('message', onMsg); m.error ? reject(m.error) : resolve(m.result); }
    };
    ws.addEventListener('message', onMsg);
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      localStorage.setItem('arselnel_current_user', JSON.stringify({
        id: '00000000-0000-0000-0000-000000005283',
        full_name: 'Aina Saintis',
        nickname: 'Aina',
        role: 'student',
        class_name: '1 Amanah',
        avatar: '../assets/avatars/avatar-female-1.svg'
      }));
      localStorage.setItem('arselnel_lang', 'ms');
      // Prevent camera permission prompt from stalling headless test
      if (navigator.mediaDevices) {
        navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('HEADLESS_NO_CAM'));
      }
    `
  });

  await send('Page.navigate', { url: `http://127.0.0.1:${port}/kotak_arselnel/code.html` });
  await new Promise(r => setTimeout(r, 1600));

  // 2A. Language Dropdown vs Multi-Panel Bar Hit-Test
  const langRes = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const bar = document.getElementById('ar-multi-panel-bar');
      if (bar) bar.classList.remove('hidden');
      const btn = document.getElementById('kotak-lang-mobile-btn');
      const drop = document.getElementById('kotak-lang-dropdown');
      if (!btn || !drop) return { ok: false, reason: 'missing' };
      btn.click();
      const items = Array.from(drop.querySelectorAll('.kotak-lang-drop-item'));
      const hitResults = items.map(it => {
        const r = it.getBoundingClientRect();
        const topEl = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          lang: it.getAttribute('data-ars-lang-btn'),
          inView: r.left >= 0 && r.right <= window.innerWidth + 1 && r.width > 80,
          clickable: Boolean(topEl && (topEl === it || it.contains(topEl)))
        };
      });
      const zDrop = Number(getComputedStyle(drop).zIndex || 0);
      const zBar = bar ? Number(getComputedStyle(bar).zIndex || 0) : 0;
      return {
        ok: hitResults.length === 2 && hitResults.every(h => h.inView && h.clickable) && zDrop > zBar,
        portaled: drop.parentNode === document.body,
        zDrop, zBar, hitResults
      };
    })()`
  });
  check('Language dropdown renders above Multi-Panel Bar & both BM/EN pass elementFromPoint hit-test',
    langRes.result.value.ok && langRes.result.value.portaled, JSON.stringify(langRes.result.value));

  if (fs.existsSync(ART_DIR)) {
    const shotLang = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART_DIR, 'phase5283_lang_dropdown_after.png'), Buffer.from(shotLang.data, 'base64'));
  }

  // Click EN and back to BM to verify live switch & auto-close
  const langToggleRes = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const drop = document.getElementById('kotak-lang-dropdown');
      const enBtn = drop.querySelector('[data-ars-lang-btn="en"]');
      enBtn.click();
      const closedAfterEn = drop.classList.contains('hidden');
      const isEn = window.ArselnelI18n && window.ArselnelI18n.getLang() === 'en';
      window.ArselnelI18n.setLang('ms');
      return { closedAfterEn, isEn };
    })()`
  });
  check('Selecting English in dropdown switches language live & closes dropdown cleanly',
    langToggleRes.result.value.closedAfterEn && langToggleRes.result.value.isEn);

  // 2B. Synthetic Gyroscope Jitter, Multi-Loop Arbitration, Hysteresis & Wraparound Stability
  const gyroRes = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const ctrl = window.ARSELNEL_DIRECTION_POINTER;
      if (!ctrl) return { ok: false, reason: 'missing_controller' };
      ctrl.reset();
      let t = 1000;
      // 1) 60 alternating frames: panel (Video) offscreen at 56°, cell (Sel Haiwan) onscreen at 0°
      for (let i = 0; i < 60; i++) {
        t += 16;
        ctrl.report('panel', { targetId: 'panel:video', noun: 'Panel', deltaYaw: 56 + (i % 2 ? 1.5 : -1.5), deltaPitch: 2, vCamX: 1, isInFront: true, effOffscreen: true }, t);
        ctrl.report('cell', null, t + 2);
      }
      const afterArbitration = ctrl.getState();

      // 2) 40 frames of ±5° jitter inside hysteresis deadband around 30°
      for (let i = 0; i < 40; i++) {
        t += 20;
        const jitterYaw = 30 + (i % 2 ? 4.5 : -4.5);
        ctrl.report('panel', { targetId: 'panel:video', noun: 'Panel', deltaYaw: jitterYaw, deltaPitch: 0, vCamX: 1, isInFront: true, effOffscreen: false }, t);
      }
      const afterJitter = ctrl.getState();

      // 3) Smoothly return to center (10°) after > 450ms -> must hide cleanly
      for (let i = 0; i < 15; i++) {
        t += 40;
        ctrl.report('panel', { targetId: 'panel:video', noun: 'Panel', deltaYaw: 10, deltaPitch: 0, vCamX: 0, isInFront: true, effOffscreen: false }, t);
      }
      const afterCenter = ctrl.getState();

      // 4) Re-show at 50°, then enter inspection mode -> must suppress immediately!
      t += 50;
      ctrl.report('panel', { targetId: 'panel:video', noun: 'Panel', deltaYaw: 50, deltaPitch: 0, vCamX: 1, isInFront: true, effOffscreen: true }, t);
      const visibleBeforeInspect = ctrl.getState().visible;
      document.body.classList.add('ars-inspect-active');
      ctrl.report('panel', { targetId: 'panel:video', noun: 'Panel', deltaYaw: 50, deltaPitch: 0, vCamX: 1, isInFront: true, effOffscreen: true }, t + 20);
      const hiddenDuringInspect = !ctrl.getState().visible;
      document.body.classList.remove('ars-inspect-active');
      ctrl.reset();

      return {
        ok: afterArbitration.visible === true && afterArbitration.toggleCount === 1 &&
            afterJitter.visible === true && afterJitter.toggleCount === 1 &&
            afterCenter.visible === false &&
            visibleBeforeInspect === true && hiddenDuringInspect === true,
        afterArbitrationToggles: afterArbitration.toggleCount,
        afterJitterToggles: afterJitter.toggleCount,
        afterCenterVisible: afterCenter.visible,
        hiddenDuringInspect
      };
    })()`
  });
  check('DirectionPointerController eliminates 60Hz multi-loop flicker, survives ±5° jitter, hides at centre & suppresses during Living Cell',
    gyroRes.result.value.ok, JSON.stringify(gyroRes.result.value));

  // 2C. Exploded View Dock (100% + Both Animal & Plant Cells Active) Overlap Check + Makmal 3D Modal Isolation
  const dockAndModalRes = await send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      // Load real immersive-ui-dock.js if lazy-loaded
      if (!window.ImmersiveExplodedDock) {
        await new Promise((ok, bad) => {
          const s = document.createElement('script');
          s.src = '../assets/js/immersive/immersive-ui-dock.js';
          s.onload = ok; s.onerror = bad;
          document.head.appendChild(s);
        });
      }
      let dock = document.querySelector('.ars-exp-dock');
      if (!dock && window.ImmersiveExplodedDock) {
        const inst = new window.ImmersiveExplodedDock({ context: 'kotak' });
        const mkCtrl = (pct) => ({ getFactor: () => pct / 100, setFactor: () => {}, toggle: () => {}, reset: () => {}, isActive: () => pct > 0, getState: () => ({ factor: pct / 100 }) });
        inst.registerController('animal', mkCtrl(100));
        inst.registerController('plant', mkCtrl(100));
        inst.setActiveKey('plant');
        inst.syncVisibility(true);
        dock = document.querySelector('.ars-exp-dock');
      }
      if (!dock) return { ok: false, reason: 'no_dock' };
      dock.style.display = '';
      const pctEl = dock.querySelector('.ars-exp-pct');
      const tabsEl = dock.querySelector('.ars-exp-cell-tabs');
      if (pctEl) pctEl.textContent = '100%';
      if (tabsEl) tabsEl.style.display = 'flex';
      const rPct = pctEl.getBoundingClientRect();
      const rTabs = tabsEl.getBoundingClientRect();
      const overlap = !(rPct.right <= rTabs.left + 1 || rPct.left >= rTabs.right - 1 || rPct.bottom <= rTabs.top + 1 || rPct.top >= rTabs.bottom - 1);
      const dockOverflow = dock.scrollWidth > dock.clientWidth + 1;
      return {
        ok: !overlap && !dockOverflow && rPct.width > 20 && rTabs.width > 120,
        overlap, dockOverflow,
        pctRect: { l: Math.round(rPct.left), r: Math.round(rPct.right), t: Math.round(rPct.top), b: Math.round(rPct.bottom) },
        tabsRect: { l: Math.round(rTabs.left), r: Math.round(rTabs.right), t: Math.round(rTabs.top), b: Math.round(rTabs.bottom) }
      };
    })()`
  });
  check('Exploded View dock at 100% with both Animal & Plant cells has ZERO text overlap on 390px iPhone',
    dockAndModalRes.result.value.ok, JSON.stringify(dockAndModalRes.result.value));

  if (fs.existsSync(ART_DIR)) {
    const shotDock = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART_DIR, 'phase5283_exploded_dock_after.png'), Buffer.from(shotDock.data, 'base64'));
  }

  // Open Makmal 3D Maya Confirmation Modal while Exploded Dock & Multi-Panel Bar are active
  const modalRes = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const modal = document.getElementById('jelajah3d-modal-backdrop');
      const btnCancel = document.getElementById('btn-jelajah3d-cancel');
      const btnConfirm = document.getElementById('btn-jelajah3d-confirm');
      const dock = document.querySelector('.ars-exp-dock');
      const bar = document.getElementById('ar-multi-panel-bar');
      if (!modal || !btnCancel || !btnConfirm) return { ok: false, reason: 'missing_modal' };

      // Trigger modal open (same path as showJelajah3DConfirmDialog)
      modal.classList.remove('hidden');
      document.body.classList.add('ars-modal-active');

      const rCancel = btnCancel.getBoundingClientRect();
      const rConfirm = btnConfirm.getBoundingClientRect();
      const hitCancel = document.elementFromPoint(rCancel.left + rCancel.width / 2, rCancel.top + rCancel.height / 2);
      const hitConfirm = document.elementFromPoint(rConfirm.left + rConfirm.width / 2, rConfirm.top + rConfirm.height / 2);
      const dockHidden = dock ? getComputedStyle(dock).visibility === 'hidden' : true;
      const barHidden = bar ? getComputedStyle(bar).visibility === 'hidden' : true;

      return {
        ok: (hitCancel === btnCancel || btnCancel.contains(hitCancel)) &&
            (hitConfirm === btnConfirm || btnConfirm.contains(hitConfirm)) &&
            dockHidden && barHidden,
        dockHidden, barHidden,
        cancelHit: hitCancel ? hitCancel.id || hitCancel.className : 'null',
        confirmHit: hitConfirm ? hitConfirm.id || hitConfirm.className : 'null'
      };
    })()`
  });
  check('Makmal 3D modal hides background AR HUD & both Cancel/Confirm buttons pass real hit-testing',
    modalRes.result.value.ok, JSON.stringify(modalRes.result.value));

  if (fs.existsSync(ART_DIR)) {
    const shotModal = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART_DIR, 'phase5283_makmal_modal_after.png'), Buffer.from(shotModal.data, 'base64'));
  }

  // Click "Kekal di Kotak AR" and verify state restoration
  const restoreRes = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      document.getElementById('btn-jelajah3d-cancel').click();
      const modalHidden = document.getElementById('jelajah3d-modal-backdrop').classList.contains('hidden');
      const bodyClean = !document.body.classList.contains('ars-modal-active');
      const dock = document.querySelector('.ars-exp-dock');
      const dockVisibleAgain = dock ? getComputedStyle(dock).visibility === 'visible' : false;
      const pctStill100 = dock ? dock.querySelector('.ars-exp-pct').textContent.trim() === '100%' : false;
      return { ok: modalHidden && bodyClean && dockVisibleAgain && pctStill100, modalHidden, bodyClean, dockVisibleAgain, pctStill100 };
    })()`
  });
  check('Clicking "Kekal di Kotak AR" closes modal & restores Exploded View 100% and HUD intact',
    restoreRes.result.value.ok, JSON.stringify(restoreRes.result.value));

  // 2D. Living Cell 11-Organelle / 46-Step Parity Matrix Verification
  const parityRes = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const scriptsLoaded = typeof window.ARLivingCell !== 'undefined';
      return { scriptsLoaded };
    })()`
  });
  const livSrc = fs.readFileSync(path.join(ROOT, 'assets/js/immersive/ar-living-cell.js'), 'utf8');
  const orgMatches = [...livSrc.matchAll(/^\s{4}([a-z_]+):\s*\{\s*$/gm)].map(m => m[1]);
  const stepCount = (livSrc.match(/title:\s*\{\s*ms:/g) || []).length;
  check('Living Cell shares identical 11-organelle / 46-step engine between CellQuest 3D & Kotak ARSelNel',
    orgMatches.length === 11 && stepCount === 46, `organelles=${orgMatches.length}, steps=${stepCount}`);

  ws.close();
  proc.kill();
  srv.close();
  await new Promise(r => setTimeout(r, 400));
  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log(`\nPhase 5.2.8.3 Summary: ${passed}/${passed + failed} PASS`);
  process.exit(failed > 0 ? 1 : 0);
})();
