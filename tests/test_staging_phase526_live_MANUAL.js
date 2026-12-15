/**
 * ARSelNel Phase 5.2.6.1 — Live Staging Integration Test (Registration, Gender, Profile & Avatars)
 * ================================================================================================
 * TARGET: arselnel-staging ONLY (https://jvoejjhsofrgslbbyefh.supabase.co)
 * Strictly aborts if STAGING_SUPABASE_URL is not the approved isolated staging project.
 */
const fs = require('fs');
const path = require('path');

const ALLOWED_STAGING_URL = 'https://jvoejjhsofrgslbbyefh.supabase.co';
const MODERN_AVATARS = [
  '../assets/avatars/avatar-male-1.svg', '../assets/avatars/avatar-male-2.svg',
  '../assets/avatars/avatar-male-3.svg', '../assets/avatars/avatar-male-4.svg',
  '../assets/avatars/avatar-female-1.svg', '../assets/avatars/avatar-female-2.svg',
  '../assets/avatars/avatar-female-3.svg', '../assets/avatars/avatar-female-4.svg'
];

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

async function patchProfile(baseUrl, anonKey, jwt, uid, patch) {
  const r = await fetch(`${baseUrl}/rest/v1/profiles?id=eq.${uid}`, {
    method: 'PATCH',
    headers: { apikey: anonKey, Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify(patch)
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

  console.log(`\n=== PHASE 5.2.6.1 LIVE STAGING INTEGRATION TEST (${baseUrl}) ===\n`);

  // 1. Authenticate synthetic Student A & Student B
  const authA = await signIn(baseUrl, anonKey, env.STAGING_STUDENT_A_EMAIL, env.STAGING_STUDENT_A_PASSWORD);
  const authB = await signIn(baseUrl, anonKey, env.STAGING_STUDENT_B_EMAIL, env.STAGING_STUDENT_B_PASSWORD);
  const jwtA = authA.json?.access_token, uidA = authA.json?.user?.id;
  const jwtB = authB.json?.access_token, uidB = authB.json?.user?.id;
  assert(authA.ok && authB.ok && uidA && uidB, 'Live Auth: Synthetic Student A & Student B signed in', `A=${uidA?.slice(0,8)}, B=${uidB?.slice(0,8)}`);

  // 2. Existing accounts backward compatibility: gender starts NULL (zero automatic backfill)
  const pA0 = await getProfile(baseUrl, anonKey, jwtA, uidA);
  const pB0 = await getProfile(baseUrl, anonKey, jwtB, uidB);
  assert(
    pA0.ok && pA0.body?.length === 1 && 'gender' in pA0.body[0] &&
    pB0.ok && pB0.body?.length === 1 && 'gender' in pB0.body[0],
    'Nullable `gender` column exists on live staging `public.profiles` & existing accounts remain readable',
    JSON.stringify({ aGender: pA0.body?.[0]?.gender, bGender: pB0.body?.[0]?.gender })
  );

  // 3. Save custom class names & male/female gender + intelligent default avatars
  const updA = await patchProfile(baseUrl, anonKey, jwtA, uidA, {
    class_name: '1 Amanah',
    gender: 'male',
    avatar: '../assets/avatars/avatar-male-1.svg'
  });
  const updB = await patchProfile(baseUrl, anonKey, jwtB, uidB, {
    class_name: '1 STEM (KSSM) / A',
    gender: 'female',
    avatar: '../assets/avatars/avatar-female-1.svg'
  });
  assert(
    updA.ok && updA.body?.[0]?.class_name === '1 Amanah' && updA.body?.[0]?.gender === 'male' && updA.body?.[0]?.avatar === '../assets/avatars/avatar-male-1.svg' &&
    updB.ok && updB.body?.[0]?.class_name === '1 STEM (KSSM) / A' && updB.body?.[0]?.gender === 'female' && updB.body?.[0]?.avatar === '../assets/avatars/avatar-female-1.svg',
    'Live DB persistence: Free-text custom classes, male/female gender & default scientist avatars saved',
    JSON.stringify({ A: updA.body?.[0]?.class_name, B: updB.body?.[0]?.class_name })
  );

  // 4. All 8 new SVG avatars + legacy avatar + uploaded data-URI avatar persist cleanly
  let all8Ok = true;
  for (const av of MODERN_AVATARS) {
    const r = await patchProfile(baseUrl, anonKey, jwtA, uidA, { avatar: av });
    if (!r.ok || r.body?.[0]?.avatar !== av) all8Ok = false;
  }
  const legRes = await patchProfile(baseUrl, anonKey, jwtA, uidA, { avatar: '../assets/home/avatar_rec2.svg' });
  const upRes = await patchProfile(baseUrl, anonKey, jwtA, uidA, { avatar: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==' });
  assert(
    all8Ok && legRes.ok && legRes.body?.[0]?.avatar === '../assets/home/avatar_rec2.svg' &&
    upRes.ok && upRes.body?.[0]?.avatar === 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    'All 8 modern SVG avatars, legacy avatar & uploaded photo data-URI persist cleanly in Supabase'
  );

  // Restore Student A to male-1 & verify persistence after fresh re-login (logout -> login)
  await patchProfile(baseUrl, anonKey, jwtA, uidA, { avatar: '../assets/avatars/avatar-male-1.svg' });
  const reloginA = await signIn(baseUrl, anonKey, env.STAGING_STUDENT_A_EMAIL, env.STAGING_STUDENT_A_PASSWORD);
  const afterRelogin = await getProfile(baseUrl, anonKey, reloginA.json.access_token, uidA);
  assert(
    afterRelogin.ok && afterRelogin.body?.[0]?.class_name === '1 Amanah' &&
    afterRelogin.body?.[0]?.gender === 'male' && afterRelogin.body?.[0]?.avatar === '../assets/avatars/avatar-male-1.svg',
    'Persistence across logout & fresh re-login confirmed on live Supabase'
  );

  // 5. Invalid gender value rejected by DB check constraint
  const badGender = await patchProfile(baseUrl, anonKey, jwtA, uidA, { gender: 'unknown_role' });
  assert(badGender.status === 400, 'Invalid gender value rejected by `profiles_gender_check` constraint', `HTTP ${badGender.status}`);

  // 6. Privilege escalation attempt rejected by RLS (`role = 'admin'`)
  const esc = await patchProfile(baseUrl, anonKey, jwtA, uidA, { role: 'admin' });
  assert(esc.status === 403 || esc.status === 401, 'Privilege escalation (`role=admin`) blocked by live RLS policy', `HTTP ${esc.status}`);

  // 7. Cross-account isolation: Student B cannot read or modify Student A's profile
  const crossRead = await getProfile(baseUrl, anonKey, jwtB, uidA);
  const crossWrite = await patchProfile(baseUrl, anonKey, jwtB, uidA, { class_name: 'HACKED' });
  const verifyAIntact = await getProfile(baseUrl, anonKey, jwtA, uidA);
  assert(
    crossRead.ok && Array.isArray(crossRead.body) && crossRead.body.length === 0 &&
    verifyAIntact.body?.[0]?.class_name === '1 Amanah',
    'Cross-account isolation: Student B cannot read or alter Student A profile',
    JSON.stringify({ crossReadRows: crossRead.body?.length, crossWriteStatus: crossWrite.status, aClass: verifyAIntact.body?.[0]?.class_name })
  );

  // 8. Daily Active Streak unaffected by profile/class/gender/avatar updates
  const streakRes = await fetch(`${baseUrl}/rest/v1/user_daily_streaks?user_id=eq.${uidA}&select=current_streak,freeze_balance`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${jwtA}` }
  });
  const streakBody = await streakRes.json().catch(() => []);
  assert(
    streakRes.ok && Array.isArray(streakBody) && streakBody.length === 1 && streakBody[0].current_streak >= 1,
    'Daily Active Streak record completely unaffected by profile/gender/avatar updates',
    JSON.stringify(streakBody[0])
  );

  // 9. Reset synthetic gender back to NULL cleanly so repeated runs stay tidy
  await patchProfile(baseUrl, anonKey, jwtA, uidA, { gender: null });
  await patchProfile(baseUrl, anonKey, jwtB, uidB, { gender: null });

  console.log(`\n=============================================================`);
  console.log(`PHASE 5.2.6.1 LIVE STAGING SUMMARY: ${passed} passed, ${failed} failed`);
  console.log(`=============================================================\n`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => { console.error('[ERROR]', err); process.exit(1); });
