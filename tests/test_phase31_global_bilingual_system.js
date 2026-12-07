/**
 * Phase 3.1 Verification Suite — ARSelNel Global Bilingual System (BM / EN DLP)
 * Verifies:
 *  1. Default language is Bahasa Melayu ('ms')
 *  2. Live BM <-> EN switching WITHOUT page reload (window.__noReloadToken preserved)
 *  3. Persistence across Page.reload() and cross-page navigation (Dashboard -> Settings -> Profile -> Login)
 *  4. Settings dropdown (#setting-language) syncs with topbar switcher & localStorage (arselnel_lang + arselnel_admin_lang)
 *  5. Brand names (ARSelNel, CellQuest, SelBot AI) & user display name preserved untouched
 *  6. Zero raw translation keys visible in DOM & graceful BM fallback for missing keys
 *  7. Zero horizontal overflow in BOTH BM & EN across all 7 required viewports:
 *     320x568, 375x667, 390x844, 430x932, 768x1024, 1180x820, 1440x900
 *  8. Captures real BM & EN screenshots on Desktop, iPad, and iPhone
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 9292;
const CDP_PORT = 9392;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json'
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
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p31-'));
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    `--remote-debugging-port=${CDP_PORT}`, '--headless=new', '--disable-gpu-sandbox',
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
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/404.html` });
    await wait(250);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p31-student', name: 'Aina Sofea', nickname: 'Aina', role: 'student', authProvider: 'guest' })); localStorage.setItem('arselnel_tour_v1_dashboard', JSON.stringify({ dismissed: true, completed: true }));`);

    console.log('\n=== 1. Default BM, Live Switch to EN Without Reload, Brand & User Protection ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/halaman_utama/code.html` });
    for (let i = 0; i < 40; i++) {
      await wait(200);
      if (await ev(`Boolean(document.getElementById('hero-title') && window.ArselnelI18n)`).catch(() => false)) break;
    }
    await wait(400);

    const bmCheck = await ev(`(() => {
      window.__noReloadToken = 'ALIVE_NO_RELOAD';
      return {
        lang: window.ArselnelI18n?.getLang(),
        htmlLang: document.documentElement.lang,
        heroTitle: document.getElementById('hero-title')?.textContent?.trim(),
        greeting: document.getElementById('ars-topbar-greeting')?.textContent?.trim(),
        stats: window.ArselnelI18n?.getStats()
      };
    })()`);
    await shot('phase31_dashboard_desktop_bm.png');
    assert(bmCheck.lang === 'ms' && bmCheck.htmlLang === 'ms' && bmCheck.heroTitle.includes('Struktur, Fungsi'),
      'Default language is Bahasa Melayu (ms)', `${bmCheck.stats.msKeys} MS keys / ${bmCheck.stats.enKeys} EN keys`);

    // Switch live to EN by clicking desktop segmented EN button
    const enSwitch = await ev(`(() => {
      document.querySelector('.ars-lang-segmented [data-ars-lang-btn="en"]')?.click();
      const bodyText = document.body.innerText || '';
      const rawKeyMatch = bodyText.match(/\\b(nav|dashboard|settings|profile|auth|common)\\.[a-z_]+\\b/);
      return {
        noReloadToken: window.__noReloadToken,
        lang: window.ArselnelI18n.getLang(),
        htmlLang: document.documentElement.lang,
        heroTitle: document.getElementById('hero-title')?.textContent?.trim(),
        greeting: document.getElementById('ars-topbar-greeting')?.textContent?.trim(),
        cellquestNav: document.querySelector('.ars-nav a[data-nav-id="cellquest"] span[data-i18n]')?.textContent?.trim(),
        notesNav: document.querySelector('.ars-nav a[data-nav-id="notes"] span[data-i18n]')?.textContent?.trim(),
        hasRawKey: !!rawKeyMatch,
        storedLang: localStorage.getItem('arselnel_lang'),
        storedAdminLang: localStorage.getItem('arselnel_admin_lang'),
        fallbackTest: window.ArselnelI18n.t('nonexistent.key', null, 'Fallback Aman')
      };
    })()`);
    await wait(200);
    await shot('phase31_dashboard_desktop_en.png');

    assert(enSwitch.noReloadToken === 'ALIVE_NO_RELOAD' && enSwitch.lang === 'en' && enSwitch.htmlLang === 'en',
      'Live switch BM -> EN completed WITHOUT page reload', `token=${enSwitch.noReloadToken}`);
    assert(enSwitch.heroTitle.includes('Cell Structure') && enSwitch.notesNav === 'Notes' && enSwitch.cellquestNav === 'CellQuest',
      'Dashboard & sidebar translated accurately while preserving CellQuest brand', enSwitch.heroTitle);
    assert(enSwitch.greeting === 'Hi, Aina!', 'Greeting translated while preserving user name untouched', enSwitch.greeting);
    assert(!enSwitch.hasRawKey && enSwitch.fallbackTest === 'Fallback Aman', 'Zero raw translation keys & safe fallback confirmed');
    assert(enSwitch.storedLang === 'en' && enSwitch.storedAdminLang === 'en', 'localStorage synced (arselnel_lang & arselnel_admin_lang)');

    console.log('\n=== 2. Persistence Across Reload & Navigation (Settings -> Profile -> Login) ===');
    await send('Page.reload', { ignoreCache: false });
    await wait(800);
    const afterReload = await ev(`({ lang: window.ArselnelI18n?.getLang(), heroTitle: document.getElementById('hero-title')?.textContent?.trim() })`);
    assert(afterReload.lang === 'en' && afterReload.heroTitle.includes('Cell Structure'),
      'English selection persists after full page refresh', afterReload.heroTitle);

    // Navigate to Settings (tetapan/code.html)
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/tetapan/code.html` });
    await wait(800);
    const settingsCheck = await ev(`({
      lang: window.ArselnelI18n?.getLang(),
      h1: document.querySelector('h1')?.textContent?.trim(),
      selVal: document.getElementById('setting-language')?.value
    })`);
    await shot('phase31_settings_desktop_en.png');
    assert(settingsCheck.lang === 'en' && settingsCheck.h1 === 'Settings' && settingsCheck.selVal === 'en',
      'Settings page persists EN and syncs #setting-language selector', `${settingsCheck.h1} (${settingsCheck.selVal})`);

    // Navigate to Profile (profil/code.html)
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/profil/code.html` });
    await wait(800);
    const profileCheck = await ev(`({ lang: window.ArselnelI18n?.getLang(), h1: document.querySelector('h1')?.textContent?.trim() })`);
    assert(profileCheck.lang === 'en' && profileCheck.h1 === 'My Profile', 'Profile page persists EN cleanly', profileCheck.h1);

    // Navigate to Login (auth/login.html)
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await wait(700);
    const loginCheck = await ev(`({
      lang: window.ArselnelI18n?.getLang(),
      emailLbl: document.getElementById('lbl-id')?.textContent?.trim(),
      loginBtn: document.getElementById('login-submit-text')?.textContent?.trim()
    })`);
    assert(loginCheck.lang === 'en' && loginCheck.emailLbl === 'Email Address' && loginCheck.loginBtn === 'Sign In',
      'Login page persists EN cleanly', `${loginCheck.emailLbl} / ${loginCheck.loginBtn}`);

    console.log('\n=== 3. Responsive Matrix Across All 7 Viewports (BOTH BM & EN) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/halaman_utama/code.html` });
    await wait(800);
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
      await wait(250);
      // Test EN
      await ev(`window.ArselnelI18n.setLang('en')`);
      await wait(150);
      const ovEn = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (vp.name === '390x844') await shot('phase31_dashboard_iphone_en.png');
      if (vp.name === '1180x820') await shot('phase31_dashboard_ipad_en.png');
      // Test BM
      await ev(`window.ArselnelI18n.setLang('ms')`);
      await wait(150);
      const ovBm = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (vp.name === '390x844') await shot('phase31_dashboard_iphone_bm.png');
      if (vp.name === '1180x820') await shot('phase31_dashboard_ipad_bm.png');

      assert(!ovEn && !ovBm, `Viewport ${vp.name} has zero horizontal overflow in BOTH BM & EN`);
    }

    assert(errors.length === 0, 'Zero JavaScript runtime errors across all Phase 3.1 tests', errors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 3.1 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    try { ws.close(); } catch (_) {}
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
