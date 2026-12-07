/**
 * ARSelNel Global Bilingual i18n Engine (assets/js/i18n/arselnel-i18n.js)
 * Zero-dependency vanilla JS engine for Bahasa Melayu (ms, default) & English DLP (en).
 *
 * Design guarantees:
 * - Zero page reload on language switch (live DOM + 'arselnel:langchange' event).
 * - Never wipes innerHTML of containers holding active event listeners (updates textContent/attrs only).
 * - Safe fallback to Bahasa Melayu ('ms') and never exposes raw translation keys.
 * - Works gracefully even if localStorage is unavailable (Safari Private Mode / sandboxed iframes).
 * - Lazy module dictionary loading via ArselnelI18n.loadModule('kotak' | 'cellquest' | ...).
 * - Synchronized with admin-i18n.js (arselnel_lang <-> arselnel_admin_lang).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'arselnel_lang';
  const ADMIN_STORAGE_KEY = 'arselnel_admin_lang';
  const SUPPORTED_LANGS = ['ms', 'en'];
  const DEFAULT_LANG = 'ms';

  const dictionaries = { ms: {}, en: {} };
  const loadedModules = new Set();
  const pendingModuleLoads = new Map();
  let memoryLang = DEFAULT_LANG;
  let syncingAdmin = false;

  function normalizeLang(lang) {
    if (!lang || typeof lang !== 'string') return DEFAULT_LANG;
    const lower = lang.trim().toLowerCase();
    if (lower === 'en' || lower === 'en-us' || lower === 'en-gb' || lower === 'english') return 'en';
    if (lower === 'ms' || lower === 'bm' || lower === 'ms-my' || lower === 'melayu') return 'ms';
    return DEFAULT_LANG;
  }

  function safeReadStorage(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeWriteStorage(key, value) {
    try {
      if (global.localStorage) global.localStorage.setItem(key, value);
    } catch (_) {}
  }

  function resolveInitialLang() {
    const stored = safeReadStorage(STORAGE_KEY) || safeReadStorage(ADMIN_STORAGE_KEY);
    return normalizeLang(stored || DEFAULT_LANG);
  }

  let currentLang = resolveInitialLang();
  memoryLang = currentLang;

  // Set <html lang> immediately at script parse time to prevent wrong-language flash
  try {
    if (global.document && global.document.documentElement) {
      global.document.documentElement.lang = currentLang;
      global.document.documentElement.dataset.lang = currentLang;
    }
  } catch (_) {}

  function interpolate(template, params) {
    if (!params || typeof template !== 'string') return template;
    return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, k) => {
      return params[k] !== undefined && params[k] !== null ? String(params[k]) : match;
    });
  }

  function register(lang, dict) {
    const code = normalizeLang(lang);
    if (!dict || typeof dict !== 'object') return;
    Object.assign(dictionaries[code], dict);
  }

  function t(key, params, fallback) {
    if (!key || typeof key !== 'string') return fallback || '';
    const dict = dictionaries[currentLang] || dictionaries.ms;
    let val = dict[key];
    if (val === undefined) val = dictionaries.ms[key];
    if (val === undefined) return fallback !== undefined ? interpolate(fallback, params) : '';
    return interpolate(val, params);
  }

  function getLang() {
    return currentLang;
  }

  function isEnglish() {
    return currentLang === 'en';
  }

  function updateSwitcherButtons(root) {
    const scope = root || global.document;
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll('[data-ars-lang-btn]').forEach((btn) => {
      const btnLang = normalizeLang(btn.getAttribute('data-ars-lang-btn'));
      const isActive = btnLang === currentLang;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    scope.querySelectorAll('[data-ars-lang-select]').forEach((sel) => {
      if (sel.value !== currentLang) sel.value = currentLang;
    });
    scope.querySelectorAll('[data-ars-lang-badge]').forEach((el) => {
      el.textContent = currentLang === 'en' ? 'EN' : 'BM';
    });
  }

  function applyDOM(root) {
    const scope = root || global.document;
    if (!scope || !scope.querySelectorAll) return;

    if (scope === global.document && global.document.documentElement) {
      global.document.documentElement.lang = currentLang;
      global.document.documentElement.dataset.lang = currentLang;
      const titleKey = global.document.documentElement.getAttribute('data-i18n-page-title') ||
        (global.document.body && global.document.body.getAttribute('data-i18n-page-title'));
      if (titleKey) {
        const translatedTitle = t(titleKey);
        if (translatedTitle) global.document.title = translatedTitle;
      }
    }

    // Preserve original BM text on first scan as ultimate fallback so raw keys are NEVER shown
    scope.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!key) return;
      if (!el.hasAttribute('data-i18n-orig')) {
        el.setAttribute('data-i18n-orig', el.textContent);
      }
      const val = t(key, null, el.getAttribute('data-i18n-orig') || '');
      if (val) el.textContent = val;
    });

    scope.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (!key) return;
      if (!el.hasAttribute('data-i18n-orig-placeholder')) {
        el.setAttribute('data-i18n-orig-placeholder', el.getAttribute('placeholder') || '');
      }
      const val = t(key, null, el.getAttribute('data-i18n-orig-placeholder') || '');
      if (val) el.setAttribute('placeholder', val);
    });

    scope.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (!key) return;
      if (!el.hasAttribute('data-i18n-orig-title')) {
        el.setAttribute('data-i18n-orig-title', el.getAttribute('title') || '');
      }
      const val = t(key, null, el.getAttribute('data-i18n-orig-title') || '');
      if (val) el.setAttribute('title', val);
    });

    scope.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (!key) return;
      if (!el.hasAttribute('data-i18n-orig-aria')) {
        el.setAttribute('data-i18n-orig-aria', el.getAttribute('aria-label') || '');
      }
      const val = t(key, null, el.getAttribute('data-i18n-orig-aria') || '');
      if (val) el.setAttribute('aria-label', val);
    });

    scope.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      const key = el.getAttribute('data-i18n-alt');
      if (!key) return;
      if (!el.hasAttribute('data-i18n-orig-alt')) {
        el.setAttribute('data-i18n-orig-alt', el.getAttribute('alt') || '');
      }
      const val = t(key, null, el.getAttribute('data-i18n-orig-alt') || '');
      if (val) el.setAttribute('alt', val);
    });

    updateSwitcherButtons(scope);
  }

  function setLang(lang, opts = {}) {
    const next = normalizeLang(lang);
    const prev = currentLang;
    currentLang = next;
    memoryLang = next;

    safeWriteStorage(STORAGE_KEY, next);
    safeWriteStorage(ADMIN_STORAGE_KEY, next);

    applyDOM(global.document);

    // Sync with AdminI18n if present (without recursion)
    if (!opts.fromAdmin && !syncingAdmin && global.AdminI18n && typeof global.AdminI18n.setLang === 'function') {
      syncingAdmin = true;
      try { global.AdminI18n.setLang(next); } catch (_) {}
      syncingAdmin = false;
    }

    if (prev !== next || opts.forceEvent) {
      try {
        global.dispatchEvent(new CustomEvent('arselnel:langchange', {
          detail: { lang: next, previousLang: prev }
        }));
      } catch (_) {}
    }
    return next;
  }

  function getBasePath() {
    try {
      const scripts = global.document.querySelectorAll('script[src*="arselnel-i18n.js"]');
      if (scripts.length) {
        const src = scripts[scripts.length - 1].getAttribute('src') || '';
        return src.replace(/arselnel-i18n\.js(\?.*)?$/, '');
      }
    } catch (_) {}
    return '../assets/js/i18n/';
  }

  function loadModule(moduleName, lang) {
    const targetLang = normalizeLang(lang || currentLang);
    const cacheKey = `${moduleName}:${targetLang}`;
    if (loadedModules.has(cacheKey)) return Promise.resolve(true);
    if (pendingModuleLoads.has(cacheKey)) return pendingModuleLoads.get(cacheKey);

    const p = new Promise((resolve) => {
      try {
        const script = global.document.createElement('script');
        script.src = `${getBasePath()}locales/${moduleName}.${targetLang}.js`;
        script.async = true;
        script.onload = () => {
          loadedModules.add(cacheKey);
          pendingModuleLoads.delete(cacheKey);
          applyDOM(global.document);
          resolve(true);
        };
        script.onerror = () => {
          pendingModuleLoads.delete(cacheKey);
          resolve(false);
        };
        global.document.head.appendChild(script);
      } catch (_) {
        pendingModuleLoads.delete(cacheKey);
        resolve(false);
      }
    });
    pendingModuleLoads.set(cacheKey, p);
    return p;
  }

  function onChange(cb) {
    if (typeof cb !== 'function') return () => {};
    const handler = (ev) => cb(ev.detail ? ev.detail.lang : currentLang, ev.detail);
    global.addEventListener('arselnel:langchange', handler);
    return () => global.removeEventListener('arselnel:langchange', handler);
  }

  function getStats() {
    return {
      lang: currentLang,
      msKeys: Object.keys(dictionaries.ms).length,
      enKeys: Object.keys(dictionaries.en).length,
      loadedModules: Array.from(loadedModules)
    };
  }

  // Sync across tabs when localStorage changes
  try {
    global.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY || e.key === ADMIN_STORAGE_KEY) {
        const next = normalizeLang(e.newValue);
        if (next !== currentLang) {
          currentLang = next;
          memoryLang = next;
          applyDOM(global.document);
          global.dispatchEvent(new CustomEvent('arselnel:langchange', { detail: { lang: next, fromStorage: true } }));
        }
      }
    });
  } catch (_) {}

  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', () => applyDOM(global.document));
    } else {
      setTimeout(() => applyDOM(global.document), 0);
    }
  }

  global.ArselnelI18n = {
    STORAGE_KEY,
    SUPPORTED_LANGS,
    DEFAULT_LANG,
    getLang,
    isEnglish,
    setLang,
    register,
    t,
    applyDOM,
    loadModule,
    onChange,
    getStats
  };
})(window);
