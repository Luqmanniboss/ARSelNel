/**
 * ARSelNel Phase 5.2.1 — Final Asset Cleanup & Non-Destructive 3D Optimisation Verification Suite
 *
 * Covers:
 *  - TC01: All 9 legacy PNGs removed & all 9 WebP replacements intact; original GLBs untouched
 *  - TC02: Candidate A & B GLBs exist outside production dir with valid glTF 2.0 headers & all 5 scientific meshes preserved
 *  - TC03: Asset reference integrity & 0 broken images across Dashboard, CellQuest, Nota, SelBot, Marker Print & Makmal 3D Maya
 *  - TC04: 7-viewport responsive check (320x568..1440x900) + Makmal 3D Maya membrane station screenshot
 *  - TC05: Kotak ARSelNel locked AR baseline (POV Lock, Reposition, Add New Scan, Camera Toggle, Living Cell) real hit-testing
 *  - TC06: Zero critical application JavaScript runtime errors
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = process.cwd();
const ARTIFACTS = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const CAND_DIR = path.join(ARTIFACTS, 'scratch', 'glb_candidates');
const PORT = 9356;
const CDP_PORT = 9256;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2'
};

let passed = 0, failed = 0;
function assert(cond, label, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.log(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const fp = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  } else { res.writeHead(404); res.end(); }
});

async function run() {
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const tmpProfile = path.join(ROOT, '.tmp_p521_verify');
  fs.rmSync(tmpProfile, { recursive: true, force: true });

  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new', '--disable-gpu-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl',
    `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${tmpProfile}`,
    '--no-first-run', '--no-default-browser-check', '--window-size=1440,900', 'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    await wait(250);
    try {
      const list = await new Promise((res, rej) => http.get(`http://127.0.0.1:${CDP_PORT}/json`, (resp) => { let d = ''; resp.on('data', c => d += c); resp.on('end', () => res(JSON.parse(d))); }).on('error', rej));
      const p = list.find((x) => x.type === 'page');
      if (p && p.webSocketDebuggerUrl) { wsUrl = p.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 1; const pending = new Map();
  const appErrors = [];
  let failedImgs = [];
  ws.addEventListener('message', (ev) => {
    const o = JSON.parse(ev.data);
    if (o.id && pending.has(o.id)) { pending.get(o.id)(o); pending.delete(o.id); }
    else if (o.method === 'Network.responseReceived') {
      if (o.params.response.status === 404 && /\.(png|webp|jpg|svg)/i.test(o.params.response.url)) {
        failedImgs.push(o.params.response.url);
      }
    } else if (o.method === 'Runtime.exceptionThrown') {
      const t = o.params?.exceptionDetails?.exception?.description || o.params?.exceptionDetails?.text || '';
      if (!/MindAR|getUserMedia|Permissions|NotAllowedError|supabase|Failed to fetch|ERR_CONNECTION/i.test(t)) appErrors.push(t.slice(0, 140));
    }
  });
  const send = (method, params = {}) => new Promise((r) => { const mid = id++; pending.set(mid, r); ws.send(JSON.stringify({ id: mid, method, params })); });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    if (r.result?.data && fs.existsSync(ARTIFACTS)) fs.writeFileSync(path.join(ARTIFACTS, name), Buffer.from(r.result.data, 'base64'));
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `try { localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p521-student', name: 'Aina Sofea', role: 'student', authProvider: 'guest' })); localStorage.setItem('arselnel_tour_completed_dashboard', '1'); } catch (_) {}`
  });

  try {
    // TC01: Legacy PNGs deleted, WebPs present, original GLBs untouched
    console.log('\n=== PART 1: Legacy Asset Cleanup & Original GLB Protection ===');
    const deletedPngs = [
      'assets/images/dashboardbg.png', 'assets/images/cellquestbg.png', 'assets/images/notabg.png',
      'assets/images/videobg.png', 'assets/images/tanyaaibg.png', 'assets/images/kuizbg.png',
      'assets/branding/arselnel-logo-horizontal.png', 'assets/branding/arselnel-icon-compact.png',
      'background/cute_robots_sidebar.png'
    ];
    const webps = deletedPngs.map((p) => p.replace(/\.png$/, '.webp'));
    const allDeleted = deletedPngs.every((p) => !fs.existsSync(path.join(ROOT, p)));
    const allWebpPresent = webps.every((w) => fs.existsSync(path.join(ROOT, w)));
    const origGlbSize = fs.statSync(path.join(ROOT, 'models/plasma_membrane_opt.glb')).size;
    assert(allDeleted && allWebpPresent && origGlbSize === 2423392,
      'TC01: All 9 legacy PNGs removed, all 9 WebP replacements intact & original plasma_membrane_opt.glb untouched',
      JSON.stringify({ allDeleted, allWebpPresent, origGlbSize }));

    // TC02: Candidate A & B GLBs valid glTF 2.0 outside production dir
    console.log('\n=== PART 2: GLB Candidate A & B Structural Validation ===');
    const inspectGlb = (fp) => {
      if (!fs.existsSync(fp)) return { ok: false };
      const buf = fs.readFileSync(fp);
      const magic = buf.toString('utf8', 0, 4);
      const jLen = buf.readUInt32LE(12);
      const gltf = JSON.parse(buf.slice(20, 20 + jLen).toString('utf8'));
      return { ok: magic === 'glTF' && (gltf.meshes || []).length === 5 && (gltf.materials || []).length === 5, meshes: (gltf.meshes || []).length, mats: (gltf.materials || []).length };
    };
    const vA = inspectGlb(path.join(CAND_DIR, 'plasma_membrane_candidate_A_high.glb'));
    const vB = inspectGlb(path.join(CAND_DIR, 'plasma_membrane_candidate_B_mobile.glb'));
    const notInProd = !fs.existsSync(path.join(ROOT, 'models/plasma_membrane_candidate_A_high.glb')) &&
                      !fs.existsSync(path.join(ROOT, 'models/plasma_membrane_candidate_B_mobile.glb'));
    assert(vA.ok && vB.ok && notInProd,
      'TC02: Candidate A & B are valid glTF 2.0 binary models outside production preserving all 5 scientific meshes & 5 PBR materials',
      JSON.stringify({ vA, vB, notInProd }));

    // TC03: Asset reference integrity (0 broken images / 0 404 image requests) across key pages + print page
    console.log('\n=== PART 3: Asset Reference Integrity, Branding & Print Compatibility ===');
    const checkPages = [
      '/halaman_utama/code.html', '/cellquest/code.html', '/nota_pembelajaran/code.html',
      '/selbot_ai/code.html', '/kotak_arselnel/marker-print.html', '/cellquest/adventure.html'
    ];
    let brokenTotal = 0;
    for (const u of checkPages) {
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${u}` });
      await wait(850);
      const b = await ev(`Array.from(document.querySelectorAll('img')).filter(i => i.offsetParent !== null && i.complete && i.naturalWidth === 0).length`);
      brokenTotal += (b || 0);
      if (u === '/cellquest/adventure.html') await shot('phase521_makmal_3d_maya.png');
    }
    assert(brokenTotal === 0 && failedImgs.length === 0,
      'TC03: Zero broken images & zero 404 image requests across Dashboard, CellQuest, Nota, SelBot, Marker Print & Makmal 3D Maya',
      JSON.stringify({ brokenTotal, failedImgs }));

    // TC04: 7 Viewports responsive check on Dashboard
    console.log('\n=== PART 4: 7-Viewport Responsive Verification ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/halaman_utama/code.html` });
    await wait(700);
    const vps = [[320,568,true],[375,667,true],[390,844,true],[430,932,true],[768,1024,true],[1180,820,false],[1440,900,false]];
    let vpOk = true;
    for (const [w, h, mob] of vps) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: mob });
      await wait(120);
      if (await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`)) vpOk = false;
    }
    assert(vpOk, 'TC04: All 7 standard ARSelNel viewports (320x568..1440x900) pass with 0 horizontal overflow');

    // TC05: Kotak ARSelNel Locked AR Baseline & Real HUD Hit-Testing
    console.log('\n=== PART 5: Kotak ARSelNel Locked AR Baseline & Hit Testing ===');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.THREE && typeof window.THREE.GLTFLoader === 'function' && window.CellQuestARController && window.handleTargetFound)`)) break;
      await wait(250);
    }
    await wait(700);
    await ev(`(() => {
      const e = document.getElementById('error-screen'); if (e) e.style.display = 'none';
      const l = document.getElementById('loading-screen'); if (l) l.style.display = 'none';
      const s = new THREE.Scene(), a = new THREE.Group(); s.add(a);
      const c = new THREE.PerspectiveCamera(45, 390/844, 0.05, 100); c.position.set(0, 0, 2.4);
      window.CellQuestARController.init(s, a, c, null);
      window.handleTargetFound(4, 'cellquest', 'plant'); window.CellQuestARController.loadModel('plant');
      window.handleTargetFound(3, 'cellquest', 'animal'); window.CellQuestARController.loadModel('animal');
    })()`);
    for (let i = 0; i < 60; i++) {
      if (await ev(`!!(window.ArLivingCellAnimator && window.CellQuestARController?.organelleInspector && window.CellQuestARController?.explodedControllers?.animal?.getState().attached)`)) break;
      await wait(250);
    }
    const kotak = await ev(`(() => {
      const ctrl = window.CellQuestARController;
      document.getElementById('cq-btn-pov').click();
      ctrl.enterOrganelleInspection('nucleus', 'animal');
      const lb = document.querySelector('[data-insp="livingBtn"]'); if (lb) lb.click();
      const livOn = !!(ctrl.livingAnimator && ctrl.livingAnimator.active);
      ctrl.exitOrganelleInspection();
      const hitAt = (id) => {
        const el = document.getElementById(id); if (!el) return false;
        const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) return false;
        const top = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2);
        return !!(top && (top === el || el.contains(top)));
      };
      return {
        povLocked: ctrl.cells.animal.spatialMode === 'POV_LOCKED',
        livOn,
        povHit: hitAt('cq-btn-pov'),
        dragHit: hitAt('cq-btn-drag'),
        addScanHit: hitAt('btn-add-scan'),
        camHit: hitAt('btn-global-toggle-cam') || hitAt('cq-btn-toggle-cam') || hitAt('btn-toggle-cam')
      };
    })()`);
    assert(kotak.povLocked && kotak.livOn && kotak.povHit && kotak.dragHit && kotak.addScanHit && kotak.camHit,
      'TC05: Kotak ARSelNel POV Lock, Living Cell, Reposition, Add New Scan & Camera Toggle pass real hit-testing',
      JSON.stringify(kotak));

    // TC06: Zero Critical JS Errors
    assert(appErrors.length === 0, 'TC06: Zero critical application JavaScript runtime errors across all Phase 5.2.1 checks', appErrors.join(' | '));
  } finally {
    ws.close(); chrome.kill(); server.close();
    await wait(400);
    try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch (_) {}
  }

  console.log('\n========================================');
  console.log(`PHASE 5.2.1 SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('========================================');
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => { console.error('Fatal Phase 5.2.1 Test Error:', err); process.exit(1); });
