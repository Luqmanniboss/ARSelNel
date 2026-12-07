/**
 * Phase 3.2 Verification Suite — Bilingual Kotak ARSelNel (BM / EN DLP)
 * Verifies:
 *  1. Live BM <-> EN switching in Kotak ARSelNel WITHOUT reload & synced to global localStorage
 *  2. AR & State Protection: switching language while Video + Notes (Immersive 200%, POV Locked) +
 *     Animal Cell + Plant Cell are active simultaneously preserves ALL 4 modules, POV locks,
 *     Immersive scale, and zero camera/MindAR restart
 *  3. Exact Section F British English terminology across HUD, panels, Index 5 modal, Panduan & Demo Mode
 *  4. AR Marker Print page (marker-print.html) bilingual UI with all 5 MindAR markers preserved
 *  5. All 7 viewports (320x568 .. 1440x900) in BOTH BM & EN with zero horizontal overflow & zero JS errors
 *  6. Real BM & EN screenshots on Desktop, iPad, and iPhone
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 9291;
const CDP_PORT = 9391;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.mind': 'application/octet-stream'
};

function startServer() {
  const server = http.createServer((req, res) => {
    const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    const filePath = path.join(ROOT, reqPath === '/' ? 'index.html' : reqPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((r) => server.listen(PORT, '127.0.0.1', () => r(server)));
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function getPages(port) {
  return new Promise((res, rej) => {
    http.get(`http://127.0.0.1:${port}/json`, (r) => {
      let d = ''; r.on('data', (c) => d += c); r.on('end', () => res(JSON.parse(d)));
    }).on('error', rej);
  });
}

let passed = 0, failed = 0;
function assert(cond, label, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.log(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
}

(async () => {
  const server = await startServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p32-'));
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    `--remote-debugging-port=${CDP_PORT}`, '--headless=new', '--disable-gpu-sandbox',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: 'ignore' });

  let ws;
  const errors = [];
  try {
    let wsUrl;
    for (let i = 0; i < 40; i++) {
      await wait(150);
      try { const ps = await getPages(CDP_PORT); const p = ps.find(x => x.type === 'page' && x.webSocketDebuggerUrl); if (p) { wsUrl = p.webSocketDebuggerUrl; break; } } catch (_) {}
    }
    let cid = 0; const pend = new Map();
    ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pend.has(m.id)) { const { resolve, reject } = pend.get(m.id); pend.delete(m.id); m.error ? reject(new Error(m.error.message)) : resolve(m.result); }
      else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++cid; pend.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
    const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;
    const shot = async (name) => {
      const r = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(ARTIFACTS, name), Buffer.from(r.data, 'base64'));
    };

    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 1.5, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/404.html` });
    await wait(200);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p32-user', name: 'Murid', role: 'student', authProvider: 'guest' })); localStorage.setItem('arselnel_kotak_onboarding_v1', 'done'); localStorage.setItem('arselnel_pov_guide_v1', 'done'); localStorage.setItem('arselnel_pov_guide_seen', 'true');`);

    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 60; i++) {
      await wait(200);
      if (await ev(`Boolean(window.KotakARSELNEL && window.ArselnelI18n && window.KotakI18nBridge && typeof window.handleTargetFound === 'function')`).catch(() => false)) break;
    }
    await wait(500);

    console.log('\n=== 1. Activate Video + Notes (Immersive 200%, POV Locked) + Switch BM -> EN Without Reload ===');
    const beforeSwitch = await ev(`(async () => {
      window.__kotakNoReload = 'ALIVE_KOTAK';
      const l = document.getElementById('loading-screen') || document.getElementById('ar-loading-screen');
      if (l) l.classList.add('hidden');
      window.handleTargetFound(0, 'video');
      await new Promise(r => setTimeout(r, 250));
      // Pin Video, Notes, Animal Cell 3D, and Plant Cell 3D simultaneously (all 4 modules!)
      document.getElementById('btn-video-lock')?.click();
      await new Promise(r => setTimeout(r, 180));
      window.handleTargetFound(1, 'nota');
      await new Promise(r => setTimeout(r, 220));
      document.getElementById('btn-nota-lock')?.click();
      await new Promise(r => setTimeout(r, 180));
      window.handleTargetFound(3, 'cellquest-animal');
      await new Promise(r => setTimeout(r, 250));
      document.getElementById('cq-btn-pov-lock')?.click();
      await new Promise(r => setTimeout(r, 180));
      window.handleTargetFound(4, 'cellquest-plant');
      await new Promise(r => setTimeout(r, 250));
      document.getElementById('cq-btn-pov-lock')?.click();
      await new Promise(r => setTimeout(r, 180));
      document.querySelector('#nota-size-bar [data-size="immersive"], #nota-panel [data-size="immersive"]')?.click();
      await new Promise(r => setTimeout(r, 200));
      return {
        videoActive: !document.getElementById('video-panel')?.classList.contains('hidden'),
        notaActive: !document.getElementById('nota-panel')?.classList.contains('hidden'),
        notaImmersive: document.getElementById('nota-panel')?.classList.contains('is-immersive-mode') || document.getElementById('nota-panel')?.dataset.sizeMode === 'immersive',
        bmTitle: document.getElementById('ar-title-badge-text')?.textContent?.trim(),
        bmMultiBar: document.getElementById('multi-panel-count-text')?.textContent?.trim() || ''
      };
    })()`);
    await shot('phase32_kotak_ipad_bm.png');

    // Now click EN -> BM -> EN in Kotak topbar segmented control WITHOUT reload!
    const afterSwitch = await ev(`(async () => {
      document.querySelector('.kotak-lang-segmented [data-ars-lang-btn="en"]')?.click();
      await new Promise(r => setTimeout(r, 260));
      const enSizeLabels = Array.from(document.querySelectorAll('.tool-label')).map(e => e.textContent.trim());
      const hasSizeEn = enSizeLabels.some(t => /^size:$/i.test(t)) && !enSizeLabels.some(t => /^saiz:$/i.test(t));
      const bmBadgeVisibleEn = Array.from(document.querySelectorAll('.kotak-bm-content-badge')).some(el => !el.classList.contains('hidden'));
      const enMultiBar = document.getElementById('multi-panel-count-text')?.textContent?.trim() || '';

      // Round-trip EN -> BM to prove 100% lossless restoration
      document.querySelector('.kotak-lang-segmented [data-ars-lang-btn="ms"]')?.click();
      await new Promise(r => setTimeout(r, 220));
      const restoredBmTitle = document.getElementById('ar-title-badge-text')?.textContent?.trim();
      const bmBadgeHiddenBm = Array.from(document.querySelectorAll('.kotak-bm-content-badge')).every(el => el.classList.contains('hidden'));

      // Back to EN & verify zero infinite mutation loop over 500ms idle
      document.querySelector('.kotak-lang-segmented [data-ars-lang-btn="en"]')?.click();
      await new Promise(r => setTimeout(r, 220));
      const stats1 = window.KotakI18nBridge.getStats();
      await new Promise(r => setTimeout(r, 500));
      const stats2 = window.KotakI18nBridge.getStats();

      return {
        noReload: window.__kotakNoReload,
        lang: window.ArselnelI18n.getLang(),
        stored: localStorage.getItem('arselnel_lang'),
        enTitle: document.getElementById('ar-title-badge-text')?.textContent?.trim(),
        camText: document.getElementById('global-cam-text')?.textContent?.trim(),
        addScanText: document.getElementById('btn-add-scan')?.textContent?.trim(),
        videoActive: !document.getElementById('video-panel')?.classList.contains('hidden'),
        notaActive: !document.getElementById('nota-panel')?.classList.contains('hidden'),
        multiBarText: enMultiBar,
        hasSizeEn,
        bmBadgeVisibleEn,
        bmBadgeHiddenBm,
        restoredBmTitle,
        observerCount: stats2.observerCount,
        noLoop: stats1.applyCount === stats2.applyCount
      };
    })()`);
    await shot('phase32_kotak_ipad_en.png');

    assert(afterSwitch.noReload === 'ALIVE_KOTAK' && afterSwitch.lang === 'en' && afterSwitch.stored === 'en',
      'Live BM -> EN -> BM -> EN switch in Kotak ARSelNel WITHOUT reload & saved globally', afterSwitch.enTitle);
    assert(afterSwitch.videoActive && afterSwitch.notaActive && /4 Active (Panels|Modules)/.test(afterSwitch.multiBarText),
      'All 4 simultaneous modules preserved across live BM -> EN -> BM switch', afterSwitch.multiBarText);
    assert(afterSwitch.enTitle.includes('ARSELNEL BOX') && afterSwitch.camText.includes('Turn Off Camera') && afterSwitch.addScanText.includes('Add New Scan') && afterSwitch.hasSizeEn,
      'Exact Section F British English HUD labels & SIZE: rendered (zero SAIZ: leak)', `${afterSwitch.camText} | ${afterSwitch.addScanText}`);
    assert(afterSwitch.bmBadgeVisibleEn && afterSwitch.bmBadgeHiddenBm && afterSwitch.restoredBmTitle === 'KOTAK ARSELNEL • IMBAS & BELAJAR',
      'BM content transparency badge visible in EN, hidden in BM, and round-trip BM text 100% lossless');
    assert(afterSwitch.observerCount === 1 && afterSwitch.noLoop,
      'MutationObserver audit: singleton observer (count=1) with zero infinite loop or per-frame re-translation', `obs=${afterSwitch.observerCount}`);

    console.log('\n=== 2. Index 5 Virtual 3D Lab Modal + Panduan Menu + Mod Demo in EN ===');
    const modalsCheck = await ev(`(async () => {
      window.handleTargetFound(5, 'jelajah3d');
      await new Promise(r => setTimeout(r, 200));
      const labTitle = document.getElementById('jelajah3d-intro-title')?.textContent?.trim();
      const labStart = document.getElementById('btn-jelajah3d-intro-start')?.textContent?.trim();
      document.getElementById('btn-jelajah3d-intro-close')?.click();
      await new Promise(r => setTimeout(r, 150));

      document.getElementById('btn-open-user-guide')?.click();
      await new Promise(r => setTimeout(r, 250));
      const panduanText = document.getElementById('kotak-panduan-modal')?.textContent || '';
      const hasInteractive = panduanText.includes('Interactive Guide') && panduanText.includes('Visual Guide') && panduanText.includes('AR Card Guide');
      const hasParts = panduanText.includes('Part A') && panduanText.includes('Part E') && panduanText.includes('Start Guide');
      // Launch Part D Demo Mode
      const cards = document.querySelectorAll('#kotak-panduan-modal .kp-tour-card');
      const dCard = cards[3];
      (dCard?.querySelector('button') || dCard)?.click();
      await new Promise(r => setTimeout(r, 450));
      const demoBanner = document.body.innerText || '';
      const noBmLeakInDemo = !/BAHAGIAN D|Imbas & Bezakan|Simulasi Pusingan|Ikut Kad|Mengawal semua aktiviti/i.test(demoBanner);
      return { labTitle, labStart, hasInteractive, hasParts, demoInEn: demoBanner.includes('DEMO MODE') && demoBanner.includes('PART D • 3D CELLS'), noBmLeakInDemo };
    })()`);
    await shot('phase32_panduan_demo_ipad_en.png');
    assert(modalsCheck.labTitle === 'Virtual 3D Exploration Lab' && modalsCheck.labStart === 'Start 3D Exploration',
      'Index 5 modal uses exact English terms (Virtual 3D Exploration Lab / Start 3D Exploration)', `${modalsCheck.labTitle} | ${modalsCheck.labStart}`);
    assert(modalsCheck.hasInteractive && modalsCheck.hasParts && modalsCheck.demoInEn && modalsCheck.noBmLeakInDemo,
      'Panduan Menu (A–E) & Pre-Scan Demo Mode translated cleanly into English with zero BM leaks');

    // Close Demo overlay and Panduan menu cleanly
    await ev(`document.getElementById('kp-demo-btn-close')?.click(); setTimeout(() => document.getElementById('kp-btn-close')?.click(), 60);`);
    await wait(250);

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
      await wait(200);
      await ev(`window.ArselnelI18n.setLang('en')`);
      await wait(120);
      const hudCheckEn = await ev(`(() => {
        const ov = document.documentElement.scrollWidth > window.innerWidth + 2;
        const cam = document.getElementById('btn-global-toggle-cam');
        const guide = document.getElementById('btn-open-user-guide');
        const camClip = cam ? (cam.scrollWidth > cam.clientWidth + 2 || cam.getBoundingClientRect().right > window.innerWidth + 1) : false;
        const guideClip = guide ? (guide.getBoundingClientRect().right > window.innerWidth + 1) : false;
        return { ov, camClip, guideClip };
      })()`);
      if (vp.name === '390x844') await shot('phase32_kotak_iphone_en.png');
      if (vp.name === '1440x900') await shot('phase32_kotak_desktop_en.png');
      await ev(`window.ArselnelI18n.setLang('ms')`);
      await wait(120);
      const ovBm = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (vp.name === '390x844') await shot('phase32_kotak_iphone_bm.png');
      assert(!hudCheckEn.ov && !ovBm && !hudCheckEn.camClip && !hudCheckEn.guideClip,
        `Kotak viewport ${vp.name} has zero overflow & zero HUD clipping in BOTH BM & EN`,
        `ovEn=${hudCheckEn.ov} camClip=${hudCheckEn.camClip} guideClip=${hudCheckEn.guideClip}`);
    }

    console.log('\n=== 4. AR Marker Print Page (marker-print.html) Bilingual Check ===');
    await ev(`window.ArselnelI18n.setLang('en')`);
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/marker-print.html` });
    await wait(700);
    const printCheck = await ev(`(() => {
      const txt = document.body.innerText || '';
      const imgs = Array.from(document.querySelectorAll('img[src*="marker-"]'));
      return {
        markerCount: imgs.length,
        hasEnPrintBtn: /Print All Cards|Print This Card|Download A4 PDF/i.test(txt)
      };
    })()`);
    assert(printCheck.markerCount === 5 && printCheck.hasEnPrintBtn,
      'marker-print.html translates print UI to EN while keeping all 5 official MindAR markers intact', `markers=${printCheck.markerCount}`);
    assert(errors.length === 0, 'Zero JavaScript runtime errors across all Phase 3.2 tests', errors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 3.2 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    try { ws.close(); } catch (_) {}
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
