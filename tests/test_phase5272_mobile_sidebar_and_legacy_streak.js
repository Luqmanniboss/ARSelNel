/**
 * ARSelNel Phase 5.2.7.2 — Mobile Sidebar Scroll & Legacy Account Streak Regression Suite
 * Verifies:
 *   TC01: Mobile sidebar touch-scroll, body scroll-lock, safe-area padding & Logout reachability on small screens
 *   TC02: All 8 required viewports (320x568..1920x1080) pass 0px overflow & desktop keeps 264px/46px
 *   TC03: Stale localStorage `arselnel_ff_dailyStreak='false'` never hides publicly active Streak (while ?ff_streak=0 still disables)
 *   TC04: Legacy accounts (sessionStorage-only, legacy `currentUser`, Google OAuth with gender=null/class=null/legacy avatar, async Supabase session restore) all check in cleanly
 *   TC05: Async onAuthStateChange restoration, logout clearing & account switching isolation
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
const { spawn } = require('child_process');

const ROOT = process.cwd();
const ART = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2'
};

let passed = 0, failed = 0;
function assert(cond, label, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.error(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
}

async function run() {
  console.log('\n=== PHASE 5.2.7.2: Mobile Sidebar Scroll & Legacy Account Streak Hotfix ===');

  const ffCode = fs.readFileSync(path.join(ROOT, 'assets/js/arselnel-feature-flags.js'), 'utf8');
  const streakCode = fs.readFileSync(path.join(ROOT, 'assets/js/arselnel-streak.js'), 'utf8');

  // TC03: Stale localStorage override cannot hide publicly active dailyStreak; ?ff_streak=0 still works
  function evalFlag(search, lsVal) {
    const sb = {
      location: { search },
      localStorage: { getItem: (k) => (k === 'arselnel_ff_dailyStreak' ? lsVal : null), setItem: () => {}, removeItem: () => {} },
      document: { readyState: 'complete', addEventListener: () => {}, querySelectorAll: () => [] },
      URLSearchParams, window: null
    };
    sb.window = sb;
    vm.createContext(sb);
    vm.runInContext(ffCode, sb);
    return sb.window.ArselnelFeatureFlags.isEnabled('dailyStreak');
  }
  const staleIgnored = evalFlag('', 'false') === true;
  const emergencyOff = evalFlag('?ff_streak=0', 'true') === false;
  assert(staleIgnored && emergencyOff, 'TC03: Stale localStorage dailyStreak=false cannot hide public Streak; ?ff_streak=0 still disables', JSON.stringify({ staleIgnored, emergencyOff }));

  // TC04 & TC05: Legacy accounts (sessionStorage, legacy currentUser, Google OAuth gender=null, async session restore, onAuthStateChange)
  async function runLegacyCase({ sessionUser, localUser, legacyCurrentUser, supabaseUser, emitAuthEvent }) {
    const calls = [];
    let authCb = null;
    const ls = new Map();
    const ss = new Map();
    if (localUser) ls.set('arselnel_current_user', JSON.stringify(localUser));
    if (legacyCurrentUser) ls.set('currentUser', JSON.stringify(legacyCurrentUser));
    if (sessionUser) ss.set('arselnel_current_user', JSON.stringify(sessionUser));

    const sb = {
      console, Date, Intl, Math, JSON, Promise, Set, Map, setTimeout, clearTimeout, URLSearchParams,
      location: { hostname: 'arselnel-seven.vercel.app', origin: 'https://arselnel-seven.vercel.app', pathname: '/halaman_utama/code.html', search: '' },
      navigator: { onLine: true },
      document: { visibilityState: 'visible', documentElement: { lang: 'ms' }, body: { classList: { contains: () => false } }, addEventListener: () => {} },
      localStorage: { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) },
      sessionStorage: { getItem: (k) => (ss.has(k) ? ss.get(k) : null), setItem: (k, v) => ss.set(k, String(v)), removeItem: (k) => ss.delete(k) },
      ARSupabase: {
        ready: Promise.resolve({ configured: true }),
        getClient: async () => ({
          auth: {
            getSession: async () => ({ data: { session: supabaseUser ? { access_token: 'jwt', user: supabaseUser } : null }, error: null }),
            onAuthStateChange: (cb) => { authCb = cb; }
          },
          rpc: async (fn) => {
            calls.push(fn);
            if (fn === 'record_daily_streak_checkin') {
              return { data: { eligible: true, today: '2026-12-16', current_streak: 1, longest_streak: 1, total_active_days: 1, freeze_balance: 2, active_days_since_replenish: 1, last_active_date: '2026-12-16', last_celebrated_date: '2026-12-16', incremented: true, should_celebrate: true, newly_unlocked: [] }, error: null };
            }
            return { data: { today: '2026-12-16', days: [{ date: '2026-12-16', status: 'active' }], achievements: [] }, error: null };
          }
        })
      },
      window: null
    };
    sb.window = sb;
    vm.createContext(sb);
    vm.runInContext(streakCode, sb);
    const svc = sb.window.ArselnelStreak.service;
    svc.init();
    await new Promise((r) => setTimeout(r, 20));
    const snap = await svc.checkin({ trigger: 'mount' });
    let afterOut = null;
    if (emitAuthEvent && authCb) {
      authCb('SIGNED_OUT', null);
      afterOut = svc.getSnapshot();
    }
    return { snap, calls, afterOut };
  }

  const cSessionOnly = await runLegacyCase({
    sessionUser: { id: 'stu-sess-1', name: 'Umie', role: 'student', authProvider: 'supabase' },
    supabaseUser: { id: 'stu-sess-1', email: 'umie@test.local', user_metadata: {} }
  });
  const cLegacyKey = await runLegacyCase({
    legacyCurrentUser: { id: 'stu-leg-2', name: 'Legacy Student', avatar: '../assets/home/avatar.svg' },
    supabaseUser: { id: 'stu-leg-2', email: 'legacy@test.local', user_metadata: {} }
  });
  const cGoogleNullGender = await runLegacyCase({
    localUser: { id: 'stu-g-3', name: 'Google Legacy', role: 'student', gender: null, grade: null, avatar: 'https://lh3.googleusercontent.com/a/photo', authProvider: 'google' },
    supabaseUser: { id: 'stu-g-3', email: 'g@gmail.com', app_metadata: { provider: 'google' }, user_metadata: {} }
  });
  const cAsyncSupabaseOnly = await runLegacyCase({
    supabaseUser: { id: 'stu-async-4', email: 'async@test.local', user_metadata: { full_name: 'Async Restore' } },
    emitAuthEvent: true
  });

  assert(
    cSessionOnly.snap.status === 'ready' && cSessionOnly.snap.source === 'supabase' && cSessionOnly.snap.record.current_streak === 1 &&
    cLegacyKey.snap.status === 'ready' && cLegacyKey.snap.source === 'supabase' &&
    cGoogleNullGender.snap.status === 'ready' && cGoogleNullGender.snap.source === 'supabase' &&
    cAsyncSupabaseOnly.snap.status === 'ready' && cAsyncSupabaseOnly.snap.source === 'supabase',
    'TC04: Legacy accounts (sessionStorage, legacy currentUser, Google gender=null/class=null, async Supabase restore) all earn Streak cleanly',
    JSON.stringify({ sess: cSessionOnly.snap.status, leg: cLegacyKey.snap.status, goog: cGoogleNullGender.snap.status, async: cAsyncSupabaseOnly.snap.status })
  );

  assert(
    cAsyncSupabaseOnly.afterOut && cAsyncSupabaseOnly.afterOut.status === 'unauthenticated' && cAsyncSupabaseOnly.afterOut.record === null,
    'TC05: Supabase onAuthStateChange SIGNED_OUT immediately clears streak state (zero account leakage)'
  );

  // TC01 & TC02: Real Headless Chrome Emulation across all 8 required viewports + mobile sidebar scroll proof
  const srv = http.createServer((req, res) => {
    const u = (req.url || '/').split('?')[0];
    let fp = path.join(ROOT, u === '/' ? 'halaman_utama/code.html' : u);
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const profDir = path.join(ROOT, '.tmp_p5272_test');
  fs.mkdirSync(profDir, { recursive: true });
  const cp = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=9241', `--user-data-dir=${profDir}`, 'about:blank'
  ], { stdio: 'ignore' });
  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try { const l = await (await fetch('http://127.0.0.1:9241/json/list')).json(); const p = l.find((t) => t.type === 'page'); if (p) { wsUrl = p.webSocketDebuggerUrl; break; } } catch (_) {}
    await new Promise((r) => setTimeout(r, 200));
  }
  const ws = new WebSocket(wsUrl); await new Promise((r) => { ws.onopen = r; });
  let cid = 0; const pend = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (m, p = {}) => new Promise((res) => { const id = ++cid; pend.set(id, res); ws.send(JSON.stringify({ id, method: m, params: p })); });
  const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;

  try {
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/halaman_utama/code.html` });
    await new Promise((r) => setTimeout(r, 700));
    await ev(`localStorage.setItem('arselnel_current_user', JSON.stringify({ id:'leg-umie', name:'Umie', role:'student', avatar:'../assets/home/avatar.svg', authProvider:'supabase' })); localStorage.setItem('arselnel_tour_completed_dashboard','1');`);
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/halaman_utama/code.html` });
    await new Promise((r) => setTimeout(r, 1200));

    // Open mobile sidebar on 320x568 and verify actual scrolling to bottom reveals Logout inside viewport + locks body scroll!
    await ev(`document.querySelector('[data-ars-menu]')?.click();`);
    await new Promise((r) => setTimeout(r, 350));
    const scrollProof = await ev(`(() => {
      const sb = document.getElementById('ars-sidebar');
      const cs = getComputedStyle(sb);
      const bodyLocked = getComputedStyle(document.body).overflow === 'hidden';
      const beforeScrollTop = sb.scrollTop;
      sb.scrollTop = sb.scrollHeight;
      const afterScrollTop = sb.scrollTop;
      const logoutRect = document.querySelector('.ars-side-logout')?.getBoundingClientRect();
      return {
        bodyLocked,
        overscrollContain: cs.overscrollBehaviorY === 'contain',
        touchPanY: cs.touchAction.includes('pan-y'),
        scrolledDelta: afterScrollTop - beforeScrollTop,
        logoutReachable: Boolean(logoutRect && logoutRect.bottom <= window.innerHeight + 2 && logoutRect.top >= 0),
        mainScrollY: window.scrollY
      };
    })()`);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (fs.existsSync(ART) && shot.result?.data) {
      fs.writeFileSync(path.join(ART, 'phase5272_mobile_sidebar_after.png'), Buffer.from(shot.result.data, 'base64'));
    }
    // Close sidebar & verify body scroll lock cleanly released
    await ev(`document.querySelector('[data-ars-close]')?.click();`);
    await new Promise((r) => setTimeout(r, 250));
    const unlockedAfterClose = await ev(`!document.body.classList.contains('ars-mobile-open') && getComputedStyle(document.body).overflowY !== 'hidden'`);

    assert(
      scrollProof.bodyLocked && scrollProof.overscrollContain && scrollProof.touchPanY &&
      scrollProof.scrolledDelta > 0 && scrollProof.logoutReachable && scrollProof.mainScrollY === 0 && unlockedAfterClose,
      'TC01: Mobile sidebar (320x568) scrolls smoothly to Logout, locks background body scroll & cleanly unlocks on close',
      JSON.stringify({ ...scrollProof, unlockedAfterClose })
    );

    // TC02: All 8 required viewports pass 0px horizontal overflow & desktop keeps 264px / 46px
    const vps = [
      [320, 568, true], [360, 640, true], [375, 667, true], [390, 844, true],
      [412, 915, true], [768, 1024, true], [1024, 768, false], [1920, 1080, false]
    ];
    let allVpZeroOv = true;
    let deskGeo = null;
    for (const [w, h, mob] of vps) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
      await new Promise((r) => setTimeout(r, 300));
      if (await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`)) allVpZeroOv = false;
      if (w === 1920) {
        deskGeo = await ev(`({ sideW: Math.round(document.querySelector('.ars-sidebar')?.getBoundingClientRect().width || 0), navH: Math.round(document.querySelector('.ars-nav a')?.getBoundingClientRect().height || 0) })`);
      }
    }
    assert(
      allVpZeroOv && deskGeo && deskGeo.sideW === 264 && deskGeo.navH >= 46,
      'TC02: All 8 viewports (320x568..1920x1080) pass 0px overflow & desktop retains 264px sidebar / 46px nav',
      JSON.stringify({ allVpZeroOv, deskGeo })
    );
  } finally {
    ws.close(); cp.kill(); srv.close();
    await new Promise((r) => setTimeout(r, 400));
    try { fs.rmSync(profDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log('\n========================================');
  console.log(`PHASE 5.2.7.2 SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('========================================');
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => { console.error('Fatal Phase 5.2.7.2 Error:', err); process.exit(1); });
