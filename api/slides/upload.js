/**
 * ARSelNel Immersive (feature/immersive-cell) — Slide Upload API (Fail-Closed Preview Isolation)
 *
 * Production Storage uploads are strictly disabled in Experimental Preview.
 * Zero production Supabase URLs, zero keys, zero writes.
 */

'use strict';

const { getStagingSupabaseConfig } = require('../_preview-guard');

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const cfg = getStagingSupabaseConfig();
  return res.status(403).json({
    success: false,
    blocked: true,
    demoMode: true,
    experimentalPreview: true,
    stagingConfigured: cfg.allowed,
    error: 'Muat naik ke storan produksi dinyahaktifkan dalam ARSelNel Immersive Experimental Preview (Safe Demo Mode).'
  });
};
