/**
 * ARSelNel Phase 3.6 — Bilingual CMS Manager (Bahasa Melayu | English DLP)
 * Enables teachers & admins to manage BM and English DLP content under a SINGLE
 * shared content ID with Missing Translation / Draft / Published workflow.
 *
 * Security & Integrity:
 * - Strictly role-guarded (admin / teacher only; students & guests denied).
 * - Editing BM never overwrites EN; editing EN never overwrites BM.
 * - Draft EN is never exposed to student read APIs (via BilingualContentResolver).
 * - Validates PDF uploads (.pdf <= 15 MB) and YouTube embed URLs.
 * - Never executes Supabase schema migrations automatically.
 */
(function (global) {
  'use strict';

  const LOCAL_STORE_KEY = 'arselnel_phase36_bilingual_cms_staging_v1';
  const ALLOWED_ROLES = new Set(['admin', 'superadmin', 'teacher', 'guru']);

  function isAuthorizedEditor(user) {
    if (!user || typeof user !== 'object') return false;
    const role = String(user.role || '').toLowerCase().trim();
    return ALLOWED_ROLES.has(role);
  }

  function loadStagingStore() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(LOCAL_STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { notes: {}, videos: {}, quizzes: {}, games: {}, organelles: {} };
  }

  function saveStagingStore(store) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(store));
      }
    } catch (_) {}
  }

  /**
   * Non-destructive partial merge by content ID:
   * - Updating BM fields preserves all *_en and en_status fields.
   * - Updating EN fields preserves all BM fields and shared ID / correctAnswer.
   */
  function upsertRecord(collection, id, patch, user) {
    if (!isAuthorizedEditor(user)) {
      return { ok: false, error: 'FORBIDDEN_ROLE: Only teachers and admins may edit CMS content.' };
    }
    if (!collection || !id) {
      return { ok: false, error: 'INVALID_RECORD_ID' };
    }
    const resolver = global.BilingualContentResolver;
    if (collection === 'videos' && patch.url_en && resolver) {
      const vCheck = resolver.validateYouTubeUrl(patch.url_en);
      if (!vCheck.valid) {
        return { ok: false, error: 'INVALID_YOUTUBE_URL_EN' };
      }
      patch = { ...patch, url_en: vCheck.embedUrl };
    }
    if (collection === 'notes' && patch._pdfFileEn && resolver) {
      const pCheck = resolver.validatePdfUpload(patch._pdfFileEn);
      if (!pCheck.valid) {
        return { ok: false, error: pCheck.reason };
      }
    }

    const store = loadStagingStore();
    if (!store[collection]) store[collection] = {};
    const existing = store[collection][id] || { id, content_lang: 'ms', en_status: 'missing' };

    // Merge strictly without wiping untouched language fields or shared correctAnswer
    const merged = {
      ...existing,
      ...patch,
      id: existing.id, // immutable primary ID
      updated_at: new Date().toISOString()
    };
    delete merged._pdfFileEn;

    // Auto-derive en_status if not explicitly set
    if (!patch.en_status && existing.en_status === 'missing') {
      const hasEn = Boolean(merged.title_en || merged.question_en || merged.name_en || merged.url_en || merged.file_url_en);
      if (hasEn) merged.en_status = 'draft';
    }

    store[collection][id] = merged;
    saveStagingStore(store);
    return { ok: true, record: merged };
  }

  function getRecordForStudent(collection, id, requestedLang) {
    const store = loadStagingStore();
    const raw = store[collection] && store[collection][id];
    if (!raw) return null;
    const resolver = global.BilingualContentResolver;
    if (!resolver) return raw;
    const safeRec = resolver.stripDraftEnForStudent(raw);
    if (collection === 'notes') return resolver.resolveNote(safeRec, requestedLang, { isAdmin: false });
    if (collection === 'videos') return resolver.resolveVideo(safeRec, requestedLang, { isAdmin: false });
    if (collection === 'quizzes' || collection === 'games') return resolver.resolveQuiz(safeRec, requestedLang, { isAdmin: false });
    if (collection === 'organelles') return resolver.resolveOrganelle(safeRec, requestedLang, { isAdmin: false });
    return safeRec;
  }

  function getRecordForAdmin(collection, id) {
    const store = loadStagingStore();
    return (store[collection] && store[collection][id]) || null;
  }

  function getTranslationStatusBadge(enStatus, uiLang) {
    const isEn = uiLang === 'en';
    if (enStatus === 'published') return { status: 'published', label: isEn ? 'Published' : 'Diterbitkan', color: '#059669' };
    if (enStatus === 'draft') return { status: 'draft', label: isEn ? 'Draft' : 'Draf', color: '#d97706' };
    return { status: 'missing', label: isEn ? 'Missing Translation' : 'Belum Diterjemah', color: '#dc2626' };
  }

  /**
   * Mounts a lightweight Bahasa Melayu | English DLP tab bar inside any CMS modal
   * when opened in Admin Dashboard (strictly non-invasive).
   */
  function createLanguageTabBar(activeTab, onSwitch) {
    const bar = document.createElement('div');
    bar.className = 'cms-bilingual-tabs';
    bar.setAttribute('role', 'tablist');
    bar.style.cssText = 'display:flex;align-items:center;gap:6px;padding:6px;background:#f1f5f9;border-radius:10px;margin-bottom:12px;';
    const tabs = [
      { key: 'ms', label: '🇲🇾 Bahasa Melayu' },
      { key: 'en', label: '🇬🇧 English DLP' }
    ];
    tabs.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('data-cms-lang-tab', t.key);
      btn.setAttribute('aria-selected', activeTab === t.key ? 'true' : 'false');
      btn.textContent = t.label;
      btn.style.cssText = activeTab === t.key
        ? 'flex:1;padding:8px 12px;border:none;border-radius:8px;background:#006565;color:#fff;font-weight:700;font-size:13px;cursor:pointer;'
        : 'flex:1;padding:8px 12px;border:none;border-radius:8px;background:transparent;color:#334155;font-weight:600;font-size:13px;cursor:pointer;';
      btn.addEventListener('click', () => {
        if (typeof onSwitch === 'function') onSwitch(t.key);
      });
      bar.appendChild(btn);
    });
    return bar;
  }

  // =========================================================================
  // REAL SUPABASE INTEGRATION (cms_content_translations + Private Draft Bucket)
  // Zero localStorage dependency for real CMS records!
  // =========================================================================
  const DRAFT_BUCKET = 'educational_media_drafts';
  const PUBLIC_BUCKET = 'educational_media';
  const SIGNED_URL_TTL_SECONDS = 300; // 5-minute preview TTL

  async function saveTranslationToSupabase(sb, contentType, contentId, fields, user) {
    if (!isAuthorizedEditor(user)) {
      return { ok: false, error: 'FORBIDDEN_ROLE: Only teachers and admins may write translations.' };
    }
    if (!sb || typeof sb.from !== 'function') {
      return { ok: false, error: 'SUPABASE_CLIENT_UNAVAILABLE' };
    }
    const resolver = global.BilingualContentResolver;
    const clean = { ...fields };
    if (contentType === 'cms_videos' && clean.source_url && resolver) {
      const check = resolver.validateYouTubeUrl(clean.source_url);
      if (!check.valid) return { ok: false, error: 'INVALID_YOUTUBE_URL_EN' };
      clean.source_url = check.embedUrl;
    }
    const row = {
      content_type: contentType,
      content_id: String(contentId),
      lang: 'en',
      status: clean.status || 'draft',
      title: clean.title ?? null,
      description: clean.description ?? null,
      content_body: clean.content_body ?? null,
      source_url: clean.source_url ?? null,
      storage_path: clean.storage_path ?? null,
      question: clean.question ?? null,
      options: clean.options ?? null,
      explanation: clean.explanation ?? null,
      fact: clean.fact ?? null,
      updated_by: user.id || null,
      updated_at: new Date().toISOString()
    };
    const { data, error } = await sb
      .from('cms_content_translations')
      .upsert(row, { onConflict: 'content_type,content_id,lang' })
      .select()
      .single();
    if (error) return { ok: false, error: error.message || String(error) };
    return { ok: true, record: data };
  }

  async function fetchTranslationsFromSupabase(sb, contentType) {
    if (!sb || typeof sb.from !== 'function') return { ok: false, data: [], error: 'SUPABASE_CLIENT_UNAVAILABLE' };
    const { data, error } = await sb
      .from('cms_content_translations')
      .select('*')
      .eq('content_type', contentType)
      .eq('lang', 'en');
    if (error) return { ok: false, data: [], error: error.message || String(error) };
    return { ok: true, data: Array.isArray(data) ? data : [] };
  }

  async function uploadDraftPdfToSupabase(sb, contentId, file, user) {
    if (!isAuthorizedEditor(user)) {
      return { ok: false, error: 'FORBIDDEN_ROLE' };
    }
    if (!sb || !sb.storage) return { ok: false, error: 'SUPABASE_STORAGE_UNAVAILABLE' };
    const resolver = global.BilingualContentResolver;
    if (resolver) {
      let headerBytes = file.headerBytes || null;
      if (!headerBytes && typeof file.slice === 'function' && typeof file.slice(0, 5).arrayBuffer === 'function') {
        headerBytes = new Uint8Array(await file.slice(0, 5).arrayBuffer());
      }
      const check = resolver.validatePdfUpload({ name: file.name, type: file.type, size: file.size, headerBytes });
      if (!check.valid) return { ok: false, error: check.reason };
    }
    const storagePath = resolver
      ? resolver.makeSafeStorageFilename(contentId, 'en', file.name)
      : `${contentId}/en_${Date.now()}.pdf`;
    const { error: upErr } = await sb.storage
      .from(DRAFT_BUCKET)
      .upload(storagePath, file, { contentType: 'application/pdf', upsert: true });
    if (upErr) return { ok: false, error: upErr.message || String(upErr) };

    const { data: signed, error: sigErr } = await sb.storage
      .from(DRAFT_BUCKET)
      .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);
    if (sigErr) return { ok: false, error: sigErr.message || String(sigErr) };
    return { ok: true, bucket: DRAFT_BUCKET, storagePath, signedUrl: signed?.signedUrl || '', ttlSeconds: SIGNED_URL_TTL_SECONDS };
  }

  async function publishDraftPdfToPublicBucket(sb, contentId, draftStoragePath, user) {
    if (!isAuthorizedEditor(user)) return { ok: false, error: 'FORBIDDEN_ROLE' };
    if (!sb || !sb.storage) return { ok: false, error: 'SUPABASE_STORAGE_UNAVAILABLE' };
    const { data: blob, error: dlErr } = await sb.storage.from(DRAFT_BUCKET).download(draftStoragePath);
    if (dlErr || !blob) return { ok: false, error: dlErr?.message || 'DRAFT_PDF_NOT_FOUND' };
    const pubPath = `en/${draftStoragePath}`;
    const { error: upErr } = await sb.storage
      .from(PUBLIC_BUCKET)
      .upload(pubPath, blob, { contentType: 'application/pdf', upsert: true });
    if (upErr) return { ok: false, error: upErr.message || String(upErr) };
    const { data: pubData } = sb.storage.from(PUBLIC_BUCKET).getPublicUrl(pubPath);
    return { ok: true, bucket: PUBLIC_BUCKET, storagePath: pubPath, publicUrl: pubData?.publicUrl || '' };
  }

  async function unpublishTranslation(sb, contentType, contentId, user) {
    if (!isAuthorizedEditor(user)) return { ok: false, error: 'FORBIDDEN_ROLE' };
    if (!sb || typeof sb.from !== 'function') return { ok: false, error: 'SUPABASE_CLIENT_UNAVAILABLE' };
    const { data, error } = await sb
      .from('cms_content_translations')
      .update({ status: 'draft', updated_by: user.id || null, updated_at: new Date().toISOString() })
      .eq('content_type', contentType)
      .eq('content_id', String(contentId))
      .eq('lang', 'en')
      .select()
      .single();
    if (error) return { ok: false, error: error.message || String(error) };
    return { ok: true, record: data };
  }

  global.AdminBilingualCMS = {
    isAuthorizedEditor,
    upsertRecord,
    getRecordForStudent,
    getRecordForAdmin,
    getTranslationStatusBadge,
    createLanguageTabBar,
    loadStagingStore,
    saveTranslationToSupabase,
    fetchTranslationsFromSupabase,
    uploadDraftPdfToSupabase,
    publishDraftPdfToPublicBucket,
    unpublishTranslation,
    DRAFT_BUCKET,
    PUBLIC_BUCKET,
    SIGNED_URL_TTL_SECONDS,
    clearStagingStore: () => {
      try { if (global.localStorage) global.localStorage.removeItem(LOCAL_STORE_KEY); } catch (_) {}
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.AdminBilingualCMS;
  }
})(typeof window !== 'undefined' ? window : globalThis);
