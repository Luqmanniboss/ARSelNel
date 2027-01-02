/**
 * Phase 4.3.1 — ARSELNEL TV: Dual Natural-Image Video Targets & Automatic Focus Mode Tests
 *
 * Verifies:
 * - TV01: Real compiled kotak_arselnel.mind (>1 MB), target-manifest.json parity, 1280x720 PNG video markers, preserved non-video targets (1, 3, 4, 5)
 * - TV02: Target 0 -> vid_1792767977048 (i9tUHVUb7zs), automatic Focus Mode on first detection, valid matrix3d homography, zero decorative panel flash
 * - TV03: Target 2 -> vid_1792768015582 (Rji_upVpeAM), independent simultaneous dual-target planes without duplicate iframes or state collision
 * - TV04: Single-audible-video audio policy (unmuting Target 2 auto-mutes Target 0) + autoplay rejection tap-to-play fallback
 * - TV05: Tracking loss grace window (900ms) hides/pauses without destroying iframe; re-detection restores same iframe node & Focus Mode
 * - TV06: Manual Focus Mode exit on Target 0 does not disrupt Target 2; perspective trapezoid homography solver accuracy
 * - TV07: marker-print.html renders all 5 active targets (Video 01, Video 02, Notes, Animal Cell, Plant Cell) with batch checkboxes, PNG downloads & print controls
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BASE_URL = 'http://127.0.0.1:3000';
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = 'D:/arselnel_phase431_evidence';
fs.mkdirSync(SHOT_DIR, { recursive: true });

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

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const sig = buf.slice(0, 8).toString('hex');
  if (sig !== '89504e470d0a1a0a') return null;
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bytes: buf.length
  };
}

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
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
    }
    return res.result ? res.result.value : undefined;
  }
  async screenshot(filePath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filePath, Buffer.from(res.data, 'base64'));
  }
  close() {
    if (this.ws) { try { this.ws.close(); } catch (_) {} }
  }
}

async function launchChrome(port) {
  const userDataDir = path.join(SHOT_DIR, `_cdp_profile_${port}`);
  fs.rmSync(userDataDir, { recursive: true, force: true });
  const proc = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    '--autoplay-policy=no-user-gesture-required',
    'about:blank'
  ], { stdio: 'ignore' });

  for (let i = 0; i < 40; i++) {
    await sleep(250);
    try {
      const list = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return { proc, wsUrl: page.webSocketDebuggerUrl, userDataDir };
    } catch (_) {}
  }
  proc.kill();
  throw new Error('Failed to start Chrome CDP');
}

(async () => {
  console.log('\n=== Phase 4.3.1 — ARSELNEL TV Dual Natural-Image Video Targets & Automatic Focus Mode ===\n');

  // --- TV01: Compiled .mind, manifest parity, 1280x720 PNGs, non-video preservation ---
  const mindPath = path.join(ROOT, 'kotak_arselnel/assets/markers/kotak_arselnel.mind');
  const manifestPath = path.join(ROOT, 'kotak_arselnel/assets/markers/target-manifest.json');
  const v1Path = path.join(ROOT, 'kotak_arselnel/assets/markers/marker-video-01.png');
  const v2Path = path.join(ROOT, 'kotak_arselnel/assets/markers/marker-video-02.png');

  const mindStat = fs.existsSync(mindPath) ? fs.statSync(mindPath) : null;
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null;
  const v1Dim = fs.existsSync(v1Path) ? readPngDimensions(v1Path) : null;
  const v2Dim = fs.existsSync(v2Path) ? readPngDimensions(v2Path) : null;

  const t0 = manifest && manifest.targets.find((t) => t.index === 0);
  const t1 = manifest && manifest.targets.find((t) => t.index === 1);
  const t2 = manifest && manifest.targets.find((t) => t.index === 2);
  const t3 = manifest && manifest.targets.find((t) => t.index === 3);
  const t4 = manifest && manifest.targets.find((t) => t.index === 4);
  const t5 = manifest && manifest.targets.find((t) => t.index === 5);

  check(
    'TV01: Compiled .mind (>1 MB), manifest parity, 1280x720 video PNGs & preserved non-video targets',
    Boolean(
      mindStat && mindStat.size > 1000000 &&
      v1Dim && v1Dim.width === 1280 && v1Dim.height === 720 &&
      v2Dim && v2Dim.width === 1280 && v2Dim.height === 720 &&
      t0 && t0.videoId === 'vid_1792767977048' && t0.youtubeId === 'i9tUHVUb7zs' &&
      t2 && t2.videoId === 'vid_1792768015582' && t2.youtubeId === 'Rji_upVpeAM' &&
      t1 && t1.image === 'assets/markers/marker-nota.png' &&
      t3 && (t3.image === 'assets/markers/marker-cellquest.png' || t3.image === 'assets/markers/marker-sel-haiwan.png') &&
      t4 && t4.image === 'assets/markers/marker-sel-tumbuhan.png' &&
      t5 && t5.image === 'assets/markers/marker-jelajah3d.png'
    ),
    `mind=${mindStat ? (mindStat.size / 1048576).toFixed(2) + 'MB' : 'MISSING'}, v1=${v1Dim ? v1Dim.width + 'x' + v1Dim.height : 'MISSING'}, v2=${v2Dim ? v2Dim.width + 'x' + v2Dim.height : 'MISSING'}`
  );

  const port = 9341;
  const chrome = await launchChrome(port);
  const cdp = new CDPClient(chrome.wsUrl);
  await cdp.connect();

  try {
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });

    // Block external YouTube network frames from hanging headless load while preserving exact iframe src/attributes
    await cdp.send('Network.enable');
    await cdp.send('Network.setBlockedURLs', { urls: ['*://www.youtube.com/embed/*', '*://www.youtube-nocookie.com/embed/*'] });

    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/code.html?ff_inspect=1` });
    await sleep(2200);

    // --- TV02: Target 0 -> Video 01 automatic Focus Mode, matrix3d, zero decorative card flash ---
    const tv02 = await cdp.eval(`(async () => {
      if (!window.ARSELNEL_TV) return { ok: false, reason: 'ARSELNEL_TV missing' };
      window.ARSELNEL_TV.init();
      window.ARSELNEL_TV.onTargetFound(0, null);
      const plane0 = document.getElementById('arselnel-tv-plane-0');
      const iframe0 = document.getElementById('arselnel-tv-iframe-0');
      const floatAnchor = document.getElementById('floating-ar-anchor');
      const state = window.ARSELNEL_TV.getState();
      // Simulate iframe ready reveal (since YouTube network is blocked in headless test)
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(0));
      const stateAfter = window.ARSELNEL_TV.getState();
      return {
        ok: true,
        registryMatches: window.ARSELNEL_TV_REGISTRY[0].videoId === 'vid_1792767977048',
        resolvedId: state.slots[0].resolvedVideoId,
        focusMode: state.slots[0].focusMode,
        hasPlane: Boolean(plane0),
        iframeSrc: iframe0 ? iframe0.src : '',
        hasMatrix3d: state.slots[0].hasMatrix3d,
        floatCardVisible: floatAnchor ? floatAnchor.classList.contains('is-visible') : false,
        visibleAfterReady: stateAfter.slots[0].visible,
        hudVisible: !document.getElementById('arselnel-tv-hud').classList.contains('hidden')
      };
    })()`);

    check(
      'TV02: Target 0 resolves vid_1792767977048, auto Focus Mode, matrix3d, 0 decorative card flash',
      Boolean(
        tv02 && tv02.ok && tv02.registryMatches &&
        tv02.resolvedId === 'vid_1792767977048' &&
        tv02.focusMode === true &&
        tv02.hasPlane &&
        tv02.iframeSrc.includes('i9tUHVUb7zs') &&
        tv02.iframeSrc.includes('autoplay=1') &&
        tv02.iframeSrc.includes('mute=1') &&
        tv02.iframeSrc.includes('playsinline=1') &&
        tv02.hasMatrix3d === true &&
        tv02.floatCardVisible === false &&
        tv02.visibleAfterReady === true &&
        tv02.hudVisible === true
      ),
      `resolved=${tv02?.resolvedId}, matrix3d=${tv02?.hasMatrix3d}, floatCardVisible=${tv02?.floatCardVisible}`
    );

    // --- TV03: Target 2 -> Video 02 independent simultaneous plane, zero duplicate iframes ---
    const tv03 = await cdp.eval(`(async () => {
      window.ARSELNEL_TV.onTargetFound(2, null);
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(2));
      // Offset Target 2 plane visually below Target 0 for clear dual-target screenshot
      const m2 = window.ARSELNEL_TV_SOLVE_HOMOGRAPHY(640, 360, [[30, 480], [360, 495], [350, 675], [22, 658]]);
      document.getElementById('arselnel-tv-plane-2').style.transform = m2;
      const m0 = window.ARSELNEL_TV_SOLVE_HOMOGRAPHY(640, 360, [[22, 190], [355, 178], [366, 362], [32, 372]]);
      document.getElementById('arselnel-tv-plane-0').style.transform = m0;

      // Call onTargetFound(0) and onTargetFound(2) again to prove no duplicate iframes are created
      window.ARSELNEL_TV.onTargetFound(0, null);
      window.ARSELNEL_TV.onTargetFound(2, null);

      const state = window.ARSELNEL_TV.getState();
      const planes = document.querySelectorAll('.arselnel-tv-plane').length;
      const iframes = document.querySelectorAll('.arselnel-tv-iframe').length;
      const src0 = document.getElementById('arselnel-tv-iframe-0').src;
      const src2 = document.getElementById('arselnel-tv-iframe-2').src;
      const badge = document.getElementById('ars-tv-active-badge').textContent;
      return {
        planes,
        iframes,
        resolved0: state.slots[0].resolvedVideoId,
        resolved2: state.slots[2].resolvedVideoId,
        src0HasV1: src0.includes('i9tUHVUb7zs'),
        src2HasV2: src2.includes('Rji_upVpeAM'),
        focus0: state.slots[0].focusMode,
        focus2: state.slots[2].focusMode,
        badge
      };
    })()`);

    await cdp.screenshot(path.join(SHOT_DIR, '01_dual_arselnel_tv_perspective_planes.png'));

    check(
      'TV03: Target 2 resolves vid_1792768015582 independently & simultaneously (0 duplicate iframes)',
      Boolean(
        tv03 && tv03.planes === 2 && tv03.iframes === 2 &&
        tv03.resolved0 === 'vid_1792767977048' &&
        tv03.resolved2 === 'vid_1792768015582' &&
        tv03.src0HasV1 && tv03.src2HasV2 &&
        tv03.focus0 === true && tv03.focus2 === true &&
        /ARSELNEL TV • 2/i.test(tv03.badge || '')
      ),
      `planes=${tv03?.planes}, iframes=${tv03?.iframes}, badge=${tv03?.badge}`
    );

    // --- TV04: Single-audible-video policy & autoplay rejection tap-to-play fallback ---
    const tv04 = await cdp.eval(`(() => {
      window.ARSELNEL_TV.unmuteTarget(0);
      const afterU0 = window.ARSELNEL_TV.getState();
      window.ARSELNEL_TV.unmuteTarget(2);
      const afterU2 = window.ARSELNEL_TV.getState();
      window.ARSELNEL_TV.handleAutoplayRejected(0);
      const fallbackHidden = window.ARSELNEL_TV.slots.get(0).tapFallbackEl.classList.contains('hidden');
      const afterBlock = window.ARSELNEL_TV.getState();
      return {
        u0Active: afterU0.activeAudioTarget === 0 && afterU0.slots[0].muted === false && afterU0.slots[2].muted === true,
        u2Switched: afterU2.activeAudioTarget === 2 && afterU2.slots[0].muted === true && afterU2.slots[2].muted === false,
        fallbackVisible: fallbackHidden === false && afterBlock.slots[0].autoplayBlocked === true
      };
    })()`);

    check(
      'TV04: Single-audible-video policy (Target 2 unmute auto-mutes Target 0) & tap-to-play fallback',
      Boolean(tv04 && tv04.u0Active && tv04.u2Switched && tv04.fallbackVisible),
      `u0=${tv04?.u0Active}, u2Switch=${tv04?.u2Switched}, tapFallback=${tv04?.fallbackVisible}`
    );

    // --- TV05: Tracking loss grace window (900ms) preserves iframe DOM node & Focus Mode on recovery ---
    const tv05 = await cdp.eval(`(async () => {
      const iframeBefore = document.getElementById('arselnel-tv-iframe-0');
      window.ARSELNEL_TV.slots.get(0).ready = true;
      window.ARSELNEL_TV.slots.get(0).currentTime = 42.5;
      window.ARSELNEL_TV.onTargetLost(0);
      // Still visible during grace period
      await new Promise((r) => setTimeout(r, 200));
      const stillVisibleInGrace = window.ARSELNEL_TV.getState().slots[0].visible === true;
      // Hidden after grace period (>900ms)
      await new Promise((r) => setTimeout(r, 900));
      const afterGraceState = window.ARSELNEL_TV.getState().slots[0];
      const hiddenAfterGrace = afterGraceState.visible === false &&
        document.getElementById('arselnel-tv-plane-0').style.opacity === '0';
      const sameIframeAfterLoss = document.getElementById('arselnel-tv-iframe-0') === iframeBefore;

      // Re-detect Target 0 -> recovers without recreating iframe & preserves timestamp
      window.ARSELNEL_TV.onTargetFound(0, null);
      const afterRecovery = window.ARSELNEL_TV.getState().slots[0];
      const sameIframeAfterRecovery = document.getElementById('arselnel-tv-iframe-0') === iframeBefore;

      return {
        stillVisibleInGrace,
        hiddenAfterGrace,
        sameIframeAfterLoss,
        recoveredVisible: afterRecovery.visible === true && afterRecovery.focusMode === true,
        preservedTime: typeof afterRecovery.currentTime === 'number' && afterRecovery.currentTime > 0,
        actualTime: afterRecovery.currentTime,
        sameIframeAfterRecovery
      };
    })()`);

    check(
      'TV05: Tracking-loss grace (900ms) preserves iframe DOM node & playback timestamp on recovery',
      Boolean(
        tv05 && tv05.stillVisibleInGrace && tv05.hiddenAfterGrace &&
        tv05.sameIframeAfterLoss && tv05.recoveredVisible &&
        tv05.preservedTime && tv05.sameIframeAfterRecovery
      ),
      `grace=${tv05?.stillVisibleInGrace}, hidden=${tv05?.hiddenAfterGrace}, sameNode=${tv05?.sameIframeAfterRecovery}, time=${tv05?.actualTime}`
    );

    // --- TV06: Manual Focus Mode exit on Target 0 leaves Target 2 Focus Mode intact + trapezoid homography ---
    const tv06 = await cdp.eval(`(() => {
      window.ARSELNEL_TV.exitTVFocusToStandardPanel(0);
      const st = window.ARSELNEL_TV.getState();
      const tilted = window.ARSELNEL_TV_SOLVE_HOMOGRAPHY(640, 360, [[40, 120], [340, 150], [360, 330], [20, 310]]);
      const validMatrix = typeof tilted === 'string' && tilted.startsWith('matrix3d(') && !tilted.includes('NaN');
      return {
        t0Exited: st.slots[0].focusMode === false && st.slots[0].visible === false,
        t2Intact: st.slots[2].focusMode === true && st.slots[2].visible === true,
        validMatrix
      };
    })()`);

    check(
      'TV06: Exiting Focus Mode on Target 0 leaves Target 2 intact & tilted perspective homography valid',
      Boolean(tv06 && tv06.t0Exited && tv06.t2Intact && tv06.validMatrix),
      `t0Exited=${tv06?.t0Exited}, t2Intact=${tv06?.t2Intact}, homography=${tv06?.validMatrix}`
    );

    // --- TV08: Canvas-rect offset homography alignment + borderless TV surface + landscape resize ---
    const tv08 = await cdp.eval(`(() => {
      window.ARSELNEL_TV.reenterTVFocus(0);
      const plane0 = document.getElementById('arselnel-tv-plane-0');
      const cs = getComputedStyle(plane0);
      const borderless = cs.borderRadius === '0px' && cs.boxShadow === 'none';

      // Verify exact corner projection using a simulated MindAR cover-cropped canvas rect
      // (left: -180, top: 0, width: 750, height: 844) and a mock Three.js camera/anchor
      const slot0 = window.ARSELNEL_TV.slots.get(0);
      const fakeCam = {
        updateMatrixWorld() {},
        matrixWorldInverse: new window.THREE.Matrix4(),
        projectionMatrix: new window.THREE.Matrix4().makePerspective(-0.5, 0.5, 0.5, -0.5, 1, 100)
      };
      const fakeGroup = new window.THREE.Group();
      fakeGroup.matrixAutoUpdate = false;
      fakeGroup.matrix.makeTranslation(0, 0, -2);
      fakeGroup.matrixWorld.copy(fakeGroup.matrix);
      slot0.anchor = { group: fakeGroup };
      slot0.smoothedCorners = null;
      slot0.tracking = true;
      slot0.focusMode = true;

      const origCam = window.KotakARSELNEL.ARState.camera;
      const origRen = window.KotakARSELNEL.ARState.renderer;
      window.KotakARSELNEL.ARState.camera = fakeCam;
      window.KotakARSELNEL.ARState.renderer = {
        domElement: { getBoundingClientRect: () => ({ left: -180, top: 0, width: 750, height: 844 }) }
      };

      const projected = window.ARSELNEL_TV._updateSlotPerspective(slot0);
      const corners = slot0.smoothedCorners ? slot0.smoothedCorners.map((c) => [Math.round(c[0]), Math.round(c[1])]) : null;
      // Restore originals
      window.KotakARSELNEL.ARState.camera = origCam;
      window.KotakARSELNEL.ARState.renderer = origRen;
      slot0.anchor = null;

      // With left=-180, width=750 -> center X must be -180 + 375 = 195px (exact center of 390px viewport)
      const cx = corners ? (corners[0][0] + corners[1][0]) / 2 : -1;
      const cy = corners ? (corners[0][1] + corners[2][1]) / 2 : -1;
      const wPx = corners ? (corners[1][0] - corners[0][0]) : 0;
      const hPx = corners ? (corners[2][1] - corners[1][1]) : 0;
      return {
        borderless,
        projected,
        cx, cy, wPx, hPx,
        centeredOnCoverCanvas: Math.abs(cx - 195) <= 2 && Math.abs(cy - 422) <= 2 && wPx > 100 && hPx > 50
      };
    })()`);

    check(
      'TV08: MindAR cover-cropped canvas rect projection aligns exactly & TV surface is borderless (0px radius/shadow)',
      Boolean(tv08 && tv08.borderless && tv08.projected && tv08.centeredOnCoverCanvas),
      `borderless=${tv08?.borderless}, cx=${tv08?.cx}, cy=${tv08?.cy}, size=${tv08?.wPx}x${tv08?.hPx}`
    );

    // --- TV09: Instant physical card swap (Video 01 lost -> Video 02 found immediately hides Video 01) ---
    const tv09 = await cdp.eval(`(() => {
      window.ARSELNEL_TV.onTargetFound(0, null);
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(0));
      window.ARSELNEL_TV.onTargetLost(0); // Physically removed Video 01 (now in grace period)
      window.ARSELNEL_TV.onTargetFound(2, null); // Physically placed Video 02
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(2));
      const st = window.ARSELNEL_TV.getState();
      return {
        v0HiddenImmediately: st.slots[0].visible === false && document.getElementById('arselnel-tv-plane-0').style.opacity === '0',
        v2Visible: st.slots[2].visible === true && st.slots[2].focusMode === true,
        noDuplicateIframes: document.querySelectorAll('.arselnel-tv-iframe').length === 2
      };
    })()`);

    check(
      'TV09: Physical card swap (Video 01 -> Video 02) hides lost Video 01 immediately with 0 stale iframes',
      Boolean(tv09 && tv09.v0HiddenImmediately && tv09.v2Visible && tv09.noDuplicateIframes),
      `v0Hidden=${tv09?.v0HiddenImmediately}, v2Visible=${tv09?.v2Visible}, iframesOK=${tv09?.noDuplicateIframes}`
    );

    // --- TV11: Phase 4.3.1.2 — Scanning instructions, orange brackets & notifications strictly hidden in States B & C ---
    const tv11 = await cdp.eval(`(() => {
      // Simulate fresh Video 01 detection (State B: loading)
      const s0 = window.ARSELNEL_TV.slots.get(0);
      const s2 = window.ARSELNEL_TV.slots.get(2);
      s2.tracking = false; s2.visible = false; s2.lostTimer = null;
      s0.ready = false; s0.visible = false; s0.focusMode = true;
      if (s0.planeEl) s0.planeEl.style.opacity = '0';
      window.ARSELNEL_TV.onTargetFound(0, null);
      const stateB = window.ARSELNEL_TV.getScanUIState();
      const loadPillVisibleInB = !document.getElementById('arselnel-tv-loading-pill').classList.contains('hidden');
      const suppressInB = document.body.classList.contains('ars-tv-suppress-scanner');

      // Reveal Video 01 (State C: VIDEO_FOCUS_ACTIVE)
      window.ARSELNEL_TV._revealSlotSmoothly(s0);
      const stateC = window.ARSELNEL_TV.getScanUIState();
      const loadPillHiddenInC = document.getElementById('arselnel-tv-loading-pill').classList.contains('hidden');
      const ovCs = getComputedStyle(document.getElementById('scanner-overlay'));
      const bannerCs = getComputedStyle(document.getElementById('scanner-guide-banner'));
      const frameCs = getComputedStyle(document.querySelector('.scanner-frame'));
      const pillCs = getComputedStyle(document.getElementById('ar-instruction-pill'));
      const allHiddenInC =
        ovCs.opacity === '0' && ovCs.visibility === 'hidden' &&
        bannerCs.visibility === 'hidden' && frameCs.visibility === 'hidden' && pillCs.visibility === 'hidden';

      return { stateB, loadPillVisibleInB, suppressInB, stateC, loadPillHiddenInC, allHiddenInC };
    })()`);

    check(
      'TV11: Scanning guide ("Sedia untuk Mengimbas!"), orange brackets & prompt strictly hidden in States B & C',
      Boolean(
        tv11 && tv11.stateB === 'VIDEO_DETECTED_LOADING' && tv11.loadPillVisibleInB && tv11.suppressInB &&
        tv11.stateC === 'VIDEO_FOCUS_ACTIVE' && tv11.loadPillHiddenInC && tv11.allHiddenInC
      ),
      `B=${tv11?.stateB}(pill=${tv11?.loadPillVisibleInB}), C=${tv11?.stateC}(allHidden=${tv11?.allHiddenInC})`
    );

    // --- TV12: Phase 4.3.1.2 — Zero flicker in State D (Temp Loss) & clean restore in State E (Confirmed Loss) ---
    const tv12 = await cdp.eval(`(async () => {
      // Clear any leftover legacy activePanels from TV06 so State E can cleanly restore scanner
      if (window.KotakARSELNEL && window.KotakARSELNEL.ARState && window.KotakARSELNEL.ARState.activePanels) {
        window.KotakARSELNEL.ARState.activePanels.clear();
      }
      window.ARSELNEL_TV.onTargetLost(0);
      await new Promise((r) => setTimeout(r, 200));
      const stateD = window.ARSELNEL_TV.getScanUIState();
      const suppressedInD = document.body.classList.contains('ars-tv-suppress-scanner') &&
        document.getElementById('scanner-overlay').classList.contains('hidden');

      await new Promise((r) => setTimeout(r, 900));
      const stateE = window.ARSELNEL_TV.getScanUIState();
      const restoredInE = !document.body.classList.contains('ars-tv-suppress-scanner') &&
        !document.getElementById('scanner-overlay').classList.contains('hidden');

      return { stateD, suppressedInD, stateE, restoredInE };
    })()`);

    check(
      'TV12: State D (temp tracking loss) has 0 scanner flicker & State E (confirmed loss) restores scanner cleanly',
      Boolean(tv12 && tv12.stateD === 'TEMP_TRACKING_LOSS' && tv12.suppressedInD && tv12.stateE === 'CONFIRMED_TRACKING_LOSS' && tv12.restoredInE),
      `D=${tv12?.stateD}(suppressed=${tv12?.suppressedInD}), E=${tv12?.stateE}(restored=${tv12?.restoredInE})`
    );

    // --- TV13: Phase 4.3.1.2 — Simultaneous dual-target suppression & Safari viewport resize resilience ---
    const tv13 = await cdp.eval(`(async () => {
      window.ARSELNEL_TV.onTargetFound(0, null);
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(0));
      window.ARSELNEL_TV.onTargetFound(2, null);
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(2));
      // Lose Target 0 while Target 2 stays active -> scanner MUST remain suppressed even after 950ms!
      window.ARSELNEL_TV.onTargetLost(0);
      await new Promise((r) => setTimeout(r, 1000));
      const staysSuppressedWithV2 = document.body.classList.contains('ars-tv-suppress-scanner') &&
        window.ARSELNEL_TV.getScanUIState() === 'VIDEO_FOCUS_ACTIVE';
      // Simulate Safari toolbar resize event -> plane remains active with valid matrix3d
      window.dispatchEvent(new Event('resize'));
      const afterResize = window.ARSELNEL_TV.getState();
      return {
        staysSuppressedWithV2,
        v2StillActive: afterResize.slots[2].visible === true && afterResize.slots[2].hasMatrix3d === true
      };
    })()`);

    check(
      'TV13: Simultaneous dual-target keeps scanner hidden when 1 card remains & survives Safari viewport resize',
      Boolean(tv13 && tv13.staysSuppressedWithV2 && tv13.v2StillActive),
      `staysSuppressed=${tv13?.staysSuppressedWithV2}, v2AfterResize=${tv13?.v2StillActive}`
    );

    // --- TV14: Phase 4.3.1.3 — MindAR maxTrack:2, Dual-Video HUD, Independent Play/Pause & Audio Switch without Pausing ---
    const kotakSrc = fs.readFileSync(path.join(ROOT, 'kotak_arselnel/kotak-arselnel.js'), 'utf8');
    const hasMaxTrack2 = /maxTrack:\s*2\b/.test(kotakSrc);
    const tv14 = await cdp.eval(`(() => {
      window.ARSELNEL_TV.onTargetFound(0, null);
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(0));
      window.ARSELNEL_TV.onTargetFound(2, null);
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(2));
      window.ARSELNEL_TV.playTarget(0);
      window.ARSELNEL_TV.playTarget(2);
      const bothPlaying = window.ARSELNEL_TV.getState().slots[0].playing && window.ARSELNEL_TV.getState().slots[2].playing;

      // Audio switch (unmute 0 -> unmute 2) MUST NOT pause either video
      window.ARSELNEL_TV.unmuteTarget(0);
      window.ARSELNEL_TV.unmuteTarget(2);
      const stAfterAudio = window.ARSELNEL_TV.getState();
      const audioSwitchKeptPlaying = stAfterAudio.slots[0].playing && stAfterAudio.slots[2].playing &&
        stAfterAudio.slots[0].muted === true && stAfterAudio.slots[2].muted === false;

      // Independent pause on Video 01 leaves Video 02 playing
      window.ARSELNEL_TV.pauseTarget(0);
      const stAfterPause0 = window.ARSELNEL_TV.getState();
      const indepPause = stAfterPause0.slots[0].playing === false && stAfterPause0.slots[2].playing === true;

      // Compact Dual-Video HUD visible with independent TV 01 & TV 02 controls
      const dualHudVisible = !document.getElementById('ars-tv-hud-dual').classList.contains('hidden');
      const dualBadge = document.getElementById('ars-tv-dual-badge').textContent;
      const hasBtns = Boolean(
        document.getElementById('ars-tv-01-play') && document.getElementById('ars-tv-01-mute') && document.getElementById('ars-tv-01-ctrl') &&
        document.getElementById('ars-tv-02-play') && document.getElementById('ars-tv-02-mute') && document.getElementById('ars-tv-02-ctrl')
      );
      return { bothPlaying, audioSwitchKeptPlaying, indepPause, dualHudVisible, dualBadge, hasBtns };
    })()`);

    check(
      'TV14: MindAR maxTrack:2, Dual-Video HUD (2 AKTIF), independent play/pause & audio switch without pausing',
      Boolean(hasMaxTrack2 && tv14 && tv14.bothPlaying && tv14.audioSwitchKeptPlaying && tv14.indepPause && tv14.dualHudVisible && tv14.hasBtns),
      `maxTrack2=${hasMaxTrack2}, bothPlay=${tv14?.bothPlaying}, audioNoPause=${tv14?.audioSwitchKeptPlaying}, indepPause=${tv14?.indepPause}, hud="${tv14?.dualBadge}"`
    );

    // --- TV15: Phase 4.3.1.3 — Independent Tracking Loss & Recovery Scenarios B/C/D/E ---
    const tv15 = await cdp.eval(`(async () => {
      if (window.KotakARSELNEL && window.KotakARSELNEL.ARState && window.KotakARSELNEL.ARState.activePanels) {
        window.KotakARSELNEL.ARState.activePanels.clear();
      }
      window.ARSELNEL_TV.onTargetFound(0, null);
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(0));
      window.ARSELNEL_TV.onTargetFound(2, null);
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(2));
      window.ARSELNEL_TV.playTarget(0);
      window.ARSELNEL_TV.playTarget(2);

      // Scenario B: Remove only Video 01 -> Video 02 continues playing uninterrupted
      window.ARSELNEL_TV.onTargetLost(0);
      await new Promise((r) => setTimeout(r, 1000));
      const scenB = window.ARSELNEL_TV.getState();
      const bOk = scenB.slots[0].visible === false && scenB.slots[2].visible === true && scenB.slots[2].playing === true;

      // Scenario C: Return Video 01 -> Video 01 restores, Video 02 unaffected
      window.ARSELNEL_TV.onTargetFound(0, null);
      window.ARSELNEL_TV._revealSlotSmoothly(window.ARSELNEL_TV.slots.get(0));
      window.ARSELNEL_TV.playTarget(0);
      const scenC = window.ARSELNEL_TV.getState();
      const cOk = scenC.slots[0].visible === true && scenC.slots[2].visible === true && scenC.slots[2].playing === true;

      // Scenario D: Remove only Video 02 -> Video 01 continues uninterrupted
      window.ARSELNEL_TV.onTargetLost(2);
      await new Promise((r) => setTimeout(r, 1000));
      const scenD = window.ARSELNEL_TV.getState();
      const dOk = scenD.slots[2].visible === false && scenD.slots[0].visible === true && scenD.slots[0].playing === true;

      // Scenario E: Remove Video 01 too -> both hidden & normal scanner returns
      window.ARSELNEL_TV.onTargetLost(0);
      await new Promise((r) => setTimeout(r, 1000));
      const scenE = window.ARSELNEL_TV.getState();
      const eOk = scenE.slots[0].visible === false && scenE.slots[2].visible === false &&
        !document.body.classList.contains('ars-tv-suppress-scanner') &&
        !document.getElementById('scanner-overlay').classList.contains('hidden');

      return { bOk, cOk, dOk, eOk };
    })()`);

    check(
      'TV15: Independent tracking loss & recovery (Scenarios B, C, D, E) preserve active sibling & restore scanner',
      Boolean(tv15 && tv15.bOk && tv15.cOk && tv15.dOk && tv15.eOk),
      `B=${tv15?.bOk}, C=${tv15?.cOk}, D=${tv15?.dOk}, E=${tv15?.eOk}`
    );

    // --- TV07: 5-Target AR Marker Printing Interface (marker-print.html) ---
    await cdp.send('Network.setBlockedURLs', { urls: [] });
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });
    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/marker-print.html` });
    await sleep(1600);

    const tv07 = await cdp.eval(`(() => {
      const btnAll = document.getElementById('btn-show-all');
      if (btnAll) btnAll.click();
      const cards = Array.from(document.querySelectorAll('.marker-frame'));
      const checks = document.querySelectorAll('.marker-batch-cb').length;
      const downloads = Array.from(document.querySelectorAll('.marker-frame a[download]')).map((a) => a.getAttribute('download'));
      const imgV1 = document.querySelector('#card-video1 img');
      const imgV2 = document.querySelector('#card-video2 img');
      const imgNota = document.querySelector('#card-nota img');
      const imgAnimal = document.querySelector('#card-haiwan img');
      const imgPlant = document.querySelector('#card-tumbuhan img');
      return {
        cardCount: cards.length,
        cardIds: cards.map((c) => c.id),
        checks,
        downloadsCount: downloads.length,
        v1Natural: imgV1 ? imgV1.naturalWidth + 'x' + imgV1.naturalHeight : 'MISSING',
        v2Natural: imgV2 ? imgV2.naturalWidth + 'x' + imgV2.naturalHeight : 'MISSING',
        notaLoaded: Boolean(imgNota && imgNota.naturalWidth > 100),
        animalLoaded: Boolean(imgAnimal && imgAnimal.naturalWidth > 100),
        plantLoaded: Boolean(imgPlant && imgPlant.naturalWidth > 100)
      };
    })()`);

    await cdp.screenshot(path.join(SHOT_DIR, '02_marker_print_5_targets_desktop.png'));

    check(
      'TV07: marker-print.html renders all 5 active targets with 1280x720 video thumbnails, checkboxes & downloads',
      Boolean(
        tv07 && tv07.cardCount === 5 && tv07.checks === 5 && tv07.downloadsCount === 5 &&
        tv07.v1Natural === '1280x720' && tv07.v2Natural === '1280x720' &&
        tv07.notaLoaded && tv07.animalLoaded && tv07.plantLoaded
      ),
      `cards=${tv07?.cardCount}, checks=${tv07?.checks}, v1=${tv07?.v1Natural}, v2=${tv07?.v2Natural}`
    );

    // --- TV10: Custom physical TV print dimensions (mm), locked 16:9 ratio & A4 landscape (Phase 4.3.8 A4 Landscape Only) ---
    const tv10 = await cdp.eval(`(() => {
      const e = window.ArselnelTvPrintEngine;
      const defLayout = e ? e.computeLayout() : null;
      if (e) { e.setConfig({ markerWidthMm: 240 }); if (typeof syncConfigUI === 'function') syncConfigUI(); }
      const customLayout = e ? e.computeLayout() : null;
      const markerText = document.getElementById('mp-marker-size')?.textContent || '';
      const hasMatteNote = (document.getElementById('tv-print-dim-panel')?.textContent || '').toLowerCase().includes('matte');
      const cssHasLandscape = Array.from(document.styleSheets).some((s) => {
        try { return Array.from(s.cssRules).some((r) => r.cssText && r.cssText.toLowerCase().includes('a4 landscape')); } catch (_) { return false; }
      });
      return {
        defW: defLayout?.markerW,
        defH: defLayout?.markerH,
        customW: customLayout?.markerW,
        customH: customLayout?.markerH,
        markerText,
        isLandscape: customLayout?.orientation === 'landscape' && cssHasLandscape,
        hasMatteNote
      };
    })()`);

    await cdp.screenshot(path.join(SHOT_DIR, '03_marker_print_custom_mm_a4_landscape.png'));

    check(
      'TV10: Custom physical print size (240mm -> 135.0mm locked 16:9), A4 Landscape & matte paper note',
      Boolean(
        tv10 && tv10.defW === 270 && tv10.defH === 151.875 &&
        tv10.customW === 240 && tv10.customH === 135 &&
        tv10.isLandscape && tv10.hasMatteNote
      ),
      `default=${tv10?.defW}x${tv10?.defH}mm, custom=${tv10?.customW}x${tv10?.customH}mm, text="${tv10?.markerText}"`
    );

    // --- TV16: Dedicated dual-video-marker-test.html laptop testing page ---
    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/dual-video-marker-test.html` });
    await sleep(1200);
    const tv16 = await cdp.eval(`(() => {
      const i1 = document.getElementById('img-marker-video-01');
      const i2 = document.getElementById('img-marker-video-02');
      const stage = document.getElementById('dual-marker-stage');
      window.toggleSwapSides();
      const swapped = stage.classList.contains('is-swapped');
      window.toggleSwapSides();
      window.setSlotSize('v1', 35);
      const customW = i1.style.getPropertyValue('--slot-w').trim();
      window.setViewMode('v1');
      const v2HiddenOnV1 = document.getElementById('slot-video-02').classList.contains('hidden');
      window.setViewMode('both');
      const bothVisible = !document.getElementById('slot-video-01').classList.contains('hidden') &&
        !document.getElementById('slot-video-02').classList.contains('hidden');
      return {
        v1Dim: i1 ? i1.naturalWidth + 'x' + i1.naturalHeight : 'MISSING',
        v2Dim: i2 ? i2.naturalWidth + 'x' + i2.naturalHeight : 'MISSING',
        swapped,
        customW,
        v2HiddenOnV1,
        bothVisible
      };
    })()`);

    await cdp.screenshot(path.join(SHOT_DIR, '04_dual_video_marker_test_page.png'));

    check(
      'TV16: dual-video-marker-test.html renders both 1280x720 markers side-by-side with swap, resize & mode controls',
      Boolean(
        tv16 && tv16.v1Dim === '1280x720' && tv16.v2Dim === '1280x720' &&
        tv16.swapped && tv16.customW === '35vw' && tv16.v2HiddenOnV1 && tv16.bothVisible
      ),
      `v1=${tv16?.v1Dim}, v2=${tv16?.v2Dim}, swap=${tv16?.swapped}, customW=${tv16?.customW}`
    );

  } finally {
    cdp.close();
    chrome.proc.kill();
    await sleep(300);
    fs.rmSync(chrome.userDataDir, { recursive: true, force: true });
  }

  console.log(`\n=== Phase 4.3.1 Summary: ${passed}/${passed + failed} PASSED (${failed} FAILED) ===\n`);
  process.exit(failed > 0 ? 1 : 0);
})();
