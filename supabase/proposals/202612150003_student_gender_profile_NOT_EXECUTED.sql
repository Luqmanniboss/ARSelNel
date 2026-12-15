-- =============================================================================
-- ARSelNel Phase 5.2.6 — Nullable Student Gender Column Proposal
-- STATUS: NOT_EXECUTED (PROPOSAL ONLY — DO NOT RUN ON PRODUCTION WITHOUT APPROVAL)
-- =============================================================================
-- SAFETY & BACKWARD COMPATIBILITY:
--   * 100% additive & transactional (BEGIN ... COMMIT).
--   * Adds nullable `gender` column (`'male' | 'female' | NULL`) to `public.profiles`.
--   * Does NOT backfill existing student rows or infer gender from name/email/avatar.
--   * Does NOT modify existing user IDs, class_name values, roles, avatars, or streaks.
--   * Trigger `handle_new_student_profile()` ALWAYS hardcodes `role = 'student'`
--     (ignores any client-supplied `raw_user_meta_data ->> 'role'` to prevent escalation).
--   * Preserves all existing RLS policies & student role-escalation protections.
--   * `gender` remains private to the student (and verified admins via existing RLS)
--     and is NEVER exposed in public leaderboards.
-- =============================================================================

BEGIN;

-- 1. Add nullable gender column to public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS gender TEXT;

-- 2. Enforce strict allowed values ('male', 'female') while permitting NULL
DO $$
BEGIN
  ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_gender_check;
  ALTER TABLE public.profiles ADD CONSTRAINT profiles_gender_check
    CHECK (gender IS NULL OR gender IN ('male', 'female'));
END $$;

-- 3. Update signup trigger (preserving all Step 9 fields from 202610250002:
--    email, status='active', full_name fallback, ON CONFLICT safe merge)
--    while storing validated gender & safe avatar on new signups.
--    (NEVER trusts user_metadata role — role is ALWAYS hardcoded to 'student')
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

-- =============================================================================
-- READ-ONLY VERIFICATION QUERY (Run after staging/production approval)
-- =============================================================================
-- SELECT column_name, data_type, is_nullable
-- FROM information_schema.columns
-- WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'gender';
