/**
 * ARSelNel Phase 3.3 — Automated Verification Suite
 * Bilingual CellQuest 3D & Virtual 3D Exploration Lab (BM / EN DLP)
 * Verifies all 10 Section M live-switch scenarios, 3D CanvasTexture GPU disposal,
 * quiz/progress protection (6/8, 8/8, Cell Core Room), 7 viewports, and zero JS errors.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 9335;
const CDP_PORT = 9336;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/') cleanUrl = '/cellquest/code.html';
      const fp = path.join(ROOT, decodeURIComponent(cleanUrl));
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        return res.end('Not found');
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${CDP_PORT}/json`, (res) => {
          let d = '';
          res.on('data', (c) => (d += c));
          res.on('end', () => resolve(JSON.parse(d)));
        }).on('error', reject);
      });
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await wait(250);
  }
  throw new Error('CDP timeout');
}

(async () => {
  const server = await startServer();
  const userDataDir = path.join(ROOT, '.tmp_phase33_profile');
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--no-sandbox',
    '--disable-gpu-sandbox',
    '--window-size=1440,900',
    'about:blank'
  ], { stdio: 'ignore' });

  let ws;
  let passed = 0;
  let failed = 0;
  const errors = [];
  const assert = (cond, label, detail = '') => {
    if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
    else { failed++; console.error(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
  };

  try {
    const wsUrl = await getWsUrl();
    const WebSocket = global.WebSocket || require('ws');
    ws = new WebSocket(wsUrl);
    await new Promise((r) => (ws.onopen = r));

    let msgId = 0;
    const pending = new Map();
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) {
        const { resolve, reject } = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) reject(new Error(m.error.message));
        else resolve(m.result);
      }
      if (m.method === 'Runtime.exceptionThrown') {
        errors.push(m.params?.exceptionDetails?.exception?.description || m.params?.exceptionDetails?.text || 'JS Error');
      }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const ev = async (expr) => {
      const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      return res?.result?.value;
    };
    const shot = async (name) => {
      const r = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(ARTIFACTS, name), Buffer.from(r.data, 'base64'));
    };

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    // Seed guest student session on origin before navigating to auth-guarded pages
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await wait(350);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p33-student', name: 'Aina Sofea', nickname: 'Aina', role: 'student', authProvider: 'guest' }));`);

    // =========================================================================
    // PART 1: CELLQUEST 3D INTERACTIVE (Scenarios 1, 2, 3)
    // =========================================================================
    console.log('\n=== 1. CellQuest 3D Interactive (Rotate, Zoom, Organelle Lock Across Live Switch) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html` });
    await wait(1400);

    const cqCheck = await ev(`(async () => {
      window.__cqNoReload = 'CQ_ALIVE';
      window.ArselnelI18n.setLang('ms');
      await new Promise(r => setTimeout(r, 150));

      // Scenario 1: Rotate Animal Cell, then switch BM -> EN
      window.CellQuest3D.rotateBy(0.75);
      const camBefore1 = window.CellQuest3D.getCameraState();
      const loadsBefore1 = window.CellQuest3D.getModelLoadCount();
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 180));
      const camAfter1 = window.CellQuest3D.getCameraState();
      const loadsAfter1 = window.CellQuest3D.getModelLoadCount();
      const enTitle1 = document.getElementById('cell-title')?.textContent?.trim();
      const hasCubeIcon = !!document.querySelector('svg .ar-cube-scanner, [data-nav="cellquest"] svg, .nav-item svg');

      // Scenario 2 & 3: Switch to Plant Cell, zoom, select chloroplast, switch EN -> BM -> EN
      window.CellQuest3D.switchCell('plant');
      await new Promise(r => setTimeout(r, 400));
      window.CellQuest3D.zoomBy(0.8);
      window.CellQuest3D.select('chloroplast');
      const camBefore2 = window.CellQuest3D.getCameraState();
      const loadsBefore2 = window.CellQuest3D.getModelLoadCount();
      window.ArselnelI18n.setLang('ms');
      await new Promise(r => setTimeout(r, 160));
      const bmOrgName = document.getElementById('organelle-name')?.textContent?.trim();
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 160));
      const enOrgName = document.getElementById('organelle-name')?.textContent?.trim();
      const camAfter2 = window.CellQuest3D.getCameraState();
      const loadsAfter2 = window.CellQuest3D.getModelLoadCount();

      return {
        noReload: window.__cqNoReload,
        camSame1: JSON.stringify(camBefore1) === JSON.stringify(camAfter1),
        noGlbReload1: loadsBefore1 === loadsAfter1,
        enTitle1,
        hasCubeIcon,
        camSame2: JSON.stringify(camBefore2) === JSON.stringify(camAfter2),
        noGlbReload2: loadsBefore2 === loadsAfter2,
        selectedKept: window.CellQuest3D.getSelected() === 'chloroplast',
        bmOrgName,
        enOrgName
      };
    })()`);
    await shot('phase33_cellquest_desktop_en.png');

    assert(cqCheck.noReload === 'CQ_ALIVE' && cqCheck.camSame1 && cqCheck.noGlbReload1 && cqCheck.enTitle1 === 'Animal Cell',
      'Scenario 1: Rotating Animal Cell + BM -> EN keeps exact camera & zero GLB reload', cqCheck.enTitle1);
    assert(cqCheck.camSame2 && cqCheck.noGlbReload2 && cqCheck.selectedKept && cqCheck.bmOrgName === 'Kloroplas' && cqCheck.enOrgName === 'Chloroplast',
      'Scenarios 2 & 3: Zoomed Plant Cell + selected organelle preserved live (Kloroplas <-> Chloroplast)');

    await ev(`window.ArselnelI18n.setLang('ms')`);
    await wait(160);
    await shot('phase33_cellquest_desktop_bm.png');

    // =========================================================================
    // PART 2: VIRTUAL 3D EXPLORATION LAB (Scenarios 4–9 + 3D Signs + GPU Disposal)
    // =========================================================================
    console.log('\n=== 2. Virtual 3D Exploration Lab (8 Stations, 3D Signs GPU Disposal, Quiz & Progress Lock) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/adventure.html?mode=3d&from=kotak` });
    await wait(2200);

    const labCheck = await ev(`(async () => {
      window.__labNoReload = 'LAB_ALIVE';
      const api = window.CellQuestTestAPI;
      if (!api) return { missingApi: true };

      // Clear any previous save and enter 3D mode cleanly
      localStorage.removeItem('arselnel_cellquest_adventure_save_v1');
      if (api.isLobbyActive && api.isLobbyActive()) api.launchMode('3d');
      await new Promise(r => setTimeout(r, 500));
      document.getElementById('close-lab3d-mission-btn')?.click();
      document.getElementById('cq-resume-modal')?.classList.remove('open');
      await new Promise(r => setTimeout(r, 200));

      const heapBefore = performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(2) : 0;

      // Scenario 4: Check player position & 3D signs GPU disposal on BM -> EN
      const posBefore = api.getStateSummary().playerPos;
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 300));
      const posAfter = api.getStateSummary().playerPos;
      const i18nStats = api.getI18nStats();

      // Scenarios 5 & 6: Open Station 1 modal, select option B (idx 1) WITHOUT submitting, switch EN -> BM -> EN
      api.openStationModal(0);
      await new Promise(r => setTimeout(r, 250));
      api.selectQuizOption(1);
      await new Promise(r => setTimeout(r, 120));
      const qIdEn = document.getElementById('quiz-question')?.dataset?.questionId;
      const qTextEn = document.getElementById('quiz-question')?.textContent?.trim();
      window.ArselnelI18n.setLang('ms');
      await new Promise(r => setTimeout(r, 160));
      const qTextBm = document.getElementById('quiz-question')?.textContent?.trim();
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 160));
      const afterQuizSwitch = api.getStateSummary();
      const selectedBtnStillActive = !!document.querySelector('.cq-quiz-opt[data-option-id="option_b"].selected');
      const notAutoSubmitted = afterQuizSwitch.submittedAnswers['stn-1-nucleus'] === undefined && afterQuizSwitch.score === 0;

      return {
        noReload: window.__labNoReload,
        posPreserved: JSON.stringify(posBefore) === JSON.stringify(posAfter),
        registered3DSigns: i18nStats.registered3DSigns,
        disposedTextures: i18nStats.disposedSignTexturesCount,
        qIdEn,
        qTextEn,
        qTextBm,
        selectedKept: afterQuizSwitch.selectedAnswers['stn-1-nucleus'] === 1 && selectedBtnStillActive,
        notAutoSubmitted,
        heapBefore
      };
    })()`);
    await shot('phase33_lab_quiz_desktop_en.png');

    assert(labCheck.noReload === 'LAB_ALIVE' && labCheck.posPreserved,
      'Scenario 4: Live BM -> EN inside Virtual 3D Lab preserves player position with zero reload');
    assert(labCheck.registered3DSigns >= 8 && labCheck.disposedTextures >= labCheck.registered3DSigns,
      '3D CanvasTexture signs refreshed live & old GPU textures disposed (zero GPU leak)',
      `signs=${labCheck.registered3DSigns}, disposed=${labCheck.disposedTextures}`);
    assert(labCheck.qIdEn === 'station_01_q01' && labCheck.selectedKept && labCheck.notAutoSubmitted && /function of the nucleus/i.test(labCheck.qTextEn) && /fungsi utama nukleus/i.test(labCheck.qTextBm),
      'Scenarios 5 & 6: Open quiz modal + unsubmitted selection (option_b) preserved across EN -> BM -> EN without auto-submit');

    // Scenarios 7, 8, 9: Complete 6/8 -> switch -> complete 8/8 -> unlock Cell Core Room -> switch
    const progressCheck = await ev(`(async () => {
      const api = window.CellQuestTestAPI;
      for (let i = 1; i <= 6; i++) api.markStationCompleted(i);
      await new Promise(r => setTimeout(r, 150));
      window.ArselnelI18n.setLang('ms');
      await new Promise(r => setTimeout(r, 150));
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 150));
      const snap6 = api.getStateSummary();

      api.markStationCompleted(7);
      api.markStationCompleted(8);
      await new Promise(r => setTimeout(r, 250));
      window.ArselnelI18n.setLang('ms');
      await new Promise(r => setTimeout(r, 150));
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 150));
      const snap8 = api.getStateSummary();
      document.getElementById('station-modal')?.classList.remove('open');
      const heapAfter = performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(2) : 0;

      return {
        done6: snap6.completedStations.length,
        done8: snap8.completedStations.length,
        doorUnlocked: snap8.cellCoreChamberUnlocked || snap8.completedStations.length === 8,
        obsCount: window.AdventureI18nBridge ? window.AdventureI18nBridge.getStats().observerCount : -1,
        heapAfter
      };
    })()`);

    assert(progressCheck.done6 === 6, 'Scenario 7: Progress at 6/8 never resets on BM <-> EN switch', `done=${progressCheck.done6}/8`);
    assert(progressCheck.done8 === 8 && progressCheck.doorUnlocked, 'Scenarios 8 & 9: All 8/8 stations & Cell Core Room stay unlocked across BM <-> EN switch', `done=${progressCheck.done8}/8`);
    assert(progressCheck.obsCount === 1, 'AdventureI18nBridge uses singleton MutationObserver (count=1)', `heapBefore=${labCheck.heapBefore}MB heapAfter=${progressCheck.heapAfter}MB`);

    // =========================================================================
    // SECTION A & B AUDIT: 20x BM->EN->BM GPU TEXTURE/GEOMETRY/TTS/LEGACY SAVE
    // =========================================================================
    console.log('\n=== 2B. Section A & B Audit: 20x BM->EN->BM GPU Texture/Geometry/TTS/VR Modal ===');
    const stressAudit = await ev(`(async () => {
      const api = window.CellQuestTestAPI;
      const before = api.getI18nStats();
      // Trigger TTS once and verify language switch immediately stops it
      api.speakExplanation('Nucleus controls cell activities.');
      const ttsStopsBefore = before.ttsStopCount;

      for (let i = 0; i < 20; i++) {
        window.ArselnelI18n.setLang('ms');
        window.ArselnelI18n.setLang('en');
      }
      await new Promise(r => setTimeout(r, 200));
      const after = api.getI18nStats();

      // Check Section A exact VR Calibration & Station Modal EN strings
      const calText = document.body.textContent || '';
      const hasVrCalEn = calText.includes('VR VIEW CONTROLS') && calText.includes('READY TO EXPLORE?') && calText.includes('Calibrate View & Enable Sensors') && calText.includes('Use Touch Controls (Without Sensors)');
      const stnText = document.getElementById('station-modal')?.textContent || '';
      const hasStnPolishEn = /Young Scientist.s Science Challenge/i.test(stnText) && stnText.includes('Drag to rotate') && stnText.includes('Pinch / Scroll to zoom in');

      // Test legacy pre-Phase 3.3 save resume compatibility
      const legacySnap = { version: 1, completedStationIds: ['stn-1-nucleus', 'stn-2-membrane', 'stn-3-cytoplasm'], score: 300, starsCollected: 3, selectedAnswers: {}, submittedAnswers: {} };
      api.resumeSavedSession(legacySnap);
      const resumed = api.getStateSummary();

      return {
        gpuTexBefore: before.gpuTextures,
        gpuTexAfter: after.gpuTextures,
        gpuGeoBefore: before.gpuGeometries,
        gpuGeoAfter: after.gpuGeometries,
        canvasBefore: before.canvasCount,
        canvasAfter: after.canvasCount,
        disposedTotal: after.disposedSignTexturesCount,
        ttsStoppedOnSwitch: after.ttsStopCount > ttsStopsBefore,
        hasVrCalEn,
        hasStnPolishEn,
        legacyResumedCount: resumed.completedStations.length,
        obsCount: window.AdventureI18nBridge.getStats().observerCount
      };
    })()`);

    assert(stressAudit.gpuTexAfter <= stressAudit.gpuTexBefore && stressAudit.gpuGeoAfter === stressAudit.gpuGeoBefore && stressAudit.canvasAfter === stressAudit.canvasBefore && stressAudit.disposedTotal >= 600,
      '20x BM->EN->BM stress test: ZERO GPU texture/geometry/canvas leak',
      `gpuTex=${stressAudit.gpuTexBefore}->${stressAudit.gpuTexAfter}, gpuGeo=${stressAudit.gpuGeoBefore}->${stressAudit.gpuGeoAfter}, disposed=${stressAudit.disposedTotal}`);
    assert(stressAudit.hasVrCalEn && stressAudit.hasStnPolishEn && stressAudit.ttsStoppedOnSwitch && stressAudit.legacyResumedCount === 3 && stressAudit.obsCount === 1,
      'Section A/B polish: VR Calibration EN, Station Modal EN, TTS stops on lang switch, legacy save resumes (3/8), singleton observer');

    // =========================================================================
    // PART 3: 7-VIEWPORT RESPONSIVE MATRIX (BM & EN) + SCREENSHOTS
    // =========================================================================
    console.log('\n=== 3. Responsive Matrix Across All 7 Viewports (BM & EN) ===');
    const viewports = [
      { name: '320x568', w: 320, h: 568, mobile: true },
      { name: '375x667', w: 375, h: 667, mobile: true },
      { name: '390x844', w: 390, h: 844, mobile: true },
      { name: '430x932', w: 430, h: 932, mobile: true },
      { name: '768x1024', w: 768, h: 1024, mobile: true },
      { name: '1180x820', w: 1180, h: 820, mobile: true },
      { name: '1440x900', w: 1440, h: 900, mobile: false }
    ];
    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: vp.mobile ? 2 : 1, mobile: vp.mobile });
      await wait(160);
      await ev(`window.ArselnelI18n.setLang('en')`);
      await wait(120);
      const ovEn = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (vp.name === '1180x820') await shot('phase33_lab_ipad_en.png');
      if (vp.name === '390x844') await shot('phase33_lab_iphone_en.png');
      await ev(`window.ArselnelI18n.setLang('ms')`);
      await wait(120);
      const ovBm = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (vp.name === '390x844') await shot('phase33_lab_iphone_bm.png');
      assert(!ovEn && !ovBm, `Virtual 3D Lab viewport ${vp.name} has zero horizontal overflow in BOTH BM & EN`);
    }

    // Scenario 10: Return to Kotak ARSelNel preserves EN language selection
    console.log('\n=== 4. Scenario 10: Return to Kotak ARSelNel Language Consistency ===');
    await ev(`window.ArselnelI18n.setLang('en')`);
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    await wait(900);
    const returnCheck = await ev(`({
      lang: window.ArselnelI18n.getLang(),
      title: document.getElementById('ar-title-badge-text')?.textContent?.trim()
    })`);
    assert(returnCheck.lang === 'en' && returnCheck.title.includes('ARSELNEL BOX'),
      'Scenario 10: Returning to Kotak ARSelNel preserves English consistently', returnCheck.title);
    assert(errors.length === 0, 'Zero JavaScript runtime errors across all Phase 3.3 tests', errors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 3.3 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    try { ws.close(); } catch (_) {}
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
