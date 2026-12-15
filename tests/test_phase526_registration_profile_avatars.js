/**
 * ARSelNel Phase 5.2.6 — Flexible Student Registration, Profile & Avatar Modernisation Suite
 * Verifies:
 *   TC01: All 8 original SVG avatars exist, lightweight (<6KB), valid SVG, plus legacy compatibility
 *   TC02: Intelligent default avatar assignment (Male->male-1, Female->female-1, null->legacy)
 *   TC03: Flexible custom class validation & XSS/length guards
 *   TC04: Registration page (BM & EN) — free-text class, fixed Form 1, required unselected gender, 0 mixed language
 *   TC05: Existing account without gender preserves legacy avatar & works seamlessly on Profile & Settings
 *   TC06: Editing class & gender in Settings persists & syncs to Profile, Sidebar & Topbar (sidebar 264px/46px intact)
 *   TC07: Google OAuth new-user completion (existing untouched) + additive nullable SQL proposal safety
 *   TC08: Desktop (1366x768) & Mobile (390x844) 0px overflow & zero JS runtime errors + screenshots
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
const { spawn } = require('child_process');

const ROOT = process.cwd();
const ART = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.woff2': 'font/woff2'
};

let passed = 0, failed = 0;
function assert(cond, label, detail = '') {
  if (cond) { passed++; console.log(`  PASS: ${label}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.error(`  FAIL: ${label}${detail ? ' — ' + detail : ''}`); }
}

async function run() {
  console.log('\n=== PHASE 5.2.6: Flexible Registration, Profile & Avatar Modernisation ===');

  // Load ArselnelAvatars in VM
  const avSb = { window: null };
  avSb.window = avSb;
  vm.createContext(avSb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/arselnel-avatars.js'), 'utf8'), avSb);
  const Av = avSb.window.ArselnelAvatars;

  // TC01: 8 original SVG avatars exist, valid, lightweight
  const avatarFiles = [
    'assets/avatars/avatar-male-1.svg', 'assets/avatars/avatar-male-2.svg',
    'assets/avatars/avatar-male-3.svg', 'assets/avatars/avatar-male-4.svg',
    'assets/avatars/avatar-female-1.svg', 'assets/avatars/avatar-female-2.svg',
    'assets/avatars/avatar-female-3.svg', 'assets/avatars/avatar-female-4.svg'
  ];
  const sizes = avatarFiles.map((f) => {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) return -1;
    const content = fs.readFileSync(p, 'utf8');
    if (!content.includes('<svg') || !content.includes('</svg>')) return -2;
    return Buffer.byteLength(content, 'utf8');
  });
  const allValidAvatars = sizes.every((s) => s > 500 && s < 6144) &&
    Av.MODERN_AVATARS.every((a) => Av.isValidAvatar(a.path)) &&
    Av.LEGACY_AVATARS.every((p) => Av.isValidAvatar(p)) &&
    Av.isValidAvatar('https://lh3.googleusercontent.com/photo.jpg') &&
    Av.isValidAvatar('data:image/jpeg;base64,/9j/4AAQ');
  assert(allValidAvatars, 'TC01: All 8 original SVG avatars exist (<6KB each), valid SVG & preserve legacy/upload compatibility', JSON.stringify({ count: sizes.length, maxBytes: Math.max(...sizes) }));

  // TC02: Intelligent default avatar assignment (never infers gender)
  const defM = Av.getDefaultAvatarForGender('male');
  const defF = Av.getDefaultAvatarForGender('female');
  const defNull = Av.getDefaultAvatarForGender(null);
  assert(
    defM === '../assets/avatars/avatar-male-1.svg' &&
    defF === '../assets/avatars/avatar-female-1.svg' &&
    defNull === '../assets/home/avatar.svg',
    'TC02: Default avatar assignment maps male->male-1, female->female-1, null->legacy without inferring gender',
    JSON.stringify({ defM, defF, defNull })
  );

  // TC03: Flexible custom class validation
  const validClasses = ['1 Amanah', '1 Bestari', '1 Cemerlang', '1 STEM', '1 Al-Farabi', '1 Sains (KSSM) / A'];
  const invalidClasses = ['', ' ', 'A', 'A'.repeat(45), '<script>alert(1)</script>'];
  const clsOk = validClasses.every((c) => Av.validateClassName(c).ok) &&
    invalidClasses.every((c) => !Av.validateClassName(c).ok) &&
    Av.validateClassName('  1   Bestari  ').value === '1 Bestari';
  assert(clsOk, 'TC03: Free-text class validator accepts real school class names & rejects invalid/XSS/overlong inputs');

  // TC07 (Static): Google OAuth & Additive SQL Proposal check
  const cbHtml = fs.readFileSync(path.join(ROOT, 'auth/callback.html'), 'utf8');
  const sqlPath = path.join(ROOT, 'supabase/proposals/202612150003_student_gender_profile_NOT_EXECUTED.sql');
  const sql = fs.existsSync(sqlPath) ? fs.readFileSync(sqlPath, 'utf8') : '';
  const ffSrc = fs.readFileSync(path.join(ROOT, 'assets/js/arselnel-feature-flags.js'), 'utf8');
  assert(
    cbHtml.includes('google-complete-form') &&
    cbHtml.includes('if (existingProfile || isAdmin)') &&
    sql.includes('ADD COLUMN IF NOT EXISTS gender TEXT') &&
    sql.includes("gender IS NULL OR gender IN ('male', 'female')") &&
    !sql.includes('UPDATE public.profiles SET gender') &&
    /dailyStreak:\s*\{\s*defaultValue:\s*false/.test(ffSrc),
    'TC07: Google OAuth skips existing users, SQL proposal is additive/nullable (zero backfill) & dailyStreak remains OFF'
  );

  // Browser verification via Headless Chrome CDP
  const srv = http.createServer((req, res) => {
    const u = (req.url || '/').split('?')[0];
    if (u === '/__avatar_gallery__') {
      const cards = Av.MODERN_AVATARS.map((a) => `
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:16px;text-align:center;box-shadow:0 6px 18px rgba(15,23,42,.06);">
          <img src="${a.path.replace('../', '/')}" style="width:120px;height:120px;border-radius:50%;display:block;margin:0 auto 10px;"/>
          <div style="font:700 13px/1.3 Inter,sans-serif;color:#0f172a;">${a.ms}</div>
          <div style="font:500 11px/1.3 Inter,sans-serif;color:#64748b;margin-top:2px;">${a.en}</div>
        </div>`).join('');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html><html><body style="margin:0;padding:28px;background:#f0f9ff;font-family:Inter,sans-serif;">
        <h1 style="margin:0 0 6px;font:800 22px/1.2 sans-serif;color:#0f172a;">ARSelNel Phase 5.2.6 — 8 Modern Form 1 Student Avatars</h1>
        <p style="margin:0 0 20px;font:500 13px/1.4 sans-serif;color:#475569;">4 Male &amp; 4 Female Original Lightweight SVG Illustrations</p>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:18px;max-width:920px;">${cards}</div>
      </body></html>`);
      return;
    }
    let fp = path.join(ROOT, u === '/' ? 'halaman_utama/code.html' : u);
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    if (!fs.existsSync(fp)) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });

  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const profDir = path.join(ROOT, '.tmp_p526_test');
  fs.mkdirSync(profDir, { recursive: true });
  const cp = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=9239', `--user-data-dir=${profDir}`, 'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:9239/json/list')).json();
      const pg = list.find((t) => t.type === 'page');
      if (pg) { wsUrl = pg.webSocketDebuggerUrl; break; }
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 200));
  }
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => { ws.onopen = r; });
  let cid = 0; const pend = new Map();
  const appErrors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') {
      const txt = m.params?.exceptionDetails?.exception?.description || m.params?.exceptionDetails?.text || '';
      if (txt && !/supabase|fetch|Failed to fetch|net::/i.test(txt)) appErrors.push(txt);
    }
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  };
  const send = (method, params = {}) => new Promise((res) => { const id = ++cid; pend.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
  const shot = async (name) => {
    if (!fs.existsSync(ART)) return;
    const r = await send('Page.captureScreenshot', { format: 'png' });
    if (r.result?.data) fs.writeFileSync(path.join(ART, name), Buffer.from(r.result.data, 'base64'));
  };

  try {
    await send('Page.enable');
    await send('Runtime.enable');

    // 1. Avatar Gallery Screenshot
    await send('Emulation.setDeviceMetricsOverride', { width: 980, height: 520, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/__avatar_gallery__` });
    await new Promise((r) => setTimeout(r, 600));
    await shot('phase526_avatar_gallery.png');

    // 2. TC04: Registration Page (BM & EN, zero mixed language, free-text class, unselected gender)
    await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 820, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/auth/register.html` });
    await new Promise((r) => setTimeout(r, 1200));
    await ev(`window.ArselnelI18n && ArselnelI18n.setLang('ms');`);
    await new Promise((r) => setTimeout(r, 250));
    await shot('phase526_register_after_bm.png');

    await ev(`window.ArselnelI18n && ArselnelI18n.setLang('en');`);
    await new Promise((r) => setTimeout(r, 300));
    await shot('phase526_register_after_en.png');

    const regCheck = await ev(`(() => {
      const gradeEl = document.getElementById('reg-grade');
      const radios = [...document.querySelectorAll('input[name="reg-gender"]')];
      const anyChecked = radios.some(r => r.checked);
      const regText = document.getElementById('register-box')?.innerText || '';
      const hasMixedBM = /Nama Penuh|Alamat E-mel|Tingkatan & Kelas|Kata Laluan|Daftar Akaun|Teruskan dengan Google/i.test(regText);
      return {
        isTextInput: gradeEl && gradeEl.tagName === 'INPUT' && gradeEl.type === 'text',
        genderCount: radios.length,
        anyPreselected: anyChecked,
        hasForm1Badge: /Form 1 \\(Fixed\\)/i.test(regText),
        hasMaleFemale: /Male/i.test(regText) && /Female/i.test(regText),
        zeroMixedBMInEN: !hasMixedBM,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1
      };
    })()`);
    assert(
      regCheck.isTextInput && regCheck.genderCount === 2 && !regCheck.anyPreselected &&
      regCheck.hasForm1Badge && regCheck.hasMaleFemale && regCheck.zeroMixedBMInEN && !regCheck.overflow,
      'TC04: Registration uses free-text class, fixed Form 1, required unselected gender & 100% consistent EN/BM',
      JSON.stringify(regCheck)
    );

    // 3. TC05: Existing legacy account without gender (preserves legacy avatar, works on Profile & Settings)
    await ev(`localStorage.setItem('arselnel_current_user', JSON.stringify({ id:'legacy-1', name:'Farah Legacy', nickname:'Farah', email:'farah@test.local', role:'student', grade:'Tingkatan 1 Al-Farabi', avatar:'../assets/home/avatar_rec2.svg', authProvider:'local' })); window.ArselnelI18n && ArselnelI18n.setLang('ms');`);
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/profil/code.html` });
    await new Promise((r) => setTimeout(r, 1100));
    const legacyCheck = await ev(`(() => ({
      avatarPreserved: document.getElementById('profile-avatar-preview')?.getAttribute('src') === '../assets/home/avatar_rec2.svg',
      classPreserved: document.getElementById('profile-class')?.value === 'Tingkatan 1 Al-Farabi',
      genderNotSet: /Belum dinyatakan/i.test(document.getElementById('profile-gender-field')?.value || ''),
      avatarChoices: document.querySelectorAll('input[name="avatar"]').length,
      hasSettingsLink: Boolean(document.getElementById('profile-edit-settings-link'))
    }))()`);
    assert(
      legacyCheck.avatarPreserved && legacyCheck.classPreserved && legacyCheck.genderNotSet &&
      legacyCheck.avatarChoices === 8 && legacyCheck.hasSettingsLink,
      'TC05: Existing account without gender preserves legacy avatar/class, shows 8 new avatars & links to Settings',
      JSON.stringify(legacyCheck)
    );

    // 4. TC06: Edit class & gender in Settings -> persists & syncs to Profile + Sidebar intact
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/tetapan/code.html` });
    await new Promise((r) => setTimeout(r, 1100));
    await ev(`(() => {
      document.querySelector('.ars-tour-close, .tour-close-btn, [data-tour-skip]')?.click();
      document.querySelectorAll('.ars-tour-overlay, .ars-tour-popover, .ars-tour-backdrop').forEach(el => el.remove());
      document.getElementById('setting-class-name').value = '1 Amanah';
      document.getElementById('setting-gender-female').checked = true;
      document.getElementById('settings-account-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      window.scrollTo(0, 0);
    })()`);
    await new Promise((r) => setTimeout(r, 400));
    await shot('phase526_settings_updated.png');

    await send('Page.navigate', { url: `http://127.0.0.1:${port}/profil/code.html` });
    await new Promise((r) => setTimeout(r, 1100));
    // Click Default Avatar -> should now pick female-1 because gender='female' was saved!
    await ev(`(() => {
      document.querySelector('.ars-tour-close, .tour-close-btn, [data-tour-skip]')?.click();
      document.querySelectorAll('.ars-tour-overlay, .ars-tour-popover, .ars-tour-backdrop').forEach(el => el.remove());
      document.getElementById('avatar-reset').click();
      document.getElementById('profile-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      window.scrollTo(0, 0);
    })()`);
    await new Promise((r) => setTimeout(r, 400));
    await shot('phase526_profile_updated.png');

    const syncCheck = await ev(`(() => {
      const saved = JSON.parse(localStorage.getItem('arselnel_current_user') || '{}');
      return {
        classSynced: document.getElementById('profile-class')?.value === '1 Amanah' && saved.grade === '1 Amanah',
        genderSynced: document.getElementById('profile-gender-field')?.value === 'Perempuan' && saved.gender === 'female',
        defaultAvatarFemale: saved.avatar === '../assets/avatars/avatar-female-1.svg',
        sidebarAvatarSynced: (document.querySelector('.ars-side-profile img')?.getAttribute('src') || '').includes('avatar-female-1.svg'),
        sideW: Math.round(document.querySelector('.ars-sidebar')?.getBoundingClientRect().width || 0),
        navH: Math.round(document.querySelector('.ars-nav a')?.getBoundingClientRect().height || 0),
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1
      };
    })()`);
    assert(
      syncCheck.classSynced && syncCheck.genderSynced && syncCheck.defaultAvatarFemale &&
      syncCheck.sidebarAvatarSynced && syncCheck.sideW === 264 && syncCheck.navH >= 46 && !syncCheck.overflow,
      'TC06: Settings class/gender edits persist & sync to Profile/Sidebar with restored 264px/46px sidebar intact',
      JSON.stringify(syncCheck)
    );

    // 5. TC08: Mobile 390x844 zero overflow check on Register, Settings & Profile
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    let mobOk = true;
    for (const pg of ['auth/register.html', 'tetapan/code.html', 'profil/code.html']) {
      await send('Page.navigate', { url: `http://127.0.0.1:${port}/${pg}` });
      await new Promise((r) => setTimeout(r, 900));
      if (await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`)) mobOk = false;
    }
    assert(mobOk && appErrors.length === 0, 'TC08: Mobile 390x844 passes 0px overflow on Register/Settings/Profile & zero JS errors', appErrors.join(' | '));
  } finally {
    ws.close(); cp.kill(); srv.close();
    await new Promise((r) => setTimeout(r, 400));
    try { fs.rmSync(profDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log('\n========================================');
  console.log(`PHASE 5.2.6 SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('========================================');
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => { console.error('Fatal Phase 5.2.6 Error:', err); process.exit(1); });
