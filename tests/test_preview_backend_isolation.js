/**
 * ARSelNel Immersive (feature/immersive-cell) — Pre-Push Backend Isolation Verification
 *
 * Verifies:
 *   1. Zero hardcoded production Supabase URLs or publishable keys in app/API code
 *   2. Fail-closed guard behavior on missing, invalid, or production env vars
 *   3. All 5 serverless API endpoints fail safely in Safe Demo Mode
 *   4. Real headless Chrome network monitor across core pages:
 *      - ZERO requests to kxjhlbudsiojpvzwqwva.supabase.co
 *      - Browser fetch() firewall blocks direct production Supabase attempts
 *      - Experimental Preview banner renders in BM and EN
 */

'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 4196;
const CDP_PORT = 9296;

let passed = 0;
let failed = 0;
function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    console.error(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`);
  }
}

function makeMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    writeHead(code, hdrs) { this.statusCode = code; Object.assign(this.headers, hdrs || {}); },
    status(code) { this.statusCode = code; return this; },
    json(obj) { this.body = obj; return this; },
    end(raw) {
      if (raw && !this.body) {
        try { this.body = JSON.parse(raw); } catch (_) { this.body = raw; }
      }
      return this;
    }
  };
  return res;
}

async function runUnitAndApiChecks() {
  console.log('\n=== PART 1: Static Secret Scan & Fail-Closed Guard ===');

  // 1. Scan active app/api files for hardcoded production URL or publishable key
  const filesToCheck = [
    'api/public-config.js',
    'api/admin/users.js',
    'api/selbot/chat.js',
    'api/slides/upload.js',
    'api/health.js',
    'assets/js/supabase-client.js',
    'assets/js/cms-content-adapter.js',
    'local-server.js'
  ];
  const leaked = [];
  for (const rel of filesToCheck) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (src.includes('https://kxjhlbudsiojpvzwqwva.supabase.co') || src.includes('sb_publishable_XDyf')) {
      leaked.push(rel);
    }
  }
  assert(leaked.length === 0, 'T01: Zero hardcoded production Supabase URLs or keys in app/API code', leaked.join(', '));

  // 2. Guard fail-closed tests
  const guard = require(path.join(ROOT, 'api', '_preview-guard.js'));
  const origEnv = { ...process.env };
  try {
    delete process.env.SUPABASE_STAGING_URL;
    delete process.env.SUPABASE_STAGING_ANON_KEY;
    process.env.SUPABASE_URL = 'https://kxjhlbudsiojpvzwqwva.supabase.co';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fakeprod';
    const c1 = guard.getStagingSupabaseConfig();
    assert(!c1.allowed && c1.demoMode, 'T02: Production SUPABASE_URL env var is completely ignored (fail-closed)');

    process.env.SUPABASE_STAGING_URL = 'https://kxjhlbudsiojpvzwqwva.supabase.co';
    process.env.SUPABASE_STAGING_ANON_KEY = 'sb_publishable_fakeprod';
    const c2 = guard.getStagingSupabaseConfig();
    assert(!c2.allowed && c2.demoMode && c2.reason.includes('BLOCKED'), 'T03: Production ref inside SUPABASE_STAGING_URL is strictly blocked');

    process.env.SUPABASE_STAGING_URL = 'http://not-valid';
    process.env.SUPABASE_STAGING_ANON_KEY = 'bad';
    const c3 = guard.getStagingSupabaseConfig();
    assert(!c3.allowed && c3.demoMode, 'T04: Invalid staging credentials fail closed into Safe Demo Mode');

    delete process.env.SUPABASE_STAGING_URL;
    delete process.env.SUPABASE_STAGING_ANON_KEY;

    // 3. Test all 5 serverless API endpoints directly
    const healthRes = makeMockRes();
    require(path.join(ROOT, 'api', 'health.js'))({ method: 'GET' }, healthRes);
    assert(healthRes.statusCode === 200 && healthRes.body.safeDemoMode === true && healthRes.body.productionBackendBlocked === true,
      'T05: /api/health reports experimental-preview & productionBackendBlocked');

    const cfgRes = makeMockRes();
    require(path.join(ROOT, 'api', 'public-config.js'))({ method: 'GET' }, cfgRes);
    assert(cfgRes.statusCode === 200 && cfgRes.body.configured === false && cfgRes.body.demoMode === true && !cfgRes.body.url,
      'T06: /api/public-config returns demoMode:true with zero URL/keys');

    const adminRes = makeMockRes();
    await require(path.join(ROOT, 'api', 'admin', 'users.js'))({ method: 'GET' }, adminRes);
    assert(adminRes.statusCode === 403 && adminRes.body.blocked === true,
      'T07: /api/admin/users fails closed with HTTP 403');

    const upRes = makeMockRes();
    await require(path.join(ROOT, 'api', 'slides', 'upload.js'))({ method: 'POST', body: {} }, upRes);
    assert(upRes.statusCode === 403 && upRes.body.blocked === true,
      'T08: /api/slides/upload fails closed with HTTP 403');

    const botGet = makeMockRes();
    await require(path.join(ROOT, 'api', 'selbot', 'chat.js'))({ method: 'GET' }, botGet);
    const botPost = makeMockRes();
    await require(path.join(ROOT, 'api', 'selbot', 'chat.js'))({ method: 'POST', body: { message: 'Apa itu nukleus?', lang: 'en' } }, botPost);
    assert(botGet.statusCode === 200 && botGet.body.cloudAiDisabled === true && botPost.statusCode === 200 && botPost.body.demoMode === true,
      'T09: /api/selbot/chat runs offline Safe Demo Mode with cloudAiDisabled:true');
  } finally {
    process.env = origEnv;
  }
}

async function runBrowserNetworkMonitor() {
  console.log('\n=== PART 2: Browser Network Firewall & Banner Verification ===');
  const serverProc = spawn(process.execPath, [path.join(ROOT, 'local-server.js')], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'ignore'
  });

  await new Promise((r) => setTimeout(r, 900));

  const userDataDir = path.join(ROOT, '.tmp_preview_iso_profile');
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--no-sandbox',
    '--window-size=1280,800',
    'about:blank'
  ], { stdio: 'ignore' });

  let ws;
  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      try {
        const list = await new Promise((resolve, reject) => {
          http.get(`http://127.0.0.1:${CDP_PORT}/json`, (res) => {
            let d = '';
            res.on('data', (c) => (d += c));
            res.on('end', () => resolve(JSON.parse(d)));
          }).on('error', reject);
        });
        const page = list.find((t) => t.type === 'page');
        if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!wsUrl) throw new Error('Chrome CDP unavailable');

    const WebSocket = global.WebSocket || require('ws');
    ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

    let msgId = 1;
    const pending = new Map();
    const prodRequests = [];
    const pageErrors = [];

    ws.onmessage = (ev) => {
      const m = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
      if (m.id && pending.has(m.id)) {
        const { resolve, reject } = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) reject(new Error(m.error.message)); else resolve(m.result);
      } else if (m.method === 'Network.requestWillBeSent') {
        const u = (m.params && m.params.request && m.params.request.url) || '';
        if (u.toLowerCase().includes('kxjhlbudsiojpvzwqwva')) prodRequests.push(u);
      } else if (m.method === 'Runtime.exceptionThrown') {
        pageErrors.push(m.params.exceptionDetails.text);
      }
    };

    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = msgId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const ev = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      return r.result ? r.result.value : undefined;
    };

    await send('Page.enable');
    await send('Network.enable');
    await send('Runtime.enable');

    // Seed Guest Demo session in localStorage & visit key pages
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await new Promise((r) => setTimeout(r, 1000));

    const loginCheck = await ev(`(async () => {
      let firewallBlocked = false;
      try {
        await fetch('https://kxjhlbudsiojpvzwqwva.supabase.co/rest/v1/profiles');
      } catch (e) {
        firewallBlocked = String(e.message || '').includes('BLOCKED');
      }
      const banner = document.getElementById('arselnel-preview-banner');
      const bannerTextBM = banner ? banner.innerText : '';
      if (window.ArselnelI18n && typeof window.ArselnelI18n.setLang === 'function') {
        await window.ArselnelI18n.setLang('en');
      } else {
        localStorage.setItem('arselnel_lang', 'en');
        window.dispatchEvent(new CustomEvent('arselnel:langchange', { detail: { lang: 'en' } }));
      }
      const bannerTextEN = banner ? banner.innerText : '';
      if (window.ArselnelI18n && typeof window.ArselnelI18n.setLang === 'function') {
        await window.ArselnelI18n.setLang('ms');
      } else {
        localStorage.setItem('arselnel_lang', 'ms');
      }
      localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'demo-guest', name: 'Tetamu Demo', nickname: 'Demo', role: 'student', authProvider: 'guest', isGuest: true }));
      return { firewallBlocked, hasBanner: !!banner, bannerTextBM, bannerTextEN, demoMode: window.ARSELNEL_SAFE_DEMO_MODE };
    })()`);

    assert(loginCheck.firewallBlocked, 'T10: Browser fetch() firewall blocks direct requests to Production Supabase');
    assert(loginCheck.hasBanner && loginCheck.bannerTextBM.includes('Experimental Preview') && loginCheck.bannerTextEN.includes('not saved to the main system'),
      'T11: Bilingual Experimental Preview banner renders in BM and EN');

    const pagesToVisit = [
      '/halaman_utama/code.html',
      '/kotak_arselnel/code.html',
      '/cellquest/code.html',
      '/nota_pembelajaran/code.html',
      '/kuiz_interaktif/code.html',
      '/selbot_ai/code.html'
    ];
    for (const p of pagesToVisit) {
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${p}` });
      await new Promise((r) => setTimeout(r, 800));
    }

    assert(prodRequests.length === 0, 'T12: ZERO network requests to Production Supabase across all 7 pages', `prodRequests=${prodRequests.length}`);
  } finally {
    try { if (ws) ws.close(); } catch (_) {}
    try { chrome.kill(); } catch (_) {}
    try { serverProc.kill(); } catch (_) {}
    await new Promise((r) => setTimeout(r, 400));
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

(async () => {
  await runUnitAndApiChecks();
  await runBrowserNetworkMonitor();
  console.log(`\n========================================`);
  console.log(`PREVIEW ISOLATION SUMMARY: ${passed} passed, ${failed} failed`);
  console.log(`========================================`);
  if (failed > 0) process.exit(1);
})();
