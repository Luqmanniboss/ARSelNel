(function () {
  'use strict';
  const pages = [
    ['home', 'Dashboard', 'home', 'halaman_utama'],
    ['cellquest', 'CellQuest', 'view_in_ar', 'cellquest'],
    ['notes', 'Nota', 'menu_book', 'nota_pembelajaran'],
    ['videos', 'Video', 'play_circle', 'perpustakaan_video'],
    ['ai', 'Tanya AI', 'smart_toy', 'selbot_ai'],
    ['games', 'Kuiz & Permainan', 'sports_esports', 'hab_permainan']
  ];
  const path = location.pathname.toLowerCase();
  const nested = path.includes('/');
  const relative = nested ? '../' : '';
  const key = path.includes('halaman_utama') ? 'home'
    : path.includes('cellquest') ? 'cellquest'
    : path.includes('pengimbas_ar') || path.includes('paparan_model_ar') ? 'ar'
    : path.includes('selbot_ai') ? 'ai'
    : path.includes('nota') || path.includes('butiran_nota') ? 'notes'
    : path.includes('video') || path.includes('pemain_video') ? 'videos'
    : path.includes('permainan') || path.includes('kuiz') ? 'games'
    : path.includes('tetapan') ? 'settings'
    : path.includes('profil') ? 'profile'
    : path.includes('bantuan') || path.includes('manual') ? 'help'
    : path.includes('modul_pembelajaran') ? 'notes' : '';
  const themeByNavKey = {
    home: 'dashboard',
    notes: 'notes',
    videos: 'video',
    video: 'video',
    cellquest: 'cellquest',
    ar: 'ar',
    games: 'games',
    ai: 'ai',
    profile: 'profile',
    settings: 'settings',
    help: 'help'
  };
  const activeTheme = document.documentElement.getAttribute('data-page-theme') || themeByNavKey[key] || 'dashboard';

  if (!document.documentElement.getAttribute('data-page-theme')) {
    document.documentElement.setAttribute('data-page-theme', activeTheme);
  }
  if (!document.body.getAttribute('data-page-theme')) {
    document.body.setAttribute('data-page-theme', activeTheme);
  }
  const current = pages.find(item => item[0] === key);
  const user = window.AuthGuard && AuthGuard.getUser ? AuthGuard.getUser() : null;
  const displayName = user && user.name ? user.name.split(' ')[0] : 'Saintis Muda';
  const safeName = escapeHTML(displayName);
  const safeNickname = escapeHTML(user && user.nickname ? user.nickname : displayName);
  const avatar = validAvatar(user && user.avatar) ? user.avatar : relative + 'assets/home/avatar.svg';
  const SHELL_SVGS = {
    home: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
    view_in_ar: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M4 16v2.5A1.5 1.5 0 0 0 5.5 20H8M16 20h2.5a1.5 1.5 0 0 0 1.5-1.5V16"/><path d="M12 7.25 16.5 9.8v4.4L12 16.75 7.5 14.2V9.8L12 7.25Z"/><path d="M12 12v4.75M12 12l4.5-2.2M12 12 7.5 9.8"/></svg>',
    menu_book: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm-1 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z"/></svg>',
    play_circle: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>',
    smart_toy: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M20 9V7c0-1.1-.9-2-2-2h-3c0-1.66-1.34-3-3-3S9 3.34 9 5H6c-1.1 0-2 .9-2 2v2c-1.66 0-3 1.34-3 3s1.34 3 3 3v4c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4c1.66 0 3-1.34 3-3s-1.34-3-3-3zM7.5 11.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S9.83 13 9 13s-1.5-.67-1.5-1.5zM16 17H8v-2h8v2zm-1-4c-.83 0-1.5-.67-1.5-1.5S14.17 10 15 10s1.5.67 1.5 1.5S15.83 13 15 13z"/></svg>',
    sports_esports: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M21.58 16.09l-1.09-7.66C20.21 6.46 18.52 5 16.53 5H7.47C5.48 5 3.79 6.46 3.51 8.43l-1.09 7.66C2.2 17.63 3.39 19 4.94 19c.68 0 1.32-.27 1.8-.75L9 16h6l2.25 2.25c.48.48 1.13.75 1.8.75 1.56 0 2.75-1.37 2.53-2.91zM11 11H9v2H8v-2H6v-1h2V8h1v2h2v1zm4-1.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm2 3c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>',
    logout: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>',
    left_panel_close: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M18 4H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14h-7V6h7v12zm-9 0H6V6h3v12z"/></svg>',
    notifications: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z"/></svg>',
    help: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 11.9 12 12.5 12 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/></svg>'
  };

  function getShellIcon(iconName) {
    if (SHELL_SVGS[iconName]) {
      return `<span class="material-symbols-outlined" data-icon="${iconName}" aria-hidden="true">${SHELL_SVGS[iconName]}</span>`;
    }
    return `<span class="material-symbols-outlined" data-icon="${iconName}" aria-hidden="true">${iconName}</span>`;
  }

  const preferenceKey = `arselnel_preferences_${user && user.id ? user.id : 'guest'}`;
  let preferences = {};
  try { preferences = JSON.parse(localStorage.getItem(preferenceKey) || '{}'); } catch (_) {}
  const destinations = pages.map(([id, label, icon, dir]) => {
    const active = id === key ? ' aria-current="page"' : '';
    const href = id === 'achievements' ? `${relative}${dir}/code.html?view=achievements#profile-badges` : `${relative}${dir}/code.html`;
    return `<a href="${href}"${active} data-nav-id="${id}" title="${label}" data-i18n-title="nav.${id}">${getShellIcon(icon)}<span data-i18n="nav.${id}">${label}</span></a>`;
  }).join('');
  const pageTitleKey = current ? `nav.${current[0]}` : (key === 'profile' ? 'nav.profile' : key === 'settings' ? 'nav.settings' : '');
  const title = current ? current[1] : document.title.split(/[—|-]/)[0].trim();
  const initialLang = (window.ArselnelI18n && window.ArselnelI18n.getLang()) || (() => { try { return localStorage.getItem('arselnel_lang') || 'ms'; } catch (_) { return 'ms'; } })();
  const globeSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';

  document.body.classList.add('ars-student-shell');
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="ars-drawer-backdrop" data-ars-close></div>
    <aside class="ars-sidebar" id="ars-sidebar" aria-label="Navigasi utama" data-i18n-aria="nav.main_aria">
      <a class="ars-brand" href="${relative}halaman_utama/code.html" aria-label="ARSelNel Utama" data-i18n-aria="nav.brand_aria">
        <img class="ars-brand-logo-full" src="${relative}assets/branding/arselnel-logo-horizontal.webp" alt="ARSelNel Science Adventure" width="180" height="44" decoding="async" />
        <img class="ars-brand-logo-compact" src="${relative}assets/branding/arselnel-icon-compact.webp" alt="ARSelNel" width="40" height="40" decoding="async" />
      </a>
      <div class="ars-nav-label" data-i18n="nav.section_learn">Jom belajar</div>
      <nav class="ars-nav">${destinations}</nav>
      <div class="ars-side-bottom">
        <a class="ars-side-profile${key === 'profile' ? ' ars-profile-current' : ''}" data-nav-id="profile" href="${relative}profil/code.html" title="Profil saya" data-i18n-title="nav.profile"${key === 'profile' ? ' aria-current="page"' : ''}>
          <img src="${avatar}" alt=""/><span class="ars-profile-label">${safeNickname}<small data-i18n="nav.profile">Profil saya</small></span>
        </a>
        <a class="ars-side-settings${key === 'settings' ? ' ars-settings-current' : ''}" data-nav-id="settings" href="${relative}tetapan/code.html" title="Tetapan" data-i18n-title="nav.settings"${key === 'settings' ? ' aria-current="page"' : ''}>${getShellIcon('settings')}<span data-i18n="nav.settings">Tetapan</span></a>
        <button class="ars-side-logout" type="button" title="Log keluar" data-i18n-title="nav.logout" data-ars-logout>${getShellIcon('logout')}<span data-i18n="nav.logout">Log keluar</span></button>
      </div>
    </aside>
    <div class="ars-topbar">
      <button class="ars-icon-button ars-mobile-menu" type="button" aria-label="Buka menu" data-i18n-aria="nav.open_menu_aria" aria-expanded="false" data-ars-menu>${getShellIcon('menu')}</button>
      <button class="ars-icon-button ars-desktop-collapse" type="button" aria-label="Kecilkan menu" data-i18n-aria="nav.collapse_menu_aria" aria-pressed="false" data-ars-collapse>${getShellIcon('left_panel_close')}</button>
      <div class="ars-page-title"${pageTitleKey ? ` data-i18n="${pageTitleKey}"` : ''}>${title}</div>
      <div class="ars-topbar-greeting" id="ars-topbar-greeting">Hai, ${safeName}!</div>
      <div class="ars-lang-control" role="group" aria-label="Tukar bahasa antara muka" data-i18n-aria="common.switch_lang_aria">
        <div class="ars-lang-segmented">
          <button type="button" class="ars-lang-seg-btn${initialLang === 'ms' ? ' is-active' : ''}" data-ars-lang-btn="ms" aria-pressed="${initialLang === 'ms' ? 'true' : 'false'}" title="Tukar ke Bahasa Melayu" data-i18n-title="common.switch_to_bm">BM</button>
          <button type="button" class="ars-lang-seg-btn${initialLang === 'en' ? ' is-active' : ''}" data-ars-lang-btn="en" aria-pressed="${initialLang === 'en' ? 'true' : 'false'}" title="Tukar ke Bahasa Inggeris (DLP)" data-i18n-title="common.switch_to_en">EN</button>
        </div>
        <button type="button" class="ars-icon-button ars-lang-mobile-btn" id="ars-lang-mobile-btn" aria-label="Tukar bahasa antara muka" data-i18n-aria="common.switch_lang_aria" aria-expanded="false" aria-haspopup="menu">
          ${globeSvg}
          <span class="ars-lang-mobile-code" data-ars-lang-badge>${initialLang === 'en' ? 'EN' : 'BM'}</span>
        </button>
        <div class="ars-lang-dropdown hidden" id="ars-lang-dropdown" role="menu" aria-label="Pilihan bahasa">
          <button type="button" class="ars-lang-drop-item${initialLang === 'ms' ? ' is-active' : ''}" data-ars-lang-btn="ms" role="menuitem"><span>BM</span><small>Bahasa Melayu</small></button>
          <button type="button" class="ars-lang-drop-item${initialLang === 'en' ? ' is-active' : ''}" data-ars-lang-btn="en" role="menuitem"><span>EN</span><small>English (DLP)</small></button>
        </div>
      </div>
      <button class="ars-tour-help-btn ars-tour-btn-replay" type="button" aria-label="Buka Panduan Halaman" title="Buka Panduan Halaman" data-i18n-aria="nav.tour_aria" data-i18n-title="nav.tour_aria" data-ars-tour>
        <span class="ars-tour-help-icon" aria-hidden="true">${getShellIcon('help')}</span>
        <span class="ars-tour-help-label-desktop" data-i18n="nav.tour_desktop">Panduan Halaman</span>
        <span class="ars-tour-help-label-tablet" data-i18n="nav.tour_compact">Bantuan</span>
        <span class="ars-tour-help-label-mobile" data-i18n="nav.tour_compact">Bantuan</span>
      </button>
      <button class="ars-icon-button" type="button" aria-label="Notifikasi" data-i18n-aria="nav.notifications_aria" id="ars-notify-btn">${getShellIcon('notifications')}</button>
      <a class="ars-side-profile ars-top-profile" href="${relative}profil/code.html" style="padding:4px 8px;min-height:42px" aria-label="${safeName}"><img src="${avatar}" alt=""/><span class="ars-user-name">${safeNickname}</span></a>
    </div>`);

  // Phase 3.1: Load global i18n engine if not already preloaded in <head>, and bind BM/EN switcher
  function bindShellI18n() {
    const syncGreeting = () => {
      const g = document.getElementById('ars-topbar-greeting');
      if (g && window.ArselnelI18n) {
        g.textContent = window.ArselnelI18n.t('nav.greeting', { name: displayName }, `Hai, ${displayName}!`);
      }
    };
    const mobileLangBtn = document.getElementById('ars-lang-mobile-btn');
    const mobileLangDrop = document.getElementById('ars-lang-dropdown');
    if (mobileLangBtn && mobileLangDrop) {
      mobileLangBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = mobileLangDrop.classList.contains('hidden');
        mobileLangDrop.classList.toggle('hidden', !open);
        mobileLangBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (!mobileLangDrop.classList.contains('hidden') && !mobileLangDrop.contains(e.target) && !mobileLangBtn.contains(e.target)) {
          mobileLangDrop.classList.add('hidden');
          mobileLangBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
    document.querySelectorAll('[data-ars-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetLang = btn.getAttribute('data-ars-lang-btn');
        if (window.ArselnelI18n) {
          window.ArselnelI18n.setLang(targetLang);
        } else {
          try { localStorage.setItem('arselnel_lang', targetLang); } catch (_) {}
        }
        if (mobileLangDrop && mobileLangBtn) {
          mobileLangDrop.classList.add('hidden');
          mobileLangBtn.setAttribute('aria-expanded', 'false');
        }
      });
    });
    if (window.ArselnelI18n) {
      window.ArselnelI18n.applyDOM(document);
      syncGreeting();
      window.ArselnelI18n.onChange(syncGreeting);
    }
  }

  if (window.ArselnelI18n) {
    bindShellI18n();
  } else {
    const i18nScript = document.createElement('script');
    i18nScript.src = `${relative}assets/js/i18n/arselnel-i18n.js`;
    i18nScript.onload = () => {
      const msScript = document.createElement('script');
      msScript.src = `${relative}assets/js/i18n/locales/common.ms.js`;
      msScript.onload = () => {
        const enScript = document.createElement('script');
        enScript.src = `${relative}assets/js/i18n/locales/common.en.js`;
        enScript.onload = bindShellI18n;
        document.head.appendChild(enScript);
      };
      document.head.appendChild(msScript);
    };
    document.head.appendChild(i18nScript);
  }
  applyPreferences();
  try {
    // Dynamic Guided Tour Loader
    if (!document.querySelector('link[href*="guided-tour.css"]')) {
      const tourCss = document.createElement('link');
      tourCss.rel = 'stylesheet';
      tourCss.href = `${relative}assets/css/guided-tour.css`;
      document.head.appendChild(tourCss);
    }
    if (!document.querySelector('script[src*="guided-tour-config.js"]')) {
      const tourCfg = document.createElement('script');
      tourCfg.src = `${relative}assets/js/guided-tour-config.js`;
      document.head.appendChild(tourCfg);
      tourCfg.onload = () => {
        if (!document.querySelector('script[src*="guided-tour.js"]')) {
          const tourJs = document.createElement('script');
          tourJs.src = `${relative}assets/js/guided-tour.js`;
          document.head.appendChild(tourJs);
        }
      };
    }
  } catch (_) {}
  try {
    let fav = document.querySelector('link[rel="icon"]');
    if (!fav) {
      fav = document.createElement('link');
      fav.rel = 'icon';
      document.head.appendChild(fav);
    }
    fav.type = 'image/png';
    fav.href = `${relative}assets/branding/favicon-32.png`;

    let appleFav = document.querySelector('link[rel="apple-touch-icon"]');
    if (!appleFav) {
      appleFav = document.createElement('link');
      appleFav.rel = 'apple-touch-icon';
      document.head.appendChild(appleFav);
    }
    appleFav.href = `${relative}assets/branding/apple-touch-icon.png`;
  } catch (_) {}
  if (path.includes('hab_permainan')) applyGameProgress();
  if (path.includes('modul_pembelajaran')) appendPublishedModules();
  const menuButton = document.querySelector('[data-ars-menu]');
  menuButton.addEventListener('click', () => {
    const open = document.body.classList.toggle('ars-mobile-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.querySelector('span').textContent = open ? 'close' : 'menu';
  });
  document.querySelectorAll('[data-ars-close], .ars-nav a').forEach(el => el.addEventListener('click', () => {
    document.body.classList.remove('ars-mobile-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.querySelector('span').textContent = 'menu';
  }));
  const collapse = document.querySelector('[data-ars-collapse]');
  collapse.addEventListener('click', () => {
    const compact = document.body.classList.toggle('ars-collapsed');
    collapse.setAttribute('aria-pressed', String(compact));
    collapse.setAttribute('aria-label', compact ? 'Besarkan menu' : 'Kecilkan menu');
    collapse.querySelector('span').textContent = compact ? 'left_panel_open' : 'left_panel_close';
    try { localStorage.setItem('arselnel_sidebar_collapsed', String(compact)); } catch (_) {}
  });
  try {
    if (localStorage.getItem('arselnel_sidebar_collapsed') === 'true' && innerWidth > 760) {
      document.body.classList.add('ars-collapsed');
      collapse.setAttribute('aria-pressed', 'true');
      collapse.setAttribute('aria-label', 'Besarkan menu');
      collapse.querySelector('span').textContent = 'left_panel_open';
    }
  } catch (_) {}
  document.querySelector('[data-ars-logout]').addEventListener('click', async () => {
    if (user && user.authProvider === 'supabase' && window.ARSupabase) {
      try { await ARSupabase.signOut(); } catch (error) { console.warn('Supabase sign out failed.', error); }
      if (window.AuthGuard && AuthGuard.logout) AuthGuard.logout(relative + 'auth/login.html', true);
      return;
    }
    if (window.Auth && Auth.logout) Auth.logout(relative + 'auth/login.html');
    else if (window.AuthGuard && AuthGuard.logout) AuthGuard.logout(relative + 'auth/login.html');
    else location.href = relative + 'auth/login.html';
  });
  const dataLabel = document.querySelector('[data-ars-data-label]');
  const dataIcon = document.querySelector('[data-ars-data-icon]');
  const retryButton = document.querySelector('[data-ars-retry]');
  const pendingCount = () => { try { return JSON.parse(localStorage.getItem('arselnel_supabase_pending_writes') || '[]').length; } catch (_) { return 0; } };
  function showDataState(icon, label, retry) {
    if (dataIcon) dataIcon.textContent = icon;
    if (dataLabel) dataLabel.textContent = label;
    if (retryButton) retryButton.hidden = !retry;
  }
  if (window.ARSupabase) {
    ARSupabase.ready.then(state => {
      if (state.configured) showDataState('⚪', 'Belum ada simpanan awan disahkan', pendingCount() > 0);
      else showDataState('⚪', 'Belum disambungkan — data setempat', false);
    });
    window.addEventListener('arselnel:persistence', event => {
      const detail = event.detail || {};
      const icons = { saving: '🟡', saved: '🟢', failed: '🔴' };
      showDataState(icons[detail.state] || '⚪', detail.message || 'Status simpanan tidak diketahui', pendingCount() > 0);
    });
    if (retryButton) {
      retryButton.addEventListener('click', async () => {
        retryButton.disabled = true;
        showDataState('🟡', 'Mencuba menyegerakkan data…', false);
        try { await ARSupabase.retryPending(); }
        catch (error) { showDataState('🔴', error.message || 'Penyegerakan gagal.', pendingCount() > 0); }
        finally { retryButton.disabled = false; }
      });
    }
  } else showDataState('⚪', 'Belum disambungkan — data setempat', false);

  function applyPreferences() {
    const root = document.documentElement;
    document.body.classList.toggle('ars-dark', preferences.appearance === 'dark');
    document.body.classList.toggle('ars-no-motion', preferences.animations === false || preferences.reducedMotion === true);
    document.body.classList.toggle('ars-no-quiz-motion', preferences.quizAnimations === false || preferences.reducedMotion === true);
    document.body.classList.toggle('ars-high-contrast', preferences.highContrast === true);
    root.style.fontSize = `${Math.min(125, Math.max(90, Number(preferences.fontSize) || 100))}%`;
    root.style.setProperty('--brand-primary', '#2563eb');
    root.style.setProperty('--ars-blue', '#2563eb');
    root.style.setProperty('--ars-teal', '#14b8a6');
    window.ARSelNelPreferences = {
      get: () => preferences,
      save: (next) => { preferences = next; applyPreferences(); },
      playSound: (kind) => {
        if (!preferences.soundEffects) return;
        try {
          const AudioContextType = window.AudioContext || window.webkitAudioContext;
          if (!AudioContextType) return;
          const audio = new AudioContextType();
          const oscillator = audio.createOscillator();
          const gain = audio.createGain();
          oscillator.frequency.value = kind === 'success' ? 740 : 420;
          gain.gain.setValueAtTime(0.055, audio.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.11);
          oscillator.connect(gain); gain.connect(audio.destination);
          oscillator.start(); oscillator.stop(audio.currentTime + 0.11);
          oscillator.onended = () => audio.close();
        } catch (_) {}
      }
    };
  }

  function applyGameProgress() {
    const progressKey = `arselnel_learning_progress_${user && user.id ? user.id : 'guest'}`;
    let record = {};
    try { record = JSON.parse(localStorage.getItem(progressKey) || '{}'); } catch (_) {}
    const quizzes = Array.isArray(record.quizzes) ? record.quizzes : [];
    const scores = quizzes.map(item => Number(item.score)).filter(Number.isFinite);
    const best = scores.length ? Math.max(...scores) : null;
    const badges = (quizzes.length ? 1 : 0) + (quizzes.length >= 5 ? 1 : 0) + (scores.some(score => score >= 80) ? 1 : 0);
    const values = {
      'game-stat-quizzes': String(quizzes.length),
      'game-stat-best-score': best === null ? '—' : String(best),
      'game-stat-badges': String(badges)
    };
    Object.entries(values).forEach(([id, value]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value;
    });
    const name = document.getElementById('game-record-name');
    const score = document.getElementById('game-record-score');
    if (name) name.textContent = `Skor terbaik ${user && user.nickname ? user.nickname : 'anda'}`;
    if (score && best !== null) score.textContent = `${best}% daripada ${quizzes.length} kuiz direkodkan`;
  }

  function appendPublishedModules() {
    const host = document.querySelector('main');
    if (!host) return;
    const key = localStorage.getItem('arselnel_demo_mode') === 'true' ? 'arselnel_demo_arselnel_cms_modules' : 'arselnel_cms_modules';
    let modules = [];
    try { modules = JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) {}
    modules = Array.isArray(modules) ? modules.filter(item => item && item.status === 'published') : [];
    if (!modules.length) return;
    const section = document.createElement('section');
    section.className = 'mx-auto my-8 w-[min(94%,1200px)] space-y-4';
    const heading = document.createElement('h2');
    heading.className = 'text-2xl font-extrabold text-slate-800';
    heading.textContent = 'Modul terkini daripada guru';
    section.appendChild(heading);
    modules.forEach(module => {
      const card = document.createElement('article');
      card.className = 'rounded-3xl border border-teal-100 bg-gradient-to-br from-white to-teal-50 p-5 shadow-sm';
      const chapter = document.createElement('p'); chapter.className = 'text-xs font-bold uppercase tracking-wide text-teal-700'; chapter.textContent = module.chapter || 'Modul Sains';
      const title = document.createElement('h3'); title.className = 'mt-1 text-xl font-extrabold text-slate-800'; title.textContent = module.title || 'Modul pembelajaran';
      const description = document.createElement('p'); description.className = 'mt-1 text-sm text-slate-600'; description.textContent = module.description || '';
      const content = document.createElement('div'); content.className = 'mt-4 whitespace-pre-wrap rounded-2xl bg-white/80 p-4 text-sm leading-7 text-slate-700'; content.textContent = module.content || '';
      card.append(chapter, title, description, content);
      section.appendChild(card);
    });
    host.appendChild(section);
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  }
  function validAvatar(value) {
    if (window.ArselnelAvatars && typeof window.ArselnelAvatars.isValidAvatar === 'function') {
      return window.ArselnelAvatars.isValidAvatar(value);
    }
    return typeof value === 'string' && (
      ['../assets/home/avatar.svg','../assets/home/avatar_rec1.svg','../assets/home/avatar_rec2.svg','../assets/home/avatar_rec3.svg'].includes(value) ||
      /^(?:\.\.\/|\.\/|\/)?assets\/avatars\/avatar-(?:male|female)-[1-4]\.svg$/i.test(value) ||
      /^https:\/\//i.test(value) ||
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
    );
  }

  // Phase 5.2.3: Lazy-load Daily Active Streak ONLY when `dailyStreak` feature flag is enabled (?ff_streak=1)
  (function bootDailyStreakIfEnabled() {
    const loadScript = (src) => new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.async = false; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    const runWhenFlagsReady = () => {
      if (!window.ArselnelFeatureFlags || !window.ArselnelFeatureFlags.isEnabled('dailyStreak')) return;
      if (!document.querySelector('link[href*="streak.css"]')) {
        const lk = document.createElement('link');
        lk.rel = 'stylesheet';
        lk.href = `${relative}assets/css/streak.css`;
        document.head.appendChild(lk);
      }
      window.ArselnelFeatureFlags.loadScriptsSequentially([
        `${relative}assets/js/arselnel-streak.js`,
        `${relative}assets/js/streak-ui.js`
      ]).then(() => {
        document.querySelectorAll('[data-ars-logout]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (window.ArselnelStreak && window.ArselnelStreak.service) {
              window.ArselnelStreak.service.clearOnLogout();
            }
          });
        });
      }).catch(() => {});
    };
    if (window.ArselnelFeatureFlags) {
      runWhenFlagsReady();
    } else {
      // Only load feature-flags.js if ?ff_streak=1 or localStorage override is present (0 overhead when OFF!)
      const hasOptIn = /ff_streak=(1|true|on|yes)/i.test(location.search || '') || (() => {
        try { return localStorage.getItem('arselnel_ff_dailyStreak') === 'true'; } catch (_) { return false; }
      })();
      if (hasOptIn) {
        loadScript(`${relative}assets/js/arselnel-feature-flags.js`).then(runWhenFlagsReady).catch(() => {});
      }
    }
  })();
})();
