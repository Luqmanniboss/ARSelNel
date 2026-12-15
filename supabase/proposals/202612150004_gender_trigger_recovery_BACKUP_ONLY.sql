-- =============================================================================
-- ARSelNel Phase 5.2.6.2 — Non-Destructive Trigger Recovery Script (BACKUP ONLY)
-- =============================================================================
-- PURPOSE:
--   Restores the pre-Phase-5.2.6 production `public.handle_new_student_profile()`
--   trigger WITHOUT dropping `public.profiles.gender` and WITHOUT deleting or
--   modifying any student profiles, streak history, or learning records.
--
-- BEFORE MIGRATING PRODUCTION:
--   Run this read-only query in Production SQL Editor (kxjhlbudsiojpvzwqwva)
--   to capture the exact live trigger definition and verify it matches below:
--
--     SELECT pg_get_functiondef('public.handle_new_student_profile()'::regprocedure);
--
-- =============================================================================

BEGIN;

-- Exact Step 9 trigger from 202610250002_teacher_roles_student_deletion_and_audit.sql
-- (Update this body if the live production `pg_get_functiondef` output differs!)
CREATE OR REPLACE FUNCTION public.handle_new_student_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, nickname, class_name, role, email, status)
  VALUES (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data ->> 'username', ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'class_name', ''), 'Tingkatan 1 Al-Farabi'),
    'student',
    new.email,
    'active'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = coalesce(excluded.email, public.profiles.email),
    full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
    updated_at = now();
  RETURN new;
END;
$$;

COMMIT;

-- NOTE: Deliberately does NOT execute `ALTER TABLE public.profiles DROP COLUMN gender;`
-- so any student gender selections already saved remain preserved safely.
