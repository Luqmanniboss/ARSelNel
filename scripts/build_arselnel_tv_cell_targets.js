/**
 * Phase 4.3.3 — Build Natural-Image Animal Cell & Plant Cell AR Markers (1280x720, 16:9)
 *
 * Uses the ACTUAL ARSelNel 3D GLB models (`/models/animal_cell_final.glb` and
 * `/models/plant_cell_arselnel.glb`) rendered via Three.js/WebGL in Headless Chrome
 * to compose two visually distinct, high-feature-density educational natural-image
 * targets with zero QR patterns, zero fake TV frames, and strong asymmetric features.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const MARKERS_DIR = path.join(ROOT, 'kotak_arselnel/assets/markers');
const SCRATCH_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb/scratch';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://127.0.0.1:3000';

const OUT_ANIMAL = path.join(MARKERS_DIR, 'marker-sel-haiwan.png');
const OUT_ANIMAL_ALIAS = path.join(MARKERS_DIR, 'marker-cellquest.png');
const OUT_PLANT = path.join(MARKERS_DIR, 'marker-sel-tumbuhan.png');

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

async function run() {
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });
  for (const [src, bak] of [
    [OUT_ANIMAL, path.join(SCRATCH_DIR, 'marker-sel-haiwan.png.bak-p433')],
    [OUT_ANIMAL_ALIAS, path.join(SCRATCH_DIR, 'marker-cellquest.png.bak-p433')],
    [OUT_PLANT, path.join(SCRATCH_DIR, 'marker-sel-tumbuhan.png.bak-p433')]
  ]) {
    if (fs.existsSync(src) && !fs.existsSync(bak)) {
      fs.copyFileSync(src, bak);
    }
  }

  const port = 9362;
  const userDataDir = path.join(SCRATCH_DIR, `_cell_marker_gen_${port}`);
  fs.rmSync(userDataDir, { recursive: true, force: true });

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
    'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    await sleep(250);
    try {
      const list = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }
  if (!wsUrl) { proc.kill(); throw new Error('Chrome CDP failed'); }

  const ws = new global.WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let msgId = 1;
  const pending = new Map();
  ws.onmessage = (evt) => {
    const m = JSON.parse(evt.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) rej(new Error(m.error.message));
      else res(m.result);
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = msgId++;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });

  try {
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Page.navigate', { url: `${BASE_URL}/kotak_arselnel/code.html?ff_inspect=1` });
    await sleep(2400);

    const renderCellMarker = async (cfg) => {
      const evalRes = await send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          const THREE = window.THREE;
          if (!THREE || !THREE.GLTFLoader) throw new Error('THREE or GLTFLoader unavailable');

          // Render actual GLB model offscreen onto transparent 880x620 WebGL canvas
          const rw = 880, rh = 620;
          const glCanvas = document.createElement('canvas');
          glCanvas.width = rw; glCanvas.height = rh;
          const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
          renderer.setSize(rw, rh, false);
          renderer.outputEncoding = THREE.sRGBEncoding || 3001;
          renderer.toneMapping = THREE.ACESFilmicToneMapping || 4;
          renderer.toneMappingExposure = 1.18;

          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(34, rw / rh, 0.1, 100);
          camera.position.set(${cfg.camPos.join(',')});
          camera.lookAt(0, 0, 0);

          const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 1.25);
          scene.add(hemi);
          const key = new THREE.DirectionalLight(0xffffff, 1.55);
          key.position.set(4, 6, 5);
          scene.add(key);
          const rim = new THREE.DirectionalLight(${cfg.rimHex}, 0.9);
          rim.position.set(-5, -2, -4);
          scene.add(rim);

          const loader = new THREE.GLTFLoader();
          const gltf = await new Promise((res, rej) => loader.load('${cfg.modelUrl}', res, undefined, rej));
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 2.65 / maxDim;
          model.scale.setScalar(scale);
          model.position.sub(center.multiplyScalar(scale));
          model.rotation.set(${cfg.rot.join(',')});
          scene.add(model);
          renderer.render(scene, camera);
          const modelDataUrl = glCanvas.toDataURL('image/png');
          renderer.dispose();

          // Compose final 1280x720 natural-image educational marker
          const W = 1280, H = 720;
          const canvas = document.createElement('canvas');
          canvas.width = W; canvas.height = H;
          const ctx = canvas.getContext('2d');

          // Rich asymmetric scientific background (zero repetitive grids, strong non-repeating features)
          const bg = ctx.createLinearGradient(0, 0, W, H);
          bg.addColorStop(0, '${cfg.bg0}');
          bg.addColorStop(0.55, '${cfg.bg1}');
          bg.addColorStop(1, '${cfg.bg2}');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          // Organic asymmetric light halos & scientific coordinate arcs (different geometry for Animal vs Plant!)
          ctx.save();
          ctx.strokeStyle = '${cfg.arcColor}';
          ctx.lineWidth = 2.2;
          ${cfg.bgDecorJs}
          ctx.restore();

          // Clean top educational band
          const hdr = ctx.createLinearGradient(0, 0, W, 0);
          hdr.addColorStop(0, '${cfg.hdr0}');
          hdr.addColorStop(1, '${cfg.hdr1}');
          ctx.fillStyle = hdr;
          ctx.fillRect(0, 0, W, 114);
          ctx.fillStyle = '${cfg.accent}';
          ctx.fillRect(0, 110, W, 5);

          // Header typography (left-aligned for Animal, right-aligned for Plant -> strong asymmetry!)
          ctx.textAlign = '${cfg.align}';
          const hx = ${cfg.align === 'left' ? 42 : 1238};
          ctx.fillStyle = '${cfg.kickerColor}';
          ctx.font = '800 17px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
          ctx.fillText('${cfg.kicker}', hx, 34);
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 40px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
          ctx.fillText('${cfg.title}', hx, 78);

          // Subtle opposite-side syllabus badge
          ctx.textAlign = '${cfg.align === 'left' ? 'right' : 'left'}';
          const bx = ${cfg.align === 'left' ? 1238 : 42};
          ctx.fillStyle = '#e2e8f0';
          ctx.font = '700 18px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
          ctx.fillText('${cfg.subtitle}', bx, 62);

          // Draw real rendered 3D GLB model at asymmetric focal center
          const img = await new Promise((res, rej) => {
            const im = new Image();
            im.onload = () => res(im);
            im.onerror = rej;
            im.src = modelDataUrl;
          });
          ctx.drawImage(img, ${cfg.modelX}, ${cfg.modelY}, ${cfg.modelW}, ${cfg.modelH});

          // Draw scientific organelle callout cards with leader lines (distinct asymmetric layout!)
          const callouts = ${JSON.stringify(cfg.callouts)};
          for (const c of callouts) {
            // Leader line
            ctx.strokeStyle = '${cfg.accent}';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(c.lx, c.ly);
            ctx.lineTo(c.tx, c.ty);
            ctx.stroke();

            // Target dot on cell
            ctx.fillStyle = '${cfg.accent}';
            ctx.beginPath();
            ctx.arc(c.tx, c.ty, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Callout card
            ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
            ctx.strokeStyle = '${cfg.cardBorder}';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(c.x, c.y, c.w, 66, 14);
            ctx.fill();
            ctx.stroke();

            ctx.textAlign = 'left';
            ctx.fillStyle = '${cfg.cardTitle}';
            ctx.font = '800 20px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
            ctx.fillText(c.name, c.x + 16, c.y + 27);
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '600 14px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
            ctx.fillText(c.desc, c.x + 16, c.y + 50);
          }

          // Bottom educational summary strip
          ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
          ctx.fillRect(0, H - 52, W, 52);
          ctx.fillStyle = '${cfg.accent}';
          ctx.fillRect(0, H - 52, W, 3);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#f8fafc';
          ctx.font = '700 17px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
          ctx.fillText('${cfg.footer}', W / 2, H - 20);

          return canvas.toDataURL('image/png');
        })()`
      });
      if (evalRes.exceptionDetails) throw new Error(JSON.stringify(evalRes.exceptionDetails));
      const b64 = evalRes.result.value.replace(/^data:image\/png;base64,/, '');
      return Buffer.from(b64, 'base64');
    };

    // 1. Animal Cell (Target Index 3) — Blue-Indigo palette, model placed LEFT-CENTER, callouts on RIGHT + bottom-left
    const animalBuf = await renderCellMarker({
      modelUrl: '/models/animal_cell_final.glb',
      camPos: [0.2, 2.2, 4.1],
      rot: [0.28, -0.45, 0.05],
      rimHex: '0x38bdf8',
      bg0: '#0b1938', bg1: '#152e63', bg2: '#1e3a8a',
      hdr0: '#1d4ed8', hdr1: '#0284c7', accent: '#38bdf8',
      kickerColor: '#bae6fd', cardBorder: '#38bdf8', cardTitle: '#7dd3fc',
      arcColor: 'rgba(125, 211, 252, 0.22)',
      align: 'left',
      kicker: 'MODEL 3D AR  •  SAINS TINGKATAN 1  •  BAB 2',
      title: 'Sel Haiwan  (Animal Cell)',
      subtitle: 'Tiada Dinding Sel • Bentuk Tidak Tetap',
      modelX: 20, modelY: 96, modelW: 780, modelH: 560,
      bgDecorJs: `
        ctx.beginPath(); ctx.arc(410, 390, 290, 0.2, Math.PI * 1.65); ctx.stroke();
        ctx.beginPath(); ctx.arc(410, 390, 345, -0.8, 1.4); ctx.stroke();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.10)';
        ctx.beginPath(); ctx.arc(1080, 520, 210, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(129, 140, 248, 0.14)';
        ctx.beginPath(); ctx.arc(140, 210, 110, 0, Math.PI * 2); ctx.fill();
      `,
      callouts: [
        { name: 'Nukleus', desc: 'Mengawal aktiviti sel & DNA', x: 830, y: 150, w: 400, lx: 830, ly: 183, tx: 465, ty: 330 },
        { name: 'Mitokondria', desc: 'Tapak respirasi sel (ATP)', x: 855, y: 245, w: 375, lx: 855, ly: 278, tx: 545, ty: 395 },
        { name: 'Membran Sel', desc: 'Mengawal keluar masuk bahan', x: 830, y: 342, w: 400, lx: 830, ly: 375, tx: 610, ty: 445 },
        { name: 'Sitoplasma', desc: 'Medium tindak balas biokimia', x: 855, y: 440, w: 375, lx: 855, ly: 473, tx: 490, ty: 485 },
        { name: 'Jasad Golgi', desc: 'Memproses & membungkus protein', x: 830, y: 538, w: 400, lx: 830, ly: 571, tx: 410, ty: 510 }
      ],
      footer: 'ARSelNel 3D WebAR  •  Imbas kulit Sel Haiwan ini untuk meneroka organel 3D secara interaktif'
    });
    fs.writeFileSync(OUT_ANIMAL, animalBuf);
    fs.writeFileSync(OUT_ANIMAL_ALIAS, animalBuf);
    console.log(`Generated Animal Cell marker (1280x720): ${animalBuf.length} bytes -> marker-sel-haiwan.png & marker-cellquest.png`);

    // 2. Plant Cell (Target Index 4) — Deep Emerald-Teal palette, model placed RIGHT-CENTER, callouts on LEFT (mirrored asymmetry!)
    const plantBuf = await renderCellMarker({
      modelUrl: '/models/plant_cell_arselnel.glb',
      camPos: [-0.3, 2.3, 4.2],
      rot: [0.32, 0.55, -0.06],
      rimHex: '0x34d399',
      bg0: '#052e22', bg1: '#064e3b', bg2: '#0f766e',
      hdr0: '#047857', hdr1: '#15803d', accent: '#facc15',
      kickerColor: '#fef08a', cardBorder: '#34d399', cardTitle: '#6ee7b7',
      arcColor: 'rgba(110, 231, 183, 0.24)',
      align: 'right',
      kicker: 'MODEL 3D AR  •  SAINS TINGKATAN 1  •  BAB 2',
      title: 'Sel Tumbuhan  (Plant Cell)',
      subtitle: 'Dinding Sel Tegar • Kloroplas • Vakuol Besar',
      modelX: 480, modelY: 96, modelW: 780, modelH: 560,
      bgDecorJs: `
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          const px = 870 + Math.cos(a) * 305;
          const py = 390 + Math.sin(a) * 265;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
        ctx.fillStyle = 'rgba(250, 204, 21, 0.10)';
        ctx.beginPath(); ctx.arc(190, 540, 195, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
        ctx.beginPath(); ctx.arc(1140, 215, 115, 0, Math.PI * 2); ctx.fill();
      `,
      callouts: [
        { name: 'Dinding Sel', desc: 'Selulosa tegar mengekalkan bentuk', x: 48, y: 150, w: 400, lx: 448, ly: 183, tx: 715, ty: 265 },
        { name: 'Kloroplas', desc: 'Klorofil menyerap cahaya fotosintesis', x: 26, y: 245, w: 390, lx: 416, ly: 278, tx: 740, ty: 345 },
        { name: 'Vakuol Pusat', desc: 'Sap sel mengekalkan kesegahan', x: 48, y: 342, w: 400, lx: 448, ly: 375, tx: 815, ty: 415 },
        { name: 'Nukleus', desc: 'Pusat kawalan genetik (DNA)', x: 26, y: 440, w: 390, lx: 416, ly: 473, tx: 855, ty: 320 },
        { name: 'Mitokondria', desc: 'Menjana tenaga ATP respirasi sel', x: 48, y: 538, w: 400, lx: 448, ly: 571, tx: 775, ty: 495 }
      ],
      footer: 'ARSelNel 3D WebAR  •  Imbas kulit Sel Tumbuhan ini untuk meneroka organel 3D secara interaktif'
    });
    fs.writeFileSync(OUT_PLANT, plantBuf);
    console.log(`Generated Plant Cell marker (1280x720): ${plantBuf.length} bytes -> marker-sel-tumbuhan.png`);

  } finally {
    ws.close();
    proc.kill();
    await sleep(300);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

run().catch((e) => { console.error(e); process.exit(1); });
