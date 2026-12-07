/**
 * ARSelNel Phase 3.4 — Automated Verification Suite
 * Bilingual Learning Modules: Hab Permainan, 4 Science Games, Kuiz Interaktif,
 * Nota Pembelajaran, Perpustakaan Video, and SelBot AI (BM / EN DLP).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 9345;
const CDP_PORT = 9346;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const selbotHandler = require(path.join(ROOT, 'api', 'selbot', 'chat.js'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

let selbotPostCalls = 0;

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      if (req.url && req.url.startsWith('/api/selbot/chat')) {
        if (req.method === 'POST') selbotPostCalls++;
        return selbotHandler(req, res);
      }
      let cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/') cleanUrl = '/hab_permainan/code.html';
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
  const userDataDir = path.join(ROOT, '.tmp_phase34_profile');
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--no-sandbox',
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

    // Seed student guest session
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await wait(300);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p34-student', name: 'Aina Sofea', nickname: 'Aina', role: 'student', authProvider: 'guest' }));`);

    // 1. Hab Permainan (Desktop EN + BM)
    console.log('\n=== 1. Hab Permainan & 4 Science Games ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/hab_permainan/code.html` });
    await wait(1400);
    const hubCheck = await ev(`(async () => {
      window.__noReload = 'ALIVE';
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 200));
      const txt = document.body.innerText || '';
      const rawKey = /\\b(games|quiz|learn|selbot)\\.[a-z_]+\\b/.test(txt);
      return {
        noReload: window.__noReload === 'ALIVE',
        hasCardsEn: txt.includes('ARSelNel Science Campus Adventure') && txt.includes('Choose a Quiz Game') && txt.includes('Label the Organelles') && txt.includes('Science Lab Mission') && txt.includes('Young Scientist Quiz'),
        rawKey,
        obs: window.Phase34I18nBridge ? window.Phase34I18nBridge.getStats().observerCount : -1
      };
    })()`);
    await shot('phase34_hab_permainan_desktop_en.png');
    assert(hubCheck.noReload && hubCheck.hasCardsEn && !hubCheck.rawKey && hubCheck.obs === 1,
      'Hab Permainan switches BM -> EN without reload, translates all game cards, zero raw keys, singleton observer');

    // 2–5. All 4 Science Games (live BM <-> EN without reload)
    const gamePages = [
      { url: '/games/labelkan-organel.html', name: 'Labelkan Organel', expectEn: /Label the Organelles|Nucleus|Animal Cell|Plant Cell/i },
      { url: '/games/klasifikasi-sel.html', name: 'Klasifikasi Sel', expectEn: /Animal Cell|Plant Cell|Cell|Score|Time/i },
      { url: '/games/organisasi-kehidupan.html', name: 'Organisasi Kehidupan', expectEn: /Organisation of Life|Tissue|Organ|System|Organism/i },
      { url: '/games/misi-makmal-sains.html', name: 'Misi Makmal Sains', expectEn: /Science Lab Mission|Score|Lives|Time/i }
    ];
    for (const gp of gamePages) {
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${gp.url}` });
      await wait(600);
      const r = await ev(`(async () => {
        window.__gAlive = true;
        window.ArselnelI18n.setLang('en');
        await new Promise(r => setTimeout(r, 180));
        const txtEn = document.body.innerText || '';
        window.ArselnelI18n.setLang('ms');
        await new Promise(r => setTimeout(r, 150));
        window.ArselnelI18n.setLang('en');
        await new Promise(r => setTimeout(r, 150));
        return { alive: window.__gAlive === true, txtEn };
      })()`);
      assert(r.alive && gp.expectEn.test(r.txtEn), `${gp.name} translates live BM <-> EN without reload`);
    }

    // 6. Kuiz Interaktif
    console.log('\n=== 2. Kuiz Interaktif ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kuiz_interaktif/code.html` });
    await wait(700);
    const quizCheck = await ev(`(async () => {
      window.__qAlive = true;
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 220));
      const txt = document.body.innerText || '';
      const rawKey = /\\b(quiz|games|learn|selbot)\\.[a-z_]+\\b/.test(txt);
      return { alive: window.__qAlive === true, hasEn: /Interactive Quiz|Young Scientist Quiz|Start Quiz|Score|Question/i.test(txt), rawKey };
    })()`);
    assert(quizCheck.alive && quizCheck.hasEn && !quizCheck.rawKey,
      'Kuiz Interaktif translates live BM <-> EN without reload and zero raw keys');

    // 7 & 8. Nota Pembelajaran & Perpustakaan Video (BM Content badge + notice in EN, hidden in BM)
    console.log('\n=== 3. Nota Pembelajaran & Perpustakaan Video (Honest BM Content Badge) ===');
    for (const lp of [
      { url: '/nota_pembelajaran/code.html', name: 'Nota Pembelajaran', shotEn: 'phase34_nota_desktop_en.png' },
      { url: '/perpustakaan_video/code.html', name: 'Perpustakaan Video', shotEn: 'phase34_video_desktop_en.png' }
    ]) {
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${lp.url}` });
      await wait(1400);
      const r = await ev(`(async () => {
        window.ArselnelI18n.setLang('en');
        await new Promise(r => setTimeout(r, 200));
        const banner = document.getElementById('p34-bm-content-notice');
        const visEn = !!banner && banner.style.display !== 'none' && banner.textContent.includes('BM Content') && banner.textContent.includes('This learning material is currently available in Malay.');
        const txtEn = document.body.innerText || '';
        window.ArselnelI18n.setLang('ms');
        await new Promise(r => setTimeout(r, 150));
        const hiddenBm = !!banner && banner.style.display === 'none';
        window.ArselnelI18n.setLang('en');
        await new Promise(r => setTimeout(r, 150));
        return { visEn, hiddenBm, hasChapterEn: /Chapter 1|Chapter 2|Learning Notes|Learning Videos|Video Library/i.test(txtEn) };
      })()`);
      await shot(lp.shotEn);
      assert(r.visEn && r.hiddenBm && r.hasChapterEn,
        `${lp.name}: translates UI + shows honest BM Content badge in EN & hides in BM`, JSON.stringify(r));
    }

    // 9. SelBot AI (UI + Unsent Input + Chat History Protection + Zero Extra API Calls + Backend BM/EN + Override)
    console.log('\n=== 4. SelBot AI Bilingual Support & Conversation Protection ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/selbot_ai/code.html` });
    await wait(800);
    const callsBeforeSwitch = selbotPostCalls;
    const selbotUi = await ev(`(async () => {
      const inp = document.getElementById('chat-input');
      if (inp) inp.value = 'Unsent draft about chloroplast';
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 200));
      const phEn = inp ? inp.getAttribute('placeholder') : '';
      const draftKept = inp ? inp.value === 'Unsent draft about chloroplast' : false;
      window.ArselnelI18n.setLang('ms');
      await new Promise(r => setTimeout(r, 150));
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 150));
      const draftKeptAfter = inp ? inp.value === 'Unsent draft about chloroplast' : false;
      return { phEn, draftKept, draftKeptAfter };
    })()`);
    await shot('phase34_selbot_desktop_en.png');
    assert(selbotUi.draftKept && selbotUi.draftKeptAfter && selbotPostCalls === callsBeforeSwitch,
      'SelBot AI preserves unsent input & makes ZERO extra API calls on BM <-> EN switch', `postCalls=${selbotPostCalls - callsBeforeSwitch}`);

    // Test SelBot backend handler directly (EN DLP, BM KSSM, and explicit language override)
    const callSelbotApi = (payload) => new Promise((resolve, reject) => {
      const data = JSON.stringify(payload);
      const req = http.request({
        hostname: '127.0.0.1', port: PORT, path: '/api/selbot/chat', method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
      }, (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => resolve(JSON.parse(body)));
      });
      req.on('error', reject);
      req.write(data);
      req.end();
    });
    const resEn = await callSelbotApi({ message: 'What is the function of the nucleus?', language: 'en' });
    const resMs = await callSelbotApi({ message: 'Apakah fungsi nukleus?', language: 'ms' });
    const resOverrideMs = await callSelbotApi({ message: 'Terangkan fungsi nukleus dalam Bahasa Melayu', language: 'en' });
    const resOverrideEn = await callSelbotApi({ message: 'Explain the function of nucleus in English', language: 'ms' });
    assert(/control centre of the cell/i.test(resEn.reply || ''), 'SelBot backend replies in British English DLP when language=en');
    assert(/pusat kawalan/i.test(resMs.reply || ''), 'SelBot backend replies in Bahasa Melayu when language=ms');
    assert(/pusat kawalan/i.test(resOverrideMs.reply || '') && /control centre of the cell/i.test(resOverrideEn.reply || ''),
      'SelBot backend respects explicit student language override BOTH ways (BM-in-EN & EN-in-BM)');

    // 10. 7-Viewport Responsive Matrix (iPad + iPhone + Small Mobile)
    console.log('\n=== 5. Responsive Matrix Across All 7 Viewports (BM & EN) ===');
    const viewports = [
      { name: '320x568', w: 320, h: 568, mobile: true },
      { name: '375x667', w: 375, h: 667, mobile: true },
      { name: '390x844', w: 390, h: 844, mobile: true },
      { name: '430x932', w: 430, h: 932, mobile: true },
      { name: '768x1024', w: 768, h: 1024, mobile: true },
      { name: '1180x820', w: 1180, h: 820, mobile: true },
      { name: '1440x900', w: 1440, h: 900, mobile: false }
    ];
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/hab_permainan/code.html` });
    await wait(600);
    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: vp.mobile ? 2 : 1, mobile: vp.mobile });
      await wait(140);
      await ev(`window.ArselnelI18n.setLang('en')`);
      await wait(120);
      const ovEn = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (vp.name === '1180x820') await shot('phase34_hab_ipad_en.png');
      if (vp.name === '390x844') await shot('phase34_hab_iphone_en.png');
      await ev(`window.ArselnelI18n.setLang('ms')`);
      await wait(120);
      const ovBm = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (vp.name === '390x844') await shot('phase34_hab_iphone_bm.png');
      assert(!ovEn && !ovBm, `Phase 3.4 viewport ${vp.name} has zero horizontal overflow in BOTH BM & EN`);
    }

    assert(errors.length === 0, 'Zero JavaScript runtime errors across all Phase 3.4 tests', errors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 3.4 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    try { ws.close(); } catch (_) {}
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
