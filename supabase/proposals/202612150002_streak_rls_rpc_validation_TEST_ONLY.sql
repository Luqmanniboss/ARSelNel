-- =============================================================================
-- ARSelNel Phase 5.2.4.1 — Real PostgreSQL / Supabase Staging Validation Script
-- STATUS: TEST_ONLY — RUN ONLY IN AN ISOLATED STAGING / LOCAL POSTGRES DATABASE
--         NEVER RUN ON PRODUCTION! Wrapped in BEGIN ... ROLLBACK (self-cleaning).
-- =============================================================================
-- Prerequisite: Run `202612150001_daily_active_streak_NOT_EXECUTED.sql` first
--               in your isolated Supabase Staging SQL Editor.
-- =============================================================================

BEGIN;

DO $$
DECLARE
  v_stu_a   UUID := '11111111-1111-4111-8111-111111111111';
  v_stu_b   UUID := '22222222-2222-4222-8222-222222222222';
  v_teacher UUID := '33333333-3333-4333-8333-333333333333';
  v_res     JSONB;
  v_ov      JSONB;
  v_cnt     INTEGER;
  v_blocked BOOLEAN;
BEGIN
  -- 0. Seed 3 synthetic users (rolled back automatically at end of script)
  INSERT INTO auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES
    (v_stu_a,   'authenticated', 'authenticated', 'synth_a@test.local', '{}'::jsonb, '{}'::jsonb, NOW(), NOW()),
    (v_stu_b,   'authenticated', 'authenticated', 'synth_b@test.local', '{}'::jsonb, '{}'::jsonb, NOW(), NOW()),
    (v_teacher, 'authenticated', 'authenticated', 'synth_t@test.local', '{}'::jsonb, '{}'::jsonb, NOW(), NOW())
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.profiles (id, role)
  VALUES (v_stu_a, 'student'), (v_stu_b, 'student'), (v_teacher, 'teacher')
  ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role;

  -- 1. Anonymous (anon) access rejection
  EXECUTE 'SET LOCAL ROLE anon';
  v_blocked := FALSE;
  BEGIN
    PERFORM public.record_daily_streak_checkin(TRUE);
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [01]: anon was allowed to execute record_daily_streak_checkin'; END IF;

  v_blocked := FALSE;
  BEGIN
    PERFORM * FROM public.user_daily_streaks LIMIT 1;
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [01b]: anon was allowed to SELECT user_daily_streaks'; END IF;
  EXECUTE 'RESET ROLE';

  -- 2. Authenticated Student A first check-in
  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);

  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'eligible')::BOOLEAN IS NOT TRUE OR (v_res->>'current_streak')::INT <> 1 OR (v_res->>'incremented')::BOOLEAN IS NOT TRUE OR (v_res->>'should_celebrate')::BOOLEAN IS NOT TRUE THEN
    RAISE EXCEPTION 'FAIL [02]: Student A first check-in unexpected: %', v_res;
  END IF;

  -- 3. Repeated same-day check-in (idempotent + celebration deduplicated!)
  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'current_streak')::INT <> 1 OR (v_res->>'incremented')::BOOLEAN IS NOT FALSE OR (v_res->>'should_celebrate')::BOOLEAN IS NOT FALSE THEN
    RAISE EXCEPTION 'FAIL [03]: Repeat same-day check-in was not idempotent: %', v_res;
  END IF;

  -- 4. Atomic celebration claim already claimed today -> must return claimed=false
  v_res := public.claim_streak_celebration();
  IF (v_res->>'claimed')::BOOLEAN IS NOT FALSE THEN
    RAISE EXCEPTION 'FAIL [04]: Duplicate celebration claim succeeded: %', v_res;
  END IF;

  -- 5. Direct INSERT / UPDATE / DELETE rejection on all 3 tables
  v_blocked := FALSE;
  BEGIN
    UPDATE public.user_daily_streaks SET current_streak = 999 WHERE user_id = v_stu_a;
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [05a]: Student was allowed to UPDATE user_daily_streaks directly'; END IF;

  v_blocked := FALSE;
  BEGIN
    INSERT INTO public.user_streak_achievements (user_id, achievement_id, milestone_days) VALUES (v_stu_a, 'streak_100', 100);
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [05b]: Student was allowed to INSERT user_streak_achievements directly'; END IF;

  v_blocked := FALSE;
  BEGIN
    DELETE FROM public.user_daily_streak_days WHERE user_id = v_stu_a;
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [05c]: Student was allowed to DELETE user_daily_streak_days directly'; END IF;

  -- 6. Invalid year/month parameters rejected cleanly (22023)
  v_blocked := FALSE;
  BEGIN
    PERFORM public.get_my_streak_overview(1999, 0);
  EXCEPTION WHEN invalid_parameter_value OR SQLSTATE '22023' THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [06]: Invalid year/month (1999, 0) was accepted'; END IF;

  -- 7. Valid overview returns Student A's own MYT data
  v_ov := public.get_my_streak_overview(NULL, NULL);
  IF v_ov->>'timezone' <> 'Asia/Kuala_Lumpur' OR jsonb_array_length(v_ov->'days') < 1 THEN
    RAISE EXCEPTION 'FAIL [07]: get_my_streak_overview returned unexpected data: %', v_ov;
  END IF;

  -- 8. Cross-account RLS isolation: Student B cannot see Student A's rows
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_b::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  SELECT COUNT(*) INTO v_cnt FROM public.user_daily_streaks WHERE user_id = v_stu_a;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL [08]: Student B read Student A streak row!'; END IF;

  -- 9. Teacher eligibility check -> ineligible, zero rows written
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_teacher::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'eligible')::BOOLEAN IS NOT FALSE OR v_res->>'reason' <> 'non_student_role' THEN
    RAISE EXCEPTION 'FAIL [09]: Teacher was not excluded from student streak: %', v_res;
  END IF;

  -- 10. Freeze consumption, long absence reset & permanent achievement retention (as owner shifting last_active_date in test transaction)
  EXECUTE 'RESET ROLE';
  UPDATE public.user_daily_streaks
  SET current_streak = 2, longest_streak = 2, total_active_days = 2, freeze_balance = 2,
      last_active_date = ((NOW() AT TIME ZONE 'Asia/Kuala_Lumpur')::DATE - 2)
  WHERE user_id = v_stu_a;

  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'current_streak')::INT <> 3 OR (v_res->>'freeze_balance')::INT <> 1 OR (v_res->>'freezes_used_now')::INT <> 1 THEN
    RAISE EXCEPTION 'FAIL [10]: 1-day missed freeze consumption failed: %', v_res;
  END IF;

  -- Confirm streak_3 achievement awarded & retained after long absence reset!
  EXECUTE 'RESET ROLE';
  UPDATE public.user_daily_streaks
  SET last_active_date = ((NOW() AT TIME ZONE 'Asia/Kuala_Lumpur')::DATE - 20)
  WHERE user_id = v_stu_a;

  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(TRUE);
  SELECT COUNT(*) INTO v_cnt FROM public.user_streak_achievements WHERE user_id = v_stu_a AND achievement_id = 'streak_3';
  IF (v_res->>'current_streak')::INT <> 1 OR (v_res->>'longest_streak')::INT <> 3 OR v_cnt <> 1 THEN
    RAISE EXCEPTION 'FAIL [11]: Long absence reset/longest/achievement permanence failed: % (ach_cnt=%)', v_res, v_cnt;
  END IF;

  EXECUTE 'RESET ROLE';
  RAISE NOTICE 'PASS: ALL REAL POSTGRESQL RLS, GRANT, FREEZE, ACHIEVEMENT & RPC VALIDATIONS PASSED!';
END;
$$;

ROLLBACK;
