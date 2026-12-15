-- =============================================================================
-- ARSelNel Phase 5.2.4.2 — STAGING SCRIPT 1 OF 3: BASE SCHEMA BOOTSTRAP
-- =============================================================================
-- TARGET PROJECT : arselnel-staging (https://jvoejjhsofrgslbbyefh.supabase.co)
-- PURPOSE        : Bootstraps ONLY the exact production prerequisite tables,
--                  functions, triggers, RLS policies, and grants required by
--                  the Daily Active Streak migration on a fresh staging project.
-- PRODUCTION     : DO NOT RUN ON PRODUCTION (production already has these).
-- DATA SAFETY    : Contains ZERO real student records or personal data.
-- FIDELITY       : Reuses exact definitions from:
--                    - supabase/migrations/202610200001_initial_learning_data.sql
--                    - supabase/migrations/202610230001_cms_full_schema.sql
--                    - supabase/migrations/202610240002_fix_admin_student_sync_and_rls.sql
--                    - supabase/migrations/202610250002_teacher_roles_student_deletion_and_audit.sql
-- =============================================================================

BEGIN;

-- Prerequisite safety check: Supabase auth.users must exist
DO $$
BEGIN
  IF to_regclass('auth.users') IS NULL THEN
    RAISE EXCEPTION 'PREREQUISITE FAILED: auth.users does not exist. Run this inside a Supabase project SQL Editor.';
  END IF;
END $$;

-- 1. public.profiles (exact production columns + updated role constraint)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  nickname text,
  class_name text,
  role text NOT NULL DEFAULT 'student',
  avatar text,
  email text,
  status text DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Ensure additive columns exist if table already existed
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status text DEFAULT 'active';

-- Exact production role constraint (from 202610250002_teacher_roles_student_deletion_and_audit.sql)
DO $$
BEGIN
  ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
  ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check
    CHECK (role IN ('student', 'teacher', 'guru', 'admin', 'superadmin'));
END $$;

-- 2. public.admin_users (exact production definition from 202610230001_cms_full_schema.sql)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin', 'teacher')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. public.is_admin() (exact hardened production definition from 202610240002_fix_admin_student_sync_and_rls.sql)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  IF EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()) THEN
    RETURN true;
  END IF;

  IF COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('admin', 'guru', 'teacher') THEN
    RETURN true;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'guru', 'teacher')
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- 4. Enable Row Level Security (exact production configuration)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- 5. Exact Production RLS Policies on public.profiles
--    Students can only read/insert/update their own profile with role = 'student'
--    (prevents student self-escalation to teacher/admin).
DO $$
BEGIN
  DROP POLICY IF EXISTS "students read own profile" ON public.profiles;
  CREATE POLICY "students read own profile" ON public.profiles
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = id);

  DROP POLICY IF EXISTS "admins read all profiles" ON public.profiles;
  CREATE POLICY "admins read all profiles" ON public.profiles
    FOR SELECT TO authenticated
    USING (public.is_admin() OR (SELECT auth.uid()) = id);

  DROP POLICY IF EXISTS "students insert own profile" ON public.profiles;
  CREATE POLICY "students insert own profile" ON public.profiles
    FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = id AND role = 'student');

  DROP POLICY IF EXISTS "students update own profile" ON public.profiles;
  CREATE POLICY "students update own profile" ON public.profiles
    FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = id)
    WITH CHECK ((SELECT auth.uid()) = id AND role = 'student');
END $$;

-- 6. Exact Production RLS Policies on public.admin_users
DO $$
BEGIN
  DROP POLICY IF EXISTS "admins can read admin users" ON public.admin_users;
  CREATE POLICY "admins can read admin users" ON public.admin_users
    FOR SELECT TO authenticated
    USING (public.is_admin() OR auth.uid() = user_id);
END $$;

-- 7. Explicit Table & Function Grants (exact production least-privilege grants)
REVOKE ALL ON public.profiles FROM PUBLIC, anon;
REVOKE ALL ON public.admin_users FROM PUBLIC, anon;

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.admin_users TO authenticated;

-- 8. Signup Trigger: public.handle_new_student_profile() (exact production definition)
CREATE OR REPLACE FUNCTION public.handle_new_student_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, nickname, class_name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'full_name', ''),
    NULLIF(new.raw_user_meta_data ->> 'username', ''),
    NULLIF(new.raw_user_meta_data ->> 'class_name', ''),
    new.email,
    'student'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'on_auth_user_created_arselnel'
      AND tgrelid = 'auth.users'::regclass
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER on_auth_user_created_arselnel
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_student_profile();
  END IF;
END $$;

COMMIT;

-- Verification output (read-only)
SELECT
  'PASS: STAGING_01_BASE_SCHEMA READY' AS status,
  (to_regclass('public.profiles') IS NOT NULL) AS has_profiles,
  (to_regclass('public.admin_users') IS NOT NULL) AS has_admin_users,
  (to_regprocedure('public.is_admin()') IS NOT NULL) AS has_is_admin_fn;
