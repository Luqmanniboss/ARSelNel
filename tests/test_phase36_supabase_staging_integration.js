/**
 * Phase 3.6 — Real Supabase Staging Integration, RLS & Private Storage Test Suite
 *
 * SAFETY LOCK:
 *   - NEVER runs against Production Supabase (kxjhlbudsiojpvzwqwva.supabase.co
 *     or any URL found in assets/js/supabase-config.js).
 *   - Requires explicit staging environment variables (SUPABASE_STAGING_URL,
 *     SUPABASE_STAGING_ANON_KEY, and staging test account credentials).
 *   - Supports loading from a local `.env.staging` file (gitignored).
 *   - Uses synthetic test records prefixed with `staging-p36-` and cleans them up
 *     at the end of the run. Never copies or touches real student PII.
 *
 * Usage:
 *   node tests/test_phase36_supabase_staging_integration.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PROD_PROJECT_REF = 'kxjhlbudsiojpvzwqwva';
const PROD_HOST_HARDCODED = `${PROD_PROJECT_REF}.supabase.co`;

// ── 1. Load optional .env.staging (without external dependencies) ───────────
function loadEnvStaging() {
  const envPath = path.join(ROOT, '.env.staging');
  if (!fs.existsSync(envPath)) return false;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
  return true;
}

// ── 2. Extract Production Host from assets/js/supabase-config.js ────────────
function detectProductionHosts() {
  const hosts = new Set([PROD_HOST_HARDCODED]);
  const cfgPath = path.join(ROOT, 'assets', 'js', 'supabase-config.js');
  if (fs.existsSync(cfgPath)) {
    const src = fs.readFileSync(cfgPath, 'utf8');
    const matches = src.match(/https:\/\/([a-z0-9-]+)\.supabase\.co/gi) || [];
    for (const m of matches) {
      try {
        hosts.add(new URL(m).hostname.toLowerCase());
      } catch (_) {}
    }
  }
  return hosts;
}

// ── 3. Production-Host Safety Lock ──────────────────────────────────────────
function enforceStagingSafetyLock() {
  const stagingUrl = (process.env.SUPABASE_STAGING_URL || '').trim();
  const stagingAnonKey = (process.env.SUPABASE_STAGING_ANON_KEY || '').trim();

  if (!stagingUrl || !stagingAnonKey) {
    console.log('\n================================================================');
    console.log('PHASE 3.6 STAGING TEST SUITE — BLOCKED (NO STAGING ENV CONFIGURED)');
    console.log('================================================================');
    console.log('Required environment variables are not set:');
    console.log('  - SUPABASE_STAGING_URL');
    console.log('  - SUPABASE_STAGING_ANON_KEY');
    console.log('Optional (for full 5-role RLS + Storage write verification):');
    console.log('  - STAGING_SUPERADMIN_EMAIL / STAGING_SUPERADMIN_PASSWORD');
    console.log('  - STAGING_ADMIN_EMAIL      / STAGING_ADMIN_PASSWORD');
    console.log('  - STAGING_TEACHER_EMAIL    / STAGING_TEACHER_PASSWORD');
    console.log('  - STAGING_STUDENT_EMAIL    / STAGING_STUDENT_PASSWORD');
    console.log('\nSafety Lock Status: ACTIVE (Production host blocked: ' + PROD_HOST_HARDCODED + ')');
    console.log('Create a separate Free Tier Supabase staging project, place credentials');
    console.log('in `.env.staging` (gitignored), apply the SQL proposal in Staging SQL Editor,');
    console.log('and re-run: node tests/test_phase36_supabase_staging_integration.js');
    console.log('================================================================\n');
    process.exit(2); // Distinct non-zero exit code for "blocked: missing staging env"
  }

  let parsed;
  try {
    parsed = new URL(stagingUrl);
  } catch (err) {
    console.error('FATAL SAFETY LOCK: SUPABASE_STAGING_URL is not a valid URL.');
    process.exit(1);
  }

  const host = parsed.hostname.toLowerCase();
  const prodHosts = detectProductionHosts();

  if (
    prodHosts.has(host) ||
    host.includes(PROD_PROJECT_REF) ||
    stagingUrl.toLowerCase().includes(PROD_PROJECT_REF)
  ) {
    console.error('\n================================================================');
    console.error('FATAL SAFETY LOCK TRIGGERED — PRODUCTION HOST DETECTED!');
    console.error(`Refusing to execute staging tests against: ${host}`);
    console.error('Production Supabase must NEVER be targeted by staging tests.');
    console.error('================================================================\n');
    process.exit(99);
  }

  if (parsed.protocol !== 'https:' && host !== 'localhost' && host !== '127.0.0.1') {
    console.error('FATAL SAFETY LOCK: SUPABASE_STAGING_URL must use HTTPS (or local Supabase).');
    process.exit(1);
  }

  return {
    stagingUrl: stagingUrl.replace(/\/+$/, ''),
    stagingAnonKey
  };
}

// ── 4. Lightweight Supabase REST / Auth / Storage Helpers ───────────────────
async function sbFetch(baseUrl, apiKey, endpoint, { method = 'GET', token = null, headers = {}, body = undefined } = {}) {
  const finalHeaders = {
    apikey: apiKey,
    Authorization: `Bearer ${token || apiKey}`,
    ...headers
  };
  let payload = body;
  if (body && typeof body === 'object' && !(body instanceof Uint8Array) && !(body instanceof Buffer)) {
    finalHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers: finalHeaders,
    body: payload
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch (_) {}
  return { status: res.status, ok: res.ok, json, text, headers: res.headers };
}

async function signInUser(baseUrl, apiKey, email, password) {
  if (!email || !password) return null;
  const res = await sbFetch(baseUrl, apiKey, '/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email, password }
  });
  if (!res.ok || !res.json || !res.json.access_token) {
    throw new Error(`Auth failed for ${email}: HTTP ${res.status}`);
  }
  return {
    email,
    accessToken: res.json.access_token,
    userId: res.json.user && res.json.user.id
  };
}

// Minimal valid 1-page PDF buffer (%PDF-1.4 header)
function makeSyntheticPdfBytes(label = 'Phase 3.6 Staging Draft Test') {
  const content = [
    '%PDF-1.4',
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] >> endobj',
    `% ${label}`,
    'trailer << /Root 1 0 R >>',
    '%%EOF'
  ].join('\n');
  return Buffer.from(content, 'utf8');
}

// ── 5. Test Runner ──────────────────────────────────────────────────────────
const results = [];
function record(name, passed, detail = '') {
  results.push({ name, passed, detail });
  console.log(`${passed ? 'PASS' : 'FAIL'} | ${name}${detail ? ' — ' + detail : ''}`);
}

async function main() {
  const loadedFile = loadEnvStaging();
  const { stagingUrl, stagingAnonKey } = enforceStagingSafetyLock();

  console.log('\n================================================================');
  console.log('PHASE 3.6 REAL SUPABASE STAGING INTEGRATION TEST SUITE');
  console.log('================================================================');
  console.log(`Target Host : ${new URL(stagingUrl).hostname} (Safety Lock: PASSED)`);
  console.log(`Env Source  : ${loadedFile ? '.env.staging + process.env' : 'process.env'}`);
  console.log('----------------------------------------------------------------\n');

  // Sign in available synthetic role accounts
  const roles = {
    superadmin: await signInUser(stagingUrl, stagingAnonKey, process.env.STAGING_SUPERADMIN_EMAIL, process.env.STAGING_SUPERADMIN_PASSWORD).catch((e) => ({ error: e.message })),
    admin: await signInUser(stagingUrl, stagingAnonKey, process.env.STAGING_ADMIN_EMAIL, process.env.STAGING_ADMIN_PASSWORD).catch((e) => ({ error: e.message })),
    teacher: await signInUser(stagingUrl, stagingAnonKey, process.env.STAGING_TEACHER_EMAIL, process.env.STAGING_TEACHER_PASSWORD).catch((e) => ({ error: e.message })),
    student: await signInUser(stagingUrl, stagingAnonKey, process.env.STAGING_STUDENT_EMAIL, process.env.STAGING_STUDENT_PASSWORD).catch((e) => ({ error: e.message }))
  };

  const writerToken =
    (roles.admin && roles.admin.accessToken) ||
    (roles.superadmin && roles.superadmin.accessToken) ||
    (roles.teacher && roles.teacher.accessToken) ||
    null;

  // TEST 1: Migration table `public.cms_content_translations` exists & reachable
  const t1 = await sbFetch(stagingUrl, stagingAnonKey, '/rest/v1/cms_content_translations?select=id,content_type,content_id,status&limit=1');
  record(
    'T1: cms_content_translations table deployed & reachable',
    t1.status === 200,
    `HTTP ${t1.status}`
  );

  // TEST 2: Anon cannot INSERT into cms_content_translations (RLS enforced)
  const testContentId = `staging-p36-note-${Date.now()}`;
  const t2 = await sbFetch(stagingUrl, stagingAnonKey, '/rest/v1/cms_content_translations', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: {
      content_type: 'note',
      content_id: testContentId,
      lang: 'en',
      status: 'draft',
      title: 'Unauthorized Anon Draft'
    }
  });
  record(
    'T2: Anon INSERT into cms_content_translations blocked by RLS',
    !t2.ok && (t2.status === 401 || t2.status === 403),
    `HTTP ${t2.status}`
  );

  // TEST 3: Student cannot INSERT into cms_content_translations (RLS enforced)
  if (roles.student && roles.student.accessToken) {
    const t3 = await sbFetch(stagingUrl, stagingAnonKey, '/rest/v1/cms_content_translations', {
      method: 'POST',
      token: roles.student.accessToken,
      headers: { Prefer: 'return=representation' },
      body: {
        content_type: 'note',
        content_id: testContentId,
        lang: 'en',
        status: 'draft',
        title: 'Unauthorized Student Draft'
      }
    });
    record(
      'T3: Student INSERT into cms_content_translations blocked by RLS',
      !t3.ok && (t3.status === 401 || t3.status === 403),
      `HTTP ${t3.status}`
    );
  } else {
    record('T3: Student INSERT blocked by RLS', false, 'Skipped — set STAGING_STUDENT_EMAIL/PASSWORD');
  }

  // TEST 4: Admin/Teacher INSERT draft EN -> Student & Anon CANNOT read draft -> Persistence across fresh session
  if (writerToken) {
    const insertDraft = await sbFetch(stagingUrl, stagingAnonKey, '/rest/v1/cms_content_translations', {
      method: 'POST',
      token: writerToken,
      headers: { Prefer: 'return=representation' },
      body: {
        content_type: 'note',
        content_id: testContentId,
        lang: 'en',
        status: 'draft',
        title: 'Staging Secret EN Draft',
        description: 'Must NEVER leak to student or anon.'
      }
    });
    record(
      'T4a: Admin/Teacher INSERT EN draft into cms_content_translations',
      insertDraft.ok && Array.isArray(insertDraft.json) && insertDraft.json.length === 1,
      `HTTP ${insertDraft.status}`
    );

    const anonReadDraft = await sbFetch(
      stagingUrl,
      stagingAnonKey,
      `/rest/v1/cms_content_translations?content_id=eq.${encodeURIComponent(testContentId)}&select=*`
    );
    record(
      'T4b: Anon SELECT returns 0 rows for EN draft',
      anonReadDraft.ok && Array.isArray(anonReadDraft.json) && anonReadDraft.json.length === 0,
      `rows=${Array.isArray(anonReadDraft.json) ? anonReadDraft.json.length : 'err'}`
    );

    if (roles.student && roles.student.accessToken) {
      const stuReadDraft = await sbFetch(
        stagingUrl,
        stagingAnonKey,
        `/rest/v1/cms_content_translations?content_id=eq.${encodeURIComponent(testContentId)}&select=*`,
        { token: roles.student.accessToken }
      );
      record(
        'T4c: Student SELECT returns 0 rows for EN draft',
        stuReadDraft.ok && Array.isArray(stuReadDraft.json) && stuReadDraft.json.length === 0,
        `rows=${Array.isArray(stuReadDraft.json) ? stuReadDraft.json.length : 'err'}`
      );
    }

    // Check DB constraint: publishing empty/incomplete EN translation must fail
    const badPublish = await sbFetch(
      stagingUrl,
      stagingAnonKey,
      `/rest/v1/cms_content_translations?content_id=eq.${encodeURIComponent(testContentId)}`,
      {
        method: 'PATCH',
        token: writerToken,
        body: { status: 'published', title: '', payload: {} }
      }
    );
    record(
      'T4d: DB constraint chk_published_en_complete blocks empty published EN',
      !badPublish.ok && badPublish.status === 400,
      `HTTP ${badPublish.status}`
    );

    // TEST 5: Private Bucket `educational_media_drafts` upload, direct URL block, Signed URL preview
    const draftPdfPath = `en/notes/${testContentId}.pdf`;
    const pdfBytes = makeSyntheticPdfBytes(testContentId);
    const uploadRes = await sbFetch(
      stagingUrl,
      stagingAnonKey,
      `/storage/v1/object/educational_media_drafts/${draftPdfPath}`,
      {
        method: 'POST',
        token: writerToken,
        headers: { 'Content-Type': 'application/pdf', 'x-upsert': 'true' },
        body: pdfBytes
      }
    );
    record(
      'T5a: Admin/Teacher upload draft PDF to private bucket educational_media_drafts',
      uploadRes.ok,
      `HTTP ${uploadRes.status}`
    );

    // Direct public URL MUST be blocked
    const publicAttempt = await fetch(
      `${stagingUrl}/storage/v1/object/public/educational_media_drafts/${draftPdfPath}`
    );
    record(
      'T5b: Direct public URL to educational_media_drafts is BLOCKED',
      !publicAttempt.ok && (publicAttempt.status === 400 || publicAttempt.status === 403 || publicAttempt.status === 404),
      `HTTP ${publicAttempt.status}`
    );

    // Anon authenticated object fetch MUST be blocked
    const anonObjAttempt = await sbFetch(
      stagingUrl,
      stagingAnonKey,
      `/storage/v1/object/educational_media_drafts/${draftPdfPath}`
    );
    record(
      'T5c: Anon direct object fetch on educational_media_drafts is BLOCKED',
      !anonObjAttempt.ok,
      `HTTP ${anonObjAttempt.status}`
    );

    // Admin Signed URL (short 60s expiry) MUST succeed
    const signRes = await sbFetch(
      stagingUrl,
      stagingAnonKey,
      `/storage/v1/object/sign/educational_media_drafts/${draftPdfPath}`,
      {
        method: 'POST',
        token: writerToken,
        body: { expiresIn: 60 }
      }
    );
    const signedUrlPath = signRes.json && (signRes.json.signedURL || signRes.json.signedUrl);
    let signedFetchOk = false;
    if (signRes.ok && signedUrlPath) {
      const signedFull = signedUrlPath.startsWith('http')
        ? signedUrlPath
        : `${stagingUrl}/storage/v1${signedUrlPath}`;
      const fetchSigned = await fetch(signedFull);
      signedFetchOk = fetchSigned.ok;
    }
    record(
      'T5d: Admin Signed URL preview for draft PDF returns HTTP 200',
      Boolean(signRes.ok && signedFetchOk),
      `sign=${signRes.status}, fetchOk=${signedFetchOk}`
    );

    // Invalid MIME upload (HTML disguised in PDF bucket) MUST be rejected by bucket MIME restriction
    const badMimeRes = await sbFetch(
      stagingUrl,
      stagingAnonKey,
      `/storage/v1/object/educational_media_drafts/en/notes/${testContentId}-bad.html`,
      {
        method: 'POST',
        token: writerToken,
        headers: { 'Content-Type': 'text/html', 'x-upsert': 'true' },
        body: Buffer.from('<script>alert(1)</script>', 'utf8')
      }
    );
    record(
      'T5e: Non-PDF MIME upload to educational_media_drafts rejected',
      !badMimeRes.ok,
      `HTTP ${badMimeRes.status}`
    );

    // Cleanup synthetic staging records & files
    await sbFetch(
      stagingUrl,
      stagingAnonKey,
      `/rest/v1/cms_content_translations?content_id=eq.${encodeURIComponent(testContentId)}`,
      { method: 'DELETE', token: writerToken }
    );
    await sbFetch(
      stagingUrl,
      stagingAnonKey,
      `/storage/v1/object/educational_media_drafts`,
      { method: 'DELETE', token: writerToken, body: { prefixes: [draftPdfPath] } }
    );
  } else {
    record('T4/T5: Admin/Teacher DB + Private Storage suite', false, 'Skipped — set STAGING_ADMIN_EMAIL/PASSWORD');
  }

  // TEST 6: Audit `correct_answer` public-read exposure on cms_quizzes & cms_game_questions
  const quizAudit = await sbFetch(stagingUrl, stagingAnonKey, '/rest/v1/cms_quizzes?select=*&limit=1');
  const gameAudit = await sbFetch(stagingUrl, stagingAnonKey, '/rest/v1/cms_game_questions?select=*&limit=1');
  const quizExposes = quizAudit.ok && Array.isArray(quizAudit.json) && quizAudit.json[0] && 'correct_answer' in quizAudit.json[0];
  const gameExposes = gameAudit.ok && Array.isArray(gameAudit.json) && gameAudit.json[0] && 'correct_answer' in gameAudit.json[0];
  record(
    'T6 (AUDIT): cms_quizzes & cms_game_questions correct_answer public-read check',
    !quizExposes && !gameExposes,
    `cms_quizzes.correct_answer=${Boolean(quizExposes)}, cms_game_questions.correct_answer=${Boolean(gameExposes)}`
  );

  // Summary
  const passed = results.filter((r) => r.passed).length;
  const failed = results.length - passed;
  console.log('\n----------------------------------------------------------------');
  console.log(`STAGING INTEGRATION SUMMARY: ${passed}/${results.length} PASSED, ${failed} FAILED`);
  console.log('----------------------------------------------------------------\n');
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('Unhandled Staging Test Error:', err.message);
  process.exit(1);
});
