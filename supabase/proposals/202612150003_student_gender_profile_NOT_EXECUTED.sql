-- =============================================================================
-- ARSelNel Phase 5.2.6 — Nullable Student Gender Column Proposal
-- STATUS: NOT_EXECUTED (PROPOSAL ONLY — DO NOT RUN ON PRODUCTION WITHOUT APPROVAL)
-- =============================================================================
-- SAFETY & BACKWARD COMPATIBILITY:
--   * 100% additive & transactional (BEGIN ... COMMIT).
--   * Adds nullable `gender` column (`'male' | 'female' | NULL`) to `public.profiles`.
--   * Does NOT backfill existing student rows or infer gender from name/email/avatar.
--   * Does NOT modify existing user IDs, class_name values, roles, avatars, or streaks.
--   * Preserves all existing RLS policies & student role-escalation protections
--     (`role = 'student'` WITH CHECK on student INSERT/UPDATE).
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

-- 3. Update signup trigger to store validated gender & default avatar on new signups
--    (never allows role escalation — role is ALWAYS hardcoded to 'student')
CREATE OR REPLACE FUNCTION public.handle_new_student_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_raw_gender TEXT := lower(trim(COALESCE(new.raw_user_meta_data ->> 'gender', '')));
  v_gender     TEXT := CASE WHEN v_raw_gender IN ('male', 'female') THEN v_raw_gender ELSE NULL END;
  v_raw_avatar TEXT := nullif(trim(COALESCE(new.raw_user_meta_data ->> 'avatar', '')), '');
BEGIN
  INSERT INTO public.profiles (id, full_name, nickname, class_name, gender, avatar, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'username', ''),
    nullif(trim(COALESCE(new.raw_user_meta_data ->> 'class_name', '')), ''),
    v_gender,
    v_raw_avatar,
    'student'
  )
  ON CONFLICT (id) DO NOTHING;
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
