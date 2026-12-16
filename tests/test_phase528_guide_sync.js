/**
 * Phase 5.2.8 — Global Guide, Tutorial & Documentation Synchronisation Test Suite
 * Verifies:
 *  1. Zero stale/cancelled feature references across all guides
 *  2. Guided Tour BM/EN parity, real DOM targets, legacy Don't-show-again preservation, modal/sidebar conflict guards
 *  3. Manual Penggunaan 2.0 (9 missions, BM/EN live switch, 6 real badges, 3 new WebP images)
 *  4. Bantuan & FAQ interactive accordions, fixed Kotak AR link, BM/EN live switch
 *  5. 7-viewport responsive 0px overflow check (Chrome Emulation)
 *  6. Feature flag safety (dailyStreak=true, MASTER_KILL_SWITCH=false)
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = process.cwd();
const ART_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';

let passed = 0;
let failed = 0;
function check(name, cond, detail = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${name}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${name}${detail ? ' — ' + detail : ''}`);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.json': 'application/json'
};

function startStaticServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const filePath = path.join(ROOT, decodeURIComponent(cleanUrl));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

(async () => {
  console.log('\n=== Phase 5.2.8: Global Guide & Documentation Sync Suite ===');

  // 1. Static source integrity & zero stale/cancelled terms
  const guideFiles = [
    'assets/js/manual.js',
    'manual_penggunaan/code.html',
    'bantuan_maklumat/code.html',
    'assets/js/guided-tour-config.js',
    'assets/js/guided-tour.js'
  ];
  const banned = /WebXR|Semat Skrin|pengimbas_ar|World Orientation|Orientasi Dunia|Treasure Hunt|Journey Inside|AR Cell Organisation/i;
  let bannedHits = [];
  for (const rel of guideFiles) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const m = txt.match(banned);
    if (m) bannedHits.push(`${rel}: ${m[0]}`);
  }
  check('Zero stale/cancelled feature references across all guide files', bannedHits.length === 0, bannedHits.join(', '));

  // 2. Legacy Don't-show-again preservation & conflict guards
  const tourCfgTxt = fs.readFileSync(path.join(ROOT, 'assets/js/guided-tour-config.js'), 'utf8');
  const tourJsTxt = fs.readFileSync(path.join(ROOT, 'assets/js/guided-tour.js'), 'utf8');
  check('Dashboard tour keeps version: 2 (preserves legacy Don\'t show again)', /id:\s*'dashboard'[\s\S]{0,60}version:\s*2/.test(tourCfgTxt));
  check('Dashboard tour includes Daily Active Streak target', tourCfgTxt.includes('#ars-dashboard-streak-card'));
  check('CellQuest tour includes Exploded View & Living Cell', tourCfgTxt.includes('.ars-exp-dock') && tourCfgTxt.includes('Living Cell'));
  check('Profile tour includes 8 modern avatars', tourCfgTxt.includes('8 Avatar Moden'));
  check('Settings tour includes Student Account Info & BM/EN switcher', tourCfgTxt.includes('#settings-account-info-card') && tourCfgTxt.includes('#settings-language-card'));
  check('GuidedTour isPageBusy guards Streak modal, Celebration & Mobile Sidebar',
    tourJsTxt.includes('#ars-streak-modal.is-open') && tourJsTxt.includes('#ars-streak-celebration.is-open') && tourJsTxt.includes('ars-mobile-open'));

  // 3. BM/EN key parity for tour.dashboard.* in common.ms.js & common.en.js
  const msTxt = fs.readFileSync(path.join(ROOT, 'assets/js/i18n/locales/common.ms.js'), 'utf8');
  const enTxt = fs.readFileSync(path.join(ROOT, 'assets/js/i18n/locales/common.en.js'), 'utf8');
  const msTourKeys = [...msTxt.matchAll(/'(tour\.[^']+)'/g)].map(m => m[1]).sort();
  const enTourKeys = [...enTxt.matchAll(/'(tour\.[^']+)'/g)].map(m => m[1]).sort();
  check('100% BM/EN key parity for tour.* keys in common locales',
    msTourKeys.length === enTourKeys.length && msTourKeys.every((k, i) => k === enTourKeys[i]),
    `MS=${msTourKeys.length} EN=${enTourKeys.length}`);

  // 4. Feature flag safety
  const ffTxt = fs.readFileSync(path.join(ROOT, 'assets/js/arselnel-feature-flags.js'), 'utf8');
  check('Feature flags preserve dailyStreak=true and MASTER_KILL_SWITCH=false',
    /MASTER_KILL_SWITCH\s*=\s*false/.test(ffTxt) && /dailyStreak[\s\S]{0,120}defaultValue:\s*true/.test(ffTxt));

  // 5. Real Headless Chrome CDP verification of Manual Penggunaan 2.0 & Bantuan/FAQ
  const { srv, port } = await startStaticServer();
  const chromePaths = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'
  ];
  const chromeExe = chromePaths.find(p => fs.existsSync(p));
  const tmpDir = path.join(ROOT, '.tmp_p528_test');
  fs.mkdirSync(tmpDir, { recursive: true });
  const cdpPort = 9429;
  const proc = spawn(chromeExe, [
    '--headless=new', '--disable-gpu', `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${tmpDir}`, '--no-first-run', '--no-default-browser-check', 'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    await new Promise(r => setTimeout(r, 150));
    try {
      const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json();
      const page = list.find(t => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }

  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let seq = 1;
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = seq++;
    const onMsg = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id === id) { ws.removeEventListener('message', onMsg); m.error ? reject(m.error) : resolve(m.result); }
    };
    ws.addEventListener('message', onMsg);
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  // Inject synthetic student session before navigating
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      localStorage.setItem('arselnel_current_user', JSON.stringify({
        id: '00000000-0000-0000-0000-000000005280',
        email: 'synthetic_p528@test.local',
        full_name: 'Aina Saintis',
        nickname: 'Aina',
        role: 'student',
        class_name: '1 Amanah',
        gender: 'female',
        avatar: '../assets/avatars/avatar-female-1.svg'
      }));
      localStorage.setItem('arselnel_lang', 'ms');
      localStorage.removeItem('arselnel_manual_v2_active_mission');
    `
  });

  // Load Manual Penggunaan 2.0
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/manual_penggunaan/code.html` });
  await new Promise(r => setTimeout(r, 1200));

  const manualBm = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const tabs = document.querySelectorAll('.manual-mission-tab-btn').length;
      window.__ARSELNEL_MANUAL__.setMission(8); // Misi 9: Daily Active Streak
      const panelText = document.getElementById('manual-mission-display').innerText;
      const img = document.getElementById('screenshot-img-9');
      return {
        tabs,
        hasStreakBadges: panelText.includes('Peneroka Baharu') && panelText.includes('Peneroka Aktif') && panelText.includes('Saintis Muda') && panelText.includes('Pakar Sel') && panelText.includes('Saintis Elit') && panelText.includes('Legenda ARSelNel'),
        hasMYT: panelText.includes('Asia/Kuala_Lumpur'),
        hasFreezeRule: panelText.includes('2/2') && panelText.includes('7 hari aktif'),
        imgSrc: img ? img.getAttribute('src') : ''
      };
    })()`
  });
  await new Promise(r => setTimeout(r, 400));
  const img9Loaded = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => { const img = document.getElementById('screenshot-img-9'); return Boolean(img && img.complete && img.naturalWidth > 0); })()`
  });

  check('Manual Penggunaan renders 9 mission tabs', manualBm.result.value.tabs === 9, `tabs=${manualBm.result.value.tabs}`);
  check('Manual Misi 9 lists all 6 official BM/EN Streak badges', manualBm.result.value.hasStreakBadges);
  check('Manual Misi 9 documents Asia/Kuala_Lumpur & 2/2 Freeze + 7-day replenish', manualBm.result.value.hasMYT && manualBm.result.value.hasFreezeRule);
  check('Manual Misi 9 optimized WebP screenshot loads cleanly', img9Loaded.result.value === true);

  // Capture BM Manual Misi 9 screenshot
  if (fs.existsSync(ART_DIR)) {
    const shotBm = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART_DIR, 'phase528_manual_misi9_bm.png'), Buffer.from(shotBm.data, 'base64'));
  }

  // Switch live to English and verify Manual re-renders without reload
  const manualEn = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      window.ArselnelI18n.setLang('en');
      const title = document.getElementById('manual-hero-title').textContent;
      const panelText = document.getElementById('manual-mission-display').innerText;
      return {
        title,
        hasEnTitle: title.includes('User Manual'),
        hasEnBadges: panelText.includes('New Explorer') && panelText.includes('Active Explorer') && panelText.includes('Young Scientist') && panelText.includes('Cell Specialist') && panelText.includes('Elite Scientist') && panelText.includes('ARSelNel Legend')
      };
    })()`
  });
  check('Manual Penggunaan switches live to English without reload', manualEn.result.value.hasEnTitle && manualEn.result.value.hasEnBadges);

  if (fs.existsSync(ART_DIR)) {
    const shotEn = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART_DIR, 'phase528_manual_misi9_en.png'), Buffer.from(shotEn.data, 'base64'));
  }

  // Test Bantuan & FAQ (bantuan_maklumat/code.html)
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/bantuan_maklumat/code.html` });
  await new Promise(r => setTimeout(r, 900));
  const helpCheck = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const msCount = document.querySelectorAll('#help-faq-accordion details').length;
      const msHeading = document.querySelector('header h1').textContent;
      const guideHref = document.getElementById('help-start-guide-btn').getAttribute('href');
      const kotakLink = document.querySelector('nav a[href*="kotak_arselnel"]');
      window.ArselnelI18n.setLang('en');
      const enHeading = document.querySelector('header h1').textContent;
      window.ArselnelI18n.setLang('ms');
      return { msCount, msHeading, enHeading, guideHref, hasKotakLink: Boolean(kotakLink) };
    })()`
  });
  check('Bantuan & FAQ renders 6 interactive accordions & live BM/EN', helpCheck.result.value.msCount === 6 && helpCheck.result.value.enHeading === 'Help & FAQ' && helpCheck.result.value.msHeading === 'Bantuan');
  check('Bantuan & FAQ fixes broken Kotak AR link & wires Manual button', helpCheck.result.value.hasKotakLink && helpCheck.result.value.guideHref === '../manual_penggunaan/code.html');

  if (fs.existsSync(ART_DIR)) {
    const shotHelp = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART_DIR, 'phase528_bantuan_faq_bm.png'), Buffer.from(shotHelp.data, 'base64'));
  }

  // 7-Viewport responsive zero-overflow check (Chrome Emulation)
  const viewports = [
    [320, 568, true], [375, 667, true], [390, 844, true], [430, 932, true],
    [768, 1024, true], [1180, 820, false], [1440, 900, false]
  ];
  let overflowFailures = [];
  for (const pagePath of ['/manual_penggunaan/code.html', '/bantuan_maklumat/code.html']) {
    await send('Page.navigate', { url: `http://127.0.0.1:${port}${pagePath}` });
    await new Promise(r => setTimeout(r, 600));
    for (const [w, h, mob] of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: mob });
      await new Promise(r => setTimeout(r, 120));
      const ov = await send('Runtime.evaluate', {
        returnByValue: true,
        expression: `document.documentElement.scrollWidth <= window.innerWidth + 1`
      });
      if (!ov.result.value) overflowFailures.push(`${pagePath}@${w}x${h}`);
    }
  }
  check('Zero horizontal overflow across all 7 required viewports (Manual & Bantuan)', overflowFailures.length === 0, overflowFailures.join(', '));

  ws.close();
  proc.kill();
  srv.close();
  await new Promise(r => setTimeout(r, 400));
  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log(`\nPhase 5.2.8 Summary: ${passed}/${passed + failed} PASS`);
  process.exit(failed > 0 ? 1 : 0);
})();
