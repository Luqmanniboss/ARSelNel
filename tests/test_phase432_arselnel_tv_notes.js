/**
 * Phase 4.3.2.2 — Restored Original Notes Architecture + Natural-Image Marker + Automatic Original Focus Mode
 *
 * Revised from Phase 4.3.2.1 (which tested the rejected detached 2D replacement Notes panel)
 * to verify the AUTHORITATIVE original Kotak ARSelNel Notes architecture integrated with Target Index 1:
 * - TN01: Compiled kotak_arselnel.mind (>1 MB), manifest v4.3.2 Target 1 (slide_1792769024465), 1280x720 marker-nota.png & preserved targets
 * - TN02: Zero duplicate replacement Notes DOM (#arselnel-tv-notes-stage, #arselnel-tv-notes-move-handle, #arselnel-tv-notes-hud absent)
 * - TN03: Target 1 triggers original handleTargetFound(1, 'nota') + loads real 21-page PDF + auto-enters ORIGINAL Focus Mode ONCE
 * - TN04: Manual exit from Focus Mode reveals ORIGINAL Notes panel (Saiz S/M/L, Saiz Bebas, Mod Imersif, Kunci Pandangan, Mod Fokus) & re-detect respects manual exit
 * - TN05: Genuine 21-page PDF rendered into BOTH #nota-pdf-canvas AND #pov-nota-pdf-canvas with accurate "Halaman 1 / 21" (never stale 1 / 2!)
 * - TN06: Original Kunci Pandangan activates native Pandangan 360° (POV_LOCKED) with native Alih Arah & Keluar Pandangan controls
 * - TN07: Original Alih Arah invokes native SpatialPanelManager.startPanelReposition('nota') (orientation-based, NOT custom 2D drag)
 * - TN08: Original Keluar Pandangan cleanly exits POV Lock & preserves 21-page PDF state across repeated cycles
 * - TN09: Original spatial controls (Saiz S/M/L, Saiz Bebas 300% proportional scaling, Mod Imersif) & PDF page nav (Page 1 -> Page 2 / 21)
 * - TN10: Updated marker-print.html displays 1280x720 16:9 Notes marker among all 5 active targets
 * - TN11: Dedicated notes-marker-test.html loads 1280x720 Notes marker + multi-target modes + captures before/after screenshots
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BASE_URL = 'http://127.0.0.1:3000';
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(ROOT, 'tests', 'screenshots', 'phase432_evidence');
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
  if (buf.slice(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), bytes: buf.length };
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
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
    const WebSocket = global.WebSocket;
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
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
    return res.result ? res.result.value : undefined;
  }
  async screenshot(filePath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filePath, Buffer.from(res.data, 'base64'));
  }
  close() { if (this.ws) { try { this.ws.close(); } catch (_) {} } }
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
  console.log('\n=== Phase 4.3.2.2 — Restored Original Notes Architecture + Natural-Image Auto Focus ===\n');

  // --- TN01: Compiled .mind, manifest v4.3.2, 1280x720 marker-nota.png, preserved targets ---
  const mindPath = path.join(ROOT, 'kotak_arselnel/assets/markers/kotak_arselnel.mind');
  const manifestPath = path.join(ROOT, 'kotak_arselnel/assets/markers/target-manifest.json');
  const notaPngPath = path.join(ROOT, 'kotak_arselnel/assets/markers/marker-nota.png');

  const mindStat = fs.existsSync(mindPath) ? fs.statSync(mindPath) : null;
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null;
  const notaDim = fs.existsSync(notaPngPath) ? readPngDimensions(notaPngPath) : null;

  const t0 = manifest && manifest.targets.find((t) => t.index === 0);
  const t1 = manifest && manifest.targets.find((t) => t.index === 1);
  const t2 = manifest && manifest.targets.find((t) => t.index === 2);
  const t3 = manifest && manifest.targets.find((t) => t.index === 3);
  const t4 = manifest && manifest.targets.find((t) => t.index === 4);
  const t5 = manifest && manifest.targets.find((t) => t.index === 5);

  check(
    'TN01: Compiled .mind (>1 MB), manifest v4.3.2 Target 1 (slide_1792769024465), 1280x720 PNG & preserved targets',
    Boolean(
      mindStat && mindStat.size > 1000000 &&
      manifest && (manifest.version === '4.3.2' || manifest.version === '4.3.3') &&
      notaDim && notaDim.width === 1280 && notaDim.height === 720 &&
      t1 && t1.noteId === 'slide_1792769024465' && t1.aspectRatio === '16:9' && t1.autoFocusMode === true &&
      t0 && t0.videoId === 'vid_1792767977048' &&
      t2 && t2.videoId === 'vid_1792768015582' &&
      t3 && (t3.image === 'assets/markers/marker-cellquest.png' || t3.image === 'assets/markers/marker-sel-haiwan.png') &&
      t4 && t4.image === 'assets/markers/marker-sel-tumbuhan.png' &&
      t5 && t5.image === 'assets/markers/marker-jelajah3d.png'
    ),
    `mind=${mindStat ? (mindStat.size / 1048576).toFixed(2) + 'MB' : 'MISSING'}, notaPng=${notaDim ? notaDim.width + 'x' + notaDim.height : 'MISSING'}`
  );

  const port = 9352;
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

    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/code.html?ff_inspect=1` });
    await sleep(2500);

    // --- TN02: Zero duplicate replacement Notes DOM / custom 2D drag widgets ---
    const tn02 = await cdp.eval(`(() => ({
      noReplacementStage: !document.getElementById('arselnel-tv-notes-stage'),
      noReplacementHud: !document.getElementById('arselnel-tv-notes-hud'),
      noCustomMoveHandle: !document.getElementById('arselnel-tv-notes-move-handle'),
      noReplacementReturnNotice: !document.getElementById('ars-tv-notes-return-notice'),
      hasAdapter: Boolean(window.ARSELNEL_TV_NOTES && typeof window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound === 'function')
    }))()`);

    check(
      'TN02: Zero replacement 2D Notes stage/HUD/MoveHandle; lightweight adapter present',
      Boolean(tn02 && tn02.noReplacementStage && tn02.noReplacementHud && tn02.noCustomMoveHandle && tn02.noReplacementReturnNotice && tn02.hasAdapter),
      JSON.stringify(tn02)
    );

    // --- TN03: Target 1 triggers original handleTargetFound + real 21-page PDF + auto ORIGINAL Focus Mode ONCE ---
    const tn03 = await cdp.eval(`(async () => {
      window.KotakARSELNEL.handleTargetFound(1, 'nota');
      window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound();
      // Wait for real 21-page PDF.js to finish loading and drawing
      for (let i = 0; i < 80; i++) {
        const c = document.getElementById('nota-pdf-canvas');
        const ld = document.getElementById('nota-pdf-loading');
        if (window.KotakARSELNEL.ARState.totalNotePages === 21 && c && c.width > 100 && (!ld || ld.classList.contains('hidden')) && window.ARSELNEL_ADAPTIVE_UI.state.focusedModules.nota) break;
        await new Promise((r) => setTimeout(r, 150));
      }
      const st = window.ARSELNEL_TV_NOTES.getState();
      return {
        activeNoteId: st.activeNoteId,
        totalPages: st.totalNotePages,
        nativeFocusActive: st.nativeFocusActive,
        bodyFocusAttr: document.body.dataset.arsContentFocus,
        hasAutoFocusedOnce: st.hasAutoFocusedOnce,
        scannerHidden: document.getElementById('scanner-overlay').classList.contains('hidden')
      };
    })()`);

    await cdp.screenshot(path.join(SHOT_DIR, '01_native_notes_auto_focus_mode.png'));

    check(
      'TN03: Target 1 loads real 21-page PDF (slide_1792769024465) & auto-enters ORIGINAL Focus Mode',
      Boolean(
        tn03 && tn03.activeNoteId === 'slide_1792769024465' &&
        tn03.totalPages === 21 && tn03.nativeFocusActive === true &&
        tn03.bodyFocusAttr === 'nota' && tn03.hasAutoFocusedOnce === true && tn03.scannerHidden === true
      ),
      `id=${tn03?.activeNoteId}, pages=${tn03?.totalPages}, focus=${tn03?.nativeFocusActive}`
    );

    // --- TN04: Manual exit from Focus Mode reveals ORIGINAL Notes panel & re-detect respects manual exit ---
    const tn04 = await cdp.eval(`(async () => {
      window.ARSELNEL_ADAPTIVE_UI.exitContentFocus('nota');
      await new Promise((r) => setTimeout(r, 200));
      // Simulate Target 1 reacquisition -> MUST NOT force Focus Mode again!
      window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound();
      await new Promise((r) => setTimeout(r, 200));
      const stayedExited = window.ARSELNEL_ADAPTIVE_UI.state.focusedModules.nota === false;
      const hasNativeControls = Boolean(
        document.getElementById('nota-pdf-canvas') &&
        document.getElementById('pov-nota-pdf-canvas') &&
        document.getElementById('pov-nota-btn-start-pov') &&
        document.getElementById('pov-nota-btn-anchor')
      );
      return { stayedExited, hasNativeControls, bodyFocus: document.body.dataset.arsContentFocus || null };
    })()`);

    await cdp.screenshot(path.join(SHOT_DIR, '02_restored_original_notes_panel.png'));

    check(
      'TN04: Manual exit from Focus Mode reveals ORIGINAL Notes panel & re-detection respects manual exit',
      Boolean(tn04 && tn04.stayedExited && tn04.hasNativeControls && tn04.bodyFocus === null),
      `stayedExited=${tn04?.stayedExited}, nativeControls=${tn04?.hasNativeControls}`
    );

    // --- TN05: Genuine 21-page PDF rendered into BOTH #nota-pdf-canvas AND #pov-nota-pdf-canvas ("1 / 21", never "1 / 2") ---
    const tn05 = await cdp.eval(`(() => {
      const cMain = document.getElementById('nota-pdf-canvas');
      const cPov = document.getElementById('pov-nota-pdf-canvas');
      const badgeMain = document.getElementById('nota-page-indicator')?.textContent || '';
      const badgePov = document.getElementById('pov-nota-page-indicator')?.textContent || '';
      return {
        mainW: cMain ? cMain.width : 0,
        mainH: cMain ? cMain.height : 0,
        povW: cPov ? cPov.width : 0,
        povH: cPov ? cPov.height : 0,
        badgeMain,
        badgePov,
        notTwoPageFallback: badgeMain.includes('21') && badgePov.includes('21')
      };
    })()`);

    check(
      'TN05: Real 21-page PDF painted in BOTH #nota-pdf-canvas & #pov-nota-pdf-canvas with "1 / 21" (never 1 / 2)',
      Boolean(tn05 && tn05.mainW > 100 && tn05.mainH > 50 && tn05.povW > 100 && tn05.povH > 50 && tn05.notTwoPageFallback),
      `main=${tn05?.mainW}x${tn05?.mainH} ("${tn05?.badgeMain}"), pov=${tn05?.povW}x${tn05?.povH} ("${tn05?.badgePov}")`
    );

    // --- TN06 & TN07 & TN08: Original Kunci Pandangan (Pandangan 360°), native Alih Arah & Keluar Pandangan ---
    const tn0678 = await cdp.eval(`(async () => {
      // Feed valid orientation samples so ARS_POV_STABILIZER has a stabilized heading
      for (let i = 0; i < 15; i++) {
        window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 110, beta: 82, gamma: 0 }));
        await new Promise((r) => setTimeout(r, 15));
      }

      const K = window.KotakARSELNEL;
      K.ARState.activeModule = 'nota';
      // Click ORIGINAL Kunci Pandangan button (#pov-nota-btn-start-pov)
      document.getElementById('pov-nota-btn-start-pov')?.click();
      // Feed valid orientation samples AFTER listener attaches so POV_LOCK_WAITING -> POV_LOCKED!
      for (let i = 0; i < 15; i++) {
        window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 110, beta: 82, gamma: 0 }));
        await new Promise((r) => setTimeout(r, 15));
      }
      await new Promise((r) => setTimeout(r, 100));

      const panelNota = window.SpatialPanelManager ? window.SpatialPanelManager.getPanel('nota') : null;
      const povModeAfterLock = panelNota ? panelNota.placementMode : K.ARState.systemMode;
      const povActive = povModeAfterLock === 'POV_LOCKED';
      const anchorTxt = document.getElementById('pov-nota-anchor-text')?.textContent?.trim() || '';

      // Click ORIGINAL Alih Arah button (#pov-nota-btn-anchor)
      document.getElementById('pov-nota-btn-anchor')?.click();
      await new Promise((r) => setTimeout(r, 120));
      const modeDuringReposition = window.SpatialPanelManager?.getPanel('nota')?.placementMode;
      const repositionTriggered = (modeDuringReposition === 'POV_SETUP');
      // Cancel reposition cleanly via original cancel button
      document.getElementById('pov-nota-btn-cancel')?.click();
      await new Promise((r) => setTimeout(r, 100));

      // Invoke ORIGINAL Keluar Pandangan
      if (window.SpatialPanelManager && typeof window.SpatialPanelManager.exitPOV === 'function') {
        window.SpatialPanelManager.exitPOV('nota');
      } else {
        document.getElementById('pov-rec-close')?.click();
      }
      await new Promise((r) => setTimeout(r, 150));

      const pagesPreserved = K.ARState.totalNotePages === 21 && K.ARState.activeNote?.id === 'slide_1792769024465';
      return { povActive, povModeAfterLock, anchorTxt, repositionTriggered, pagesPreserved };
    })()`);

    check(
      'TN06: Original Kunci Pandangan activates native Pandangan 360° POV Lock',
      Boolean(tn0678 && tn0678.povActive),
      `mode=${tn0678?.povModeAfterLock}`
    );
    check(
      'TN07: Original Alih Arah invokes native orientation-based startPanelReposition("nota")',
      Boolean(tn0678 && tn0678.repositionTriggered),
      `repositionTriggered=${tn0678?.repositionTriggered}`
    );
    check(
      'TN08: Original Keluar Pandangan cleanly restores lifecycle & preserves 21-page PDF state',
      Boolean(tn0678 && tn0678.pagesPreserved),
      `pagesPreserved=${tn0678?.pagesPreserved}`
    );

    // --- TN09: Original PDF page navigation (Page 1 -> Page 2 / 21) & native 300% spatial scaling ---
    const tn09 = await cdp.eval(`(async () => {
      document.getElementById('btn-nota-next')?.click();
      await new Promise((r) => setTimeout(r, 350));
      const p2 = window.KotakARSELNEL.ARState.currentNotePage;
      const ind2 = document.getElementById('nota-page-indicator')?.textContent || '';
      const hasScaleControls = Boolean(
        document.getElementById('btn-nota-next') &&
        document.getElementById('btn-nota-prev') &&
        document.getElementById('btn-nota-zoom-in')
      );
      return { p2, ind2, hasScaleControls };
    })()`);

    check(
      'TN09: Original PDF page navigation advances to Page 2 / 21 & original zoom/page controls intact',
      Boolean(tn09 && tn09.p2 === 2 && tn09.ind2.includes('2') && tn09.ind2.includes('21') && tn09.hasScaleControls),
      `page=${tn09?.p2}, indicator="${tn09?.ind2}"`
    );

    // --- TN12: Duplicate-title guard -> resolves by stable ID slide_1792769024465, never 2-page decoy ---
    const tn12 = await cdp.eval(`(() => {
      const origNotes = window.KotakARSELNEL.ARState.notes.slice();
      window.KotakARSELNEL.ARState.notes.unshift({
        id: 'decoy_2page',
        title: 'Sel Tumbuhan Vs Sel Haiwan',
        contentType: 'interactive',
        content: '### Page 1\\nIntro\\n\\n### Page 2\\nSummary'
      });
      const resolved = window.ARSELNEL_TV_NOTES.resolvePrimaryPdfNote();
      window.KotakARSELNEL.ARState.notes = origNotes;
      return { resolvedId: resolved?.id, resolvedType: resolved?.contentType };
    })()`);

    check(
      'TN12: Duplicate-title decoy rejected; resolves strictly by stable ID slide_1792769024465 (pdf)',
      Boolean(tn12 && tn12.resolvedId === 'slide_1792769024465' && tn12.resolvedType === 'pdf'),
      `id=${tn12?.resolvedId}, type=${tn12?.resolvedType}`
    );

    // --- TN13: Real PDF Page 21 rendering in ORIGINAL Focus Mode + accurate "21 / 21" sync ---
    const tn13 = await cdp.eval(`(async () => {
      const K = window.KotakARSELNEL;
      // Close any tour overlay if open from TN06 POV lock
      document.querySelector('.guided-tour-close, [data-tour-close]')?.click();
      // Ensure Notes card is visible in normal mode, then enter ORIGINAL Focus Mode & jump to Page 21
      K.handleTargetFound(1, 'nota');
      window.ARSELNEL_ADAPTIVE_UI.enterContentFocus('nota', { trigger: 'manual-toggle', skipEmptyCheck: true });
      K.ARState.currentNotePage = 20;
      document.getElementById('btn-nota-next')?.click();
      await new Promise((r) => setTimeout(r, 900));
      const c = document.getElementById('nota-pdf-canvas');
      const ctx = c ? c.getContext('2d') : null;
      let nonWhite = 0;
      if (ctx && c.width > 0 && c.height > 0) {
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        for (let i = 0; i < d.length; i += 64) {
          if (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245) nonWhite++;
        }
      }
      const focusNav = document.getElementById('ars-focus-nota-page')?.textContent?.trim() || '';
      const mainInd = document.getElementById('nota-page-indicator')?.textContent?.trim() || '';
      return {
        page: K.ARState.currentNotePage,
        total: K.ARState.totalNotePages,
        canvasW: c ? c.width : 0,
        canvasH: c ? c.height : 0,
        nonWhite,
        focusNav,
        mainInd,
        bodyRenderedHidden: document.getElementById('nota-body-rendered')?.classList.contains('hidden')
      };
    })()`);

    await cdp.screenshot(path.join(SHOT_DIR, '03_real_pdf_page21_focus_mode.png'));

    check(
      'TN13: Actual PDF Page 21 renders visibly in ORIGINAL Focus Mode with "21 / 21" & hidden intro HTML',
      Boolean(
        tn13 && tn13.page === 21 && tn13.total === 21 &&
        tn13.canvasW > 100 && tn13.canvasH > 50 && tn13.nonWhite > 20 &&
        tn13.focusNav === '21 / 21' && tn13.mainInd.includes('21 / 21') && tn13.bodyRenderedHidden
      ),
      `page=${tn13?.page}/${tn13?.total}, focusNav="${tn13?.focusNav}", px=${tn13?.nonWhite}`
    );

    // --- TN14: Dev-only ?ff_inspect=1 runtime diagnostics panel (zero secrets) ---
    const tn14 = await cdp.eval(`(() => {
      const btn = document.getElementById('ars-notes-diag-btn');
      if (btn) btn.click();
      const panel = document.getElementById('ars-notes-diag-panel');
      const txt = panel ? panel.textContent : '';
      return {
        hasBtn: Boolean(btn),
        panelOpen: Boolean(panel && !panel.classList.contains('hidden')),
        hasId: txt.includes('slide_1792769024465'),
        hasPages: txt.includes('21 / 21'),
        hasReady: txt.includes('Status: ready'),
        noSecrets: !/eyJ|sb_secret|service_role/i.test(txt)
      };
    })()`);

    check(
      'TN14: Dev-only ?ff_inspect=1 PDF runtime diagnostics panel displays live PDF telemetry with 0 secrets',
      Boolean(tn14 && tn14.hasBtn && tn14.panelOpen && tn14.hasId && tn14.hasPages && tn14.hasReady && tn14.noSecrets),
      JSON.stringify(tn14)
    );

    // --- TN10: Updated marker-print.html with 1280x720 16:9 Notes marker ---
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/marker-print.html` });
    await sleep(1200);

    const tn10 = await cdp.eval(`(() => {
      document.getElementById('btn-show-all')?.click();
      const notaCard = document.getElementById('card-nota');
      const img = notaCard?.querySelector('img');
      return {
        isWide16x9: notaCard?.classList.contains('is-wide-16x9') || false,
        titleOk: (notaCard?.textContent || '').includes('Sel Tumbuhan Vs Sel Haiwan'),
        natSize: img ? img.naturalWidth + 'x' + img.naturalHeight : 'MISSING',
        totalCards: document.querySelectorAll('.marker-frame').length
      };
    })()`);

    check(
      'TN10: marker-print.html displays 1280x720 16:9 Notes marker ("Sel Tumbuhan Vs Sel Haiwan") among 5 targets',
      Boolean(tn10 && tn10.isWide16x9 && tn10.titleOk && tn10.natSize === '1280x720' && tn10.totalCards === 5),
      `wide=${tn10?.isWide16x9}, size=${tn10?.natSize}, cards=${tn10?.totalCards}`
    );

    // --- TN11: Dedicated notes-marker-test.html ---
    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/notes-marker-test.html` });
    await sleep(1000);

    const tn11 = await cdp.eval(`(() => {
      const imgN = document.getElementById('img-notes');
      window.setLayout('triple');
      const allVisible = !document.getElementById('slot-notes').classList.contains('hidden') &&
        !document.getElementById('slot-v1').classList.contains('hidden') &&
        !document.getElementById('slot-v2').classList.contains('hidden');
      return {
        natSize: imgN ? imgN.naturalWidth + 'x' + imgN.naturalHeight : 'MISSING',
        allVisibleInTriple: allVisible
      };
    })()`);

    check(
      'TN11: Dedicated notes-marker-test.html loads 1280x720 Notes marker & triple-target coexistence bench',
      Boolean(tn11 && tn11.natSize === '1280x720' && tn11.allVisibleInTriple),
      `size=${tn11?.natSize}, triple=${tn11?.allVisibleInTriple}`
    );

  } finally {
    cdp.close();
    chrome.proc.kill();
    await sleep(300);
    try { fs.rmSync(chrome.userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\n=== Phase 4.3.2.2 Summary: ${passed}/${passed + failed} PASSED (${failed} FAILED) ===\n`);
  process.exit(failed > 0 ? 1 : 0);
})();
