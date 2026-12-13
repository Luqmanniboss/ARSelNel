/**
 * ARSelNel Immersive (feature/immersive-cell) — Fail-Closed Preview Backend Isolation Guard
 *
 * Security Principle:
 *   - FAIL-CLOSED by default on this experimental branch.
 *   - NEVER reads production env vars (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`,
 *     `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `GROQ_API_KEY`)
 *     so even if Vercel Preview accidentally inherits Production secrets, they are
 *     completely ignored.
 *   - Explicitly blocks the production Supabase project ref (`kxjhlbudsiojpvzwqwva`).
 *   - Only allows a backend connection if an explicit, non-production
 *     `SUPABASE_STAGING_URL` + `SUPABASE_STAGING_ANON_KEY` pair is configured.
 *   - Otherwise enforces Safe Demo Mode (zero production reads/writes, zero cloud AI cost).
 */

'use strict';

const BLOCKED_PRODUCTION_REFS = ['kxjhlbudsiojpvzwqwva'];
const EXPERIMENTAL_BRANCH = 'feature/immersive-cell';

function isBlockedProductionUrl(urlStr) {
  if (!urlStr || typeof urlStr !== 'string') return false;
  const lower = urlStr.toLowerCase();
  return BLOCKED_PRODUCTION_REFS.some((ref) => lower.includes(ref));
}

function getStagingSupabaseConfig() {
  const stagingUrl = (process.env.SUPABASE_STAGING_URL || '').trim();
  const stagingAnonKey = (process.env.SUPABASE_STAGING_ANON_KEY || '').trim();

  if (!stagingUrl || !stagingAnonKey) {
    return {
      allowed: false,
      demoMode: true,
      experimentalPreview: true,
      branch: EXPERIMENTAL_BRANCH,
      reason: 'No dedicated Supabase Staging configured — Safe Demo Mode active (fail-closed).'
    };
  }

  if (isBlockedProductionUrl(stagingUrl)) {
    return {
      allowed: false,
      demoMode: true,
      experimentalPreview: true,
      branch: EXPERIMENTAL_BRANCH,
      reason: 'BLOCKED: Production Supabase host is forbidden in Experimental Preview.'
    };
  }

  const validUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(stagingUrl);
  const validKey = /^(sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.test(stagingAnonKey);

  if (!validUrl || !validKey) {
    return {
      allowed: false,
      demoMode: true,
      experimentalPreview: true,
      branch: EXPERIMENTAL_BRANCH,
      reason: 'Invalid staging credentials format — failing closed into Safe Demo Mode.'
    };
  }

  return {
    allowed: true,
    demoMode: false,
    staging: true,
    experimentalPreview: true,
    branch: EXPERIMENTAL_BRANCH,
    url: stagingUrl,
    publishableKey: stagingAnonKey
  };
}

module.exports = {
  BLOCKED_PRODUCTION_REFS,
  EXPERIMENTAL_BRANCH,
  isBlockedProductionUrl,
  getStagingSupabaseConfig
};
