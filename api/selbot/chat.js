/**
 * ARSelNel Immersive (feature/immersive-cell) — SelBot AI Endpoint (Fail-Closed Safe Demo Mode)
 *
 * Cloud AI providers (Gemini/OpenAI/Groq) and Production Supabase are strictly disabled
 * in Experimental Preview to guarantee zero production DB access and zero API token cost.
 */

'use strict';

function sendJSON(res, statusCode, data) {
  if (typeof res.status === 'function') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.status(statusCode).json(data);
  }
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 256 * 1024) req.destroy();
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (_) { resolve({}); }
    });
  });
}

module.exports = async function handleSelBotRequest(req, res) {
  if (req.method === 'OPTIONS') {
    return sendJSON(res, 204, {});
  }

  if (req.method === 'GET') {
    return sendJSON(res, 200, {
      ok: true,
      status: 'demo',
      demoMode: true,
      experimentalPreview: true,
      cloudAiDisabled: true,
      productionBlocked: true,
      provider: 'Safe Demo Mode (Offline)',
      message: 'SelBot Cloud AI dinyahaktifkan dalam versi eksperimen (Safe Demo Mode).'
    });
  }

  if (req.method === 'POST') {
    const body = await parseBody(req);
    const lang = (body.lang || body.language || 'ms').toLowerCase().startsWith('en') ? 'en' : 'ms';
    const reply = lang === 'en'
      ? 'SelBot Cloud AI is disabled in ARSelNel Immersive Experimental Preview (Safe Demo Mode). No data is sent to the main system or external AI servers. You can still test all AR, 3D CellQuest, Virtual 3D Exploration Lab, Notes, and Quiz features locally.'
      : 'SelBot AI awan dinyahaktifkan dalam ARSelNel Immersive Experimental Preview (Mod Demo Selamat). Tiada data dihantar ke sistem utama atau pelayan AI luar. Anda masih boleh menguji semua fungsi AR, CellQuest 3D, Makmal Eksplorasi 3D Maya, Nota dan Kuiz secara tempatan.';

    return sendJSON(res, 200, {
      ok: true,
      demoMode: true,
      experimentalPreview: true,
      cloudAiDisabled: true,
      provider: 'Safe Demo Mode (Offline)',
      reply,
      answer: reply
    });
  }

  return sendJSON(res, 405, { error: 'Method not allowed' });
};
