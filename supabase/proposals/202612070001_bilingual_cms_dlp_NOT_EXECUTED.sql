-- ============================================================================
-- ARSelNel Phase 3.6 — HARDENED BILINGUAL CMS MIGRATION PROPOSAL (NOT EXECUTED)
-- Location: supabase/proposals/ (OUTSIDE supabase/migrations/ so CI/CD NEVER auto-runs it!)
-- Status: PROPOSAL ONLY — DO NOT RUN ON PRODUCTION WITHOUT EXPLICIT APPROVAL
-- ============================================================================
--
-- WHY THIS ARCHITECTURE ELIMINATES THE DRAFT ENGLISH LEAK:
--   Live read-only audit proved that public.learning_notes, cms_videos,
--   cms_quizzes, cms_game_questions, and cms_cellquest_organelles allow
--   public/anon SELECT on published BM rows (HTTP 200 via /rest/v1/*).
--   Adding nullable *_en columns directly on those tables would allow any
--   student or unauthenticated caller to read DRAFT English fields via
--   REST API (`select=*`), because Postgres RLS is row-level, not column-level.
--
--   SOLUTION:
--   1. Dedicated table `public.cms_content_translations` with strict RLS:
--        - Students / Anon can ONLY SELECT rows where `status = 'published'`.
--        - Draft rows (`status = 'draft'`) return ZERO rows at database level!
--        - Only verified teachers/admins (`public.is_admin()`) can INSERT/UPDATE/DELETE.
--        - Shares immutable `(content_type, content_id)` linking to existing BM records.
--        - Zero alterations to existing BM tables, FKs, IDs, or existing RLS policies!
--   2. Private Storage bucket `educational_media_drafts` (`public = false`):
--        - Enforces `file_size_limit = 15728640` (15 MB) & `allowed_mime_types = ARRAY['application/pdf']`.
--        - Strict RLS: ONLY `public.is_admin()` can read/write/delete draft PDFs.
--        - Admin/teacher preview uses short-lived Signed URLs (300s TTL).
--        - Public `educational_media` bucket is ONLY used once EN content is published.
--
-- ============================================================================
-- 1. ADDITIVE TRANSLATION TABLE (IDEMPOTENT)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.cms_content_translations (
  content_type TEXT NOT NULL CHECK (content_type IN ('learning_notes', 'cms_videos', 'cms_quizzes', 'cms_game_questions', 'cms_cellquest_organelles')),
  content_id   TEXT NOT NULL,
  lang         TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en')),
  status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('missing', 'draft', 'published')),
  title        TEXT,
  description  TEXT,
  content_body TEXT,
  source_url   TEXT,
  storage_path TEXT,
  question     TEXT,
  options      JSONB,
  explanation  TEXT,
  fact         TEXT,
  updated_by   UUID REFERENCES auth.users(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (content_type, content_id, lang),
  -- Prevent publishing incomplete EN records at the database constraint level:
  CONSTRAINT chk_published_en_complete CHECK (
    status <> 'published' OR (
      (content_type = 'learning_notes' AND coalesce(nullif(trim(title), ''), '') <> '' AND (coalesce(nullif(trim(source_url), ''), '') <> '' OR coalesce(nullif(trim(content_body), ''), '') <> ''))
      OR (content_type = 'cms_videos' AND coalesce(nullif(trim(title), ''), '') <> '' AND coalesce(nullif(trim(source_url), ''), '') <> '')
      OR (content_type IN ('cms_quizzes', 'cms_game_questions') AND coalesce(nullif(trim(question), ''), '') <> '' AND options IS NOT NULL AND jsonb_typeof(options) = 'array' AND jsonb_array_length(options) >= 2)
      OR (content_type = 'cms_cellquest_organelles' AND coalesce(nullif(trim(title), ''), '') <> '' AND coalesce(nullif(trim(description), ''), '') <> '')
    )
  )
);

CREATE INDEX IF NOT EXISTS idx_cms_translations_lookup
  ON public.cms_content_translations (content_type, lang, status);

-- Helper: Verify parent BM record exists AND is published before exposing EN translation to students
CREATE OR REPLACE FUNCTION public.is_parent_content_published(p_type TEXT, p_id TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_type = 'learning_notes' THEN
    RETURN EXISTS (SELECT 1 FROM public.learning_notes WHERE id = p_id AND publication_status = 'published');
  ELSIF p_type = 'cms_videos' THEN
    RETURN EXISTS (SELECT 1 FROM public.cms_videos WHERE id = p_id AND publication_status = 'published');
  ELSIF p_type = 'cms_quizzes' THEN
    RETURN EXISTS (SELECT 1 FROM public.cms_quizzes WHERE id = p_id AND publication_status = 'published');
  ELSIF p_type = 'cms_game_questions' THEN
    RETURN EXISTS (SELECT 1 FROM public.cms_game_questions WHERE id = p_id AND publication_status = 'published');
  ELSIF p_type = 'cms_cellquest_organelles' THEN
    RETURN EXISTS (SELECT 1 FROM public.cms_cellquest_organelles WHERE id = p_id AND publication_status = 'published');
  END IF;
  RETURN FALSE;
END;
$$;

ALTER TABLE public.cms_content_translations ENABLE ROW LEVEL SECURITY;

-- Strict RLS: Anon & Students ONLY ever see `status = 'published'` AND parent BM record is ALSO published!
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'cms_content_translations' AND policyname = 'public_read_published_translations'
  ) THEN
    CREATE POLICY "public_read_published_translations"
      ON public.cms_content_translations
      FOR SELECT
      USING (
        public.is_admin()
        OR (status = 'published' AND public.is_parent_content_published(content_type, content_id))
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'cms_content_translations' AND policyname = 'admin_teacher_manage_translations'
  ) THEN
    CREATE POLICY "admin_teacher_manage_translations"
      ON public.cms_content_translations
      FOR ALL
      TO authenticated
      USING (public.is_admin())
      WITH CHECK (public.is_admin());
  END IF;
END $$;

-- ============================================================================
-- 2. PRIVATE STORAGE BUCKET FOR DRAFT ENGLISH PDFs (SIGNED URLS ONLY)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'educational_media_drafts',
  'educational_media_drafts',
  false,
  15728640,
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 15728640,
  allowed_mime_types = ARRAY['application/pdf'];

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'admin_teacher_only_draft_media'
  ) THEN
    CREATE POLICY "admin_teacher_only_draft_media"
      ON storage.objects
      FOR ALL
      TO authenticated
      USING (bucket_id = 'educational_media_drafts' AND public.is_admin())
      WITH CHECK (bucket_id = 'educational_media_drafts' AND public.is_admin());
  END IF;
END $$;

-- ============================================================================
-- 3. BACKUP PLAN (DOES NOT ASSUME PITR — WORKS ON ALL SUPABASE PLANS)
-- ============================================================================
-- Before execution:
--   a) Run `pg_dump --schema=public --data-only` (or Supabase Dashboard SQL export)
--      of: learning_notes, cms_videos, cms_quizzes, cms_game_questions,
--      cms_cellquest_organelles.
--   b) Export current pg_policies definitions for public.* and storage.objects:
--      SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
--      FROM pg_policies WHERE schemaname IN ('public', 'storage');
--   c) Export storage.objects inventory for bucket_id = 'educational_media'.
--   d) Record pre-migration row counts of all 5 tables.

-- ============================================================================
-- 4. NON-DESTRUCTIVE ROLLBACK PLAN (NEVER DELETES EN TRANSLATIONS!)
-- ============================================================================
-- a) Application Rollback: Revert Vercel deployment to Phase 3.5 commit
--    (1e093e5d829b04f37cfcc2d611701cead0e071a0). All existing BM tables are
--    100% untouched so Phase 3.5 continues running with zero schema dependency.
-- b) Database Access Pause (preserves every row & exact status without data loss):
--    DROP POLICY IF EXISTS "public_read_published_translations" ON public.cms_content_translations;
--    CREATE POLICY "public_read_published_translations"
--      ON public.cms_content_translations FOR SELECT
--      USING (public.is_admin());
--    (Zero DROP TABLE, zero status overwrite -> teacher-authored EN data 100% preserved!)
