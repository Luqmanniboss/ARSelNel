/**
 * ARSelNel Phase 5.2.6 — Modern Student Avatar Catalog, Gender & Class Utilities
 * Single source of truth for registration, Google OAuth completion, profile & settings.
 */
(function (global) {
  'use strict';

  const LEGACY_AVATARS = Object.freeze([
    '../assets/home/avatar.svg',
    '../assets/home/avatar_rec1.svg',
    '../assets/home/avatar_rec2.svg',
    '../assets/home/avatar_rec3.svg'
  ]);

  const MODERN_AVATARS = Object.freeze([
    { id: 'male-1',   gender: 'male',   path: '../assets/avatars/avatar-male-1.svg',   ms: 'Saintis Muda (Lelaki)',     en: 'Young Scientist (Male)' },
    { id: 'male-2',   gender: 'male',   path: '../assets/avatars/avatar-male-2.svg',   ms: 'Peneroka Berkaca Mata',     en: 'Explorer with Glasses' },
    { id: 'male-3',   gender: 'male',   path: '../assets/avatars/avatar-male-3.svg',   ms: 'Murid Ceria (Lelaki)',      en: 'Cheerful Student (Male)' },
    { id: 'male-4',   gender: 'male',   path: '../assets/avatars/avatar-male-4.svg',   ms: 'Saintis Kasual (Lelaki)',   en: 'Casual Scientist (Male)' },
    { id: 'female-1', gender: 'female', path: '../assets/avatars/avatar-female-1.svg', ms: 'Saintis Bertudung',         en: 'Hijab Scientist' },
    { id: 'female-2', gender: 'female', path: '../assets/avatars/avatar-female-2.svg', ms: 'Murid Ceria (Perempuan)',   en: 'Cheerful Student (Female)' },
    { id: 'female-3', gender: 'female', path: '../assets/avatars/avatar-female-3.svg', ms: 'Peneroka Berkaca Mata (P)', en: 'Female Explorer (Glasses)' },
    { id: 'female-4', gender: 'female', path: '../assets/avatars/avatar-female-4.svg', ms: 'Saintis Tudung Moden',      en: 'Modern Hijab Scientist' }
  ]);

  const LEGACY_DEFAULT_AVATAR = '../assets/home/avatar.svg';
  const MALE_DEFAULT_AVATAR = '../assets/avatars/avatar-male-1.svg';
  const FEMALE_DEFAULT_AVATAR = '../assets/avatars/avatar-female-1.svg';

  const ALL_BUILT_IN_PATHS = Object.freeze([
    ...MODERN_AVATARS.map((a) => a.path),
    ...LEGACY_AVATARS
  ]);

  function normalizeGender(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const v = raw.trim().toLowerCase();
    if (v === 'male' || v === 'lelaki') return 'male';
    if (v === 'female' || v === 'perempuan') return 'female';
    return null;
  }

  function getDefaultAvatarForGender(gender) {
    const g = normalizeGender(gender);
    if (g === 'male') return MALE_DEFAULT_AVATAR;
    if (g === 'female') return FEMALE_DEFAULT_AVATAR;
    return LEGACY_DEFAULT_AVATAR;
  }

  function isValidAvatar(value) {
    if (typeof value !== 'string' || !value.trim()) return false;
    const v = value.trim();
    if (ALL_BUILT_IN_PATHS.includes(v)) return true;
    // Also accept root-relative or ./ paths to known built-in avatars
    if (/^(?:\.\.\/|\.\/|\/)?assets\/(?:avatars\/avatar-(?:male|female)-[1-4]|home\/avatar(?:_rec[1-3])?)\.svg$/i.test(v)) return true;
    if (/^https:\/\//i.test(v)) return true;
    if (/^data:image\/(png|jpeg|webp);base64,/i.test(v)) return true;
    return false;
  }

  function normalizeClassName(raw) {
    if (typeof raw !== 'string') return '';
    return raw.replace(/\s+/g, ' ').trim();
  }

  function validateClassName(raw) {
    const clean = normalizeClassName(raw);
    if (!clean || clean.length < 2) return { ok: false, reason: 'too_short', value: clean };
    if (clean.length > 40) return { ok: false, reason: 'too_long', value: clean };
    // Permit Unicode letters, digits, spaces, and standard school class punctuation (- / . ' & ( ) ,)
    if (/[<>`{}[\]\\]/.test(clean)) return { ok: false, reason: 'invalid_chars', value: clean };
    return { ok: true, value: clean };
  }

  global.ArselnelAvatars = {
    MODERN_AVATARS,
    LEGACY_AVATARS,
    LEGACY_DEFAULT_AVATAR,
    MALE_DEFAULT_AVATAR,
    FEMALE_DEFAULT_AVATAR,
    ALL_BUILT_IN_PATHS,
    normalizeGender,
    getDefaultAvatarForGender,
    isValidAvatar,
    normalizeClassName,
    validateClassName
  };
})(typeof window !== 'undefined' ? window : globalThis);
