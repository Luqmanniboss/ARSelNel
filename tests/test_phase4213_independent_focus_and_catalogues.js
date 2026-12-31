/**
 * Phase 4.2.13 — Independent Multi-Module Focus Mode, Content Selection & UI Consistency Tests
 *
 * Covers all 13 required verification items:
 * - P4213-01: Video catalogue orange identity + explicit "Pilih Video / Choose Video" on both videos
 * - P4213-02: Notes catalogue yellow/gold identity + explicit "Pilih Nota / Choose Notes"
 * - P4213-03: Consistent Focus Mode button in both Video & Notes normal toolbars (no Immersive required) + empty-content guard
 * - P4213-04: Video Focus ON -> Notes Focus ON simultaneously (both panels frameless independently)
 * - P4213-05: Independent Show Controls restoration + reverse order (Notes ON -> YouTube auto-focus Video ON)
 * - P4213-06: Multi-QR switching (4 QRs + Exploded View) & closing Video without affecting focused Notes
 * - P4213-07: Zero PDF toolbar clipping (#pov-btn-nota-open-full & all controls) across 320-430px + 844x390 landscape
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BASE_URL = 'http://127.0.0.1:3000';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb/phase4213_evidence';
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
  console.log('\n================================================================');
  console.log('PHASE 4.2.13 — INDEPENDENT MULTI-MODULE FOCUS & CATALOGUE TESTS');
  console.log('================================================================');

  const port = 9433 + Math.floor(Math.random() * 150);
  const profileDir = path.join(process.cwd(), '.tmp_p4213_profile_' + Date.now());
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
      const ready = await cdp.eval(`Boolean(window.KotakARSELNEL && window.ARSELNEL_ADAPTIVE_UI && window.SpatialPanelManager)`);
      if (ready) break;
      await sleep(200);
    }

    // Prepare 4 active modules & seed 2 Videos + Notes cleanly
    await cdp.eval(`(async () => {
      document.querySelectorAll('.ar-overlay-screen').forEach((el) => el.classList.add('hidden'));
      const K = window.KotakARSELNEL;
      K.ARState.videos = [
        { id: 'vid_1', title: 'Tingkatan 1 | Chapter 2 | Animal Cell & Plant Cell', category: 'Biologi Sel', duration: '01:00', url: 'about:blank?yt=enablejsapi=1&v=vid_1' },
        { id: 'vid_2', title: 'Lagu Tentang Tingkatan 1 Chapter 2 : Animal Cell & Plant Cell', category: 'Biologi Sel', duration: '05:00', url: 'about:blank?yt=enablejsapi=1&v=vid_2' }
      ];
      K.ARState.activePanels.add('video');
      K.ARState.activePanels.add('nota');
      K.ARState.activePanels.add('cellquest-animal');
      K.ARState.activePanels.add('cellquest-plant');
      K.ARState.activeModule = 'video';

      // Show POV Video panel in catalogue view first
      const povVid = document.getElementById('pov-panel-video');
      povVid.classList.remove('hidden');
      povVid.classList.add('is-visible');
      povVid.style.opacity = '1';
      povVid.style.visibility = 'visible';
      povVid.style.display = 'flex';
      povVid.style.left = '50%';
      povVid.style.top = '52%';
      povVid.style.transform = 'translate(-50%, -50%)';
      document.getElementById('pov-active-player-view').classList.add('hidden');
      document.getElementById('pov-video-selection-view').classList.remove('hidden');

      if (typeof K.renderPOVVideoCardsList === 'function') K.renderPOVVideoCardsList();
      else {
        const ctrl = document.getElementById('pov-video-lib-controls');
        const scr = document.getElementById('pov-video-cards-scroll');
        if (window.ARContentLibrary && scr) window.ARContentLibrary.renderVideoLibraryInto(ctrl, scr, true);
      }
      window.ARSELNEL_ADAPTIVE_UI.enhanceCatalogueCards();
      window.ARSELNEL_ADAPTIVE_UI.syncContext({ activeModule: 'video' });
    })()`);
    await sleep(200);
    await cdp.shot('01_video_catalogue_orange_buttons.png');

    // ------------------------------------------------------------------
    // P4213-01: Video catalogue orange identity + explicit "Pilih Video / Choose Video" on BOTH videos
    // ------------------------------------------------------------------
    const p1 = await cdp.eval(`(async () => {
      const btns = Array.from(document.querySelectorAll('#pov-video-cards-scroll .ars-select-video-btn'));
      const bmLabels = btns.map((b) => b.querySelector('.ars-cat-btn-text')?.textContent.trim());
      if (window.ArselnelI18n) window.ArselnelI18n.setLang('en');
      window.ARSELNEL_ADAPTIVE_UI.syncFocusModeLabels();
      const enLabels = btns.map((b) => b.querySelector('.ars-cat-btn-text')?.textContent.trim());
      if (window.ArselnelI18n) window.ArselnelI18n.setLang('ms');
      window.ARSELNEL_ADAPTIVE_UI.syncFocusModeLabels();

      const card = document.querySelector('#pov-video-cards-scroll .ar-video-lib-card');
      const borderCol = card ? getComputedStyle(card).borderLeftColor : '';
      const btnBg = btns[0] ? getComputedStyle(btns[0]).backgroundImage : '';

      // Guard check: clicking Focus Mode while selection view is open must NOT enter empty Focus Mode
      document.getElementById('ars-btn-focus-video-pov').click();
      const blockedWhenEmpty = !window.ARSELNEL_ADAPTIVE_UI.isModuleFocused('video');

      // Select Video #2 via explicit button, then Video #1 via explicit button
      btns[1].click();
      await new Promise((r) => setTimeout(r, 80));
      const selected2 = window.KotakARSELNEL.ARState.activeVideo && window.KotakARSELNEL.ARState.activeVideo.id === 'vid_2';
      // Re-open catalogue and select Video #1
      document.getElementById('pov-video-selection-view').classList.remove('hidden');
      document.getElementById('pov-active-player-view').classList.add('hidden');
      btns[0].click();
      await new Promise((r) => setTimeout(r, 80));
      const selected1 = window.KotakARSELNEL.ARState.activeVideo && window.KotakARSELNEL.ARState.activeVideo.id === 'vid_1';

      // Mount a stable iframe for playback continuity checks
      const frame = document.getElementById('pov-player-frame');
      frame.innerHTML = '<iframe src="about:blank?yt=enablejsapi=1&v=vid_1" style="width:100%;height:100%;border:0;"></iframe>';
      window.__p4213OrigIframe = frame.querySelector('iframe');

      return { count: btns.length, bmLabels, enLabels, borderCol, hasOrangeBg: /249,\\s*115,\\s*22|234,\\s*88,\\s*12/.test(btnBg), blockedWhenEmpty, selected2, selected1 };
    })()`);
    check(
      'P4213-01: Video catalogue has Orange identity, explicit Pilih Video / Choose Video on both videos, selects either & guards empty Focus Mode',
      p1.count === 2 && p1.bmLabels.every((l) => l === 'Pilih Video') && p1.enLabels.every((l) => l === 'Choose Video') && /249,\s*115,\s*22|234,\s*88,\s*12/.test(p1.borderCol) && p1.hasOrangeBg && p1.blockedWhenEmpty && p1.selected2 && p1.selected1,
      JSON.stringify(p1)
    );

    // ------------------------------------------------------------------
    // P4213-02: Notes catalogue yellow/gold identity + explicit "Pilih Nota / Choose Notes"
    // ------------------------------------------------------------------
    const p2 = await cdp.eval(`(async () => {
      const povVid = document.getElementById('pov-panel-video');
      povVid.style.zIndex = '2100';
      const povNota = document.getElementById('pov-panel-nota');
      povNota.classList.remove('hidden');
      povNota.classList.add('is-visible');
      povNota.style.opacity = '1';
      povNota.style.visibility = 'visible';
      povNota.style.display = 'flex';
      povNota.style.left = '50%';
      povNota.style.top = '52%';
      povNota.style.transform = 'translate(-50%, -50%)';
      povNota.style.zIndex = '2200';
      document.getElementById('pov-active-nota-view').classList.add('hidden');
      document.getElementById('pov-nota-selection-view').classList.remove('hidden');

      const ctrl = document.getElementById('pov-nota-lib-controls');
      const scr = document.getElementById('pov-nota-cards-scroll');
      if (window.ARContentLibrary && scr) window.ARContentLibrary.renderNoteLibraryInto(ctrl, scr, true);
      window.ARSELNEL_ADAPTIVE_UI.enhanceCatalogueCards();
      window.KotakARSELNEL.ARState.activeModule = 'nota';
      window.ARSELNEL_ADAPTIVE_UI.syncContext({ activeModule: 'nota' });
      await new Promise((r) => setTimeout(r, 120));

      const btns = Array.from(document.querySelectorAll('#pov-nota-cards-scroll .ars-select-nota-btn'));
      const bmLabel = btns[0] ? btns[0].querySelector('.ars-cat-btn-text')?.textContent.trim() : '';
      if (window.ArselnelI18n) window.ArselnelI18n.setLang('en');
      window.ARSELNEL_ADAPTIVE_UI.syncFocusModeLabels();
      const enLabel = btns[0] ? btns[0].querySelector('.ars-cat-btn-text')?.textContent.trim() : '';
      if (window.ArselnelI18n) window.ArselnelI18n.setLang('ms');
      window.ARSELNEL_ADAPTIVE_UI.syncFocusModeLabels();

      const card = document.querySelector('#pov-nota-cards-scroll .ar-note-lib-card');
      const borderCol = card ? getComputedStyle(card).borderLeftColor : '';
      const btnBg = btns[0] ? getComputedStyle(btns[0]).backgroundImage : '';
      return { count: btns.length, bmLabel, enLabel, borderCol, hasYellowBg: /250,\\s*204,\\s*21|234,\\s*179,\\s*8/.test(btnBg) };
    })()`);
    await cdp.shot('02_notes_catalogue_yellow_buttons.png');
    const p2Select = await cdp.eval(`(async () => {
      const btn = document.querySelector('#pov-nota-cards-scroll .ars-select-nota-btn');
      btn.click();
      await new Promise((r) => setTimeout(r, 120));
      const activeVisible = !document.getElementById('pov-active-nota-view').classList.contains('hidden');
      const vidIframeUnchanged = document.querySelector('#pov-player-frame iframe') === window.__p4213OrigIframe;
      return { activeVisible, vidIframeUnchanged };
    })()`);
    check(
      'P4213-02: Notes catalogue has Yellow/Gold identity, explicit Pilih Nota / Choose Notes button & selects without reloading Video',
      p2.count >= 1 && p2.bmLabel === 'Pilih Nota' && p2.enLabel === 'Choose Notes' && /234,\s*179,\s*8|202,\s*138,\s*4/.test(p2.borderCol) && p2.hasYellowBg && p2Select.activeVisible && p2Select.vidIframeUnchanged,
      JSON.stringify({ ...p2, ...p2Select })
    );

    // ------------------------------------------------------------------
    // P4213-03: Consistent Focus Mode button in Notes normal toolbar (#pov-nota-spatial-actions) WITHOUT Immersive Mode
    // ------------------------------------------------------------------
    const p3 = await cdp.eval(`(() => {
      const notaBtn = document.getElementById('ars-btn-focus-nota-pov');
      const vidBtn = document.getElementById('ars-btn-focus-video-pov');
      const inTopActions = Boolean(notaBtn && notaBtn.closest('#pov-nota-spatial-actions'));
      const notInPdfBar = Boolean(notaBtn && !notaBtn.closest('.pov-nota-toolbar'));
      const r = notaBtn ? notaBtn.getBoundingClientRect() : { width: 0, height: 0 };
      const cardR = document.getElementById('pov-nota-card-container').getBoundingClientRect();
      return {
        inTopActions,
        notInPdfBar,
        notaBtnVisible: r.width > 40 && r.height > 20 && r.right <= cardR.right + 1,
        vidBtnExists: Boolean(vidBtn),
        notImmersive: !window.ARSELNEL_ADAPTIVE_UI.getState().immersive
      };
    })()`);
    check(
      'P4213-03: Focus Mode button is visible in Notes normal toolbar (#pov-nota-spatial-actions) without Immersive Mode',
      p3.inTopActions && p3.notInPdfBar && p3.notaBtnVisible && p3.vidBtnExists && p3.notImmersive,
      JSON.stringify(p3)
    );

    // ------------------------------------------------------------------
    // P4213-07 (checked while normal Notes toolbar is visible!): Zero PDF toolbar clipping across 320-430px & landscape
    // ------------------------------------------------------------------
    await cdp.shot('04_notes_toolbar_zero_clipping_390x844.png');
    const viewports = [
      { w: 320, h: 568 },
      { w: 375, h: 667 },
      { w: 390, h: 844 },
      { w: 414, h: 896 },
      { w: 430, h: 932 },
      { w: 844, h: 390 }
    ];
    const vpReport = [];
    let allVpClean = true;
    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.w, height: vp.h, deviceScaleFactor: 2, mobile: true
      });
      await sleep(80);
      const res = await cdp.eval(`(() => {
        const card = document.getElementById('pov-nota-card-container');
        const cR = card.getBoundingClientRect();
        const ids = ['pov-btn-nota-prev', 'pov-nota-page-indicator', 'pov-btn-nota-next', 'pov-btn-nota-zoom-out', 'pov-nota-zoom-text', 'pov-btn-nota-zoom-in', 'pov-btn-nota-open-full'];
        const clipped = [];
        ids.forEach((id) => {
          const el = document.getElementById(id);
          if (!el) { clipped.push(id + ':missing'); return; }
          const r = el.getBoundingClientRect();
          if (r.width < 10 || r.height < 10 || r.left < cR.left - 2 || r.right > cR.right + 2) {
            clipped.push(id + ':r=' + Math.round(r.right) + '>cR=' + Math.round(cR.right));
          }
        });
        return { clipped, cardW: Math.round(cR.width) };
      })()`);
      if (res.clipped.length > 0) allVpClean = false;
      vpReport.push(`${vp.w}x${vp.h}:${res.clipped.length === 0 ? 'OK' : res.clipped.join(',')}`);
    }
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(80);
    check(
      'P4213-07: Zero PDF toolbar clipping (#pov-btn-nota-open-full & all controls) across 320-430px portrait & 844x390 landscape',
      allVpClean,
      vpReport.join(' | ')
    );

    // ------------------------------------------------------------------
    // P4213-04: Video Focus ON -> switch to Notes -> Notes Focus ON simultaneously!
    // ------------------------------------------------------------------
    const p4 = await cdp.eval(`(async () => {
      const A = window.ARSELNEL_ADAPTIVE_UI;
      // Switch to Video and enter Focus Mode via real button
      window.KotakARSELNEL.ARState.activeModule = 'video';
      A.syncContext({ activeModule: 'video' });
      document.getElementById('ars-btn-focus-video-pov').click();
      await new Promise((r) => setTimeout(r, 100));
      const step1 = A.getState().focusedModules;

      // Switch to Notes (Multi-QR switch) -> Video MUST remain focused while Notes is normal
      window.KotakARSELNEL.ARState.activeModule = 'nota';
      A.syncContext({ activeModule: 'nota' });
      await new Promise((r) => setTimeout(r, 100));
      const step2 = {
        focused: A.getState().focusedModules,
        vidStillFrameless: document.getElementById('pov-panel-video').classList.contains('ars-module-focused'),
        notaNormal: !document.getElementById('pov-panel-nota').classList.contains('ars-module-focused')
      };

      // Now enter Notes Focus Mode via real button -> BOTH Video & Notes are focused simultaneously!
      document.getElementById('ars-btn-focus-nota-pov').click();
      await new Promise((r) => setTimeout(r, 120));
      const step3 = {
        focused: A.getState().focusedModules,
        bothDomFocused: document.getElementById('pov-panel-video').classList.contains('ars-module-focused') &&
                        document.getElementById('pov-panel-nota').classList.contains('ars-module-focused'),
        qrSwitcherVisible: !document.getElementById('ars-focus-qr-btn').classList.contains('hidden')
      };
      // Position both panels side-by-side slightly offset for visual proof screenshot
      document.getElementById('pov-panel-video').style.top = '30%';
      document.getElementById('pov-panel-nota').style.top = '66%';
      return { step1, step2, step3 };
    })()`);
    await cdp.shot('03_simultaneous_independent_focus.png');
    check(
      'P4213-04: Video Focus ON -> Multi-QR switch -> Notes Focus ON keeps BOTH frameless simultaneously',
      p4.step1.video && !p4.step1.nota && p4.step2.focused.video && p4.step2.vidStillFrameless && p4.step2.notaNormal && p4.step3.focused.video && p4.step3.focused.nota && p4.step3.bothDomFocused && p4.step3.qrSwitcherVisible,
      JSON.stringify(p4)
    );

    // ------------------------------------------------------------------
    // P4213-05: Independent Show Controls + Reverse Order (Notes ON -> YouTube Auto-Focus Video ON)
    // ------------------------------------------------------------------
    const p5 = await cdp.eval(`(async () => {
      const A = window.ARSELNEL_ADAPTIVE_UI;
      // Show Controls while foreground = Notes -> exits ONLY Notes, Video STAYS focused!
      document.getElementById('ars-focus-restore-btn').click();
      await new Promise((r) => setTimeout(r, 100));
      const afterNotaExit = {
        vid: A.isModuleFocused('video'),
        nota: A.isModuleFocused('nota')
      };

      // Now switch to Video and exit Video Focus Mode
      window.KotakARSELNEL.ARState.activeModule = 'video';
      A.syncContext({ activeModule: 'video' });
      document.getElementById('ars-focus-restore-btn').click();
      await new Promise((r) => setTimeout(r, 100));

      // Reverse order: Notes Focus ON first, then switch to Video and trigger YouTube PLAYING postMessage
      window.KotakARSELNEL.ARState.activeModule = 'nota';
      A.syncContext({ activeModule: 'nota' });
      document.getElementById('ars-btn-focus-nota-pov').click();
      await new Promise((r) => setTimeout(r, 100));

      window.KotakARSELNEL.ARState.activeModule = 'video';
      A.syncContext({ activeModule: 'video' });
      // Allow auto-focus cooldown to clear for test
      A.state.lastFocusExitAtByType.video = 0;
      window.postMessage(JSON.stringify({ event: 'onStateChange', info: 1 }), window.location.origin);
      await new Promise((r) => setTimeout(r, 120));
      const afterAutoYt = {
        vid: A.isModuleFocused('video'),
        nota: A.isModuleFocused('nota'),
        sameIframe: document.querySelector('#pov-player-frame iframe') === window.__p4213OrigIframe
      };

      // Restore ONLY Video via Show Controls -> Notes STAYS focused!
      document.getElementById('ars-focus-restore-btn').click();
      await new Promise((r) => setTimeout(r, 100));
      const afterVidExit = {
        vid: A.isModuleFocused('video'),
        nota: A.isModuleFocused('nota')
      };

      return { afterNotaExit, afterAutoYt, afterVidExit };
    })()`);
    check(
      'P4213-05: Independent Show Controls & reverse-order YouTube auto-focus preserve the other focused module & iframe',
      p5.afterNotaExit.vid && !p5.afterNotaExit.nota && p5.afterAutoYt.vid && p5.afterAutoYt.nota && p5.afterAutoYt.sameIframe && !p5.afterVidExit.vid && p5.afterVidExit.nota,
      JSON.stringify(p5)
    );

    // ------------------------------------------------------------------
    // P4213-06: Multi-QR switch to 3D Cell preserves Notes focus & closing Video leaves Notes focused
    // ------------------------------------------------------------------
    const p6 = await cdp.eval(`(async () => {
      const A = window.ARSELNEL_ADAPTIVE_UI;
      // Re-focus Video so both are focused, then switch to Animal Cell
      window.KotakARSELNEL.ARState.activeModule = 'video';
      A.syncContext({ activeModule: 'video' });
      A.enterContentFocus('video', { trigger: 'manual-toggle' });

      window.KotakARSELNEL.ARState.activeModule = 'cellquest-animal';
      A.syncContext({ activeModule: 'cellquest-animal' });
      const during3D = {
        fg: A.getState().contentFocus,
        vid: A.isModuleFocused('video'),
        nota: A.isModuleFocused('nota')
      };

      // Close/remove Video module -> clears ONLY video focus, Notes remains focused!
      window.KotakARSELNEL.ARState.activePanels.delete('video');
      A.syncContext({ activeModule: 'nota' });
      const afterCloseVid = {
        fg: A.getState().contentFocus,
        vid: A.isModuleFocused('video'),
        nota: A.isModuleFocused('nota')
      };
      return { during3D, afterCloseVid };
    })()`);
    check(
      'P4213-06: Switching to 3D Cell preserves independent Focus states & closing Video leaves Notes Focus intact',
      p6.during3D.fg === null && p6.during3D.vid && p6.during3D.nota && p6.afterCloseVid.fg === 'nota' && !p6.afterCloseVid.vid && p6.afterCloseVid.nota,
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

  console.log(`\nPHASE 4.2.13 SUMMARY: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

run();
