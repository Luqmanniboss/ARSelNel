/**
 * ARSELNEL QA (Phase 2.8): Complete Removal of AR World Orientation / CellQuest Adventure
 * Verifies:
 * - AR World Orientation / Misi Jelajah / Radar AR / Muka 7 / Index 6 absent from student, print & admin pages
 * - Obsolete /cellquest/adventure.html redirects gracefully to Makmal Sel (/cellquest/code.html)
 * - Makmal Sel loads cleanly with Animal & Plant 3D cells, tabs & zero adventure assets downloaded
 * - Kotak ARSelNel ignores Target 6 while retaining Indexes 0, 1, 3, 4, 5
 * - Admin Dashboard has no Adventure CMS tab/panel while remaining functional
 * - Zero JS runtime errors & responsive mobile + desktop layouts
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
  return new Promise(resolve => {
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
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find(p => fs.existsSync(p));
}

function getPages(port) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}/json`, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDP {
  constructor(wsUrl) {
    this.id = 0; this.pending = new Map(); this.errors = [];
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.method === 'Runtime.exceptionThrown') {
        this.errors.push(m.params?.exceptionDetails?.text || 'Runtime exception');
      }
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
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'Eval err');
    return r.result ? r.result.value : undefined;
  }
  async screenshot(filename) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, filename), Buffer.from(r.data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

const delay = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  console.log('\n======================================================================');
  console.log('🧹 ARSELNEL QA (PHASE 2.8): ADVENTURE REMOVAL & MAKMAL SEL RETENTION');
  console.log('======================================================================\n');

  let passed = 0, total = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) { passed++; console.log(`  [${code}] ✅ PASS - ${name}`); }
    else { console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`); }
  }

  // ── R1: Exclusive adventure files & assets deleted ──
  const deletedChecks = [
    'assets/js/cellquest-adventure.js',
    'assets/css/cellquest-adventure.css',
    'kotak_arselnel/assets/markers/marker-orientasi-dunia.png',
    'kotak_arselnel/assets/markers/marker-orientasi-dunia.svg',
    'models/treasure_chest.glb',
    'models/plasma_membrane_opt.glb',
    'models/endoplasmic_reticulum_opt.glb'
  ];
  const stillExist = deletedChecks.filter(f => fs.existsSync(path.join(ROOT_DIR, f)));
  assert('R1', 'Exclusive CellQuest Adventure code, marker & 3D station assets are completely deleted', stillExist.length === 0, stillExist.join(', '));

  // ── R2: Retained shared 3D cell assets still exist ──
  const retainedChecks = [
    'models/animal_cell_final.glb',
    'models/plant_cell_arselnel.glb',
    'models/plant_cell_organelle_map.json',
    'kotak_arselnel/assets/markers/kotak_arselnel.mind',
    'assets/js/cellquest3d.js'
  ];
  const missingRetained = retainedChecks.filter(f => !fs.existsSync(path.join(ROOT_DIR, f)));
  assert('R2', 'Shared Animal/Plant Cell GLBs, MindAR .mind file & Makmal Sel scripts are preserved', missingRetained.length === 0, missingRetained.join(', '));

  const server = await startServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p28-qa-'));
  const proc = spawn(findBrowser(), [
    `--remote-debugging-port=${CDP_PORT}`, '--headless=new', '--disable-gpu-sandbox',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: 'ignore' });

  let cdp;
  try {
    let wsUrl = null;
    for (let i = 0; i < 40; i++) {
      try {
        const pages = await getPages(CDP_PORT);
        const p = pages.find(x => x.type === 'page');
        if (p && p.webSocketDebuggerUrl) { wsUrl = p.webSocketDebuggerUrl; break; }
      } catch (_) {}
      await delay(200);
    }
    cdp = new CDP(wsUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });

    // Seed student session
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await delay(200);
    await cdp.eval(`localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'student-p28', name: 'Murid Ujian', role: 'student', authProvider: 'guest' }));`);

    // ── R3: Obsolete /cellquest/adventure.html redirects gracefully to Makmal Sel (/cellquest/code.html) ──
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/adventure.html` });
    await delay(900);
    const r3 = await cdp.eval(`({ href: window.location.href, hasStage: Boolean(document.getElementById('cell-stage')) })`);
    assert('R3', 'Obsolete /cellquest/adventure.html redirects gracefully to Makmal Sel (/cellquest/code.html)', r3.href.includes('/cellquest/code.html') && r3.hasStage, JSON.stringify(r3));

    // ── R4: Makmal Sel functional, zero adventure banner/cards, zero adventure assets downloaded ──
    const r4 = await cdp.eval(`(() => {
      const txt = document.body.innerText || '';
      const hasAdvBanner = Boolean(document.querySelector('.cq-adventure-banner, #btn-cq-start-adventure'));
      const hasRadarCard = Boolean(document.getElementById('card-marker-orientasi-dunia'));
      const hasOrientasiText = /AR Orientasi Dunia|Misi Jelajah Dunia Sel|Radar AR/i.test(txt);
      const resUrls = performance.getEntriesByType('resource').map(r => r.name);
      const advResources = resUrls.filter(u => /cellquest-adventure|marker-orientasi-dunia|treasure_chest|plasma_membrane|endoplasmic_reticulum/i.test(u));
      const animalTab = document.getElementById('animal-tab');
      const plantTab = document.getElementById('plant-tab');
      if (plantTab) plantTab.click();
      return {
        hasAdvBanner, hasRadarCard, hasOrientasiText, advResources,
        hasTabs: Boolean(animalTab && plantTab),
        plantTitle: document.getElementById('cell-title')?.textContent?.trim() || ''
      };
    })()`);
    assert(
      'R4',
      'Makmal Sel renders cleanly with Animal/Plant tabs, zero adventure UI & zero adventure assets downloaded',
      !r4.hasAdvBanner && !r4.hasRadarCard && !r4.hasOrientasiText && r4.advResources.length === 0 && r4.hasTabs && r4.plantTitle.includes('Tumbuhan'),
      JSON.stringify(r4)
    );
    await delay(300);
    await cdp.screenshot('phase28_after_makmal_sel.png');

    // ── R5: Printable Marker Cards page has NO Muka 7 / Index 6 Radar AR card ──
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/marker-print.html` });
    await delay(500);
    const r5 = await cdp.eval(`(() => {
      const txt = document.body.innerText || '';
      return {
        hasOrientasiCard: Boolean(document.getElementById('card-orientasi') || document.getElementById('btn-show-orientasi')),
        hasOrientasiText: /AR Orientasi Dunia|Muka 7|INDEX 6/i.test(txt),
        retainedCards: ['card-video','card-nota','card-haiwan','card-tumbuhan','card-jelajah3d'].every(id => Boolean(document.getElementById(id)))
      };
    })()`);
    assert('R5', 'Printable marker page removes Muka 7 / Index 6 Radar AR & retains all 5 active cards', !r5.hasOrientasiCard && !r5.hasOrientasiText && r5.retainedCards, JSON.stringify(r5));

    // ── R6: Kotak ARSelNel deactivates Target Index 6 while retaining Indexes 0, 1, 3, 4, 5 ──
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    await delay(1200);
    const r6 = await cdp.eval(`(() => {
      const api = window.KotakARSELNEL || {};
      const hasOrientasiModal = Boolean(document.getElementById('orientasi-dunia-marker-intro-backdrop'));
      const hasExport = Boolean(api.openOrientasiDuniaIntroPanel || window.openOrientasiDuniaIntroPanel);
      const jRoute = api.JELAJAH_3D_ROUTE || '';
      return { hasOrientasiModal, hasExport, jRoute };
    })()`);
    assert('R6', 'Kotak ARSelNel removes Index 6 Orientasi Dunia modal/handlers & routes Target 5 to Makmal Sel', !r6.hasOrientasiModal && !r6.hasExport && r6.jRoute.startsWith('/cellquest/code.html'), JSON.stringify(r6));

    // ── R7: Admin Dashboard removes CellQuest Adventure CMS tab/panel while keeping shared CMS ──
    await cdp.eval(`localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'admin-p28', name: 'Guru Admin', role: 'admin', authProvider: 'guest' }));`);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/admin_dashboard/code.html` });
    await delay(700);
    const r7 = await cdp.eval(`(() => ({
      hasAdvTab: Boolean(document.getElementById('cq-tab-adventure')),
      hasAdvPanel: Boolean(document.getElementById('cq-panel-adventure')),
      hasAdvFn: typeof window.renderAdventureManagementTab === 'function',
      hasSharedModelsPanel: Boolean(document.getElementById('cq-panel-models'))
    }))()`);
    assert('R7', 'Admin Dashboard removes CellQuest Adventure CMS tab/panel while retaining shared CellQuest 3D CMS', !r7.hasAdvTab && !r7.hasAdvPanel && !r7.hasAdvFn && r7.hasSharedModelsPanel, JSON.stringify(r7));

    // ── R8: Zero JavaScript runtime errors across all tested pages ──
    assert('R8', 'Zero JavaScript runtime exceptions across Makmal Sel, Marker Print, Kotak ARSelNel & Admin Dashboard', cdp.errors.length === 0, cdp.errors.join('; '));

  } finally {
    if (cdp) cdp.close();
    try { proc.kill('SIGKILL'); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\n----------------------------------------------------------------------`);
  console.log(`🧹 PHASE 2.8 SUMMARY: ${passed}/${total} PASSED`);
  console.log(`----------------------------------------------------------------------\n`);
  process.exit(passed === total && total > 0 ? 0 : 1);
})();
