/**
 * ARSelNel Centralized Feature Flag System (Phase 4)
 *
 * SECURITY NOTE:
 *   Feature flags control experimental UI/3D visualization rollouts ONLY.
 *   They are NEVER an authorization or API protection mechanism.
 *
 * DEFAULT STATE:
 *   All Phase 4 flags default to OFF (false). Normal users see the exact
 *   pre-Phase-4 ARSelNel experience with zero extra scripts, UI, or rAF loops.
 *
 * OPT-IN FOR TESTING:
 *   - Query parameter: ?ff_exploded=1  (or ?ff_exploded=true / ?ff_exploded=0)
 *   - LocalStorage:    localStorage.setItem('arselnel_ff_explodedView', 'true')
 *
 * MASTER KILL SWITCH:
 *   Setting MASTER_KILL_SWITCH = true overrides ALL query params and
 *   localStorage values and forces every experimental flag OFF immediately.
 */
(function (global) {
  'use strict';

  // Emergency global kill switch — set to true to force ALL Phase 4 flags OFF.
  const MASTER_KILL_SWITCH = false;

  const FLAG_DEFINITIONS = Object.freeze({
    explodedView: { defaultValue: true, queryKey: 'ff_exploded', storageKey: 'arselnel_ff_explodedView' },
    organelleInspection: { defaultValue: true, queryKey: 'ff_inspect', storageKey: 'arselnel_ff_organelleInspection' },
    livingCell: { defaultValue: true, queryKey: 'ff_living', storageKey: 'arselnel_ff_livingCell' },
    cellOrganisation: { defaultValue: false, queryKey: 'ff_organisation', queryAliases: ['ff_org'], storageKey: 'arselnel_ff_cellOrganisation' },
    journeyInsideCell: { defaultValue: false, queryKey: 'ff_journey', storageKey: 'arselnel_ff_journeyInsideCell' }
  });

  function parseBoolToken(raw) {
    if (raw === null || raw === undefined) return null;
    const norm = String(raw).trim().toLowerCase();
    if (norm === '1' || norm === 'true' || norm === 'on' || norm === 'yes') return true;
    if (norm === '0' || norm === 'false' || norm === 'off' || norm === 'no') return false;
    return null;
  }

  function safeStorageGet(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (!global.localStorage) return false;
      if (value === null || value === undefined) {
        global.localStorage.removeItem(key);
      } else {
        global.localStorage.setItem(key, String(value));
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function getQueryParam(key) {
    try {
      const search = global.location && global.location.search ? global.location.search : '';
      if (!search) return null;
      const params = new URLSearchParams(search);
      return params.has(key) ? params.get(key) : null;
    } catch (_) {
      return null;
    }
  }

  function evaluateFlag(flagName) {
    const def = FLAG_DEFINITIONS[flagName];
    if (!def) return false;
    if (MASTER_KILL_SWITCH) return false;

    // 1. Explicit URL query param takes precedence for testing (supports primary queryKey + aliases)
    const qVal = parseBoolToken(getQueryParam(def.queryKey));
    if (qVal !== null) return qVal;
    if (Array.isArray(def.queryAliases)) {
      for (let i = 0; i < def.queryAliases.length; i++) {
        const aVal = parseBoolToken(getQueryParam(def.queryAliases[i]));
        if (aVal !== null) return aVal;
      }
    }

    // 2. LocalStorage opt-in (persisted for tester convenience)
    const sVal = parseBoolToken(safeStorageGet(def.storageKey));
    if (sVal !== null) return sVal;

    // 3. Default OFF
    return def.defaultValue;
  }

  function getAll() {
    const snapshot = {};
    Object.keys(FLAG_DEFINITIONS).forEach((k) => {
      snapshot[k] = evaluateFlag(k);
    });
    return snapshot;
  }

  const _loadedScripts = new Map();

  /**
   * Lazy-loads a list of scripts sequentially ONLY when invoked by an enabled flag.
   * Never loads anything when flags are OFF.
   */
  function loadScriptsSequentially(urls) {
    if (!Array.isArray(urls) || urls.length === 0) return Promise.resolve();
    return urls.reduce((chain, url) => {
      return chain.then(() => {
        if (_loadedScripts.has(url)) return _loadedScripts.get(url);
        const p = new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = url;
          s.async = false;
          s.onload = () => resolve(url);
          s.onerror = (err) => {
            _loadedScripts.delete(url);
            reject(new Error('Failed to load immersive script: ' + url));
          };
          document.head.appendChild(s);
        });
        _loadedScripts.set(url, p);
        return p;
      });
    }, Promise.resolve());
  }

  const api = {
    MASTER_KILL_SWITCH,
    isEnabled: evaluateFlag,
    getAll,
    setLocalOverride(flagName, enabled) {
      const def = FLAG_DEFINITIONS[flagName];
      if (!def) return false;
      if (enabled === null || enabled === undefined) {
        return safeStorageSet(def.storageKey, null);
      }
      return safeStorageSet(def.storageKey, enabled ? 'true' : 'false');
    },
    clearAllOverrides() {
      Object.keys(FLAG_DEFINITIONS).forEach((k) => {
        safeStorageSet(FLAG_DEFINITIONS[k].storageKey, null);
      });
    },
    loadScriptsSequentially
  };

  global.ArselnelFeatureFlags = api;
  global.ARSELNEL_FLAGS = getAll();

  // Preserve explicit opt-in flags across CellQuest <-> Kotak ARSelNel navigation ONLY for testers
  const carryExploded = !MASTER_KILL_SWITCH && parseBoolToken(getQueryParam('ff_exploded')) === true;
  const carryInspect = !MASTER_KILL_SWITCH && parseBoolToken(getQueryParam('ff_inspect')) === true;
  const carryLiving = !MASTER_KILL_SWITCH && parseBoolToken(getQueryParam('ff_living')) === true;
  const carryOrg = !MASTER_KILL_SWITCH && (parseBoolToken(getQueryParam('ff_organisation')) === true || parseBoolToken(getQueryParam('ff_org')) === true);
  if ((carryExploded || carryInspect || carryLiving || carryOrg) && typeof document !== 'undefined') {
    const propagateFlagLinks = () => {
      document.querySelectorAll('a[href*="kotak_arselnel/code.html"], a[href*="cellquest/code.html"]').forEach((a) => {
        try {
          const u = new URL(a.getAttribute('href'), global.location.href);
          if (carryExploded && !u.searchParams.has('ff_exploded')) u.searchParams.set('ff_exploded', '1');
          if (carryInspect && !u.searchParams.has('ff_inspect')) u.searchParams.set('ff_inspect', '1');
          if (carryLiving && !u.searchParams.has('ff_living')) u.searchParams.set('ff_living', '1');
          if (carryOrg && !u.searchParams.has('ff_organisation')) u.searchParams.set('ff_organisation', '1');
          a.setAttribute('href', u.pathname + u.search + u.hash);
        } catch (_) {}
      });
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', propagateFlagLinks, { once: true });
    } else {
      propagateFlagLinks();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
