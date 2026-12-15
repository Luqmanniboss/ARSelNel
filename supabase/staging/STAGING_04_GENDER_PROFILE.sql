-- =============================================================================
-- ARSelNel Phase 5.2.6.1 — STAGING SCRIPT 4: NULLABLE GENDER & PROFILE TRIGGER
-- =============================================================================
-- TARGET PROJECT : arselnel-staging ONLY (https://jvoejjhsofrgslbbyefh.supabase.co)
-- PREREQUISITE   : STAGING_01_BASE_SCHEMA.sql already applied.
-- SOURCE         : Exact core SQL from supabase/proposals/202612150003_student_gender_profile_NOT_EXECUTED.sql
-- PRODUCTION     : DO NOT RUN ON PRODUCTION WITHOUT EXPLICIT USER APPROVAL.
-- =============================================================================

BEGIN;

DO $$
BEGIN
  IF to_regclass('public.profiles') IS NULL THEN
    RAISE EXCEPTION 'PREREQUISITE FAILED: public.profiles does not exist. Run STAGING_01_BASE_SCHEMA.sql first.';
  END IF;
END $$;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS gender TEXT;

DO $$
BEGIN
  ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_gender_check;
  ALTER TABLE public.profiles ADD CONSTRAINT profiles_gender_check
    CHECK (gender IS NULL OR gender IN ('male', 'female'));
END $$;

CREATE OR REPLACE FUNCTION public.handle_new_student_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_raw_gender  TEXT := lower(trim(COALESCE(new.raw_user_meta_data ->> 'gender', '')));
  v_gender      TEXT := CASE WHEN v_raw_gender IN ('male', 'female') THEN v_raw_gender ELSE NULL END;
  v_raw_avatar  TEXT := nullif(trim(COALESCE(new.raw_user_meta_data ->> 'avatar', '')), '');
  v_safe_avatar TEXT := CASE
    WHEN v_raw_avatar IS NULL THEN NULL
    WHEN v_raw_avatar ~ '^\.\./assets/(avatars/avatar-(male|female)-[1-4]|home/avatar(_rec[1-3])?)\.svg$' THEN v_raw_avatar
    WHEN v_raw_avatar ~ '^https://' THEN v_raw_avatar
    ELSE NULL
  END;
BEGIN
  INSERT INTO public.profiles (id, full_name, nickname, class_name, role, email, status, gender, avatar)
  VALUES (
    new.id,
    COALESCE(nullif(trim(COALESCE(new.raw_user_meta_data ->> 'full_name', '')), ''), split_part(COALESCE(new.email, ''), '@', 1)),
    nullif(trim(COALESCE(new.raw_user_meta_data ->> 'username', '')), ''),
    nullif(trim(COALESCE(new.raw_user_meta_data ->> 'class_name', '')), ''),
    'student',
    new.email,
    'active',
    v_gender,
    v_safe_avatar
  )
  ON CONFLICT (id) DO UPDATE SET
    email      = COALESCE(excluded.email, public.profiles.email),
    full_name  = COALESCE(nullif(excluded.full_name, ''), public.profiles.full_name),
    gender     = COALESCE(public.profiles.gender, excluded.gender),
    avatar     = COALESCE(public.profiles.avatar, excluded.avatar),
    updated_at = now();
  RETURN new;
END;
$$;

COMMIT;

-- Read-only verification output
SELECT
  'PASS: STAGING_04_GENDER_PROFILE APPLIED' AS status,
  (SELECT is_nullable FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'gender') AS gender_nullable,
  EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_gender_check') AS has_gender_check,
  EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created_arselnel' AND NOT tgisinternal) AS has_signup_trigger,
  (SELECT COUNT(*) FROM public.profiles WHERE gender IS NOT NULL) AS backfilled_rows_must_be_zero;
