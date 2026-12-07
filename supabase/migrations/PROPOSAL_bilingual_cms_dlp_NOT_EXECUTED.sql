-- ============================================================================
-- ARSelNel Phase 3.5 — PROPOSED ADDITIVE BILINGUAL CMS MIGRATION (NOT EXECUTED)
-- Status: PROPOSAL ONLY — DO NOT RUN WITHOUT EXPLICIT APPROVAL & BACKUP
-- ============================================================================
-- Architecture Recommendation:
--   Additive nullable *_en columns on existing CMS tables (rather than JSONB or
--   separate translation join tables) because:
--   1. Zero breaking changes to existing BM queries, RLS policies, or foreign keys.
--   2. Instant O(1) fallback: COALESCE(NULLIF(title_en, ''), title) in SQL/JS.
--   3. Simple teacher CMS form tabs ("Bahasa Melayu" | "English DLP") without
--      complex multi-table transactions.
--   4. Strictly two syllabus languages (KSSM BM + KSSM DLP EN).
--
-- Pre-Execution Backup Plan:
--   1. Trigger Supabase automated/manual point-in-time backup snapshot.
--   2. Export JSON/CSV snapshots of cms_notes, cms_videos, cms_quizzes,
--      cms_game_questions, and cms_cellquest_organelles.
--   3. Run in staging first and verify RLS policies remain unchanged.
-- ============================================================================

-- 1. Notes (cms_notes)
ALTER TABLE IF EXISTS public.cms_notes
  ADD COLUMN IF NOT EXISTS title_en TEXT,
  ADD COLUMN IF NOT EXISTS description_en TEXT,
  ADD COLUMN IF NOT EXISTS content_en TEXT,
  ADD COLUMN IF NOT EXISTS file_url_en TEXT,
  ADD COLUMN IF NOT EXISTS content_lang TEXT NOT NULL DEFAULT 'ms',
  ADD COLUMN IF NOT EXISTS en_status TEXT NOT NULL DEFAULT 'missing' CHECK (en_status IN ('missing', 'draft', 'published'));

-- 2. Videos (cms_videos)
ALTER TABLE IF EXISTS public.cms_videos
  ADD COLUMN IF NOT EXISTS title_en TEXT,
  ADD COLUMN IF NOT EXISTS description_en TEXT,
  ADD COLUMN IF NOT EXISTS url_en TEXT,
  ADD COLUMN IF NOT EXISTS content_lang TEXT NOT NULL DEFAULT 'ms',
  ADD COLUMN IF NOT EXISTS en_status TEXT NOT NULL DEFAULT 'missing' CHECK (en_status IN ('missing', 'draft', 'published'));

-- 3. Quizzes (cms_quizzes — shares existing language-independent id & correct_answer)
ALTER TABLE IF EXISTS public.cms_quizzes
  ADD COLUMN IF NOT EXISTS title_en TEXT,
  ADD COLUMN IF NOT EXISTS question_en TEXT,
  ADD COLUMN IF NOT EXISTS options_en JSONB,
  ADD COLUMN IF NOT EXISTS explanation_en TEXT,
  ADD COLUMN IF NOT EXISTS en_status TEXT NOT NULL DEFAULT 'missing' CHECK (en_status IN ('missing', 'draft', 'published'));

-- 4. Game Questions (cms_game_questions)
ALTER TABLE IF EXISTS public.cms_game_questions
  ADD COLUMN IF NOT EXISTS question_en TEXT,
  ADD COLUMN IF NOT EXISTS options_en JSONB,
  ADD COLUMN IF NOT EXISTS explanation_en TEXT,
  ADD COLUMN IF NOT EXISTS en_status TEXT NOT NULL DEFAULT 'missing' CHECK (en_status IN ('missing', 'draft', 'published'));

-- 5. CellQuest Organelles (cms_cellquest_organelles — shares stable organelle id)
ALTER TABLE IF EXISTS public.cms_cellquest_organelles
  ADD COLUMN IF NOT EXISTS name_en TEXT,
  ADD COLUMN IF NOT EXISTS description_en TEXT,
  ADD COLUMN IF NOT EXISTS fact_en TEXT,
  ADD COLUMN IF NOT EXISTS en_status TEXT NOT NULL DEFAULT 'missing' CHECK (en_status IN ('missing', 'draft', 'published'));

-- ============================================================================
-- SAFE ROLLBACK PLAN (Drops only the newly added *_en columns; preserves 100% BM)
-- ============================================================================
-- ALTER TABLE IF EXISTS public.cms_notes
--   DROP COLUMN IF EXISTS title_en, DROP COLUMN IF EXISTS description_en,
--   DROP COLUMN IF EXISTS content_en, DROP COLUMN IF EXISTS file_url_en,
--   DROP COLUMN IF EXISTS content_lang, DROP COLUMN IF EXISTS en_status;
-- ALTER TABLE IF EXISTS public.cms_videos
--   DROP COLUMN IF EXISTS title_en, DROP COLUMN IF EXISTS description_en,
--   DROP COLUMN IF EXISTS url_en, DROP COLUMN IF EXISTS content_lang,
--   DROP COLUMN IF EXISTS en_status;
-- ALTER TABLE IF EXISTS public.cms_quizzes
--   DROP COLUMN IF EXISTS title_en, DROP COLUMN IF EXISTS question_en,
--   DROP COLUMN IF EXISTS options_en, DROP COLUMN IF EXISTS explanation_en,
--   DROP COLUMN IF EXISTS en_status;
-- ALTER TABLE IF EXISTS public.cms_game_questions
--   DROP COLUMN IF EXISTS question_en, DROP COLUMN IF EXISTS options_en,
--   DROP COLUMN IF EXISTS explanation_en, DROP COLUMN IF EXISTS en_status;
-- ALTER TABLE IF EXISTS public.cms_cellquest_organelles
--   DROP COLUMN IF EXISTS name_en, DROP COLUMN IF EXISTS description_en,
--   DROP COLUMN IF EXISTS fact_en, DROP COLUMN IF EXISTS en_status;
