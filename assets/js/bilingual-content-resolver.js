/**
 * ARSelNel Phase 3.6 — Unified Bilingual Content Resolver
 * Single source of truth for resolving BM & English DLP CMS records across:
 *   - Nota Pembelajaran & Kotak ARSelNel Notes Panel
 *   - Perpustakaan Video, Pemain Video & Kotak ARSelNel Video Panel
 *   - Kuiz Interaktif & 4 Science Games
 *   - CellQuest 3D Organelle Info
 *
 * Guarantees:
 *   - Legacy records without *_en / en_status work seamlessly (default content_lang='ms', en_status='missing').
 *   - Draft EN records (en_status='draft') are NEVER exposed to students.
 *   - Video actualLang is 'en' ONLY when a validated url_en is published (never fakes EN from BM video).
 *   - Quiz/Game correctAnswer & IDs are strictly shared and language-independent.
 *   - Never force-swaps an actively open PDF or video mid-session; offers an opt-in switch instead.
 */
(function (global) {
  'use strict';

  const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB safety cap
  const FALLBACK_NOTICE_EN = 'This learning material is currently available in Malay.';

  function normalizeLang(lang) {
    return String(lang || '').toLowerCase().startsWith('en') ? 'en' : 'ms';
  }

  function normalizeEnStatus(rec) {
    const raw = String((rec && (rec.en_status || rec.enStatus)) || 'missing').toLowerCase();
    if (raw === 'published' || raw === 'draft' || raw === 'missing') return raw;
    return 'missing';
  }

  function normalizeYouTubeEmbed(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    const watch = trimmed.match(/(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/watch\?(?:.*&)?v=([a-zA-Z0-9_-]{11})/i);
    if (watch) return `https://www.youtube.com/embed/${watch[1]}`;
    const short = trimmed.match(/(?:https?:\/\/)?youtu\.be\/([a-zA-Z0-9_-]{11})/i);
    if (short) return `https://www.youtube.com/embed/${short[1]}`;
    const embed = trimmed.match(/(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/i);
    if (embed) return `https://www.youtube.com/embed/${embed[1]}`;
    return '';
  }

  function validateYouTubeUrl(url) {
    const embedUrl = normalizeYouTubeEmbed(url);
    return { valid: Boolean(embedUrl), embedUrl };
  }

  function validatePdfUpload(file) {
    if (!file) return { valid: false, reason: 'No file selected.' };
    const name = String(file.name || '').toLowerCase();
    const type = String(file.type || '').toLowerCase();
    const size = Number(file.size || 0);
    const isPdf = name.endsWith('.pdf') && (!type || type === 'application/pdf');
    if (!isPdf) return { valid: false, reason: 'Only PDF (.pdf) files are permitted.' };
    if (size <= 0 || size > MAX_PDF_BYTES) return { valid: false, reason: 'PDF file size must be between 1 B and 15 MB.' };
    if (file.headerBytes) {
      const magic = validatePdfMagicBytes(file.headerBytes);
      if (!magic.valid) return magic;
    }
    return { valid: true, reason: '' };
  }

  function validatePdfMagicBytes(bytes) {
    if (!bytes || bytes.length < 5) {
      return { valid: false, reason: 'File header is too short to be a valid PDF.' };
    }
    // Real PDF files start with ASCII "%PDF-" (0x25 0x50 0x44 0x46 0x2D)
    const isPdfHeader = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2D;
    if (!isPdfHeader) {
      return { valid: false, reason: 'Disguised file rejected: missing %PDF- magic header.' };
    }
    return { valid: true, reason: '' };
  }

  function makeSafeStorageFilename(contentId, lang, originalName) {
    const safeId = String(contentId || 'doc').replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeLang = normalizeLang(lang);
    const ts = Date.now();
    const rand = Math.random().toString(36).slice(2, 8);
    return `${safeId}/${safeLang}_${ts}_${rand}.pdf`;
  }

  function stripDraftEnForStudent(record) {
    if (!record || typeof record !== 'object') return record;
    const status = normalizeEnStatus(record);
    if (status === 'published') return { ...record, en_status: 'published' };
    const clean = { ...record, en_status: status };
    delete clean.title_en;
    delete clean.description_en;
    delete clean.content_en;
    delete clean.file_url_en;
    delete clean.file_name_en;
    delete clean.url_en;
    delete clean.question_en;
    delete clean.options_en;
    delete clean.explanation_en;
    delete clean.name_en;
    delete clean.fact_en;
    return clean;
  }

  function resolveNote(record, requestedLang, opts = {}) {
    if (!record) return null;
    const lang = normalizeLang(requestedLang);
    const isAdmin = Boolean(opts.isAdmin);
    const enStatus = normalizeEnStatus(record);
    const hasEnPayload = Boolean((record.title_en && record.title_en.trim()) || (record.file_url_en && record.file_url_en.trim()) || (record.content_en && record.content_en.trim()));
    const canUseEn = lang === 'en' && hasEnPayload && (enStatus === 'published' || (isAdmin && enStatus === 'draft'));

    if (canUseEn) {
      const hasEnFile = Boolean(record.file_url_en && record.file_url_en.trim());
      return {
        id: record.id,
        title: (record.title_en || '').trim() || record.title,
        description: (record.description_en || '').trim() || record.description || '',
        content: (record.content_en || '').trim() || record.content || '',
        fileUrl: hasEnFile ? record.file_url_en.trim() : (record.file_url || record.fileUrl || ''),
        fileName: hasEnFile ? (record.file_name_en || 'notes-en.pdf') : (record.file_name || record.fileName || ''),
        actualLang: (hasEnFile || (record.content_en && record.content_en.trim())) ? 'en' : 'ms',
        isFallback: !(hasEnFile || (record.content_en && record.content_en.trim())),
        enStatus,
        badgeText: (hasEnFile || (record.content_en && record.content_en.trim())) ? 'EN DLP' : 'BM Content',
        fallbackNotice: (hasEnFile || (record.content_en && record.content_en.trim())) ? '' : FALLBACK_NOTICE_EN
      };
    }

    return {
      id: record.id,
      title: record.title || '',
      description: record.description || '',
      content: record.content || '',
      fileUrl: record.file_url || record.fileUrl || '',
      fileName: record.file_name || record.fileName || '',
      actualLang: 'ms',
      isFallback: lang === 'en',
      enStatus,
      badgeText: lang === 'en' ? 'BM Content' : 'BM',
      fallbackNotice: lang === 'en' ? FALLBACK_NOTICE_EN : ''
    };
  }

  function resolveVideo(record, requestedLang, opts = {}) {
    if (!record) return null;
    const lang = normalizeLang(requestedLang);
    const isAdmin = Boolean(opts.isAdmin);
    const enStatus = normalizeEnStatus(record);
    const enUrlCheck = validateYouTubeUrl(record.url_en || '');
    const bmEmbed = normalizeYouTubeEmbed(record.url || '') || record.url || '';
    const canUseEnVideo = lang === 'en' && enUrlCheck.valid && (enStatus === 'published' || (isAdmin && enStatus === 'draft'));

    if (canUseEnVideo) {
      return {
        id: record.id,
        title: (record.title_en || '').trim() || record.title,
        description: (record.description_en || '').trim() || record.description || '',
        url: enUrlCheck.embedUrl,
        actualLang: 'en',
        isFallback: false,
        enStatus,
        badgeText: 'EN DLP',
        fallbackNotice: ''
      };
    }

    // Never claim a BM video is English even if title_en exists without a published url_en!
    return {
      id: record.id,
      title: record.title || '',
      description: record.description || '',
      url: bmEmbed,
      actualLang: 'ms',
      isFallback: lang === 'en',
      enStatus,
      badgeText: lang === 'en' ? 'BM Content' : 'BM',
      fallbackNotice: lang === 'en' ? FALLBACK_NOTICE_EN : ''
    };
  }

  function resolveQuiz(record, requestedLang, opts = {}) {
    if (!record) return null;
    const lang = normalizeLang(requestedLang);
    const isAdmin = Boolean(opts.isAdmin);
    const enStatus = normalizeEnStatus(record);
    const bmOptions = Array.isArray(record.options) ? record.options : [];
    const enOptions = Array.isArray(record.options_en) ? record.options_en : [];
    const validEn = Boolean(record.question_en && record.question_en.trim() && enOptions.length === bmOptions.length && bmOptions.length > 0);
    const canUseEn = lang === 'en' && validEn && (enStatus === 'published' || (isAdmin && enStatus === 'draft'));

    // Language-independent IDs & correctAnswer are strictly preserved
    const correctAnswer = record.correctAnswer || record.correct_answer;

    if (canUseEn) {
      return {
        id: record.id,
        title: (record.title_en || '').trim() || record.title || '',
        question: record.question_en.trim(),
        options: enOptions,
        correctAnswer,
        explanation: (record.explanation_en || '').trim() || record.explanation || '',
        points: record.points,
        difficulty: record.difficulty,
        actualLang: 'en',
        isFallback: false,
        enStatus,
        badgeText: 'EN DLP'
      };
    }

    return {
      id: record.id,
      title: record.title || '',
      question: record.question || '',
      options: bmOptions,
      correctAnswer,
      explanation: record.explanation || '',
      points: record.points,
      difficulty: record.difficulty,
      actualLang: 'ms',
      isFallback: lang === 'en',
      enStatus,
      badgeText: lang === 'en' ? 'BM Content' : 'BM'
    };
  }

  function resolveOrganelle(record, requestedLang, opts = {}) {
    if (!record) return null;
    const lang = normalizeLang(requestedLang);
    const isAdmin = Boolean(opts.isAdmin);
    const enStatus = normalizeEnStatus(record);
    const canUseEn = lang === 'en' && Boolean(record.name_en && record.name_en.trim()) && (enStatus === 'published' || (isAdmin && enStatus === 'draft'));

    if (canUseEn) {
      return {
        id: record.id, // stable organelle ID untouched
        name: record.name_en.trim(),
        description: (record.description_en || '').trim() || record.description || '',
        fact: (record.fact_en || '').trim() || record.fact || '',
        icon: record.icon || '🧬',
        actualLang: 'en',
        isFallback: false,
        enStatus
      };
    }

    return {
      id: record.id,
      name: record.name || '',
      description: record.description || '',
      fact: record.fact || '',
      icon: record.icon || '🧬',
      actualLang: 'ms',
      isFallback: lang === 'en',
      enStatus
    };
  }

  function resolveActiveMediaGuard(currentlyOpenUrl, nextResolvedUrl, nextLang) {
    const hasOpen = Boolean(currentlyOpenUrl && String(currentlyOpenUrl).trim());
    const hasAlt = Boolean(nextResolvedUrl && String(nextResolvedUrl).trim() && nextResolvedUrl !== currentlyOpenUrl);
    return {
      keepActive: hasOpen,
      alternateAvailable: hasOpen && hasAlt,
      alternateUrl: hasAlt ? nextResolvedUrl : '',
      alternateLang: normalizeLang(nextLang)
    };
  }

  global.BilingualContentResolver = {
    resolveNote,
    resolveVideo,
    resolveQuiz,
    resolveOrganelle,
    resolveActiveMediaGuard,
    stripDraftEnForStudent,
    validateYouTubeUrl,
    validatePdfUpload,
    validatePdfMagicBytes,
    makeSafeStorageFilename,
    normalizeEnStatus
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.BilingualContentResolver;
  }
})(typeof window !== 'undefined' ? window : globalThis);
