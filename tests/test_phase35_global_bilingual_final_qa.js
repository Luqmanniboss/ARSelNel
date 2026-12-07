/**
 * ARSelNel Phase 3.5 — Global Bilingual Final QA Suite
 * Tests Admin/Teacher Panel i18n two-way sync, live Guided Tour bilingual switching
 * without resetting step/spotlight, KSSM DLP Glossary, 7 viewports, and zero JS errors.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 9355;
const CDP_PORT = 9356;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/') cleanUrl = '/halaman_utama/code.html';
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
  const userDataDir = path.join(ROOT, '.tmp_phase35_profile');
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

    // Seed guest student + admin mock flags
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await wait(300);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p35-student', name: 'Aina Sofea', nickname: 'Aina', role: 'student', authProvider: 'guest' }));`);

    // 1. Live Bilingual Guided Tour Test (SelBot AI — step preserved without reset!)
    console.log('\n=== 1. Global Guided Tour Live Bilingual Switching (Step & Spotlight Preserved) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/selbot_ai/code.html` });
    await wait(900);
    const tourCheck = await ev(`(async () => {
      window.ArselnelI18n.setLang('ms');
      await new Promise(r => setTimeout(r, 150));
      window.ArselnelTour.startTour('ai', true);
      await new Promise(r => setTimeout(r, 200));
      document.getElementById('ars-tour-btn-next')?.click();
      await new Promise(r => setTimeout(r, 200));
      const counterBefore = document.getElementById('ars-tour-step-counter')?.textContent?.trim();
      const titleBm = document.getElementById('ars-tour-title')?.textContent?.trim();

      // Switch BM -> EN while tour is open on Step 2!
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 200));
      const counterAfter = document.getElementById('ars-tour-step-counter')?.textContent?.trim();
      const titleEn = document.getElementById('ars-tour-title')?.textContent?.trim();
      const descEn = document.getElementById('ars-tour-desc')?.textContent?.trim();
      const tipEn = document.getElementById('ars-tour-tip-text')?.textContent?.trim();
      const nextBtnEn = document.getElementById('ars-tour-btn-next')?.textContent?.trim();
      const chatPhEn = document.getElementById('chat-input')?.getAttribute('placeholder') || '';
      const portalCount = document.querySelectorAll('.ars-tour-portal').length;
      return { counterBefore, counterAfter, titleBm, titleEn, descEn, tipEn, nextBtnEn, chatPhEn, portalCount };
    })()`);
    await shot('phase35_guided_tour_desktop_en.png');
    assert(tourCheck.counterBefore === '2/6' && tourCheck.counterAfter === '2/6' && tourCheck.titleBm === 'Tindakan Pantas' && tourCheck.titleEn === 'Quick Actions' && /Ask SelBot/i.test(tourCheck.descEn) && /Young Scientist/i.test(tourCheck.tipEn) && /Next/i.test(tourCheck.nextBtnEn) && /Ask any Form 1 Science/i.test(tourCheck.chatPhEn) && tourCheck.portalCount === 1,
      'Guided Tour switches BM -> EN live (title, desc, tip, Next button) + SelBot placeholder without resetting step', `${tourCheck.titleEn} | ${tourCheck.nextBtnEn}`);

    // 2. Admin & Teacher Panel Two-Way i18n Sync (load admin-i18n.js cleanly in browser context)
    console.log('\n=== 2. Admin & Teacher Panel Two-Way Bilingual Sync ===');
    const adminCheck = await ev(`(async () => {
      if (!window.AdminI18n) {
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = '/assets/js/admin-i18n.js';
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
      }
      window.AdminI18n.init();
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 150));
      const adminLangEn = window.AdminI18n.getLanguage();
      const sampleEn = window.AdminI18n.t('nav_overview');
      window.AdminI18n.setLanguage('ms');
      await new Promise(r => setTimeout(r, 150));
      const globalLangMs = window.ArselnelI18n.getLang();
      const sampleMs = window.AdminI18n.t('nav_overview');
      window.ArselnelI18n.setLang('en');
      await new Promise(r => setTimeout(r, 150));
      return { adminLangEn, sampleEn, globalLangMs, sampleMs };
    })()`);
    assert(adminCheck.adminLangEn === 'en' && adminCheck.globalLangMs === 'ms' && /Dashboard|Overview/i.test(adminCheck.sampleEn) && /Papan Pemuka/i.test(adminCheck.sampleMs),
      'Admin & Teacher Panel syncs two-way with ArselnelI18n without reload', `${adminCheck.sampleMs} <-> ${adminCheck.sampleEn}`);

    // 3. Centralized KSSM DLP Glossary & SQL Proposal File Verification
    console.log('\n=== 3. KSSM DLP Glossary & Safe Additive SQL Proposal ===');
    const glossary = fs.readFileSync(path.join(ROOT, 'assets/js/i18n/kssm-dlp-glossary.js'), 'utf8');
    const sqlProposal = fs.readFileSync(path.join(ROOT, 'supabase/migrations/PROPOSAL_bilingual_cms_dlp_NOT_EXECUTED.sql'), 'utf8');
    assert(glossary.includes('Animal Cell') && glossary.includes('Unicellular Organism') && glossary.includes('Virtual 3D Exploration Lab'),
      'Centralized KSSM Form 1 Science DLP Glossary verified');
    assert(sqlProposal.includes('ADD COLUMN IF NOT EXISTS title_en') && sqlProposal.includes('SAFE ROLLBACK PLAN') && !/^\s*DROP TABLE/m.test(sqlProposal),
      'Safe additive SQL proposal verified (non-destructive, rollback included, not executed)');

    // 4. 7-Viewport Matrix on SelBot AI (BM & EN) + iPad & iPhone screenshots
    console.log('\n=== 4. Responsive Matrix Across All 7 Viewports (BM & EN) ===');
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/selbot_ai/code.html` });
    await wait(800);
    await ev(`window.ArselnelTour?.closeTour();`);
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
      await wait(140);
      await ev(`window.ArselnelI18n.setLang('en')`);
      await wait(120);
      const ovEn = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (vp.name === '1180x820') await shot('phase35_selbot_ipad_en.png');
      if (vp.name === '390x844') await shot('phase35_selbot_iphone_en.png');
      await ev(`window.ArselnelI18n.setLang('ms')`);
      await wait(120);
      const ovBm = await ev(`document.documentElement.scrollWidth > window.innerWidth + 2`);
      if (vp.name === '390x844') await shot('phase35_selbot_iphone_bm.png');
      assert(!ovEn && !ovBm, `Phase 3.5 viewport ${vp.name} has zero horizontal overflow in BOTH BM & EN`);
    }

    assert(errors.length === 0, 'Zero JavaScript runtime errors across all Phase 3.5 tests', errors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 3.5 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    try { ws.close(); } catch (_) {}
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
