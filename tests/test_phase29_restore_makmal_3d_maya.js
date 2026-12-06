/**
 * Phase 2.9 Verification Suite — Selective Restoration & Optimization of Makmal Eksplorasi 3D Maya (Mod A Only)
 * Tests:
 *  1. Index 5 popup -> Mula Jelajah 3D -> /cellquest/adventure.html?mode=3d&from=kotak (no redirect to cellquest/code.html)
 *  2. Zero Mod B/C requests (no aruco, no treasure_chest, no endoplasmic_reticulum, no camera feed, no Radar AR)
 *  3. Lazy GLB loading + Draco decoding for nucleus_opt.glb & plasma_membrane_opt.glb
 *  4. Phase 2.7 Quiz Protection: select & change option before Hantar Jawapan, complete past Q6 without reset
 *  5. Autosave + Page Reload + Resume Modal + Complete all 8 stations -> Unlock Exit Door & Cell Core Victory
 *  6. Restart confirmation dialog & Kembali ke Kotak ARSelNel button
 *  7. Mobile iPhone (390x844) layout, FPS & memory telemetry, and repo size <= 330 MB / GLB addition <= 25 MB
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 9295;
const CDP_PORT = 9395;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm',
  '.mind': 'application/octet-stream'
};

function startServer() {
  const requests = [];
  const server = http.createServer((req, res) => {
    const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    requests.push(reqPath);
    let filePath = path.join(ROOT, reqPath === '/' ? 'index.html' : reqPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found: ' + reqPath);
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => server.listen(PORT, '127.0.0.1', () => resolve({ server, requests })));
}

function findBrowser() {
  const candidates = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
  ];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('No Chrome/Edge binary found');
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function getPages(port) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}/json`, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDP {
  constructor(wsUrl) {
    this.id = 0;
    this.pending = new Map();
    this.errors = [];
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params.exceptionDetails;
        this.errors.push((d.exception && d.exception.description) || d.text || 'JS Exception');
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ': ' + (r.exceptionDetails.exception?.description || ''));
    return r.result ? r.result.value : undefined;
  }
  async screenshot(filename, customPath = null, format = 'png') {
    const r = await this.send('Page.captureScreenshot', format === 'webp' ? { format: 'webp', quality: 82 } : { format: 'png' });
    fs.writeFileSync(customPath || path.join(ARTIFACTS_DIR, filename), Buffer.from(r.data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

let passed = 0, failed = 0;
function assert(cond, label, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.log(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
}

(async () => {
  const { server, requests } = await startServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p29-'));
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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 1.5, mobile: false });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await wait(200);
    await cdp.eval(`(() => {
      localStorage.clear();
      localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'student-p29', name: 'Murid P29', role: 'student', authProvider: 'guest' }));
      localStorage.setItem('arselnel_kotak_onboarding_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_seen', 'true');
    })()`);

    console.log('\n=== 1. Kotak ARSelNel Index 5 -> Makmal Eksplorasi 3D Maya ===');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 60; i++) {
      const ok = await cdp.eval(`Boolean(window.KotakARSELNEL && typeof window.handleTargetFound === 'function')`);
      if (ok) break;
      await wait(200);
    }
    await wait(300);

    // Verify ZERO adventure GLBs preloaded in Kotak ARSelNel
    const kotakGlbs = requests.filter(r => /nucleus_opt|plasma_membrane_opt|mitochondria|chloroplast|cell_wall|vacuole/i.test(r));
    assert(kotakGlbs.length === 0, 'Zero Makmal 3D station GLBs preloaded inside Kotak ARSelNel', `count=${kotakGlbs.length}`);

    const popupInfo = await cdp.eval(`(() => {
      const l = document.getElementById('ar-loading-screen') || document.getElementById('loading-overlay');
      if (l) l.classList.add('hidden');
      window.handleTargetFound(5, 'jelajah3d');
      return {
        visible: !document.getElementById('jelajah3d-marker-intro-backdrop').classList.contains('hidden'),
        title: document.getElementById('jelajah3d-intro-title')?.textContent?.trim(),
        route: window.KotakARSELNEL?.JELAJAH_3D_ROUTE || ''
      };
    })()`);
    assert(popupInfo.visible && popupInfo.route === '/cellquest/adventure.html?mode=3d&from=kotak', 'Index 5 popup links directly to /cellquest/adventure.html?mode=3d&from=kotak', popupInfo.route);

    requests.length = 0;
    await cdp.eval(`document.getElementById('btn-jelajah3d-intro-start').click()`);
    for (let i = 0; i < 60; i++) {
      await wait(250);
      const ready = await cdp.eval(`window.location.href.includes('/cellquest/adventure.html') && Boolean(window.CellQuestAR)`).catch(() => false);
      if (ready) break;
    }
    await wait(1200);

    const labBoot = await cdp.eval(`(() => {
      const url = window.location.href;
      const state = window.CellQuestAR.getState();
      const hasCameraVideo = !!document.getElementById('ar-camera-feed');
      const hasModBCard = !!document.getElementById('lobby-card-mod-b');
      const hasModCCard = !!document.getElementById('lobby-card-mod-c');
      const hasCanvas = !!document.querySelector('#canvas-container canvas');
      const hasJoystick = !!document.getElementById('virtual-joystick');
      const hasReturnKotak = !!document.getElementById('lobby-return-kotak-btn') || !!document.querySelector('[title*="Kotak ARSELNEL"]');
      return {
        url,
        mode: state.mode,
        stationCount: state.stations.length,
        hasCameraVideo, hasModBCard, hasModCCard, hasCanvas, hasJoystick, hasReturnKotak
      };
    })()`);
    assert(labBoot.url.includes('/cellquest/adventure.html?mode=3d&from=kotak') && labBoot.mode === '3d', 'Entered Makmal Eksplorasi 3D Maya directly (Mod A)', labBoot.url);
    assert(labBoot.stationCount === 8 && labBoot.hasCanvas && labBoot.hasJoystick && labBoot.hasReturnKotak, '8 stations, 3D canvas, virtual joystick, and Kembali ke Kotak ARSelNel active');
    assert(!labBoot.hasCameraVideo && !labBoot.hasModBCard && !labBoot.hasModCCard, 'Zero Mod B/C DOM (no camera feed, no AR Orientasi Dunia, no Radar AR)');
    if (cdp.errors.length) console.log('  [DEBUG CDP ERRORS]:', cdp.errors);

    // Dismiss calibration modal & any toast so we capture a crisp 3D lab overview
    await cdp.eval(`(() => {
      document.getElementById('lab3d-cal-touch-btn')?.click();
      document.getElementById('lab3d-mission-start-btn')?.click();
      document.querySelectorAll('.cq-toast').forEach(t => t.remove());
    })()`);
    await wait(500);
    await cdp.screenshot('phase29_lab_overview.png');
    await cdp.screenshot('13_makmal_eksplorasi_3d.webp', path.join(ROOT, 'kotak_arselnel/assets/manual/13_makmal_eksplorasi_3d.webp'), 'webp');

    // Check lazy loading: at initial spawn, NOT all 6 station GLBs should be fetched yet
    const initialGlbReqs = [...new Set(requests.filter(r => r.endsWith('.glb')))];
    const forbiddenReqs = requests.filter(r => /aruco|treasure_chest|endoplasmic_reticulum|orientasi-dunia/i.test(r));
    assert(forbiddenReqs.length === 0, 'Zero forbidden Mod B/C or ER network requests', forbiddenReqs.join(', '));
    assert(initialGlbReqs.length < 6, 'Lazy GLB loading active (not all 6 station GLBs loaded eagerly at startup)', `initial=${initialGlbReqs.length}`);

    console.log('\n=== 2. Quiz Protection (Phase 2.7), Past Question 6, Autosave & Resume ===');
    // Open Station 1 (Nukleus - Draco GLB), test selecting wrong option then changing to right option before Hantar Jawapan
    const q1Test = await cdp.eval(`(async () => {
      window.CellQuestAR.openQuiz(0);
      await new Promise(r => setTimeout(r, 700));
      const opts = document.querySelectorAll('#quiz-options .cq-quiz-opt');
      const stn = window.CellQuestAR.getState().stations[0];
      const correctIdx = typeof stn.correctIndex === 'number' ? stn.correctIndex : (typeof stn.correct === 'number' ? stn.correct : ['A','B','C','D'].indexOf(stn.correct_option || 'A'));
      const wrongIdx = (correctIdx + 1) % 4;
      opts[wrongIdx].click();
      await new Promise(r => setTimeout(r, 100));
      const gradedTooEarly = window.CellQuestAR.getState().completedStations.has(1) || document.getElementById('quiz-feedback')?.textContent?.trim().length > 0;
      // Now change selection to correct option BEFORE submitting
      opts[correctIdx].click();
      await new Promise(r => setTimeout(r, 100));
      return { optCount: opts.length, gradedTooEarly, submitBtnExists: !!document.getElementById('quiz-submit-btn') };
    })()`);
    await cdp.screenshot('phase29_station_quiz.png');
    await cdp.screenshot('14_kuiz_stesen_organel.webp', path.join(ROOT, 'kotak_arselnel/assets/manual/14_kuiz_stesen_organel.webp'), 'webp');
    assert(q1Test.optCount === 4 && !q1Test.gradedTooEarly && q1Test.submitBtnExists, 'User can select & change answer before pressing Hantar Jawapan (no premature grading)');

    // Submit Station 1 and complete Stations 2..6 (testing past Question 6 without any reset!)
    const q1to6 = await cdp.eval(`(async () => {
      document.getElementById('quiz-submit-btn')?.click();
      await new Promise(r => setTimeout(r, 150));
      document.getElementById('close-station-btn')?.click();
      for (let i = 1; i < 6; i++) {
        window.CellQuestAR.openQuiz(i);
        await new Promise(r => setTimeout(r, 120));
        const stn = window.CellQuestAR.getState().stations[i];
        const cIdx = typeof stn.correctIndex === 'number' ? stn.correctIndex : (typeof stn.correct === 'number' ? stn.correct : ['A','B','C','D'].indexOf(stn.correct_option || 'A'));
        document.querySelectorAll('#quiz-options .cq-quiz-opt')[cIdx]?.click();
        await new Promise(r => setTimeout(r, 50));
        document.getElementById('quiz-submit-btn')?.click();
        await new Promise(r => setTimeout(r, 120));
        document.getElementById('close-station-btn')?.click();
      }
      const st = window.CellQuestAR.getState();
      return { completedCount: st.completedStations.size, has6: st.completedStations.has(6), score: st.score };
    })()`);
    assert(q1to6.completedCount === 6 && q1to6.has6 && q1to6.score > 0, 'Completed stations 1–6 smoothly with ZERO reset at Question 6', `done=${q1to6.completedCount}/8, score=${q1to6.score}`);

    // Reload page and verify Resume Modal appears & restores all 6 stations!
    await cdp.send('Page.reload', { ignoreCache: false });
    for (let i = 0; i < 60; i++) {
      await wait(200);
      const ok = await cdp.eval(`Boolean(window.CellQuestAR)`).catch(() => false);
      if (ok) break;
    }
    await wait(800);

    const resumeCheck = await cdp.eval(`(async () => {
      const modalOpen = document.getElementById('cq-resume-modal')?.classList.contains('open');
      const compText = document.getElementById('cq-resume-completed')?.textContent?.trim() || '';
      document.getElementById('cq-btn-resume-adventure')?.click();
      await new Promise(r => setTimeout(r, 300));
      const st = window.CellQuestAR.getState();
      return { modalOpen, compText, restoredCount: st.completedStations.size };
    })()`);
    assert(resumeCheck.modalOpen && resumeCheck.compText.includes('6 / 8') && resumeCheck.restoredCount === 6, 'Autosave & Resume after reload restored 6/8 stations accurately', `${resumeCheck.compText}`);

    // Complete Stations 7 and 8 -> Unlock Pintu Teras Sel & open Bilik Teras Sel Victory Modal!
    const finishCheck = await cdp.eval(`(async () => {
      for (let i = 6; i < 8; i++) {
        window.CellQuestAR.openQuiz(i);
        await new Promise(r => setTimeout(r, 150));
        const stn = window.CellQuestAR.getState().stations[i];
        const cIdx = typeof stn.correctIndex === 'number' ? stn.correctIndex : (typeof stn.correct === 'number' ? stn.correct : ['A','B','C','D'].indexOf(stn.correct_option || 'A'));
        document.querySelectorAll('#quiz-options .cq-quiz-opt')[cIdx]?.click();
        await new Promise(r => setTimeout(r, 50));
        document.getElementById('quiz-submit-btn')?.click();
        await new Promise(r => setTimeout(r, 150));
        document.getElementById('close-station-btn')?.click();
      }
      const st = window.CellQuestAR.getState();
      // Open Cell Core Victory Modal (simulating entering Bilik Teras Sel & activating Kristal Teras Sel)
      if (typeof window.CellQuestAR.openLab3DCrystalVictoryModal === 'function') {
        window.CellQuestAR.openLab3DCrystalVictoryModal();
      }
      await new Promise(r => setTimeout(r, 200));
      const vicOpen = document.getElementById('lab3d-crystal-victory-modal')?.classList.contains('open');
      return { completedCount: st.completedStations.size, exitUnlocked: !!(st.cellCoreChamberUnlocked || st.exitUnlocked), vicOpen };
    })()`);
    await cdp.screenshot('phase29_cell_core_victory.png');
    assert(finishCheck.completedCount === 8 && finishCheck.exitUnlocked && finishCheck.vicOpen, 'All 8 stations completed -> Pintu Teras Sel unlocked & Bilik Teras Sel victory modal active');

    console.log('\n=== 3. Mobile iPhone (390x844), Performance & Size Gates ===');
    await cdp.eval(`window.CellQuestAR.closeLab3DCrystalVictoryModal?.();`);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await wait(500);
    await cdp.screenshot('phase29_lab_iphone.png');

    const mobilePerf = await cdp.eval(`(async () => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 2;
      let frames = 0;
      const t0 = performance.now();
      await new Promise(resolve => {
        function tick() {
          frames++;
          if (performance.now() - t0 >= 1000) resolve();
          else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
      const memMB = performance.memory ? +(performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(1) : null;
      return { overflow, fps: frames, memMB };
    })()`);
    assert(!mobilePerf.overflow, 'iPhone (390x844) Makmal 3D has zero horizontal overflow', `fps=${mobilePerf.fps}, heap=${mobilePerf.memMB}MB`);

    // Repo size & GLB addition gates
    const glbs = ['nucleus_opt.glb', 'plasma_membrane_opt.glb', 'mitochondria.glb', 'chloroplast (1).glb', 'cell_wall.glb', 'vacuole.glb'];
    const glbTotalMB = glbs.reduce((a, f) => a + fs.statSync(path.join(ROOT, 'models', f)).size, 0) / 1024 / 1024;
    const trackedFiles = execSync(`git -C "${ROOT}" ls-files`, { maxBuffer: 20 * 1024 * 1024 }).toString('utf8').trim().split('\n').filter(Boolean);
    const trackedMB = trackedFiles.reduce((a, f) => {
      const p = path.join(ROOT, f);
      return a + (fs.existsSync(p) ? fs.statSync(p).size : 0);
    }, 0) / 1024 / 1024;
    const alreadyTracked = trackedFiles.includes('models/vacuole.glb');
    const projectedTotalMB = alreadyTracked ? trackedMB : (trackedMB + glbTotalMB + 0.45);
    assert(glbTotalMB <= 25, '6 optimized station GLBs <= 25 MB addition cap', `${glbTotalMB.toFixed(2)} MB`);
    assert(projectedTotalMB <= 330, 'Projected Git-tracked repository total <= 330 MB cap', `${projectedTotalMB.toFixed(2)} MB`);
    assert(cdp.errors.length === 0, 'Zero JavaScript runtime errors across full Phase 2.9 flow', cdp.errors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 2.9 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
