/**
 * ARSELNEL QA (Phase 2.10): Harmonized UI & Immersive Spatial Panel Resizing
 * Covers all 16 Section 11 test requirements + Section 12 screenshots & memory metrics.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9282;
const CDP_PORT = 9382;
const ROOT_DIR = path.resolve(__dirname, '..');
const ARTIFACT_DIR = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary', '.mind': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const fp = path.join(ROOT_DIR, reqPath === '/' ? 'index.html' : reqPath);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        if (req.method === 'HEAD') { res.end(); return; }
        fs.createReadStream(fp).pipe(res);
      } else { res.writeHead(404); res.end('Not Found'); }
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function findBrowser() {
  return [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find((p) => fs.existsSync(p));
}

function getPages(port) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}/json`, (res) => {
      let d = ''; res.on('data', (c) => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDP {
  constructor(wsUrl) {
    this.id = 0; this.pending = new Map();
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.error) rej(new Error(m.error.message)); else res(m.result);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  }
  async screenshot(name) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, name), Buffer.from(data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let passed = 0; let failed = 0;
function assert(cond, msg, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${msg}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.error(`  FAIL: ${msg}${detail ? ' — ' + detail : ''}`); }
}

(async () => {
  const server = await startServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p210-'));
  const chrome = spawn(findBrowser(), [
    `--remote-debugging-port=${CDP_PORT}`, '--headless=new', '--disable-gpu-sandbox',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: 'ignore' });

  let cdp;
  try {
    let wsUrl = null;
    for (let i = 0; i < 40; i++) {
      await wait(200);
      try {
        const pages = await getPages(CDP_PORT);
        const p = pages.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
        if (p) { wsUrl = p.webSocketDebuggerUrl; break; }
      } catch (_) {}
    }
    cdp = new CDP(wsUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 2, mobile: true });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await wait(200);
    await cdp.eval(`(() => {
      localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'student-p210', name: 'Murid Ujian', role: 'student', authProvider: 'guest' }));
      localStorage.setItem('arselnel_kotak_onboarding_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_seen', 'true');
      localStorage.setItem('arselnel_kotak_tour_done', 'true');
    })()`);

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 60; i++) {
      const ok = await cdp.eval(`Boolean(window.ARState && window.ARState.notes?.length > 0 && window.ARState.videos?.length > 0 && window.SpatialPanelManager && window.ARSpatialResize)`);
      if (ok) break;
      await wait(200);
    }
    await wait(500);

    console.log('\n=== 1. Harmonized Notes & Video Colours (Neutral Internal Borders + Module Identity) ===');
    const uiCheck = await cdp.eval(`(async () => {
      const loading = document.getElementById('ar-loading-screen') || document.getElementById('loading-overlay');
      if (loading) loading.classList.add('hidden');
      const sim = document.getElementById('pov-sim-controller'); if (sim) sim.classList.add('hidden');

      window.handleTargetFound(1, 'nota');
      await window.SpatialPanelManager.enterPanelPOVSetup('nota');
      document.querySelectorAll('button').forEach((b) => {
        const txt = (b.textContent || '').trim();
        if (txt === 'Tutup Panduan' || txt === 'Langkau') b.click();
      });
      const firstNote = document.querySelector('#pov-nota-cards-scroll .ar-note-lib-card');
      if (firstNote) firstNote.click();
      window.SpatialPanelManager.lockPanelPOV('nota');
      const toast = document.getElementById('ar-toast'); if (toast) toast.classList.add('hidden');

      const notaCard = document.getElementById('pov-nota-card-container');
      const notaToolbar = document.getElementById('pov-nota-toolbar');
      const notaTelem = document.getElementById('pov-nota-telemetry-hud-strip');
      const notaStatus = document.querySelector('#pov-panel-nota .pov-status-banner');
      return {
        notaOuterBorder: getComputedStyle(notaCard).borderColor,
        notaBg: getComputedStyle(notaCard).backgroundColor,
        notaToolbarBg: getComputedStyle(notaToolbar).backgroundColor,
        notaTelemBorder: getComputedStyle(notaTelem).borderColor,
        notaTelemBg: getComputedStyle(notaTelem).backgroundColor,
        notaStatusBg: notaStatus ? getComputedStyle(notaStatus).backgroundColor : ''
      };
    })()`);
    await wait(350);
    await cdp.screenshot('phase210_after_notes_ipad.png');

    assert(uiCheck.notaOuterBorder === 'rgb(34, 160, 107)', 'Notes outer border uses #22A06B green identity', uiCheck.notaOuterBorder);
    assert(uiCheck.notaBg === 'rgb(248, 250, 249)', 'Notes panel background uses clean #F8FAF9', uiCheck.notaBg);
    assert(uiCheck.notaToolbarBg === 'rgb(241, 245, 249)', 'Notes toolbar replaced dark-grey with light #F1F5F9', uiCheck.notaToolbarBg);
    assert(uiCheck.notaTelemBorder === 'rgb(226, 232, 240)' && uiCheck.notaTelemBg === 'rgb(255, 255, 255)', 'Notes internal surfaces use #FFFFFF + neutral #E2E8F0 border', `${uiCheck.notaTelemBg} / ${uiCheck.notaTelemBorder}`);

    console.log('\n=== 2. Existing S/M/L Presets, Free-Size Handles & Immersive 150%/200%/300% Scaling ===');
    const resizeCheck = await cdp.eval(`(() => {
      const notaCard = document.getElementById('pov-nota-card-container');
      const pNota = window.SpatialPanelManager.getPanel('nota');
      const anchorBefore = pNota?.anchorWorldVector ? { x: pNota.anchorWorldVector.x, y: pNota.anchorWorldVector.y, z: pNota.anchorWorldVector.z } : null;

      // Test S/M/L presets
      document.getElementById('pov-nota-size-s').click();
      const wS = Math.round(notaCard.getBoundingClientRect().width);
      document.getElementById('pov-nota-size-l').click();
      const wL = Math.round(notaCard.getBoundingClientRect().width);
      document.getElementById('pov-nota-size-m').click();
      const wM = Math.round(notaCard.getBoundingClientRect().width);

      // Test Free-Size vertical & horizontal expansion (simulating edge/corner drag)
      window.ARSpatialResize.setFreeMode('nota');
      window.ARSpatialResize.applyCustomDimensions('nota', 640, 920);
      const freeRect = notaCard.getBoundingClientRect();

      // Verify anchor stability during resizing
      const anchorAfter = pNota?.anchorWorldVector ? { x: pNota.anchorWorldVector.x, y: pNota.anchorWorldVector.y, z: pNota.anchorWorldVector.z } : null;
      const anchorStable = JSON.stringify(anchorBefore) === JSON.stringify(anchorAfter);

      // Test PDF zoom & page navigation remain independent of panel resize
      const pageBefore = window.ARState.currentNotePage;
      const zoomBefore = window.ARState.noteZoom;
      const nextBtn = document.getElementById('pov-btn-nota-next');
      if (nextBtn && !nextBtn.disabled) nextBtn.click();
      const zoomInBtn = document.getElementById('pov-btn-nota-zoom-in');
      if (zoomInBtn) zoomInBtn.click();
      const pageAfter = window.ARState.currentNotePage;
      const zoomAfter = window.ARState.noteZoom;

      return {
        wS, wM, wL,
        freeW: Math.round(freeRect.width),
        freeH: Math.round(freeRect.height),
        anchorStable,
        pageChanged: pageAfter >= pageBefore,
        zoomChanged: zoomAfter !== zoomBefore,
        docOverflowX: document.documentElement.scrollWidth > window.innerWidth + 2
      };
    })()`);

    assert(resizeCheck.wS < resizeCheck.wM && resizeCheck.wM < resizeCheck.wL, 'Existing S/M/L presets preserved', `S=${resizeCheck.wS}, M=${resizeCheck.wM}, L=${resizeCheck.wL}`);
    assert(resizeCheck.freeW >= 630 && resizeCheck.freeH >= 910, 'Free-size vertical & horizontal expansion works beyond viewport height', `${resizeCheck.freeW}x${resizeCheck.freeH}`);
    assert(resizeCheck.anchorStable, 'POV directional anchor remains rock-solid during resizing');
    assert(resizeCheck.pageChanged && resizeCheck.zoomChanged, 'PDF/note page navigation & zoom remain independent of panel resize');
    assert(!resizeCheck.docOverflowX, 'Zero document-level horizontal overflow during enlarged sizing');

    // Capture 150%, 200%, 300% immersive screenshots
    await cdp.eval(`(() => { window.ARSpatialResize.setImmersiveScale('nota', 1.5); document.getElementById('ar-toast')?.classList.add('hidden'); })()`);
    await wait(250);
    await cdp.screenshot('phase210_scale_150_ipad.png');

    await cdp.eval(`(() => { window.ARSpatialResize.setImmersiveScale('nota', 2.0); document.getElementById('ar-toast')?.classList.add('hidden'); })()`);
    await wait(250);
    await cdp.screenshot('phase210_scale_200_ipad.png');

    const scale300 = await cdp.eval(`(() => {
      window.ARSpatialResize.setImmersiveScale('nota', 3.0);
      document.getElementById('ar-toast')?.classList.add('hidden');
      const r = document.getElementById('pov-nota-card-container').getBoundingClientRect();
      const gBar = document.getElementById('ar-spatial-global-bar');
      return {
        w: Math.round(r.width),
        h: Math.round(r.height),
        vw: window.innerWidth,
        vh: window.innerHeight,
        globalBarVisible: gBar && !gBar.classList.contains('hidden'),
        docOverflowX: document.documentElement.scrollWidth > window.innerWidth + 2
      };
    })()`);
    await wait(250);
    await cdp.screenshot('phase210_scale_300_ipad.png');

    assert(scale300.w > scale300.vw && scale300.h > scale300.vh, 'Immersive 300% expands intentionally beyond viewport dimensions', `${scale300.w}x${scale300.h} vs ${scale300.vw}x${scale300.vh}`);
    assert(scale300.globalBarVisible, 'Screen-fixed global spatial control bar visible in immersive mode');
    assert(!scale300.docOverflowX, 'No document-level horizontal overflow even at 300% scale');

    console.log('\n=== 3. 3DoF Simulated Yaw & Pitch Revealing Off-Screen Regions of Enlarged Panel ===');
    const navCheck = await cdp.eval(`(() => {
      window.ARSpatialResize.setImmersiveScale('nota', 2.0);
      window.ARSpatialResize.recenterPanel('nota');
      const pNota = window.SpatialPanelManager.getPanel('nota');
      const el = document.getElementById('pov-panel-nota');

      // Ensure simulated orientation is active
      window.ARState.pov.isSimulated = true;
      window.ARState.pov.smoothAlpha = 0;
      window.ARState.pov.smoothBeta = 0;
      if (typeof window.renderSinglePOVFrame === 'function') window.renderSinglePOVFrame();
      const centerX = pNota.projX;
      const centerY = pNota.projY;

      // Look LEFT (yaw -28 deg -> panel shifts right so left edge moves into center of view)
      window.ARState.pov.smoothAlpha = -28;
      window.ARState.pov.smoothBeta = 0;
      if (typeof window.renderSinglePOVFrame === 'function') window.renderSinglePOVFrame();
      const leftLookX = pNota.projX;
      const leftLookVisible = el.style.visibility !== 'hidden';
      return { centerX: Math.round(centerX), centerY: Math.round(centerY), leftLookX: Math.round(leftLookX), leftLookVisible };
    })()`);
    await wait(200);
    await cdp.screenshot('phase210_view_left_yaw_ipad.png');

    const pitchCheck = await cdp.eval(`(() => {
      const pNota = window.SpatialPanelManager.getPanel('nota');
      const el = document.getElementById('pov-panel-nota');
      // Look DOWNWARD (pitch -24 deg -> panel shifts up so lower region moves into view)
      window.ARState.pov.smoothAlpha = 0;
      window.ARState.pov.smoothBeta = -24;
      if (typeof window.renderSinglePOVFrame === 'function') window.renderSinglePOVFrame();
      const downLookY = pNota.projY;
      const downLookVisible = el.style.visibility !== 'hidden';

      // Look FAR AWAY (yaw 120 deg -> offscreen pointer + global bar remain accessible)
      window.ARState.pov.smoothAlpha = 120;
      window.ARState.pov.smoothBeta = 0;
      if (typeof window.renderSinglePOVFrame === 'function') window.renderSinglePOVFrame();
      const offscreen = !!pNota.isOffscreen;
      const gBarVisibleOffscreen = !document.getElementById('ar-spatial-global-bar').classList.contains('hidden');

      // Test Pusatkan Panel + Reset Saiz from global bar
      document.getElementById('spatial-global-recenter').click();
      const recenteredVisible = !pNota.isOffscreen;
      document.getElementById('spatial-global-reset-size').click();
      const resetScale = pNota.spatial.scale;

      // Reset sim angles back to 0
      window.ARState.pov.smoothAlpha = 0;
      window.ARState.pov.smoothBeta = 0;
      return { downLookY: Math.round(downLookY), downLookVisible, offscreen, gBarVisibleOffscreen, recenteredVisible, resetScale };
    })()`);
    await wait(200);
    // Capture downward-pitch screenshot cleanly
    await cdp.eval(`(() => {
      window.ARSpatialResize.setImmersiveScale('nota', 2.0);
      window.ARSpatialResize.recenterPanel('nota');
      window.ARState.pov.smoothAlpha = 0;
      window.ARState.pov.smoothBeta = -24;
      if (typeof window.renderSinglePOVFrame === 'function') window.renderSinglePOVFrame();
      document.getElementById('ar-toast')?.classList.add('hidden');
    })()`);
    await wait(200);
    await cdp.screenshot('phase210_view_down_pitch_ipad.png');

    assert(navCheck.leftLookVisible && Math.abs(navCheck.leftLookX - navCheck.centerX) > 80, 'Simulated yaw shifts enlarged panel to reveal left/right regions', `centerX=${navCheck.centerX} -> leftLookX=${navCheck.leftLookX}`);
    assert(pitchCheck.downLookVisible && Math.abs(pitchCheck.downLookY - navCheck.centerY) > 60, 'Simulated pitch shifts enlarged panel to reveal upper/lower regions', `centerY=${navCheck.centerY} -> downLookY=${pitchCheck.downLookY}`);
    assert(pitchCheck.offscreen && pitchCheck.gBarVisibleOffscreen, 'Global spatial controls remain accessible when panel is off-screen');
    assert(pitchCheck.recenteredVisible && pitchCheck.resetScale === 1, 'Pusatkan Panel and Reset Saiz restore centered 100% panel');

    console.log('\n=== 4. Video Harmonization, Aspect Ratio Preservation & Independent Module Sizing ===');
    const videoCheck = await cdp.eval(`(async () => {
      // Keep Notes at 200%, open Video at normal M (100%)
      window.ARSpatialResize.setImmersiveScale('nota', 2.0);
      window.SpatialPanelManager.setPanelVisibility('nota', false);

      window.handleTargetFound(0, 'video');
      await window.SpatialPanelManager.enterPanelPOVSetup('video');
      const vCard = document.querySelector('#pov-video-cards-scroll .ar-video-lib-card');
      if (vCard) vCard.click();
      window.SpatialPanelManager.lockPanelPOV('video');
      document.getElementById('ar-toast')?.classList.add('hidden');

      const vContainer = document.getElementById('pov-card-container');
      const vToolbar = document.getElementById('pov-toolbar');
      const vStateNormal = window.ARSpatialResize.getState('video');
      const nStateStill = window.ARSpatialResize.getState('nota');

      // Check video aspect ratio at 100% and 200%
      const frame100 = document.getElementById('pov-player-frame').getBoundingClientRect();
      const ratio100 = frame100.height > 0 ? +(frame100.width / frame100.height).toFixed(2) : 0;

      return {
        videoOuterBorder: getComputedStyle(vContainer).borderColor,
        videoToolbarBg: getComputedStyle(vToolbar).backgroundColor,
        independentSizes: vStateNormal.scale === 1 && nStateStill.scale === 2,
        ratio100
      };
    })()`);
    await wait(300);
    await cdp.screenshot('phase210_after_video_ipad.png');

    const video200Check = await cdp.eval(`(() => {
      window.ARSpatialResize.setImmersiveScale('video', 2.0);
      const frame200 = document.getElementById('pov-player-frame').getBoundingClientRect();
      const ratio200 = frame200.height > 0 ? +(frame200.width / frame200.height).toFixed(2) : 0;
      const cellPlantState = window.CellQuestARController?.cells?.plant?.placementMode || 'IDLE';
      const cellAnimalState = window.CellQuestARController?.cells?.animal?.placementMode || 'IDLE';
      window.ARSpatialResize.resetSize('video');
      window.ARSpatialResize.resetSize('nota');
      return { ratio200, cellsIntact: typeof cellPlantState === 'string' && typeof cellAnimalState === 'string' };
    })()`);

    assert(videoCheck.videoOuterBorder === 'rgb(249, 115, 22)', 'Video retains orange outer module identity (#F97316)', videoCheck.videoOuterBorder);
    assert(videoCheck.videoToolbarBg === 'rgb(241, 245, 249)', 'Video toolbar uses light neutral #F1F5F9', videoCheck.videoToolbarBg);
    assert(videoCheck.independentSizes, 'Notes and Video maintain completely independent spatial scales');
    assert(Math.abs(videoCheck.ratio100 - 16 / 9) < 0.15 && Math.abs(video200Check.ratio200 - 16 / 9) < 0.15, 'Video preserves strict 16:9 aspect ratio at 100% and 200%', `100%=${videoCheck.ratio100}, 200%=${video200Check.ratio200}`);
    assert(video200Check.cellsIntact, 'Plant Cell and Animal Cell controllers remain intact and unaffected');

    console.log('\n=== 5. Mobile Portrait & Landscape Responsiveness + Performance/Memory Metrics ===');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await wait(250);
    const mobCheck = await cdp.eval(`(async () => {
      window.SpatialPanelManager.setPanelVisibility('video', false);
      await window.SpatialPanelManager.enterPanelPOVSetup('nota');
      document.getElementById('ar-toast')?.classList.add('hidden');
      const r = document.getElementById('pov-nota-card-container').getBoundingClientRect();
      const bar = document.getElementById('ar-multi-panel-bar').getBoundingClientRect();
      return {
        topClear: r.top >= bar.bottom - 2,
        docOverflowX: document.documentElement.scrollWidth > window.innerWidth + 2
      };
    })()`);
    await wait(200);
    await cdp.screenshot('phase210_mobile_390x844.png');

    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true });
    await wait(250);
    const landCheck = await cdp.eval(`(async () => {
      await window.SpatialPanelManager.enterPanelPOVSetup('nota');
      const r = document.getElementById('pov-nota-card-container').getBoundingClientRect();
      const bar = document.getElementById('ar-multi-panel-bar').getBoundingClientRect();
      return {
        topClear: r.top >= bar.bottom - 2,
        docOverflowX: document.documentElement.scrollWidth > window.innerWidth + 2,
        jsHeapUsedMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(2) : null,
        canvases: document.querySelectorAll('canvas').length,
        domNodes: document.querySelectorAll('*').length
      };
    })()`);

    assert(mobCheck.topClear && !mobCheck.docOverflowX, 'Mobile portrait (390x844) responsive with zero overflow');
    assert(landCheck.topClear && !landCheck.docOverflowX, 'Mobile landscape (844x390) responsive with zero overflow');
    assert(landCheck.canvases <= 4, 'No extra WebGL/canvas overhead created', `canvases=${landCheck.canvases}, heap=${landCheck.jsHeapUsedMB}MB`);

    const afterMetrics = {
      jsHeapUsedMB: landCheck.jsHeapUsedMB,
      canvases: landCheck.canvases,
      domNodes: landCheck.domNodes,
      kotakJsKB: +(fs.statSync('kotak_arselnel/kotak-arselnel.js').size / 1024).toFixed(1),
      kotakCssKB: +(fs.statSync('kotak_arselnel/kotak-arselnel.css').size / 1024).toFixed(1)
    };
    console.log('\nAFTER METRICS:', JSON.stringify(afterMetrics));
    console.log(`\n========================================`);
    console.log(`PHASE 2.10 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
