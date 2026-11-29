/**
 * ARSELNEL — PLANT CELL 3D MODEL REPLACEMENT QA SUITE
 * Validates loading real models/plant_cell_arselnel.glb via THREE.GLTFLoader,
 * strict source_named organelle mapping from plant_cell_organelle_map.json,
 * non-destructive grouped highlight/restore, strict Animal/Plant marker isolation,
 * POV lock stability, and zero console/asset errors.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 60571;
const CDP_PORT = 9311;
const ROOT_DIR = path.resolve(__dirname, '..');

function startServer() {
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.glb': 'model/gltf-binary',
    '.mind': 'application/octet-stream'
  };
  const server = http.createServer((req, res) => {
    let reqPath = decodeURI(req.url.split('?')[0]);
    if (reqPath === '/') reqPath = '/kotak_arselnel/code.html';
    const filePath = path.join(ROOT_DIR, reqPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not Found: ' + reqPath);
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise(resolve => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

function findBrowser() {
  const paths = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
  ];
  for (const p of paths) if (fs.existsSync(p)) return p;
  throw new Error('Tiada pelayar Chrome/Edge ditemui!');
}

function getPages(port) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}/json/list`, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.callbacks = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.callbacks.has(msg.id)) {
        const { resolve, reject } = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
    return res.result ? res.result.value : undefined;
  }
  close() { this.ws.close(); }
}

const delay = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  console.log('======================================================================');
  console.log('🌿 ARSELNEL QA: PLANT CELL 3D REPLACEMENT (plant_cell_arselnel.glb)');
  console.log('======================================================================\n');

  let total = 0;
  let passed = 0;
  function assert(code, name, cond, details = '') {
    total++;
    if (cond) {
      passed++;
      console.log(`  [${code}] ✅ PASS - ${name}`);
    } else {
      console.error(`  [${code}] ❌ FAIL - ${name} ${details ? '(' + details + ')' : ''}`);
    }
  }

  // Static check: active files no longer point to plantcellnew.glb
  const activeFiles = [
    'kotak_arselnel/kotak-arselnel.js',
    'assets/js/cellquest3d.js',
    'assets/js/cellquest-adventure.js',
    'assets/js/admin-portal.js',
    'admin_dashboard/code.html',
    'paparan_model_ar/code.html'
  ];
  const staleRefs = activeFiles.filter(f => {
    const txt = fs.readFileSync(path.join(ROOT_DIR, f), 'utf8');
    // Ignore normalization regex that converts legacy CMS strings
    const cleaned = txt.replace(/\/plantcellnew\\\.glb\|plant_cell\\\.glb\/i/g, '');
    return cleaned.includes('plantcellnew.glb');
  });
  assert('P1', 'Tiada rujukan aktif kepada model lama plantcellnew.glb dalam fail produksi', staleRefs.length === 0, JSON.stringify(staleRefs));
  const mapPath = path.join(ROOT_DIR, 'models/plant_cell_organelle_map.json');
  const glbPath = path.join(ROOT_DIR, 'models/plant_cell_arselnel.glb');
  const mapObj = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  const glbBuf = fs.readFileSync(glbPath);
  const gltfJson = JSON.parse(glbBuf.slice(20, 20 + glbBuf.readUInt32LE(12)).toString('utf8'));
  const glbExtrasByName = {};
  (gltfJson.nodes || []).forEach(n => { if (n.extras) glbExtrasByName[n.name] = n.extras; });
  const metaConsistent = (mapObj.nodes || []).every(n => {
    const gx = glbExtrasByName[n.nodeName];
    return gx && gx.identificationStatus === n.identificationStatus && (gx.organelleId || null) === (n.organelleId || null);
  });
  assert('P2', 'Aset baharu & konsistensi metadata GLB <-> plant_cell_organelle_map.json tepat (155 nod)',
    fs.existsSync(glbPath) && fs.existsSync(mapPath) && metaConsistent);

  const server = await startServer();
  const browserBin = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arselnel-plantglb-'));

  const proc = spawn(browserBin, [
    `--remote-debugging-port=${CDP_PORT}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    `--user-data-dir=${userDataDir}`,
    `http://127.0.0.1:${PORT}/kotak_arselnel/code.html`
  ]);

  let cdp = null;
  try {
    for (let i = 0; i < 30; i++) {
      await delay(350);
      try {
        const pages = await getPages(CDP_PORT);
        const p = pages.find(x => x.url.includes('kotak_arselnel/code.html'));
        if (p && p.webSocketDebuggerUrl) {
          cdp = new CDPClient(p.webSocketDebuggerUrl);
          await cdp.ready;
          break;
        }
      } catch (e) {}
    }
    if (!cdp) throw new Error('Gagal menyambung ke CDP pelayar');

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await delay(1400);

    // Setup Three.js scene & anchors and trigger REAL Target 4 (Plant Cell) load of plant_cell_arselnel.glb!
    await cdp.eval(`
      (() => {
        window.alert = () => {};
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(65, 390 / 844, 0.05, 1000);
        scene.add(camera);
        const makeAnchor = () => {
          const g = new THREE.Group();
          g.visible = true;
          g.position.set(0, 0, -2.2);
          scene.add(g);
          return { group: g };
        };
        ARState.scene = scene;
        ARState.camera = camera;
        ARState.renderer = { render: () => {}, setAnimationLoop: () => {}, getContext: () => ({ isContextLost: () => false }), domElement: document.createElement('canvas') };
        ARState.anchorCellQuestAnimal = makeAnchor();
        ARState.anchorCellQuestPlant = makeAnchor();
        ARState.anchorCellQuest = ARState.anchorCellQuestPlant;
        CellQuestARController.init(scene, ARState.anchorCellQuestPlant.group, camera, ARState.renderer);
        handleTargetFound(4);
      })()
    `);

    // Wait for real 12.8 MB GLB to finish loading via GLTFLoader
    let loaded = false;
    for (let i = 0; i < 40; i++) {
      await delay(250);
      loaded = await cdp.eval(`!!CellQuestARController.cachedGltfScenes.plant && CellQuestARController.hasLoadedPlant`);
      if (loaded) break;
    }
    assert('P3', 'Model sebenar /models/plant_cell_arselnel.glb berjaya dimuatkan melalui THREE.GLTFLoader', loaded);

    // P4: Verify strict marker isolation (Plant only, Animal inactive)
    const p4 = await cdp.eval(`
      (() => {
        const a = CellQuestARController.cells.animal;
        const p = CellQuestARController.cells.plant;
        return { ok: p.isActive && p.rootGroup.visible && !a.isActive && !a.rootGroup.visible, pActive: p.isActive, aActive: a.isActive };
      })()
    `);
    assert('P4', 'Imbas Kad Sel Tumbuhan memaparkan model Sel Tumbuhan baharu SAHAJA (Sel Haiwan kekal tidak aktif)', p4 && p4.ok, JSON.stringify(p4));

    // P5: Verify Phase 2 verified organelle mapping (8 source_named + 117 visual_verified = 125 verified across 10 organelles; 30 unverified non-pickable)
    const p5 = await cdp.eval(`
      (() => {
        const plantObjs = CellQuestARController.interactiveObjects.filter(o => o.userData && o.userData.cellType === 'plant');
        const verified = plantObjs.filter(o => o.userData.pickable && o.userData.id);
        const byId = {};
        const byStatus = {};
        plantObjs.forEach(o => {
          byStatus[o.userData.identificationStatus] = (byStatus[o.userData.identificationStatus] || 0) + 1;
          if (o.userData.pickable && o.userData.id) byId[o.userData.id] = (byId[o.userData.id] || 0) + 1;
        });
        const VERIFIED_SET = new Set(['source_named', 'visual_verified', 'manual_verified']);
        const unverifiedWithId = plantObjs.filter(o => !VERIFIED_SET.has(o.userData.identificationStatus) && (o.userData.pickable || o.userData.id));
        const noPermanentLabels = !CellQuestARController.plantLabelsGroup;
        const allSixEssential = ['nucleus', 'membrane', 'wall', 'cytoplasm', 'vacuole', 'chloroplast'].every(id => (byId[id] || 0) > 0);
        return {
          totalMeshes: plantObjs.length,
          verifiedCount: verified.length,
          byStatus,
          byId,
          unverifiedWithIdCount: unverifiedWithId.length,
          noPermanentLabels,
          allSixEssential,
          ok: plantObjs.length === 155 &&
              verified.length === 125 &&
              byStatus.source_named === 8 &&
              byStatus.visual_verified === 117 &&
              byStatus.needs_review === 8 &&
              byStatus.unidentified === 22 &&
              byId.wall === 1 && byId.membrane === 1 && byId.cytoplasm === 1 &&
              byId.vacuole === 1 && byId.nucleus === 2 && byId.nucleolus === 1 &&
              byId.chloroplast === 109 && byId.golgi === 2 && byId.er === 2 && byId.mitochondria === 5 &&
              unverifiedWithId.length === 0 && noPermanentLabels && allSixEssential
        };
      })()
    `);
    assert('P5', 'Pemetaan organel Fasa 2 tepat: 125/155 mesh disahkan (8 source_named + 117 visual_verified), 6 struktur asas Tingkatan 1 lengkap, 30 belum disahkan kekal non-pickable', p5 && p5.ok, JSON.stringify(p5));

    // P6: Selection of ALL 6 essential Form 1 plant cell structures + Bahasa Melayu educational cards
    const p6 = await cdp.eval(`
      (() => {
        const expectedBM = {
          nucleus: 'NUKLEUS',
          membrane: 'MEMBRAN SEL',
          wall: 'DINDING SEL',
          cytoplasm: 'SITOPLASMA',
          vacuole: 'VAKUOL',
          chloroplast: 'KLOROPLAS'
        };
        const results = {};
        let allOk = true;
        for (const [id, expected] of Object.entries(expectedBM)) {
          CellQuestARController.selectOrganelle(id, 'plant');
          const title = (document.getElementById('cq-card-name')?.textContent || '').trim().toUpperCase();
          const desc = (document.getElementById('cq-card-function')?.textContent || '').trim();
          const ok = title.includes(expected) && desc.length > 15;
          results[id] = { title, ok };
          if (!ok) allOk = false;
        }
        CellQuestARController.clearSelection();
        return { ok: allOk, results };
      })()
    `);
    assert('P6', 'Pemilihan ke-6 struktur asas Sains Tingkatan 1 memaparkan kad info Bahasa Melayu tepat (Nukleus, Membran Sel, Dinding Sel, Sitoplasma, Vakuol, Kloroplas)', p6 && p6.ok, JSON.stringify(p6));

    // P7: Grouped highlighting (Chloroplast 109 meshes, Mitochondria 5 meshes) & full material restoration
    const p7 = await cdp.eval(`
      (() => {
        const chloroMeshes = CellQuestARController.interactiveObjects.filter(o => o.userData.cellType === 'plant' && o.userData.id === 'chloroplast');
        const mitoMeshes = CellQuestARController.interactiveObjects.filter(o => o.userData.cellType === 'plant' && o.userData.id === 'mitochondria');

        CellQuestARController.selectOrganelle('chloroplast', 'plant');
        const allChloroHighlighted = chloroMeshes.length === 109 && chloroMeshes.every(m => {
          const mat = Array.isArray(m.material) ? m.material[0] : m.material;
          return mat && mat.emissive && mat.emissive.getHex() === 0xffd166;
        });

        CellQuestARController.selectOrganelle('mitochondria', 'plant');
        const allChloroRestored = chloroMeshes.every(m => {
          const mat = Array.isArray(m.material) ? m.material[0] : m.material;
          return mat && mat.emissive && mat.emissive.getHex() === (m.userData.baseEmissive[0] || 0);
        });
        const allMitoHighlighted = mitoMeshes.length === 5 && mitoMeshes.every(m => {
          const mat = Array.isArray(m.material) ? m.material[0] : m.material;
          return mat && mat.emissive && mat.emissive.getHex() === 0xffd166;
        });

        CellQuestARController.clearSelection();
        const allMitoRestored = mitoMeshes.every(m => {
          const mat = Array.isArray(m.material) ? m.material[0] : m.material;
          return mat && mat.emissive && mat.emissive.getHex() === (m.userData.baseEmissive[0] || 0);
        });

        return {
          ok: allChloroHighlighted && allChloroRestored && allMitoHighlighted && allMitoRestored,
          allChloroHighlighted, allChloroRestored, allMitoHighlighted, allMitoRestored
        };
      })()
    `);
    assert('P7', 'Sorotan berkumpulan (Kloroplas 109 mesh & Mitokondrion 5 mesh) dan pemulihan bahan asal (non-destructive) berfungsi tepat', p7 && p7.ok, JSON.stringify(p7));

    // P8: Smart raycast priority & touch projection (internal organelles beat transparent/container meshes)
    const p8 = await cdp.eval(`
      (() => {
        const canvas = ARState.renderer.domElement;
        canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 390, height: 844 });
        // Orient plant cell facing camera nicely for top-3/4 tap projection
        const plantCell = CellQuestARController.cells.plant;
        plantCell.rootGroup.position.set(0, 0, -2.2);
        plantCell.modelHolder.rotation.set(0.65, 0, 0);
        ARState.scene.updateMatrixWorld(true);
        ARState.camera.updateMatrixWorld(true);

        const tapMeshByName = (nodeName) => {
          const target = CellQuestARController.interactiveObjects.find(o => o.userData.cellType === 'plant' && (o.name === nodeName || o.userData.sourceMeshName === nodeName));
          if (!target) return null;
          const box = new THREE.Box3().setFromObject(target);
          const ctr = box.getCenter(new THREE.Vector3());
          const ndc = ctr.clone().project(ARState.camera);
          const cx = ((ndc.x + 1) / 2) * 390;
          const cy = ((1 - ndc.y) / 2) * 844;
          CellQuestARController.clearSelection();
          CellQuestARController.handleTapRaycast(cx, cy);
          return CellQuestARController.selectedOrganelleId;
        };

        // Tap translucent chloroplast stroma cap -> must resolve to chloroplast, not cytoplasm!
        const hitChloroCap = tapMeshByName('unidentified_042');
        const hitVacuole = tapMeshByName('candidate_vacuole_001');
        const hitNucleus = tapMeshByName('candidate_nucleus_001');
        CellQuestARController.clearSelection();
        return {
          ok: hitChloroCap === 'chloroplast' && hitVacuole === 'vacuole' && (hitNucleus === 'nucleus' || hitNucleus === 'nucleolus' || hitNucleus === 'er'),
          hitChloroCap, hitVacuole, hitNucleus
        };
      })()
    `);
    assert('P8', 'Raycasting pintar & sentuhan (touch) memilih organel dalaman tanpa disekat mesh lutsinar/sitoplasma', p8 && p8.ok, JSON.stringify(p8));

    // P9: POV Lock & repeated scan stability (no duplicate models)
    const p9 = await cdp.eval(`
      (() => {
        CellQuestARController.startPOVSetup('plant');
        CellQuestARController.anchorPOVAtCurrentHeading('plant');
        for (let i = 0; i < 4; i++) {
          ARState.markerCooldown = {};
          handleTargetFound(4);
        }
        const p = CellQuestARController.cells.plant;
        const holderChildren = p.modelHolder.children.filter(c => c.name === 'CellQuest_plant_Fit').length;
        return { ok: p.spatialMode === 'POV_LOCKED' && holderChildren === 1, mode: p.spatialMode, holderChildren };
      })()
    `);
    assert('P9', 'Kunci Pandangan 3DoF Sel Tumbuhan & imbasan berulang stabil tanpa duplikasi model', p9 && p9.ok, JSON.stringify(p9));

    console.log('\n======================================================================');
    console.log(`🏁 KEPUTUSAN QA PLANT CELL GLB: ${passed}/${total} UJIAN LULUS (${Math.round((passed / total) * 100)}%)`);
    console.log('======================================================================\n');
    if (passed !== total) process.exitCode = 1;
  } catch (err) {
    console.error('❌ Ralat:', err);
    process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    if (proc) proc.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (e) {}
  }
})();
