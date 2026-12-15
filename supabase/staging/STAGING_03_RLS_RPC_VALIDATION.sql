-- =============================================================================
-- ARSelNel Phase 5.2.4.2 — STAGING SCRIPT 3 OF 3: REAL POSTGRESQL VALIDATION
-- =============================================================================
-- TARGET PROJECT : arselnel-staging (https://jvoejjhsofrgslbbyefh.supabase.co)
-- PREREQUISITE   : Run STAGING_01_BASE_SCHEMA.sql and STAGING_02_DAILY_STREAK.sql first.
-- SAFETY         : Wrapped in BEGIN ... ROLLBACK (100% self-cleaning).
--                  Creates synthetic users inside the transaction and rolls back
--                  all test rows at the end. NEVER RUN ON PRODUCTION!
-- NOTE           : This script validates real PostgreSQL RLS, grants, triggers,
--                  advisory-locked RPC logic, freeze/replenishment, calendar
--                  bounds, and role exclusion using PostgreSQL SET LOCAL ROLE
--                  and request.jwt.claims simulation. For real multi-connection
--                  HTTP concurrency with live Supabase Auth JWTs, run
--                  tests/test_staging_streak_concurrency_MANUAL.js.
-- =============================================================================

BEGIN;

DO $$
DECLARE
  v_stu_a   UUID := '11111111-1111-4111-8111-111111111111';
  v_stu_b   UUID := '22222222-2222-4222-8222-222222222222';
  v_teacher UUID := '33333333-3333-4333-8333-333333333333';
  v_admin   UUID := '44444444-4444-4444-8444-444444444444';
  v_today   DATE := (NOW() AT TIME ZONE 'Asia/Kuala_Lumpur')::DATE;
  v_res     JSONB;
  v_ov      JSONB;
  v_cnt     INTEGER;
  v_status  TEXT;
  v_blocked BOOLEAN;
BEGIN
  -- 0. Prerequisite check
  IF to_regclass('public.user_daily_streaks') IS NULL
     OR to_regclass('public.user_daily_streak_days') IS NULL
     OR to_regclass('public.user_streak_achievements') IS NULL
     OR to_regprocedure('public.record_daily_streak_checkin(boolean)') IS NULL
     OR to_regprocedure('public.claim_streak_celebration()') IS NULL
     OR to_regprocedure('public.get_my_streak_overview(integer,integer)') IS NULL THEN
    RAISE EXCEPTION 'FAIL [00]: Missing prerequisite tables or RPCs. Run STAGING_01 and STAGING_02 first.';
  END IF;

  -- Seed 4 synthetic users (rolled back automatically at end of script)
  INSERT INTO auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES
    (v_stu_a,   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'synth_a@test.local', '{}'::jsonb, '{"full_name":"Synthetic Student A"}'::jsonb, NOW(), NOW()),
    (v_stu_b,   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'synth_b@test.local', '{}'::jsonb, '{"full_name":"Synthetic Student B"}'::jsonb, NOW(), NOW()),
    (v_teacher, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'synth_t@test.local', '{}'::jsonb, '{"full_name":"Synthetic Teacher"}'::jsonb, NOW(), NOW()),
    (v_admin,   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'synth_adm@test.local', '{}'::jsonb, '{"full_name":"Synthetic Admin"}'::jsonb, NOW(), NOW())
  ON CONFLICT (id) DO NOTHING;

  -- Set explicit roles in profiles & admin_users
  INSERT INTO public.profiles (id, role, email)
  VALUES
    (v_stu_a,   'student', 'synth_a@test.local'),
    (v_stu_b,   'student', 'synth_b@test.local'),
    (v_teacher, 'teacher', 'synth_t@test.local'),
    (v_admin,   'admin',   'synth_adm@test.local')
  ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role, email = EXCLUDED.email;

  INSERT INTO public.admin_users (user_id, email, role)
  VALUES (v_admin, 'synth_adm@test.local', 'admin')
  ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;

  -- =========================================================================
  -- CHECK 1: Anonymous (anon) access rejection on ALL RPCs & ALL 3 tables
  -- =========================================================================
  EXECUTE 'SET LOCAL ROLE anon';

  v_blocked := FALSE;
  BEGIN
    PERFORM public.record_daily_streak_checkin(TRUE);
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [01a]: anon executed record_daily_streak_checkin'; END IF;

  v_blocked := FALSE;
  BEGIN
    PERFORM public.claim_streak_celebration();
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [01b]: anon executed claim_streak_celebration'; END IF;

  v_blocked := FALSE;
  BEGIN
    PERFORM public.get_my_streak_overview(NULL, NULL);
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [01c]: anon executed get_my_streak_overview'; END IF;

  v_blocked := FALSE;
  BEGIN
    PERFORM * FROM public.user_daily_streaks LIMIT 1;
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [01d]: anon read user_daily_streaks'; END IF;

  v_blocked := FALSE;
  BEGIN
    PERFORM * FROM public.user_daily_streak_days LIMIT 1;
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [01e]: anon read user_daily_streak_days'; END IF;

  v_blocked := FALSE;
  BEGIN
    PERFORM * FROM public.user_streak_achievements LIMIT 1;
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [01f]: anon read user_streak_achievements'; END IF;

  EXECUTE 'RESET ROLE';

  -- =========================================================================
  -- CHECK 2: Authenticated Student A first check-in
  -- =========================================================================
  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);

  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'eligible')::BOOLEAN IS NOT TRUE
     OR (v_res->>'current_streak')::INT <> 1
     OR (v_res->>'longest_streak')::INT <> 1
     OR (v_res->>'total_active_days')::INT <> 1
     OR (v_res->>'freeze_balance')::INT <> 2
     OR (v_res->>'incremented')::BOOLEAN IS NOT TRUE
     OR (v_res->>'should_celebrate')::BOOLEAN IS NOT TRUE THEN
    RAISE EXCEPTION 'FAIL [02]: Student A first check-in unexpected: %', v_res;
  END IF;

  -- =========================================================================
  -- CHECK 3: Same-day duplicate check-in prevention (idempotent)
  -- =========================================================================
  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'current_streak')::INT <> 1
     OR (v_res->>'total_active_days')::INT <> 1
     OR (v_res->>'incremented')::BOOLEAN IS NOT FALSE
     OR (v_res->>'should_celebrate')::BOOLEAN IS NOT FALSE THEN
    RAISE EXCEPTION 'FAIL [03]: Repeat same-day check-in was not idempotent: %', v_res;
  END IF;

  -- =========================================================================
  -- CHECK 4: Atomic celebration claim deduplication (immediate + deferred)
  -- =========================================================================
  v_res := public.claim_streak_celebration();
  IF (v_res->>'claimed')::BOOLEAN IS NOT FALSE THEN
    RAISE EXCEPTION 'FAIL [04a]: Duplicate celebration claim succeeded for Student A: %', v_res;
  END IF;

  -- Deferred claim on Student B (p_claim_celebration = FALSE -> claim once -> second claim false)
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_b::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(FALSE);
  IF (v_res->>'should_celebrate')::BOOLEAN IS NOT TRUE OR (v_res->>'last_celebrated_date') IS NOT NULL THEN
    RAISE EXCEPTION 'FAIL [04b]: Deferred check-in unexpected for Student B: %', v_res;
  END IF;

  v_res := public.claim_streak_celebration();
  IF (v_res->>'claimed')::BOOLEAN IS NOT TRUE THEN
    RAISE EXCEPTION 'FAIL [04c]: First deferred celebration claim failed: %', v_res;
  END IF;

  v_res := public.claim_streak_celebration();
  IF (v_res->>'claimed')::BOOLEAN IS NOT FALSE THEN
    RAISE EXCEPTION 'FAIL [04d]: Second deferred celebration claim succeeded: %', v_res;
  END IF;

  -- =========================================================================
  -- CHECK 5: Direct INSERT / UPDATE / DELETE rejection on ALL 3 streak tables
  -- =========================================================================
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);

  v_blocked := FALSE;
  BEGIN
    UPDATE public.user_daily_streaks SET current_streak = 999 WHERE user_id = v_stu_a;
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [05a]: Student updated user_daily_streaks directly'; END IF;

  v_blocked := FALSE;
  BEGIN
    INSERT INTO public.user_daily_streak_days (user_id, activity_date, day_status) VALUES (v_stu_a, v_today - 5, 'active');
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [05b]: Student inserted user_daily_streak_days directly'; END IF;

  v_blocked := FALSE;
  BEGIN
    DELETE FROM public.user_daily_streak_days WHERE user_id = v_stu_a;
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [05c]: Student deleted user_daily_streak_days directly'; END IF;

  v_blocked := FALSE;
  BEGIN
    INSERT INTO public.user_streak_achievements (user_id, achievement_id, milestone_days) VALUES (v_stu_a, 'streak_100', 100);
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [05d]: Student inserted user_streak_achievements directly'; END IF;

  -- =========================================================================
  -- CHECK 6: Production RLS fidelity — student cannot self-escalate profile role
  -- =========================================================================
  v_blocked := FALSE;
  BEGIN
    UPDATE public.profiles SET role = 'admin' WHERE id = v_stu_a;
  EXCEPTION WHEN insufficient_privilege OR SQLSTATE '42501' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [06]: Student self-escalated profiles.role to admin!'; END IF;

  -- =========================================================================
  -- CHECK 7: Cross-account RLS isolation (Student B cannot read Student A)
  -- =========================================================================
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_b::TEXT, 'role', 'authenticated')::TEXT, TRUE);

  SELECT COUNT(*) INTO v_cnt FROM public.user_daily_streaks WHERE user_id = v_stu_a;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL [07a]: Student B read Student A user_daily_streaks!'; END IF;

  SELECT COUNT(*) INTO v_cnt FROM public.user_daily_streak_days WHERE user_id = v_stu_a;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL [07b]: Student B read Student A user_daily_streak_days!'; END IF;

  SELECT COUNT(*) INTO v_cnt FROM public.user_streak_achievements WHERE user_id = v_stu_a;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL [07c]: Student B read Student A user_streak_achievements!'; END IF;

  -- =========================================================================
  -- CHECK 8: Teacher & Admin exclusion (zero rows created)
  -- =========================================================================
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_teacher::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'eligible')::BOOLEAN IS NOT FALSE OR v_res->>'reason' <> 'non_student_role' THEN
    RAISE EXCEPTION 'FAIL [08a]: Teacher was not excluded: %', v_res;
  END IF;

  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_admin::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'eligible')::BOOLEAN IS NOT FALSE OR v_res->>'reason' <> 'non_student_role' THEN
    RAISE EXCEPTION 'FAIL [08b]: Admin was not excluded: %', v_res;
  END IF;

  -- =========================================================================
  -- CHECK 9: Invalid calendar year/month rejection (SQLSTATE 22023)
  -- =========================================================================
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);

  v_blocked := FALSE;
  BEGIN
    PERFORM public.get_my_streak_overview(1999, 0);
  EXCEPTION WHEN invalid_parameter_value OR SQLSTATE '22023' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [09a]: Invalid year/month (1999, 0) accepted'; END IF;

  v_blocked := FALSE;
  BEGIN
    PERFORM public.get_my_streak_overview(2026, 13);
  EXCEPTION WHEN invalid_parameter_value OR SQLSTATE '22023' THEN v_blocked := TRUE; END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL [09b]: Invalid month (2026, 13) accepted'; END IF;

  -- =========================================================================
  -- CHECK 10: Month / year / leap-year calendar accuracy (Asia/Kuala_Lumpur)
  -- =========================================================================
  v_ov := public.get_my_streak_overview(NULL, NULL);
  IF v_ov->>'timezone' <> 'Asia/Kuala_Lumpur' OR jsonb_array_length(v_ov->'days') < 1 THEN
    RAISE EXCEPTION 'FAIL [10a]: Current MYT overview invalid: %', v_ov;
  END IF;

  v_ov := public.get_my_streak_overview(2024, 2);
  IF (v_ov->>'year')::INT <> 2024 OR (v_ov->>'month')::INT <> 2 OR jsonb_typeof(v_ov->'days') <> 'array' THEN
    RAISE EXCEPTION 'FAIL [10b]: Leap-year Feb 2024 overview invalid: %', v_ov;
  END IF;

  -- =========================================================================
  -- CHECK 11: Freeze consumption on 1 missed day ('frozen' != 'active')
  -- =========================================================================
  EXECUTE 'RESET ROLE';
  DELETE FROM public.user_daily_streak_days WHERE user_id = v_stu_a;
  UPDATE public.user_daily_streaks
  SET current_streak = 2,
      longest_streak = 2,
      total_active_days = 2,
      freeze_balance = 2,
      active_days_since_replenish = 2,
      last_active_date = (v_today - 2),
      last_celebrated_date = (v_today - 2)
  WHERE user_id = v_stu_a;

  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'current_streak')::INT <> 3
     OR (v_res->>'total_active_days')::INT <> 3
     OR (v_res->>'freeze_balance')::INT <> 1
     OR (v_res->>'freezes_used_now')::INT <> 1 THEN
    RAISE EXCEPTION 'FAIL [11a]: 1-day missed freeze consumption failed: %', v_res;
  END IF;

  SELECT day_status INTO v_status
  FROM public.user_daily_streak_days
  WHERE user_id = v_stu_a AND activity_date = (v_today - 1);
  IF v_status <> 'frozen' THEN
    RAISE EXCEPTION 'FAIL [11b]: Missed day was not marked frozen (got %)', v_status;
  END IF;

  -- =========================================================================
  -- CHECK 12: Freeze replenishment after 7 actual active days (capped at 2)
  -- =========================================================================
  EXECUTE 'RESET ROLE';
  UPDATE public.user_daily_streaks
  SET freeze_balance = 1,
      active_days_since_replenish = 6,
      last_active_date = (v_today - 1),
      last_celebrated_date = (v_today - 1)
  WHERE user_id = v_stu_a;

  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'freeze_balance')::INT <> 2
     OR (v_res->>'active_days_since_replenish')::INT <> 0
     OR (v_res->>'freeze_replenished')::BOOLEAN IS NOT TRUE THEN
    RAISE EXCEPTION 'FAIL [12a]: Freeze replenish on 7th active day failed: %', v_res;
  END IF;

  -- Cap check: when freeze_balance is already 2, 7th active day must NOT exceed 2
  EXECUTE 'RESET ROLE';
  UPDATE public.user_daily_streaks
  SET freeze_balance = 2,
      active_days_since_replenish = 6,
      last_active_date = (v_today - 1),
      last_celebrated_date = (v_today - 1)
  WHERE user_id = v_stu_a;

  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(TRUE);
  IF (v_res->>'freeze_balance')::INT <> 2
     OR (v_res->>'freeze_replenished')::BOOLEAN IS NOT FALSE THEN
    RAISE EXCEPTION 'FAIL [12b]: Freeze cap at 2 violated: %', v_res;
  END IF;

  -- =========================================================================
  -- CHECK 13: Long absence reset + longest_streak preservation + permanent achievement
  -- =========================================================================
  EXECUTE 'RESET ROLE';
  UPDATE public.user_daily_streaks
  SET last_active_date = (v_today - 20),
      last_celebrated_date = (v_today - 20)
  WHERE user_id = v_stu_a;

  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_stu_a::TEXT, 'role', 'authenticated')::TEXT, TRUE);
  v_res := public.record_daily_streak_checkin(TRUE);
  SELECT COUNT(*) INTO v_cnt
  FROM public.user_streak_achievements
  WHERE user_id = v_stu_a AND achievement_id = 'streak_3';

  IF (v_res->>'current_streak')::INT <> 1
     OR (v_res->>'longest_streak')::INT < 3
     OR v_cnt <> 1 THEN
    RAISE EXCEPTION 'FAIL [13]: Long absence reset/longest/achievement permanence failed: % (ach_cnt=%)', v_res, v_cnt;
  END IF;

  -- Confirm Teacher & Admin still have 0 rows in user_daily_streaks
  EXECUTE 'RESET ROLE';
  SELECT COUNT(*) INTO v_cnt
  FROM public.user_daily_streaks
  WHERE user_id IN (v_teacher, v_admin);
  IF v_cnt <> 0 THEN
    RAISE EXCEPTION 'FAIL [14]: Non-student rows leaked into user_daily_streaks (cnt=%)', v_cnt;
  END IF;

  RAISE NOTICE '=========================================================================';
  RAISE NOTICE 'PASS: STAGING_03_RLS_RPC_VALIDATION — ALL 14 REAL POSTGRESQL CHECKS PASSED!';
  RAISE NOTICE 'Rolling back all synthetic test users and rows cleanly...';
  RAISE NOTICE '=========================================================================';
END;
$$;

ROLLBACK;
