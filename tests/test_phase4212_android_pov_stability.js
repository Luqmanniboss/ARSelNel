/**
 * Phase 4.2.12 — Android POV Lock Stability & Cross-Platform Sensor Compatibility Tests
 *
 * Clearly distinguishes automated sensor simulation (Headless Chrome CDP)
 * from physical hardware testing (iPhone 15 Pro Max, Google Pixel 6, HONOR 200 Smart).
 *
 * Covers:
 * - AP01: Android dual-stream competition (deviceorientation + deviceorientationabsolute) -> 0 flicker
 * - AP02: Invalid/null/NaN/(0,0,0) glitch samples -> rejected, last valid pose preserved
 * - AP03: 359° <-> 0° heading wrap-around stability
 * - AP04: FOV boundary hysteresis (no wobble flicker) + legitimate off-screen hide & smooth restore
 * - AP05: MindAR targetLost / targetFound during POV Lock across all 4 modules (Video, Notes, Animal, Plant)
 * - AP06: Portrait <-> Landscape rotations + 8x lock/unlock cycles + iOS single-stream parity
 * - AP07: ?ff_pov_debug=1 diagnostic overlay (active with param, zero DOM in normal production URL)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

const BASE_URL = 'http://127.0.0.1:3000';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

let passed = 0;
let failed = 0;
const results = [];

function logPass(name, detail) {
  passed++;
  results.push({ status: 'PASS', name, detail });
  console.log(`  [PASS] ${name}${detail ? ' — ' + JSON.stringify(detail) : ''}`);
}

function logFail(name, detail) {
  failed++;
  results.push({ status: 'FAIL', name, detail });
  console.error(`  [FAIL] ${name}${detail ? ' — ' + JSON.stringify(detail) : ''}`);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 1;
    this.pending = new Map();
    this.ws = null;
  }
  async connect() {
    const WebSocket = global.WebSocket || require('ws');
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(e);
      this.ws.onmessage = (evt) => {
        const msg = JSON.parse(typeof evt.data === 'string' ? evt.data : evt.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message));
          else res(msg.result);
        }
      };
    });
  }
  send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.text + ': ' + (res.exceptionDetails.exception?.description || ''));
    }
    return res.result ? res.result.value : undefined;
  }
  close() {
    try { if (this.ws) this.ws.close(); } catch (_) {}
  }
}

async function run() {
  console.log('\n============================================================');
  console.log('PHASE 4.2.12 — ANDROID POV LOCK STABILITY & CROSS-PLATFORM TESTS');
  console.log('============================================================');

  const port = 9412 + Math.floor(Math.random() * 150);
  const profileDir = path.join(process.cwd(), '.tmp_p4212_profile_' + Date.now());
  fs.mkdirSync(profileDir, { recursive: true });

  const chrome = spawn(CHROME_PATH, [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=390,844',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    `${BASE_URL}/kotak_arselnel/code.html?ff_inspect=1`
  ], { stdio: 'ignore' });

  let cdp = null;
  try {
    let target = null;
    for (let i = 0; i < 40; i++) {
      await sleep(250);
      try {
        const list = await httpGetJson(`http://127.0.0.1:${port}/json`);
        target = list.find(t => t.type === 'page' && t.url.includes('kotak_arselnel'));
        if (target) break;
      } catch (_) {}
    }
    if (!target) throw new Error('Chrome CDP target not found');

    cdp = new CDPClient(target.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 2, mobile: true
    });

    // Wait for KotakARSELNEL & ARS_POV_STABILIZER to boot
    for (let i = 0; i < 40; i++) {
      const ready = await cdp.eval(`Boolean(window.KotakARSELNEL && window.ARS_POV_STABILIZER && window.SpatialPanelManager && window.THREE)`);
      if (ready) break;
      await sleep(200);
    }

    // ------------------------------------------------------------------
    // AP07 (Part 1): Normal production URL has ZERO debug HUD in DOM
    // ------------------------------------------------------------------
    const debugAbsentOnProd = await cdp.eval(`!document.getElementById('ars-pov-debug-hud') && !window.ARS_POV_STABILIZER.isDebugEnabled()`);

    // ------------------------------------------------------------------
    // AP01: Android dual-stream competition (deviceorientation vs deviceorientationabsolute)
    // ------------------------------------------------------------------
    const ap01 = await cdp.eval(`(async () => {
      const K = window.KotakARSELNEL;
      const S = window.ARS_POV_STABILIZER;
      const ARState = K.ARState;

      // Setup POV sensor listeners in real-sensor mode (not desktop simulated)
      ARState.pov.isSimulated = false;
      ARState.pov.active = true;
      S.resetSession();

      function dispatchOri(type, alpha, beta, gamma, absolute) {
        const ev = new Event(type);
        Object.defineProperty(ev, 'alpha', { value: alpha });
        Object.defineProperty(ev, 'beta', { value: beta });
        Object.defineProperty(ev, 'gamma', { value: gamma });
        Object.defineProperty(ev, 'absolute', { value: absolute });
        window.dispatchEvent(ev);
      }

      // Ensure listeners are attached via real production startPOVMode()
      if (typeof K.startPOVMode === 'function') {
        await K.startPOVMode();
      }
      ARState.pov.isSimulated = false;
      ARState.pov.active = true;
      S.resetSession();

      // Establish initial heading at alpha=20, beta=85, gamma=0 on relative stream
      for (let i = 0; i < 5; i++) {
        dispatchOri('deviceorientation', 20, 85, 0, false);
      }
      // Activate & lock Video and Notes panels at current orientation
      ['video', 'nota'].forEach(id => {
        const p = window.SpatialPanelManager.getPanel(id);
        if (p) {
          p.isVisible = true;
          p.placementMode = 'POV_LOCKED';
          p.referenceQuaternion = ARState.pov.currentQuaternion.clone();
          p.anchorWorldVector = new THREE.Vector3(0, 0, -1).applyQuaternion(p.referenceQuaternion);
          p.anchorYaw = ARState.pov.currentYaw;
          p.anchorPitch = ARState.pov.currentPitch;
        }
      });
      ARState.pov.anchorQuaternion = ARState.pov.currentQuaternion.clone();
      ARState.pov.anchorWorldVector = new THREE.Vector3(0, 0, -1).applyQuaternion(ARState.pov.anchorQuaternion);
      ARState.pov.anchorYaw = ARState.pov.currentYaw;
      ARState.pov.anchorPitch = ARState.pov.currentPitch;

      // Now simulate Android Pixel 6 / HONOR 200 Smart alternating dual-stream (140 deg offset!)
      let videoHiddenFrames = 0;
      let notaHiddenFrames = 0;
      for (let i = 0; i < 40; i++) {
        dispatchOri('deviceorientation', 20 + (i % 2 ? 0.4 : -0.4), 85, 0, false);
        dispatchOri('deviceorientationabsolute', 160 + (i % 2 ? 0.8 : -0.8), 85, 0, true);
        window.renderSinglePOVFrame();
        const vEl = document.getElementById('pov-panel-video');
        const nEl = document.getElementById('pov-panel-nota');
        if (vEl && vEl.style.visibility === 'hidden') videoHiddenFrames++;
        if (nEl && nEl.style.visibility === 'hidden') notaHiddenFrames++;
      }

      const diag = S.getDiagnostics();
      return {
        activeSource: diag.activeSource,
        ignoredCompetingCount: diag.ignoredCompetingCount,
        validCount: diag.validCount,
        videoHiddenFrames,
        notaHiddenFrames,
        deltaYaw: Math.abs(ARState.pov.deltaYaw || 0)
      };
    })()`);

    if (
      ap01.activeSource === 'deviceorientation' &&
      ap01.ignoredCompetingCount >= 40 &&
      ap01.videoHiddenFrames === 0 &&
      ap01.notaHiddenFrames === 0 &&
      ap01.deltaYaw < 10
    ) {
      logPass('AP01: Android dual-stream (deviceorientation + deviceorientationabsolute 140° offset) locked to single frame with 0 flicker', ap01);
    } else {
      logFail('AP01: Android dual-stream competition', ap01);
    }

    // ------------------------------------------------------------------
    // AP02: Invalid / null / NaN / (0,0,0) glitch samples rejected & last valid pose preserved
    // ------------------------------------------------------------------
    const ap02 = await cdp.eval(`(() => {
      const K = window.KotakARSELNEL;
      const S = window.ARS_POV_STABILIZER;
      const beforeYaw = K.ARState.pov.currentYaw;
      const beforeRej = S.getDiagnostics().rejectedInvalidCount;

      function dispatchRaw(a, b, g) {
        const ev = new Event('deviceorientation');
        Object.defineProperty(ev, 'alpha', { value: a });
        Object.defineProperty(ev, 'beta', { value: b });
        Object.defineProperty(ev, 'gamma', { value: g });
        Object.defineProperty(ev, 'absolute', { value: false });
        window.dispatchEvent(ev);
      }

      dispatchRaw(null, 85, 0);
      dispatchRaw(20, null, 0);
      dispatchRaw(20, 85, undefined);
      dispatchRaw(NaN, 85, 0);
      dispatchRaw(0, 0, 0); // transient reset glitch
      window.renderSinglePOVFrame();

      const afterYaw = K.ARState.pov.currentYaw;
      const afterRej = S.getDiagnostics().rejectedInvalidCount;
      const vVis = document.getElementById('pov-panel-video').style.visibility;
      return {
        rejectedDelta: afterRej - beforeRej,
        yawDrift: Math.abs(S.normalizeAngleDelta(beforeYaw, afterYaw)),
        videoVis: vVis
      };
    })()`);

    if (ap02.rejectedDelta >= 5 && ap02.yawDrift < 2 && ap02.videoVis === 'visible') {
      logPass('AP02: Invalid/null/NaN/(0,0,0) glitch samples rejected & last valid orientation preserved', ap02);
    } else {
      logFail('AP02: Invalid sensor sample rejection', ap02);
    }

    // ------------------------------------------------------------------
    // AP03: 359° <-> 0° heading wrap-around stability
    // ------------------------------------------------------------------
    const ap03 = await cdp.eval(`(async () => {
      const K = window.KotakARSELNEL;
      const S = window.ARS_POV_STABILIZER;
      const d1 = S.normalizeAngleDelta(359, 1);
      const d2 = S.normalizeAngleDelta(1, 359);

      function dispatchOri(alpha, beta, gamma) {
        const ev = new Event('deviceorientation');
        Object.defineProperty(ev, 'alpha', { value: alpha });
        Object.defineProperty(ev, 'beta', { value: beta });
        Object.defineProperty(ev, 'gamma', { value: gamma });
        Object.defineProperty(ev, 'absolute', { value: false });
        window.dispatchEvent(ev);
      }

      // Move smoothly to alpha=359 and re-anchor Video there
      for (let k = 0; k < 25; k++) {
        dispatchOri(359, 85, 0);
        await new Promise(r => setTimeout(r, 10));
        window.renderSinglePOVFrame();
      }
      const pVid = window.SpatialPanelManager.getPanel('video');
      pVid.referenceQuaternion = K.ARState.pov.currentQuaternion.clone();
      pVid.anchorWorldVector = new THREE.Vector3(0, 0, -1).applyQuaternion(pVid.referenceQuaternion);

      // Sweep across 359 -> 359.5 -> 0 -> 0.5 -> 1 -> 359.2 -> 358.5
      const angles = [359, 359.5, 0, 0.5, 1, 0.2, 359.2, 358.5, 359.8];
      let maxDelta = 0;
      let hiddenCount = 0;
      for (const a of angles) {
        dispatchOri(a, 85, 0);
        await new Promise(r => setTimeout(r, 12));
        window.renderSinglePOVFrame();
        maxDelta = Math.max(maxDelta, Math.abs(pVid.deltaYaw || 0));
        if (document.getElementById('pov-panel-video').style.visibility === 'hidden') hiddenCount++;
      }
      return { d1, d2, maxDelta: Number(maxDelta.toFixed(2)), hiddenCount };
    })()`);

    if (ap03.d1 === 2 && ap03.d2 === -2 && ap03.maxDelta < 8 && ap03.hiddenCount === 0) {
      logPass('AP03: 359° <-> 0° heading wrap-around normalized cleanly with 0 flicker', ap03);
    } else {
      logFail('AP03: 359° <-> 0° wrap-around', ap03);
    }

    // ------------------------------------------------------------------
    // AP04: FOV boundary hysteresis (no wobble flicker) + legitimate off-screen hide & restore
    // ------------------------------------------------------------------
    const ap04 = await cdp.eval(`(async () => {
      const S = window.ARS_POV_STABILIZER;
      // Start cleanly inside FOV
      const s0 = S.evaluatePanelVisibility({
        id: 'test_hyst', isInFront: true, vCamZ: -0.95, deltaYaw: 10, deltaPitch: 0,
        projX: 195, projY: 422, screenW: 390, screenH: 844, halfW: 160, halfH: 180, isExpandedSpatial: false
      });

      // Wobble briefly at 44 deg (< 120ms) then back to 38 deg -> must NOT flicker hidden
      const s1 = S.evaluatePanelVisibility({
        id: 'test_hyst', isInFront: true, vCamZ: -0.72, deltaYaw: 44, deltaPitch: 0,
        projX: 460, projY: 422, screenW: 390, screenH: 844, halfW: 160, halfH: 180, isExpandedSpatial: false
      });
      await new Promise(r => setTimeout(r, 40));
      const s2 = S.evaluatePanelVisibility({
        id: 'test_hyst', isInFront: true, vCamZ: -0.79, deltaYaw: 38, deltaPitch: 0,
        projX: 380, projY: 422, screenW: 390, screenH: 844, halfW: 160, halfH: 180, isExpandedSpatial: false
      });

      // Now genuinely turn away to 65 deg and hold > 140ms -> MUST hide legitimately
      S.evaluatePanelVisibility({
        id: 'test_hyst', isInFront: true, vCamZ: -0.42, deltaYaw: 65, deltaPitch: 0,
        projX: 600, projY: 422, screenW: 390, screenH: 844, halfW: 160, halfH: 180, isExpandedSpatial: false
      });
      await new Promise(r => setTimeout(r, 150));
      const sHidden = S.evaluatePanelVisibility({
        id: 'test_hyst', isInFront: true, vCamZ: -0.42, deltaYaw: 65, deltaPitch: 0,
        projX: 600, projY: 422, screenW: 390, screenH: 844, halfW: 160, halfH: 180, isExpandedSpatial: false
      });

      // At 39 deg while hidden -> stays hidden (inner show threshold is 35 deg, preventing edge chatter)
      const sStillHidden = S.evaluatePanelVisibility({
        id: 'test_hyst', isInFront: true, vCamZ: -0.77, deltaYaw: 39, deltaPitch: 0,
        projX: 400, projY: 422, screenW: 390, screenH: 844, halfW: 160, halfH: 180, isExpandedSpatial: false
      });

      // Return cleanly to 20 deg -> restores immediately
      const sRestored = S.evaluatePanelVisibility({
        id: 'test_hyst', isInFront: true, vCamZ: -0.94, deltaYaw: 20, deltaPitch: 0,
        projX: 250, projY: 422, screenW: 390, screenH: 844, halfW: 160, halfH: 180, isExpandedSpatial: false
      });

      return {
        s0: s0.isOffscreen,
        wobbleHold: !s1.isOffscreen && s1.reason === 'hysteresis_hold',
        wobbleRecovered: !s2.isOffscreen,
        legitimateHide: sHidden.isOffscreen && sHidden.reason === 'yaw_out_of_fov',
        edgeDeadband: sStillHidden.isOffscreen,
        smoothRestore: !sRestored.isOffscreen && sRestored.reason === 'in_fov'
      };
    })()`);

    if (!ap04.s0 && ap04.wobbleHold && ap04.wobbleRecovered && ap04.legitimateHide && ap04.edgeDeadband && ap04.smoothRestore) {
      logPass('AP04: FOV boundary hysteresis prevents wobble flicker while preserving legitimate off-screen hide & restore', ap04);
    } else {
      logFail('AP04: FOV boundary hysteresis', ap04);
    }

    // ------------------------------------------------------------------
    // AP05: MindAR targetLost / targetFound during POV Lock across all 4 modules
    // ------------------------------------------------------------------
    const ap05 = await cdp.eval(`(async () => {
      const K = window.KotakARSELNEL;
      const S = window.ARS_POV_STABILIZER;
      // Report marker lost for all 4 modules while POV locked
      S.reportMarkerState('video', 'LOST');
      S.reportMarkerState('nota', 'LOST');
      S.reportMarkerState('animal', 'LOST');
      S.reportMarkerState('plant', 'LOST');
      if (K.ARState.anchorVideo && K.ARState.anchorVideo.onTargetLost) K.ARState.anchorVideo.onTargetLost();
      if (K.ARState.anchorNota && K.ARState.anchorNota.onTargetLost) K.ARState.anchorNota.onTargetLost();

      // Also test 3D cell visibility hysteresis when in front vs behind
      const cFront = S.evaluateCellVisibility('animal', -0.9, true);
      const cPlant = S.evaluateCellVisibility('plant', -0.85, true);

      await new Promise(r => setTimeout(r, 100));
      window.renderSinglePOVFrame();
      const vVis = document.getElementById('pov-panel-video').style.visibility;
      const nVis = document.getElementById('pov-panel-nota').style.visibility;
      const diag = S.getDiagnostics();
      return {
        videoStillVisible: vVis === 'visible',
        notaStillVisible: nVis === 'visible',
        animalVisible: cFront.visible,
        plantVisible: cPlant.visible,
        markerStates: diag.markerStates
      };
    })()`);

    if (
      ap05.videoStillVisible &&
      ap05.notaStillVisible &&
      ap05.animalVisible &&
      ap05.plantVisible &&
      ap05.markerStates.video === 'LOST' &&
      ap05.markerStates.animal === 'LOST'
    ) {
      logPass('AP05: MindAR marker loss during POV Lock keeps Video, Notes, Animal & Plant visible and updates diagnostics', ap05);
    } else {
      logFail('AP05: MindAR marker loss isolation', ap05);
    }

    // ------------------------------------------------------------------
    // AP06: Portrait <-> Landscape rotations + 8x lock/unlock cycles + iOS single-stream parity
    // ------------------------------------------------------------------
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 844, height: 390, deviceScaleFactor: 2, mobile: true
    });
    await sleep(120);
    const ap06Land = await cdp.eval(`(() => {
      window.dispatchEvent(new Event('orientationchange'));
      window.renderSinglePOVFrame();
      const vEl = document.getElementById('pov-panel-video');
      return { w: window.innerWidth, h: window.innerHeight, vis: vEl ? vEl.style.visibility : 'none' };
    })()`);

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 2, mobile: true
    });
    await sleep(120);
    const ap06Cycles = await cdp.eval(`(() => {
      const K = window.KotakARSELNEL;
      const S = window.ARS_POV_STABILIZER;
      // 8x repeated lock/unlock cycles + iOS single-stream verification
      const pVid = window.SpatialPanelManager.getPanel('video');
      for (let i = 0; i < 8; i++) {
        pVid.placementMode = 'POV_SETUP';
        window.renderSinglePOVFrame();
        pVid.placementMode = 'POV_LOCKED';
        window.renderSinglePOVFrame();
      }
      // Verify single-stream iOS-style event still updates smoothly
      S.resetSession();
      const ev = new Event('deviceorientation');
      Object.defineProperty(ev, 'alpha', { value: 45 });
      Object.defineProperty(ev, 'beta', { value: 80 });
      Object.defineProperty(ev, 'gamma', { value: 0 });
      Object.defineProperty(ev, 'absolute', { value: false });
      window.dispatchEvent(ev);
      const d = S.getDiagnostics();
      return {
        cyclesDone: 8,
        iosSingleStreamSrc: d.activeSource,
        iosValid: d.validCount > 0,
        finalMode: pVid.placementMode
      };
    })()`);

    if (ap06Land.w === 844 && ap06Land.vis === 'visible' && ap06Cycles.iosSingleStreamSrc === 'deviceorientation' && ap06Cycles.iosValid) {
      logPass('AP06: Portrait <-> Landscape rotation, 8x lock/unlock cycles & iOS single-stream parity verified', { ap06Land, ap06Cycles });
    } else {
      logFail('AP06: Rotation / cycles / iOS parity', { ap06Land, ap06Cycles });
    }

    // ------------------------------------------------------------------
    // AP07 (Part 2): Navigate to ?ff_pov_debug=1 and verify diagnostic HUD renders cleanly
    // ------------------------------------------------------------------
    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/code.html?ff_inspect=1&ff_pov_debug=1` });
    await sleep(1200);
    const ap07 = await cdp.eval(`(() => {
      const S = window.ARS_POV_STABILIZER;
      S.onRenderFrame({ yaw: 120, pitch: 5, roll: 0, anchorYaw: 118, anchorPitch: 4, deltaYaw: 2, deltaPitch: 1, anyLocked: true, isSimulated: false });
      const hud = document.getElementById('ars-pov-debug-hud');
      const txt = hud ? hud.textContent : '';
      return {
        debugAbsentOnProd: ${JSON.stringify(debugAbsentOnProd)},
        debugEnabledWithParam: S.isDebugEnabled(),
        hudPresent: Boolean(hud),
        hasSrc: txt.includes('Src:'),
        hasRaw: txt.includes('Raw:'),
        hasFilt: txt.includes('Filt:'),
        hasMindAR: txt.includes('MindAR:'),
        hasWebGL: txt.includes('WebGL Lost:'),
        hasTransitions: txt.includes('Transitions:')
      };
    })()`);

    if (
      ap07.debugAbsentOnProd &&
      ap07.debugEnabledWithParam &&
      ap07.hudPresent &&
      ap07.hasSrc && ap07.hasRaw && ap07.hasFilt && ap07.hasMindAR && ap07.hasWebGL && ap07.hasTransitions
    ) {
      logPass('AP07: ?ff_pov_debug=1 displays complete diagnostic HUD while normal production URL has zero debug DOM', ap07);
    } else {
      logFail('AP07: Diagnostic overlay check', ap07);
    }

  } catch (err) {
    logFail('UNHANDLED TEST ERROR', { message: err.message });
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill('SIGKILL'); } catch (_) {}
    await sleep(300);
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\nPHASE 4.2.12 ANDROID POV STABILITY SUMMARY: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

run();
