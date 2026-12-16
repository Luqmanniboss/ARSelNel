/**
 * ARSelNel Phase 5.2.4 — Secure Streak SQL Proposal, RPC Contract & Production Mock Isolation Suite
 *
 * NOTE: This suite validates static SQL security invariants, JS/RPC integration contracts,
 *       production mock-data isolation, and long-absence invariants.
 *       Real PostgreSQL / Supabase staging RLS execution is NOT_TESTED locally because
 *       no local PostgreSQL / Docker / Supabase CLI instance is installed.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = process.cwd();
let passed = 0, failed = 0;
function assert(cond, label, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.log(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
}

async function run() {
  console.log('\n=== PHASE 5.2.4: SQL Security Audit, RPC Contract & Production Mock Isolation ===');

  // TC01: Complete SQL Proposal Security & Concurrency Audit
  const sqlRel = 'supabase/proposals/202612150001_daily_active_streak_NOT_EXECUTED.sql';
  const sql = fs.readFileSync(path.join(ROOT, sqlRel), 'utf8');
  const checks = {
    outsideAutoMigrations: !sqlRel.startsWith('supabase/migrations/'),
    rlsAll3: (sql.match(/ENABLE ROW LEVEL SECURITY/gi) || []).length === 3,
    revokeTables: (sql.match(/REVOKE ALL ON public\.user_/gi) || []).length === 3,
    revokeSeqs: (sql.match(/REVOKE ALL ON SEQUENCE/gi) || []).length === 2,
    selectOnlyPolicies: (sql.match(/FOR SELECT TO authenticated/gi) || []).length === 3 &&
                        !/CREATE POLICY[\s\S]{0,120}FOR (INSERT|UPDATE|DELETE)/i.test(sql),
    advisoryLock: /pg_advisory_xact_lock\(hashtext\('arselnel_daily_streak:' \|\| v_uid::TEXT\)\)/i.test(sql),
    studentRoleCheck: /FROM public\.profiles p WHERE p\.id = v_uid/i.test(sql) && /FROM public\.admin_users/i.test(sql),
    atomicCelClaim: /p_claim_celebration BOOLEAN DEFAULT TRUE/i.test(sql) && /FUNCTION public\.claim_streak_celebration\(\)/i.test(sql),
    yearMonthValidation: /v_year < 2020 OR v_year > 2100 OR v_month < 1 OR v_month > 12/i.test(sql),
    revokePublicFuncs: (sql.match(/REVOKE ALL ON FUNCTION public\./gi) || []).length === 3,
    dualRollbackDocs: /STRATEGY A — NON-DESTRUCTIVE/i.test(sql) && /STRATEGY B — DESTRUCTIVE/i.test(sql)
  };
  assert(Object.values(checks).every(Boolean), 'TC01: SQL proposal passes full RLS, grant, advisory-lock, role-eligibility, atomic-celebration & parameter-validation audit', JSON.stringify(checks));

  // Load streak engine in isolated sandbox
  const engineSrc = fs.readFileSync(path.join(ROOT, 'assets/js/arselnel-streak.js'), 'utf8');
  const memStore = new Map();
  const makeSandbox = (hostname, search, rpcHandler) => {
    const sb = {
      location: { hostname, pathname: '/halaman_utama/code.html', search },
      localStorage: {
        getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
        setItem: (k, v) => memStore.set(k, String(v)),
        removeItem: (k) => memStore.delete(k)
      },
      navigator: { onLine: true },
      ArselnelSupabase: rpcHandler ? {
        getClient: () => ({
          auth: { getSession: async () => ({ data: { session: { user: { id: 'real-stu-1' } } } }) },
          rpc: rpcHandler
        })
      } : null
    };
    (new Function('window', 'globalThis', engineSrc))(sb, sb);
    return sb.ArselnelStreak;
  };

  // TC02: Strict Production Mock Isolation
  const prodStreak = makeSandbox('arselnel-seven.vercel.app', '?ff_streak=1', null);
  const localStreak = makeSandbox('127.0.0.1', '?ff_streak=1', null);
  assert(
    !prodStreak.service._isLocalPreviewOrigin() &&
    !prodStreak.service._isLocalPreviewAllowed() &&
    !prodStreak.service._isLocalPreviewAllowed('staging.arselnel.my') &&
    localStreak.service._isLocalPreviewOrigin() &&
    localStreak.service._isLocalPreviewAllowed(),
    'TC02: Production origins strictly block local_preview mock mode even with ?ff_streak=1; only localhost/127.0.0.1 permitted'
  );

  // TC03: RPC Integration Contract (Student, Staff Ineligible, Network Error, Invalid Year/Month)
  const rpcCalls = [];
  const rpcStreak = makeSandbox('arselnel-seven.vercel.app', '?ff_streak=1', async (fn, args) => {
    rpcCalls.push({ fn, args });
    if (fn === 'record_daily_streak_checkin') {
      return {
        data: {
          eligible: true, today: '2026-12-15', current_streak: 4, longest_streak: 4,
          total_active_days: 4, freeze_balance: 2, active_days_since_replenish: 4,
          last_active_date: '2026-12-15', last_celebrated_date: '2026-12-15',
          incremented: true, should_celebrate: true
        },
        error: null
      };
    }
    if (fn === 'get_my_streak_overview') {
      return { data: { today: '2026-12-15', days: [{ date: '2026-12-15', status: 'active' }], achievements: [{ id: 'streak_3', milestone_days: 3 }] }, error: null };
    }
    return { data: { claimed: true }, error: null };
  });
  const stuSnap = await rpcStreak.service.checkin({ userOverride: { id: 'real-stu-1', role: 'student', authProvider: 'email' } });
  const badMonth1 = await rpcStreak.service.fetchMonthOverview(1999, 0);
  const badMonth2 = await rpcStreak.service.fetchMonthOverview(2026, 13);
  const goodMonth = await rpcStreak.service.fetchMonthOverview(2026, 12);

  // Staff ineligible response
  const staffStreak = makeSandbox('arselnel-seven.vercel.app', '?ff_streak=1', async () => ({
    data: { eligible: false, reason: 'non_student_role' }, error: null
  }));
  const staffSnap = await staffStreak.service.checkin({ userOverride: { id: 'teacher-1', role: 'teacher', authProvider: 'email' } });

  // Network failure on production -> MUST NOT fabricate increment!
  const failStreak = makeSandbox('arselnel-seven.vercel.app', '?ff_streak=1', async () => { throw new Error('network_down'); });
  const failSnap = await failStreak.service.checkin({ userOverride: { id: 'real-stu-2', role: 'student', authProvider: 'email' } });

  assert(
    stuSnap.source === 'supabase' && stuSnap.record.current_streak === 4 &&
    rpcCalls[0].fn === 'record_daily_streak_checkin' && rpcCalls[0].args && rpcCalls[0].args.p_claim_celebration === true &&
    !badMonth1.ok && !badMonth2.ok && goodMonth.ok &&
    staffSnap.status === 'non_student_role' && staffSnap.record === null &&
    failSnap.status === 'unavailable' && failSnap.record.current_streak === 0,
    'TC03: RPC integration passes atomic claim, month bounds validation, staff rejection & zero fabrication on network error',
    JSON.stringify({ stuSrc: stuSnap.source, staffStatus: staffSnap.status, failStatus: failSnap.status, bad1: badMonth1.error })
  );

  // TC04: Long Absence (45 days) + Achievement Permanence + Freeze Replenish Cap
  let rec = localStreak.createEmptyRecord('long-abs-1');
  for (let d = 1; d <= 14; d++) {
    const iso = `2026-01-${String(d).padStart(2, '0')}`;
    rec = localStreak.evaluateCheckin(rec, iso).record;
  }
  // 45-day absence -> return on 2026-03-01
  let ret = localStreak.evaluateCheckin(rec, '2026-03-01');
  const nextM = localStreak.service.getNextMilestone(ret.record);
  assert(
    ret.result.current_streak === 1 && ret.result.longest_streak === 14 &&
    ret.record.achievements.map(a => a.id).join(',') === 'streak_3,streak_7,streak_14' &&
    nextM.id === 'streak_30' && ret.result.freeze_balance === 2,
    'TC04: 45-day absence resets current to 1 while preserving longest=14, permanent badges & next milestone=streak_30'
  );

  // TC05: Migration Review Package & Public Feature Flag + Emergency Kill Switch Preserved
  const hasReviewDoc = fs.existsSync(path.join(ROOT, 'docs/STREAK_MIGRATION_REVIEW.md'));
  const ffSrc = fs.readFileSync(path.join(ROOT, 'assets/js/arselnel-feature-flags.js'), 'utf8');
  const flagOn = /dailyStreak:\s*\{\s*defaultValue:\s*true/.test(ffSrc);
  const hasKillSwitch = /const MASTER_KILL_SWITCH = false;/.test(ffSrc);
  assert(hasReviewDoc && flagOn && hasKillSwitch, 'TC05: docs/STREAK_MIGRATION_REVIEW.md present, dailyStreak publicly ON & MASTER_KILL_SWITCH preserved');

  // TC06 (Phase 5.2.5.1 Root-Cause Regression): Real production `window.ARSupabase` async `getClient()` resolution
  const prodCalls = [];
  const prodSandbox = {
    window: null,
    location: { hostname: 'arselnel-seven.vercel.app', pathname: '/halaman_utama/code.html', search: '?ff_streak=1' },
    navigator: { onLine: true },
    document: { visibilityState: 'visible', addEventListener: () => {}, body: { classList: { contains: () => false } } },
    localStorage: { _m: new Map(), getItem(k) { return this._m.has(k) ? this._m.get(k) : null; }, setItem(k, v) { this._m.set(k, String(v)); } },
    ARSupabase: {
      ready: Promise.resolve({ configured: true }),
      getClient: async () => ({
        auth: { getSession: async () => ({ data: { session: { user: { id: 'prod-stu-1' } } } }) },
        rpc: async (fn, args) => {
          prodCalls.push({ fn, args });
          if (fn === 'record_daily_streak_checkin') {
            return {
              data: {
                eligible: true, today: '2026-12-15', current_streak: 1, longest_streak: 1,
                total_active_days: 1, freeze_balance: 2, active_days_since_replenish: 1,
                last_active_date: '2026-12-15', last_celebrated_date: '2026-12-15',
                incremented: true, should_celebrate: true, newly_unlocked: []
              },
              error: null
            };
          }
          return { data: { today: '2026-12-15', days: [{ date: '2026-12-15', status: 'active' }], achievements: [] }, error: null };
        }
      })
    },
    URLSearchParams, Date, Math, JSON, Set, Map, console, Promise
  };
  prodSandbox.window = prodSandbox;
  vm.createContext(prodSandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/arselnel-streak.js'), 'utf8'), prodSandbox);
  const prodSnap = await prodSandbox.window.ArselnelStreak.service.checkin({
    userOverride: { id: 'prod-stu-1', role: 'student', authProvider: 'supabase' }
  });
  const uiSrc = fs.readFileSync(path.join(ROOT, 'assets/js/streak-ui.js'), 'utf8');
  const hidesFakeZero = uiSrc.includes('isUnconfirmed') && uiSrc.includes('unavailableStatus');
  assert(
    prodSnap.status === 'ready' && prodSnap.source === 'supabase' &&
    prodSnap.record && prodSnap.record.current_streak === 1 &&
    prodSnap.record.days['2026-12-15'] === 'active' &&
    prodCalls.some((c) => c.fn === 'record_daily_streak_checkin') &&
    hidesFakeZero,
    'TC06: Production window.ARSupabase async getClient() invokes record_daily_streak_checkin & UI hides unconfirmed 0-day fallback',
    JSON.stringify({ status: prodSnap.status, source: prodSnap.source, streak: prodSnap.record?.current_streak, calls: prodCalls.map(c => c.fn) })
  );

  console.log('\n========================================');
  console.log(`PHASE 5.2.4 SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('========================================');
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => { console.error('Fatal Phase 5.2.4 Test Error:', err); process.exit(1); });
