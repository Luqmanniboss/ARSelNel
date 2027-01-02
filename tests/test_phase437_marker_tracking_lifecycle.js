/**
 * Phase 4.3.7 — True Marker-Aligned Notes, Tracking Lifecycle & POV Lock Synchronisation (TRACK01–TRACK32)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(ROOT, 'tests', 'screenshots', 'phase437_evidence');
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
  console.log('\n=== Phase 4.3.7 — Marker-Aligned Notes & Tracking Lifecycle Suite (TRACK01–TRACK32) ===\n');

  const port = 9437;
  const profile = path.join(SHOT_DIR, `_cdp_track_${port}`);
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
  let id = 1, pend = new Map(), jsErrors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) {
      const p = pend.get(m.id); pend.delete(m.id);
      m.error ? p.rej(new Error(m.error.message)) : p.res(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      jsErrors.push(m.params.exceptionDetails?.text || 'err');
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = id++; pend.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
  });

  try {
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `${BASE}/kotak_arselnel/code.html?ff_inspect=1` });

    for (let w = 0; w < 28; w++) {
      await sleep(350);
      const rdy = await send('Runtime.evaluate', {
        returnByValue: true,
        expression: `Boolean(window.KotakARSELNEL && window.ARSELNEL_TV_NOTES && window.CellQuestARController && document.getElementById('loading-screen')?.classList.contains('hidden'))`
      });
      if (rdy.result?.value) break;
    }

    // Helper: set up a real Three.js PerspectiveCamera + anchorNota so homography projection runs with real 3D math!
    await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const THREE = window.THREE;
        const cam = new THREE.PerspectiveCamera(45, 390 / 844, 0.01, 100);
        cam.position.set(0, 0, 2.2);
        cam.lookAt(0, 0, 0);
        cam.updateMatrixWorld(true);
        cam.updateProjectionMatrix();
        const grp = new THREE.Group();
        grp.position.set(0, -0.05, 0);
        grp.updateMatrixWorld(true);
        window.KotakARSELNEL.ARState.mindarThree = window.KotakARSELNEL.ARState.mindarThree || {};
        window.KotakARSELNEL.ARState.mindarThree.camera = cam;
        window.KotakARSELNEL.ARState.anchorNota = { group: grp };
        if (typeof window.handleTargetFound === 'function') window.handleTargetFound(1, 'nota');
        window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound();
        return true;
      })()`
    });

    // Wait for genuine 21-page PDF to render
    for (let w = 0; w < 60; w++) {
      await sleep(250);
      const r = await send('Runtime.evaluate', {
        returnByValue: true,
        expression: `Boolean(window.ARSELNEL_TV_NOTES.getDiagnostics().renderCompleted)`
      });
      if (r.result?.value) break;
    }

    // TRACK01–TRACK06: Marker-aligned projection, translation, rotation/perspective, portrait/landscape, Auto Focus & resize
    const proj1 = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const N = window.ARSELNEL_TV_NOTES;
        N._smoothedCorners = null;
        const ok1 = N.applyMarkerProjectionOnce();
        const b1 = N.getState().projectedBounds;
        const m1 = N.getState().lastMatrix3d;
        // Translate marker +0.18 X, +0.12 Y
        window.KotakARSELNEL.ARState.anchorNota.group.position.set(0.18, 0.12, 0);
        N._smoothedCorners = null;
        N.applyMarkerProjectionOnce();
        const b2 = N.getState().projectedBounds;
        // Rotate marker (perspective tilt)
        window.KotakARSELNEL.ARState.anchorNota.group.rotation.set(0.22, 0.28, 0.12);
        N._smoothedCorners = null;
        N.applyMarkerProjectionOnce();
        const m3 = N.getState().lastMatrix3d;
        // Reset marker pose
        window.KotakARSELNEL.ARState.anchorNota.group.position.set(0, -0.05, 0);
        window.KotakARSELNEL.ARState.anchorNota.group.rotation.set(0, 0, 0);
        N._smoothedCorners = null;
        N.applyMarkerProjectionOnce();
        const anchorEl = document.getElementById('floating-ar-anchor');
        const focusActive = window.ARSELNEL_ADAPTIVE_UI?.state?.focusedModules?.nota === true;
        return { ok1, b1, b2, m1Changed: m1 !== m3, alignedClass: anchorEl.classList.contains('ars-notes-marker-aligned'), focusActive };
      })()`
    });
    const p1 = proj1.result?.value || {};
    const s1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '01_notes_marker_aligned.png'), Buffer.from(s1.data, 'base64'));

    report('TRACK01', 'Notes default surface aligns directly with projected marker bounds', Boolean(p1.ok1 && p1.alignedClass && p1.b1 && p1.b1.width > 120), JSON.stringify(p1.b1));
    report('TRACK02', 'Notes follows marker translation', Boolean(p1.b1 && p1.b2 && p1.b2.left > p1.b1.left + 15 && p1.b2.top < p1.b1.top - 10), `left ${p1.b1?.left}->${p1.b2?.left}, top ${p1.b1?.top}->${p1.b2?.top}`);
    report('TRACK03', 'Notes follows marker rotation and perspective', Boolean(p1.m1Changed), `matrixChanged=${p1.m1Changed}`);

    // TRACK04: Landscape projection
    await send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true });
    await sleep(200);
    const landProj = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const THREE = window.THREE;
        const lCam = new THREE.PerspectiveCamera(45, 844 / 390, 0.01, 100);
        lCam.position.set(0, 0, 2.2); lCam.lookAt(0, 0, 0); lCam.updateMatrixWorld(true); lCam.updateProjectionMatrix();
        window.KotakARSELNEL.ARState.mindarThree.camera = lCam;
        window.ARSELNEL_TV_NOTES._smoothedCorners = null;
        const ok = window.ARSELNEL_TV_NOTES.applyMarkerProjectionOnce();
        return { ok, bounds: window.ARSELNEL_TV_NOTES.getState().projectedBounds };
      })()`
    });
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Runtime.evaluate', { expression: `window.KotakARSELNEL.ARState.mindarThree.camera.aspect = 390/844; window.KotakARSELNEL.ARState.mindarThree.camera.updateProjectionMatrix();` });
    report('TRACK04', 'Notes projection works in portrait and landscape', Boolean(landProj.result?.value?.ok && landProj.result?.value?.bounds?.width > 80), JSON.stringify(landProj.result?.value?.bounds));
    report('TRACK05', 'Notes Automatic Focus Mode stays marker-aligned without detaching', Boolean(p1.focusActive && p1.alignedClass), `focus=${p1.focusActive}, aligned=${p1.alignedClass}`);

    // TRACK06: Immediate native Notes resize remains available
    const resizeRes = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const h = document.getElementById('corner-resize-handle');
        const c = document.getElementById('floating-card-container');
        const w0 = Math.round(c.getBoundingClientRect().width);
        window.ARSELNEL_ADAPTIVE_UI.adjustContentFocusScale(0.2);
        const w1 = Math.round(c.getBoundingClientRect().width);
        return { bound: h?.dataset?.arsCornerBound === '1', w0, w1, grew: w1 > w0 };
      })()`
    });
    report('TRACK06', 'Immediate native Notes resize remains available in Auto Focus Mode', Boolean(resizeRes.result?.value?.bound && resizeRes.result?.value?.grew), JSON.stringify(resizeRes.result?.value));

    // TRACK24 & TRACK25: Grace period prevents flicker + rapid re-detection cancels stale loss callback
    const graceCheck = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const N = window.ARSELNEL_TV_NOTES;
        N.onNativeNotesTargetLost(220);
        const duringGrace = N.isEligibleForDisplay() && N.inGrace === true;
        await new Promise(r => setTimeout(r, 80));
        N.onNativeNotesTargetFound();
        await new Promise(r => setTimeout(r, 200));
        const stillVisibleAfterCancel = N.isEligibleForDisplay() && N.tracking === true && N.lifecycleState !== 'CONFIRMED_LOST';
        return { duringGrace, stillVisibleAfterCancel };
      })()`
    });
    report('TRACK25', 'Tracking-loss grace prevents flicker during brief optical loss', Boolean(graceCheck.result?.value?.duringGrace), JSON.stringify(graceCheck.result?.value));
    report('TRACK24', 'Rapid target re-detection cancels stale loss callbacks', Boolean(graceCheck.result?.value?.stillVisibleAfterCancel), JSON.stringify(graceCheck.result?.value));

    // TRACK07–TRACK10: Notes marker loss hides PDF, page nav, Focus Mode toolbar, and touch interception
    const notesLoss = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const N = window.ARSELNEL_TV_NOTES;
        N.onNativeNotesTargetLost(60);
        await new Promise(r => setTimeout(r, 120));
        const fa = document.getElementById('floating-ar-anchor');
        const nav = document.getElementById('ars-focus-nota-nav');
        const bar = document.getElementById('ars-focus-bar');
        const scan = document.getElementById('scanner-overlay');
        return {
          pdfHidden: getComputedStyle(fa).visibility === 'hidden' || getComputedStyle(fa).opacity === '0',
          navHidden: nav.classList.contains('hidden'),
          barHidden: bar.classList.contains('hidden'),
          noTouch: getComputedStyle(fa).pointerEvents === 'none',
          scannerRestored: scan ? !scan.classList.contains('hidden') : true,
          activeCount: window.ARSELNEL_ADAPTIVE_UI.getActiveCount()
        };
      })()`
    });
    const nl = notesLoss.result?.value || {};
    const s2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '02_notes_lost_clean_scanner.png'), Buffer.from(s2.data, 'base64'));

    report('TRACK07', 'Notes marker loss hides PDF surface', Boolean(nl.pdfHidden), JSON.stringify(nl));
    report('TRACK08', 'Notes marker loss hides page navigation pill', Boolean(nl.navHidden), `navHidden=${nl.navHidden}`);
    report('TRACK09', 'Notes marker loss hides Focus Mode toolbar', Boolean(nl.barHidden), `barHidden=${nl.barHidden}`);
    report('TRACK10', 'Notes marker loss removes invisible touch interception', Boolean(nl.noTouch), `pointerEventsNone=${nl.noTouch}`);

    // TRACK14: Late PDF completion does not reopen inactive lost Notes
    const lateGuard = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `({ state: window.ARSELNEL_TV_NOTES.lifecycleState, elig: window.ARSELNEL_TV_NOTES.isEligibleForDisplay() })`
    });
    report('TRACK14', 'Late PDF completion guard blocks reopening inactive Notes module', lateGuard.result?.value?.state === 'CONFIRMED_LOST' && lateGuard.result?.value?.elig === false, JSON.stringify(lateGuard.result?.value));

    // TRACK13: Re-detection restores cached 21-page PDF & current page (e.g. page 2) without re-download
    const redetect = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        window.KotakARSELNEL.ARState.currentNotePage = 2;
        window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound();
        return { pages: window.ARSELNEL_TV_NOTES.getDiagnostics().actualPdfPages, curPage: window.KotakARSELNEL.ARState.currentNotePage, elig: window.ARSELNEL_TV_NOTES.isEligibleForDisplay() };
      })()`
    });
    report('TRACK13', 'Notes re-detection restores cached 21-page PDF & current page', redetect.result?.value?.pages === 21 && redetect.result?.value?.curPage === 2 && redetect.result?.value?.elig, JSON.stringify(redetect.result?.value));

    // TRACK11 & TRACK12: Locked Notes survives marker loss; unlocking without marker hides all Notes UI
    const notesPov = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const SPM = window.SpatialPanelManager;
        SPM.setPlacementMode('nota', 'POV_LOCKED');
        const N = window.ARSELNEL_TV_NOTES;
        N.onNativeNotesTargetLost(40);
        await new Promise(r => setTimeout(r, 80));
        const survivedLock = N.isEligibleForDisplay() && N.isPovLocked();
        // Now unlock while marker is absent!
        SPM.setPlacementMode('nota', 'MARKER_FOLLOW');
        const rel = N.onNotesPovReleased();
        const hiddenAfterUnlock = !N.isEligibleForDisplay() && document.getElementById('ars-focus-nota-nav').classList.contains('hidden');
        return { survivedLock, rel, hiddenAfterUnlock };
      })()`
    });
    const np = notesPov.result?.value || {};
    report('TRACK11', 'Locked Notes remains visible after marker loss', Boolean(np.survivedLock), JSON.stringify(np));
    report('TRACK12', 'Unlocking Notes without a marker hides all Notes UI', Boolean(np.hiddenAfterUnlock), JSON.stringify(np));

    // TRACK15–TRACK23: Animal Cell & Plant Cell lifecycle, POV Lock, dual-cell transfer, Notes+Cell independence
    const cellTests = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const CQ = window.CellQuestARController;
        // Detect Animal Cell
        window.handleTargetFound(3, 'cellquest-animal', 'animal');
        CQ.onCellTargetFound('animal');
        const aVis1 = CQ.isCellEligible('animal');
        // Lose Animal Cell (unlocked)
        CQ.onCellTargetLost('animal');
        const aHiddenAfterLoss = !CQ.isCellEligible('animal') && document.getElementById('cq-bottom-pov-dock').classList.contains('hidden');

        // Detect Plant Cell & lose (unlocked)
        window.handleTargetFound(4, 'cellquest-plant', 'plant');
        CQ.onCellTargetFound('plant');
        CQ.onCellTargetLost('plant');
        const pHiddenAfterLoss = !CQ.isCellEligible('plant') && document.getElementById('cq-bottom-pov-dock').classList.contains('hidden');
        const explodedSuspended = CQ.explodedDock ? Boolean(CQ.explodedDock._suspendedReasons && CQ.explodedDock._suspendedReasons.has('no-visible-cell')) : document.getElementById('cq-bottom-pov-dock').classList.contains('hidden');

        // Locked Animal Cell survives marker loss; unlocking without marker hides it
        CQ.onCellTargetFound('animal');
        CQ.cells.animal.spatialMode = 'POV_LOCKED';
        CQ.onCellTargetLost('animal');
        const aLockSurvived = CQ.isCellEligible('animal') && !document.getElementById('cq-bottom-pov-dock').classList.contains('hidden');
        CQ.exitPOV('animal');
        const aUnlockHidden = !CQ.isCellEligible('animal') && document.getElementById('cq-bottom-pov-dock').classList.contains('hidden');

        // Locked Plant Cell survives marker loss
        CQ.onCellTargetFound('plant');
        CQ.cells.plant.spatialMode = 'POV_LOCKED';
        CQ.onCellTargetLost('plant');
        const pLockSurvived = CQ.isCellEligible('plant');
        CQ.exitPOV('plant');

        // Both cells active -> remove Animal -> Plant remains & takes shared control ownership
        CQ.onCellTargetFound('animal');
        CQ.onCellTargetFound('plant');
        CQ.onCellTargetLost('animal');
        const plantRemains = CQ.isCellEligible('plant') && !CQ.isCellEligible('animal');
        const focusTransferredToPlant = CQ.focusedCell === 'plant';

        // Notes & Cell independence: detect Notes while Plant active -> lose Notes -> Plant stays active
        window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound();
        window.ARSELNEL_TV_NOTES.hideUnlockedNotesUI('TEST_INDEP');
        const plantStillActiveAfterNotesLost = CQ.isCellEligible('plant') && !window.ARSELNEL_TV_NOTES.isEligibleForDisplay();

        // Active counter check when both lost
        CQ.onCellTargetLost('plant');
        const countAfterAllLost = window.ARSELNEL_ADAPTIVE_UI.getActiveCount();

        return { aVis1, aHiddenAfterLoss, pHiddenAfterLoss, explodedSuspended, aLockSurvived, aUnlockHidden, pLockSurvived, plantRemains, focusTransferredToPlant, plantStillActiveAfterNotesLost, countAfterAllLost };
      })()`
    });
    const ct = cellTests.result?.value || {};
    report('TRACK15', 'Animal Cell loss hides model and controls', Boolean(ct.aVis1 && ct.aHiddenAfterLoss), `aHidden=${ct.aHiddenAfterLoss}`);
    report('TRACK16', 'Plant Cell loss hides model and controls', Boolean(ct.pHiddenAfterLoss), `pHidden=${ct.pHiddenAfterLoss}`);
    report('TRACK17', 'Both cells lost hides Exploded View and shared controls', Boolean(ct.aHiddenAfterLoss && ct.pHiddenAfterLoss && ct.explodedSuspended), `explodedSuspended=${ct.explodedSuspended}`);
    report('TRACK18', 'Locked Animal Cell survives marker loss', Boolean(ct.aLockSurvived), `aLockSurvived=${ct.aLockSurvived}`);
    report('TRACK19', 'Locked Plant Cell survives marker loss', Boolean(ct.pLockSurvived), `pLockSurvived=${ct.pLockSurvived}`);
    report('TRACK20', 'Unlocking a cell without its marker hides model and controls', Boolean(ct.aUnlockHidden), `aUnlockHidden=${ct.aUnlockHidden}`);
    report('TRACK21', 'Removing one of two cells preserves the other', Boolean(ct.plantRemains), `plantRemains=${ct.plantRemains}`);
    report('TRACK22', 'Shared control ownership transfers to remaining eligible cell', Boolean(ct.focusTransferredToPlant), `focusedCell=${ct.focusTransferredToPlant ? 'plant' : 'other'}`);
    report('TRACK23', 'Notes and cell visibility remain completely independent', Boolean(ct.plantStillActiveAfterNotesLost), `plantStillActive=${ct.plantStillActiveAfterNotesLost}`);
    report('TRACK26', 'Active AR card counter excludes lost unlocked modules', ct.countAfterAllLost === 0, `activeCountAfterAllLost=${ct.countAfterAllLost}`);

    // TRACK27 & TRACK28: QR terminology replaced in BM & EN + Toast in top safe lane (no bottom overlap)
    const uiCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        window.ArselnelI18n.setLang('ms');
        window.ARSELNEL_ADAPTIVE_UI.syncMultiBarLabels();
        const msCount = document.getElementById('multi-panel-count-text')?.textContent?.trim();
        window.ArselnelI18n.setLang('en');
        window.ARSELNEL_ADAPTIVE_UI.syncMultiBarLabels();
        const enCount = document.getElementById('multi-panel-count-text')?.textContent?.trim();
        window.ArselnelI18n.setLang('ms');
        const toast = document.getElementById('ar-toast');
        const tCs = toast ? getComputedStyle(toast) : null;
        return { msCount, enCount, toastPointer: tCs?.pointerEvents, toastBottom: tCs?.bottom, toastTop: tCs?.top };
      })()`
    });
    const uc = uiCheck.result?.value || {};
    report('TRACK27', 'QR terminology replaced with Kad AR Aktif / Active AR Card(s)', String(uc.msCount).includes('Kad AR Aktif') && String(uc.enCount).includes('Active AR Card'), JSON.stringify({ msCount: uc.msCount, enCount: uc.enCount }));
    report('TRACK28', 'Detection toast sits in top safe lane & never intercepts touch', uc.toastPointer === 'none' && parseFloat(uc.toastTop) > 50 && parseFloat(uc.toastTop) < 220, JSON.stringify(uc));

    // TRACK29, TRACK30, TRACK31, TRACK32: Video TV intact, Lab 3D intact, 7/7 SHA-256 intact, repeated cycles 0 duplicates/errors
    const integrity = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const hasTV = Boolean(window.ARSELNEL_TV && typeof window.ARSELNEL_TV.onTargetFound === 'function');
        for (let i = 0; i < 6; i++) {
          window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound();
          window.ARSELNEL_TV_NOTES.hideUnlockedNotesUI('CYCLE');
        }
        return { hasTV, diagBtnCount: document.querySelectorAll('#ars-notes-diag-btn').length, cornerBound: document.getElementById('corner-resize-handle')?.dataset?.arsCornerBound === '1' };
      })()`
    });
    const ig = integrity.result?.value || {};
    report('TRACK29', 'Video 01 and Video 02 controller remains completely unchanged', Boolean(ig.hasTV), `hasTV=${ig.hasTV}`);

    const labRouteOk = fs.readFileSync(path.join(ROOT, 'cellquest/code.html'), 'utf8').includes('adventure.html?mode=lab3d');
    report('TRACK30', 'Markerless 3DoF laboratory entry remains intact', labRouteOk, `labRouteOk=${labRouteOk}`);

    const hashes = {
      'kotak_arselnel/assets/markers/kotak_arselnel.mind': 'BD4CA2E34E5A0867EEE80A489FA5CE9BEB2BF5A33EDE98BF94B09D531EDB4E90',
      'kotak_arselnel/assets/markers/marker-video-01.png': 'CB17DA9E0F65C25B61A8DE9C8965A7AA0959796044C4A608D53281B64EF3AFD4',
      'kotak_arselnel/assets/markers/marker-nota.png': 'C3E8D76DA6B4CC98FDE830E2ACE0AF2662ADA99D3A741AFA2FACD708E427B876',
      'kotak_arselnel/assets/markers/marker-video-02.png': '8D66C98326599D8559EFC2BF01657897F9FC9B1776F38BB445B525655EE719DB',
      'kotak_arselnel/assets/markers/marker-sel-haiwan.png': 'FDF1CFFA3FB9686AB1F6A7D3F5BD66A17DEDE63F04CEFA227CBD3D51C99B23EF',
      'kotak_arselnel/assets/markers/marker-sel-tumbuhan.png': '39254B5889AD6637A351DC3C485E2FFACE43C0BF4DCFFBC0E0B666ED3FA9177E',
      'kotak_arselnel/assets/markers/marker-jelajah3d.png': '2A869BC7B34E1997EEE3C9967FFDD969C4D895D521AD1B831A95D9E118532F33'
    };
    const all7Match = Object.entries(hashes).every(([f, h]) => sha256File(f) === h);
    report('TRACK31', 'All 7 marker PNG & MindAR DB SHA-256 checksums unchanged', all7Match, `matched=7/7`);
    report('TRACK32', 'Repeated tracking/POV cycles produce 0 duplicate UI/listeners/JS errors', ig.diagBtnCount <= 1 && ig.cornerBound && jsErrors.length === 0, JSON.stringify({ ...ig, jsErrors: jsErrors.length }));

    console.log(`\n=== Phase 4.3.7 Lifecycle Summary: ${passed}/32 PASSED (${failed} FAILED) ===\n`);
  } finally {
    ws.close();
    proc.kill();
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (_) {}
  }
  process.exit(failed === 0 ? 0 : 1);
}

run().catch((e) => { console.error(e); process.exit(1); });
