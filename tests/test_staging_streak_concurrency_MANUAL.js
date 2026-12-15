/**
 * ARSelNel Phase 5.2.4.3 — Live Staging Integration, Auth, HTTP RPC & Concurrency Suite
 * =====================================================================================
 * TARGET: arselnel-staging ONLY (https://jvoejjhsofrgslbbyefh.supabase.co)
 *
 * Strictly aborts if STAGING_SUPABASE_URL is not the approved isolated staging project.
 * NEVER touches production .env or production Supabase.
 *
 * Verifies:
 *   1. Anonymous HTTP rejection on RPCs & all 3 streak tables
 *   2. Real Supabase Auth JWT sign-in (Student A & Student B)
 *   3. 5 concurrent first-ever check-ins (exactly 1 increment, 1 celebration, 0 dup errors)
 *   4. Actual database record counts (1 summary row, 1 active-day row, 0 dup freezes/achievements)
 *   5. 5 concurrent repeated check-ins (0 increments, 0 celebrations, identical streak)
 *   6. Monthly calendar retrieval via get_my_streak_overview + invalid year/month rejection
 *   7. Direct client REST PATCH/POST write rejection on streak tables
 *   8. Cross-account HTTP isolation (Student B gets [] for Student A on all 3 tables)
 *   9. Student B deferred check-in + 5 concurrent claim_streak_celebration() (exactly 1 true)
 *  10. Real frontend `assets/js/arselnel-streak.js` integration with live staging server data,
 *      logout clearing, account switching (Student A -> Logout -> Student B), and zero mock data
 *
 * USAGE:
 *   1. Copy `.env.staging.example` to `.env.staging` and fill in your staging key + 2 synthetic students.
 *   2. Run: node tests/test_staging_streak_concurrency_MANUAL.js
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ALLOWED_STAGING_URL = 'https://jvoejjhsofrgslbbyefh.supabase.co';

function loadEnvStaging() {
  const envPath = path.resolve(__dirname, '..', '.env.staging');
  if (!fs.existsSync(envPath)) {
    console.error('[ABORT] Missing .env.staging file. Copy .env.staging.example to .env.staging first.');
    process.exit(1);
  }
  const out = {};
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    out[key] = val;
  }
  return out;
}

async function signIn(baseUrl, anonKey, email, password) {
  const res = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, json };
}

async function callRpc(baseUrl, anonKey, jwt, fnName, payload) {
  const res = await fetch(`${baseUrl}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${jwt}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload || {})
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, body };
}

async function getRows(baseUrl, anonKey, jwt, table, query) {
  const res = await fetch(`${baseUrl}/rest/v1/${table}?${query}`, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${jwt}`
    }
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, body };
}

function createLiveFrontendHarness(baseUrl, anonKey) {
  const code = fs.readFileSync(path.resolve(__dirname, '..', 'assets', 'js', 'arselnel-streak.js'), 'utf8');
  let activeSession = null;

  const localStorageMap = new Map();
  const sandbox = {
    console,
    Date,
    Intl,
    Math,
    JSON,
    Promise,
    setTimeout,
    clearTimeout,
    URLSearchParams,
    location: {
      hostname: 'arselnel.vercel.app',
      origin: 'https://arselnel.vercel.app',
      pathname: '/papan_pemuka_pelajar/code.html',
      search: ''
    },
    navigator: { onLine: true },
    document: {
      visibilityState: 'visible',
      documentElement: { lang: 'ms' },
      body: { classList: { contains: () => false } },
      addEventListener: () => {},
      querySelector: () => null,
      querySelectorAll: () => [],
      getElementById: () => null
    },
    localStorage: {
      getItem: (k) => (localStorageMap.has(k) ? localStorageMap.get(k) : null),
      setItem: (k, v) => localStorageMap.set(k, String(v)),
      removeItem: (k) => localStorageMap.delete(k)
    },
    window: null
  };
  sandbox.window = sandbox;
  sandbox.window.addEventListener = () => {};
  sandbox.window.dispatchEvent = () => {};
  sandbox.window.CustomEvent = function CustomEvent(type, init) {
    this.type = type;
    this.detail = init && init.detail;
  };
  sandbox.window.ArselnelFeatureFlags = {
    isEnabled: (name) => name === 'dailyStreak'
  };
  sandbox.window.ArselnelSupabase = {
    getClient: () => ({
      auth: {
        getSession: async () => ({ data: { session: activeSession }, error: null })
      },
      rpc: async (fnName, params) => {
        if (!activeSession || !activeSession.access_token) {
          return { data: null, error: { message: 'Authentication required', code: '42501' } };
        }
        const r = await callRpc(baseUrl, anonKey, activeSession.access_token, fnName, params);
        if (!r.ok) return { data: null, error: r.body || { message: `HTTP ${r.status}` } };
        return { data: r.body, error: null };
      }
    })
  };

  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);

  return {
    setSession: (session) => { activeSession = session; },
    streak: sandbox.window.ArselnelStreak
  };
}

async function run() {
  const env = loadEnvStaging();
  const baseUrl = (env.STAGING_SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = env.STAGING_SUPABASE_ANON_KEY || '';
  const emailA = env.STAGING_STUDENT_A_EMAIL || env.STAGING_TEST_STUDENT_EMAIL || '';
  const passA = env.STAGING_STUDENT_A_PASSWORD || env.STAGING_TEST_STUDENT_PASSWORD || '';
  const emailB = env.STAGING_STUDENT_B_EMAIL || '';
  const passB = env.STAGING_STUDENT_B_PASSWORD || '';

  // HARDCODED PRODUCTION PROTECTION GUARD
  if (baseUrl !== ALLOWED_STAGING_URL) {
    console.error(`[SAFETY ABORT] Refusing to run against "${baseUrl}".`);
    console.error(`Only the approved isolated staging project (${ALLOWED_STAGING_URL}) is allowed.`);
    process.exit(1);
  }
  if (!anonKey || anonKey.includes('PASTE_')) {
    console.error('[ABORT] Set STAGING_SUPABASE_ANON_KEY in .env.staging.');
    process.exit(1);
  }
  if (!emailA || !passA || !emailB || !passB) {
    console.error('[ABORT] Set STAGING_STUDENT_A_* and STAGING_STUDENT_B_* in .env.staging.');
    process.exit(1);
  }

  let passed = 0;
  let failed = 0;
  function assert(cond, label, detail) {
    if (cond) {
      passed++;
      console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`);
    } else {
      failed++;
      console.error(`  FAIL: ${label}${detail ? ' -> ' + detail : ''}`);
    }
  }

  console.log(`\n=== ARSelNel Phase 5.2.4.3 Live Staging Integration & Concurrency Test ===`);
  console.log(`Target: ${baseUrl}\n`);

  // 1. Anonymous HTTP rejection
  const anonRpc = await callRpc(baseUrl, anonKey, anonKey, 'record_daily_streak_checkin', { p_claim_celebration: true });
  assert(anonRpc.status === 401 || anonRpc.status === 403, 'Anonymous HTTP call to record_daily_streak_checkin rejected', `HTTP ${anonRpc.status}`);

  const anonTbl1 = await getRows(baseUrl, anonKey, anonKey, 'user_daily_streaks', 'select=*');
  const anonTbl2 = await getRows(baseUrl, anonKey, anonKey, 'user_daily_streak_days', 'select=*');
  const anonTbl3 = await getRows(baseUrl, anonKey, anonKey, 'user_streak_achievements', 'select=*');
  assert(
    [anonTbl1.status, anonTbl2.status, anonTbl3.status].every((s) => s === 401 || s === 403),
    'Anonymous HTTP SELECT rejected on all 3 streak tables',
    `HTTP ${anonTbl1.status}/${anonTbl2.status}/${anonTbl3.status}`
  );

  // 2. Real Supabase Auth Sign-In (Student A & Student B)
  const authA = await signIn(baseUrl, anonKey, emailA, passA);
  const jwtA = authA.json && authA.json.access_token;
  const uidA = authA.json && authA.json.user && authA.json.user.id;
  assert(authA.ok && Boolean(jwtA) && Boolean(uidA), 'Student A authenticated via real Supabase Auth JWT', uidA ? `uid=${uidA.slice(0, 8)}...` : JSON.stringify(authA.json));

  const authB = await signIn(baseUrl, anonKey, emailB, passB);
  const jwtB = authB.json && authB.json.access_token;
  const uidB = authB.json && authB.json.user && authB.json.user.id;
  assert(authB.ok && Boolean(jwtB) && Boolean(uidB), 'Student B authenticated via real Supabase Auth JWT', uidB ? `uid=${uidB.slice(0, 8)}...` : JSON.stringify(authB.json));

  if (!jwtA || !jwtB) {
    console.error('\n[ABORT] Both Student A and Student B must exist in arselnel-staging Auth -> Users (Auto Confirm ON).');
    process.exit(1);
  }

  // Verify Student A starts fresh (0 existing rows) before first-ever concurrency test
  const preA = await getRows(baseUrl, anonKey, jwtA, 'user_daily_streaks', `user_id=eq.${uidA}&select=*`);
  const isFreshA = Array.isArray(preA.body) && preA.body.length === 0;
  assert(
    isFreshA,
    'Student A starts with 0 streak rows (true first-ever concurrent check-in preconditions)',
    isFreshA ? 'rows=0' : `Found ${preA.body?.length} existing row(s) — reset synthetic staging rows before re-running`
  );

  // 3. FIVE CONCURRENT FIRST-EVER CHECK-INS (Student A)
  const firstWave = await Promise.all(
    Array.from({ length: 5 }, () => callRpc(baseUrl, anonKey, jwtA, 'record_daily_streak_checkin', { p_claim_celebration: true }))
  );
  const firstAllOk = firstWave.every((r) => r.status === 200 && r.body && r.body.eligible === true);
  assert(firstAllOk, 'All 5 concurrent first-ever check-ins returned HTTP 200 (zero race/duplicate-key errors)');

  const firstInc = firstWave.filter((r) => r.body && r.body.incremented === true).length;
  const firstCel = firstWave.filter((r) => r.body && r.body.should_celebrate === true).length;
  const firstStreaks = [...new Set(firstWave.map((r) => r.body && r.body.current_streak))];
  const firstFreezesUsed = firstWave.reduce((acc, r) => acc + ((r.body && r.body.freezes_used_now) || 0), 0);

  assert(firstInc === 1, 'Exactly 1 of 5 concurrent first-ever check-ins incremented streak', `incremented=${firstInc}`);
  assert(firstCel === 1, 'Exactly 1 of 5 concurrent first-ever check-ins won daily celebration', `celebrated=${firstCel}`);
  assert(firstStreaks.length === 1 && firstStreaks[0] === 1, 'All 5 parallel responses converged on current_streak=1', `streaks=${JSON.stringify(firstStreaks)}`);
  assert(firstFreezesUsed === 0, 'Zero duplicate freeze consumption on first-ever check-in', `freezes_used_now_sum=${firstFreezesUsed}`);

  // 4. ACTUAL DATABASE RECORD COUNTS (Student A)
  const sumRowsA = await getRows(baseUrl, anonKey, jwtA, 'user_daily_streaks', `user_id=eq.${uidA}&select=*`);
  const dayRowsA = await getRows(baseUrl, anonKey, jwtA, 'user_daily_streak_days', `user_id=eq.${uidA}&select=*`);
  const achRowsA = await getRows(baseUrl, anonKey, jwtA, 'user_streak_achievements', `user_id=eq.${uidA}&select=*`);

  assert(
    Array.isArray(sumRowsA.body) && sumRowsA.body.length === 1 && sumRowsA.body[0].current_streak === 1 && sumRowsA.body[0].freeze_balance === 2,
    'DB user_daily_streaks has exactly 1 row (current_streak=1, freeze_balance=2)',
    JSON.stringify({ rows: sumRowsA.body?.length, streak: sumRowsA.body?.[0]?.current_streak, freeze: sumRowsA.body?.[0]?.freeze_balance })
  );
  assert(
    Array.isArray(dayRowsA.body) && dayRowsA.body.length === 1 && dayRowsA.body[0].day_status === 'active',
    'DB user_daily_streak_days has exactly 1 active-day row',
    JSON.stringify({ rows: dayRowsA.body?.length, status: dayRowsA.body?.[0]?.day_status, date: dayRowsA.body?.[0]?.activity_date })
  );
  assert(
    Array.isArray(achRowsA.body) && achRowsA.body.length === 0,
    'DB user_streak_achievements has 0 premature/duplicate records on Day 1',
    `rows=${achRowsA.body?.length}`
  );

  // 5. FIVE CONCURRENT REPEATED CHECK-INS (Student A)
  const repeatWave = await Promise.all(
    Array.from({ length: 5 }, () => callRpc(baseUrl, anonKey, jwtA, 'record_daily_streak_checkin', { p_claim_celebration: true }))
  );
  const repeatInc = repeatWave.filter((r) => r.body && r.body.incremented === true).length;
  const repeatCel = repeatWave.filter((r) => r.body && r.body.should_celebrate === true).length;
  const repeatStreaks = [...new Set(repeatWave.map((r) => r.body && r.body.current_streak))];
  assert(
    repeatWave.every((r) => r.status === 200) && repeatInc === 0 && repeatCel === 0 && repeatStreaks.length === 1 && repeatStreaks[0] === 1,
    '5 concurrent repeated check-ins caused 0 increments and 0 celebrations',
    JSON.stringify({ repeatInc, repeatCel, repeatStreaks })
  );

  const dupCel = await callRpc(baseUrl, anonKey, jwtA, 'claim_streak_celebration', {});
  assert(dupCel.status === 200 && dupCel.body && dupCel.body.claimed === false, 'Subsequent claim_streak_celebration() returns claimed=false', JSON.stringify(dupCel.body));

  // 6. MONTHLY CALENDAR RETRIEVAL & PARAMETER VALIDATION
  const ovA = await callRpc(baseUrl, anonKey, jwtA, 'get_my_streak_overview', {});
  assert(
    ovA.status === 200 && ovA.body && ovA.body.timezone === 'Asia/Kuala_Lumpur' && Array.isArray(ovA.body.days) && ovA.body.days.length === 1 && ovA.body.days[0].status === 'active',
    'get_my_streak_overview() returns accurate MYT monthly calendar with 1 active day',
    JSON.stringify({ tz: ovA.body?.timezone, ym: `${ovA.body?.year}-${ovA.body?.month}`, days: ovA.body?.days })
  );

  const badOv = await callRpc(baseUrl, anonKey, jwtA, 'get_my_streak_overview', { p_year: 1999, p_month: 0 });
  assert(badOv.status === 400 && badOv.body && badOv.body.code === '22023', 'Invalid calendar parameters (1999, 0) rejected with HTTP 400 / 22023', JSON.stringify({ status: badOv.status, code: badOv.body?.code }));

  // 7. DIRECT CLIENT REST WRITE REJECTION
  const patchRes = await fetch(`${baseUrl}/rest/v1/user_daily_streaks?user_id=eq.${uidA}`, {
    method: 'PATCH',
    headers: { apikey: anonKey, Authorization: `Bearer ${jwtA}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ current_streak: 999 })
  });
  const postAchRes = await fetch(`${baseUrl}/rest/v1/user_streak_achievements`, {
    method: 'POST',
    headers: { apikey: anonKey, Authorization: `Bearer ${jwtA}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: uidA, achievement_id: 'streak_100', milestone_days: 100 })
  });
  assert(
    (patchRes.status === 401 || patchRes.status === 403) && (postAchRes.status === 401 || postAchRes.status === 403),
    'Direct client REST PATCH/POST writes rejected by Postgres privileges',
    `PATCH=${patchRes.status}, POST=${postAchRes.status}`
  );

  // 8. ACTUAL CROSS-ACCOUNT HTTP ISOLATION (Student B -> Student A)
  const crossSum = await getRows(baseUrl, anonKey, jwtB, 'user_daily_streaks', `user_id=eq.${uidA}&select=*`);
  const crossDay = await getRows(baseUrl, anonKey, jwtB, 'user_daily_streak_days', `user_id=eq.${uidA}&select=*`);
  const crossAch = await getRows(baseUrl, anonKey, jwtB, 'user_streak_achievements', `user_id=eq.${uidA}&select=*`);
  assert(
    crossSum.status === 200 && Array.isArray(crossSum.body) && crossSum.body.length === 0 &&
    crossDay.status === 200 && Array.isArray(crossDay.body) && crossDay.body.length === 0 &&
    crossAch.status === 200 && Array.isArray(crossAch.body) && crossAch.body.length === 0,
    'Cross-account HTTP isolation: Student B sees 0 rows of Student A across all 3 tables',
    `counts=${crossSum.body?.length}/${crossDay.body?.length}/${crossAch.body?.length}`
  );

  // 9. DEFERRED CELEBRATION CONCURRENCY (Student B: 5 parallel claim_streak_celebration calls)
  const preB = await getRows(baseUrl, anonKey, jwtB, 'user_daily_streaks', `user_id=eq.${uidB}&select=*`);
  const isFreshB = Array.isArray(preB.body) && preB.body.length === 0;
  assert(isFreshB, 'Student B starts with 0 streak rows before deferred celebration concurrency test', `rows=${preB.body?.length}`);

  const defB = await callRpc(baseUrl, anonKey, jwtB, 'record_daily_streak_checkin', { p_claim_celebration: false });
  assert(
    defB.status === 200 && defB.body && defB.body.incremented === true && defB.body.should_celebrate === true && defB.body.last_celebrated_date === null,
    'Student B deferred check-in increments streak without claiming celebration yet',
    JSON.stringify({ streak: defB.body?.current_streak, lastCel: defB.body?.last_celebrated_date })
  );

  const celWaveB = await Promise.all(
    Array.from({ length: 5 }, () => callRpc(baseUrl, anonKey, jwtB, 'claim_streak_celebration', {}))
  );
  const celWinsB = celWaveB.filter((r) => r.status === 200 && r.body && r.body.claimed === true).length;
  const celLossesB = celWaveB.filter((r) => r.status === 200 && r.body && r.body.claimed === false).length;
  assert(
    celWinsB === 1 && celLossesB === 4,
    '5 concurrent claim_streak_celebration() calls produced exactly 1 winner and 4 rejections',
    `claimed_true=${celWinsB}, claimed_false=${celLossesB}`
  );

  // 10. FRONTEND INTEGRATION (assets/js/arselnel-streak.js) + LOGOUT + ACCOUNT SWITCHING + NO MOCK DATA
  const fe = createLiveFrontendHarness(baseUrl, anonKey);

  // 10a. Student A login -> real server-confirmed data (NOT local_preview mock)
  fe.setSession({ access_token: jwtA, user: { id: uidA, email: emailA } });
  const feA = await fe.streak.service.checkin({
    userOverride: { id: uidA, email: emailA, role: 'student', isGuest: false },
    strictAuthOnly: true
  });
  assert(
    feA && feA.status === 'ready' && feA.source === 'supabase' && feA.record && feA.record.current_streak === 1 && feA.userId === uidA,
    'Frontend arselnel-streak.js loads Student A server-confirmed data (source=supabase, zero mock)',
    JSON.stringify({ status: feA?.status, source: feA?.source, streak: feA?.record?.current_streak, uid: feA?.userId?.slice(0, 8) })
  );

  // 10b. Logout clears session & state
  fe.setSession(null);
  const feOut = await fe.streak.service.checkin({ userOverride: null, strictAuthOnly: true });
  assert(
    feOut && feOut.status === 'unauthenticated' && feOut.source === 'none' && !feOut.record && !feOut.userId,
    'Frontend logout clears streak state cleanly (no stale Student A data, no mock fallback)',
    JSON.stringify({ status: feOut?.status, source: feOut?.source, hasRecord: Boolean(feOut?.record) })
  );

  // 10c. Switch to Student B -> isolated server-confirmed data for Student B
  fe.setSession({ access_token: jwtB, user: { id: uidB, email: emailB } });
  const feB = await fe.streak.service.checkin({
    userOverride: { id: uidB, email: emailB, role: 'student', isGuest: false },
    strictAuthOnly: true
  });
  assert(
    feB && feB.status === 'ready' && feB.source === 'supabase' && feB.record && feB.record.current_streak === 1 && feB.userId === uidB && feB.userId !== uidA,
    'Account switch to Student B loads isolated Student B server data (zero Student A leakage)',
    JSON.stringify({ status: feB?.status, source: feB?.source, streak: feB?.record?.current_streak, uid: feB?.userId?.slice(0, 8) })
  );

  console.log(`\n=============================================================`);
  console.log(`PHASE 5.2.4.3 LIVE STAGING SUMMARY: ${passed} passed, ${failed} failed`);
  console.log(`=============================================================\n`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('[ERROR]', err);
  process.exit(1);
});
