/**
 * ARSelNel Phase 5.2.4.2 — Optional Real Multi-Connection HTTP Concurrency & Auth Test
 * ====================================================================================
 * TARGET: arselnel-staging ONLY (https://jvoejjhsofrgslbbyefh.supabase.co)
 *
 * Unlike STAGING_03_RLS_RPC_VALIDATION.sql (which runs inside a single PostgreSQL
 * transaction using SET LOCAL ROLE), this script executes real parallel HTTP requests
 * across 5 simultaneous connections using a real Supabase Auth JWT to verify:
 *   1. Anonymous HTTP rejection on RPC & tables
 *   2. Real Supabase Auth JWT authentication
 *   3. Concurrent first-ever check-in race safety (5 parallel POSTs -> exactly 1 increment
 *      and at most 1 celebration claim, zero duplicate-key errors)
 *   4. Direct client REST PATCH rejection on public.user_daily_streaks
 *
 * USAGE:
 *   1. Run STAGING_01, STAGING_02, STAGING_03 in arselnel-staging SQL Editor first.
 *   2. Copy `.env.staging.example` to `.env.staging` and fill in your staging anon key
 *      and synthetic test student credentials.
 *   3. Run: node tests/test_staging_streak_concurrency_MANUAL.js
 */

const fs = require('fs');
const path = require('path');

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

async function run() {
  const env = loadEnvStaging();
  const baseUrl = (env.STAGING_SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = env.STAGING_SUPABASE_ANON_KEY || '';
  const email = env.STAGING_TEST_STUDENT_EMAIL || '';
  const password = env.STAGING_TEST_STUDENT_PASSWORD || '';

  // HARDCODED PRODUCTION PROTECTION GUARD
  if (baseUrl !== ALLOWED_STAGING_URL) {
    console.error(`[SAFETY ABORT] Refusing to run against "${baseUrl}".`);
    console.error(`Only the approved isolated staging project (${ALLOWED_STAGING_URL}) is allowed.`);
    process.exit(1);
  }
  if (!anonKey || anonKey.includes('PASTE_')) {
    console.error('[ABORT] Please set STAGING_SUPABASE_ANON_KEY in .env.staging.');
    process.exit(1);
  }
  if (!email || !password) {
    console.error('[ABORT] Please set STAGING_TEST_STUDENT_EMAIL and STAGING_TEST_STUDENT_PASSWORD in .env.staging.');
    process.exit(1);
  }

  let passed = 0;
  let failed = 0;
  function assert(cond, label, detail) {
    if (cond) {
      passed++;
      console.log(`  PASS: ${label}`);
    } else {
      failed++;
      console.error(`  FAIL: ${label}${detail ? ' -> ' + detail : ''}`);
    }
  }

  console.log(`\n=== ARSelNel Staging HTTP Concurrency & Auth Test (${baseUrl}) ===\n`);

  // 1. Anonymous RPC rejection
  const anonRpc = await fetch(`${baseUrl}/rest/v1/rpc/record_daily_streak_checkin`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ p_claim_celebration: true })
  });
  assert(
    anonRpc.status === 401 || anonRpc.status === 403,
    'Anonymous HTTP call to record_daily_streak_checkin rejected',
    `HTTP ${anonRpc.status}`
  );

  // 2. Anonymous table SELECT rejection
  const anonTable = await fetch(`${baseUrl}/rest/v1/user_daily_streaks?select=*`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
  });
  assert(
    anonTable.status === 401 || anonTable.status === 403,
    'Anonymous HTTP SELECT on user_daily_streaks rejected',
    `HTTP ${anonTable.status}`
  );

  // 3. Real Supabase Auth sign-in (synthetic staging student)
  const signInRes = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const signInJson = await signInRes.json().catch(() => ({}));
  const jwt = signInJson.access_token;
  assert(
    signInRes.ok && Boolean(jwt),
    'Synthetic staging student authenticated via real Supabase Auth JWT',
    signInRes.ok ? '' : JSON.stringify(signInJson)
  );
  if (!jwt) {
    console.error('\nCannot continue without a valid staging student JWT. Create the synthetic student user in arselnel-staging Auth -> Users (Auto Confirm User = ON) and re-run.');
    process.exit(1);
  }

  // 4. Fire 5 simultaneous HTTP check-in requests (real multi-connection concurrency!)
  const parallelCount = 5;
  const requests = Array.from({ length: parallelCount }, () =>
    fetch(`${baseUrl}/rest/v1/rpc/record_daily_streak_checkin`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${jwt}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ p_claim_celebration: true })
    }).then(async (r) => ({ status: r.status, body: await r.json().catch(() => null) }))
  );

  const results = await Promise.all(requests);
  const allOk = results.every((r) => r.status === 200 && r.body && r.body.eligible === true);
  assert(
    allOk,
    `All ${parallelCount} parallel HTTP check-ins succeeded with zero 500/duplicate-key errors`,
    JSON.stringify(results.map((r) => ({ status: r.status, err: r.body?.message })))
  );

  const incCount = results.filter((r) => r.body && r.body.incremented === true).length;
  const celCount = results.filter((r) => r.body && r.body.should_celebrate === true).length;
  const streaks = [...new Set(results.map((r) => r.body && r.body.current_streak))];

  assert(
    incCount <= 1,
    `At most 1 parallel request incremented streak (observed: ${incCount})`,
    `incCount=${incCount}`
  );
  assert(
    celCount <= 1,
    `At most 1 parallel request won daily celebration (observed: ${celCount})`,
    `celCount=${celCount}`
  );
  assert(
    streaks.length === 1 && streaks[0] >= 1,
    `All ${parallelCount} parallel responses converged on identical current_streak (${streaks.join(',')})`,
    `streaks=${JSON.stringify(streaks)}`
  );

  // 5. Direct client REST PATCH rejection on user_daily_streaks
  const directPatch = await fetch(`${baseUrl}/rest/v1/user_daily_streaks?user_id=eq.${signInJson.user.id}`, {
    method: 'PATCH',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${jwt}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ current_streak: 999 })
  });
  assert(
    directPatch.status === 401 || directPatch.status === 403,
    'Direct client REST PATCH on user_daily_streaks rejected by Postgres privileges',
    `HTTP ${directPatch.status}`
  );

  console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===\n`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('[ERROR]', err);
  process.exit(1);
});
