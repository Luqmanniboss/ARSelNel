/**
 * Phase 4.2.14 — One-Tap POV Lock & Explicit Reposition Workflow Tests
 *
 * Verifies:
 * - P4214-01: One-tap initial Video Lock (UNLOCKED -> LOCKED, zero Place Here step)
 * - P4214-02: One-tap initial Notes Lock (UNLOCKED -> LOCKED) independent of Video anchor
 * - P4214-03: Explicit Reposition (LOCKED -> REPOSITIONING -> LOCKED) & Cancel restoring previous anchor
 * - P4214-04: Simultaneous Focus Mode + switching Video/Notes content without resetting locked anchors
 * - P4214-05: Delayed/invalid sensor data shows honest waiting state (no false Locked) & locks on first valid sample
 * - P4214-06: Off-screen directional pointer + return-to-anchor + independent Unlock View (LOCKED -> UNLOCKED)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BASE_URL = 'http://127.0.0.1:3000';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

let passed = 0;
let failed = 0;

function check(name, cond, detail) {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${name}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${name}${detail ? ' — ' + detail : ''}`);
  }
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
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
  console.log('\n==============================================================');
  console.log('PHASE 4.2.14 — ONE-TAP POV LOCK & EXPLICIT REPOSITION TESTS');
  console.log('==============================================================');

  const port = 9454 + Math.floor(Math.random() * 150);
  const profileDir = path.join(process.cwd(), '.tmp_p4214_profile_' + Date.now());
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
        target = list.find((t) => t.type === 'page' && t.url.includes('kotak_arselnel'));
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

    for (let i = 0; i < 40; i++) {
      const ready = await cdp.eval(`Boolean(window.KotakARSELNEL && window.SpatialPanelManager && window.ARS_POV_STABILIZER && window.ARSELNEL_ADAPTIVE_UI)`);
      if (ready) break;
      await sleep(200);
    }

    // ------------------------------------------------------------------
    // P4214-01: One-tap initial Video Lock (UNLOCKED -> LOCKED, zero Place Here step)
    // ------------------------------------------------------------------
    const p1 = await cdp.eval(`(async () => {
      document.querySelectorAll('.ar-overlay-screen').forEach((el) => el.classList.add('hidden'));
      const K = window.KotakARSELNEL;
      const S = window.ARS_POV_STABILIZER;
      K.ARState.videos = [
        { id: 'vid_1', title: 'Video 1', url: 'about:blank?yt=enablejsapi=1&v=1' },
        { id: 'vid_2', title: 'Video 2', url: 'about:blank?yt=enablejsapi=1&v=2' }
      ];
      K.ARState.activeVideo = K.ARState.videos[0];
      K.ARState.activePanels.add('video');
      K.ARState.activePanels.add('nota');
      K.ARState.activeModule = 'video';

      window.__dispatchOri = (a, b, g, type = 'deviceorientation', abs = false) => {
        const ev = new Event(type);
        Object.defineProperty(ev, 'alpha', { value: a });
        Object.defineProperty(ev, 'beta', { value: b });
        Object.defineProperty(ev, 'gamma', { value: g });
        Object.defineProperty(ev, 'absolute', { value: abs });
        window.dispatchEvent(ev);
      };

      // Attach listeners & feed stabilized orientation at alpha=35
      if (typeof K.startPOVMode === 'function') await K.startPOVMode();
      K.ARState.pov.isSimulated = false;
      S.resetSession();
      for (let i = 0; i < 6; i++) {
        window.__dispatchOri(35, 85, 0);
        await new Promise((r) => setTimeout(r, 15));
      }
      // Reset Video to unlocked MARKER_FOLLOW first
      window.SpatialPanelManager.exitPanelPOV('video');
      // Re-attach sensor state as if live sensor is already flowing before tap
      K.ARState.pov.hasSensor = true;
      K.ARState.pov.isSimulated = false;

      // SINGLE TAP on Lock View (#pov-btn-start-pov)!
      document.getElementById('pov-btn-start-pov').click();
      await new Promise((r) => setTimeout(r, 120));

      const pVid = window.SpatialPanelManager.getPanel('video');
      const anchorBtn = document.getElementById('pov-btn-anchor');
      const anchorTxt = document.getElementById('pov-anchor-text')?.textContent.trim();
      const cancelHidden = document.getElementById('pov-btn-cancel')?.classList.contains('hidden');
      const exitVisible = !document.getElementById('pov-btn-exit-pov')?.classList.contains('hidden');
      return {
        mode: pVid.placementMode,
        isLocked: pVid.isLocked,
        hasAnchorVec: Boolean(pVid.anchorWorldVector),
        anchorYaw: Math.round(pVid.anchorYaw),
        repositionVisible: Boolean(anchorBtn && !anchorBtn.classList.contains('hidden')),
        anchorTxt,
        cancelHidden,
        exitVisible
      };
    })()`);
    check(
      'P4214-01: One-tap Video Lock transitions directly UNLOCKED -> POV_LOCKED without Place Here step',
      p1.mode === 'POV_LOCKED' && p1.isLocked && p1.hasAnchorVec && p1.repositionVisible && p1.anchorTxt === 'Alih Arah' && p1.cancelHidden && p1.exitVisible,
      JSON.stringify(p1)
    );

    // ------------------------------------------------------------------
    // P4214-02: One-tap initial Notes Lock at different heading preserves Video anchor independently
    // ------------------------------------------------------------------
    const p2 = await cdp.eval(`(async () => {
      const pVid = window.SpatialPanelManager.getPanel('video');
      const vidYawBefore = pVid.anchorYaw;

      // Turn phone to alpha=125
      for (let i = 0; i < 30; i++) {
        window.__dispatchOri(125, 85, 0);
        await new Promise((r) => setTimeout(r, 12));
      }
      window.KotakARSELNEL.ARState.activeModule = 'nota';

      // SINGLE TAP on Notes Lock View (#pov-nota-btn-start-pov)!
      document.getElementById('pov-nota-btn-start-pov').click();
      await new Promise((r) => setTimeout(r, 120));

      const pNota = window.SpatialPanelManager.getPanel('nota');
      const notaRepositionTxt = document.getElementById('pov-nota-anchor-text')?.textContent.trim();
      const yawDiff = Math.abs(window.ARS_POV_STABILIZER.normalizeAngleDelta(pVid.anchorYaw, pNota.anchorYaw));
      return {
        notaMode: pNota.placementMode,
        notaLocked: pNota.isLocked,
        notaRepositionTxt,
        vidStillLocked: pVid.placementMode === 'POV_LOCKED',
        vidAnchorUnchanged: Math.abs(pVid.anchorYaw - vidYawBefore) < 0.1,
        distinctHeadings: yawDiff > 40,
        yawDiff: Math.round(yawDiff)
      };
    })()`);
    check(
      'P4214-02: One-tap Notes Lock locks immediately at distinct heading while Video anchor remains untouched',
      p2.notaMode === 'POV_LOCKED' && p2.notaLocked && p2.notaRepositionTxt === 'Alih Arah' && p2.vidStillLocked && p2.vidAnchorUnchanged && p2.distinctHeadings,
      JSON.stringify(p2)
    );

    // ------------------------------------------------------------------
    // P4214-03: Explicit Reposition -> Cancel restores previous anchor -> Reposition -> Place Here updates only Video
    // ------------------------------------------------------------------
    const p3 = await cdp.eval(`(async () => {
      const pVid = window.SpatialPanelManager.getPanel('video');
      const pNota = window.SpatialPanelManager.getPanel('nota');
      const origVidYaw = pVid.anchorYaw;
      const origNotaYaw = pNota.anchorYaw;

      // 1. Click Reposition (#pov-btn-anchor) on locked Video
      document.getElementById('pov-btn-anchor').click();
      await new Promise((r) => setTimeout(r, 80));
      const inSetup = pVid.placementMode === 'POV_SETUP';
      const placeHereTxt = document.getElementById('pov-anchor-text')?.textContent.trim();
      const cancelVisible = !document.getElementById('pov-btn-cancel')?.classList.contains('hidden');

      // 2. Aim to alpha=210, then click Cancel (#pov-btn-cancel) -> MUST restore origVidYaw & POV_LOCKED!
      for (let i = 0; i < 30; i++) {
        window.__dispatchOri(210, 85, 0);
        await new Promise((r) => setTimeout(r, 12));
      }
      document.getElementById('pov-btn-cancel').click();
      await new Promise((r) => setTimeout(r, 80));
      const afterCancelLocked = pVid.placementMode === 'POV_LOCKED' && pVid.isLocked;
      const afterCancelRestored = Math.abs(pVid.anchorYaw - origVidYaw) < 0.1;

      // 3. Click Reposition again -> aim at alpha=210 -> click Place Here (#pov-btn-anchor) -> updates ONLY Video!
      document.getElementById('pov-btn-anchor').click();
      await new Promise((r) => setTimeout(r, 60));
      document.getElementById('pov-btn-anchor').click();
      await new Promise((r) => setTimeout(r, 80));
      const afterPlaceLocked = pVid.placementMode === 'POV_LOCKED' && pVid.isLocked;
      const movedDelta = Math.abs(window.ARS_POV_STABILIZER.normalizeAngleDelta(origVidYaw, pVid.anchorYaw));
      const notaUntouched = pNota.placementMode === 'POV_LOCKED' && Math.abs(pNota.anchorYaw - origNotaYaw) < 0.1;

      return { inSetup, placeHereTxt, cancelVisible, afterCancelLocked, afterCancelRestored, afterPlaceLocked, movedDelta: Math.round(movedDelta), notaUntouched };
    })()`);
    check(
      'P4214-03: Reposition shows Place Here/Cancel, Cancel restores exact previous anchor, Place Here updates only Video',
      p3.inSetup && p3.placeHereTxt === 'Letak di Arah Ini' && p3.cancelVisible && p3.afterCancelLocked && p3.afterCancelRestored && p3.afterPlaceLocked && p3.movedDelta > 60 && p3.notaUntouched,
      JSON.stringify(p3)
    );

    // ------------------------------------------------------------------
    // P4214-04: Simultaneous Independent Focus Mode + switching content preserves locked anchors
    // ------------------------------------------------------------------
    const p4 = await cdp.eval(`(async () => {
      const A = window.ARSELNEL_ADAPTIVE_UI;
      const pVid = window.SpatialPanelManager.getPanel('video');
      const pNota = window.SpatialPanelManager.getPanel('nota');
      const vidYaw = pVid.anchorYaw;
      const notaYaw = pNota.anchorYaw;

      document.getElementById('pov-active-player-view').classList.remove('hidden');
      document.getElementById('pov-video-selection-view').classList.add('hidden');
      document.getElementById('pov-active-nota-view').classList.remove('hidden');
      document.getElementById('pov-nota-selection-view').classList.add('hidden');

      window.KotakARSELNEL.ARState.activeModule = 'video';
      A.syncContext({ activeModule: 'video' });
      A.enterContentFocus('video', { trigger: 'manual-toggle' });

      window.KotakARSELNEL.ARState.activeModule = 'nota';
      A.syncContext({ activeModule: 'nota' });
      A.enterContentFocus('nota', { trigger: 'manual-toggle' });

      // Switch video content while locked & focused
      window.KotakARSELNEL.ARState.activeVideo = window.KotakARSELNEL.ARState.videos[1];

      const bothFocused = A.isModuleFocused('video') && A.isModuleFocused('nota');
      const anchorsIntact = pVid.placementMode === 'POV_LOCKED' && pNota.placementMode === 'POV_LOCKED' &&
                            Math.abs(pVid.anchorYaw - vidYaw) < 0.1 && Math.abs(pNota.anchorYaw - notaYaw) < 0.1;

      A.exitContentFocus('nota');
      A.exitContentFocus('video');
      return { bothFocused, anchorsIntact };
    })()`);
    check(
      'P4214-04: Simultaneous independent Focus Mode & content switching preserve independent locked anchors',
      p4.bothFocused && p4.anchorsIntact,
      JSON.stringify(p4)
    );

    // ------------------------------------------------------------------
    // P4214-05: Delayed / invalid sensor data shows honest waiting state (no false Locked) & locks on first valid sample
    // ------------------------------------------------------------------
    const p5 = await cdp.eval(`(async () => {
      const K = window.KotakARSELNEL;
      window.SpatialPanelManager.exitPanelPOV('video');
      K.ARState.pov.hasSensor = false;
      K.ARState.pov.isSimulated = false;
      K.ARState.pov.currentQuaternion = null;
      K.ARState.pov.targetQuaternion = null;
      window.ARS_POV_STABILIZER.resetSession();

      // Tap Lock View while NO valid sensor exists
      document.getElementById('pov-btn-start-pov').click();
      await new Promise((r) => setTimeout(r, 80));

      // Inject invalid null/NaN sample -> MUST stay in honest waiting state, NEVER false Locked!
      window.__dispatchOri(null, 85, 0);
      window.__dispatchOri(NaN, 85, 0);
      const pVid = window.SpatialPanelManager.getPanel('video');
      const waitingMode = pVid.placementMode;
      const notFalseLocked = !pVid.isLocked;
      const honestStatus = document.getElementById('pov-val-status')?.textContent.trim();

      // Now deliver first valid stabilized sample -> auto-completes lock immediately!
      window.__dispatchOri(75, 85, 0);
      await new Promise((r) => setTimeout(r, 80));
      return {
        waitingMode,
        notFalseLocked,
        honestStatus,
        lockedAfterValid: pVid.placementMode === 'POV_LOCKED' && pVid.isLocked
      };
    })()`);
    check(
      'P4214-05: Delayed/invalid sensor shows honest waiting state (no false Locked) & auto-locks on first valid sample',
      p5.waitingMode === 'POV_LOCK_WAITING' && p5.notFalseLocked && p5.honestStatus.includes('Mengesan sensor') && p5.lockedAfterValid,
      JSON.stringify(p5)
    );

    // ------------------------------------------------------------------
    // P4214-06: Off-screen hiding + return-to-anchor + independent Unlock View (LOCKED -> UNLOCKED)
    // ------------------------------------------------------------------
    const p6 = await cdp.eval(`(async () => {
      const pVid = window.SpatialPanelManager.getPanel('video');
      const pNota = window.SpatialPanelManager.getPanel('nota');

      // Pan far away from Video anchor (~75 deg) to alpha=180 -> Video goes offscreen (>120ms hysteresis)
      for (let i = 0; i < 30; i++) {
        window.__dispatchOri(180, 85, 0);
        await new Promise((r) => setTimeout(r, 12));
        window.renderSinglePOVFrame();
      }
      await new Promise((r) => setTimeout(r, 150));
      window.renderSinglePOVFrame();
      const offscreenWhenAway = Boolean(pVid.isOffscreen);

      // Return to Video anchor (alpha=75) -> Video smoothly restores!
      for (let i = 0; i < 35; i++) {
        window.__dispatchOri(75, 85, 0);
        await new Promise((r) => setTimeout(r, 12));
        window.renderSinglePOVFrame();
      }
      const visibleWhenBack = !pVid.isOffscreen;

      // Unlock ONLY Video via #pov-btn-exit-pov -> Notes STAYS POV_LOCKED!
      document.getElementById('pov-btn-exit-pov').click();
      await new Promise((r) => setTimeout(r, 80));
      return {
        offscreenWhenAway,
        visibleWhenBack,
        videoUnlocked: pVid.placementMode === 'MARKER_FOLLOW' && !pVid.isLocked,
        notaStillLocked: pNota.placementMode === 'POV_LOCKED' && pNota.isLocked
      };
    })()`);
    check(
      'P4214-06: Off-screen hide/restore works & Unlock View releases only Video while Notes stays locked',
      p6.offscreenWhenAway && p6.visibleWhenBack && p6.videoUnlocked && p6.notaStillLocked,
      JSON.stringify(p6)
    );

  } catch (err) {
    check('UNHANDLED TEST ERROR', false, err.message);
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill('SIGKILL'); } catch (_) {}
    await sleep(300);
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\nPHASE 4.2.14 SUMMARY: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

run();
