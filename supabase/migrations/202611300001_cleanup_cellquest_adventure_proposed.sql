-- ==============================================================================
-- PROPOSED CLEANUP MIGRATION (PHASE 2.8 — DO NOT EXECUTE WITHOUT APPROVAL)
-- Description:
--   Safely removes database objects and records exclusively belonging to the
--   retired "CellQuest AR Adventure / AR Orientasi Dunia" module.
--
-- PRESERVED (NOT TOUCHED):
--   - auth.users & public.profiles (student/teacher accounts & authentication)
--   - Makmal Sel progress & cellquest-missions records
--   - All other quizzes, games, notes, videos & general learning analytics
--
-- RECOMMENDED BACKUP PROCEDURE BEFORE EXECUTION:
--   1. Take a Supabase point-in-time snapshot or pg_dump of:
--      - public.cellquest_adventure_config
--      - public.learning_progress (WHERE activity_id = 'cellquest-adventure-session')
--      - public.quiz_attempts (WHERE quiz_id = 'cellquest-ar-adventure')
--   2. Inspect affected record counts:
--      SELECT COUNT(*) FROM public.cellquest_adventure_config;
--      SELECT COUNT(*) FROM public.learning_progress WHERE activity_id = 'cellquest-adventure-session';
--      SELECT COUNT(*) FROM public.quiz_attempts WHERE quiz_id = 'cellquest-ar-adventure';
-- ==============================================================================

-- 1. Remove active in-progress CellQuest Adventure session snapshots ONLY
DELETE FROM public.learning_progress
WHERE activity_id = 'cellquest-adventure-session';

-- 2. Remove adventure-specific quiz attempt records ONLY (optional — comment out if preserving historical scores)
-- DELETE FROM public.quiz_attempts
-- WHERE quiz_id = 'cellquest-ar-adventure';

-- 3. Drop exclusive CellQuest Adventure station configuration table & its RLS policies
DROP POLICY IF EXISTS "Anyone can read adventure config" ON public.cellquest_adventure_config;
DROP POLICY IF EXISTS "Admins can manage adventure config" ON public.cellquest_adventure_config;
DROP TABLE IF EXISTS public.cellquest_adventure_config;
