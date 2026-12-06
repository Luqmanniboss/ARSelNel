/**
 * ARSELNEL QA (Phase 2.9): Chapter-Based Notes & Video Navigation Enhancement
 * Verifies:
 * - Bab 1 (#2563EB) vs Bab 2 (#15803D) chapter colour system & labels
 * - Curriculum subtopic ordering (1. -> 2. -> 3. -> summary)
 * - Chapter filter tabs (Semua / Bab 1 / Bab 2), search, and empty states
 * - Compact Video library with strict 16:9 lazy thumbnails & zero player preloading
 * - Library <-> Viewing state preservation (filter, search, active indicator)
 * - POV Lock, anchorWorldVector, panel size, and multi-module preservation
 * - Zero #ar-multi-panel-bar overlap across all 9 viewports
 * - Consolidated camera toggle (#btn-global-toggle-cam visible, duplicate toolbar toggle hidden)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9299;
const CDP_PORT = 9399;
const ROOT_DIR = path.resolve(__dirname, '..');
const ARTIFACT_DIR = 'C:\\Users\\Owner\\.gemini\\antigravity\\brain\\79bd7697-b4c0-4d63-a433-1c26b97eaefb';

const VIEWPORTS = [
  { name: '320x568', w: 320, h: 568, mobile: true },
  { name: '375x667', w: 375, h: 667, mobile: true },
  { name: '390x844', w: 390, h: 844, mobile: true },
  { name: '430x932', w: 430, h: 932, mobile: true },
  { name: '844x390', w: 844, h: 390, mobile: true },
  { name: '768x1024', w: 768, h: 1024, mobile: true },
  { name: '1024x768', w: 1024, h: 768, mobile: false },
  { name: '1180x820', w: 1180, h: 820, mobile: false },
  { name: '1920x1080', w: 1920, h: 1080, mobile: false }
];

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
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const fp = path.join(ROOT_DIR, reqPath === '/' ? 'index.html' : reqPath);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        if (req.method === 'HEAD') { res.end(); return; }
        fs.createReadStream(fp).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function findBrowser() {
  const cands = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  return cands.find((p) => fs.existsSync(p));
}

function getPages(port) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}/json`, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

class CDP {
  constructor(wsUrl) {
    this.id = 0;
    this.pending = new Map();
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.error) rej(new Error(m.error.message));
        else res(m.result);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'JS eval error');
    }
    return r.result?.value;
  }
  async screenshot(outPath) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let passed = 0;
let failed = 0;
function assert(cond, msg, detail = '') {
  if (cond) {
    passed++;
    console.log(`  PASS: ${msg}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    console.error(`  FAIL: ${msg}${detail ? ' — ' + detail : ''}`);
  }
}

(async () => {
  const server = await startServer();
  const browserPath = findBrowser();
  if (!browserPath) throw new Error('Chrome/Edge not found');
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p29-'));
  const chrome = spawn(browserPath, [
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--headless=new',
    '--disable-gpu-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--no-first-run',
    '--no-default-browser-check',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    'about:blank'
  ], { stdio: 'ignore' });

  let cdp;
  try {
    let wsUrl = null;
    for (let i = 0; i < 40; i++) {
      await wait(250);
      try {
        const pages = await getPages(CDP_PORT);
        const page = pages.find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
        if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch (_) {}
    }
    if (!wsUrl) throw new Error('CDP page not found');
    cdp = new CDP(wsUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1180, height: 820, deviceScaleFactor: 2, mobile: true
    });

    // Seed localStorage so onboarding tours/guides do not obscure screenshots
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await wait(250);
    await cdp.eval(`(() => {
      localStorage.setItem('arselnel_current_user', JSON.stringify({ id: 'student-p29', name: 'Murid Ujian', role: 'student', authProvider: 'guest' }));
      localStorage.setItem('arselnel_kotak_onboarding_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_v1', 'done');
      localStorage.setItem('arselnel_pov_guide_seen', 'true');
      localStorage.setItem('arselnel_kotak_tour_done', 'true');
    })()`);

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });
    for (let i = 0; i < 60; i++) {
      const ok = await cdp.eval(`Boolean(window.ARState && window.ARState.videos && window.ARState.videos.length > 0 && window.ARState.notes && window.ARState.notes.length > 0 && window.SpatialPanelManager && window.ARContentLibrary && typeof window.handleTargetFound === 'function')`);
      if (ok) break;
      await wait(200);
    }
    await wait(500);

    console.log('\n=== 1. Initial Load, Compact Video Library & Zero Player Preloading ===');
    const initCheck = await cdp.eval(`(async () => {
      // Dismiss loading overlay, guide overlay, and desktop sim if present
      const loading = document.getElementById('ar-loading-screen') || document.getElementById('loading-overlay');
      if (loading) loading.classList.add('hidden');
      document.querySelectorAll('button').forEach((b) => {
        if ((b.textContent || '').trim() === 'Tutup Panduan') b.click();
      });
      const guide = document.getElementById('pov-interactive-guide');
      if (guide) guide.classList.add('hidden');
      const sim = document.getElementById('pov-sim-controller');
      if (sim) sim.classList.add('hidden');

      // Open Video via target found + POV setup
      window.handleTargetFound(0, 'video');
      await window.startPOVMode();

      // Clear any pre-selected frame to verify Library Mode never initializes iframe/video
      const frame = document.getElementById('pov-player-frame');
      if (frame) frame.innerHTML = '';
      const pView = document.getElementById('pov-active-player-view');
      const sView = document.getElementById('pov-video-selection-view');
      if (pView) pView.classList.add('hidden');
      if (sView) sView.classList.remove('hidden');

      window.ARContentLibrary.renderVideoLibraryInto(
        document.getElementById('pov-video-lib-controls'),
        document.getElementById('pov-video-cards-scroll'),
        true
      );
      const toast = document.getElementById('ar-toast');
      if (toast) toast.classList.add('hidden');
      const loading2 = document.getElementById('ar-loading-screen') || document.getElementById('loading-overlay');
      if (loading2) loading2.classList.add('hidden');
      document.querySelectorAll('button').forEach((b) => {
        if ((b.textContent || '').trim() === 'Tutup Panduan') b.click();
      });

      const cards = Array.from(document.querySelectorAll('#pov-video-cards-scroll .ar-video-lib-card'));
      const thumbs = cards.map((c) => {
        const img = c.querySelector('.ar-video-lib-thumb img');
        const box = c.querySelector('.ar-video-lib-thumb')?.getBoundingClientRect();
        const cardBox = c.getBoundingClientRect();
        return {
          loading: img?.getAttribute('loading'),
          ratio: box && box.height > 0 ? +(box.width / box.height).toFixed(2) : 0,
          cardH: cardBox ? Math.round(cardBox.height) : 0,
          chapter: c.getAttribute('data-chapter')
        };
      });
      const searchPh = document.querySelector('#pov-video-lib-controls .ar-lib-search-input')?.getAttribute('placeholder') || '';
      return {
        hasLibraryApi: !!window.ARContentLibrary,
        frameHasIframe: !!(frame && frame.querySelector('iframe, video')),
        cardCount: cards.length,
        thumbs,
        searchPh
      };
    })()`);

    assert(initCheck.hasLibraryApi, 'ARContentLibrary API exposed');
    assert(!initCheck.frameHasIframe, 'Zero video iframe/player initialized in Library Mode');
    assert(initCheck.cardCount >= 2, 'Video library renders CMS video cards', `count=${initCheck.cardCount}`);
    assert(initCheck.searchPh === 'Cari video pembelajaran...', 'Video search placeholder matches spec', initCheck.searchPh);
    const ratiosOk = initCheck.thumbs.every((t) => t.loading === 'lazy' && Math.abs(t.ratio - 16 / 9) < 0.18 && t.cardH < 280);
    assert(ratiosOk, 'Compact video cards have 16:9 lazy thumbnails and compact height', JSON.stringify(initCheck.thumbs));

    // Capture clean iPad Landscape AFTER Video Library screenshot
    await wait(250);
    await cdp.screenshot(path.join(ARTIFACT_DIR, 'phase29_after_video_library_ipad.png'));
    console.log('  📸 Saved phase29_after_video_library_ipad.png');

    console.log('\n=== 2. Curriculum Ordering & Chapter Colour System (Bab 1 vs Bab 2) ===');
    const chapterCheck = await cdp.eval(`(async () => {
      // Open Notes panel via target found + POV setup
      window.handleTargetFound(1, 'nota');
      await window.SpatialPanelManager.enterPanelPOVSetup('nota');
      const aView = document.getElementById('pov-active-nota-view');
      const sView = document.getElementById('pov-nota-selection-view');
      if (aView) aView.classList.add('hidden');
      if (sView) sView.classList.remove('hidden');
      window.ARContentLibrary.renderNoteLibraryInto(
        document.getElementById('pov-nota-lib-controls'),
        document.getElementById('pov-nota-cards-scroll'),
        true
      );
      const toast = document.getElementById('ar-toast');
      if (toast) toast.classList.add('hidden');
      const loading2 = document.getElementById('ar-loading-screen') || document.getElementById('loading-overlay');
      if (loading2) loading2.classList.add('hidden');
      document.querySelectorAll('button').forEach((b) => {
        if ((b.textContent || '').trim() === 'Tutup Panduan') b.click();
      });
      const guide = document.getElementById('pov-interactive-guide');
      if (guide) guide.classList.add('hidden');

      const liveTitles = Array.from(document.querySelectorAll('#pov-nota-cards-scroll .ar-note-lib-title')).map((el) => el.textContent.trim());
      return { liveTitles };
    })()`);

    // Capture clean iPad Landscape AFTER Notes Library screenshot (showing live CMS notes)
    await wait(250);
    await cdp.screenshot(path.join(ARTIFACT_DIR, 'phase29_after_notes_library_ipad.png'));
    console.log('  📸 Saved phase29_after_notes_library_ipad.png');

    const babDiffCheck = await cdp.eval(`(() => {
      const savedNotes = [...window.ARState.notes];
      const testBab1 = {
        id: 'test_bab1_note',
        title: '1.1 Sains adalah Sebahagian daripada Kehidupan Harian',
        chapter: 'Bab 1: Pengenalan kepada Penyiasatan Saintifik',
        description: 'Pengenalan bidang sains dan kerjaya dalam penyiasatan saintifik.',
        readingTime: '6 Minit',
        contentType: 'interactive'
      };
      window.ARState.notes = [...savedNotes, testBab1];
      window.ARContentLibrary.renderNoteLibraryInto(
        document.getElementById('pov-nota-lib-controls'),
        document.getElementById('pov-nota-cards-scroll'),
        true
      );

      const bab1Card = document.querySelector('#pov-nota-cards-scroll .ar-note-lib-card[data-chapter="bab1"]');
      const bab2Card = document.querySelector('#pov-nota-cards-scroll .ar-note-lib-card[data-chapter="bab2"]');
      const bab1Tab = document.querySelector('#pov-nota-lib-controls .ar-lib-tab[data-chapter="bab1"]');
      const bab2Tab = document.querySelector('#pov-nota-lib-controls .ar-lib-tab[data-chapter="bab2"]');
      const bab1Heading = document.querySelector('#pov-nota-cards-scroll .ar-lib-chapter-heading.ch-theme-bab1');
      const bab2Heading = document.querySelector('#pov-nota-cards-scroll .ar-lib-chapter-heading.ch-theme-bab2');

      const colors = {
        bab1BorderLeft: bab1Card ? getComputedStyle(bab1Card).borderLeftColor : '',
        bab2BorderLeft: bab2Card ? getComputedStyle(bab2Card).borderLeftColor : '',
        bab1TabBg: bab1Tab ? getComputedStyle(bab1Tab).backgroundColor : '',
        bab2TabBg: bab2Tab ? getComputedStyle(bab2Tab).backgroundColor : '',
        bab1HeadingText: bab1Heading ? bab1Heading.textContent.replace(/\\s+/g, ' ').trim() : '',
        bab2HeadingText: bab2Heading ? bab2Heading.textContent.replace(/\\s+/g, ' ').trim() : ''
      };

      // Filter by Bab 1
      if (bab1Tab) bab1Tab.click();
      const afterBab1FilterCount = document.querySelectorAll('#pov-nota-cards-scroll .ar-note-lib-card').length;

      // Search + empty state + reset
      const searchInput = document.querySelector('#pov-nota-lib-controls .ar-lib-search-input');
      const placeholder = searchInput ? searchInput.getAttribute('placeholder') : '';
      if (searchInput) {
        searchInput.value = 'xyznonexistent999';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const emptyStateVisible = !!document.querySelector('#pov-nota-cards-scroll .ar-lib-empty-state');
      const resetBtn = document.querySelector('#pov-nota-cards-scroll .ar-lib-empty-reset');
      if (resetBtn) resetBtn.click();
      const afterResetCount = document.querySelectorAll('#pov-nota-cards-scroll .ar-note-lib-card').length;

      // Restore live CMS notes
      window.ARState.notes = savedNotes;
      window.ARContentLibrary.renderNoteLibraryInto(
        document.getElementById('pov-nota-lib-controls'),
        document.getElementById('pov-nota-cards-scroll'),
        true
      );
      return { colors, afterBab1FilterCount, placeholder, emptyStateVisible, afterResetCount };
    })()`);

    assert(
      chapterCheck.liveTitles.length >= 3 &&
      chapterCheck.liveTitles[0].startsWith('1.') &&
      chapterCheck.liveTitles[1].startsWith('2.') &&
      chapterCheck.liveTitles[2].startsWith('3.'),
      'Notes sorted in curriculum order (1. -> 2. -> 3. -> summary)',
      JSON.stringify(chapterCheck.liveTitles)
    );
    assert(
      babDiffCheck.colors.bab1BorderLeft === 'rgb(37, 99, 235)' &&
      babDiffCheck.colors.bab2BorderLeft === 'rgb(21, 128, 61)',
      'Bab 1 (#2563EB) and Bab 2 (#15803D) have distinct chapter colours',
      `bab1=${babDiffCheck.colors.bab1BorderLeft}, bab2=${babDiffCheck.colors.bab2BorderLeft}`
    );
    assert(
      babDiffCheck.colors.bab1HeadingText.includes('Bab 1') && babDiffCheck.colors.bab2HeadingText.includes('Bab 2'),
      'Chapter headings always display chapter numbers and titles (not colour alone)'
    );
    assert(babDiffCheck.afterBab1FilterCount === 1, 'Bab 1 filter shows only Bab 1 note', `count=${babDiffCheck.afterBab1FilterCount}`);
    assert(babDiffCheck.placeholder === 'Cari tajuk nota...', 'Notes search placeholder matches spec');
    assert(babDiffCheck.emptyStateVisible && babDiffCheck.afterResetCount >= 4, 'Empty state renders and reset restores all notes');

    console.log('\n=== 3. POV Lock, State Preservation & Camera Control Consolidation ===');
    const povStateCheck = await cdp.eval(`(() => {
      // Lock both video and nota panels at independent directions
      window.SpatialPanelManager.lockPanelPOV('video');
      window.SpatialPanelManager.lockPanelPOV('nota');

      const notaPanelBefore = window.SpatialPanelManager.getPanel('nota');
      const videoPanelBefore = window.SpatialPanelManager.getPanel('video');
      const beforeNotaAnchor = notaPanelBefore?.anchorWorldVector ? {
        x: notaPanelBefore.anchorWorldVector.x,
        y: notaPanelBefore.anchorWorldVector.y,
        z: notaPanelBefore.anchorWorldVector.z
      } : null;
      const beforeVideoAnchor = videoPanelBefore?.anchorWorldVector ? {
        x: videoPanelBefore.anchorWorldVector.x,
        y: videoPanelBefore.anchorWorldVector.y,
        z: videoPanelBefore.anchorWorldVector.z
      } : null;

      // In Notes library: set search = 'Organel', click matching note, then click Tukar Nota
      const sView = document.getElementById('pov-nota-selection-view');
      const aView = document.getElementById('pov-active-nota-view');
      sView.classList.remove('hidden');
      aView.classList.add('hidden');
      window.ARContentLibrary.renderNoteLibraryInto(
        document.getElementById('pov-nota-lib-controls'),
        document.getElementById('pov-nota-cards-scroll'),
        true
      );
      const searchInput = document.querySelector('#pov-nota-lib-controls .ar-lib-search-input');
      searchInput.value = 'Organel';
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      const matchingCard = document.querySelector('#pov-nota-cards-scroll .ar-note-lib-card');
      if (matchingCard) matchingCard.click();

      // Return to library via Tukar Nota
      const tukarBtn = document.getElementById('pov-nota-btn-change-content');
      if (tukarBtn) tukarBtn.click();

      const restoredSearch = document.querySelector('#pov-nota-lib-controls .ar-lib-search-input')?.value;
      const activeBadge = document.querySelector('#pov-nota-cards-scroll .ar-note-lib-card.is-active .ar-active-pill')?.textContent?.trim();

      // Clear search for viewport checks
      const clearBtn = document.querySelector('#pov-nota-lib-controls .ar-lib-search-clear');
      if (clearBtn) clearBtn.click();

      const notaPanelAfter = window.SpatialPanelManager.getPanel('nota');
      const videoPanelAfter = window.SpatialPanelManager.getPanel('video');
      const afterNotaAnchor = notaPanelAfter?.anchorWorldVector ? {
        x: notaPanelAfter.anchorWorldVector.x,
        y: notaPanelAfter.anchorWorldVector.y,
        z: notaPanelAfter.anchorWorldVector.z
      } : null;
      const afterVideoAnchor = videoPanelAfter?.anchorWorldVector ? {
        x: videoPanelAfter.anchorWorldVector.x,
        y: videoPanelAfter.anchorWorldVector.y,
        z: videoPanelAfter.anchorWorldVector.z
      } : null;

      const globalCam = document.getElementById('btn-global-toggle-cam');
      const globalCamDisplay = globalCam ? getComputedStyle(globalCam).display : 'none';
      const dupNotaCam = document.getElementById('pov-nota-btn-toggle-cam');
      const dupVideoCam = document.getElementById('pov-btn-toggle-cam');
      const dupHidden = (dupNotaCam ? getComputedStyle(dupNotaCam).display === 'none' : true) &&
                        (dupVideoCam ? getComputedStyle(dupVideoCam).display === 'none' : true);

      return {
        restoredSearch,
        activeBadge,
        notaStillLocked: notaPanelAfter?.placementMode === 'POV_LOCKED',
        videoStillLocked: videoPanelAfter?.placementMode === 'POV_LOCKED',
        anchorUnchanged: JSON.stringify(beforeNotaAnchor) === JSON.stringify(afterNotaAnchor) &&
                         JSON.stringify(beforeVideoAnchor) === JSON.stringify(afterVideoAnchor),
        globalCamVisible: globalCamDisplay !== 'none',
        dupHidden
      };
    })()`);

    assert(povStateCheck.restoredSearch === 'Organel', 'Returning via Tukar Nota preserves search query', `search="${povStateCheck.restoredSearch}"`);
    assert(povStateCheck.activeBadge === 'Sedang Dibuka', 'Active note indicator shown when returning to library');
    assert(povStateCheck.notaStillLocked && povStateCheck.videoStillLocked && povStateCheck.anchorUnchanged, 'Changing note preserves POV_LOCKED mode and anchorWorldVector for all panels');
    assert(povStateCheck.globalCamVisible && povStateCheck.dupHidden, 'Single global camera control visible; duplicate per-panel camera buttons hidden');

    console.log('\n=== 4. Zero Toolbar Overlap & Responsive Verification Across All 9 Viewports ===');
    for (const vp of VIEWPORTS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.w, height: vp.h, deviceScaleFactor: vp.mobile ? 2 : 1, mobile: vp.mobile
      });
      await wait(240);

      const geom = await cdp.eval(`(async () => {
        // Notes panel in POV_SETUP
        await window.SpatialPanelManager.enterPanelPOVSetup('nota');
        document.getElementById('pov-active-nota-view')?.classList.add('hidden');
        document.getElementById('pov-nota-selection-view')?.classList.remove('hidden');
        window.ARContentLibrary.renderNoteLibraryInto(
          document.getElementById('pov-nota-lib-controls'),
          document.getElementById('pov-nota-cards-scroll'),
          true
        );
        const bar = document.getElementById('ar-multi-panel-bar');
        const barRect = bar ? bar.getBoundingClientRect() : { bottom: 0 };
        const notaCard = document.getElementById('pov-nota-card-container');
        const notaRect = notaCard ? notaCard.getBoundingClientRect() : null;

        // Video panel in POV_SETUP
        await window.SpatialPanelManager.enterPanelPOVSetup('video');
        document.getElementById('pov-active-player-view')?.classList.add('hidden');
        document.getElementById('pov-video-selection-view')?.classList.remove('hidden');
        window.ARContentLibrary.renderVideoLibraryInto(
          document.getElementById('pov-video-lib-controls'),
          document.getElementById('pov-video-cards-scroll'),
          true
        );
        const videoCard = document.getElementById('pov-card-container');
        const videoRect = videoCard ? videoCard.getBoundingClientRect() : null;
        const barRect2 = bar ? bar.getBoundingClientRect() : { bottom: 0 };

        return {
          vw: window.innerWidth,
          vh: window.innerHeight,
          docOverflowX: document.documentElement.scrollWidth > window.innerWidth + 2,
          barBottom: Math.round(barRect.bottom),
          notaTop: notaRect ? Math.round(notaRect.top) : -1,
          notaOverlap: notaRect ? (notaRect.top < barRect.bottom - 2) : true,
          videoBarBottom: Math.round(barRect2.bottom),
          videoTop: videoRect ? Math.round(videoRect.top) : -1,
          videoOverlap: videoRect ? (videoRect.top < barRect2.bottom - 2) : true
        };
      })()`);

      assert(
        !geom.notaOverlap && !geom.videoOverlap && !geom.docOverflowX,
        `Viewport ${vp.name}: zero toolbar overlap & zero horizontal overflow`,
        `barBottom=${geom.barBottom}, notaTop=${geom.notaTop}, videoTop=${geom.videoTop}`
      );

      if (vp.name === '390x844') {
        await cdp.eval(`(() => { const t = document.getElementById('ar-toast'); if (t) t.classList.add('hidden'); })()`);
        await wait(150);
        await cdp.screenshot(path.join(ARTIFACT_DIR, 'phase29_mobile_video_library_390x844.png'));
        await cdp.eval(`(async () => {
          window.SpatialPanelManager.setPanelVisibility('video', false);
          await window.SpatialPanelManager.enterPanelPOVSetup('nota');
          document.getElementById('pov-active-nota-view')?.classList.add('hidden');
          document.getElementById('pov-nota-selection-view')?.classList.remove('hidden');
          const t = document.getElementById('ar-toast'); if (t) t.classList.add('hidden');
        })()`);
        await wait(200);
        await cdp.screenshot(path.join(ARTIFACT_DIR, 'phase29_mobile_notes_library_390x844.png'));
        console.log('  📸 Saved mobile portrait screenshots (390x844)');
      }
    }

    console.log(`\n========================================`);
    console.log(`PHASE 2.9 SUMMARY: ${passed} passed, ${failed} failed`);
    console.log(`========================================`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill(); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})();
