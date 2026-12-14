-- =============================================================================
-- ARSelNel Phase 5.2.4 — Daily Active Streak & Gamification Schema Proposal
-- STATUS: NOT_EXECUTED (PROPOSAL ONLY — DO NOT RUN ON PRODUCTION WITHOUT APPROVAL)
-- =============================================================================
-- Authoritative Timezone : Asia/Kuala_Lumpur (UTC+8, new day at 00:00 MYT)
-- Streak Type            : Daily Active Streak (foreground authenticated student visit)
-- Freeze Rules           : Initial = 2, Max = 2, 1 freeze per missed day,
--                          +1 replenish every 7 actual active days (capped at 2)
-- Concurrency Model      : Transaction-scoped pg_advisory_xact_lock per auth.uid()
--                          BEFORE row upsert + FOR UPDATE -> safe for concurrent
--                          first-ever check-ins, multi-tab & multi-device visits.
-- Security Model         : Least-privilege RLS (SELECT own rows only);
--                          ZERO direct client INSERT/UPDATE/DELETE privileges;
--                          REVOKE ALL from PUBLIC & anon;
--                          Hardened SECURITY DEFINER RPCs (SET search_path = public, pg_temp)
--                          verifying auth.uid() AND student role eligibility.
-- =============================================================================

BEGIN;

-- 1. Summary table (1 row per authenticated student)
CREATE TABLE IF NOT EXISTS public.user_daily_streaks (
  user_id                     UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak              INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak              INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  total_active_days           INTEGER NOT NULL DEFAULT 0 CHECK (total_active_days >= 0),
  freeze_balance              INTEGER NOT NULL DEFAULT 2 CHECK (freeze_balance >= 0 AND freeze_balance <= 2),
  active_days_since_replenish INTEGER NOT NULL DEFAULT 0 CHECK (active_days_since_replenish >= 0 AND active_days_since_replenish < 7),
  last_active_date            DATE,
  last_celebrated_date        DATE,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Daily activity & freeze history (strictly distinguishes 'active' vs 'frozen')
CREATE TABLE IF NOT EXISTS public.user_daily_streak_days (
  id             BIGSERIAL PRIMARY KEY,
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_date  DATE NOT NULL,
  day_status     TEXT NOT NULL CHECK (day_status IN ('active', 'frozen')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_daily_streak_days_user_date UNIQUE (user_id, activity_date)
);

CREATE INDEX IF NOT EXISTS idx_user_daily_streak_days_user_date
  ON public.user_daily_streak_days (user_id, activity_date DESC);

-- 3. Permanent streak achievement awards (never duplicated, never revoked)
CREATE TABLE IF NOT EXISTS public.user_streak_achievements (
  id             BIGSERIAL PRIMARY KEY,
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL CHECK (achievement_id IN (
    'streak_3', 'streak_7', 'streak_14', 'streak_30', 'streak_60', 'streak_100'
  )),
  milestone_days INTEGER NOT NULL CHECK (milestone_days IN (3, 7, 14, 30, 60, 100)),
  earned_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_streak_achievements_user_ach UNIQUE (user_id, achievement_id)
);

-- 4. Strict Least-Privilege RLS & Explicit Table Grants
ALTER TABLE public.user_daily_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_daily_streak_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_streak_achievements ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.user_daily_streaks FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.user_daily_streak_days FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.user_streak_achievements FROM PUBLIC, anon, authenticated;

-- Sequences are also revoked from clients (no direct INSERT allowed)
REVOKE ALL ON SEQUENCE public.user_daily_streak_days_id_seq FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.user_streak_achievements_id_seq FROM PUBLIC, anon, authenticated;

-- Authenticated users may SELECT their own rows ONLY
GRANT SELECT ON public.user_daily_streaks TO authenticated;
GRANT SELECT ON public.user_daily_streak_days TO authenticated;
GRANT SELECT ON public.user_streak_achievements TO authenticated;

DROP POLICY IF EXISTS streak_summary_select_own ON public.user_daily_streaks;
CREATE POLICY streak_summary_select_own
  ON public.user_daily_streaks FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS streak_days_select_own ON public.user_daily_streak_days;
CREATE POLICY streak_days_select_own
  ON public.user_daily_streak_days FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS streak_achievements_select_own ON public.user_streak_achievements;
CREATE POLICY streak_achievements_select_own
  ON public.user_streak_achievements FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- 5. Atomic, Advisory-Locked, Idempotent Daily Check-in RPC
--    p_claim_celebration = TRUE atomically claims today's celebration in the same
--    locked transaction so 2 concurrent tabs can NEVER both trigger celebration.
CREATE OR REPLACE FUNCTION public.record_daily_streak_checkin(
  p_claim_celebration BOOLEAN DEFAULT TRUE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid            UUID := auth.uid();
  v_role           TEXT := NULL;
  v_is_staff       BOOLEAN := FALSE;
  v_today          DATE := (NOW() AT TIME ZONE 'Asia/Kuala_Lumpur')::DATE;
  v_row            public.user_daily_streaks%ROWTYPE;
  v_gap            INTEGER := 0;
  v_missed         INTEGER := 0;
  v_freezes_used   INTEGER := 0;
  v_incremented    BOOLEAN := FALSE;
  v_replenished    BOOLEAN := FALSE;
  v_should_cel     BOOLEAN := FALSE;
  v_d              DATE;
  v_milestones     INTEGER[] := ARRAY[3, 7, 14, 30, 60, 100];
  v_m              INTEGER;
  v_ach_id         TEXT;
  v_newly_unlocked TEXT[] := ARRAY[]::TEXT[];
  v_inserted_count INTEGER := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required for daily streak check-in' USING ERRCODE = '42501';
  END IF;

  -- Server-side student eligibility check (compatible with public.profiles & public.admin_users)
  SELECT p.role INTO v_role FROM public.profiles p WHERE p.id = v_uid;
  SELECT EXISTS(SELECT 1 FROM public.admin_users au WHERE au.user_id = v_uid) INTO v_is_staff;
  IF v_is_staff OR COALESCE(v_role, 'student') IN ('admin', 'superadmin', 'teacher', 'guru') THEN
    RETURN jsonb_build_object(
      'eligible', FALSE,
      'reason', 'non_student_role',
      'today', v_today,
      'timezone', 'Asia/Kuala_Lumpur'
    );
  END IF;

  -- Serialize ALL concurrent check-ins for this user (including first-ever check-in when row does not yet exist!)
  PERFORM pg_advisory_xact_lock(hashtext('arselnel_daily_streak:' || v_uid::TEXT));

  INSERT INTO public.user_daily_streaks (user_id, freeze_balance)
  VALUES (v_uid, 2)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT * INTO v_row
  FROM public.user_daily_streaks
  WHERE user_id = v_uid
  FOR UPDATE;

  IF v_row.last_active_date IS NULL THEN
    -- First authenticated visit ever
    v_row.current_streak := 1;
    v_row.longest_streak := GREATEST(v_row.longest_streak, 1);
    v_row.total_active_days := 1;
    v_row.active_days_since_replenish := 1;
    v_row.last_active_date := v_today;
    v_incremented := TRUE;

    INSERT INTO public.user_daily_streak_days (user_id, activity_date, day_status)
    VALUES (v_uid, v_today, 'active')
    ON CONFLICT (user_id, activity_date) DO NOTHING;

  ELSIF v_row.last_active_date = v_today THEN
    -- Same MYT calendar day: strict idempotent no-op
    v_incremented := FALSE;

  ELSIF v_row.last_active_date < v_today THEN
    v_gap := v_today - v_row.last_active_date;
    v_missed := v_gap - 1;

    IF v_missed = 0 THEN
      -- Consecutive calendar day
      v_row.current_streak := v_row.current_streak + 1;
    ELSIF v_missed <= v_row.freeze_balance THEN
      -- Automatically protect each missed day with 1 freeze (does NOT increment total_active_days)
      v_freezes_used := v_missed;
      v_row.freeze_balance := v_row.freeze_balance - v_missed;
      FOR i IN 1..v_missed LOOP
        v_d := v_row.last_active_date + i;
        INSERT INTO public.user_daily_streak_days (user_id, activity_date, day_status)
        VALUES (v_uid, v_d, 'frozen')
        ON CONFLICT (user_id, activity_date) DO NOTHING;
      END LOOP;
      v_row.current_streak := v_row.current_streak + 1;
    ELSE
      -- Missed days exceed available freezes: reset current streak to 1 (longest & achievements preserved!)
      v_row.current_streak := 1;
    END IF;

    v_row.longest_streak := GREATEST(v_row.longest_streak, v_row.current_streak);
    v_row.total_active_days := v_row.total_active_days + 1;
    v_row.active_days_since_replenish := v_row.active_days_since_replenish + 1;

    IF v_row.active_days_since_replenish >= 7 THEN
      v_row.active_days_since_replenish := 0;
      IF v_row.freeze_balance < 2 THEN
        v_row.freeze_balance := v_row.freeze_balance + 1;
        v_replenished := TRUE;
      END IF;
    END IF;

    v_row.last_active_date := v_today;
    v_incremented := TRUE;

    INSERT INTO public.user_daily_streak_days (user_id, activity_date, day_status)
    VALUES (v_uid, v_today, 'active')
    ON CONFLICT (user_id, activity_date) DO NOTHING;
  END IF;

  -- Award any newly reached permanent milestones using GREATEST(current, longest)
  FOREACH v_m IN ARRAY v_milestones LOOP
    IF GREATEST(v_row.current_streak, v_row.longest_streak) >= v_m THEN
      v_ach_id := 'streak_' || v_m::TEXT;
      INSERT INTO public.user_streak_achievements (user_id, achievement_id, milestone_days)
      VALUES (v_uid, v_ach_id, v_m)
      ON CONFLICT (user_id, achievement_id) DO NOTHING;
      GET DIAGNOSTICS v_inserted_count = ROW_COUNT;
      IF v_inserted_count > 0 THEN
        v_newly_unlocked := array_append(v_newly_unlocked, v_ach_id);
      END IF;
    END IF;
  END LOOP;

  -- Atomic celebration claim: at most ONE tab/device wins celebration per MYT day
  v_should_cel := (v_incremented AND (v_row.last_celebrated_date IS NULL OR v_row.last_celebrated_date < v_today));
  IF v_should_cel AND COALESCE(p_claim_celebration, TRUE) THEN
    v_row.last_celebrated_date := v_today;
  END IF;

  UPDATE public.user_daily_streaks
  SET current_streak              = v_row.current_streak,
      longest_streak              = v_row.longest_streak,
      total_active_days           = v_row.total_active_days,
      freeze_balance              = v_row.freeze_balance,
      active_days_since_replenish = v_row.active_days_since_replenish,
      last_active_date            = v_row.last_active_date,
      last_celebrated_date        = v_row.last_celebrated_date,
      updated_at                  = NOW()
  WHERE user_id = v_uid;

  RETURN jsonb_build_object(
    'eligible', TRUE,
    'today', v_today,
    'timezone', 'Asia/Kuala_Lumpur',
    'current_streak', v_row.current_streak,
    'longest_streak', v_row.longest_streak,
    'total_active_days', v_row.total_active_days,
    'freeze_balance', v_row.freeze_balance,
    'active_days_since_replenish', v_row.active_days_since_replenish,
    'last_active_date', v_row.last_active_date,
    'last_celebrated_date', v_row.last_celebrated_date,
    'incremented', v_incremented,
    'freezes_used_now', v_freezes_used,
    'freeze_replenished', v_replenished,
    'should_celebrate', v_should_cel,
    'newly_unlocked', to_jsonb(v_newly_unlocked)
  );
END;
$$;

-- 6. Atomic Deferred Celebration Claim RPC (for celebrations queued during AR/quiz/games)
CREATE OR REPLACE FUNCTION public.claim_streak_celebration()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid     UUID := auth.uid();
  v_today   DATE := (NOW() AT TIME ZONE 'Asia/Kuala_Lumpur')::DATE;
  v_claimed BOOLEAN := FALSE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('arselnel_daily_streak:' || v_uid::TEXT));

  UPDATE public.user_daily_streaks
  SET last_celebrated_date = v_today, updated_at = NOW()
  WHERE user_id = v_uid
    AND last_active_date = v_today
    AND (last_celebrated_date IS NULL OR last_celebrated_date < v_today);

  v_claimed := FOUND;
  RETURN jsonb_build_object('claimed', v_claimed, 'today', v_today);
END;
$$;

-- 7. Read-only Overview RPC with Strict Parameter Validation
CREATE OR REPLACE FUNCTION public.get_my_streak_overview(
  p_year  INTEGER DEFAULT NULL,
  p_month INTEGER DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid     UUID := auth.uid();
  v_today   DATE := (NOW() AT TIME ZONE 'Asia/Kuala_Lumpur')::DATE;
  v_year    INTEGER := COALESCE(p_year, EXTRACT(YEAR FROM v_today)::INTEGER);
  v_month   INTEGER := COALESCE(p_month, EXTRACT(MONTH FROM v_today)::INTEGER);
  v_start   DATE;
  v_end     DATE;
  v_summary JSONB;
  v_days    JSONB;
  v_achs    JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF v_year < 2020 OR v_year > 2100 OR v_month < 1 OR v_month > 12 THEN
    RAISE EXCEPTION 'Invalid calendar year or month parameter' USING ERRCODE = '22023';
  END IF;

  v_start := make_date(v_year, v_month, 1);
  v_end   := (v_start + INTERVAL '1 month - 1 day')::DATE;

  SELECT to_jsonb(s) INTO v_summary
  FROM public.user_daily_streaks s
  WHERE s.user_id = v_uid;

  SELECT COALESCE(
    jsonb_agg(jsonb_build_object('date', d.activity_date, 'status', d.day_status) ORDER BY d.activity_date),
    '[]'::JSONB
  ) INTO v_days
  FROM public.user_daily_streak_days d
  WHERE d.user_id = v_uid AND d.activity_date BETWEEN v_start AND v_end;

  SELECT COALESCE(
    jsonb_agg(jsonb_build_object('id', a.achievement_id, 'milestone_days', a.milestone_days, 'earned_at', a.earned_at) ORDER BY a.milestone_days),
    '[]'::JSONB
  ) INTO v_achs
  FROM public.user_streak_achievements a
  WHERE a.user_id = v_uid;

  RETURN jsonb_build_object(
    'today', v_today,
    'timezone', 'Asia/Kuala_Lumpur',
    'year', v_year,
    'month', v_month,
    'summary', v_summary,
    'days', v_days,
    'achievements', v_achs
  );
END;
$$;

-- 8. Explicit Function Privilege Matrix (REVOKE ALL from PUBLIC/anon, GRANT ONLY to authenticated)
REVOKE ALL ON FUNCTION public.record_daily_streak_checkin(BOOLEAN) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_streak_celebration() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_my_streak_overview(INTEGER, INTEGER) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.record_daily_streak_checkin(BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_streak_celebration() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_streak_overview(INTEGER, INTEGER) TO authenticated;

COMMIT;

-- =============================================================================
-- STRATEGY A — NON-DESTRUCTIVE EMERGENCY DISABLE (Preserves all student streak history!)
-- =============================================================================
-- 1. Set `dailyStreak: { defaultValue: false }` (or MASTER_KILL_SWITCH = true) in assets/js/arselnel-feature-flags.js.
-- 2. Optionally revoke RPC execution immediately without dropping data:
--    REVOKE EXECUTE ON FUNCTION public.record_daily_streak_checkin(BOOLEAN) FROM authenticated;
--    REVOKE EXECUTE ON FUNCTION public.claim_streak_celebration() FROM authenticated;
--    REVOKE EXECUTE ON FUNCTION public.get_my_streak_overview(INTEGER, INTEGER) FROM authenticated;
--
-- =============================================================================
-- STRATEGY B — DESTRUCTIVE ROLLBACK (DELETES ALL STORED STREAK DATA — USE ONLY IF PERMANENTLY REVERTING)
-- =============================================================================
-- BEGIN;
-- DROP FUNCTION IF EXISTS public.get_my_streak_overview(INTEGER, INTEGER);
-- DROP FUNCTION IF EXISTS public.claim_streak_celebration();
-- DROP FUNCTION IF EXISTS public.record_daily_streak_checkin(BOOLEAN);
-- DROP TABLE IF EXISTS public.user_streak_achievements;
-- DROP TABLE IF EXISTS public.user_daily_streak_days;
-- DROP TABLE IF EXISTS public.user_daily_streaks;
-- COMMIT;
