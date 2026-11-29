/**
 * ARSELNEL QA (Phase 2.7): CellQuest Adventure Auto-Save, Resume & Two-Step Quiz Confirmation
 * Verifies genuine Page.reload recovery at Question 6, unsubmitted selection persistence,
 * two-step selection -> Hantar Jawapan confirmation, duplicate-scoring prevention,
 * Cuba Lagi retry flow, offline/background recovery, voluntary restart confirmation,
 * and mobile portrait + landscape responsive layout.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9270;
const CDP_PORT = 9370;
const ROOT_DIR = path.resolve(__dirname, '..');
const ARTIFACT_DIR = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.mind': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const fp = path.join(ROOT_DIR, reqPath === '/' ? 'index.html' : reqPath);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        if (req.method === 'HEAD') { res.end(); return; }
        fs.createReadStream(fp).pipe(res);
      } else {
        res.writeHead(404); res.end('Not Found');
      }
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function findBrowser() {
  const cands = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  return cands.find(p => fs.existsSync(p));
}

function getPages(port) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}/json`, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDP {
  constructor(wsUrl) {
    this.id = 0; this.pending = new Map();
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.error) rej(new Error(m.error.message)); else res(m.result);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      const desc = (r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text || 'Eval error';
      throw new Error(desc);
    }
    return r.result ? r.result.value : undefined;
  }
  async screenshot(filename) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    const outPath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(outPath, Buffer.from(r.data, 'base64'));
    return outPath;
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

const delay = ms => new Promise(r => setTimeout(r, ms));

async function waitForAdventureReady(cdp) {
  for (let i = 0; i < 60; i++) {
    const ok = await cdp.eval(`Boolean(window.CellQuestAR && typeof window.CellQuestAR.openQuiz === 'function' && typeof window.CellQuestAR.getStateSummary === 'function')`);
    if (ok) return true;
    await delay(250);
  }
  throw new Error('CellQuest Adventure did not initialize in time');
}

(async () => {
  console.log('\n======================================================================');
  console.log('💾 ARSELNEL QA (PHASE 2.7): ADVENTURE AUTO-SAVE, RESUME & 2-STEP QUIZ');
  console.log('======================================================================\n');

  let passed = 0, total = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) { passed++; console.log(`  [${code}] ✅ PASS - ${name}`); }
    else { console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`); }
  }

  const server = await startServer();
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p27-'));

  const proc = spawn(browserBin, [
    `--remote-debugging-port=${CDP_PORT}`,
    '--headless=new',
    '--disable-gpu-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${userDataDir}`,
    'about:blank'
  ], { stdio: 'ignore' });

  let cdp;
  try {
    let wsUrl = null;
    for (let i = 0; i < 40; i++) {
      try {
        const pages = await getPages(CDP_PORT);
        const p = pages.find(x => x.type === 'page');
        if (p && p.webSocketDebuggerUrl) { wsUrl = p.webSocketDebuggerUrl; break; }
      } catch (_) {}
      await delay(250);
    }
    if (!wsUrl) throw new Error('Chrome CDP not ready');

    cdp = new CDP(wsUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    // Mobile Portrait (390x844)
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 2, mobile: true
    });

    // Seed a valid guest student session so auth-guard.js allows access to CellQuest Adventure
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await delay(200);
    await cdp.eval(`
      localStorage.setItem('arselnel_current_user', JSON.stringify({
        id: 'guest-p27-student',
        name: 'Murid Ujian',
        nickname: 'Aiman',
        role: 'student',
        authProvider: 'guest'
      }));
    `);

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/cellquest/adventure.html?mode=3d` });
    await waitForAdventureReady(cdp);
    await delay(300);

    // ── Q2S-01: Selecting an INCORRECT answer does NOT evaluate, deduct, count attempt, or advance ──
    const q2s01 = await cdp.eval(`(() => {
      window.CellQuestAR.openQuiz(0); // Station 1: correct = 1 (B)
      const submitBtn = document.getElementById('quiz-submit-btn');
      const initiallyDisabled = submitBtn.disabled;
      const opts = document.querySelectorAll('#quiz-options .cq-quiz-opt');
      opts[0].click(); // Click WRONG answer A
      const fb = document.getElementById('quiz-feedback');
      const summary = window.CellQuestAR.getStateSummary();
      return {
        initiallyDisabled,
        submitEnabledAfterSelect: !submitBtn.disabled,
        opt0Selected: opts[0].classList.contains('selected'),
        feedbackHidden: getComputedStyle(fb).display === 'none',
        attempts: summary.attemptsCount[1] || 0,
        score: summary.score,
        completedLen: summary.completedStations.length
      };
    })()`);
    assert(
      'Q2S-01',
      'Selecting an incorrect answer highlights it & enables Hantar Jawapan WITHOUT evaluating or counting attempts',
      q2s01.initiallyDisabled && q2s01.submitEnabledAfterSelect && q2s01.opt0Selected &&
      q2s01.feedbackHidden && q2s01.attempts === 0 && q2s01.score === 0 && q2s01.completedLen === 0,
      JSON.stringify(q2s01)
    );

    // ── Q2S-02: Changing selection from Incorrect -> Correct before submitting, then Hantar Jawapan ──
    const q2s02Pre = await cdp.eval(`(() => {
      const opts = document.querySelectorAll('#quiz-options .cq-quiz-opt');
      opts[1].click(); // Change to CORRECT answer B
      // Scroll modal down so quiz options & Hantar Jawapan are clearly framed in screenshot
      const modal = document.querySelector('#station-modal .cq-modal');
      if (modal) modal.scrollTop = modal.scrollHeight;
      return {
        opt0Selected: opts[0].classList.contains('selected'),
        opt1Selected: opts[1].classList.contains('selected'),
        feedbackStillHidden: getComputedStyle(document.getElementById('quiz-feedback')).display === 'none'
      };
    })()`);
    await delay(100);
    await cdp.screenshot('phase27_answer_selected_before_submit.png');

    const q2s02Post = await cdp.eval(`(() => {
      document.getElementById('quiz-submit-btn').click();
      const fbText = document.getElementById('quiz-feedback')?.textContent?.trim() || '';
      const pill = document.getElementById('cq-save-status-pill');
      const pillText = document.getElementById('cq-save-status-text')?.textContent?.trim() || '';
      const summary = window.CellQuestAR.getStateSummary();
      return {
        fbHasCongrats: fbText.includes('Tahniah! Jawapan anda betul.'),
        score: summary.score,
        completed: summary.completedStations,
        attempts: summary.attemptsCount[1],
        pillVisible: pill && !pill.hidden,
        pillText
      };
    })()`);
    assert(
      'Q2S-02',
      'Changing incorrect -> correct selection & clicking Hantar Jawapan awards 1st-try 100pts + save indicator',
      !q2s02Pre.opt0Selected && q2s02Pre.opt1Selected && q2s02Pre.feedbackStillHidden &&
      q2s02Post.fbHasCongrats && q2s02Post.score === 100 && q2s02Post.completed.includes(1) &&
      q2s02Post.attempts === 1 && q2s02Post.pillVisible,
      JSON.stringify({ q2s02Pre, q2s02Post })
    );

    // ── Q2S-03: Double-tap / Duplicate submission & duplicate scoring prevention ──
    const q2s03 = await cdp.eval(`(() => {
      window.CellQuestAR.submitQuizAnswer();
      window.CellQuestAR.openQuiz(0);
      window.CellQuestAR.submitQuizAnswer();
      const submitWrapHidden = getComputedStyle(document.getElementById('quiz-submit-wrap')).display === 'none';
      const summary = window.CellQuestAR.getStateSummary();
      return { score: summary.score, attempts: summary.attemptsCount[1], submitWrapHidden };
    })()`);
    assert(
      'Q2S-03',
      'Double submissions and reopening completed stations award ZERO duplicate points',
      q2s03.score === 100 && q2s03.attempts === 1 && q2s03.submitWrapHidden,
      JSON.stringify(q2s03)
    );

    // ── Q2S-04: Incorrect submission shows supportive feedback + Cuba Lagi retry flow ──
    const q2s04 = await cdp.eval(`(() => {
      window.CellQuestAR.openQuiz(1); // Station 2: correct = 0 (A)
      document.querySelectorAll('#quiz-options .cq-quiz-opt')[2].click(); // Wrong C
      document.getElementById('quiz-submit-btn').click();
      const fbWrong = document.getElementById('quiz-feedback')?.textContent?.trim() || '';
      const retryBtn = document.getElementById('retry-question-btn');
      const hasRetry = Boolean(retryBtn && retryBtn.textContent.includes('Cuba Lagi'));
      retryBtn.click();
      const disabledAfterRetry = document.getElementById('quiz-submit-btn').disabled;
      document.querySelectorAll('#quiz-options .cq-quiz-opt')[0].click(); // Correct A
      document.getElementById('quiz-submit-btn').click();
      const summary = window.CellQuestAR.getStateSummary();
      return {
        fbWrongOk: fbWrong.includes('Jawapan anda kurang tepat.'),
        hasRetry,
        disabledAfterRetry,
        scoreAfterRetry: summary.score, // 100 + 70 = 170
        completed: summary.completedStations
      };
    })()`);
    assert(
      'Q2S-04',
      'Incorrect submission shows supportive Bahasa Melayu feedback & Cuba Lagi retry awards 2nd-try points (70)',
      q2s04.fbWrongOk && q2s04.hasRetry && q2s04.disabledAfterRetry &&
      q2s04.scoreAfterRetry === 170 && q2s04.completed.includes(2),
      JSON.stringify(q2s04)
    );

    // ── SAVE-01: Complete Stations 3, 4, 5, open Station 6 (Q6) & select unsubmitted answer ──
    const save01 = await cdp.eval(`(() => {
      // Complete Stn 3 (correct=2), Stn 4 (correct=3), Stn 5 (correct=1)
      [[2, 2], [3, 3], [4, 1]].forEach(([idx, ans]) => {
        window.CellQuestAR.openQuiz(idx);
        document.querySelectorAll('#quiz-options .cq-quiz-opt')[ans].click();
        document.getElementById('quiz-submit-btn').click();
      });
      // Now open Station 6 (index 5, stn-6-cellwall) & select option 2 WITHOUT submitting!
      window.CellQuestAR.openQuiz(5);
      document.querySelectorAll('#quiz-options .cq-quiz-opt')[2].click();
      const saved = window.CellQuestAR.readLocalSave();
      return saved;
    })()`);
    assert(
      'SAVE-01',
      'Auto-save persists schema v1, 5 completed stable station IDs, score 470, stars 5 & unsubmitted Q6 selection',
      save01 && save01.schemaVersion === 1 && Boolean(save01.sessionId) &&
      save01.completedStationIds.length === 5 &&
      save01.currentStationId === 'stn-6-cellwall' &&
      save01.selectedAnswers['stn-6-cellwall'] === 2 &&
      save01.score === 470 && save01.starsCollected === 5 && Boolean(save01.lastSavedAt),
      JSON.stringify(save01)
    );

    // ── RELOAD-01: GENUINE Browser Page Reload at Question 6 -> Welcome-Back Modal ──
    await cdp.send('Page.reload', { ignoreCache: false });
    await delay(500);
    await waitForAdventureReady(cdp);
    await delay(400);

    const reload01 = await cdp.eval(`(() => {
      const modal = document.getElementById('cq-resume-modal');
      const card = modal?.querySelector('.cq-resume-card');
      const r = card?.getBoundingClientRect();
      return {
        isOpen: Boolean(modal && modal.classList.contains('open')),
        title: document.getElementById('cq-resume-title')?.textContent?.trim(),
        completed: document.getElementById('cq-resume-completed')?.textContent?.trim(),
        percent: document.getElementById('cq-resume-percent')?.textContent?.trim(),
        curStn: document.getElementById('cq-resume-current-station')?.textContent?.trim(),
        curQ: document.getElementById('cq-resume-current-question')?.textContent?.trim(),
        stars: document.getElementById('cq-resume-stars')?.textContent?.trim(),
        inBoundsX: r ? (r.left >= -1 && r.right <= window.innerWidth + 1) : false
      };
    })()`);
    assert(
      'RELOAD-01',
      'Genuine browser reload at Q6 displays Selamat Kembali! resume modal with exact saved progress & zero clipping',
      reload01.isOpen && reload01.title === 'Selamat Kembali!' &&
      reload01.completed === '5 / 8' && reload01.percent === '63%' &&
      reload01.curStn.includes('Stesen 6') && reload01.curQ === 'Soalan 6' &&
      reload01.stars.includes('5') && reload01.stars.includes('470') && reload01.inBoundsX,
      JSON.stringify(reload01)
    );
    await cdp.screenshot('phase27_welcome_back_resume_modal.png');

    // ── RELOAD-02: Sambung Pengembaraan restores exact Q6, score, stars & unsubmitted selection ──
    const reload02 = await cdp.eval(`(async () => {
      document.getElementById('cq-btn-resume-adventure').click();
      await new Promise(r => setTimeout(r, 260));
      const summary = window.CellQuestAR.getStateSummary();
      const opts = document.querySelectorAll('#quiz-options .cq-quiz-opt');
      const stnModalOpen = document.getElementById('station-modal')?.classList.contains('open');
      const opt2StillSelected = Boolean(opts[2] && opts[2].classList.contains('selected'));
      const submitEnabled = !document.getElementById('quiz-submit-btn')?.disabled;
      // Now change to correct answer 0 (A) for Station 6 and submit!
      opts[0].click();
      document.getElementById('quiz-submit-btn').click();
      const afterSubmit = window.CellQuestAR.getStateSummary();
      return {
        stnModalOpen,
        restoredScore: summary.score,
        restoredStars: summary.starsCollected,
        restoredCompletedCount: summary.completedStations.length,
        opt2StillSelected,
        submitEnabled,
        afterScore: afterSubmit.score,
        afterCompletedCount: afterSubmit.completedStations.length
      };
    })()`);
    assert(
      'RELOAD-02',
      'Sambung Pengembaraan restores Q6 with unsubmitted selection, score 470, stars 5 & lets user change & submit Q6',
      reload02.stnModalOpen && reload02.restoredScore === 470 && reload02.restoredStars === 5 &&
      reload02.restoredCompletedCount === 5 && reload02.opt2StillSelected && reload02.submitEnabled &&
      reload02.afterScore === 570 && reload02.afterCompletedCount === 6,
      JSON.stringify(reload02)
    );

    // ── RECOVER-01: Browser backgrounding, pagehide & network offline/online preserve progress ──
    await cdp.send('Network.emulateNetworkConditions', {
      offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
    });
    const recov01 = await cdp.eval(`(() => {
      window.dispatchEvent(new Event('pagehide'));
      document.dispatchEvent(new Event('visibilitychange'));
      window.CellQuestAR.saveNow('offline_test');
      const saved = window.CellQuestAR.readLocalSave();
      return { savedScore: saved?.score, savedCount: saved?.completedStationIds?.length };
    })()`);
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1
    });
    await cdp.eval(`window.dispatchEvent(new Event('online'))`);
    assert(
      'RECOVER-01',
      'Offline network, backgrounding & pagehide preserve 6/8 progress and score 570 locally',
      recov01.savedScore === 570 && recov01.savedCount === 6,
      JSON.stringify(recov01)
    );

    // ── RESTART-01: Restart Confirmation — Batal preserves progress; Ya creates new session & keeps completed history ──
    const restart01 = await cdp.eval(`(() => {
      // Seed completed history record to verify restart does NOT delete past completed history
      localStorage.setItem('cellquest_adventure_records', JSON.stringify([{ id: 'hist_1', score: 800 }]));
      const oldSessionId = window.CellQuestAR.getStateSummary().sessionId;

      window.CellQuestAR.openRestartConfirm();
      const dialogOpen = document.getElementById('cq-restart-confirm-modal')?.classList.contains('open');
      // Cancel first
      document.getElementById('cq-btn-cancel-restart').click();
      const afterCancel = window.CellQuestAR.getStateSummary();

      // Now confirm restart
      window.CellQuestAR.openRestartConfirm();
      document.getElementById('cq-btn-confirm-restart').click();
      const afterConfirm = window.CellQuestAR.getStateSummary();
      const activeSaveAfterConfirm = window.CellQuestAR.readLocalSave();
      const historyPreserved = JSON.parse(localStorage.getItem('cellquest_adventure_records') || '[]').length === 1;

      return {
        dialogOpen,
        cancelKeptScore: afterCancel.score === 570 && afterCancel.completedStations.length === 6,
        newSessionCreated: afterConfirm.sessionId !== oldSessionId,
        resetScoreZero: afterConfirm.score === 0 && afterConfirm.completedStations.length === 0,
        activeSaveCleared: activeSaveAfterConfirm === null,
        historyPreserved
      };
    })()`);
    assert(
      'RESTART-01',
      'Restart confirmation protects against accidental reset, creates fresh session & preserves completed history',
      restart01.dialogOpen && restart01.cancelKeptScore && restart01.newSessionCreated &&
      restart01.resetScoreZero && restart01.activeSaveCleared && restart01.historyPreserved,
      JSON.stringify(restart01)
    );

    // ── LAYOUT-01: Landscape (844x390) responsiveness check for Resume, Restart & Quiz Submit ──
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 844, height: 390, deviceScaleFactor: 2, mobile: true
    });
    await delay(100);
    const layout01 = await cdp.eval(`(() => {
      window.CellQuestAR.openQuiz(0);
      const qBtn = document.getElementById('quiz-submit-btn').getBoundingClientRect();
      window.CellQuestAR.openRestartConfirm();
      const rCard = document.querySelector('#cq-restart-confirm-modal .cq-restart-card').getBoundingClientRect();
      window.CellQuestAR.closeRestartConfirm();
      return {
        qBtnInBounds: qBtn.left >= -1 && qBtn.right <= window.innerWidth + 1,
        rCardInBounds: rCard.left >= -1 && rCard.right <= window.innerWidth + 1 && rCard.height <= window.innerHeight
      };
    })()`);
    assert(
      'LAYOUT-01',
      'Mobile landscape (844×390): Two-step submit button & restart dialog render cleanly within viewport bounds',
      layout01.qBtnInBounds && layout01.rCardInBounds,
      JSON.stringify(layout01)
    );

  } catch (err) {
    console.error('FATAL TEST ERROR:', err);
  } finally {
    if (cdp) cdp.close();
    try { proc.kill('SIGKILL'); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\n----------------------------------------------------------------------`);
  console.log(`💾 PHASE 2.7 SUMMARY: ${passed}/${total} PASSED`);
  console.log(`----------------------------------------------------------------------\n`);
  process.exit(passed === total && total > 0 ? 0 : 1);
})();
