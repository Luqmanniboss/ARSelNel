/**
 * ARSelNel Phase 5.2.3 — Central Daily Active Streak Engine
 *
 * Strictly gated by Feature Flag `dailyStreak` (default OFF; opt-in via ?ff_streak=1).
 *
 * Rules:
 *   - Authoritative timezone: Asia/Kuala_Lumpur (UTC+8, new day at 00:00 MYT).
 *   - Trigger: Foreground authenticated application visit (NOT learning activity completion).
 *   - Freeze rules (configurable in STREAK_CONFIG):
 *       * Initial allowance: 2 free freezes
 *       * Max stored: 2
 *       * 1 freeze protects 1 missed calendar day (preserves streak, does NOT increment total active days)
 *       * Replenish +1 freeze every 7 actual active days (capped at 2)
 *   - Guest users do NOT earn persistent streaks.
 *   - Admin/teacher accounts do NOT earn student streaks unless explicitly in student learning view.
 *   - Offline / backend unavailable: NEVER fabricates server-confirmed increments in production;
 *     shows last confirmed record + pending/unavailable status.
 *   - Account switch / logout: Immediately clears in-memory state & prevents cross-account leakage.
 */
(function (global) {
  'use strict';

  const STREAK_CONFIG = Object.freeze({
    timezone: 'Asia/Kuala_Lumpur',
    utcOffsetMinutes: 480, // MYT is fixed UTC+8 (no DST)
    initialFreezes: 2,
    maxFreezes: 2,
    replenishEveryActiveDays: 7,
    milestones: Object.freeze([
      { id: 'streak_3',   days: 3,   ms: 'Peneroka Baharu',  en: 'New Explorer',     color: '#f59e0b' },
      { id: 'streak_7',   days: 7,   ms: 'Peneroka Aktif',   en: 'Active Explorer',  color: '#f97316' },
      { id: 'streak_14',  days: 14,  ms: 'Saintis Muda',     en: 'Young Scientist',  color: '#ea580c' },
      { id: 'streak_30',  days: 30,  ms: 'Pakar Sel',        en: 'Cell Specialist',  color: '#10b981' },
      { id: 'streak_60',  days: 60,  ms: 'Saintis Elit',     en: 'Elite Scientist',  color: '#6366f1' },
      { id: 'streak_100', days: 100, ms: 'Legenda ARSelNel', en: 'ARSelNel Legend',  color: '#a855f7' }
    ])
  });

  const STORAGE_PREFIX = 'arselnel_streak_v1_';
  const PREVIEW_PREFIX = 'arselnel_streak_preview_v1_';

  /** Convert any UTC epoch ms to authoritative YYYY-MM-DD in Asia/Kuala_Lumpur (UTC+8). */
  function formatMytDate(utcMs) {
    const shifted = new Date((typeof utcMs === 'number' ? utcMs : Date.now()) + STREAK_CONFIG.utcOffsetMinutes * 60000);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const d = String(shifted.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /** Parse YYYY-MM-DD to UTC day index (immune to DST, month/year/leap-year rollovers). */
  function isoToDayIndex(iso) {
    if (!iso || typeof iso !== 'string') return null;
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000);
  }

  function dayIndexToIso(dayIdx) {
    const dt = new Date(dayIdx * 86400000);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function createEmptyRecord(userId) {
    return {
      user_id: userId || null,
      current_streak: 0,
      longest_streak: 0,
      total_active_days: 0,
      freeze_balance: STREAK_CONFIG.initialFreezes,
      active_days_since_replenish: 0,
      last_active_date: null,
      last_celebrated_date: null,
      days: {}, // { 'YYYY-MM-DD': 'active' | 'frozen' }
      achievements: [] // [{ id, milestone_days, earned_at }]
    };
  }

  /**
   * Pure deterministic check-in evaluator mirroring `public.record_daily_streak_checkin()`.
   * Takes a server-authoritative `todayIso` (YYYY-MM-DD in Asia/Kuala_Lumpur) — NEVER device local date.
   */
  function evaluateCheckin(prevRecord, todayIso) {
    const rec = {
      ...createEmptyRecord(prevRecord && prevRecord.user_id),
      ...(prevRecord || {}),
      days: { ...((prevRecord && prevRecord.days) || {}) },
      achievements: Array.isArray(prevRecord && prevRecord.achievements)
        ? prevRecord.achievements.map((a) => ({ ...a }))
        : []
    };

    const todayIdx = isoToDayIndex(todayIso);
    if (todayIdx === null) throw new Error('Invalid MYT date');

    let incremented = false;
    let freezesUsedNow = 0;
    let freezeReplenished = false;
    const newlyUnlocked = [];

    if (!rec.last_active_date) {
      rec.current_streak = 1;
      rec.longest_streak = Math.max(rec.longest_streak, 1);
      rec.total_active_days = 1;
      rec.active_days_since_replenish = 1;
      rec.last_active_date = todayIso;
      rec.days[todayIso] = 'active';
      incremented = true;
    } else {
      const lastIdx = isoToDayIndex(rec.last_active_date);
      const gap = todayIdx - lastIdx;

      if (gap <= 0) {
        // Same day or backwards clock attempt -> strict idempotent no-op
        incremented = false;
      } else {
        const missed = gap - 1;
        if (missed === 0) {
          rec.current_streak += 1;
        } else if (missed <= rec.freeze_balance) {
          freezesUsedNow = missed;
          rec.freeze_balance -= missed;
          for (let i = 1; i <= missed; i++) {
            const frozenIso = dayIndexToIso(lastIdx + i);
            if (!rec.days[frozenIso]) rec.days[frozenIso] = 'frozen';
          }
          rec.current_streak += 1;
        } else {
          rec.current_streak = 1;
        }

        rec.longest_streak = Math.max(rec.longest_streak, rec.current_streak);
        rec.total_active_days += 1;
        rec.active_days_since_replenish += 1;

        if (rec.active_days_since_replenish >= STREAK_CONFIG.replenishEveryActiveDays) {
          rec.active_days_since_replenish = 0;
          if (rec.freeze_balance < STREAK_CONFIG.maxFreezes) {
            rec.freeze_balance += 1;
            freezeReplenished = true;
          }
        }

        rec.last_active_date = todayIso;
        rec.days[todayIso] = 'active';
        incremented = true;
      }
    }

    // Permanent milestone awards (uses max(current, longest) so history & badges never diverge!)
    const earnedSet = new Set(rec.achievements.map((a) => a.id));
    const bestStreak = Math.max(rec.current_streak || 0, rec.longest_streak || 0);
    for (let i = 0; i < STREAK_CONFIG.milestones.length; i++) {
      const m = STREAK_CONFIG.milestones[i];
      if (bestStreak >= m.days && !earnedSet.has(m.id)) {
        rec.achievements.push({ id: m.id, milestone_days: m.days, earned_at: new Date().toISOString() });
        earnedSet.add(m.id);
        newlyUnlocked.push(m.id);
      }
    }

    const shouldCelebrate = incremented && (!rec.last_celebrated_date || rec.last_celebrated_date < todayIso);

    return {
      record: rec,
      result: {
        today: todayIso,
        timezone: STREAK_CONFIG.timezone,
        current_streak: rec.current_streak,
        longest_streak: rec.longest_streak,
        total_active_days: rec.total_active_days,
        freeze_balance: rec.freeze_balance,
        active_days_since_replenish: rec.active_days_since_replenish,
        last_active_date: rec.last_active_date,
        last_celebrated_date: rec.last_celebrated_date,
        incremented,
        freezes_used_now: freezesUsedNow,
        freeze_replenished: freezeReplenished,
        should_celebrate: shouldCelebrate,
        newly_unlocked: newlyUnlocked
      }
    };
  }

  function getCurrentUserFromSession() {
    try {
      // 1. Primary: AuthGuard.getUser() (checks sessionStorage, localStorage & legacy currentUser)
      if (global.AuthGuard && typeof global.AuthGuard.getUser === 'function') {
        const gu = global.AuthGuard.getUser();
        if (gu && gu.id) return gu;
      }
      // 2. Fallback: direct storage check (sessionStorage -> localStorage -> legacy currentUser)
      const raw =
        (global.sessionStorage && global.sessionStorage.getItem('arselnel_current_user')) ||
        (global.localStorage && global.localStorage.getItem('arselnel_current_user')) ||
        (global.localStorage && global.localStorage.getItem('currentUser'));
      if (!raw) return null;
      const u = JSON.parse(raw);
      if (!u || !u.id) return null;
      return u;
    } catch (_) {
      return null;
    }
  }

  function isGuestUser(u) {
    if (!u) return true;
    const role = String(u.role || '').toLowerCase();
    const prov = String(u.authProvider || '').toLowerCase();
    return role === 'guest' || prov === 'guest' || String(u.id).startsWith('guest');
  }

  function isEligibleForStreak(u, opts) {
    if (!u || !u.id) return { ok: false, reason: 'unauthenticated' };
    if (isGuestUser(u) && !(opts && opts.allowLocalPreviewGuest)) {
      return { ok: false, reason: 'guest' };
    }
    const role = String(u.role || 'student').toLowerCase();
    const isAdminPage = typeof location !== 'undefined' && /\/admin/i.test(location.pathname);
    if ((role === 'admin' || role === 'superadmin' || role === 'teacher') && isAdminPage) {
      return { ok: false, reason: 'staff_portal' };
    }
    return { ok: true, reason: 'eligible' };
  }

  function isUnsafeCelebrationContext() {
    if (typeof location === 'undefined') return false;
    const p = location.pathname.toLowerCase();
    if (p.includes('kotak_arselnel') || p.includes('kuiz_interaktif') || p.includes('/games/') || p.includes('adventure.html')) {
      return true;
    }
    if (typeof document !== 'undefined' && document.body && (
      document.body.classList.contains('ars-inspect-active') ||
      document.body.classList.contains('ars-living-active')
    )) {
      return true;
    }
    return false;
  }

  class ArselnelStreakService {
    constructor() {
      this.activeUserId = null;
      this.state = null; // { status: 'idle'|'ready'|'offline'|'guest'|'unauthenticated', source, record, lastCheckin }
      this._inFlight = null;
      this._listeners = new Set();
      this._pendingCelebration = null;
      this._initialized = false;
      this._onVis = null;
      this._onStorage = null;
    }

    init() {
      if (this._initialized) return;
      this._initialized = true;

      // Foreground visibility activation (handles midnight rollover & mobile resume WITHOUT continuous polling!)
      if (typeof document !== 'undefined') {
        this._onVis = () => {
          if (document.visibilityState === 'visible') {
            this.checkin({ trigger: 'visibility' });
          }
        };
        document.addEventListener('visibilitychange', this._onVis);
      }

      // Cross-tab synchronization & account switch / logout detection
      if (typeof global.addEventListener === 'function') {
        this._onStorage = (ev) => {
          if (!ev || !ev.key) return;
          if (ev.key === 'arselnel_current_user') {
            this.handleAccountChange();
          } else if (this.activeUserId && (ev.key === STORAGE_PREFIX + this.activeUserId || ev.key === PREVIEW_PREFIX + this.activeUserId)) {
            this._reloadCachedForUser(this.activeUserId);
            this._emit();
          }
        };
        global.addEventListener('storage', this._onStorage);
      }

      // Listen for asynchronous Supabase Auth session restoration / account switch / logout
      this._resolveSupabaseClient().then((client) => {
        if (!client || !client.auth || typeof client.auth.onAuthStateChange !== 'function' || this._authSubBound) return;
        this._authSubBound = true;
        client.auth.onAuthStateChange((event, session) => {
          if (event === 'SIGNED_OUT') {
            this.clearOnLogout();
          } else if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') && session && session.user) {
            if (!this.state || this.state.status !== 'ready' || this.activeUserId !== String(session.user.id)) {
              this.checkin({ trigger: 'auth_state_change' });
            }
          }
        });
      }).catch(() => {});
    }

    subscribe(fn) {
      if (typeof fn === 'function') this._listeners.add(fn);
      return () => this._listeners.delete(fn);
    }

    _emit() {
      const snap = this.getSnapshot();
      this._listeners.forEach((fn) => { try { fn(snap); } catch (_) {} });
    }

    handleAccountChange() {
      const u = getCurrentUserFromSession();
      const nextUid = u && u.id ? String(u.id) : null;
      if (nextUid !== this.activeUserId) {
        this.activeUserId = nextUid;
        this.state = null;
        this._pendingCelebration = null;
        this._inFlight = null;
        this._emit();
        if (nextUid) this.checkin({ trigger: 'account_switch' });
      }
    }

    clearOnLogout() {
      this.activeUserId = null;
      this.state = { status: 'unauthenticated', source: 'none', record: null, lastCheckin: null };
      this._pendingCelebration = null;
      this._inFlight = null;
      this._emit();
    }

    _readCache(key) {
      try {
        const raw = global.localStorage && global.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (_) { return null; }
    }

    _writeCache(key, val) {
      try {
        if (global.localStorage) global.localStorage.setItem(key, JSON.stringify(val));
      } catch (_) {}
    }

    _reloadCachedForUser(uid) {
      const cached = this._readCache(STORAGE_PREFIX + uid) || this._readCache(PREVIEW_PREFIX + uid);
      if (cached && cached.user_id === uid) {
        this.state = { status: 'ready', source: cached._source || 'cache', record: cached, lastCheckin: null };
      }
    }

    _isLocalPreviewOrigin(hostnameOverride) {
      try {
        const host = typeof hostnameOverride === 'string'
          ? hostnameOverride
          : ((global.location && global.location.hostname) || '');
        return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
      } catch (_) { return false; }
    }

    _isLocalPreviewAllowed(hostnameOverride) {
      if (!this._isLocalPreviewOrigin(hostnameOverride)) return false;
      try {
        const params = new URLSearchParams((global.location && global.location.search) || '');
        return params.get('ff_streak') === '1' || params.get('ff_streak') === 'true';
      } catch (_) { return false; }
    }

    async _resolveSupabaseClient() {
      try {
        // Primary: real ARSelNel production global `window.ARSupabase` (async getClient() / ready)
        if (global.ARSupabase) {
          if (typeof global.ARSupabase.getClient === 'function') {
            const c = await global.ARSupabase.getClient();
            if (c && c.auth && typeof c.rpc === 'function') return c;
          }
          if (global.ARSupabase.ready) {
            const st = await global.ARSupabase.ready;
            if (st && st.client && st.client.auth && typeof st.client.rpc === 'function') return st.client;
          }
        }
        // Backwards-compatible fallback (unit test harnesses / legacy alias)
        if (global.ArselnelSupabase && typeof global.ArselnelSupabase.getClient === 'function') {
          const c = await global.ArselnelSupabase.getClient();
          if (c && c.auth && typeof c.rpc === 'function') return c;
        }
        if (global.supabaseClient && global.supabaseClient.auth && typeof global.supabaseClient.rpc === 'function') {
          return global.supabaseClient;
        }
      } catch (_) {}
      return null;
    }

    async _trySupabaseRpcCheckin() {
      const client = await this._resolveSupabaseClient();
      if (!client || !client.auth || typeof client.rpc !== 'function') return { available: false };

      try {
        const sessRes = await client.auth.getSession();
        const session = sessRes && sessRes.data && sessRes.data.session;
        if (!session || !session.user) return { available: false, expired: true };

        const claimNow = !isUnsafeCelebrationContext();
        const { data, error } = await client.rpc('record_daily_streak_checkin', { p_claim_celebration: claimNow });
        if (error) return { available: false, error: error.message };
        if (data && data.eligible === false) {
          return { available: true, ineligible: true, reason: data.reason || 'non_student_role' };
        }
        const ov = await client.rpc('get_my_streak_overview');
        return { available: true, checkin: data, overview: ov && ov.data ? ov.data : null };
      } catch (err) {
        return { available: false, error: err && err.message ? err.message : 'network_error' };
      }
    }

    async fetchMonthOverview(year, month) {
      const y = Number(year), m = Number(month);
      if (!Number.isInteger(y) || y < 2020 || y > 2100 || !Number.isInteger(m) || m < 1 || m > 12) {
        return { ok: false, error: 'invalid_year_or_month' };
      }
      if (!this.state || this.state.source !== 'supabase') {
        return { ok: true, source: this.state ? this.state.source : 'none', grid: this.getMonthGrid(y, m) };
      }
      try {
        const client = await this._resolveSupabaseClient();
        if (!client || typeof client.rpc !== 'function') return { ok: false, error: 'client_unavailable' };
        const { data, error } = await client.rpc('get_my_streak_overview', { p_year: y, p_month: m });
        if (error || !data) return { ok: false, error: error ? error.message : 'empty_response' };
        if (Array.isArray(data.days) && this.state.record) {
          data.days.forEach((d) => { if (d && d.date) this.state.record.days[d.date] = d.status; });
          this._emit();
        }
        return { ok: true, source: 'supabase', grid: this.getMonthGrid(y, m, data.today) };
      } catch (err) {
        return { ok: false, error: err && err.message ? err.message : 'network_error' };
      }
    }

    /**
     * Foreground authenticated check-in. Deduplicates concurrent calls via `_inFlight`.
     */
    async checkin(opts = {}) {
      if (this._inFlight) return this._inFlight;

      this._inFlight = (async () => {
        let u = ('userOverride' in opts) ? opts.userOverride : getCurrentUserFromSession();
        // Legacy / async session restoration fallback: if local user cache is absent or lacks id,
        // resolve the real authenticated Supabase session directly before giving up!
        if ((!u || !u.id) && !('userOverride' in opts)) {
          try {
            const client = await this._resolveSupabaseClient();
            if (client && client.auth && typeof client.auth.getSession === 'function') {
              const sRes = await client.auth.getSession();
              const sUser = sRes && sRes.data && sRes.data.session && sRes.data.session.user;
              if (sUser && sUser.id) {
                const meta = sUser.user_metadata || {};
                u = {
                  id: sUser.id,
                  email: sUser.email || '',
                  name: meta.full_name || meta.name || (sUser.email ? sUser.email.split('@')[0] : 'Pelajar'),
                  role: (meta.role === 'admin' || meta.role === 'superadmin' || meta.role === 'teacher' || meta.role === 'guru') ? meta.role : 'student',
                  authProvider: (sUser.app_metadata && sUser.app_metadata.provider === 'google') ? 'google' : 'supabase'
                };
              }
            }
          } catch (_) {}
        }
        const allowPreview = this._isLocalPreviewAllowed() && !opts.strictAuthOnly;
        const elig = isEligibleForStreak(u, { allowLocalPreviewGuest: allowPreview });

        if (!elig.ok) {
          this.activeUserId = null;
          this.state = { status: elig.reason, source: 'none', record: null, lastCheckin: null };
          this._emit();
          return this.getSnapshot();
        }

        const uid = String(u.id);
        if (this.activeUserId && this.activeUserId !== uid) {
          this.state = null;
          this._pendingCelebration = null;
        }
        this.activeUserId = uid;

        // Offline check: NEVER fabricate server-confirmed increments when offline!
        const isOffline = opts.forceOffline || (typeof navigator !== 'undefined' && navigator.onLine === false);
        if (isOffline) {
          const cached = this._readCache(STORAGE_PREFIX + uid) || this._readCache(PREVIEW_PREFIX + uid);
          this.state = {
            status: 'offline',
            source: 'cache',
            record: cached && cached.user_id === uid ? cached : createEmptyRecord(uid),
            lastCheckin: null
          };
          this._emit();
          return this.getSnapshot();
        }

        // Emit loading state before network round-trip if no confirmed state exists yet
        if (!this.state || this.state.status === 'idle') {
          const cached = this._readCache(STORAGE_PREFIX + uid);
          this.state = {
            status: 'loading',
            source: cached && cached.user_id === uid ? 'cache' : 'none',
            record: cached && cached.user_id === uid ? cached : createEmptyRecord(uid),
            lastCheckin: null
          };
          this._emit();
        }

        // 1. Try real authenticated Supabase RPC first (unless test explicitly requests local preview on localhost)
        if (!(opts.useLocalPreview && this._isLocalPreviewOrigin())) {
          const rpcRes = await this._trySupabaseRpcCheckin();
          if (rpcRes.available && rpcRes.ineligible) {
            this.state = { status: rpcRes.reason || 'non_student_role', source: 'supabase', record: null, lastCheckin: null };
            this._emit();
            return this.getSnapshot();
          }
          if (rpcRes.available && rpcRes.checkin) {
            const ov = rpcRes.overview || {};
            const daysMap = {};
            if (Array.isArray(ov.days)) {
              ov.days.forEach((d) => { if (d && d.date) daysMap[d.date] = d.status; });
            }
            const record = {
              user_id: uid,
              current_streak: rpcRes.checkin.current_streak,
              longest_streak: rpcRes.checkin.longest_streak,
              total_active_days: rpcRes.checkin.total_active_days,
              freeze_balance: rpcRes.checkin.freeze_balance,
              active_days_since_replenish: rpcRes.checkin.active_days_since_replenish,
              last_active_date: rpcRes.checkin.last_active_date,
              last_celebrated_date: rpcRes.checkin.last_celebrated_date,
              days: daysMap,
              achievements: Array.isArray(ov.achievements) ? ov.achievements : [],
              _source: 'supabase'
            };
            this._writeCache(STORAGE_PREFIX + uid, record);
            this.state = { status: 'ready', source: 'supabase', record, lastCheckin: rpcRes.checkin };
            if (rpcRes.checkin.should_celebrate) this._queueOrTriggerCelebration(rpcRes.checkin);
            this._emit();
            return this.getSnapshot();
          }

          // If not in local ?ff_streak=1 preview mode, do NOT fabricate an increment!
          if (!allowPreview) {
            const cached = this._readCache(STORAGE_PREFIX + uid);
            this.state = {
              status: rpcRes.expired ? 'expired' : 'unavailable',
              source: cached ? 'cache' : 'none',
              record: cached && cached.user_id === uid ? cached : createEmptyRecord(uid),
              lastCheckin: null
            };
            this._emit();
            return this.getSnapshot();
          }
        }

        // 2. Local Preview Mode (?ff_streak=1 ONLY — clearly tagged source='local_preview', never bypasses DB RLS)
        const serverNowMs = typeof opts.serverNowMs === 'number' ? opts.serverNowMs : Date.now();
        const todayIso = opts.serverTodayIso || formatMytDate(serverNowMs);
        const existing = this._readCache(PREVIEW_PREFIX + uid);
        const base = existing && existing.user_id === uid ? existing : createEmptyRecord(uid);
        const { record, result } = evaluateCheckin(base, todayIso);
        record._source = 'local_preview';
        this._writeCache(PREVIEW_PREFIX + uid, record);

        this.state = { status: 'ready', source: 'local_preview', record, lastCheckin: result };
        if (result.should_celebrate) this._queueOrTriggerCelebration(result);
        this._emit();
        return this.getSnapshot();
      })();

      try {
        return await this._inFlight;
      } finally {
        this._inFlight = null;
      }
    }

    _queueOrTriggerCelebration(checkinResult) {
      if (isUnsafeCelebrationContext()) {
        this._pendingCelebration = checkinResult;
        return;
      }
      this._pendingCelebration = checkinResult;
    }

    consumePendingCelebration() {
      if (!this._pendingCelebration || isUnsafeCelebrationContext()) return null;
      const c = this._pendingCelebration;
      this._pendingCelebration = null;
      this.markCelebrated(c.today);
      return c;
    }

    async markCelebrated(todayIso) {
      if (!this.activeUserId || !this.state || !this.state.record) return;
      const t = todayIso || formatMytDate(Date.now());
      this.state.record.last_celebrated_date = t;
      if (this.state.source === 'local_preview') {
        this._writeCache(PREVIEW_PREFIX + this.activeUserId, this.state.record);
      } else if (this.state.source === 'supabase') {
        this._writeCache(STORAGE_PREFIX + this.activeUserId, this.state.record);
        try {
          const client = await this._resolveSupabaseClient();
          if (client && typeof client.rpc === 'function') await client.rpc('claim_streak_celebration');
        } catch (_) {}
      }
    }

    getNextMilestone(recordOrStreak) {
      const isObj = recordOrStreak && typeof recordOrStreak === 'object';
      const earnedSet = new Set(
        isObj && Array.isArray(recordOrStreak.achievements)
          ? recordOrStreak.achievements.map((a) => a.id)
          : []
      );
      const best = isObj
        ? Math.max(Number(recordOrStreak.current_streak) || 0, Number(recordOrStreak.longest_streak) || 0)
        : (Number(recordOrStreak) || 0);
      for (let i = 0; i < STREAK_CONFIG.milestones.length; i++) {
        const m = STREAK_CONFIG.milestones[i];
        if (!earnedSet.has(m.id) && m.days > best) return m;
      }
      for (let i = 0; i < STREAK_CONFIG.milestones.length; i++) {
        const m = STREAK_CONFIG.milestones[i];
        if (!earnedSet.has(m.id)) return m;
      }
      return STREAK_CONFIG.milestones[STREAK_CONFIG.milestones.length - 1];
    }

    /** Return 7-day rolling weekly calendar ending on MYT today (chronological). */
    getWeeklyDays(todayIso) {
      const tIso = todayIso || formatMytDate(Date.now());
      const tIdx = isoToDayIndex(tIso);
      const daysMap = (this.state && this.state.record && this.state.record.days) || {};
      const out = [];
      for (let offset = -6; offset <= 0; offset++) {
        const iso = dayIndexToIso(tIdx + offset);
        const dt = new Date((tIdx + offset) * 86400000);
        // Monday-first index: 0=Mon..6=Sun
        const monDow = (dt.getUTCDay() + 6) % 7;
        out.push({
          date: iso,
          dow: monDow,
          status: daysMap[iso] || (offset === 0 ? 'today_pending' : 'inactive'),
          isToday: offset === 0
        });
      }
      return out;
    }

    /** Return Monday-first full grid for a given year & 1-based month (1..12). */
    getMonthGrid(year, month, todayIso) {
      const tIso = todayIso || formatMytDate(Date.now());
      const tIdx = isoToDayIndex(tIso);
      const daysMap = (this.state && this.state.record && this.state.record.days) || {};
      const firstDay = new Date(Date.UTC(year, month - 1, 1));
      const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
      // Monday-first padding: Mon=0, Tue=1, ..., Sun=6
      const startWeekday = (firstDay.getUTCDay() + 6) % 7;
      const cells = [];
      for (let pad = 0; pad < startWeekday; pad++) cells.push({ empty: true });
      for (let d = 1; d <= daysInMonth; d++) {
        const iso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const dIdx = isoToDayIndex(iso);
        let status = daysMap[iso] || (dIdx > tIdx ? 'future' : 'inactive');
        cells.push({ empty: false, day: d, date: iso, status, isToday: iso === tIso });
      }
      return { year, month, cells };
    }

    getSnapshot() {
      return {
        config: STREAK_CONFIG,
        userId: this.activeUserId,
        status: this.state ? this.state.status : 'idle',
        source: this.state ? this.state.source : 'none',
        record: this.state && this.state.record ? { ...this.state.record, days: { ...this.state.record.days }, achievements: [...this.state.record.achievements] } : null,
        lastCheckin: this.state ? this.state.lastCheckin : null,
        hasPendingCelebration: !!this._pendingCelebration && !isUnsafeCelebrationContext()
      };
    }
  }

  const singleton = new ArselnelStreakService();
  global.ArselnelStreak = {
    CONFIG: STREAK_CONFIG,
    service: singleton,
    formatMytDate,
    isoToDayIndex,
    dayIndexToIso,
    createEmptyRecord,
    evaluateCheckin,
    isEligibleForStreak
  };
})(typeof window !== 'undefined' ? window : globalThis);
