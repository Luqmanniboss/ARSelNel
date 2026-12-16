/**
 * ARSelNel Phase 5.2.3 — Daily Active Streak UI Components
 *
 * Renders:
 *   1. Global Topbar Compact Flame Indicator (`#ars-streak-nav-pill`)
 *   2. Dashboard Daily Streak Card (`#ars-dashboard-streak-card`)
 *   3. Responsive Streak Detail Panel + Monthly Calendar + 6 Science Achievement Badges (`#ars-streak-modal`)
 *   4. Lightweight Once-Per-Day Celebration Overlay (`#ars-streak-celebration`)
 *   5. Profile Streak Achievements Card (when on `profil/code.html`)
 *
 * Strictly gated by `dailyStreak` feature flag; NEVER injected into Kotak ARSelNel.
 */
(function (global) {
  'use strict';

  function getLang() {
    if (global.ArselnelI18n && typeof global.ArselnelI18n.getLang === 'function') {
      return global.ArselnelI18n.getLang() === 'en' ? 'en' : 'ms';
    }
    return (typeof document !== 'undefined' && document.documentElement.lang === 'en') ? 'en' : 'ms';
  }

  const COPY = {
    ms: {
      kicker: 'Streak Aktif Harian',
      activeToday: 'Aktif Hari Ini',
      loadingStatus: 'Menyegerakkan Streak…',
      unavailableStatus: 'Segerak Tidak Tersedia',
      expiredStatus: 'Sesi Tamat — Log Masuk Semula',
      pendingToday: 'Menunggu Pengesahan',
      offlineStatus: 'Luar Talian (Rekod Terakhir)',
      guestStatus: 'Log masuk untuk simpan streak',
      subLoading: 'Sedang menyemak rekod streak harian anda daripada pelayan ARSelNel…',
      subUnavailable: 'Rekod streak belum dapat disahkan buat masa ini. Semak sambungan internet atau muat semula halaman.',
      daysUnit: (n) => `${n} Hari`,
      headline: (n) => n === 1 ? '1 Hari Berturut-turut' : `${n} Hari Berturut-turut`,
      subActive: 'Teruskan membuka ARSelNel setiap hari untuk mengekalkan momentum sains anda!',
      subStart: 'Buka ARSelNel setiap hari dengan akaun anda untuk membina streak harian.',
      viewDetails: 'Lihat Butiran',
      longest: 'Streak Terpanjang',
      totalActive: 'Jumlah Hari Aktif',
      freezes: 'Beku Streak (Freeze)',
      nextBadge: 'Lencana Seterusnya',
      note: 'Streak harian mengukur keaktifan membuka ARSelNel setiap hari — bukan markah penguasaan.',
      modalTitle: 'Butiran Streak Harian',
      achievementsTitle: 'Lencana Pencapaian Streak',
      earned: 'Diperoleh',
      locked: 'Terkunci',
      legendActive: 'Hari Aktif',
      legendFrozen: 'Dilindungi Freeze',
      legendInactive: 'Tidak Aktif',
      rulesTitle: 'Peraturan Streak & Freeze Percuma:',
      rulesBody: 'Buka ARSelNel setiap hari (hari baharu 00:00 waktu Malaysia) untuk +1 streak. Anda bermula dengan 2 Freeze percuma (maksimum 2). 1 Freeze melindungi 1 hari terlepas secara automatik, dan +1 Freeze diisi semula selepas setiap 7 hari aktif sebenar. Tiada bayaran atau penalti XP.',
      celTitle: (n) => `Hebat! Streak anda kini ${n} hari!`,
      celSub: 'Tahniah kerana terus konsisten membuka ARSelNel setiap hari. Teruskan meneroka dunia Sains Tingkatan 1!',
      celContinue: 'Teruskan',
      daysShortUpper: (n) => `${n} HARI`,
      daysShortLower: (n) => `${n} hari`,
      dow: ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'],
      months: ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'],
      navAria: (n) => `Streak harian semasa: ${n} hari. Klik untuk lihat butiran.`
    },
    en: {
      kicker: 'Daily Active Streak',
      activeToday: 'Active Today',
      loadingStatus: 'Syncing Streak…',
      unavailableStatus: 'Sync Unavailable',
      expiredStatus: 'Session Expired — Sign In Again',
      pendingToday: 'Sync Pending',
      offlineStatus: 'Offline (Last Confirmed)',
      guestStatus: 'Sign in to save your streak',
      subLoading: 'Checking your daily active streak with the ARSelNel server…',
      subUnavailable: 'Unable to confirm your streak right now. Please check your connection or refresh.',
      daysUnit: (n) => n === 1 ? '1 Day' : `${n} Days`,
      headline: (n) => n === 1 ? '1-Day Active Streak' : `${n}-Day Active Streak`,
      subActive: 'Keep opening ARSelNel each day to maintain your science learning momentum!',
      subStart: 'Open ARSelNel daily with your account to build your daily streak.',
      viewDetails: 'View Details',
      longest: 'Longest Streak',
      totalActive: 'Total Active Days',
      freezes: 'Streak Freezes',
      nextBadge: 'Next Milestone',
      note: 'Daily Active Streak tracks daily app visits — separate from quiz mastery or learning scores.',
      modalTitle: 'Daily Streak Details',
      achievementsTitle: 'Streak Achievement Badges',
      earned: 'Earned',
      locked: 'Locked',
      legendActive: 'Active Day',
      legendFrozen: 'Protected (Freeze)',
      legendInactive: 'Inactive',
      rulesTitle: 'Free Streak & Freeze Rules:',
      rulesBody: 'Open ARSelNel each day (new day at 00:00 Malaysia time) for +1 streak. You start with 2 free freezes (max 2). One freeze automatically protects one missed day, and +1 freeze replenishes after every 7 actual active days. Completely free with zero XP penalties.',
      celTitle: (n) => `Great work! You're on a ${n}-day streak!`,
      celSub: 'Awesome daily consistency returning to ARSelNel! Keep exploring Form 1 Science at your own pace.',
      celContinue: 'Continue',
      daysShortUpper: (n) => `${n} DAYS`,
      daysShortLower: (n) => n === 1 ? '1 day' : `${n} days`,
      dow: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      navAria: (n) => `Current daily streak: ${n} days. Click to view details.`
    }
  };

  function flameSvg(size = 20, active = true) {
    const outer = active ? '#f97316' : '#94a3b8';
    const inner = active ? '#fde047' : '#cbd5e1';
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12.3 2.2c.3 2.8-1.2 4.6-2.8 6.4-1.7 1.9-3.5 3.9-3.5 7 0 3.5 2.7 6.2 6 6.2s6-2.7 6-6.2c0-2.8-1.4-5.1-3.1-6.9-.1 1.5-.9 2.5-1.9 3 .4-2.8.8-6.4-.7-9.5z" fill="${outer}"/>
      <path d="M12 11.4c-1.5 1.5-2.5 2.9-2.5 4.6 0 1.6 1.1 2.9 2.5 2.9s2.5-1.3 2.5-2.9c0-1.5-.8-2.8-2.5-4.6z" fill="${inner}"/>
    </svg>`;
  }

  function snowflakeSvg(size = 18) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/>
      <circle cx="12" cy="12" r="2.2" fill="#e0f2fe"/>
    </svg>`;
  }

  const MEDAL_PALETTES = {
    streak_3:   { rib1: '#b47441', rib2: '#8a5228', rim1: '#e4b07e', rim2: '#a66838', face: '#fde6c8', ink: '#854d27', pill: '#9a5d32' }, // Bronze
    streak_7:   { rib1: '#8696ab', rib2: '#5d6c80', rim1: '#dce4ee', rim2: '#8f9fb3', face: '#f1f5f9', ink: '#475569', pill: '#64748b' }, // Silver
    streak_14:  { rib1: '#eab308', rib2: '#b45309', rim1: '#fde047', rim2: '#ca8a04', face: '#fef9c3', ink: '#92400e', pill: '#b45309' }, // Gold
    streak_30:  { rib1: '#0891b2', rib2: '#0e7490', rim1: '#67e8f9', rim2: '#06b6d4', face: '#ecfeff', ink: '#0e7490', pill: '#0891b2' }, // Platinum
    streak_60:  { rib1: '#9333ea', rib2: '#6b21a8', rim1: '#d8b4fe', rim2: '#9333ea', face: '#faf5ff', ink: '#6b21a8', pill: '#7e22ce' }, // Diamond
    streak_100: { rib1: '#ea580c', rib2: '#c2410c', rim1: '#fdba74', rim2: '#ea580c', face: '#fff7ed', ink: '#c2410c', pill: '#ea580c' }  // Legendary
  };
  const LOCKED_PALETTE = { rib1: '#cbd5e1', rib2: '#94a3b8', rim1: '#e2e8f0', rim2: '#94a3b8', face: '#f8fafc', ink: '#94a3b8', pill: '#64748b' };

  function badgeSvg(id, days, lang, earned) {
    const p = earned ? (MEDAL_PALETTES[id] || MEDAL_PALETTES.streak_3) : LOCKED_PALETTE;
    const gid = `m_${id}_${earned ? 'e' : 'l'}`;
    const dayLabel = (COPY[lang] || COPY.ms).daysShortUpper(days);
    const emblems = {
      streak_3: `<path d="M36 46V31m0 4c0-5.5 4.2-8.5 8.5-8.5 0 5.2-3.5 8.5-8.5 8.5zm0 0c0-4.5-3.8-7.5-7.8-7.5 0 4.8 3.2 7.5 7.8 7.5z" stroke="${p.ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
      streak_7: `<circle cx="36" cy="36" r="2.8" fill="${p.ink}"/><ellipse cx="36" cy="36" rx="11.5" ry="4.6" stroke="${p.ink}" stroke-width="2" fill="none"/><ellipse cx="36" cy="36" rx="11.5" ry="4.6" transform="rotate(60 36 36)" stroke="${p.ink}" stroke-width="2" fill="none"/><ellipse cx="36" cy="36" rx="11.5" ry="4.6" transform="rotate(120 36 36)" stroke="${p.ink}" stroke-width="2" fill="none"/>`,
      streak_14: `<path d="M30 25c4 3 8 3 12 0M30 47c4-3 8-3 12 0M31 26c0 6 10 8 10 10s-10 4-10 10M41 26c0 6-10 8-10 10s10 4 10 10M32 31h8M32 36h8M32 41h8" stroke="${p.ink}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`,
      streak_30: `<circle cx="36" cy="36" r="11" stroke="${p.ink}" stroke-width="2.2" fill="none"/><circle cx="36" cy="36" r="5" fill="${p.ink}"/><circle cx="42" cy="31" r="1.8" fill="${p.ink}"/><circle cx="30" cy="41" r="1.5" fill="${p.ink}"/>`,
      streak_60: `<path d="M36 24l3.2 6.6 7.3 1.1-5.3 5.1 1.3 7.2-6.5-3.4-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1.1L36 24z" fill="${p.ink}"/>`,
      streak_100: `<path d="M25 43l2.2-11 6 5.2L36 27l2.8 10.2 6-5.2L47 43H25z" fill="${p.ink}"/><circle cx="36" cy="24.5" r="1.8" fill="${p.ink}"/>`
    };
    const lockMark = !earned ? `<g transform="translate(49,14)"><circle cx="6" cy="6" r="6" fill="#475569"/><path d="M4 6V4.8a2 2 0 114 0V6m-4.6 0h5.2v3.6H3.4V6z" stroke="#fff" stroke-width="1.2" fill="none"/></g>` : '';
    return `<svg width="66" height="72" viewBox="0 0 72 78" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="12" y1="14" x2="60" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${p.rim1}"/>
          <stop offset="100%" stop-color="${p.rim2}"/>
        </linearGradient>
      </defs>
      <polygon points="22,2 32,2 36,18 26,18" fill="${p.rib1}"/>
      <polygon points="40,2 50,2 46,18 36,18" fill="${p.rib2}"/>
      <polygon points="36,11 45,15 54,18 57,27 61,36 57,45 54,54 45,57 36,61 27,57 18,54 15,45 11,36 15,27 18,18 27,15" fill="url(#${gid})"/>
      <circle cx="36" cy="36" r="18.5" fill="${p.face}" stroke="${p.rim2}" stroke-width="2"/>
      ${emblems[id] || emblems.streak_3}
      <rect x="13" y="57" width="46" height="16" rx="8" fill="${p.pill}"/>
      <text x="36" y="68" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans,Inter,sans-serif" font-size="8.6" font-weight="800">${dayLabel}</text>
      ${lockMark}
    </svg>`;
  }

  class ArselnelStreakUI {
    constructor() {
      const todayMyt = global.ArselnelStreak.formatMytDate(Date.now());
      const [y, m] = todayMyt.split('-').map(Number);
      this.viewYear = y;
      this.viewMonth = m;
      this.modalOpen = false;
      this.navPillEl = null;
      this.dashCardEl = null;
      this.modalBackdropEl = null;
      this.celBackdropEl = null;
      this._mounted = false;
    }

    mount() {
      if (this._mounted || typeof document === 'undefined') return;
      // NEVER mount inside Kotak ARSelNel immersive AR page
      if (typeof location !== 'undefined' && /kotak_arselnel/i.test(location.pathname)) return;
      this._mounted = true;

      this._mountNavPill();
      this._mountDashboardCard();
      this._mountProfileBadges();
      this._mountModalSkeleton();
      this._mountCelebrationSkeleton();

      const svc = global.ArselnelStreak.service;
      svc.subscribe((snap) => this.render(snap));

      const onLang = () => this.render(svc.getSnapshot());
      global.addEventListener('arselnel:language-changed', onLang);
      global.addEventListener('arselnel:langchange', onLang);

      // Run initial foreground check-in
      svc.init();
      svc.checkin({ trigger: 'mount' }).then((snap) => {
        this.render(snap);
        const cel = svc.consumePendingCelebration();
        if (cel) this.showCelebration(cel);
      });
    }

    _mountNavPill() {
      const topbar = document.querySelector('.ars-topbar');
      if (!topbar || document.getElementById('ars-streak-nav-pill')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'ars-streak-nav-pill';
      btn.className = 'ars-streak-nav-pill';
      btn.innerHTML = `<span class="ars-flame-anim">${flameSvg(17, false)}</span><span class="ars-streak-count">—</span>`;
      btn.addEventListener('click', () => this.openModal());
      const notifyBtn = document.getElementById('ars-notify-btn');
      if (notifyBtn && notifyBtn.parentNode === topbar) {
        topbar.insertBefore(btn, notifyBtn);
      } else {
        topbar.appendChild(btn);
      }
      this.navPillEl = btn;
    }

    _mountDashboardCard() {
      if (typeof location === 'undefined' || !/halaman_utama/i.test(location.pathname)) return;
      if (document.getElementById('ars-dashboard-streak-card')) return;
      const hero = document.querySelector('main .hero, main section.hero');
      if (!hero || !hero.parentNode) return;
      const card = document.createElement('section');
      card.id = 'ars-dashboard-streak-card';
      card.className = 'ars-streak-card';
      card.setAttribute('aria-label', 'Daily Active Streak');
      hero.insertAdjacentElement('afterend', card);
      this.dashCardEl = card;
    }

    _mountProfileBadges() {
      if (typeof location === 'undefined' || !/profil/i.test(location.pathname)) return;
      if (document.getElementById('ars-profile-streak-card')) return;
      const main = document.querySelector('main');
      if (!main) return;
      const sec = document.createElement('section');
      sec.id = 'ars-profile-streak-card';
      sec.className = 'ars-streak-card';
      sec.style.marginTop = '18px';
      main.appendChild(sec);
      this.profileCardEl = sec;
    }

    _mountModalSkeleton() {
      if (document.getElementById('ars-streak-modal')) return;
      const bg = document.createElement('div');
      bg.id = 'ars-streak-modal';
      bg.className = 'ars-streak-backdrop hidden';
      bg.setAttribute('role', 'dialog');
      bg.setAttribute('aria-modal', 'true');
      bg.setAttribute('aria-labelledby', 'ars-streak-modal-title');
      bg.innerHTML = `<div class="ars-streak-dialog" data-streak-dialog></div>`;
      bg.addEventListener('click', (e) => { if (e.target === bg) this.closeModal(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.modalOpen) this.closeModal(); });
      document.body.appendChild(bg);
      this.modalBackdropEl = bg;
    }

    _mountCelebrationSkeleton() {
      if (document.getElementById('ars-streak-celebration')) return;
      const bg = document.createElement('div');
      bg.id = 'ars-streak-celebration';
      bg.className = 'ars-streak-backdrop hidden';
      bg.setAttribute('role', 'dialog');
      bg.setAttribute('aria-modal', 'true');
      bg.innerHTML = `<div class="ars-cel-dialog" data-streak-cel></div>`;
      bg.addEventListener('click', (e) => { if (e.target === bg) this.closeCelebration(); });
      document.body.appendChild(bg);
      this.celBackdropEl = bg;
    }

    openModal() {
      if (!this.modalBackdropEl) return;
      this.modalOpen = true;
      this.modalBackdropEl.classList.remove('hidden');
      if (document.body) document.body.classList.add('ars-streak-modal-open');
      this._renderModal(global.ArselnelStreak.service.getSnapshot());
      const closeBtn = this.modalBackdropEl.querySelector('.ars-streak-close');
      if (closeBtn) closeBtn.focus();
    }

    closeModal() {
      if (!this.modalBackdropEl) return;
      this.modalOpen = false;
      this.modalBackdropEl.classList.add('hidden');
      if (document.body) document.body.classList.remove('ars-streak-modal-open');
      if (this.navPillEl) this.navPillEl.focus();
    }

    showCelebration(checkin) {
      if (!this.celBackdropEl || !checkin) return;
      const lang = getLang();
      const t = COPY[lang];
      const box = this.celBackdropEl.querySelector('[data-streak-cel]');
      const colors = ['#f97316', '#f59e0b', '#10b981', '#0ea5e9', '#a855f7', '#fb7185'];
      const dots = Array.from({ length: 12 }, (_, i) =>
        `<span class="ars-cel-dot" style="left:${8 + i * 7.8}%;background:${colors[i % colors.length]};animation-delay:${(i % 4) * 0.12}s;"></span>`
      ).join('');
      const week = global.ArselnelStreak.service.getWeeklyDays(checkin.today);
      const weekHtml = week.map((d) => `
        <div class="ars-week-day ${d.status === 'active' ? 'is-active' : d.status === 'frozen' ? 'is-frozen' : ''} ${d.isToday ? 'is-today' : ''}">
          <span class="ars-week-dow">${t.dow[d.dow]}</span>
          <span class="ars-week-icon">${d.status === 'active' ? flameSvg(18, true) : d.status === 'frozen' ? snowflakeSvg(16) : '<span style="width:7px;height:7px;border-radius:50%;background:#cbd5e1;display:block"></span>'}</span>
        </div>`).join('');

      box.innerHTML = `
        <div class="ars-cel-confetti" aria-hidden="true">${dots}</div>
        <div class="ars-flame-anim" style="margin:0 auto;">${flameSvg(56, true)}</div>
        <div class="ars-cel-num">${checkin.current_streak}</div>
        <h3 class="ars-cel-title">${t.celTitle(checkin.current_streak)}</h3>
        <p class="ars-cel-sub">${t.celSub}</p>
        <div class="ars-streak-week" style="margin-bottom:16px;">${weekHtml}</div>
        <button type="button" class="ars-streak-detail-btn" style="width:100%;justify-content:center;" data-cel-close>${t.celContinue}</button>
      `;
      box.querySelector('[data-cel-close]').addEventListener('click', () => this.closeCelebration());
      this.celBackdropEl.classList.remove('hidden');
    }

    closeCelebration() {
      if (this.celBackdropEl) this.celBackdropEl.classList.add('hidden');
    }

    render(snap) {
      const isStaffHidden = Boolean(snap && (snap.status === 'non_student_role' || snap.status === 'staff_portal'));
      if (this.navPillEl) this.navPillEl.style.display = isStaffHidden ? 'none' : '';
      if (this.dashCardEl) this.dashCardEl.style.display = isStaffHidden ? 'none' : '';
      if (this.profileCardEl) this.profileCardEl.style.display = isStaffHidden ? 'none' : '';
      if (isStaffHidden) return;

      const lang = getLang();
      const t = COPY[lang];
      const rec = (snap && snap.record) || global.ArselnelStreak.createEmptyRecord(null);
      const isUnconfirmed = Boolean(
        snap && snap.source === 'none' && (snap.status === 'loading' || snap.status === 'unavailable' || snap.status === 'expired' || snap.status === 'idle')
      );
      const cur = rec.current_streak || 0;
      const active = !isUnconfirmed && cur > 0;

      // 1. Global Topbar Pill
      if (this.navPillEl) {
        this.navPillEl.classList.toggle('is-inactive', !active);
        this.navPillEl.setAttribute('aria-label', isUnconfirmed ? t.loadingStatus : t.navAria(cur));
        this.navPillEl.innerHTML = `<span class="${active ? 'ars-flame-anim' : ''}">${flameSvg(17, active)}</span><span class="ars-streak-count">${isUnconfirmed ? '—' : cur}</span>`;
      }

      // 2. Dashboard Daily Streak Card
      if (this.dashCardEl) {
        const svc = global.ArselnelStreak.service;
        const todayIso = global.ArselnelStreak.formatMytDate(Date.now());
        const week = svc.getWeeklyDays(todayIso);
        const nextM = svc.getNextMilestone(rec);
        const statusText = snap.status === 'loading' ? t.loadingStatus
          : snap.status === 'unavailable' ? t.unavailableStatus
          : snap.status === 'expired' ? t.expiredStatus
          : snap.status === 'offline' ? t.offlineStatus
          : snap.status === 'guest' ? t.guestStatus
          : (rec.last_active_date === todayIso ? t.activeToday : t.pendingToday);
        const statusPending = rec.last_active_date !== todayIso || snap.status !== 'ready';
        const headlineText = isUnconfirmed
          ? (snap.status === 'loading' ? t.loadingStatus : (snap.status === 'expired' ? t.expiredStatus : t.unavailableStatus))
          : t.headline(cur);
        const subText = isUnconfirmed
          ? (snap.status === 'loading' ? t.subLoading : t.subUnavailable)
          : (active ? t.subActive : t.subStart);

        const weekHtml = week.map((d) => `
          <div class="ars-week-day ${d.status === 'active' ? 'is-active' : d.status === 'frozen' ? 'is-frozen' : ''} ${d.isToday ? 'is-today' : ''}">
            <span class="ars-week-dow">${t.dow[d.dow]}</span>
            <span class="ars-week-icon">${d.status === 'active' ? flameSvg(20, true) : d.status === 'frozen' ? snowflakeSvg(17) : '<span style="width:8px;height:8px;border-radius:50%;background:#cbd5e1;display:block"></span>'}</span>
          </div>`).join('');

        this.dashCardEl.innerHTML = `
          <div class="ars-streak-card-top">
            <div class="ars-streak-hero">
              <div class="ars-streak-flame-badge"><span class="${active ? 'ars-flame-anim' : ''}">${flameSvg(34, active)}</span></div>
              <div>
                <div class="ars-streak-kicker">
                  <span>${t.kicker}</span>
                  <span class="ars-streak-status-pill ${statusPending ? 'is-pending' : ''}">${statusText}</span>
                </div>
                <h2 class="ars-streak-headline">${headlineText}</h2>
                <p class="ars-streak-sub">${subText}</p>
              </div>
            </div>
            <button type="button" class="ars-streak-detail-btn" id="ars-open-streak-details">${t.viewDetails} →</button>
          </div>
          <div class="ars-streak-week" aria-label="Weekly activity">${weekHtml}</div>
          <div class="ars-streak-metrics">
            <div class="ars-streak-stat">
              <div class="ars-streak-stat-label">${t.longest}</div>
              <div class="ars-streak-stat-val">${flameSvg(15, true)} ${isUnconfirmed ? '—' : t.daysUnit(rec.longest_streak || 0)}</div>
            </div>
            <div class="ars-streak-stat">
              <div class="ars-streak-stat-label">${t.totalActive}</div>
              <div class="ars-streak-stat-val">${isUnconfirmed ? '—' : t.daysUnit(rec.total_active_days || 0)}</div>
            </div>
            <div class="ars-streak-stat">
              <div class="ars-streak-stat-label">${t.freezes}</div>
              <div class="ars-streak-stat-val">${snowflakeSvg(15)} ${isUnconfirmed ? '—' : `${rec.freeze_balance}/2`}</div>
            </div>
            <div class="ars-streak-stat">
              <div class="ars-streak-stat-label">${t.nextBadge}</div>
              <div class="ars-streak-stat-val">${nextM[lang]} (${t.daysShortLower(nextM.days)})</div>
            </div>
          </div>
          <p class="ars-streak-note">${t.note}</p>
        `;
        const openBtn = this.dashCardEl.querySelector('#ars-open-streak-details');
        if (openBtn) openBtn.addEventListener('click', () => this.openModal());
      }

      // 3. Profile Achievements Section (if on profil/code.html)
      if (this.profileCardEl) {
        this.profileCardEl.innerHTML = `
          <div class="ars-streak-dialog-head">
            <h2 class="ars-streak-dialog-title">${flameSvg(22, active)} ${t.achievementsTitle}</h2>
            <button type="button" class="ars-streak-detail-btn" data-prof-open>${t.viewDetails} →</button>
          </div>
          ${this._renderBadgesGridHtml(rec, lang, t)}
        `;
        const b = this.profileCardEl.querySelector('[data-prof-open]');
        if (b) b.addEventListener('click', () => this.openModal());
      }

      // 4. Refresh open modal
      if (this.modalOpen) this._renderModal(snap);
    }

    _renderBadgesGridHtml(rec, lang, t) {
      const earnedSet = new Set((rec.achievements || []).map((a) => a.id));
      return `<div class="ars-ach-grid">` + global.ArselnelStreak.CONFIG.milestones.map((m) => {
        const earned = earnedSet.has(m.id);
        return `
          <div class="ars-ach-card ${earned ? 'is-earned' : ''}" data-ach-id="${m.id}">
            <div class="ars-ach-icon">${badgeSvg(m.id, m.days, lang, earned)}</div>
            <div class="ars-ach-name">${m[lang]}</div>
            <div class="ars-ach-days">${earned ? t.earned : t.locked}</div>
          </div>`;
      }).join('') + `</div>`;
    }

    _renderModal(snap) {
      if (!this.modalBackdropEl) return;
      const lang = getLang();
      const t = COPY[lang];
      const rec = (snap && snap.record) || global.ArselnelStreak.createEmptyRecord(null);
      const isUnconfirmed = Boolean(
        snap && snap.source === 'none' && (snap.status === 'loading' || snap.status === 'unavailable' || snap.status === 'expired' || snap.status === 'idle')
      );
      const grid = global.ArselnelStreak.service.getMonthGrid(this.viewYear, this.viewMonth);
      const dialog = this.modalBackdropEl.querySelector('[data-streak-dialog]');

      const dowHeader = t.dow.map((d) => `<div class="ars-cal-dow">${d}</div>`).join('');
      const cellsHtml = grid.cells.map((c) => {
        if (c.empty) return `<div class="ars-cal-cell is-empty"></div>`;
        const cls = c.status === 'active' ? 'is-active' : c.status === 'frozen' ? 'is-frozen' : c.status === 'future' ? 'is-future' : 'is-inactive';
        const mark = c.status === 'active' ? flameSvg(14, true) : c.status === 'frozen' ? snowflakeSvg(13) : '';
        return `<div class="ars-cal-cell ${cls} ${c.isToday ? 'is-today' : ''}" data-cal-date="${c.date}"><span>${c.day}</span>${mark}</div>`;
      }).join('');

      dialog.innerHTML = `
        <div class="ars-streak-dialog-head">
          <h2 class="ars-streak-dialog-title" id="ars-streak-modal-title">${flameSvg(24, !isUnconfirmed && rec.current_streak > 0)} ${t.modalTitle}</h2>
          <button type="button" class="ars-streak-close" aria-label="Close">×</button>
        </div>
        <div class="ars-streak-dialog-body">
          <div class="ars-streak-metrics">
            <div class="ars-streak-stat"><div class="ars-streak-stat-label">${t.kicker}</div><div class="ars-streak-stat-val">${isUnconfirmed ? '—' : t.daysUnit(rec.current_streak || 0)}</div></div>
            <div class="ars-streak-stat"><div class="ars-streak-stat-label">${t.longest}</div><div class="ars-streak-stat-val">${isUnconfirmed ? '—' : t.daysUnit(rec.longest_streak || 0)}</div></div>
            <div class="ars-streak-stat"><div class="ars-streak-stat-label">${t.totalActive}</div><div class="ars-streak-stat-val">${isUnconfirmed ? '—' : t.daysUnit(rec.total_active_days || 0)}</div></div>
            <div class="ars-streak-stat"><div class="ars-streak-stat-label">${t.freezes}</div><div class="ars-streak-stat-val">${snowflakeSvg(14)} ${isUnconfirmed ? '—' : `${rec.freeze_balance}/2`}</div></div>
          </div>
          <div class="ars-cal-wrap">
            <div class="ars-cal-head">
              <button type="button" class="ars-cal-nav-btn" data-cal-prev aria-label="Previous month">‹</button>
              <span class="ars-cal-month">${t.months[this.viewMonth - 1]} ${this.viewYear}</span>
              <button type="button" class="ars-cal-nav-btn" data-cal-next aria-label="Next month">›</button>
            </div>
            <div class="ars-cal-grid">${dowHeader}${cellsHtml}</div>
            <div class="ars-cal-legend">
              <span>🔥 ${t.legendActive}</span>
              <span>❄️ ${t.legendFrozen}</span>
              <span>● ${t.legendInactive}</span>
            </div>
          </div>
          <h3 style="margin:12px 0 6px;font:800 14px/1.2 'Plus Jakarta Sans',sans-serif;">${t.achievementsTitle}</h3>
          ${this._renderBadgesGridHtml(rec, lang, t)}
          <div class="ars-rules-box">
            <strong>${t.rulesTitle}</strong><br/>${t.rulesBody}
          </div>
        </div>
      `;

      dialog.querySelector('.ars-streak-close').addEventListener('click', () => this.closeModal());
      dialog.querySelector('[data-cal-prev]').addEventListener('click', () => {
        this.viewMonth -= 1;
        if (this.viewMonth < 1) { this.viewMonth = 12; this.viewYear -= 1; }
        this._renderModal(global.ArselnelStreak.service.getSnapshot());
        if (global.ArselnelStreak.service.fetchMonthOverview) {
          global.ArselnelStreak.service.fetchMonthOverview(this.viewYear, this.viewMonth);
        }
      });
      dialog.querySelector('[data-cal-next]').addEventListener('click', () => {
        this.viewMonth += 1;
        if (this.viewMonth > 12) { this.viewMonth = 1; this.viewYear += 1; }
        this._renderModal(global.ArselnelStreak.service.getSnapshot());
        if (global.ArselnelStreak.service.fetchMonthOverview) {
          global.ArselnelStreak.service.fetchMonthOverview(this.viewYear, this.viewMonth);
        }
      });
    }
  }

  const ui = new ArselnelStreakUI();
  global.ArselnelStreakUI = ui;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => ui.mount(), { once: true });
    } else {
      ui.mount();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
