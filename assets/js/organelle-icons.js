/**
 * ARSelNel Phase 4.2.4 — Centralized Anatomical SVG Organelle Icon System
 *
 * Lightweight, zero-dependency inline SVG icons mapped by stable organelle ID.
 * Designed for clarity at 20px–32px, color-harmonized with ARSelNel 3D GLB models,
 * with full BM/EN accessibility labels.
 */
(function (global) {
  'use strict';

  const LABELS = {
    wall: { ms: 'Ikon Dinding Sel', en: 'Cell Wall Icon' },
    membrane: { ms: 'Ikon Membran Sel', en: 'Cell Membrane Icon' },
    cytoplasm: { ms: 'Ikon Sitoplasma', en: 'Cytoplasm Icon' },
    nucleus: { ms: 'Ikon Nukleus', en: 'Nucleus Icon' },
    nucleolus: { ms: 'Ikon Nukleolus', en: 'Nucleolus Icon' },
    chloroplast: { ms: 'Ikon Kloroplas', en: 'Chloroplast Icon' },
    vacuole: { ms: 'Ikon Vakuol', en: 'Vacuole Icon' },
    mitochondria: { ms: 'Ikon Mitokondrion', en: 'Mitochondrion Icon' },
    er: { ms: 'Ikon Retikulum Endoplasma', en: 'Endoplasmic Reticulum Icon' },
    golgi: { ms: 'Ikon Jasad Golgi', en: 'Golgi Apparatus Icon' },
    lysosome: { ms: 'Ikon Lisosom', en: 'Lysosome Icon' },
    centrioles: { ms: 'Ikon Sentriol', en: 'Centrioles Icon' },
    ribosome: { ms: 'Ikon Ribosom', en: 'Ribosome Icon' }
  };

  // Crisp flat-vector anatomical SVGs (viewBox="0 0 32 32")
  const SVG_BODIES = {
    // 1. Dinding sel — rigid hexagonal plant cell wall
    wall: `
      <polygon points="16,3 27,8.5 27,23.5 16,29 5,23.5 5,8.5" fill="#4ade80" stroke="#15803d" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="16,7.5 22.8,11 22.8,21 16,24.5 9.2,21 9.2,11" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5" stroke-linejoin="round"/>
    `,
    // 2. Membran sel — phospholipid bilayer with cyan channel protein
    membrane: `
      <g stroke="#7c3aed" stroke-width="1.25" stroke-linecap="round">
        <line x1="4.5" y1="10.5" x2="4.5" y2="14.6"/><line x1="6.3" y1="10.5" x2="6.3" y2="14.6"/>
        <line x1="9.5" y1="10.5" x2="9.5" y2="14.6"/><line x1="11.3" y1="10.5" x2="11.3" y2="14.6"/>
        <line x1="20.7" y1="10.5" x2="20.7" y2="14.6"/><line x1="22.5" y1="10.5" x2="22.5" y2="14.6"/>
        <line x1="25.7" y1="10.5" x2="25.7" y2="14.6"/><line x1="27.5" y1="10.5" x2="27.5" y2="14.6"/>
        <line x1="4.5" y1="17.4" x2="4.5" y2="21.5"/><line x1="6.3" y1="17.4" x2="6.3" y2="21.5"/>
        <line x1="9.5" y1="17.4" x2="9.5" y2="21.5"/><line x1="11.3" y1="17.4" x2="11.3" y2="21.5"/>
        <line x1="20.7" y1="17.4" x2="20.7" y2="21.5"/><line x1="22.5" y1="17.4" x2="22.5" y2="21.5"/>
        <line x1="25.7" y1="17.4" x2="25.7" y2="21.5"/><line x1="27.5" y1="17.4" x2="27.5" y2="21.5"/>
      </g>
      <g fill="#8b5cf6">
        <circle cx="5.4" cy="9" r="2.2"/><circle cx="10.4" cy="9" r="2.2"/>
        <circle cx="21.6" cy="9" r="2.2"/><circle cx="26.6" cy="9" r="2.2"/>
        <circle cx="5.4" cy="23" r="2.2"/><circle cx="10.4" cy="23" r="2.2"/>
        <circle cx="21.6" cy="23" r="2.2"/><circle cx="26.6" cy="23" r="2.2"/>
      </g>
      <rect x="13.2" y="5.5" width="5.6" height="21" rx="2.8" fill="#06b6d4" stroke="#0e7490" stroke-width="1.4"/>
    `,
    // 3. Sitoplasma — organic semi-fluid jelly medium with small molecules
    cytoplasm: `
      <path d="M9.5,6 C15,4.2 24,5 26.8,10.5 C29.2,15.2 27.6,23.5 22,26 C16.2,28.5 7.5,26.8 5.2,21.2 C3,15.8 4.4,7.8 9.5,6 Z" fill="#f5c6aa" stroke="#c27a58" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="11.5" cy="12" r="1.4" fill="#c27a58"/>
      <circle cx="20.5" cy="11.5" r="1.2" fill="#c27a58"/>
      <circle cx="15.5" cy="18.5" r="1.6" fill="#c27a58"/>
      <circle cx="22.5" cy="20" r="1.3" fill="#c27a58"/>
      <circle cx="10" cy="21" r="1.1" fill="#c27a58"/>
    `,
    // 4. Nukleus — cutaway purple sphere with nucleolus & chromatin
    nucleus: `
      <circle cx="16" cy="16" r="11.5" fill="#e9d5ff" stroke="#7c3aed" stroke-width="1.8"/>
      <path d="M16,4.5 A11.5,11.5 0 0,0 16,27.5 Z" fill="#c4b5fd"/>
      <path d="M9.5,12 C11.5,9.5 14,10.5 13.5,13.5 C13,16.5 10.2,17.5 11.2,20.5" fill="none" stroke="#7c3aed" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="16.5" cy="16" r="4.2" fill="#7c3aed" stroke="#5b21b6" stroke-width="1.2"/>
    `,
    // 4b. Nukleolus — dense core inside nuclear envelope
    nucleolus: `
      <circle cx="16" cy="16" r="11" fill="#f3e8ff" stroke="#9333ea" stroke-width="1.5" stroke-dasharray="3 2"/>
      <circle cx="16" cy="16" r="5.5" fill="#7e22ce" stroke="#581c87" stroke-width="1.4"/>
    `,
    // 5. Kloroplas — green oval with 3 stacks of grana/thylakoids
    chloroplast: `
      <ellipse cx="16" cy="16" rx="13" ry="9" fill="#86efac" stroke="#15803d" stroke-width="1.9"/>
      <g fill="#22c55e" stroke="#14532d" stroke-width="0.9">
        <rect x="7" y="11" width="5" height="2.4" rx="1.2"/>
        <rect x="7" y="14" width="5" height="2.4" rx="1.2"/>
        <rect x="7" y="17" width="5" height="2.4" rx="1.2"/>
        <rect x="13.5" y="10.2" width="5" height="2.4" rx="1.2"/>
        <rect x="13.5" y="13.2" width="5" height="2.4" rx="1.2"/>
        <rect x="13.5" y="16.2" width="5" height="2.4" rx="1.2"/>
        <rect x="13.5" y="19.2" width="5" height="2.4" rx="1.2"/>
        <rect x="20" y="11" width="5" height="2.4" rx="1.2"/>
        <rect x="20" y="14" width="5" height="2.4" rx="1.2"/>
        <rect x="20" y="17" width="5" height="2.4" rx="1.2"/>
      </g>
    `,
    // 6. Vakuol — sky-blue water-filled sac with soft sheen
    vacuole: `
      <path d="M8.5,8.5 C12.5,5.5 21.5,5.8 25,9.5 C28.5,13.2 27.8,22.2 23.2,25.2 C18.5,28.2 10.5,27.5 7,23 C3.8,19 4.5,11.5 8.5,8.5 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="12.2" cy="12.2" rx="3.4" ry="1.9" transform="rotate(-18 12.2 12.2)" fill="#e0f2fe" opacity="0.92"/>
    `,
    // 7. Mitokondrion — terracotta oval with wavy golden inner cristae
    mitochondria: `
      <g transform="rotate(-22 16 16)">
        <ellipse cx="16" cy="16" rx="13" ry="7.6" fill="#e07a5f" stroke="#9a3412" stroke-width="1.8"/>
        <path d="M6,16 C8,11.5 10.2,11.5 11.4,16 C12.6,20.5 14.8,20.5 16,16 C17.2,11.5 19.4,11.5 20.6,16 C21.8,20.5 24,20.5 26,16" fill="none" stroke="#fde047" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `,
    // 8. Retikulum endoplasma — folded membrane ribbons with ribosome dots
    er: `
      <g fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round">
        <path d="M5.5,9.5 C9.5,5.8 14,13.2 18.5,9.5 C22.5,6.2 25,11 26.5,9.5"/>
        <path d="M5.5,15.8 C9.5,12.1 14,19.5 18.5,15.8 C22.5,12.5 25,17.3 26.5,15.8"/>
        <path d="M5.5,22.1 C9.5,18.4 14,25.8 18.5,22.1 C22.5,18.8 25,23.6 26.5,22.1"/>
      </g>
      <g fill="#4c1d95">
        <circle cx="8.5" cy="7.2" r="1.15"/><circle cx="15" cy="9.2" r="1.15"/><circle cx="22.5" cy="7.3" r="1.15"/>
        <circle cx="11.5" cy="14" r="1.15"/><circle cx="19" cy="14.2" r="1.15"/><circle cx="25" cy="14.5" r="1.15"/>
      </g>
    `,
    // 9. Jasad Golgi — curved stacked golden cisternae with budding vesicles
    golgi: `
      <g fill="none" stroke="#d97706" stroke-linecap="round">
        <path d="M7.5,8.5 C12.5,12.5 19.5,12.5 24.5,8.5" stroke-width="2.6"/>
        <path d="M8.5,13.5 C13,17.2 19,17.2 23.5,13.5" stroke-width="2.6"/>
        <path d="M9.8,18.5 C13.5,21.8 18.5,21.8 22.2,18.5" stroke-width="2.5"/>
        <path d="M11.5,23.2 C14.2,25.6 17.8,25.6 20.5,23.2" stroke-width="2.3"/>
      </g>
      <circle cx="5.2" cy="14.5" r="2.1" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>
      <circle cx="26.8" cy="18.2" r="2.2" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>
      <circle cx="6.8" cy="21.5" r="1.6" fill="#fbbf24" stroke="#b45309" stroke-width="0.9"/>
    `,
    // 10. Lisosom — circular vesicle with internal hydrolytic enzyme dots
    lysosome: `
      <circle cx="16" cy="16" r="11" fill="#f0abfc" stroke="#a21caf" stroke-width="1.9"/>
      <circle cx="12" cy="12" r="1.9" fill="#9333ea"/>
      <circle cx="20" cy="11.5" r="1.6" fill="#c026d3"/>
      <circle cx="16.5" cy="16.8" r="2.1" fill="#7e22ce"/>
      <circle cx="11.2" cy="19.5" r="1.6" fill="#c026d3"/>
      <circle cx="20.8" cy="19.5" r="1.8" fill="#9333ea"/>
    `,
    // 11. Sentriol — two fluted golden cylinders arranged nearly perpendicular
    centrioles: `
      <g transform="rotate(-18 11 15)">
        <rect x="6.5" y="6.5" width="8.5" height="16.5" rx="2.5" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/>
        <line x1="9.3" y1="8.5" x2="9.3" y2="21.5" stroke="#b45309" stroke-width="1"/>
        <line x1="12.2" y1="8.5" x2="12.2" y2="21.5" stroke="#b45309" stroke-width="1"/>
        <ellipse cx="10.75" cy="7.4" rx="4.1" ry="1.8" fill="#fef08a" stroke="#92400e" stroke-width="1.2"/>
      </g>
      <g transform="rotate(56 21 20)">
        <rect x="16.8" y="11.5" width="8.2" height="15.5" rx="2.4" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/>
        <line x1="19.5" y1="13.5" x2="19.5" y2="25.5" stroke="#92400e" stroke-width="1"/>
        <line x1="22.3" y1="13.5" x2="22.3" y2="25.5" stroke="#92400e" stroke-width="1"/>
        <ellipse cx="20.9" cy="12.3" rx="3.9" ry="1.7" fill="#fef08a" stroke="#92400e" stroke-width="1.2"/>
      </g>
    `,
    // 12. Ribosom — two stacked subunits (only used where mapping is verified)
    ribosome: `
      <ellipse cx="16" cy="20" rx="10.5" ry="6.2" fill="#8b5cf6" stroke="#4c1d95" stroke-width="1.7"/>
      <ellipse cx="16" cy="12.2" rx="7.6" ry="4.6" fill="#c4b5fd" stroke="#5b21b6" stroke-width="1.6"/>
    `
  };

  function getLang() {
    if (global.ArselnelI18n && typeof global.ArselnelI18n.getLang === 'function') {
      return global.ArselnelI18n.getLang() === 'en' ? 'en' : 'ms';
    }
    try {
      return global.localStorage && global.localStorage.getItem('arselnel_lang') === 'en' ? 'en' : 'ms';
    } catch (_) {
      return 'ms';
    }
  }

  function getLabel(organelleId, lang) {
    const l = lang || getLang();
    const entry = LABELS[organelleId];
    if (!entry) return l === 'en' ? 'Cell Organelle Icon' : 'Ikon Organel Sel';
    return l === 'en' ? entry.en : entry.ms;
  }

  function render(organelleId, options) {
    const opts = options || {};
    const size = Math.max(16, Math.min(48, Number(opts.size) || 24));
    const body = SVG_BODIES[organelleId] || SVG_BODIES.nucleus;
    const label = getLabel(organelleId, opts.lang);
    const cls = opts.className ? ` class="${opts.className}"` : ' class="ars-org-svg"';
    const a11y = opts.decorative
      ? 'aria-hidden="true" focusable="false"'
      : `role="img" aria-label="${label}"`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}"${cls} data-org-icon="${organelleId || 'nucleus'}" ${a11y} style="display:inline-block;flex-shrink:0;vertical-align:middle;">${body}</svg>`;
  }

  function getIds() {
    return Object.keys(SVG_BODIES);
  }

  global.ArselnelOrganelleIcons = {
    render,
    getLabel,
    getIds,
    hasIcon: (id) => !!SVG_BODIES[id]
  };
})(window);
