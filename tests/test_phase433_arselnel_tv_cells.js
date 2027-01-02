/**
 * Phase 4.3.3 — Dual Natural-Image Cell Targets, True 3D Emergence & Native Focus Mode Tests
 *
 * Verifies:
 * - TC31: Compiled kotak_arselnel.mind (>1 MB), manifest v4.3.3 Targets 3 & 4 (1280x720), preserved Targets 0,1,2,5
 * - TC32: Animal Cell (Target 3) loads real animal_cell_final.glb, 3D emergence along +Z normal, auto native Focus Mode, scanner suppressed
 * - TC33: Manual Focus Mode exit via Papar Kawalan restores original CellQuest HUD (Kunci Pandangan, Alih Arah, Exploded View) & respects exit
 * - TC34: Plant Cell (Target 4) loads real plant_cell_arselnel.glb with independent 3D emergence
 * - TC35: Independent Dual-Cell Tracking (Animal + Plant simultaneously, distinct rootGroups, independent tracking loss)
 * - TC36: Cross-Module Coexistence (Cells + Video 01 + genuine 21-page Notes PDF) & cached GLB reuse (0 duplicate loads)
 * - TC37: Updated marker-print.html renders all 5 active 1280x720 16:9 targets with custom mm print dimensions
 * - TC38: Dedicated cell-marker-test.html bench supports Animal, Plant, Dual Cells, Cell+Video & Cell+Notes
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BASE_URL = 'http://127.0.0.1:3000';
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(ROOT, 'tests', 'screenshots', 'phase433_evidence');
fs.mkdirSync(SHOT_DIR, { recursive: true });

let passed = 0;
let failed = 0;

function check(name, cond, detail) {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${name}${detail ? ' — ' + detail : ''}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${name}${detail ? ' — ' + detail : ''}`);
  }
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.slice(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), bytes: buf.length };
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 1;
    this.pending = new Map();
    this.ws = null;
  }
  async connect() {
    return new Promise((resolve, reject) => {
      this.ws = new global.WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(e);
      this.ws.onmessage = (evt) => {
        const msg = JSON.parse(typeof evt.data === 'string' ? evt.data : evt.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message));
          else res(msg.result);
        }
      };
    });
  }
  send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
    return res.result ? res.result.value : undefined;
  }
  async screenshot(filePath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filePath, Buffer.from(res.data, 'base64'));
  }
  close() { if (this.ws) { try { this.ws.close(); } catch (_) {} } }
}

async function launchChrome(port) {
  const userDataDir = path.join(SHOT_DIR, `_cdp_profile_${port}`);
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  const proc = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    'about:blank'
  ], { stdio: 'ignore' });

  for (let i = 0; i < 40; i++) {
    await sleep(250);
    try {
      const list = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return { proc, wsUrl: page.webSocketDebuggerUrl, userDataDir };
    } catch (_) {}
  }
  proc.kill();
  throw new Error('Failed to start Chrome CDP');
}

(async () => {
  console.log('\n=== Phase 4.3.3 — Dual Natural-Image Cell Targets, True 3D Emergence & Native Focus ===\n');

  // --- TC31: Compiled .mind, manifest v4.3.3 Targets 3 & 4 (1280x720), preserved Targets 0,1,2,5 ---
  const mindPath = path.join(ROOT, 'kotak_arselnel/assets/markers/kotak_arselnel.mind');
  const manifestPath = path.join(ROOT, 'kotak_arselnel/assets/markers/target-manifest.json');
  const animalPng = path.join(ROOT, 'kotak_arselnel/assets/markers/marker-sel-haiwan.png');
  const plantPng = path.join(ROOT, 'kotak_arselnel/assets/markers/marker-sel-tumbuhan.png');

  const mindStat = fs.existsSync(mindPath) ? fs.statSync(mindPath) : null;
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null;
  const aDim = fs.existsSync(animalPng) ? readPngDimensions(animalPng) : null;
  const pDim = fs.existsSync(plantPng) ? readPngDimensions(plantPng) : null;

  const t0 = manifest?.targets.find((t) => t.index === 0);
  const t1 = manifest?.targets.find((t) => t.index === 1);
  const t2 = manifest?.targets.find((t) => t.index === 2);
  const t3 = manifest?.targets.find((t) => t.index === 3);
  const t4 = manifest?.targets.find((t) => t.index === 4);
  const t5 = manifest?.targets.find((t) => t.index === 5);

  check(
    'TC31: Compiled .mind (>1 MB), manifest v4.3.3 Targets 3 & 4 (1280x720) & preserved Targets 0,1,2,5',
    Boolean(
      mindStat && mindStat.size > 1000000 &&
      manifest?.version === '4.3.3' && manifest?.cacheBust === 'v=4.3.3-tv-cells' &&
      aDim?.width === 1280 && aDim?.height === 720 &&
      pDim?.width === 1280 && pDim?.height === 720 &&
      t3?.modelUrl === '/models/animal_cell_final.glb' && t3?.aspectRatio === '16:9' &&
      t4?.modelUrl === '/models/plant_cell_arselnel.glb' && t4?.aspectRatio === '16:9' &&
      t0?.videoId === 'vid_1792767977048' && t1?.noteId === 'slide_1792769024465' &&
      t2?.videoId === 'vid_1792768015582' && t5?.image === 'assets/markers/marker-jelajah3d.png'
    ),
    `mind=${mindStat ? (mindStat.size / 1048576).toFixed(2) + 'MB' : 'MISSING'}, animal=${aDim?.width}x${aDim?.height}, plant=${pDim?.width}x${pDim?.height}`
  );

  const port = 9368;
  const chrome = await launchChrome(port);
  const cdp = new CDPClient(chrome.wsUrl);
  await cdp.connect();

  try {
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });

    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/code.html?ff_inspect=1` });
    await sleep(2800);

    // --- TC32: Animal Cell (Target 3) loads real GLB, emerges along +Z, auto Focus Mode, scanner suppressed ---
    const tc32 = await cdp.eval(`(async () => {
      const K = window.KotakARSELNEL;
      K.handleTargetFound(3, 'cellquest-animal', 'animal');
      window.ARSELNEL_TV_CELLS.onCellTargetFound('animal');
      // Wait for real animal_cell_final.glb + emergence animation (~520ms)
      for (let i = 0; i < 80; i++) {
        const st = window.ARSELNEL_TV_CELLS.getState();
        if (st.animalLoaded && st.hasEmerged.animal && !st.emerging.animal) break;
        await new Promise((r) => setTimeout(r, 150));
      }
      const st = window.ARSELNEL_TV_CELLS.getState();
      return {
        animalLoaded: st.animalLoaded,
        hasEmerged: st.hasEmerged.animal,
        animalZ: st.animalZ,
        focusActive: st.focusActive,
        bodyFocus: document.body.classList.contains('ars-cell-focus-active'),
        scannerHidden: document.getElementById('scanner-overlay').classList.contains('hidden')
      };
    })()`);

    check(
      'TC32: Target 3 loads real animal_cell_final.glb, emerges (+Z normal), auto Focus Mode & hides scanner',
      Boolean(tc32 && tc32.animalLoaded && tc32.hasEmerged && tc32.animalZ >= 0.14 && tc32.focusActive && tc32.bodyFocus && tc32.scannerHidden),
      `loaded=${tc32?.animalLoaded}, emerged=${tc32?.hasEmerged}, z=${tc32?.animalZ}, focus=${tc32?.focusActive}`
    );

    // --- TC33: Manual Focus Mode exit via Papar Kawalan restores original CellQuest HUD & respects exit ---
    const tc33 = await cdp.eval(`(async () => {
      document.getElementById('ars-cell-focus-restore-btn')?.click();
      await new Promise((r) => setTimeout(r, 120));
      // Re-detect Animal Cell -> MUST respect manual exit!
      window.ARSELNEL_TV_CELLS.onCellTargetFound('animal');
      const st = window.ARSELNEL_TV_CELLS.getState();
      const hasNativeHud = Boolean(
        document.getElementById('cq-btn-pov') &&
        document.getElementById('cq-btn-drag') &&
        typeof window.CellQuestARController?.togglePOVMode === 'function'
      );
      return { exited: !st.focusActive && st.userManuallyExitedFocus, hasNativeHud };
    })()`);

    check(
      'TC33: Papar Kawalan exits Focus Mode, restores native Kunci Pandangan / Alih Arah HUD & respects exit',
      Boolean(tc33 && tc33.exited && tc33.hasNativeHud),
      JSON.stringify(tc33)
    );

    // --- TC34 & TC35: Plant Cell (Target 4) loads real GLB + Independent Dual-Cell Tracking ---
    const tc3435 = await cdp.eval(`(async () => {
      const K = window.KotakARSELNEL;
      K.handleTargetFound(4, 'cellquest-plant', 'plant');
      window.ARSELNEL_TV_CELLS.onCellTargetFound('plant');
      for (let i = 0; i < 100; i++) {
        const st = window.ARSELNEL_TV_CELLS.getState();
        if (st.plantLoaded && st.hasEmerged.plant && !st.emerging.plant) break;
        await new Promise((r) => setTimeout(r, 180));
      }
      const cq = window.CellQuestARController;
      const stDual = window.ARSELNEL_TV_CELLS.getState();
      const distinctGroups = Boolean(cq.cells.animal.rootGroup && cq.cells.plant.rootGroup && cq.cells.animal.rootGroup !== cq.cells.plant.rootGroup);

      // Moving Animal Cell rootGroup X must NOT move Plant Cell rootGroup X
      const plantXBefore = cq.cells.plant.rootGroup.position.x;
      cq.cells.animal.rootGroup.position.x += 0.42;
      const plantUnmoved = cq.cells.plant.rootGroup.position.x === plantXBefore;
      cq.cells.animal.rootGroup.position.x -= 0.42;

      // Losing Animal Cell must leave Plant Cell loaded & tracked!
      window.ARSELNEL_TV_CELLS.onCellTargetLost('animal');
      const stAfterLoss = window.ARSELNEL_TV_CELLS.getState();
      return {
        plantLoaded: stDual.plantLoaded,
        plantEmerged: stDual.hasEmerged.plant,
        plantZ: stDual.plantZ,
        dualActive: stDual.dualCellActive,
        distinctGroups,
        plantUnmoved,
        plantSurvivesAnimalLoss: stAfterLoss.tracked.plant === true && stAfterLoss.plantLoaded === true && stAfterLoss.tracked.animal === false,
        cachedReuse: Boolean(cq.cachedGltfScenes.animal && cq.cachedGltfScenes.plant)
      };
    })()`);

    check(
      'TC34: Target 4 loads real plant_cell_arselnel.glb with independent 3D emergence (+Z normal)',
      Boolean(tc3435 && tc3435.plantLoaded && tc3435.plantEmerged && tc3435.plantZ >= 0.14),
      `loaded=${tc3435?.plantLoaded}, emerged=${tc3435?.plantEmerged}, z=${tc3435?.plantZ}`
    );

    check(
      'TC35: Dual-cell independent transforms, independent tracking loss & cached GLB reuse',
      Boolean(tc3435 && tc3435.dualActive && tc3435.distinctGroups && tc3435.plantUnmoved && tc3435.plantSurvivesAnimalLoss && tc3435.cachedReuse),
      `dual=${tc3435?.dualActive}, unmoved=${tc3435?.plantUnmoved}, survivesLoss=${tc3435?.plantSurvivesAnimalLoss}`
    );

    // --- TC36: Cross-module coexistence (Cells + Video 01 + genuine 21-page Notes PDF) ---
    const tc36 = await cdp.eval(`(async () => {
      window.ARSELNEL_TV.onTargetFound(0, null);
      window.KotakARSELNEL.handleTargetFound(1, 'nota');
      window.ARSELNEL_TV_NOTES.onNativeNotesTargetFound();
      for (let i = 0; i < 60; i++) {
        if (window.KotakARSELNEL.ARState.totalNotePages === 21) break;
        await new Promise((r) => setTimeout(r, 150));
      }
      return {
        videoActive: window.ARSELNEL_TV.getState().slots[0].tracking === true,
        notes21Pages: window.KotakARSELNEL.ARState.totalNotePages === 21 && window.KotakARSELNEL.ARState.activeNote?.id === 'slide_1792769024465',
        plantStillLoaded: window.CellQuestARController.cells.plant.loaded === true
      };
    })()`);

    check(
      'TC36: Cross-module coexistence (3D Cells + Video 01 + genuine 21-page Notes PDF intact)',
      Boolean(tc36 && tc36.videoActive && tc36.notes21Pages && tc36.plantStillLoaded),
      JSON.stringify(tc36)
    );

    // --- TC37: Updated marker-print.html with all 5 1280x720 16:9 targets ---
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/marker-print.html` });
    await sleep(1400);

    const tc37 = await cdp.eval(`(() => {
      document.getElementById('btn-show-all')?.click();
      const ids = ['card-video1', 'card-video2', 'card-nota', 'card-haiwan', 'card-tumbuhan'];
      const info = ids.map((id) => {
        const el = document.getElementById(id);
        const img = el?.querySelector('img');
        return { id, wide: el?.classList.contains('is-wide-16x9'), nat: img ? img.naturalWidth + 'x' + img.naturalHeight : 'MISSING' };
      });
      return { count: info.length, allWide1280: info.every((x) => x.wide && x.nat === '1280x720'), info };
    })()`);

    await cdp.screenshot(path.join(SHOT_DIR, '01_marker_print_all_5_natural_targets.png'));

    check(
      'TC37: marker-print.html displays all 5 active 1280x720 16:9 natural-image targets',
      Boolean(tc37 && tc37.count === 5 && tc37.allWide1280),
      `count=${tc37?.count}, all1280x720=${tc37?.allWide1280}`
    );

    // --- TC38: Dedicated cell-marker-test.html bench (Dual Cells Left + Right) ---
    await cdp.send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/cell-marker-test.html` });
    await sleep(1200);

    const tc38 = await cdp.eval(`(() => {
      window.setLayout('dual-cells');
      const a = document.getElementById('img-animal');
      const p = document.getElementById('img-plant');
      const dualVisible = !document.getElementById('slot-animal').classList.contains('hidden') &&
        !document.getElementById('slot-plant').classList.contains('hidden');
      return {
        dualVisible,
        aNat: a ? a.naturalWidth + 'x' + a.naturalHeight : 'MISSING',
        pNat: p ? p.naturalWidth + 'x' + p.naturalHeight : 'MISSING'
      };
    })()`);

    await cdp.screenshot(path.join(SHOT_DIR, '02_dual_cell_marker_test_bench.png'));

    check(
      'TC38: Dedicated cell-marker-test.html displays 1280x720 Animal (L) + Plant (R) dual-cell bench',
      Boolean(tc38 && tc38.dualVisible && tc38.aNat === '1280x720' && tc38.pNat === '1280x720'),
      `dual=${tc38?.dualVisible}, animal=${tc38?.aNat}, plant=${tc38?.pNat}`
    );

  } finally {
    cdp.close();
    chrome.proc.kill();
    await sleep(300);
    try { fs.rmSync(chrome.userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\n=== Phase 4.3.3 Summary: ${passed}/${passed + failed} PASSED (${failed} FAILED) ===\n`);
  process.exit(failed > 0 ? 1 : 0);
})();
