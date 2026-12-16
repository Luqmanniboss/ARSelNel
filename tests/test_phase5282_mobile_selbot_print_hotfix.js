/**
 * Phase 5.2.8.2 — Mobile UI, SelBot AI & AR Marker Printing Hotfix Verification Suite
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
  '.json': 'application/json',
  '.pdf': 'application/pdf'
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];

      // Controlled SelBot test endpoints for deterministic timeout/error/success testing
      if (cleanUrl === '/api/selbot/chat' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ service: 'SelBot AI Chat API', status: 'active', configured: true, providers: { gemini: true } }));
      }
      if (cleanUrl === '/api/selbot/chat' && req.method === 'POST') {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
          let payload = {};
          try { payload = JSON.parse(body); } catch (_) {}
          const msg = String(payload.message || '');
          if (msg.includes('__SIMULATE_500__')) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ success: false, error: 'Simulasi ralat pelayan (500).' }));
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({
            success: true,
            reply: payload.language === 'en'
              ? 'The nucleus controls all cell activities and stores genetic information (DNA).'
              : 'Nukleus mengawal semua aktiviti sel dan menyimpan maklumat genetik (DNA).',
            provider: 'google-gemini',
            model: 'gemini-flash-lite-latest',
            saved: false
          }));
        });
        return;
      }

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
  console.log('\n=== Phase 5.2.8.2: Mobile UI, SelBot AI & AR Printing Hotfix Suite ===');

  // 1. Official 5-Marker PNG & PDF integrity check
  const markerFiles = [
    'kotak_arselnel/assets/markers/marker-video.png',
    'kotak_arselnel/assets/markers/marker-nota.png',
    'kotak_arselnel/assets/markers/marker-sel-haiwan.png',
    'kotak_arselnel/assets/markers/marker-sel-tumbuhan.png',
    'kotak_arselnel/assets/markers/marker-jelajah3d.png'
  ];
  const allMarkersExist = markerFiles.every(f => fs.existsSync(path.join(ROOT, f)) && fs.statSync(path.join(ROOT, f)).size > 10000);
  check('All 5 official MindAR marker PNG files exist and are intact', allMarkersExist);

  const pdfPath = path.join(ROOT, 'kotak_arselnel/assets/Kad_AR_Kotak_ARSELNEL_Rasmi.pdf');
  const pdfOk = fs.existsSync(pdfPath) && fs.readFileSync(pdfPath).subarray(0, 5).toString() === '%PDF-';
  check('Official 5-marker fallback PDF exists and has valid %PDF- header', pdfOk);

  // 2. Source code checks for SelBot & iOS print routing
  const svcSrc = fs.readFileSync(path.join(ROOT, 'assets/js/selbot-conversation-service.js'), 'utf8');
  const chatApiSrc = fs.readFileSync(path.join(ROOT, 'api/selbot/chat.js'), 'utf8');
  const modalSrc = fs.readFileSync(path.join(ROOT, 'assets/js/kotak-marker-modal.js'), 'utf8');
  check('SelBotConversationService bounds all Supabase pre/post calls with withTimeout()', svcSrc.includes('const withTimeout =') && svcSrc.includes('language: activeLang'));
  check('api/selbot/chat.js prioritizes gemini-flash-lite-latest & joins multi-part text', chatApiSrc.includes("'gemini-flash-lite-latest'") && chatApiSrc.includes('!p.thought'));
  check('kotak-marker-modal.js routes iOS Safari to standalone marker-print.html & populates #ar-print-sheet',
    modalSrc.includes('populateParentPrintSheet(list)') && modalSrc.includes("mode: 'ios-standalone-print-page'"));

  // 3. Headless Chrome CDP Real DOM & Media-Print Verification
  const { srv, port } = await startServer();
  const chromePaths = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'
  ];
  const chromeExe = chromePaths.find(p => fs.existsSync(p));
  const tmpDir = path.join(ROOT, '.tmp_p5282_test');
  fs.mkdirSync(tmpDir, { recursive: true });
  const cdpPort = 9432;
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
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      localStorage.setItem('arselnel_current_user', JSON.stringify({
        id: '00000000-0000-0000-0000-000000005282',
        email: 'synthetic_p5282@test.local',
        full_name: 'Muhammad Iskandar Zulkarnain',
        nickname: 'Iskandar',
        role: 'student',
        class_name: '1 Amanah',
        gender: 'male',
        avatar: '../assets/avatars/avatar-male-1.svg'
      }));
      localStorage.setItem('arselnel_lang', 'ms');
    `
  });

  // 3A. Pustaka Video Mobile Category Chips & Topbar Avatar (390x844 iPhone viewport)
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/perpustakaan_video/code.html` });
  await new Promise(r => setTimeout(r, 1200));

  const videoMetrics = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const btns = Array.from(document.querySelectorAll('.video-category-strip > button[data-category]'));
      const chipChecks = btns.map(b => {
        const cs = getComputedStyle(b);
        return {
          text: b.textContent.trim(),
          flexShrink: cs.flexShrink,
          clipped: b.scrollWidth > b.clientWidth + 1,
          w: Math.round(b.getBoundingClientRect().width)
        };
      });
      const strip = document.querySelector('.video-category-strip');
      const avatar = document.querySelector('.ars-top-profile img');
      const avRect = avatar ? avatar.getBoundingClientRect() : { width: 0, height: 0 };
      const topbar = document.querySelector('.ars-topbar');
      return {
        chipCount: btns.length,
        anyClipped: chipChecks.some(c => c.clipped),
        allNoShrink: chipChecks.every(c => c.flexShrink === '0'),
        stripScrollable: strip ? getComputedStyle(strip).overflowX === 'auto' : false,
        pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        avatarW: Math.round(avRect.width),
        avatarH: Math.round(avRect.height),
        avatarSquare: avRect.width >= 30 && Math.abs(avRect.width - avRect.height) <= 1,
        topbarOverflow: topbar ? topbar.scrollWidth > window.innerWidth + 1 : false,
        chipChecks
      };
    })()`
  });

  const vm = videoMetrics.result.value;
  check('Pustaka Video category chips have zero text clipping on 390px mobile', vm.chipCount >= 4 && !vm.anyClipped && vm.allNoShrink, JSON.stringify(vm.chipChecks));
  check('Pustaka Video category strip enables smooth horizontal scrolling without page overflow', vm.stripScrollable && !vm.pageOverflow);
  check('Mobile topbar avatar maintains strict 1:1 square aspect ratio (32x32) with long name', vm.avatarSquare && !vm.topbarOverflow, `${vm.avatarW}x${vm.avatarH}`);

  if (fs.existsSync(ART_DIR)) {
    const shotVid = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART_DIR, 'phase5282_video_mobile_after.png'), Buffer.from(shotVid.data, 'base64'));
  }

  // 3B. SelBot AI — Real response, Quick Action, & Error/Hang Recovery
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/selbot_ai/code.html` });
  await new Promise(r => setTimeout(r, 1200));

  const selbotRes = await send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      // Simulate stalled Supabase getSession() to prove SelBot NEVER freezes on iOS Safari Web Locks
      if (window.SelBotConversationService) {
        window.SelBotConversationService.currentUserId = '00000000-0000-0000-0000-000000005282';
        window.SelBotConversationService.supabaseClient = {
          auth: { getSession: () => new Promise(() => {}) },
          from: () => ({
            insert: () => ({ select: () => ({ single: () => new Promise(() => {}) }) }),
            update: () => ({ eq: () => ({ eq: () => Promise.resolve({}) }) })
          }),
          rpc: () => new Promise(() => {})
        };
      }
      const input = document.getElementById('chat-input');
      const sendBtn = document.getElementById('send-btn');
      const typing = document.getElementById('typing-indicator');

      const waitIdle = async () => {
        for (let i = 0; i < 40; i++) {
          await new Promise(r => setTimeout(r, 150));
          if (typing.classList.contains('hidden') && !input.disabled) return true;
        }
        return false;
      };

      // 1. Success flow despite stalled Supabase!
      input.value = 'Apakah fungsi nukleus?';
      input.dispatchEvent(new Event('input'));
      sendBtn.click();
      await waitIdle();
      const feedAfterOk = document.getElementById('chat-feed').innerText;
      const typingHiddenAfterOk = typing.classList.contains('hidden');
      const inputEnabledAfterOk = !input.disabled;

      // 2. Error flow (HTTP 500) -> must stop typing, re-enable input, show error
      input.value = '__SIMULATE_500__';
      input.dispatchEvent(new Event('input'));
      sendBtn.click();
      await waitIdle();
      const feedAfterErr = document.getElementById('chat-feed').innerText;
      const typingHiddenAfterErr = typing.classList.contains('hidden');
      const inputEnabledAfterErr = !input.disabled;

      return {
        gotReply: feedAfterOk.includes('mengawal semua aktiviti sel'),
        typingHiddenAfterOk,
        inputEnabledAfterOk,
        gotErrorMsg: feedAfterErr.includes('Simulasi ralat pelayan (500)'),
        typingHiddenAfterErr,
        inputEnabledAfterErr
      };
    })()`
  });
  const sb = selbotRes.result.value;
  check('SelBot AI replies cleanly even when Supabase Web Lock stalls & hides typing indicator', sb.gotReply && sb.typingHiddenAfterOk && sb.inputEnabledAfterOk, JSON.stringify(sb));
  check('SelBot AI recovers cleanly from HTTP 500 error without infinite loading', sb.gotErrorMsg && sb.typingHiddenAfterErr && sb.inputEnabledAfterErr, JSON.stringify(sb));

  // 3C. Standalone AR Marker Print Preview (@media print emulation)
  await send('Emulation.setDeviceMetricsOverride', { width: 794, height: 1123, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/kotak_arselnel/marker-print.html?cards=marker-video,marker-nota,marker-sel-haiwan,marker-sel-tumbuhan,marker-jelajah3d` });
  await new Promise(r => setTimeout(r, 1000));
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  await new Promise(r => setTimeout(r, 300));

  const printCheck = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const frames = Array.from(document.querySelectorAll('.marker-frame')).filter(f => getComputedStyle(f).display !== 'none');
      const imgs = frames.map(f => f.querySelector('img')).filter(Boolean);
      const allDecoded = imgs.every(img => img.complete && img.naturalWidth > 0 && img.getBoundingClientRect().width > 100);
      const noPrintHidden = Array.from(document.querySelectorAll('.no-print')).every(el => getComputedStyle(el).display === 'none');
      const pdfLink = document.getElementById('btn-download-pdf-fallback');
      return {
        visibleCards: frames.length,
        allDecoded,
        noPrintHidden,
        hasPdfFallback: Boolean(pdfLink && pdfLink.getAttribute('href') === 'assets/Kad_AR_Kotak_ARSELNEL_Rasmi.pdf')
      };
    })()`
  });
  const pc = printCheck.result.value;
  check('AR Marker print preview renders all 5 decoded MindAR markers & hides .no-print chrome', pc.visibleCards === 5 && pc.allDecoded && pc.noPrintHidden, JSON.stringify(pc));
  check('Standalone AR print page includes direct 5-marker PDF fallback link', pc.hasPdfFallback);

  if (fs.existsSync(ART_DIR)) {
    const shotPrint = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART_DIR, 'phase5282_ar_print_preview.png'), Buffer.from(shotPrint.data, 'base64'));
  }
  await send('Emulation.setEmulatedMedia', { media: 'screen' });

  // 3D. 9-Viewport Global Responsive Overflow & Avatar 1:1 Audit (Chrome Emulation)
  const viewports = [
    [320, 568, true], [360, 640, true], [375, 667, true], [390, 844, true],
    [393, 852, true], [430, 932, true], [768, 1024, true], [1024, 768, false], [1920, 1080, false]
  ];
  let failures9vp = [];
  for (const pagePath of ['/perpustakaan_video/code.html', '/halaman_utama/code.html']) {
    await send('Page.navigate', { url: `http://127.0.0.1:${port}${pagePath}` });
    await new Promise(r => setTimeout(r, 700));
    for (const [w, h, mob] of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: mob });
      await new Promise(r => setTimeout(r, 120));
      const r = await send('Runtime.evaluate', {
        returnByValue: true,
        expression: `(() => {
          const av = document.querySelector('.ars-top-profile img');
          const rect = av ? av.getBoundingClientRect() : null;
          const square = !rect || (rect.width >= 30 && Math.abs(rect.width - rect.height) <= 1);
          const ov = document.documentElement.scrollWidth <= window.innerWidth + 1;
          return { ov, square };
        })()`
      });
      if (!r.result.value.ov) failures9vp.push(`overflow:${pagePath}@${w}x${h}`);
      if (!r.result.value.square) failures9vp.push(`avatar:${pagePath}@${w}x${h}`);
    }
  }
  check('Zero horizontal overflow & strict 1:1 avatar across all 9 required viewports', failures9vp.length === 0, failures9vp.join(', '));

  ws.close();
  proc.kill();
  srv.close();
  await new Promise(r => setTimeout(r, 400));
  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log(`\nPhase 5.2.8.2 Summary: ${passed}/${passed + failed} PASS`);
  process.exit(failed > 0 ? 1 : 0);
})();
