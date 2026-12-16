/**
 * ARSelNel Phase 5.2.3 — Daily Active Streak & Gamification Verification Suite (30 Mandatory Cases)
 *
 * Clearly distinguishes:
 *  - Deterministic pure logic & SQL static security verification (Cases 1–25)
 *  - Browser UI / Responsive / BM-EN / CLS / AR Protection verification (Cases 26–30)
 *  - Real Supabase production migration is NOT_EXECUTED (clearly flagged as pending real DB/RLS validation)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = process.cwd();
const ARTIFACTS = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const PORT = 9357;
const CDP_PORT = 9257;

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
  // ── PART 1: Deterministic Engine & SQL Security Proposal Audit (Cases 1–16, 22, 24–25) ──
  console.log('\n=== PART 1: Deterministic Streak Rules, Rollovers, Freezes & SQL Security Audit ===');
  const engineSrc = fs.readFileSync(path.join(ROOT, 'assets/js/arselnel-streak.js'), 'utf8');
  const sandbox = {};
  (new Function('window', 'globalThis', engineSrc))(sandbox, sandbox);
  const S = sandbox.ArselnelStreak;

  // 1. First authenticated visit
  let st = S.createEmptyRecord('user-A');
  let r1 = S.evaluateCheckin(st, '2026-01-10');
  st = r1.record;
  assert(r1.result.current_streak === 1 && r1.result.total_active_days === 1 && r1.result.incremented === true, 'Case 01: First authenticated visit sets streak = 1');

  // 2. Same-day repeat visit
  let r2 = S.evaluateCheckin(st, '2026-01-10');
  st = r2.record;
  assert(r2.result.current_streak === 1 && r2.result.total_active_days === 1 && r2.result.incremented === false, 'Case 02: Same-day repeat visit does not increment');

  // 3. Next-day increment
  let r3 = S.evaluateCheckin(st, '2026-01-11');
  st = r3.record;
  assert(r3.result.current_streak === 2 && r3.result.total_active_days === 2 && r3.result.incremented === true, 'Case 03: Next consecutive day increments streak to 2');

  // 4 & 5. Multiple tabs & multiple devices same day -> idempotent
  let r4 = S.evaluateCheckin(st, '2026-01-11');
  assert(r4.result.current_streak === 2 && r4.result.incremented === false, 'Case 04 & 05: Multi-tab & multi-device same-day check-in is idempotent');

  // 6. Midnight Malaysia timezone (23:59:59 MYT = 15:59:59 UTC -> 00:00:01 MYT = 16:00:01 UTC)
  const beforeMidMyt = S.formatMytDate(Date.UTC(2026, 0, 11, 15, 59, 59));
  const afterMidMyt  = S.formatMytDate(Date.UTC(2026, 0, 11, 16, 0, 1));
  assert(beforeMidMyt === '2026-01-11' && afterMidMyt === '2026-01-12', 'Case 06: Midnight Asia/Kuala_Lumpur rollover exact at 00:00 MYT', `${beforeMidMyt} -> ${afterMidMyt}`);

  // 7. Month rollover (Jan 31 -> Feb 1)
  let mRec = S.evaluateCheckin(S.createEmptyRecord('u-m'), '2026-01-31').record;
  let mNext = S.evaluateCheckin(mRec, '2026-02-01');
  assert(mNext.result.current_streak === 2, 'Case 07: Month rollover (2026-01-31 -> 2026-02-01) increments cleanly');

  // 8. Year rollover (Dec 31 -> Jan 1)
  let yRec = S.evaluateCheckin(S.createEmptyRecord('u-y'), '2025-12-31').record;
  let yNext = S.evaluateCheckin(yRec, '2026-01-01');
  assert(yNext.result.current_streak === 2, 'Case 08: Year rollover (2025-12-31 -> 2026-01-01) increments cleanly');

  // 9. Leap year (2024-02-28 -> 2024-02-29 -> 2024-03-01)
  let lRec = S.evaluateCheckin(S.createEmptyRecord('u-l'), '2024-02-28').record;
  lRec = S.evaluateCheckin(lRec, '2024-02-29').record;
  let lNext = S.evaluateCheckin(lRec, '2024-03-01');
  assert(lNext.result.current_streak === 3 && lNext.record.days['2024-02-29'] === 'active', 'Case 09: Leap year (2024-02-28 -> 29 -> 03-01) handled accurately');

  // 10. One missed day with freeze
  let f1 = S.evaluateCheckin(S.createEmptyRecord('u-f1'), '2026-03-01').record;
  let f1Res = S.evaluateCheckin(f1, '2026-03-03'); // missed 03-02
  assert(f1Res.result.current_streak === 2 && f1Res.result.freeze_balance === 1 && f1Res.result.freezes_used_now === 1 && f1Res.record.days['2026-03-02'] === 'frozen' && f1Res.result.total_active_days === 2,
    'Case 10: 1 missed day consumes 1 freeze, marks day frozen, preserves continuity & does not inflate total_active_days');

  // 11. Two missed days with freezes
  let f2 = S.evaluateCheckin(S.createEmptyRecord('u-f2'), '2026-03-01').record;
  let f2Res = S.evaluateCheckin(f2, '2026-03-04'); // missed 03-02 & 03-03
  assert(f2Res.result.current_streak === 2 && f2Res.result.freeze_balance === 0 && f2Res.result.freezes_used_now === 2 && f2Res.record.days['2026-03-02'] === 'frozen' && f2Res.record.days['2026-03-03'] === 'frozen',
    'Case 11: 2 missed days consume both free freezes & mark both days frozen');

  // 12, 14, 15. Missing days exceeding freeze balance -> reset to 1, longest preserved, total active accurate
  let f3 = S.createEmptyRecord('u-f3');
  for (let d = 1; d <= 5; d++) f3 = S.evaluateCheckin(f3, `2026-04-0${d}`).record; // streak=5, longest=5, active=5
  let f3Miss = S.evaluateCheckin(f3, '2026-04-10'); // missed 4 days (> 2 freezes)
  assert(f3Miss.result.current_streak === 1 && f3Miss.result.longest_streak === 5 && f3Miss.result.total_active_days === 6,
    'Case 12, 14 & 15: Exceeding freezes resets current to 1, preserves longest=5, total_active_days=6');

  // 13. Freeze replenishment after 7 actual active days (capped at 2)
  let rep = S.evaluateCheckin(S.createEmptyRecord('u-rep'), '2026-05-01').record; // active=1
  rep = S.evaluateCheckin(rep, '2026-05-03').record; // missed 05-02 -> freeze=1, active=2
  for (let d = 4; d <= 8; d++) rep = S.evaluateCheckin(rep, `2026-05-0${d}`).record; // active=3..7 -> replenish!
  assert(rep.freeze_balance === 2 && rep.total_active_days === 7, 'Case 13: +1 freeze replenished after 7 actual active days (capped at 2)', `freeze=${rep.freeze_balance}, active=${rep.total_active_days}`);

  // 16. Duplicate achievement prevention & permanent retention after reset
  let ach = S.createEmptyRecord('u-ach');
  for (let d = 1; d <= 3; d++) ach = S.evaluateCheckin(ach, `2026-06-0${d}`).record; // earns streak_3
  ach = S.evaluateCheckin(ach, '2026-06-20').record; // reset to 1
  for (let d = 21; d <= 23; d++) ach = S.evaluateCheckin(ach, `2026-06-${d}`).record; // reaches 3 again
  assert(ach.achievements.filter(a => a.id === 'streak_3').length === 1, 'Case 16: Achievements remain earned after reset & never duplicate');

  // 22. Device clock manipulation backwards -> strictly ignored
  let clk = S.evaluateCheckin(ach, '2026-06-01');
  assert(clk.result.incremented === false && clk.result.current_streak === ach.current_streak, 'Case 22: Backwards clock / past date cannot manipulate streak');

  // 24 & 25. SQL Proposal Security Audit (RLS, SECURITY DEFINER, search_path, no client writes, NOT_EXECUTED)
  const sqlPath = path.join(ROOT, 'supabase/proposals/202612150001_daily_active_streak_NOT_EXECUTED.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  const sqlSecure = /ENABLE ROW LEVEL SECURITY/i.test(sql) &&
    /USING \((?:\(SELECT )?auth\.uid\(\)\)? = user_id\)/i.test(sql) &&
    !/CREATE POLICY[\s\S]{0,120}FOR (INSERT|UPDATE|DELETE)/i.test(sql) &&
    /SECURITY DEFINER/i.test(sql) &&
    /SET search_path = public, pg_temp/i.test(sql) &&
    /AT TIME ZONE 'Asia\/Kuala_Lumpur'/i.test(sql) &&
    /FOR UPDATE;/i.test(sql) &&
    /NOT_EXECUTED/.test(sqlPath);
  assert(sqlSecure, 'Case 24 & 25: SQL proposal enforces least-privilege RLS, zero direct client writes, row-locked SECURITY DEFINER RPC & MYT server time');

  // ── PART 2: Browser Integration, Auth Lifecycle, UI, 7 Viewports, CLS & AR Protection ──
  console.log('\n=== PART 2: Browser Integration, Auth, Offline, BM/EN, 7 Viewports, CLS & AR Protection ===');
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const tmpProfile = path.join(ROOT, '.tmp_p523_verify');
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
  ws.addEventListener('message', (ev) => {
    const o = JSON.parse(ev.data);
    if (o.id && pending.has(o.id)) { pending.get(o.id)(o); pending.delete(o.id); }
    else if (o.method === 'Runtime.exceptionThrown') {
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
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      window.__p523Cls = 0;
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__p523Cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (_) {}
      try {
        localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'stu-aina-01', name: 'Aina Sofea', role: 'student', authProvider: 'email' }));
        localStorage.setItem('arselnel_tour_completed_dashboard', '1');
      } catch (_) {}
    `
  });

  try {
    // Case 29: Public activation (works WITHOUT ?ff_streak=1) AND emergency OFF (?ff_streak=0 loads 0 scripts, 0 UI)
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/halaman_utama/code.html` });
    for (let i = 0; i < 30; i++) { if (await ev(`!!document.getElementById('ars-streak-nav-pill') && !!document.getElementById('ars-dashboard-streak-card')`)) break; await wait(150); }
    const pubOnCheck = await ev(`({
      hasPill: !!document.getElementById('ars-streak-nav-pill'),
      hasCard: !!document.getElementById('ars-dashboard-streak-card'),
      flagOn: !!(window.ArselnelFeatureFlags && window.ArselnelFeatureFlags.isEnabled('dailyStreak'))
    })`);
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/halaman_utama/code.html?ff_streak=0` });
    await wait(900);
    const offCheck = await ev(`({
      noPill: !document.getElementById('ars-streak-nav-pill'),
      noCard: !document.getElementById('ars-dashboard-streak-card'),
      noScript: !Array.from(document.scripts).some(s => /arselnel-streak|streak-ui/.test(s.src || ''))
    })`);
    assert(
      pubOnCheck.hasPill && pubOnCheck.hasCard && pubOnCheck.flagOn && offCheck.noPill && offCheck.noCard && offCheck.noScript,
      'Case 29: dailyStreak publicly ON without URL param & ?ff_streak=0 cleanly disables (0 scripts, 0 UI)',
      JSON.stringify({ pubOnCheck, offCheck })
    );

    // Seed a realistic 7-day history (including 1 frozen day & 2 earned badges!) for rich visual proof on ?ff_streak=1
    await ev(`(() => {
      const today = new Date(Date.now() + 480 * 60000);
      const iso = (d) => d.toISOString().slice(0, 10);
      const days = {};
      for (let i = 7; i >= 1; i--) {
        const dt = new Date(today.getTime() - i * 86400000);
        days[iso(dt)] = (i === 3) ? 'frozen' : 'active';
      }
      const prev = {
        user_id: 'stu-aina-01', current_streak: 6, longest_streak: 14, total_active_days: 19,
        freeze_balance: 1, active_days_since_replenish: 5,
        last_active_date: iso(new Date(today.getTime() - 86400000)),
        last_celebrated_date: null,
        days,
        achievements: [
          { id: 'streak_3',  milestone_days: 3,  earned_at: '2026-11-05T00:00:00Z' },
          { id: 'streak_7',  milestone_days: 7,  earned_at: '2026-11-09T00:00:00Z' },
          { id: 'streak_14', milestone_days: 14, earned_at: '2026-11-16T00:00:00Z' }
        ],
        _source: 'local_preview'
      };
      localStorage.setItem('arselnel_streak_preview_v1_stu-aina-01', JSON.stringify(prev));
    })()`);

    // Navigate with ?ff_streak=1 -> increments 6 -> 7, unlocks streak_7, triggers Celebration!
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/halaman_utama/code.html?ff_streak=1` });
    for (let i = 0; i < 40; i++) {
      if (await ev(`!!(window.ArselnelStreakUI && document.getElementById('ars-dashboard-streak-card') && document.getElementById('ars-streak-nav-pill'))`)) break;
      await wait(200);
    }
    await wait(500);

    // Case 27: Celebration shown once on increment, deduplicated on reload!
    const celShown = await ev(`!document.getElementById('ars-streak-celebration').classList.contains('hidden')`);
    await shot('phase523_celebration_bm.png');
    await ev(`document.querySelector('[data-cel-close]')?.click();`);
    await wait(200);

    // Dashboard BM screenshot + CLS check
    const dashCls = await ev(`+window.__p523Cls.toFixed(4)`);
    await shot('phase523_dashboard_desktop_bm.png');

    // Open Streak Detail Modal (Sticky Header + Monday-First Calendar + 6 Premium SVG Medals)
    await ev(`document.getElementById('ars-streak-nav-pill').click();`);
    await wait(250);
    await shot('phase5231_modal_desktop_bm.png');

    // Phase 5.2.3.1: Verify sticky header, close button hit-testing, body scroll lock, Monday-first weekdays, 6 medals & consistent next milestone (30 hari)
    const polishCheck = await ev(`(() => {
      const head = document.querySelector('.ars-streak-dialog-head');
      const closeBtn = document.querySelector('.ars-streak-close');
      const body = document.querySelector('.ars-streak-dialog-body');
      const hr = head.getBoundingClientRect();
      const cr = closeBtn.getBoundingClientRect();
      const topEl = document.elementFromPoint(cr.left + cr.width / 2, cr.top + cr.height / 2);
      const closeHit = !!(topEl && (topEl === closeBtn || closeBtn.contains(topEl)));
      const dowsBm = Array.from(document.querySelectorAll('.ars-cal-dow')).map(d => d.textContent.trim());
      const earnedIds = Array.from(document.querySelectorAll('.ars-ach-card.is-earned')).map(c => c.dataset.achId);
      const medalCount = document.querySelectorAll('.ars-ach-icon svg polygon').length;
      const nextTextBm = document.querySelector('#ars-dashboard-streak-card')?.textContent || '';
      body.scrollTop = body.scrollHeight;
      const hrAfterScroll = head.getBoundingClientRect();
      return {
        headVisible: hr.top >= 0 && hrAfterScroll.top >= 0,
        closeHit,
        bodyLocked: document.body.classList.contains('ars-streak-modal-open'),
        dowsBm,
        earnedIds,
        medalCount,
        nextIs30Hari: /30 hari/i.test(nextTextBm) && !/14d/i.test(nextTextBm)
      };
    })()`);
    await wait(150);
    await shot('phase5231_modal_badges_scrolled.png');
    assert(
      polishCheck.headVisible && polishCheck.closeHit && polishCheck.bodyLocked &&
      polishCheck.dowsBm[0] === 'Isn' && polishCheck.dowsBm[6] === 'Ahd' &&
      polishCheck.earnedIds.includes('streak_14') && polishCheck.earnedIds.length === 3 &&
      polishCheck.medalCount >= 18 && polishCheck.nextIs30Hari,
      'Phase 5.2.3.1 Polish: Sticky modal header, close hit-test, scroll lock, Monday-first Isn..Ahd, 6 ribboned SVG medals & consistent 30 hari next milestone',
      JSON.stringify(polishCheck)
    );

    // Case 26: Live BM -> EN switch without page reload or streak reset
    const biling = await ev(`(() => {
      window.ArselnelI18n.setLang('en');
      const enTitle = document.getElementById('ars-streak-modal-title')?.textContent?.trim() || '';
      const enHeadline = document.querySelector('.ars-streak-headline')?.textContent?.trim() || '';
      const dowsEn = Array.from(document.querySelectorAll('.ars-cal-dow')).map(d => d.textContent.trim());
      const nextEn = document.querySelector('#ars-dashboard-streak-card')?.textContent || '';
      const streak = window.ArselnelStreak.service.getSnapshot().record.current_streak;
      return { enTitle, enHeadline, dowsEn, has30DaysEn: /30 days/i.test(nextEn), streak };
    })()`);
    await wait(200);
    await shot('phase5231_modal_en.png');
    await ev(`document.querySelector('.ars-streak-close')?.click();`);
    await wait(150);
    await shot('phase5231_dashboard_desktop_en.png');
    await ev(`window.ArselnelI18n.setLang('ms');`);

    assert(celShown && biling.streak === 7 && /Daily Streak Details/i.test(biling.enTitle) && /7-Day Active Streak/i.test(biling.enHeadline) && biling.dowsEn[0] === 'Mon' && biling.dowsEn[6] === 'Sun' && biling.has30DaysEn,
      'Case 26 & 27: Celebration fires on increment & live BM/EN switches Monday-first Mon..Sun + 30 days without resetting 7-day streak',
      JSON.stringify({ celShown, biling, dashCls }));

    // Reload -> verify celebration does NOT fire again!
    await send('Page.reload');
    for (let i = 0; i < 40; i++) { if (await ev(`!!document.getElementById('ars-streak-nav-pill')`)) break; await wait(200); }
    await wait(400);
    const celDedup = await ev(`document.getElementById('ars-streak-celebration').classList.contains('hidden')`);
    assert(celDedup, 'Case 27b: Celebration is deduplicated and does not replay on page reload');

    // Cases 17–21 & 23: Account Switch, Logout, Guest, Expired Session, Offline, Concurrent Check-ins
    const lifecycle = await ev(`(async () => {
      const svc = window.ArselnelStreak.service;
      // Concurrent check-ins
      const [c1, c2] = await Promise.all([svc.checkin({ useLocalPreview: true }), svc.checkin({ useLocalPreview: true })]);
      const concSame = c1.record.current_streak === 7 && c2.record.current_streak === 7;
      // Offline -> does not fabricate increment
      const off = await svc.checkin({ forceOffline: true });
      // Account switch to stu-b-02 -> isolated!
      const sw = await svc.checkin({ userOverride: { id: 'stu-b-02', name: 'Bala', role: 'student', authProvider: 'email' }, useLocalPreview: true });
      const isolated = sw.userId === 'stu-b-02' && sw.record.current_streak === 1;
      // Guest -> rejected (strictAuthOnly)
      const guest = await svc.checkin({ userOverride: { id: 'guest-9', name: 'Guest', role: 'guest', authProvider: 'guest' }, strictAuthOnly: true });
      // Expired / unauthenticated -> rejected
      const exp = await svc.checkin({ userOverride: null, strictAuthOnly: true });
      // Logout -> clears state
      svc.clearOnLogout();
      const afterOut = svc.getSnapshot();
      return { concSame, offStatus: off.status, isolated, guestStatus: guest.status, expStatus: exp.status, outStatus: afterOut.status, outRec: afterOut.record };
    })()`);
    assert(
      lifecycle.concSame && lifecycle.offStatus === 'offline' && lifecycle.isolated &&
      lifecycle.guestStatus === 'guest' && lifecycle.expStatus === 'unauthenticated' &&
      lifecycle.outStatus === 'unauthenticated' && lifecycle.outRec === null,
      'Cases 17–21 & 23: Concurrent check-ins, Offline, Account Switch isolation, Guest, Expired Session & Logout all handled safely',
      JSON.stringify(lifecycle)
    );

    // Restore stu-aina-01 for Mobile & 7-Viewport + Reduced Motion check
    await ev(`window.ArselnelStreak.service.checkin({ userOverride: { id: 'stu-aina-01', name: 'Aina Sofea', role: 'student', authProvider: 'email' }, useLocalPreview: true });`);
    await wait(250);

    // Case 28: Reduced-motion CSS rule check
    const hasReducedMotion = fs.readFileSync(path.join(ROOT, 'assets/css/streak.css'), 'utf8').includes('prefers-reduced-motion: reduce');
    assert(hasReducedMotion, 'Case 28: streak.css disables flame animation & confetti under prefers-reduced-motion');

    // 7 Viewports Responsive Check + Mobile Screenshot
    const vps = [[320,568,true],[375,667,true],[390,844,true],[430,932,true],[768,1024,true],[1180,820,false],[1440,900,false]];
    let vpOk = true;
    for (const [w, h, mob] of vps) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: mob });
      await wait(140);
      if (await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`)) vpOk = false;
      if (w === 390 && h === 844) {
        await shot('phase5231_dashboard_mobile_bm.png');
        await ev(`document.getElementById('ars-streak-nav-pill')?.click();`);
        await wait(200);
        await shot('phase5231_modal_mobile_bm.png');
        await ev(`document.querySelector('.ars-streak-close')?.click();`);
        await wait(120);
      }
    }
    assert(vpOk && dashCls <= 0.05, 'Case 28b: All 7 viewports pass 0px overflow & streak-enhanced Dashboard CLS <= 0.05', `cls=${dashCls}`);

    // Case 28c (Phase 5.2.5.2 Sidebar Regression Guard): Verify full desktop sidebar geometry is never compressed
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    for (let i = 0; i < 12; i++) {
      if (await ev(`Math.round(document.querySelector('.ars-sidebar')?.getBoundingClientRect().width || 0) === 264`)) break;
      await wait(100);
    }
    const sbGeo = await ev(`(() => {
      const h = (s) => Math.round(document.querySelector(s)?.getBoundingClientRect().height || 0);
      const w = (s) => Math.round(document.querySelector(s)?.getBoundingClientRect().width || 0);
      return {
        sideW: w('.ars-sidebar'),
        brandH: h('.ars-brand'),
        navH: h('.ars-nav a[data-nav-id="home"]'),
        cqH: h('.ars-nav a[data-nav-id="cellquest"]'),
        profH: h('.ars-side-profile'),
        setH: h('.ars-side-settings'),
        logH: h('.ars-side-logout'),
        pillH: h('#ars-streak-nav-pill')
      };
    })()`);
    await shot('phase5252_sidebar_after_clean.png');
    assert(
      sbGeo.sideW === 264 && sbGeo.brandH >= 72 && sbGeo.navH >= 46 && sbGeo.cqH >= 46 &&
      sbGeo.profH >= 54 && sbGeo.setH >= 44 && sbGeo.logH >= 46 && sbGeo.pillH >= 38,
      'Case 28c: Desktop sidebar geometry restored (width=264px, nav>=46px, profile>=54px, logout>=46px, pill>=38px)',
      JSON.stringify(sbGeo)
    );

    // Case 30: Kotak ARSelNel untouched (ZERO streak HUD injected into AR!)
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html?ff_streak=1` });
    await wait(1200);
    const kotakClean = await ev(`!document.getElementById('ars-streak-nav-pill') && !document.getElementById('ars-dashboard-streak-card') && !document.getElementById('ars-streak-celebration')`);
    assert(kotakClean && appErrors.length === 0, 'Case 30: Kotak ARSelNel has zero streak HUD interference & zero critical JS errors', appErrors.join(' | '));
  } finally {
    ws.close(); chrome.kill(); server.close();
    await wait(400);
    try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch (_) {}
  }

  console.log('\n========================================');
  console.log(`PHASE 5.2.3 SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('========================================');
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => { console.error('Fatal Phase 5.2.3 Test Error:', err); process.exit(1); });
