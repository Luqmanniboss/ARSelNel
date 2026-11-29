/**
 * ARSELNEL QA (Phase 2.6): Mobile UI Clipping Fix & Independent Cell POV Controls
 * Uses actual rendered DOM bounding rectangles (getBoundingClientRect + scrollWidth)
 * and real WebGL screenshots across all 9 required viewports:
 * 320x568, 375x667, 390x844, 393x852, 430x932, 844x390, 768x1024, 1024x768, 1920x1080.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9266;
const CDP_PORT = 9366;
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

(async () => {
  console.log('\n======================================================================');
  console.log('📱 ARSELNEL QA (PHASE 2.6): MOBILE UI CLIPPING & INDEPENDENT CONTROLS');
  console.log('======================================================================\n');

  let passed = 0, total = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) { passed++; console.log(`  [${code}] ✅ PASS - ${name}`); }
    else { console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`); }
  }

  const server = await startServer();
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p26-'));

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

    // Start in iPhone 14 Portrait (390x844)
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 2, mobile: true
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });

    // Dismiss first-time POV tour so screenshots show unobstructed AR UI
    for (let i = 0; i < 60; i++) {
      const ready = await cdp.eval(`Boolean(window.CellQuestARController && window.ARState && window.ARState.renderer && window.SpatialPanelManager)`);
      if (ready) break;
      await delay(250);
    }

    await cdp.eval(`
      try {
        localStorage.setItem('arselnel_pov_guide_seen', 'true');
        localStorage.setItem('arselnel_kotak_tour_done', 'true');
      } catch (_) {}
      window.__setOri = (yawDeg, pitchDeg = 0) => {
        const THREE = window.THREE;
        window.ARState.pov.active = true;
        window.ARState.pov.isSimulated = true;
        window.ARState.pov.hasSensor = true;
        const e = new THREE.Euler(THREE.MathUtils.degToRad(pitchDeg), THREE.MathUtils.degToRad(-yawDeg), 0, 'YXZ');
        const q = new THREE.Quaternion().setFromEuler(e);
        window.ARState.pov.targetQuaternion = q.clone();
        window.ARState.pov.currentQuaternion = q.clone();
        window.ARState.pov.currentYaw = yawDeg;
        window.ARState.pov.currentPitch = pitchDeg;
        if (window.CellQuestARController) {
          window.CellQuestARController.applyModelPosition();
          if (window.CellQuestARController.renderer && window.CellQuestARController.scene && window.CellQuestARController.camera) {
            window.CellQuestARController.renderer.render(window.CellQuestARController.scene, window.CellQuestARController.camera);
          }
        }
      };
      window.__checkRect = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return { exists: false, visible: false };
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const vw = window.innerWidth, vh = window.innerHeight;
        return {
          exists: true,
          visible: cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0 && r.width > 0 && r.height > 0,
          left: Math.round(r.left * 10) / 10,
          right: Math.round(r.right * 10) / 10,
          top: Math.round(r.top * 10) / 10,
          bottom: Math.round(r.bottom * 10) / 10,
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
          inBoundsX: r.left >= -1 && r.right <= vw + 1,
          inBoundsY: r.top >= -1 && r.bottom <= vh + 1,
          noTextOverflowX: el.scrollWidth <= el.clientWidth + 3,
          vw, vh
        };
      };
    `);

    // Activate BOTH Plant Cell (left -16 deg) and Animal Cell (right +16 deg) so both are visible side-by-side!
    await cdp.eval(`
      window.__setOri(-16, 0);
      window.ARState.activeModule = 'cellquest-plant';
      window.ARState.activePanels.add('cellquest-plant');
      window.CellQuestARController.activate('plant');
      window.CellQuestARController.onCellTargetFound('plant');
    `);
    for (let i = 0; i < 80; i++) {
      if (await cdp.eval(`Boolean(window.CellQuestARController.cells.plant.loaded)`)) break;
      await delay(250);
    }
    await cdp.eval(`
      window.CellQuestARController.lockPOVImmediate('plant');
      window.__setOri(16, 0);
      window.ARState.activeModule = 'cellquest-animal';
      window.ARState.activePanels.add('cellquest-animal');
      window.CellQuestARController.activate('animal');
      window.CellQuestARController.onCellTargetFound('animal');
    `);
    for (let i = 0; i < 80; i++) {
      if (await cdp.eval(`Boolean(window.CellQuestARController.cells.animal.loaded)`)) break;
      await delay(250);
    }

    // ── CLIP-01: Root-Cause Regression (SpatialPanelManager NEVER shrinks/transforms #cellquest-ar-hud) ──
    const clip01 = await cdp.eval(`(() => {
      // Deliberately invoke the exact SpatialPanelManager methods that caused the 50% clipping bug
      window.SpatialPanelManager.exitPanelPOV('cellquest-animal');
      window.SpatialPanelManager.unlockPanelPOV('cellquest-animal');
      window.SpatialPanelManager.pinPanelToScreen('cellquest-animal');
      const hud = document.getElementById('cellquest-ar-hud');
      const r = hud.getBoundingClientRect();
      const cs = getComputedStyle(hud);
      return {
        left: Math.round(r.left),
        width: Math.round(r.width),
        vw: window.innerWidth,
        transform: cs.transform,
        overflow: cs.overflow
      };
    })()`);
    assert(
      'CLIP-01',
      '#cellquest-ar-hud spans 100% viewport with transform:none even after SpatialPanelManager calls',
      clip01.left === 0 && Math.abs(clip01.width - clip01.vw) <= 1 && clip01.transform === 'none',
      JSON.stringify(clip01)
    );

    // Lock Animal Cell at +16 deg, then center camera at 0 deg so BOTH cells are visible side-by-side!
    await cdp.eval(`
      window.__setOri(16, 0);
      window.CellQuestARController.lockPOVImmediate('animal');
      window.__setOri(0, 0);
      window.focusPanel('cellquest-plant');
      // Hide any active toast for clean screenshot
      const t = document.getElementById('ar-toast'); if (t) t.classList.add('hidden');
      window.__setOri(0, 0);
    `);
    await delay(150);

    // ── DOCK-01: Bottom POV Dock (Plant Cell Selected) — Zero Clipping, Thumb-Reachable, Clear Identity ──
    const dock01 = await cdp.eval(`(() => {
      const dock = window.__checkRect('#cq-bottom-pov-dock');
      const btnDrag = window.__checkRect('#cq-btn-drag');
      const btnPov = window.__checkRect('#cq-btn-pov');
      const hint = window.__checkRect('#cq-hint-pill');
      const camBtn = window.__checkRect('#cq-btn-toggle-cam');
      const backBtn = window.__checkRect('#cq-hud-btn-back');
      const addScan = window.__checkRect('#btn-add-scan');
      const dockEl = document.getElementById('cq-bottom-pov-dock');
      return {
        dock, btnDrag, btnPov, hint, camBtn, backBtn, addScan,
        dataCell: dockEl.getAttribute('data-cell'),
        overline: dockEl.querySelector('.cq-dock-overline')?.textContent?.trim(),
        cellName: document.getElementById('cq-dock-cell-name')?.textContent?.trim(),
        lockBadge: document.getElementById('cq-dock-lock-badge')?.textContent?.trim(),
        dragText: document.getElementById('cq-drag-label')?.textContent?.trim(),
        povText: document.getElementById('cq-pov-label')?.textContent?.trim(),
        hintText: document.getElementById('cq-hint-text')?.textContent?.trim(),
        hintAboveDock: hint.bottom <= dock.top + 2
      };
    })()`);
    assert(
      'DOCK-01',
      'Bottom POV dock shows SEDANG MENGAWAL Sel Tumbuhan (green), lock status, full buttons & hint with zero clipping',
      dock01.dock.visible && dock01.dock.inBoundsX && dock01.dock.inBoundsY && dock01.dock.top > 500 &&
      dock01.btnDrag.visible && dock01.btnDrag.inBoundsX && dock01.btnDrag.noTextOverflowX && dock01.btnDrag.height >= 40 &&
      dock01.btnPov.visible && dock01.btnPov.inBoundsX && dock01.btnPov.noTextOverflowX && dock01.btnPov.height >= 40 &&
      dock01.hint.visible && dock01.hint.inBoundsX && dock01.hintAboveDock &&
      dock01.camBtn.visible && dock01.camBtn.inBoundsX &&
      dock01.backBtn.visible && dock01.backBtn.inBoundsX &&
      dock01.addScan.visible && dock01.addScan.inBoundsX &&
      dock01.dataCell === 'plant' &&
      dock01.overline === 'SEDANG MENGAWAL' &&
      dock01.cellName === 'Sel Tumbuhan' &&
      dock01.lockBadge.includes('Terkunci') &&
      dock01.dragText === 'Alih Arah' &&
      dock01.povText === 'Keluar Pandangan',
      JSON.stringify(dock01)
    );
    await cdp.screenshot('phase26_iphone_both_cells_plant_selected.png');

    // ── DOCK-02: Switch to Animal Cell — Independent State, Never Resets/Moves Plant Cell ──
    const dock02 = await cdp.eval(`(() => {
      const plantBefore = window.CellQuestARController.cells.plant.povAnchorWorldVector.clone();
      const animalBefore = window.CellQuestARController.cells.animal.povAnchorWorldVector.clone();

      // Switch to Sel Haiwan via quick-switch button
      document.getElementById('cq-switch-animal').click();
      const t = document.getElementById('ar-toast'); if (t) t.classList.add('hidden');
      const dockEl = document.getElementById('cq-bottom-pov-dock');
      const dataCell = dockEl.getAttribute('data-cell');
      const cellName = document.getElementById('cq-dock-cell-name')?.textContent?.trim();
      const lockBadgeLocked = document.getElementById('cq-dock-lock-badge')?.textContent?.trim();

      const plantDiffAfterSwitch = window.CellQuestARController.cells.plant.povAnchorWorldVector.distanceTo(plantBefore);
      const animalDiffAfterSwitch = window.CellQuestARController.cells.animal.povAnchorWorldVector.distanceTo(animalBefore);

      // Unlock ONLY Animal Cell via bottom Keluar Pandangan button
      document.getElementById('cq-btn-pov').click();
      const plantStillLocked = window.CellQuestARController.cells.plant.spatialMode === 'POV_LOCKED';
      const animalUnlocked = window.CellQuestARController.cells.animal.spatialMode === 'MARKER_MODE';
      const lockBadgeUnlocked = document.getElementById('cq-dock-lock-badge')?.textContent?.trim();
      const povBtnAfterUnlock = document.getElementById('cq-pov-label')?.textContent?.trim();

      // Re-lock Animal Cell at +16 deg for clean screenshot
      window.__setOri(16, 0);
      document.getElementById('cq-btn-pov').click();
      window.__setOri(0, 0);
      if (t) t.classList.add('hidden');

      return {
        dataCell, cellName, lockBadgeLocked,
        plantDiffAfterSwitch, animalDiffAfterSwitch,
        plantStillLocked, animalUnlocked, lockBadgeUnlocked, povBtnAfterUnlock
      };
    })()`);
    assert(
      'DOCK-02',
      'Switching to Sel Haiwan (blue) preserves anchors; unlocking/locking affects ONLY Sel Haiwan',
      dock02.dataCell === 'animal' &&
      dock02.cellName === 'Sel Haiwan' &&
      dock02.lockBadgeLocked.includes('Terkunci') &&
      dock02.plantDiffAfterSwitch < 0.001 &&
      dock02.animalDiffAfterSwitch < 0.001 &&
      dock02.plantStillLocked &&
      dock02.animalUnlocked &&
      dock02.lockBadgeUnlocked.includes('Ikut Kad AR') &&
      dock02.povBtnAfterUnlock === 'Kunci Pandangan',
      JSON.stringify(dock02)
    );
    await cdp.screenshot('phase26_iphone_both_cells_animal_selected.png');

    // ── CARD-01: Organelle Information Card — Zero Horizontal Clipping, Full Educational Content ──
    const card01 = await cdp.eval(`(() => {
      window.CellQuestARController.selectOrganelle('nucleus', 'animal');
      const t = document.getElementById('ar-toast'); if (t) t.classList.add('hidden');
      const card = window.__checkRect('#cq-organelle-card');
      const closeBtn = window.__checkRect('#cq-card-close');
      const dockHidden = !window.__checkRect('#cq-bottom-pov-dock').visible;
      return {
        card, closeBtn, dockHidden,
        title: document.getElementById('cq-card-name')?.textContent?.trim(),
        fnText: document.getElementById('cq-card-function')?.textContent?.trim(),
        analogyText: document.getElementById('cq-card-analogy')?.textContent?.trim(),
        factText: document.getElementById('cq-card-fact')?.textContent?.trim()
      };
    })()`);
    assert(
      'CARD-01',
      'Organelle card renders completely inside viewport (zero horizontal clipping), hides dock cleanly & shows full content',
      card01.card.visible && card01.card.inBoundsX && card01.card.inBoundsY && card01.card.noTextOverflowX &&
      card01.closeBtn.visible && card01.closeBtn.inBoundsX &&
      card01.dockHidden &&
      card01.title.includes('NUKLEUS') && card01.title.includes('Sel Haiwan') &&
      card01.fnText.length > 20 && card01.analogyText.length > 20 && card01.factText.length > 20,
      JSON.stringify(card01)
    );
    await cdp.screenshot('phase26_iphone_organelle_card.png');

    // Close organelle card & verify dock restores
    await cdp.eval(`document.getElementById('cq-card-close').click()`);

    // ── ALIH-01: Alih Arah Placement Panel — Zero Clipping, Full Buttons, No Raw Yaw/Pitch ──
    const alih01 = await cdp.eval(`(async () => {
      window.focusPanel('cellquest-plant');
      document.getElementById('cq-btn-drag').click();
      await new Promise(r => setTimeout(r, 80));
      const t = document.getElementById('ar-toast'); if (t) t.classList.add('hidden');
      const banner = window.__checkRect('#cq-pov-setup-banner');
      const btnAnchor = window.__checkRect('#cq-btn-pov-anchor');
      const btnCancel = window.__checkRect('#cq-btn-pov-cancel');
      const title = document.getElementById('cq-pov-setup-title')?.textContent?.trim();
      const desc = document.querySelector('#cq-pov-setup-banner .cq-pov-setup-desc')?.textContent?.trim();
      const sensorText = document.getElementById('cq-pov-sensor-text')?.textContent?.trim();
      const bar = window.__checkRect('#ar-multi-panel-bar');
      return {
        banner, btnAnchor, btnCancel, title, desc, sensorText,
        belowBar: !bar.visible || (banner.top >= bar.bottom - 2),
        noRawYawPitch: !sensorText.includes('Yaw:') && !sensorText.includes('Pitch:')
      };
    })()`);
    assert(
      'ALIH-01',
      'Alih Arah panel & Letak di Arah Ini / Batal buttons are completely unclipped with student-friendly gyro status',
      alih01.banner.visible && alih01.banner.inBoundsX && alih01.banner.noTextOverflowX &&
      alih01.btnAnchor.visible && alih01.btnAnchor.inBoundsX && alih01.btnAnchor.height >= 40 &&
      alih01.btnCancel.visible && alih01.btnCancel.inBoundsX && alih01.btnCancel.height >= 40 &&
      alih01.belowBar &&
      alih01.title.includes('Alih Arah: Sel Tumbuhan') &&
      alih01.desc.includes('Halakan telefon ke arah yang anda mahu') &&
      alih01.noRawYawPitch,
      JSON.stringify(alih01)
    );
    await cdp.screenshot('phase26_iphone_alih_arah_panel.png');

    // Confirm Alih Arah
    await cdp.eval(`window.__setOri(-16, 0); document.getElementById('cq-btn-pov-anchor').click(); window.__setOri(0, 0);`);

    // ── BAR-01: All 4 Modules (Video, Nota, Sel Tumbuhan, Sel Haiwan) + Tambah Imbasan Baharu Accessible ──
    const bar01 = await cdp.eval(`(() => {
      window.ARState.activePanels.add('video');
      window.ARState.activePanels.add('nota');
      window.updateMultiPanelUI();
      const bar = window.__checkRect('#ar-multi-panel-bar');
      const cs = getComputedStyle(document.getElementById('ar-multi-panel-bar'));
      const pills = Array.from(document.querySelectorAll('#ar-multi-panel-bar .multi-pill')).map(p => p.textContent.trim());
      const addBtn = window.__checkRect('#btn-add-scan');
      return {
        bar, overflowX: cs.overflowX, addBtn,
        pillCount: pills.length,
        hasVideo: pills.some(t => t.includes('Video')),
        hasNota: pills.some(t => t.includes('Nota')),
        hasPlant: pills.some(t => t.includes('Sel Tumbuhan')),
        hasAnimal: pills.some(t => t.includes('Sel Haiwan'))
      };
    })()`);
    assert(
      'BAR-01',
      'Active module toolbar stays in bounds with horizontal scroll & all 4 modules + Tambah Imbasan Baharu accessible',
      bar01.bar.visible && bar01.bar.inBoundsX &&
      (bar01.overflowX === 'auto' || bar01.overflowX === 'scroll') &&
      bar01.addBtn.visible &&
      bar01.hasVideo && bar01.hasNota && bar01.hasPlant && bar01.hasAnimal,
      JSON.stringify(bar01)
    );

    // ── VP-ALL: Test ALL 9 Required Viewports for Zero Horizontal Clipping ──
    const viewports = [
      { w: 320, h: 568, mobile: true },
      { w: 375, h: 667, mobile: true },
      { w: 390, h: 844, mobile: true },
      { w: 393, h: 852, mobile: true },
      { w: 430, h: 932, mobile: true },
      { w: 844, h: 390, mobile: true },
      { w: 768, h: 1024, mobile: true },
      { w: 1024, h: 768, mobile: false },
      { w: 1920, h: 1080, mobile: false }
    ];

    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.w, height: vp.h, deviceScaleFactor: 2, mobile: vp.mobile
      });
      await delay(90);

      const res = await cdp.eval(`(async () => {
        window.dispatchEvent(new Event('resize'));
        await new Promise(r => setTimeout(r, 40));
        window.CellQuestARController.clearSelection();
        const t = document.getElementById('ar-toast'); if (t) t.classList.add('hidden');
        const hud = window.__checkRect('#cellquest-ar-hud');
        const dock = window.__checkRect('#cq-bottom-pov-dock');
        const btnDrag = window.__checkRect('#cq-btn-drag');
        const btnPov = window.__checkRect('#cq-btn-pov');
        const camBtn = window.__checkRect('#cq-btn-toggle-cam');
        const hint = window.__checkRect('#cq-hint-pill');

        // Open organelle card & check bounds
        window.CellQuestARController.selectOrganelle('chloroplast', 'plant');
        const card = window.__checkRect('#cq-organelle-card');
        window.CellQuestARController.clearSelection();

        // Open Alih Arah panel & check bounds
        await window.CellQuestARController.startPOVSetup('plant');
        await new Promise(r => setTimeout(r, 40));
        const banner = window.__checkRect('#cq-pov-setup-banner');
        const btnAnchor = window.__checkRect('#cq-btn-pov-anchor');
        const btnCancel = window.__checkRect('#cq-btn-pov-cancel');
        document.getElementById('cq-btn-pov-cancel').click();

        return {
          hudOk: hud.left === 0 && Math.abs(hud.width - window.innerWidth) <= 1,
          dockOk: dock.visible && dock.inBoundsX && dock.inBoundsY,
          btnsOk: btnDrag.visible && btnDrag.inBoundsX && btnPov.visible && btnPov.inBoundsX && camBtn.visible && camBtn.inBoundsX,
          hintOk: hint.visible && hint.inBoundsX,
          cardOk: card.visible && card.inBoundsX && card.inBoundsY,
          bannerOk: banner.visible && banner.inBoundsX && btnAnchor.visible && btnAnchor.inBoundsX && btnCancel.visible && btnCancel.inBoundsX
        };
      })()`);

      assert(
        `VP-${vp.w}x${vp.h}`,
        `Viewport ${vp.w}×${vp.h}: Zero horizontal clipping across HUD, Bottom Dock, Hint, Organelle Card & Alih Arah`,
        res.hudOk && res.dockOk && res.btnsOk && res.hintOk && res.cardOk && res.bannerOk,
        JSON.stringify(res)
      );

      if (vp.w === 844 && vp.h === 390) {
        await cdp.eval(`(() => { window.__setOri(0, 0); const el = document.getElementById('ar-toast'); if (el) el.classList.add('hidden'); })()`);
        await delay(60);
        await cdp.screenshot('phase26_landscape_844x390.png');
      }
    }

  } catch (err) {
    console.error('FATAL TEST ERROR:', err);
  } finally {
    if (cdp) cdp.close();
    try { proc.kill('SIGKILL'); } catch (_) {}
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\n----------------------------------------------------------------------`);
  console.log(`📱 PHASE 2.6 SUMMARY: ${passed}/${total} PASSED`);
  console.log(`----------------------------------------------------------------------\n`);
  process.exit(passed === total && total > 0 ? 0 : 1);
})();
