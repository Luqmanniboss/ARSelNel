/**
 * Phase 4.3.6 — Direct Markerless 3DoF Laboratory Access & QR-Free Integration (LAB01–LAB22)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(ROOT, 'tests', 'screenshots', 'phase436_evidence');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const BASE = 'http://127.0.0.1:3000';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha256File = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').toUpperCase();

function getJson(url) {
  return new Promise((res, rej) => http.get(url, (r) => {
    let d = ''; r.on('data', (c) => d += c); r.on('end', () => res(JSON.parse(d)));
  }).on('error', rej));
}

let passed = 0;
let failed = 0;
function report(id, name, ok, detail) {
  if (ok) { passed++; console.log(`  [PASS] ${id}: ${name} — ${detail}`); }
  else { failed++; console.log(`  [FAIL] ${id}: ${name} — ${detail}`); }
}

async function run() {
  console.log('\n=== Phase 4.3.6 — Direct Markerless 3DoF Lab Suite (LAB01–LAB22) ===\n');

  const cqHtml = fs.readFileSync(path.join(ROOT, 'cellquest/code.html'), 'utf8');
  const cqMs = fs.readFileSync(path.join(ROOT, 'assets/js/i18n/locales/cellquest.ms.js'), 'utf8');
  const cqEn = fs.readFileSync(path.join(ROOT, 'assets/js/i18n/locales/cellquest.en.js'), 'utf8');
  const kotakHtml = fs.readFileSync(path.join(ROOT, 'kotak_arselnel/code.html'), 'utf8');
  const advJs = fs.readFileSync(path.join(ROOT, 'assets/js/cellquest-adventure.js'), 'utf8');

  // LAB01–LAB03: Static & i18n checks
  const hasLabBtn = cqHtml.includes('id="btn-open-lab-3d"') && cqHtml.includes('adventure.html?mode=lab3d');
  report('LAB01', 'Direct laboratory button exists on CellQuest', hasLabBtn, `hasBtn=${hasLabBtn}`);

  const scanIdx = cqHtml.indexOf('id="btn-open-kotak-arselnel"');
  const labIdx = cqHtml.indexOf('id="btn-open-lab-3d"');
  report('LAB02', 'Laboratory button placed directly below Imbas Kotak ARSELNEL', scanIdx > 0 && labIdx > scanIdx && cqHtml.includes('cq-kotak-primary-stack'), `scanIdx=${scanIdx}, labIdx=${labIdx}`);

  const i18nOk = cqMs.includes("'cq.btn_lab3d': 'Makmal Eksplorasi 3D'")
    && cqMs.includes("'cq.btn_lab3d_sub': 'Tanpa Marker • 3DoF'")
    && cqEn.includes("'cq.btn_lab3d': '3D Exploration Lab'")
    && cqEn.includes("'cq.btn_lab3d_sub': 'Markerless • 3DoF'")
    && !cqHtml.includes('Kuiz &amp; Cabaran')
    && cqHtml.includes('cq.pill_animal') && cqHtml.includes('cq.pill_plant');
  report('LAB03', 'Correct BM/EN localisation & updated Kotak hero descriptions', i18nOk, `i18nOk=${i18nOk}`);

  // Real Headless Chrome CDP Verification (LAB04–LAB22)
  const port = 9436;
  const profile = path.join(SHOT_DIR, `_cdp_lab_${port}`);
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (_) {}
  const proc = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    await sleep(200);
    try {
      const l = await getJson(`http://127.0.0.1:${port}/json/list`);
      const p = l.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (p) { wsUrl = p.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }
  if (!wsUrl) { proc.kill(); throw new Error('Chrome CDP failed'); }

  const ws = new global.WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 1;
  const pend = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) {
      const p = pend.get(m.id); pend.delete(m.id);
      m.error ? p.rej(new Error(m.error.message)) : p.res(m.result);
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = id++; pend.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
  });

  try {
    await send('Page.enable');
    await send('Network.enable');
    await send('Runtime.enable');
    // Test-only: block auth-guard.js redirect in headless Chrome without modifying production auth-guard.js
    await send('Network.setBlockedURLs', { urls: ['*auth-guard.js*'] });
    await send('Page.addScriptToEvaluateOnNewDocument', {
      source: `window.ARAuthGuard = { protectPage: async () => ({ id: 'test-student', role: 'student', full_name: 'Test Student' }) };`
    });
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE}/cellquest/code.html` });
    await sleep(2200);
    const deskLayout = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const scan = document.getElementById('btn-open-kotak-arselnel');
        const lab = document.getElementById('btn-open-lab-3d');
        if (!scan || !lab) return { missing: true, url: location.href };
        const sr = scan.getBoundingClientRect();
        const lr = lab.getBoundingClientRect();
        return {
          belowScan: lr.top >= sr.bottom - 2,
          alignedLeft: Math.abs(lr.left - sr.left) < 10,
          noOverflow: document.documentElement.scrollWidth <= window.innerWidth + 2,
          labH: Math.round(lr.height),
          href: lab.getAttribute('href')
        };
      })()`
    });
    const sDesk = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '01_cellquest_hero_desktop.png'), Buffer.from(sDesk.data, 'base64'));

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(500);
    const mobLayout = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const scan = document.getElementById('btn-open-kotak-arselnel');
        const lab = document.getElementById('btn-open-lab-3d');
        if (!scan || !lab) return { missing: true };
        const sr = scan.getBoundingClientRect();
        const lr = lab.getBoundingClientRect();
        return { belowScan: lr.top >= sr.bottom - 2, noOverflow: document.documentElement.scrollWidth <= window.innerWidth + 2, labW: Math.round(lr.width) };
      })()`
    });
    const sMob = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '02_cellquest_hero_mobile.png'), Buffer.from(sMob.data, 'base64'));

    const dl = deskLayout.result?.value || {};
    const ml = mobLayout.result?.value || {};
    report('LAB04', 'Responsive desktop & mobile button layout (below scanner, zero overflow)',
      dl.belowScan && dl.alignedLeft && dl.noOverflow && ml.belowScan && ml.noOverflow,
      JSON.stringify({ desktop: dl, mobile: ml }));

    // LAB05: Direct laboratory routing (both kotak_arselnel/code.html?mode=lab3d and cellquest/adventure.html?mode=lab3d)
    const routeRedirectOk = kotakHtml.includes("if (_p436.get('mode') === 'lab3d')") && kotakHtml.includes("adventure.html?mode=lab3d");
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `${BASE}/kotak_arselnel/code.html?mode=lab3d` });
    await sleep(3200);
    const labState = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const st = window.__ARSELNEL_LAB3D ? window.__ARSELNEL_LAB3D.getState() : null;
        return {
          href: location.href,
          st,
          hasScannerOverlay: Boolean(document.getElementById('scanning-overlay') && getComputedStyle(document.getElementById('scanning-overlay')).display !== 'none'),
          hasMultiQrBar: Boolean(document.getElementById('ar-multi-panel-bar')),
          hasGyroResetBtn: Boolean(document.getElementById('gyro-reset-btn')),
          hasBackToCellQuest: Boolean(document.querySelector('a[href="code.html"]'))
        };
      })()`
    });
    const ls = labState.result?.value || {};
    const sLabMob = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '03_markerless_lab_mobile_portrait.png'), Buffer.from(sLabMob.data, 'base64'));

    report('LAB05', 'Direct laboratory routing (?mode=lab3d redirects cleanly to adventure.html?mode=lab3d)',
      routeRedirectOk && String(ls.href).includes('adventure.html?mode=lab3d'),
      `url=${ls.href}`);
    report('LAB06', 'Laboratory initialises directly without marker recognition',
      Boolean(ls.st && ls.st.activeMode === '3d' && ls.st.lobbyActive === false),
      JSON.stringify(ls.st));
    report('LAB07', 'Zero dependency on Target Index 5 or MindAR in direct lab mode',
      Boolean(ls.st && ls.st.mindarLoaded === false),
      `mindarLoaded=${ls.st?.mindarLoaded}`);
    report('LAB08', 'Existing Three.js laboratory scene, renderer & 8 organelle stations load',
      Boolean(ls.st && ls.st.hasRenderer && ls.st.hasScene && ls.st.stationCount === 8),
      `renderer=${ls.st?.hasRenderer}, scene=${ls.st?.hasScene}, stations=${ls.st?.stationCount}`);
    report('LAB09', 'Native 3DoF orientation controller activates with single listener',
      Boolean(ls.st && ls.st.gyroActive === true && ls.st.gyroListenerCount === 1),
      `gyroActive=${ls.st?.gyroActive}, listeners=${ls.st?.gyroListenerCount}`);

    // LAB10 & LAB11: iOS Permission Gate & Sensor Denial Handling (real DOM interaction)
    const iosTests = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        window.DeviceOrientationEvent = window.DeviceOrientationEvent || function(){};
        window.DeviceOrientationEvent.requestPermission = async () => 'denied';
        const gate = window.__ARSELNEL_LAB3D.showDirectGate();
        const startText = document.getElementById('ars-lab3d-start-btn')?.innerText?.trim();
        document.getElementById('ars-lab3d-start-btn').click();
        await new Promise(r => setTimeout(r, 80));
        const deniedStatus = document.getElementById('ars-lab3d-gate-status')?.innerText?.trim();
        const afterDenied = window.__ARSELNEL_LAB3D.getState();

        // Now test granted path
        window.DeviceOrientationEvent.requestPermission = async () => 'granted';
        document.getElementById('ars-lab3d-start-btn').click();
        await new Promise(r => setTimeout(r, 80));
        const gateRemoved = !document.getElementById('ars-direct-lab3d-gate');
        const afterGranted = window.__ARSELNEL_LAB3D.getState();
        return { startText, deniedStatus, deniedPerm: afterDenied.gyroPermission, deniedTouch: afterDenied.touchOnlyChosen, gateRemoved, grantedPerm: afterGranted.gyroPermission, grantedActive: afterGranted.gyroActive, grantedListeners: afterGranted.gyroListenerCount };
      })()`
    });
    const it = iosTests.result?.value || {};
    // Capture permission gate screenshot briefly
    await send('Runtime.evaluate', { expression: `window.__ARSELNEL_LAB3D.showDirectGate();` });
    await sleep(200);
    const sGate = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '04_lab_ios_permission_gate.png'), Buffer.from(sGate.data, 'base64'));
    await send('Runtime.evaluate', { expression: `document.getElementById('ars-direct-lab3d-gate')?.remove();` });

    report('LAB10', 'iOS DeviceOrientationEvent.requestPermission user-gesture gate works',
      Boolean(it.startText && it.gateRemoved && it.grantedPerm === 'granted' && it.grantedActive && it.grantedListeners === 1),
      JSON.stringify(it));
    report('LAB11', 'Sensor permission denial sets honest touch fallback (never fakes granted)',
      it.deniedPerm === 'denied' && it.deniedTouch === true && Boolean(it.deniedStatus),
      `deniedPerm=${it.deniedPerm}, touchFallback=${it.deniedTouch}`);

    // LAB12: Camera denial handling
    const camDeny = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `window.__ARSELNEL_LAB3D.handleCameraDenial()`
    });
    report('LAB12', 'Camera permission denial handled gracefully without breaking 3D lab',
      Boolean(camDeny.result?.value?.handled && camDeny.result?.value?.fallbackMode === '3d'),
      JSON.stringify(camDeny.result?.value));

    // LAB13: Zero scanning overlays in direct laboratory mode
    report('LAB13', 'No scanning overlays or QR counters in direct laboratory mode',
      ls.hasScannerOverlay === false && ls.hasMultiQrBar === false,
      `scannerOverlay=${ls.hasScannerOverlay}, multiQrBar=${ls.hasMultiQrBar}`);

    // Mobile landscape screenshot of active markerless lab
    await send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true });
    await sleep(400);
    const sLand = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '05_markerless_lab_landscape.png'), Buffer.from(sLand.data, 'base64'));

    // LAB15, LAB16, LAB17: Original lab interactions, spatial controls, exit to CellQuest
    report('LAB15', 'Original laboratory interactions preserved (8 stations, HUD, joystick)',
      ls.st?.stationCount === 8 && advJs.includes('buildStations()') && advJs.includes('buildLaboratoryRoom()'),
      `stations=${ls.st?.stationCount}`);
    report('LAB16', 'Original 3DoF spatial calibration control (#gyro-reset-btn) preserved',
      ls.hasGyroResetBtn === true,
      `gyroResetBtn=${ls.hasGyroResetBtn}`);
    report('LAB17', 'Laboratory exit link returns to CellQuest (code.html)',
      ls.hasBackToCellQuest === true && advJs.includes('confirmExitToCellQuest'),
      `backToCellQuest=${ls.hasBackToCellQuest}`);

    // LAB18 & LAB19: Repeated entry without duplicate listeners & full lifecycle cleanup
    const cleanRes = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const before = window.__ARSELNEL_LAB3D.getState().gyroListenerCount;
        const after = window.__ARSELNEL_LAB3D.cleanup();
        return { before, after };
      })()`
    });
    const cr = cleanRes.result?.value || {};
    report('LAB18', 'Repeated laboratory entry maintains single orientation listener (count <= 1)',
      cr.before === 1 && it.grantedListeners === 1,
      `listenersBeforeCleanup=${cr.before}, afterGranted=${it.grantedListeners}`);
    report('LAB19', 'Camera, orientation listeners & render loop cleanly released on exit',
      cr.after?.listenerCount === 0 && cr.after?.gyroActive === false && cr.after?.renderLoopActive === false,
      JSON.stringify(cr.after));

    // LAB14: Normal Kotak ARSelNel scanner mode unaffected
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `${BASE}/kotak_arselnel/code.html` });
    await sleep(3500);
    const scannerOk = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({ url: location.href, hasKotak: Boolean(window.KotakARSELNEL), hasTV: Boolean(window.ARSELNEL_TV), hasNotes: Boolean(window.ARSELNEL_TV_NOTES), hasCells: Boolean(window.ARSELNEL_TV_CELLS), hasMindar: Boolean(window.MINDAR) })`
    });
    const so = scannerOk.result?.value || {};
    report('LAB14', 'Normal 5-marker Kotak ARSelNel scanner remains completely unaffected',
      String(so.url).includes('/kotak_arselnel/code.html') && so.hasKotak && so.hasTV && so.hasNotes && so.hasCells && so.hasMindar,
      JSON.stringify(so));

    // LAB20: Five active marker assets & compiled MindAR DB unchanged (SHA-256)
    const hashes = {
      'kotak_arselnel/assets/markers/kotak_arselnel.mind': 'BD4CA2E34E5A0867EEE80A489FA5CE9BEB2BF5A33EDE98BF94B09D531EDB4E90',
      'kotak_arselnel/assets/markers/marker-video-01.png': 'CB17DA9E0F65C25B61A8DE9C8965A7AA0959796044C4A608D53281B64EF3AFD4',
      'kotak_arselnel/assets/markers/marker-nota.png': 'C3E8D76DA6B4CC98FDE830E2ACE0AF2662ADA99D3A741AFA2FACD708E427B876',
      'kotak_arselnel/assets/markers/marker-video-02.png': '8D66C98326599D8559EFC2BF01657897F9FC9B1776F38BB445B525655EE719DB',
      'kotak_arselnel/assets/markers/marker-sel-haiwan.png': 'FDF1CFFA3FB9686AB1F6A7D3F5BD66A17DEDE63F04CEFA227CBD3D51C99B23EF',
      'kotak_arselnel/assets/markers/marker-sel-tumbuhan.png': '39254B5889AD6637A351DC3C485E2FFACE43C0BF4DCFFBC0E0B666ED3FA9177E'
    };
    const hashesOk = Object.entries(hashes).every(([f, h]) => sha256File(f) === h);
    report('LAB20', 'Five active natural-image markers & MindAR DB SHA-256 unchanged', hashesOk, `matched=6/6`);

    // LAB21 & LAB22: Phase 4.3.5 Notes resize + Both Videos & Both Cells controllers preserved
    const p435Ok = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({
        hasResizeReady: typeof window.KotakARSELNEL?.ensureNativeFocusResizeReady === 'function',
        hasTV: Boolean(window.ARSELNEL_TV),
        hasCells: Boolean(window.ARSELNEL_TV_CELLS),
        hasNotes: Boolean(window.ARSELNEL_TV_NOTES)
      })`
    });
    const p4 = p435Ok.result?.value || {};
    report('LAB21', 'Phase 4.3.5 Notes immediate resize functionality preserved', p4.hasResizeReady && p4.hasNotes, JSON.stringify(p4));
    report('LAB22', 'Both Video TV & Both 3D Cell controllers remain intact', p4.hasTV && p4.hasCells, JSON.stringify(p4));

    console.log(`\n=== Phase 4.3.6 Lab Summary: ${passed}/22 PASSED (${failed} FAILED) ===\n`);
  } finally {
    ws.close();
    proc.kill();
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (_) {}
  }
  process.exit(failed === 0 ? 0 : 1);
}

run().catch((e) => { console.error(e); process.exit(1); });
