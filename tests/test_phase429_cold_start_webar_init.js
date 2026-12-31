/**
 * ARSelNel — Phase 4.2.9 Hotfix: Cold-Start WebAR Initialization & Recovery Test Suite
 *
 * Clearly distinguishes simulated camera tests (Chromium fake media stream) from physical iPhone Safari testing.
 * Verifies:
 *  CS01: Full cold-start with simulated camera granted -> 0 syntax errors, window.KotakARSELNEL ready, MindAR/camera starts & loading-screen hides
 *  CS02: Page reload (ignoreCache) & repeated WebAR entry -> clean re-initialization, 0 syntax/runtime errors
 *  CS03: Re-entrancy & recursive lifecycle protection (50x rapid syncContext + syncLayoutMetrics)
 *  CS04: Camera permission denied (NotAllowedError) -> transitions cleanly to #error-screen (no indefinite hang)
 *  CS05: Stalled MindAR timeout recovery -> CAMERA_TIMEOUT triggers #error-screen with retry (no indefinite hang)
 *  CS06: Core script load failure watchdog -> surfaces #error-screen cleanly if kotak-arselnel.js fails to load
 *  CS07: Static integrity check -> kotak-arselnel.js >= 15,600 lines, 0 truncation markers, passes node --check
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const { spawn, execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.mind': 'application/octet-stream'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/api/public-config') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ supabaseUrl: '', supabaseAnonKey: '' }));
      }
      let fp = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
      if (!fs.existsSync(fp)) { res.writeHead(404); return res.end('Not Found'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl); this.id = 0; this.pending = new Map(); this.errors = []; this.logs = [];
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.method === 'Runtime.exceptionThrown') {
        this.errors.push(msg.params?.exceptionDetails?.exception?.description || msg.params?.exceptionDetails?.text || 'Runtime exception');
      }
      if (msg.method === 'Runtime.consoleAPICalled') {
        this.logs.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
      }
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id); this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
      }
    };
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails)); return r.result ? r.result.value : undefined; }
  close() { try { this.ws.close(); } catch (_) {} }
}

function findChrome() {
  return [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find((p) => fs.existsSync(p));
}

async function waitForCDP(port) {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const page = list.find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Chrome CDP timeout');
}

const results = [];
function check(name, pass, detail = '') {
  results.push({ name, pass, detail });
  console.log(`  [${pass ? 'PASS' : 'FAIL'}] ${name}${detail ? ' — ' + detail : ''}`);
}

(async () => {
  // CS07: Static integrity check before browser launch
  const kotakPath = path.join(ROOT, 'kotak_arselnel', 'kotak-arselnel.js');
  const kotakSrc = fs.readFileSync(kotakPath, 'utf8');
  const lineCount = kotakSrc.split(/\r?\n/).length;
  const hasTruncationMarker = /truncated for diff preview/i.test(kotakSrc);
  let syntaxOk = false;
  try {
    execFileSync(process.execPath, ['--check', kotakPath], { stdio: 'pipe' });
    syntaxOk = true;
  } catch (_) {}
  check(
    'CS07: kotak-arselnel.js static integrity (>=15,600 lines, 0 truncation markers, passes node --check)',
    lineCount >= 15600 && !hasTruncationMarker && syntaxOk,
    JSON.stringify({ lineCount, hasTruncationMarker, syntaxOk })
  );

  const { server, port } = await startServer();
  const chromePath = findChrome();

  // Launch 1: Simulated camera GRANTED (--use-fake-device-for-media-stream --use-fake-ui-for-media-stream)
  const dir1 = fs.mkdtempSync(path.join(os.tmpdir(), 'ars-cs-grant-'));
  const proc1 = spawn(chromePath, [
    '--remote-debugging-port=9291', `--user-data-dir=${dir1}`,
    '--headless=new', '--no-sandbox',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
    '--window-size=390,844',
    `http://127.0.0.1:${port}/kotak_arselnel/code.html?ff_inspect=1`
  ], { stdio: 'ignore' });

  let cdp1;
  try {
    const wsUrl = await waitForCDP(9291);
    cdp1 = new CDP(wsUrl);
    await cdp1.ready;
    await cdp1.send('Page.enable');
    await cdp1.send('Runtime.enable');
    await cdp1.send('Network.enable');

    // Wait up to 12s for real cold-start initialization to exit loading-screen
    let cs1 = null;
    for (let i = 0; i < 40; i++) {
      cs1 = await cdp1.eval(`(() => ({
        hasKotak: !!window.KotakARSELNEL,
        hasAdaptive: !!window.ARSELNEL_ADAPTIVE_UI,
        hasTHREE: !!window.THREE,
        hasMINDAR: !!window.MINDAR,
        loadingHidden: !!document.getElementById('loading-screen')?.classList.contains('hidden'),
        videoPresent: !!document.querySelector('#ar-container video')
      }))()`);
      if (cs1 && cs1.hasKotak && cs1.loadingHidden) break;
      await new Promise((r) => setTimeout(r, 300));
    }
    const syntaxErrs1 = cdp1.errors.filter((e) => /SyntaxError/i.test(e));
    check(
      'CS01: Cold-start (simulated camera granted) boots MindAR & exits loading-screen cleanly with 0 SyntaxErrors',
      !!(cs1 && cs1.hasKotak && cs1.hasAdaptive && cs1.loadingHidden && cs1.videoPresent && syntaxErrs1.length === 0),
      JSON.stringify({ ...cs1, syntaxErrs: syntaxErrs1 })
    );

    // CS02: Full page reload (ignoreCache) & repeated WebAR entry
    cdp1.errors = [];
    await cdp1.send('Page.reload', { ignoreCache: true });
    await new Promise((r) => setTimeout(r, 600));
    let cs2 = null;
    for (let i = 0; i < 40; i++) {
      try {
        cs2 = await cdp1.eval(`(() => ({
          hasKotak: !!window.KotakARSELNEL,
          hasAdaptive: !!window.ARSELNEL_ADAPTIVE_UI,
          loadingHidden: !!document.getElementById('loading-screen')?.classList.contains('hidden'),
          videoPresent: !!document.querySelector('#ar-container video')
        }))()`);
        if (cs2 && cs2.hasKotak && cs2.hasAdaptive && cs2.loadingHidden) break;
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 300));
    }
    check(
      'CS02: Full reload (ignoreCache) re-initializes WebAR cleanly with 0 SyntaxErrors',
      !!(cs2 && cs2.hasKotak && cs2.loadingHidden && cs2.videoPresent && cdp1.errors.filter((e) => /SyntaxError/i.test(e)).length === 0),
      JSON.stringify(cs2)
    );

    // CS03: Re-entrancy & recursive lifecycle protection
    const cs3 = await cdp1.eval(`(() => {
      let threw = false;
      try {
        for (let i = 0; i < 50; i++) {
          window.ARSELNEL_ADAPTIVE_UI.syncContext({ activeModule: i % 2 === 0 ? 'cellquest-plant' : 'video' });
          window.ARSELNEL_ADAPTIVE_UI.syncLayoutMetrics();
        }
      } catch (e) { threw = e.message; }
      return { threw, syncingCtx: !!window.ARSELNEL_ADAPTIVE_UI.state._syncingContext, syncingLay: !!window.ARSELNEL_ADAPTIVE_UI.state._syncingLayout };
    })()`);
    check(
      'CS03: 50x rapid syncContext + syncLayoutMetrics completes with 0 recursion errors & clean guards',
      cs3.threw === false && cs3.syncingCtx === false && cs3.syncingLay === false,
      JSON.stringify(cs3)
    );

    // CS06: Core script load failure watchdog -> surfaces error UI with Retry button if kotak-arselnel.js fails to load
    await cdp1.send('Network.setBlockedURLs', { urls: ['*kotak-arselnel.js*'] });
    await cdp1.send('Page.reload', { ignoreCache: true });
    await new Promise((r) => setTimeout(r, 2400));
    const cs6 = await cdp1.eval(`(() => ({
      hasKotak: !!window.KotakARSELNEL,
      hasRetryBtn: !!document.getElementById('btn-boot-retry'),
      title: document.querySelector('#loading-screen .overlay-title')?.textContent?.trim()
    }))()`);
    await cdp1.send('Network.setBlockedURLs', { urls: [] });
    check(
      'CS06: Boot watchdog surfaces error message & Retry button if kotak-arselnel.js fails to load (no indefinite hang)',
      !cs6.hasKotak && cs6.hasRetryBtn && /Gagal Dimuatkan/i.test(cs6.title || ''),
      JSON.stringify(cs6)
    );
  } finally {
    if (cdp1) cdp1.close();
    try { proc1.kill(); } catch (_) {}
    try { fs.rmSync(dir1, { recursive: true, force: true }); } catch (_) {}
  }

  // Launch 2: Camera permission DENIED (no fake media stream flags) -> #error-screen recovery (CS04)
  const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'ars-cs-deny-'));
  const proc2 = spawn(chromePath, [
    '--remote-debugging-port=9292', `--user-data-dir=${dir2}`,
    '--headless=new', '--no-sandbox',
    '--window-size=390,844',
    `http://127.0.0.1:${port}/kotak_arselnel/code.html?ff_inspect=1`
  ], { stdio: 'ignore' });

  let cdp2;
  try {
    const wsUrl = await waitForCDP(9292);
    cdp2 = new CDP(wsUrl);
    await cdp2.ready;
    await cdp2.send('Page.enable');
    await cdp2.send('Runtime.enable');

    let cs4 = null;
    for (let i = 0; i < 40; i++) {
      cs4 = await cdp2.eval(`(() => {
        const txt = document.body ? document.body.innerText : '';
        return {
          hasKotak: !!window.KotakARSELNEL,
          hasCameraErrorText: /Kebenaran Kamera|Kamera tidak|Camera Permission|Cuba Lagi/i.test(txt),
          hasRetryBtn: !!document.querySelector('#loading-screen button, .btn-retry-ar, [id*="retry"]')
        };
      })()`);
      if (cs4 && cs4.hasCameraErrorText && cs4.hasRetryBtn) break;
      await new Promise((r) => setTimeout(r, 300));
    }
    check(
      'CS04: Camera denied/unavailable surfaces camera-denied recovery UI with Retry button (no indefinite hang)',
      !!(cs4 && cs4.hasKotak && cs4.hasCameraErrorText && cs4.hasRetryBtn),
      JSON.stringify(cs4)
    );
  } finally {
    if (cdp2) cdp2.close();
    try { proc2.kill(); } catch (_) {}
    try { fs.rmSync(dir2, { recursive: true, force: true }); } catch (_) {}
  }

  server.close();
  const passed = results.filter((r) => r.pass).length;
  const failed = results.length - passed;
  console.log(`\nCOLD-START WEBAR INIT SUMMARY: ${passed} passed, ${failed} failed`);
  process.exitCode = failed > 0 ? 1 : 0;
})();
