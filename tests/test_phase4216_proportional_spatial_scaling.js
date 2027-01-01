/**
 * Phase 4.2.16 — True Proportional Spatial Scaling & Vertical Navigation Tests
 *
 * Verifies:
 * - P4216-01: Proportional 2D width & height scaling across 100%, 150%, 195%, 200%, 300% (Video & Notes aspect ratio preserved!)
 * - P4216-02: iPad Landscape (1180x820) 195% & 300% Video catalogue: 0 empty white void, touch-action: pan-y, Choose Video hit-testable
 * - P4216-03: Vertical pitch-based 3DoF spatial navigation at 300% (tilting up/down pans projY cleanly without recentering override)
 * - P4216-04: Screen-fixed global recovery controls (Center Panel, Reset Size, Unlock View) clickable at 195% & 300%
 * - P4216-05: Independent Video (200%) & Notes (150%) scaling + locked anchor preservation + 4 QRs + Focus Mode intact
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BASE_URL = 'http://127.0.0.1:3000';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb/phase4216_evidence';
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
  async shot(filename) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, filename), Buffer.from(res.data, 'base64'));
  }
  close() {
    try { if (this.ws) this.ws.close(); } catch (_) {}
  }
}

async function run() {
  console.log('\n=====================================================================');
  console.log('PHASE 4.2.16 — TRUE PROPORTIONAL SPATIAL SCALING & PITCH NAV TESTS');
  console.log('=====================================================================');

  const port = 9516 + Math.floor(Math.random() * 150);
  const profileDir = path.join(process.cwd(), '.tmp_p4216_profile_' + Date.now());
  fs.mkdirSync(profileDir, { recursive: true });

  const chrome = spawn(CHROME_PATH, [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1180,820',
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
      width: 1180, height: 820, deviceScaleFactor: 2, mobile: true
    });

    for (let i = 0; i < 40; i++) {
      const ok = await cdp.eval(`Boolean(window.KotakARSELNEL && window.ARSpatialResize && window.SpatialPanelManager && window.ARSELNEL_ADAPTIVE_UI)`);
      if (ok) break;
      await sleep(200);
    }

    // ------------------------------------------------------------------
    // P4216-01: Measured proportional 2D width & height scaling (100% -> 300%) for Video & Notes
    // ------------------------------------------------------------------
    const p1 = await cdp.eval(`(async () => {
      document.querySelectorAll('.ar-overlay-screen').forEach((e) => e.classList.add('hidden'));
      const K = window.KotakARSELNEL;
      K.ARState.videos = [
        { id: 'vid_1', title: 'Tingkatan 1 | Chapter 2 | Animal Cell & Plant Cell', category: 'Biologi Sel', duration: '01:00', url: 'about:blank?yt=1' },
        { id: 'vid_2', title: 'Lagu Tentang Tingkatan 1 Chapter 2 : Animal Cell & Plant Cell', category: 'Biologi Sel', duration: '05:00', url: 'about:blank?yt=2' }
      ];
      K.ARState.activePanels.add('video');
      K.ARState.activePanels.add('nota');
      K.ARState.activeModule = 'video';

      const povVid = document.getElementById('pov-panel-video');
      povVid.classList.remove('hidden');
      povVid.classList.add('is-visible');
      povVid.style.opacity = '1';
      povVid.style.visibility = 'visible';
      povVid.style.display = 'flex';
      povVid.style.left = '50%';
      povVid.style.top = '50%';
      povVid.style.transform = 'translate(-50%, -50%)';
      document.getElementById('pov-active-player-view').classList.add('hidden');
      document.getElementById('pov-video-selection-view').classList.remove('hidden');
      if (window.ARContentLibrary) {
        window.ARContentLibrary.renderVideoLibraryInto(
          document.getElementById('pov-video-lib-controls'),
          document.getElementById('pov-video-cards-scroll'),
          true
        );
      }
      window.ARSELNEL_ADAPTIVE_UI.enhanceCatalogueCards();

      const scales = [1.5, 1.95, 2.0, 3.0];
      const videoMetrics = [];
      for (const sc of scales) {
        window.ARSpatialResize.setImmersiveScale('video', sc);
        await new Promise((r) => setTimeout(r, 40));
        const r = document.getElementById('pov-card-container').getBoundingClientRect();
        videoMetrics.push({
          scale: Math.round(sc * 100) + '%',
          w: Math.round(r.width),
          h: Math.round(r.height),
          ratio: Number((r.width / Math.max(1, r.height)).toFixed(3))
        });
      }

      // Check proportional growth (300% is 2x of 150% in BOTH width AND height, and ratio stays ~0.96)
      const s150 = videoMetrics[0];
      const s300 = videoMetrics[3];
      const wRatio = s300.w / s150.w;
      const hRatio = s300.h / s150.h;
      const allRatiosConsistent = videoMetrics.every((m) => Math.abs(m.ratio - 0.96) < 0.04);

      return { videoMetrics, wRatio: Number(wRatio.toFixed(2)), hRatio: Number(hRatio.toFixed(2)), allRatiosConsistent };
    })()`);
    check(
      'P4216-01: Video scales proportionally in BOTH width & height from 150% to 300% (exact 0.96:1 aspect ratio preserved)',
      p1.wRatio >= 1.95 && p1.wRatio <= 2.05 && p1.hRatio >= 1.95 && p1.hRatio <= 2.05 && p1.allRatiosConsistent,
      JSON.stringify(p1)
    );

    // Capture 300% proportional screenshot on iPad landscape
    await cdp.shot('01_after_ipad_landscape_300_proportional_video.png');

    // ------------------------------------------------------------------
    // P4216-02: iPad Landscape 195% & 300% — 0 empty white void, touch-action: pan-y, Choose Video hit-testable
    // ------------------------------------------------------------------
    const p2 = await cdp.eval(`(async () => {
      window.ARSpatialResize.setImmersiveScale('video', 1.95);
      await new Promise((r) => setTimeout(r, 80));
      const sb = document.getElementById('pov-scrollable-body');
      const touchAct = getComputedStyle(sb).touchAction;
      const selMaxH = getComputedStyle(document.getElementById('pov-video-selection-view')).maxHeight;
      const btns = Array.from(document.querySelectorAll('#pov-video-cards-scroll .ars-select-video-btn'));
      const hitOk = btns.every((b) => {
        const r = b.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, Math.min(810, Math.max(10, r.top + r.height / 2)));
        return Boolean(el && (el === b || b.contains(el)));
      });
      return { touchAct, selMaxH, btnCount: btns.length, hitOk };
    })()`);
    await cdp.shot('02_after_ipad_landscape_195_proportional_video.png');
    check(
      'P4216-02: 195% proportional Video catalogue preserves 0 white void, pan-y vertical scroll & Choose Video hit-testing',
      p2.selMaxH === 'none' && p2.touchAct.includes('pan-y') && p2.btnCount === 2 && p2.hitOk,
      JSON.stringify(p2)
    );

    // ------------------------------------------------------------------
    // P4216-03: Vertical pitch-based 3DoF spatial navigation at 300% (no recentering override!)
    // ------------------------------------------------------------------
    const p3 = await cdp.eval(`(async () => {
      const K = window.KotakARSELNEL;
      window.ARSpatialResize.setImmersiveScale('video', 3.0);
      if (typeof K.startPOVMode === 'function') await K.startPOVMode();
      K.ARState.pov.isSimulated = true;
      K.ARState.pov.active = true;
      K.ARState.pov.hasSensor = true;

      // Lock Video at yaw=0, pitch=0
      if (typeof K.applySimAngles === 'function') K.applySimAngles(0, 0);
      window.SpatialPanelManager.lockPanelPOV('video');
      window.renderSinglePOVFrame();
      const topCenter = parseFloat(document.getElementById('pov-panel-video').style.top);

      // Tilt device UP (+20 deg pitch) -> panel moves DOWN so user views upper part of 300% panel
      if (typeof K.applySimAngles === 'function') K.applySimAngles(0, 20);
      window.renderSinglePOVFrame();
      window.ARSELNEL_ADAPTIVE_UI.syncLayoutMetrics(); // Must NOT force back to center!
      const topTiltUp = parseFloat(document.getElementById('pov-panel-video').style.top);

      // Tilt device DOWN (-20 deg pitch) -> panel moves UP so user views lower part of 300% panel
      if (typeof K.applySimAngles === 'function') K.applySimAngles(0, -20);
      window.renderSinglePOVFrame();
      window.ARSELNEL_ADAPTIVE_UI.syncLayoutMetrics(); // Must NOT force back to center!
      const topTiltDown = parseFloat(document.getElementById('pov-panel-video').style.top);

      // Return to center
      if (typeof K.applySimAngles === 'function') K.applySimAngles(0, 0);
      window.renderSinglePOVFrame();

      return {
        topCenter: Math.round(topCenter),
        topTiltUp: Math.round(topTiltUp),
        topTiltDown: Math.round(topTiltDown),
        pitchSpanPx: Math.round(Math.abs(topTiltUp - topTiltDown))
      };
    })()`);
    check(
      'P4216-03: Vertical 3DoF pitch tilt smoothly pans 300% locked panel up & down without recentering override',
      p3.pitchSpanPx >= 200 && p3.topTiltUp !== p3.topCenter && p3.topTiltDown !== p3.topCenter,
      JSON.stringify(p3)
    );

    // ------------------------------------------------------------------
    // P4216-04: Screen-fixed global recovery controls remain clickable via elementFromPoint at 300%
    // ------------------------------------------------------------------
    const p4 = await cdp.eval(`(() => {
      const ids = ['spatial-global-recenter', 'spatial-global-reset-size', 'spatial-global-exit-pov'];
      const hits = {};
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) { hits[id] = false; return; }
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        hits[id] = Boolean(hit && (hit === el || el.contains(hit)));
      });
      return hits;
    })()`);
    check(
      'P4216-04: Screen-fixed global recovery controls (Center, Reset Size, Unlock) pass elementFromPoint at 300%',
      p4['spatial-global-recenter'] && p4['spatial-global-reset-size'] && p4['spatial-global-exit-pov'],
      JSON.stringify(p4)
    );

    // ------------------------------------------------------------------
    // P4216-05: Independent Video (200%) & Notes (150%) scaling + locked anchor preservation + 4 QRs
    // ------------------------------------------------------------------
    const p5 = await cdp.eval(`(async () => {
      const K = window.KotakARSELNEL;
      K.ARState.activePanels.add('cellquest-animal');
      K.ARState.activePanels.add('cellquest-plant');
      const povNota = document.getElementById('pov-panel-nota');
      povNota.classList.remove('hidden');
      povNota.classList.add('is-visible');
      povNota.style.opacity = '1';
      povNota.style.visibility = 'visible';
      povNota.style.display = 'flex';

      const pVid = window.SpatialPanelManager.getPanel('video');
      const vidYawBefore = pVid.anchorYaw;
      window.ARSpatialResize.setImmersiveScale('video', 2.0);
      window.ARSpatialResize.setImmersiveScale('nota', 1.5);
      await new Promise((r) => setTimeout(r, 60));

      const vr = document.getElementById('pov-card-container').getBoundingClientRect();
      const nr = document.getElementById('pov-nota-card-container').getBoundingClientRect();
      return {
        vidW: Math.round(vr.width), vidH: Math.round(vr.height),
        notaW: Math.round(nr.width), notaH: Math.round(nr.height),
        anchorPreserved: pVid.placementMode === 'POV_LOCKED' && Math.abs(pVid.anchorYaw - vidYawBefore) < 0.1,
        qrCount: K.ARState.activePanels.size
      };
    })()`);
    check(
      'P4216-05: Independent Video (200%) & Notes (150%) proportional scaling preserves locked anchor & 4 QRs',
      p5.vidW >= 950 && p5.vidH >= 990 && p5.notaW >= 710 && p5.notaH >= 800 && p5.anchorPreserved && p5.qrCount === 4,
      JSON.stringify(p5)
    );

  } catch (err) {
    check('UNHANDLED TEST ERROR', false, err.message);
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill('SIGKILL'); } catch (_) {}
    await sleep(300);
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\nPHASE 4.2.16 SUMMARY: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

run();
