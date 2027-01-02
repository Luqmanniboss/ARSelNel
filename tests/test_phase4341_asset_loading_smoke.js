/**
 * Phase 4.3.4.1 — Real Browser Asset Loading & Styled UI Smoke Test
 * Compares localhost vs public HTTPS URL (passed via ARSELNEL_HTTPS_URL env or CLI arg)
 * using real Chrome CDP Network, Console, document.styleSheets, computed styles & screenshots.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(ROOT, 'tests', 'screenshots', 'phase4341_evidence');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const HTTPS_BASE = process.argv[2] || process.env.ARSELNEL_HTTPS_URL || '';

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

async function inspectUrl(label, url, port, shotName) {
  const userDataDir = path.join(SHOT_DIR, `_cdp_profile_${port}`);
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  const proc = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    await sleep(250);
    try {
      const list = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }
  if (!wsUrl) { proc.kill(); throw new Error('Chrome CDP failed'); }

  const ws = new global.WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let msgId = 1;
  const pending = new Map();
  const responses = [];
  const failedReqs = [];
  const consoleErrors = [];
  const reqUrls = new Map();

  ws.onmessage = (evt) => {
    const m = JSON.parse(evt.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) rej(new Error(m.error.message));
      else res(m.result);
      return;
    }
    if (m.method === 'Network.requestWillBeSent') {
      reqUrls.set(m.params.requestId, m.params.request.url);
    }
    if (m.method === 'Network.responseReceived') {
      const r = m.params.response;
      responses.push({ url: r.url, status: r.status, mime: r.mimeType, type: m.params.type });
    }
    if (m.method === 'Network.loadingFailed') {
      failedReqs.push({ url: reqUrls.get(m.params.requestId) || m.params.requestId, err: m.params.errorText, type: m.params.type });
    }
    if (m.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(m.params.exceptionDetails?.text || 'exception');
    }
    if (m.method === 'Log.entryAdded' && m.params.entry?.level === 'error') {
      consoleErrors.push(m.params.entry.text);
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = msgId++;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });

  try {
    await send('Page.enable');
    await send('Network.enable');
    await send('Runtime.enable');
    await send('Log.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

    await send('Page.navigate', { url });
    for (let w = 0; w < 24; w++) {
      await sleep(500);
      try {
        const readyCheck = await send('Runtime.evaluate', {
          returnByValue: true,
          expression: `(() => {
            const ls = document.getElementById('loading-screen');
            const lsHidden = !ls || getComputedStyle(ls).display === 'none' || getComputedStyle(ls).opacity === '0' || ls.classList.contains('hidden');
            return Boolean(window.KotakARSELNEL && window.ARSELNEL_TV && lsHidden);
          })()`
        });
        if (readyCheck.result?.value === true) break;
      } catch (_) {}
    }
    await sleep(600);

    const domCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const sheets = Array.from(document.styleSheets).map((s) => {
          let rules = -1;
          try { rules = s.cssRules ? s.cssRules.length : 0; } catch (_) { rules = -2; }
          return { href: s.href, rules };
        });
        const bodyCs = getComputedStyle(document.body);
        const topHud = document.querySelector('.ar-top-hud');
        const topHudPos = topHud ? getComputedStyle(topHud).position : 'missing';
        const multiBar = document.getElementById('ar-multi-panel-bar');
        const multiHidden = multiBar ? getComputedStyle(multiBar).display === 'none' : false;
        return {
          title: document.title,
          bodyBg: bodyCs.backgroundColor,
          bodyFont: bodyCs.fontFamily,
          topHudPos,
          multiHidden,
          hasKotak: Boolean(window.KotakARSELNEL),
          hasTV: Boolean(window.ARSELNEL_TV),
          hasNotes: Boolean(window.ARSELNEL_TV_NOTES),
          hasCells: Boolean(window.ARSELNEL_TV_CELLS),
          sheets
        };
      })()`
    });

    const shotRes = await send('Page.captureScreenshot', { format: 'png' });
    const shotPath = path.join(SHOT_DIR, shotName);
    fs.writeFileSync(shotPath, Buffer.from(shotRes.data, 'base64'));

    const val = domCheck.result?.value || {};
    const kotakCssRules = (val.sheets || []).find((s) => s.href && s.href.includes('kotak-arselnel.css'))?.rules || 0;
    const badRes = responses.filter((r) => {
      if (r.url.endsWith('/favicon.ico')) return false;
      const cleanPath = r.url.split('?')[0];
      if (r.status >= 400) return true;
      if (cleanPath.endsWith('.css') && !String(r.mime).includes('css')) return true;
      if (cleanPath.endsWith('.js') && String(r.mime).includes('html')) return true;
      return false;
    });
    const criticalFailed = failedReqs.filter((f) => !String(f.url).endsWith('/favicon.ico'));
    const styledOk = (val.topHudPos === 'absolute' || val.topHudPos === 'fixed')
      && val.bodyBg === 'rgb(3, 7, 18)'
      && kotakCssRules >= 1000
      && val.multiHidden === true
      && val.hasKotak && val.hasTV && val.hasNotes && val.hasCells
      && badRes.length === 0
      && criticalFailed.length === 0;

    console.log(`\n=== ${label} (${url}) ===`);
    console.log('DOM:', JSON.stringify({
      title: val.title,
      bodyBg: val.bodyBg,
      topHudPos: val.topHudPos,
      multiHidden: val.multiHidden,
      hasKotak: val.hasKotak,
      hasTV: val.hasTV,
      hasNotes: val.hasNotes,
      hasCells: val.hasCells,
      kotakCssRules,
      totalResponses: responses.length
    }));
    console.log('Bad/Mismatched HTTP responses:', JSON.stringify(badRes, null, 2));
    console.log('Failed Network requests:', JSON.stringify(criticalFailed, null, 2));
    console.log('Console/Runtime errors:', JSON.stringify(consoleErrors.slice(0, 10)));
    console.log('Screenshot:', shotPath);

    return {
      styledOk,
      badRes,
      failedReqs: criticalFailed,
      consoleErrors,
      val
    };
  } finally {
    ws.close();
    proc.kill();
    await sleep(300);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

(async () => {
  const localRes = await inspectUrl('LOCALHOST', 'http://127.0.0.1:3000/kotak_arselnel/code.html?ff_inspect=1', 9381, '01_localhost_styled.png');
  let httpsRes = null;
  if (HTTPS_BASE) {
    httpsRes = await inspectUrl('PUBLIC_HTTPS', `${HTTPS_BASE}/kotak_arselnel/code.html?ff_inspect=1`, 9382, '02_https_preview.png');
  }
  const ok = localRes.styledOk && (!httpsRes || httpsRes.styledOk);
  console.log(`\nASSET LOADING SMOKE RESULT: ${ok ? 'PASS' : 'FAIL'} (local=${localRes.styledOk}, https=${httpsRes ? httpsRes.styledOk : 'N/A'})`);
  process.exit(ok ? 0 : 1);
})();
