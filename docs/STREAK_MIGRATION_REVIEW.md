# ARSelNel Phase 5.2.4 — Daily Active Streak Migration Review Package

> [!CAUTION]
> **STATUS:** `NOT_EXECUTED` — Do NOT apply to production Supabase until explicit user approval and isolated staging/PostgreSQL verification are completed.

## 1. Proposal Location
- SQL Migration Proposal: `supabase/proposals/202612150001_daily_active_streak_NOT_EXECUTED.sql` *(intentionally kept outside `supabase/migrations/` so automated tools cannot execute it).*

## 2. RLS & Function Privilege Matrix
| Database Object | `anon` / `PUBLIC` | `authenticated` (Student) | `SECURITY DEFINER` RPC |
|---|---|---|---|
| `public.user_daily_streaks` | REVOKE ALL | `SELECT` own row only (`auth.uid() = user_id`) | Advisory-locked `INSERT`/`UPDATE` |
| `public.user_daily_streak_days` | REVOKE ALL | `SELECT` own rows only (`auth.uid() = user_id`) | `INSERT ... ON CONFLICT DO NOTHING` |
| `public.user_streak_achievements` | REVOKE ALL | `SELECT` own rows only (`auth.uid() = user_id`) | `INSERT ... ON CONFLICT DO NOTHING` |
| `record_daily_streak_checkin(boolean)` | REVOKE ALL | `EXECUTE` (checks `auth.uid()` + student role) | Writes via `NOW() AT TIME ZONE 'Asia/Kuala_Lumpur'` |
| `claim_streak_celebration()` | REVOKE ALL | `EXECUTE` (atomic `last_celebrated_date` claim) | Advisory-locked single-winner claim |
| `get_my_streak_overview(int, int)` | REVOKE ALL | `EXECUTE` (validates `year 2020..2100`, `month 1..12`) | Read-only own rows |

## 3. Pre-Migration Checks & Backup Instructions
1. In Supabase Dashboard → **Database → Backups**, confirm an automated daily backup exists (or trigger a manual point-in-time snapshot before running any DDL).
2. Run read-only pre-check query to confirm no naming collisions:
   ```sql
   SELECT table_name FROM information_schema.tables
   WHERE table_schema = 'public'
     AND table_name IN ('user_daily_streaks', 'user_daily_streak_days', 'user_streak_achievements');
   ```
   Expected result: `0 rows`.

## 4. Manual Execution Steps (Only After Approval)
1. **Isolated Staging Validation (2 minutes, Free Supabase Project, Zero Local Installs):**
   - Create/open a free isolated Supabase Staging project in the Supabase Dashboard (never use production for testing).
   - Paste & run `supabase/proposals/202612150001_daily_active_streak_NOT_EXECUTED.sql` in the Staging SQL Editor.
   - Paste & run `supabase/proposals/202612150002_streak_rls_rpc_validation_TEST_ONLY.sql` in the Staging SQL Editor (wrapped in `BEGIN ... ROLLBACK`, self-cleaning, tests real `anon`, `authenticated`, RLS, direct write rejection, teacher exclusion, freeze consumption, long absence & permanent achievements!).
   - Confirm output: `PASS: ALL REAL POSTGRESQL RLS, GRANT, FREEZE, ACHIEVEMENT & RPC VALIDATIONS PASSED!`.
2. **Production Execution (Only after Staging PASS & explicit approval):**
   - Execute `supabase/proposals/202612150001_daily_active_streak_NOT_EXECUTED.sql` inside Production Supabase SQL Editor.
3. Run Post-Migration Verification Queries:
   ```sql
   -- Confirm RLS is enabled on all 3 tables
   SELECT tablename, rowsecurity FROM pg_tables
   WHERE schemaname = 'public'
     AND tablename IN ('user_daily_streaks', 'user_daily_streak_days', 'user_streak_achievements');

   -- Confirm zero INSERT/UPDATE/DELETE privileges for authenticated or anon
   SELECT grantee, table_name, privilege_type FROM information_schema.role_table_grants
   WHERE table_schema = 'public'
     AND table_name IN ('user_daily_streaks', 'user_daily_streak_days', 'user_streak_achievements')
     AND grantee IN ('anon', 'authenticated', 'PUBLIC');
   ```
   Expected: `rowsecurity = true` for all 3 tables; `privilege_type = 'SELECT'` for `authenticated` ONLY; `0` rows for `anon`/`PUBLIC`.

## 5. Rollback & Emergency Disable Strategy
- **Non-Destructive Disable (Recommended for incidents — preserves all student history):**
  - Keep `dailyStreak: false` (or flip `MASTER_KILL_SWITCH = true`) in `assets/js/arselnel-feature-flags.js`, and optionally `REVOKE EXECUTE` on the 3 RPC functions.
- **Destructive Rollback (Permanent data deletion — ONLY if removing feature permanently):**
  - Execute Strategy B (`DROP FUNCTION` + `DROP TABLE`) documented at the bottom of the SQL proposal file.

## 6. Real Isolated Staging Validation Record (Phase 5.2.4.2)
- **Staging Environment:** `ARSelNel Development / arselnel-staging` (`https://jvoejjhsofrgslbbyefh.supabase.co`, Singapore Free Tier, isolated from production & GitHub).
- **Executed SQL Scripts (Verified via Supabase SQL Editor screenshots on 2026-12-15):**
  1. `supabase/staging/STAGING_01_BASE_SCHEMA.sql` — **PASS** (`PASS: STAGING_01_BASE_SCHEMA READY`, `has_profiles = true`, `has_admin_users = true`, `has_is_admin_fn = true`).
  2. `supabase/staging/STAGING_02_DAILY_STREAK.sql` — **PASS** (`PASS: STAGING_02_DAILY_STREAK APPLIED`, all 3 streak tables & all 3 RPC functions = `true`).
  3. `supabase/staging/STAGING_03_RLS_RPC_VALIDATION.sql` — **PASS** (`Success. No rows returned` — all 14 real PostgreSQL checks passed inside `BEGIN ... ROLLBACK`, zero leftover synthetic rows).
- **Table Editor Verification:** Confirmed 5 tables in `public` schema (`admin_users`, `profiles`, `user_daily_streak_days`, `user_daily_streaks`, `user_streak_achievements`).
- **Scope Honesty:**
  - **Verified on real PostgreSQL engine:** DDL, RLS policies, least-privilege grants, triggers, `pg_advisory_xact_lock` RPC execution, same-day idempotency, atomic celebration claim (immediate + deferred), direct `INSERT`/`UPDATE`/`DELETE` rejection, student role self-escalation block, cross-account isolation, teacher/admin exclusion, invalid calendar parameter rejection (`22023`), MYT/leap-year overview, freeze consumption, 7-active-day freeze replenishment (capped at 2), and long-absence reset with permanent achievement retention.
  - **Optional additional check available:** Multi-connection live HTTP concurrency + real Supabase Auth JWT test via `tests/test_staging_streak_concurrency_MANUAL.js` (requires local gitignored `.env.staging`).
- **Production Status:** Production migration remains **NOT EXECUTED** and `dailyStreak` remains **OFF (`false`)** pending explicit user approval.

## 7. Live Staging Auth, HTTP Concurrency & Frontend Integration Record (Phase 5.2.4.3)
- **Target Project:** `arselnel-staging` (`https://jvoejjhsofrgslbbyefh.supabase.co`) via local gitignored `.env.staging` (verified ignored at `.gitignore:2:.env.*`; production `.env` untouched).
- **Live Staging Test Results (`tests/test_staging_streak_concurrency_MANUAL.js` + live frontend harness): 25/25 PASS:**
  - **Anonymous HTTP Rejection:** `HTTP 401` on `record_daily_streak_checkin` RPC and `HTTP 401/401/401` on all 3 streak tables.
  - **Real Supabase Auth JWTs:** Synthetic Student A (`765ad5a0...`) and Student B (`12c64c79...`) authenticated against `/auth/v1/token?grant_type=password`.
  - **5 Concurrent First-Ever Check-ins (Student A, starting from 0 rows):** 5/5 `HTTP 200` (0 duplicate-key errors), **exact 1 increment** (`incremented=1`), **exact 1 celebration win** (`celebrated=1`), all 5 converged on `current_streak=1`, `0` freeze consumption.
  - **Actual DB Record Counts (Student A):** `user_daily_streaks = 1 row` (`current_streak=1, freeze_balance=2`), `user_daily_streak_days = 1 row` (`2026-12-15`, `active`), `user_streak_achievements = 0 rows`.
  - **5 Concurrent Repeated Check-ins (Student A):** `0` increments, `0` celebrations, `claim_streak_celebration()` returned `claimed: false`.
  - **Monthly Calendar & Bounds:** `get_my_streak_overview()` returned `Asia/Kuala_Lumpur`, `2026-12`, `days=[{date:"2026-12-15", status:"active"}]`; invalid `(1999, 0)` rejected with `HTTP 400 / 22023`.
  - **Direct Client REST Writes:** `PATCH /rest/v1/user_daily_streaks` = `HTTP 403`; `POST /rest/v1/user_streak_achievements` = `HTTP 403`.
  - **Cross-Account HTTP Isolation (Student B → Student A):** `0/0/0` rows returned across all 3 tables.
  - **5 Concurrent Deferred Celebration Claims (Student B):** `claimed_true = 1`, `claimed_false = 4`.
  - **Frontend Integration (`assets/js/arselnel-streak.js`):** Student A loaded `status=ready, source=supabase, current_streak=1` (zero mock data); `fetchMonthOverview(2026,12)` returned `activeCells=["2026-12-15"]`; Logout cleared state (`status=unauthenticated, source=none, hasRecord=false`); Account Switch to Student B loaded isolated Student B record (`uid=12c64c79, source=supabase`).
- **Staging-to-Production SQL Parity:** `EXACT_CORE_SQL_PARITY = true` (11,153 normalized chars identical between `STAGING_02_DAILY_STREAK.sql` and `202612150001_daily_active_streak_NOT_EXECUTED.sql`).
- **Full Baseline Regression:** **32/32 active suites — 390/390 PASS** (`0` regressions).
- **Production Readiness Assessment:** **GO — READY FOR EXPLICIT USER APPROVAL (Phase 5.2.5).** Zero technical blockers remain. Production SQL remains `NOT_EXECUTED` and `dailyStreak` remains `false`.
