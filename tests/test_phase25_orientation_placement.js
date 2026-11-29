/**
 * ARSELNEL QA (Revised Phase 2.5): Device Orientation-Based 3D Cell Placement Suite
 * Verifies that Plant Cell and Animal Cell reposition exclusively via physical device orientation
 * (matching Notes & Video POV_SETUP -> POV_LOCKED workflow), with zero finger-drag translation,
 * zero jump on confirmation, natural viewport exit/return with directional indicators,
 * cancel restoration, preserved manual rotation/zoom/organelle tap, and independent 4-module anchoring.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 9261;
const CDP_PORT = 9361;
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
  console.log('🧭 ARSELNEL QA (REVISED PHASE 2.5): ORIENTATION-BASED 3D CELL PLACEMENT');
  console.log('======================================================================\n');

  let passed = 0, total = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) { passed++; console.log(`  [${code}] ✅ PASS - ${name}`); }
    else { console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`); }
  }

  const server = await startServer();
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-p25-rev-'));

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

    // Start in Mobile Portrait (390x844)
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 2, mobile: true
    });

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/kotak_arselnel/code.html` });

    // Wait for AR boot + CellQuestARController
    for (let i = 0; i < 60; i++) {
      const ready = await cdp.eval(`Boolean(window.CellQuestARController && window.ARState && window.ARState.renderer && window.SpatialPanelManager)`);
      if (ready) break;
      await delay(250);
    }

    // Helper to set simulated device orientation quaternion cleanly via Euler (YXZ: yaw around Y, pitch around X)
    await cdp.eval(`
      window.__setDeviceOrientation = (yawDeg, pitchDeg = 0) => {
        const THREE = window.THREE;
        window.ARState.pov.active = true;
        window.ARState.pov.isSimulated = true;
        window.ARState.pov.hasSensor = true;
        const e = new THREE.Euler(
          THREE.MathUtils.degToRad(pitchDeg),
          THREE.MathUtils.degToRad(-yawDeg),
          0,
          'YXZ'
        );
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
      window.__renderNow = () => {
        if (window.CellQuestARController && window.CellQuestARController.renderer) {
          window.CellQuestARController.applyModelPosition();
          window.CellQuestARController.renderer.render(window.CellQuestARController.scene, window.CellQuestARController.camera);
        }
      };
    `);

    // Activate Plant Cell & wait for real GLB to load
    await cdp.eval(`
      window.__setDeviceOrientation(0, 0);
      window.ARState.activeModule = 'cellquest-plant';
      window.ARState.activePanels.add('cellquest-plant');
      window.CellQuestARController.activate('plant');
      window.CellQuestARController.onCellTargetFound('plant');
    `);
    for (let i = 0; i < 80; i++) {
      const loaded = await cdp.eval(`Boolean(window.CellQuestARController.cells.plant.loaded)`);
      if (loaded) break;
      await delay(250);
    }

    // Lock Plant Cell via 1-tap POV Lock first
    await cdp.eval(`window.CellQuestARController.lockPOVImmediate('plant')`);
    await delay(150);

    // ── OP-01: Button repurposed to Orientation Placement, NO finger-drag mode ──
    const op01 = await cdp.eval(`(async () => {
      const btn = document.getElementById('cq-btn-drag');
      const labelLocked = document.getElementById('cq-drag-label')?.textContent?.trim();
      btn.click();
      await new Promise(r => setTimeout(r, 80));
      const c = window.CellQuestARController.cells.plant;
      const banner = document.getElementById('cq-pov-setup-banner');
      const bannerVisible = banner && !banner.classList.contains('hidden');
      const titleText = document.getElementById('cq-pov-setup-title')?.textContent?.trim();
      const anchorBtnText = document.getElementById('cq-btn-pov-anchor')?.textContent?.trim();
      return {
        labelLocked,
        spatialMode: c.spatialMode,
        touchMode: window.CellQuestARController.touchMode,
        bannerVisible,
        titleText,
        anchorBtnText
      };
    })()`);
    assert(
      'OP-01',
      'Reposition control enters orientation-based POV_SETUP without rescanning (touchMode stays ROTATE)',
      (op01.labelLocked === 'Alih Arah' || op01.labelLocked === 'Alih / Letak Semula') &&
      op01.spatialMode === 'POV_SETUP' &&
      op01.touchMode === 'ROTATE' &&
      op01.bannerVisible &&
      op01.titleText.includes('Alih Arah') &&
      op01.anchorBtnText.includes('Letak di Arah Ini'),
      JSON.stringify(op01)
    );

    // ── OP-02: Smooth follow during POV_SETUP & ZERO JUMP on confirmation ──
    const op02 = await cdp.eval(`(() => {
      const c = window.CellQuestARController.cells.plant;
      c.scale = 1.35;
      c.rotation.y = 0.55;
      if (c.modelHolder) {
        c.modelHolder.scale.setScalar(1.35);
        c.modelHolder.rotation.y = 0.55;
      }
      // Physically rotate phone left (-32 deg) and slightly up (+6 deg)
      window.__setDeviceOrientation(-32, 6);
      const posSetup = { x: c.rootGroup.position.x, y: c.rootGroup.position.y, z: c.rootGroup.position.z, sx: c.rootGroup.scale.x };
      // Confirm placement via "Letak di Arah Ini" button
      document.getElementById('cq-btn-pov-anchor').click();
      window.__renderNow();
      const posLocked = { x: c.rootGroup.position.x, y: c.rootGroup.position.y, z: c.rootGroup.position.z, sx: c.rootGroup.scale.x };
      const jumpDist = Math.hypot(posLocked.x - posSetup.x, posLocked.y - posSetup.y, posLocked.z - posSetup.z);
      return {
        mode: c.spatialMode,
        posSetup,
        posLocked,
        jumpDist,
        scalePreserved: Math.abs(c.scale - 1.35) < 0.001,
        rotPreserved: Math.abs(c.rotation.y - 0.55) < 0.001,
        dragOffsetZero: c.dragOffset.x === 0 && c.dragOffset.y === 0
      };
    })()`);
    assert(
      'OP-02',
      'Model follows viewing direction in POV_SETUP & locks with ZERO jump while preserving scale & rotation',
      op02.mode === 'POV_LOCKED' &&
      Math.abs(op02.posSetup.x) < 0.001 &&
      op02.jumpDist < 0.001 &&
      op02.posSetup.sx === 1 &&
      op02.posLocked.sx === 1 &&
      op02.scalePreserved &&
      op02.rotPreserved &&
      op02.dragOffsetZero,
      JSON.stringify(op02)
    );
    await cdp.screenshot('phase25_rev_plant_locked_left.png');

    // ── OP-03: Looking away lets model leave viewport naturally + directional indicator; looking back restores it ──
    const op03Away = await cdp.eval(`(() => {
      // Turn phone right to +40 deg (Plant Cell is anchored at -32 deg -> 72 deg to the left)
      window.__setDeviceOrientation(40, 0);
      const c = window.CellQuestARController.cells.plant;
      const live = window.CellQuestARController.computeCellLiveNdc(c);
      const ptr = document.getElementById('pov-offscreen-pointer');
      const bearing = document.getElementById('pov-pointer-bearing')?.textContent?.trim() || '';
      return {
        ndcX: live ? live.ndcX : null,
        isInFront: live ? live.isInFront : null,
        pointerVisible: ptr ? !ptr.classList.contains('hidden') : false,
        pointerLeft: ptr ? ptr.classList.contains('at-left') : false,
        bearing
      };
    })()`);
    await cdp.screenshot('phase25_rev_looking_away_indicator.png');

    const op03Back = await cdp.eval(`(() => {
      // Turn phone back to -32 deg, +6 deg
      window.__setDeviceOrientation(-32, 6);
      const c = window.CellQuestARController.cells.plant;
      const live = window.CellQuestARController.computeCellLiveNdc(c);
      const ptr = document.getElementById('pov-offscreen-pointer');
      return {
        ndcX: live ? live.ndcX : null,
        ndcY: live ? live.ndcY : null,
        visible: c.rootGroup.visible,
        pointerHidden: ptr ? ptr.classList.contains('hidden') : true
      };
    })()`);
    assert(
      'OP-03',
      'Looking away exits viewport naturally with "Model di Kiri" indicator; looking back returns model cleanly',
      op03Away.pointerVisible &&
      op03Away.pointerLeft &&
      op03Away.bearing.includes('Kiri') &&
      Math.abs(op03Away.ndcX) > 1.12 &&
      op03Back.visible &&
      Math.abs(op03Back.ndcX) < 0.05 &&
      Math.abs(op03Back.ndcY) < 0.05 &&
      op03Back.pointerHidden,
      JSON.stringify({ op03Away, op03Back })
    );

    // ── OP-04: Cancel repositioning restores previous POV_LOCKED anchor ──
    const op04 = await cdp.eval(`(async () => {
      const c = window.CellQuestARController.cells.plant;
      const origVec = c.povAnchorWorldVector.clone();
      document.getElementById('cq-btn-drag').click();
      await new Promise(r => setTimeout(r, 60));
      const inSetup = (c.spatialMode === 'POV_SETUP');
      window.__setDeviceOrientation(55, 0);
      document.getElementById('cq-btn-pov-cancel').click();
      await new Promise(r => setTimeout(r, 60));
      const vecDiff = c.povAnchorWorldVector ? c.povAnchorWorldVector.distanceTo(origVec) : 999;
      return { inSetup, modeAfterCancel: c.spatialMode, vecDiff };
    })()`);
    assert(
      'OP-04',
      'Cancelling orientation repositioning restores previous POV_LOCKED directional anchor',
      op04.inSetup && op04.modeAfterCancel === 'POV_LOCKED' && op04.vecDiff < 0.001,
      JSON.stringify(op04)
    );

    // ── OP-05: 1-finger touch strictly rotates (never translates); organelle tap & zoom still work ──
    const op05 = await cdp.eval(`(async () => {
      window.__setDeviceOrientation(-32, 6);
      const c = window.CellQuestARController.cells.plant;
      const rotBefore = c.rotation.y;
      const posXBefore = c.rootGroup.position.x;
      const canvas = window.CellQuestARController.renderer.domElement;
      const cx = window.innerWidth * 0.5, cy = window.innerHeight * 0.52;
      canvas.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 11, clientX: cx, clientY: cy, bubbles: true }));
      for (let i = 1; i <= 8; i++) {
        canvas.dispatchEvent(new PointerEvent('pointermove', { pointerId: 11, clientX: cx + i * 12, clientY: cy, bubbles: true }));
      }
      canvas.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11, clientX: cx + 96, clientY: cy, bubbles: true }));
      const rotAfter = c.rotation.y;
      const posXAfter = c.rootGroup.position.x;
      const dragOffX = c.dragOffset.x;

      // Tap center of Plant Cell to select an organelle
      window.__renderNow();
      canvas.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 12, clientX: cx, clientY: cy, bubbles: true }));
      canvas.dispatchEvent(new PointerEvent('pointerup', { pointerId: 12, clientX: cx, clientY: cy, bubbles: true }));
      await new Promise(r => setTimeout(r, 50));
      const selectedOrg = window.CellQuestARController.selectedOrganelleId;
      window.CellQuestARController.clearSelection();

      // Zoom check
      const scaleBefore = c.scale;
      window.CellQuestARController.adjustZoom(1.1);
      const scaleAfter = c.scale;
      return { rotDelta: rotAfter - rotBefore, posXDiff: Math.abs(posXAfter - posXBefore), dragOffX, selectedOrg, scaleChanged: scaleAfter > scaleBefore };
    })()`);
    assert(
      'OP-05',
      '1-finger drag rotates 3D model (zero translation), organelle tap & zoom work after directional anchoring',
      op05.rotDelta > 0.5 &&
      op05.posXDiff < 0.001 &&
      op05.dragOffX === 0 &&
      Boolean(op05.selectedOrg) &&
      op05.scaleChanged,
      JSON.stringify(op05)
    );

    // ── OP-06: Independent directional placement of Animal Cell to the RIGHT (+34 deg) ──
    await cdp.eval(`
      window.__setDeviceOrientation(34, 0);
      window.ARState.activeModule = 'cellquest-animal';
      window.ARState.activePanels.add('cellquest-animal');
      window.CellQuestARController.activate('animal');
      window.CellQuestARController.onCellTargetFound('animal');
    `);
    for (let i = 0; i < 80; i++) {
      const loaded = await cdp.eval(`Boolean(window.CellQuestARController.cells.animal.loaded)`);
      if (loaded) break;
      await delay(250);
    }
    const op06 = await cdp.eval(`(async () => {
      window.__setDeviceOrientation(34, 0);
      await window.CellQuestARController.startPOVSetup('animal');
      window.__renderNow();
      document.getElementById('cq-btn-pov-anchor').click();
      window.__renderNow();
      const plant = window.CellQuestARController.cells.plant;
      const animal = window.CellQuestARController.cells.animal;
      const angleDeg = plant.povAnchorWorldVector.angleTo(animal.povAnchorWorldVector) * (180 / Math.PI);
      return {
        plantMode: plant.spatialMode,
        animalMode: animal.spatialMode,
        angleDeg,
        animalPosX: animal.rootGroup.position.x
      };
    })()`);
    assert(
      'OP-06',
      'Animal Cell independently anchored right (+34°) while Plant Cell remains anchored left (-32°)',
      op06.plantMode === 'POV_LOCKED' &&
      op06.animalMode === 'POV_LOCKED' &&
      op06.angleDeg > 55 && op06.angleDeg < 75 &&
      Math.abs(op06.animalPosX) < 0.05,
      JSON.stringify(op06)
    );
    await cdp.screenshot('phase25_rev_animal_locked_right.png');

    // ── OP-07: All 4 modules (Plant, Animal, Notes, Video) independently anchored simultaneously ──
    const op07 = await cdp.eval(`(() => {
      // Lock Notes at yaw 0, pitch +14 (slightly above)
      window.__setDeviceOrientation(0, 14);
      window.ARState.activePanels.add('nota');
      window.SpatialPanelManager.setPanelVisibility('nota', true);
      window.SpatialPanelManager.lockPanelPOV('nota');

      // Lock Video at yaw 0, pitch -10 (slightly below)
      window.__setDeviceOrientation(0, -10);
      window.ARState.activePanels.add('video');
      window.SpatialPanelManager.setPanelVisibility('video', true);
      window.SpatialPanelManager.lockPanelPOV('video');

      // Look straight ahead at yaw 0, pitch 0
      window.__setDeviceOrientation(0, 0);
      const pNota = window.SpatialPanelManager.getPanel('nota');
      const pVideo = window.SpatialPanelManager.getPanel('video');
      const plant = window.CellQuestARController.cells.plant;
      const animal = window.CellQuestARController.cells.animal;
      const vecs = [
        plant.povAnchorWorldVector,
        animal.povAnchorWorldVector,
        pNota.anchorWorldVector,
        pVideo.anchorWorldVector
      ];
      let minPairAngle = 999;
      for (let i = 0; i < vecs.length; i++) {
        for (let j = i + 1; j < vecs.length; j++) {
          const deg = vecs[i].angleTo(vecs[j]) * (180 / Math.PI);
          if (deg < minPairAngle) minPairAngle = deg;
        }
      }
      return {
        allLocked: plant.spatialMode === 'POV_LOCKED' && animal.spatialMode === 'POV_LOCKED' && pNota.placementMode === 'POV_LOCKED' && pVideo.placementMode === 'POV_LOCKED',
        minPairAngle: Math.round(minPairAngle * 10) / 10
      };
    })()`);
    assert(
      'OP-07',
      'All 4 modules (Plant, Animal, Notes, Video) simultaneously POV_LOCKED with 4 distinct 3DoF anchors',
      op07.allLocked && op07.minPairAngle > 15,
      JSON.stringify(op07)
    );
    await cdp.screenshot('phase25_rev_4modules_independent.png');

    // ── OP-08: Landscape viewport (1024x768) + updateResponsiveFit never pulls locked model back to center ──
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1024, height: 768, deviceScaleFactor: 2, mobile: false
    });
    await delay(150);
    const op08 = await cdp.eval(`(async () => {
      // Look away from Plant Cell (Plant is at -32, camera at +45)
      window.__setDeviceOrientation(45, 0);
      window.CellQuestARController.updateResponsiveFit();
      const c = window.CellQuestARController.cells.plant;
      const liveAfterFit = window.CellQuestARController.computeCellLiveNdc(c);

      // Check POV_SETUP banner does not overlap multi-panel bar in landscape
      await window.CellQuestARController.startPOVSetup('plant');
      await new Promise(r => setTimeout(r, 80));
      const barRect = document.getElementById('ar-multi-panel-bar')?.getBoundingClientRect();
      const banRect = document.getElementById('cq-pov-setup-banner')?.getBoundingClientRect();
      const noBannerOverlap = (!barRect || barRect.height === 0) ? true : (banRect.top >= barRect.bottom - 2);
      document.getElementById('cq-btn-pov-cancel').click();
      return {
        stayedOffscreenAfterFit: Math.abs(liveAfterFit.ndcX) > 1.12,
        noBannerOverlap,
        barBottom: barRect ? Math.round(barRect.bottom) : 0,
        banTop: banRect ? Math.round(banRect.top) : 0
      };
    })()`);
    assert(
      'OP-08',
      'Landscape viewport: updateResponsiveFit preserves offscreen anchor & POV_SETUP banner clears multi-panel bar',
      op08.stayedOffscreenAfterFit && op08.noBannerOverlap,
      JSON.stringify(op08)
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
  console.log(`🧭 REVISED PHASE 2.5 SUMMARY: ${passed}/${total} PASSED`);
  console.log(`----------------------------------------------------------------------\n`);
  process.exit(passed === total && total > 0 ? 0 : 1);
})();
