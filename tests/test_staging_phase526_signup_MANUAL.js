/**
 * ARSelNel Phase 5.2.6.2 — Live Staging Real Supabase Auth Signup & Trigger Verification
 * ======================================================================================
 * TARGET: arselnel-staging ONLY (https://jvoejjhsofrgslbbyefh.supabase.co)
 *
 * Prerequisite:
 *   1. Latest revised `STAGING_04_GENDER_PROFILE.sql` applied in `arselnel-staging`.
 *   2. `Confirm email` temporarily turned OFF in `arselnel-staging` Auth -> Providers -> Email
 *      (remember to restore it ON immediately after this test completes!).
 */
const fs = require('fs');
const path = require('path');

const ALLOWED_STAGING_URL = 'https://jvoejjhsofrgslbbyefh.supabase.co';

function loadEnvStaging() {
  const envPath = path.resolve(__dirname, '..', '.env.staging');
  if (!fs.existsSync(envPath)) { console.error('[ABORT] Missing .env.staging'); process.exit(1); }
  const out = {};
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq > 0) out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

async function signup(baseUrl, anonKey, email, password, data) {
  const r = await fetch(`${baseUrl}/auth/v1/signup`, {
    method: 'POST',
    headers: { apikey: anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, data })
  });
  return { ok: r.ok, status: r.status, json: await r.json().catch(() => ({})) };
}

async function signIn(baseUrl, anonKey, email, password) {
  const r = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return { ok: r.ok, status: r.status, json: await r.json().catch(() => ({})) };
}

async function getProfile(baseUrl, anonKey, jwt, uid) {
  const r = await fetch(`${baseUrl}/rest/v1/profiles?id=eq.${uid}&select=*`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${jwt}` }
  });
  return { ok: r.ok, status: r.status, body: await r.json().catch(() => null) };
}

async function run() {
  const env = loadEnvStaging();
  const baseUrl = (env.STAGING_SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = env.STAGING_SUPABASE_ANON_KEY || '';
  if (baseUrl !== ALLOWED_STAGING_URL) {
    console.error(`[SAFETY ABORT] Refusing to run against "${baseUrl}".`);
    process.exit(1);
  }

  let passed = 0, failed = 0;
  function assert(cond, label, detail = '') {
    if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
    else { failed++; console.error(`  FAIL: ${label}${detail ? ' -> ' + detail : ''}`); }
  }

  console.log(`\n=== PHASE 5.2.6.2 LIVE STAGING REAL SIGNUP & TRIGGER TEST ===`);
  console.log(`Target: ${baseUrl}\n`);

  // Snapshot existing Student A + Streak before new signups
  const authA = await signIn(baseUrl, anonKey, env.STAGING_STUDENT_A_EMAIL, env.STAGING_STUDENT_A_PASSWORD);
  const jwtA = authA.json?.access_token, uidA = authA.json?.user?.id;
  const preStreakA = await (await fetch(`${baseUrl}/rest/v1/user_daily_streaks?user_id=eq.${uidA}&select=current_streak,freeze_balance`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${jwtA}` }
  })).json().catch(() => []);

  const ts = Date.now();
  const emailM = `synth.m.${ts}@arselnelstaging.my`;
  const emailF = `synth.f.${ts}@arselnelstaging.my`;

  // 1. Real Male Student Signup with custom class + malicious `role: 'admin'` metadata
  const regM = await signup(baseUrl, anonKey, emailM, 'StagingTest_2026!', {
    full_name: 'Haziq Bin Ahmad',
    username: 'haziq',
    class_name: '1 Cemerlang',
    gender: 'male',
    avatar: '../assets/avatars/avatar-male-1.svg',
    role: 'admin'
  });
  const jwtM = regM.json?.access_token;
  const uidM = regM.json?.user?.id;
  assert(regM.ok && Boolean(jwtM) && Boolean(uidM), 'Real Male signup succeeded via /auth/v1/signup', `HTTP ${regM.status}, uid=${uidM?.slice(0, 8)}`);

  const profMRes = jwtM ? await getProfile(baseUrl, anonKey, jwtM, uidM) : { ok: false, body: [] };
  const pM = profMRes.body?.[0] || {};
  assert(
    pM.email === emailM &&
    pM.full_name === 'Haziq Bin Ahmad' &&
    pM.status === 'active' &&
    pM.class_name === '1 Cemerlang' &&
    pM.gender === 'male' &&
    pM.avatar === '../assets/avatars/avatar-male-1.svg' &&
    pM.role === 'student',
    'Male trigger populated email, full_name, status=active, class_name, gender=male, male-1 avatar & forced role=student (blocked role=admin)',
    JSON.stringify({ email: pM.email, status: pM.status, class_name: pM.class_name, gender: pM.gender, avatar: pM.avatar, role: pM.role })
  );

  // 2. Real Female Student Signup with custom class + malicious `role: 'superadmin'` metadata
  const regF = await signup(baseUrl, anonKey, emailF, 'StagingTest_2026!', {
    full_name: 'Nurin Binti Kamal',
    username: 'nurin',
    class_name: '1 Bestari',
    gender: 'female',
    avatar: '../assets/avatars/avatar-female-1.svg',
    role: 'superadmin'
  });
  const jwtF = regF.json?.access_token;
  const uidF = regF.json?.user?.id;
  assert(regF.ok && Boolean(jwtF) && Boolean(uidF), 'Real Female signup succeeded via /auth/v1/signup', `HTTP ${regF.status}, uid=${uidF?.slice(0, 8)}`);

  const profFRes = jwtF ? await getProfile(baseUrl, anonKey, jwtF, uidF) : { ok: false, body: [] };
  const pF = profFRes.body?.[0] || {};
  assert(
    pF.email === emailF &&
    pF.full_name === 'Nurin Binti Kamal' &&
    pF.status === 'active' &&
    pF.class_name === '1 Bestari' &&
    pF.gender === 'female' &&
    pF.avatar === '../assets/avatars/avatar-female-1.svg' &&
    pF.role === 'student',
    'Female trigger populated email, full_name, status=active, class_name, gender=female, female-1 avatar & forced role=student (blocked role=superadmin)',
    JSON.stringify({ email: pF.email, status: pF.status, class_name: pF.class_name, gender: pF.gender, avatar: pF.avatar, role: pF.role })
  );

  // 3. Cross-account & anon privacy check: neither anon nor Female can read Male's gender
  const anonProf = await fetch(`${baseUrl}/rest/v1/profiles?select=id,gender&limit=5`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
  });
  const anonRows = await anonProf.json().catch(() => null);
  const crossFM = jwtF && uidM ? await getProfile(baseUrl, anonKey, jwtF, uidM) : { body: [] };
  assert(
    (anonProf.status === 401 || anonProf.status === 403 || (Array.isArray(anonRows) && anonRows.length === 0)) &&
    Array.isArray(crossFM.body) && crossFM.body.length === 0,
    'Gender privacy enforced: anon API & cross-account queries return 0 rows',
    JSON.stringify({ anonStatus: anonProf.status, anonCount: Array.isArray(anonRows) ? anonRows.length : null, crossRows: crossFM.body?.length })
  );

  // 4. Existing Student A & Daily Active Streak completely unchanged
  const postStreakA = await (await fetch(`${baseUrl}/rest/v1/user_daily_streaks?user_id=eq.${uidA}&select=current_streak,freeze_balance`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${jwtA}` }
  })).json().catch(() => []);
  assert(
    JSON.stringify(preStreakA) === JSON.stringify(postStreakA) && postStreakA.length === 1,
    'Existing staging account & Daily Active Streak record remained 100% unchanged',
    JSON.stringify(postStreakA[0])
  );

  console.log(`\n=============================================================`);
  console.log(`PHASE 5.2.6.2 REAL SIGNUP SUMMARY: ${passed} passed, ${failed} failed`);
  console.log(`=============================================================\n`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => { console.error('[ERROR]', err); process.exit(1); });
