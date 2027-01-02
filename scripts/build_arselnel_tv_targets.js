/**
 * ARSelNel Phase 4.3.1 — Fetch Original High-Res YouTube Thumbnails &
 * Composite Printable Natural Image Targets (16:9 with Central White Circle + Orange Play Icon)
 *
 * Target 0 (Video 01): vid_1792767977048 — i9tUHVUb7zs ("Tingkatan 1 | Bab 2 | Sel Haiwan & Sel Tumbuhan")
 * Target 2 (Video 02): vid_1792768015582 — Rji_upVpeAM ("Lagu Tentang Tingkatan 1 Bab 2 : Sel Haiwan & Sel Tumbuhan")
 */
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const MARKER_DIR = path.join(ROOT, 'kotak_arselnel', 'assets', 'markers');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const VIDEOS = [
  {
    key: 'video01',
    ytId: 'i9tUHVUb7zs',
    outPng: path.join(MARKER_DIR, 'marker-video-01.png'),
    label: 'Tingkatan 1 | Bab 2 | Sel Haiwan & Sel Tumbuhan'
  },
  {
    key: 'video02',
    ytId: 'Rji_upVpeAM',
    outPng: path.join(MARKER_DIR, 'marker-video-02.png'),
    label: 'Lagu Tentang Tingkatan 1 Bab 2 : Sel Haiwan & Sel Tumbuhan'
  }
];

function downloadBuffer(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

async function fetchBestYouTubeThumb(ytId) {
  const candidates = [
    `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`,
    `https://img.youtube.com/vi/${ytId}/sddefault.jpg`,
    `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
  ];
  for (const url of candidates) {
    try {
      const buf = await downloadBuffer(url);
      if (buf && buf.length > 8000) {
        console.log(`Fetched ${url} (${Math.round(buf.length / 1024)} KB)`);
        return { url, buf };
      }
    } catch (e) {
      console.log(`Fallback from ${url}: ${e.message}`);
    }
  }
  throw new Error(`Could not fetch YouTube thumbnail for ${ytId}`);
}

async function compositeWithChrome(items) {
  const port = 9541;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ars-thumb-'));
  const chrome = spawn(CHROME, [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    'about:blank'
  ], { stdio: 'ignore' });

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    let target = null;
    for (let i = 0; i < 30; i++) {
      await sleep(200);
      try {
        const list = await new Promise((res, rej) => require('http').get(`http://127.0.0.1:${port}/json`, (r) => {
          let d = ''; r.on('data', (c) => d += c); r.on('end', () => res(JSON.parse(d)));
        }).on('error', rej));
        target = list.find((t) => t.type === 'page');
        if (target) break;
      } catch (_) {}
    }
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    let id = 1;
    const pend = new Map();
    await new Promise((r) => ws.onopen = r);
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); }
    };
    const send = (method, params = {}) => new Promise((r) => {
      const i = id++; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params }));
    });
    await send('Runtime.enable');

    for (const item of items) {
      const b64 = item.buf.toString('base64');
      const expr = `(async () => {
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/jpeg;base64,${b64}'; });
        const W = 1280, H = 720;
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const ctx = c.getContext('2d');

        // Crop-free 16:9 center-cover (removes any 4:3 letterbox bars if hqdefault/sddefault)
        const srcW = img.naturalWidth, srcH = img.naturalHeight;
        let sx = 0, sy = 0, sw = srcW, sh = srcH;
        const targetRatio = W / H;
        const srcRatio = srcW / srcH;
        if (srcRatio < targetRatio - 0.02) {
          // 4:3 YouTube thumbnail has black bars top/bottom -> crop vertically to exact 16:9 content
          sh = Math.round(srcW / targetRatio);
          sy = Math.round((srcH - sh) / 2);
        } else if (srcRatio > targetRatio + 0.02) {
          sw = Math.round(srcH * targetRatio);
          sx = Math.round((srcW - sw) / 2);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);

        // Composite subtle central white circular play button with orange play icon (matching ARSelNel video card UI)
        const cx = W / 2, cy = H / 2, r = 64;
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.38)';
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Crisp orange play triangle inside circle
        ctx.save();
        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        const triH = 44, triW = 38;
        const ox = cx - triW * 0.36;
        ctx.moveTo(ox, cy - triH / 2);
        ctx.lineTo(ox, cy + triH / 2);
        ctx.lineTo(ox + triW, cy);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        return {
          naturalW: srcW, naturalH: srcH,
          dataUrl: c.toDataURL('image/png')
        };
      })()`;

      const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      const val = res.result.value;
      const outBuf = Buffer.from(val.dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
      fs.writeFileSync(item.outPng, outBuf);
      console.log(`Generated ${item.outPng} (${Math.round(outBuf.length / 1024)} KB, src ${val.naturalW}x${val.naturalH} -> 1280x720)`);
    }

    ws.close();
  } finally {
    try { chrome.kill('SIGKILL'); } catch (_) {}
    await sleep(200);
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

async function main() {
  const fetched = [];
  for (const v of VIDEOS) {
    const { url, buf } = await fetchBestYouTubeThumb(v.ytId);
    fetched.push({ ...v, sourceUrl: url, buf });
  }
  await compositeWithChrome(fetched);
  console.log('Done! Both printable natural-image video targets ready.');
}

main().catch((e) => { console.error(e); process.exit(1); });
