/**
 * ARSelNel Immersive (feature/immersive-cell) — Admin API (Fail-Closed Preview Isolation)
 *
 * Production Admin User Management is strictly disabled in Experimental Preview.
 * Zero production Supabase URLs, zero keys, zero writes.
 */

'use strict';

const { getStagingSupabaseConfig } = require('../_preview-guard');

function sendJSON(res, statusCode, data) {
  if (typeof res.status === 'function') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.status(statusCode).json(data);
  }
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

module.exports = async function handleAdminUsersRequest(req, res) {
  if (req.method === 'OPTIONS') {
    return sendJSON(res, 204, {});
  }

  const cfg = getStagingSupabaseConfig();
  return sendJSON(res, 403, {
    success: false,
    blocked: true,
    demoMode: true,
    experimentalPreview: true,
    stagingConfigured: cfg.allowed,
    error: 'Admin production API is disabled in ARSelNel Immersive Experimental Preview (Safe Demo Mode).'
  });
};
