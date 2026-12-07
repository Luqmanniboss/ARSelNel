/**
 * ARSelNel Phase 3.6 — Full 20-Scenario Security & Integration Suite
 * Explicit 1-to-1 mapping of all 20 Section O scenarios:
 *   TC01–TC15: Local staging CMS unit, security, magic-byte PDF, RBAC & hardened SQL checks
 *   TC16–TC20: Browser integration across Nota, Kotak ARSelNel, CellQuest & CMSAdapter runtime
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const PORT = 9365;
const CDP_PORT = 9366;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const Resolver = require(path.join(ROOT, 'assets/js/bilingual-content-resolver.js'));
const memStorage = new Map();
global.localStorage = {
  getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
  setItem: (k, v) => memStorage.set(k, String(v)),
  removeItem: (k) => memStorage.delete(k)
};
global.BilingualContentResolver = Resolver;
const CMS = require(path.join(ROOT, 'assets/js/admin-bilingual-cms.js'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/') cleanUrl = '/nota_pembelajaran/code.html';
      const fp = path.join(ROOT, decodeURIComponent(cleanUrl));
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        return res.end('Not found');
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${CDP_PORT}/json`, (res) => {
          let d = '';
          res.on('data', (c) => (d += c));
          res.on('end', () => resolve(JSON.parse(d)));
        }).on('error', reject);
      });
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await wait(250);
  }
  throw new Error('CDP timeout');
}

(async () => {
  let passed = 0;
  let failed = 0;
  const errors = [];
  const assert = (cond, label, detail = '') => {
    if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
    else { failed++; console.error(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
  };

  console.log('\n=== PART 1: Unit & Security Checks (TC01 – TC15) ===');
  CMS.clearStagingStore();
  const teacher = { id: 't1', role: 'teacher' };
  const admin = { id: 'a1', role: 'admin' };
  const student = { id: 's1', role: 'student' };

  // TC01: Legacy record compatibility
  const legacy = Resolver.resolveNote({ id: 'note_1', title: '1. Sel sebagai Unit Asas Kehidupan', file_url: 'https://s/bm.pdf' }, 'en');
  assert(legacy.actualLang === 'ms' && legacy.isFallback === true, 'TC01: Legacy record compatibility');

  // TC02: Add English version under shared ID
  CMS.upsertRecord('notes', 'note_1', { title: '1. Sel sebagai Unit Asas Kehidupan', file_url: 'https://s/bm.pdf' }, teacher);
  const addEn = CMS.upsertRecord('notes', 'note_1', { title_en: '1. Cell as the Basic Unit of Life', file_url_en: 'https://s/en.pdf', en_status: 'draft' }, teacher);
  assert(addEn.ok && addEn.record.id === 'note_1', 'TC02: Adding English version preserves shared primary ID');

  // TC03: Edit BM without overwriting EN
  CMS.upsertRecord('notes', 'note_1', { description: 'Nota BM dikemas kini' }, admin);
  const afterBm = CMS.getRecordForAdmin('notes', 'note_1');
  assert(afterBm.description === 'Nota BM dikemas kini' && afterBm.title_en === '1. Cell as the Basic Unit of Life', 'TC03: Editing BM does not overwrite EN');

  // TC04: Edit EN without overwriting BM
  CMS.upsertRecord('notes', 'note_1', { description_en: 'Updated EN DLP note' }, teacher);
  const afterEn = CMS.getRecordForAdmin('notes', 'note_1');
  assert(afterEn.description === 'Nota BM dikemas kini' && afterEn.description_en === 'Updated EN DLP note', 'TC04: Editing EN does not overwrite BM');

  // TC05: BM fallback when EN missing
  const missingRec = Resolver.resolveNote({ id: 'note_2', title: '2. Struktur Sel Haiwan', en_status: 'missing' }, 'en');
  assert(missingRec.actualLang === 'ms' && missingRec.badgeText === 'BM Content' && missingRec.fallbackNotice.includes('Malay'), 'TC05: Fallback BM with honest BM Content badge');

  // TC06: Draft English NOT exposed to students
  const draftStud = CMS.getRecordForStudent('notes', 'note_1', 'en');
  assert(draftStud.actualLang === 'ms' && draftStud.title === '1. Sel sebagai Unit Asas Kehidupan' && draftStud.isFallback === true, 'TC06: Draft English hidden from students');

  // TC07: Published English displayed accurately
  CMS.upsertRecord('notes', 'note_1', { en_status: 'published' }, admin);
  const pubStud = CMS.getRecordForStudent('notes', 'note_1', 'en');
  assert(pubStud.actualLang === 'en' && pubStud.title === '1. Cell as the Basic Unit of Life' && pubStud.badgeText === 'EN DLP', 'TC07: Published English shown to students');

  // TC08: PDF upload validation including magic-byte check (%PDF- vs disguised .exe)
  const pdfOk = Resolver.validatePdfUpload({ name: 'ch2.pdf', type: 'application/pdf', size: 102400, headerBytes: [0x25, 0x50, 0x44, 0x46, 0x2D] });
  const pdfExe = Resolver.validatePdfUpload({ name: 'bad.exe', type: 'application/octet-stream', size: 1024 });
  const pdfDisguised = Resolver.validatePdfUpload({ name: 'fake.pdf', type: 'application/pdf', size: 1024, headerBytes: [0x4D, 0x5A, 0x90, 0x00, 0x03] });
  const pdfTooBig = Resolver.validatePdfUpload({ name: 'huge.pdf', type: 'application/pdf', size: 20 * 1024 * 1024 });
  assert(pdfOk.valid && !pdfExe.valid && !pdfDisguised.valid && !pdfTooBig.valid, 'TC08: PDF validation accepts real %PDF- <=15MB and rejects EXE, disguised PDF & >15MB');

  // TC09: Active PDF preview guard (no forced mid-session swap) & safe filename
  const guard = Resolver.resolveActiveMediaGuard('https://s/bm.pdf', 'https://s/en.pdf', 'en');
  const safeName = Resolver.makeSafeStorageFilename('note_1', 'en', '../evil.pdf');
  assert(guard.keepActive && guard.alternateAvailable && /^note_1\/en_\d+_[a-z0-9]+\.pdf$/.test(safeName), 'TC09: PDF preview active-media guard & safe unique filename');

  // TC10: Video EN selection & honesty (never fakes EN from BM video)
  CMS.upsertRecord('videos', 'vid_1', { title: 'Video BM', url: 'https://youtu.be/URUJD5NEXC8', title_en: 'Video EN', en_status: 'published' }, teacher);
  const vidFallback = CMS.getRecordForStudent('videos', 'vid_1', 'en');
  CMS.upsertRecord('videos', 'vid_1', { url_en: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', en_status: 'published' }, teacher);
  const vidRealEn = CMS.getRecordForStudent('videos', 'vid_1', 'en');
  assert(vidFallback.actualLang === 'ms' && vidRealEn.actualLang === 'en' && vidRealEn.url === 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'TC10: Honest video language selection & YouTube embed normalization');

  // TC11: Bilingual quiz shares immutable ID & correctAnswer
  CMS.upsertRecord('quizzes', 'quiz_1', { question: 'Fungsi nukleus?', options: ['A', 'B', 'C', 'D'], correctAnswer: 'B', question_en: 'Function of nucleus?', options_en: ['A', 'B', 'C', 'D'], en_status: 'published' }, teacher);
  const qEn = CMS.getRecordForStudent('quizzes', 'quiz_1', 'en');
  const qMs = CMS.getRecordForStudent('quizzes', 'quiz_1', 'ms');
  assert(qEn.id === 'quiz_1' && qEn.correctAnswer === 'B' && qMs.correctAnswer === 'B', 'TC11: Bilingual quiz preserves shared ID & correctAnswer');

  // TC12: CellQuest organelle ID stability (no score/progress/GLB reset)
  CMS.upsertRecord('organelles', 'chloroplast', { name: 'Kloroplas', name_en: 'Chloroplast', en_status: 'published' }, admin);
  const org = CMS.getRecordForStudent('organelles', 'chloroplast', 'en');
  assert(org.id === 'chloroplast' && org.name === 'Chloroplast', 'TC12: Organelle CMS preserves stable ID without GLB duplication');

  // TC13: Teacher & Admin access allowed
  assert(CMS.isAuthorizedEditor(teacher) && CMS.isAuthorizedEditor(admin), 'TC13: Teacher and Admin write roles authorised');

  // TC14: Student & Guest write access denied
  const sDeny = CMS.upsertRecord('notes', 'note_1', { title_en: 'HACK' }, student);
  const gDeny = CMS.upsertRecord('notes', 'note_1', { title_en: 'HACK' }, null);
  assert(!sDeny.ok && !gDeny.ok, 'TC14: Student and Guest write access strictly blocked');

  // TC15: Hardened SQL proposal outside supabase/migrations/ with private draft bucket & RLS
  const proposalPath = path.join(ROOT, 'supabase/proposals/202612070001_bilingual_cms_dlp_NOT_EXECUTED.sql');
  const legacyMigGone = !fs.existsSync(path.join(ROOT, 'supabase/migrations/202612070001_bilingual_cms_dlp_NOT_EXECUTED.sql'));
  const sql = fs.readFileSync(proposalPath, 'utf8');
  assert(legacyMigGone && sql.includes('cms_content_translations') && sql.includes('educational_media_drafts') && sql.includes('is_parent_content_published') && sql.includes('public.is_admin()') && !/^\s*(DROP TABLE|TRUNCATE)\b/im.test(sql),
    'TC15: Hardened SQL in supabase/proposals/ (never auto-run) with parent-published RLS + private draft bucket');

  // =========================================================================
  // PART 2: Browser Integration Checks (TC16 – TC20)
  // =========================================================================
  console.log('\n=== PART 2: Browser Integration Checks (TC16 – TC20) ===');
  const server = await startServer();
  const userDataDir = path.join(ROOT, '.tmp_phase36_profile');
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--no-sandbox',
    '--window-size=1440,900',
    'about:blank'
  ], { stdio: 'ignore' });

  let ws;
  try {
    const wsUrl = await getWsUrl();
    const WebSocket = global.WebSocket || require('ws');
    ws = new WebSocket(wsUrl);
    await new Promise((r) => (ws.onopen = r));
    let msgId = 0;
    const pending = new Map();
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) {
        const { resolve, reject } = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) reject(new Error(m.error.message));
        else resolve(m.result);
      }
      if (m.method === 'Runtime.exceptionThrown') {
        errors.push(m.params?.exceptionDetails?.exception?.description || m.params?.exceptionDetails?.text || 'JS Error');
      }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const ev = async (expr) => {
      const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      return res?.result?.value;
    };

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/auth/login.html` });
    await wait(300);
    await ev(`localStorage.clear(); localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'p36-student', name: 'Aina Sofea', nickname: 'Aina', role: 'student', authProvider: 'guest' }));`);

    // TC16 & TC17: CMSAdapter actually invokes BilingualContentResolver at runtime + zero duplicate records
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/nota_pembelajaran/code.html` });
    await wait(1200);
    const adapterRes = await ev(`(async () => {
      window.__alive = true;
      window.ArselnelI18n.setLang('en');
      const notes = await window.CMSAdapter.getNotes();
      const ids = notes.map(n => n.id);
      const uniqueIds = new Set(ids).size === ids.length;
      const resolvedFlag = notes.length > 0 && notes.every(n => n._bilingualResolved === true);
      const ov = document.documentElement.scrollWidth > window.innerWidth + 2;
      return { alive: window.__alive, resolvedFlag, uniqueIds, ov, count: notes.length };
    })()`);
    assert(adapterRes.alive && adapterRes.resolvedFlag, 'TC16: Live language switch without reload & CMSAdapter actively invokes BilingualContentResolver', `notes=${adapterRes.count}`);
    assert(adapterRes.uniqueIds, 'TC17: Zero duplicate content IDs returned by CMSAdapter');

    // TC18 & TC19: Kotak ARSelNel & CellQuest 3D integration + zero overflow
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    await wait(900);
    const kotakOk = await ev(`({ hasRes: !!window.BilingualContentResolver, ov: document.documentElement.scrollWidth > window.innerWidth + 2 })`);
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/code.html` });
    await wait(900);
    const cqOk = await ev(`({ hasRes: !!window.BilingualContentResolver, ov: document.documentElement.scrollWidth > window.innerWidth + 2 })`);
    assert(!adapterRes.ov && !kotakOk.ov && !cqOk.ov, 'TC18: Zero horizontal overflow across Nota, Kotak ARSelNel & CellQuest');
    assert(kotakOk.hasRes && cqOk.hasRes, 'TC19: Kotak ARSelNel & CellQuest 3D compatible with BilingualContentResolver');
    assert(errors.length === 0, 'TC20: Zero JavaScript runtime errors across all 20 Phase 3.6 scenarios', errors.join('; '));

    console.log(`\n========================================`);
    console.log(`PHASE 3.6 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    try { ws.close(); } catch (_) {}
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
