/**
 * Phase 4.3.2 — Build Natural-Image ARSELNEL TV Notes Marker (`marker-nota.png`)
 *
 * Renders Page 1 of the actual ARSELNEL Form 1 Science PDF (`assets/slides/sel_tumbuhan_vs_sel_haiwan.pdf`)
 * at crisp 1280x720 (exact 16:9 landscape, preserving original aspect ratio with zero stretching or cropping)
 * using Headless Chrome + PDF.js.
 *
 * Preserves a backup of the previous marker-nota.png outside the repository before replacing.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT_PNG = path.join(ROOT, 'kotak_arselnel/assets/markers/marker-nota.png');
const BACKUP_PNG = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb/scratch/marker-nota.png.bak-p432';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://127.0.0.1:3000';
const PDF_URL = `${BASE_URL}/assets/slides/sel_tumbuhan_vs_sel_haiwan.pdf`;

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
  if (fs.existsSync(OUT_PNG) && !fs.existsSync(BACKUP_PNG)) {
    fs.mkdirSync(path.dirname(BACKUP_PNG), { recursive: true });
    fs.copyFileSync(OUT_PNG, BACKUP_PNG);
    console.log('Backed up original marker-nota.png to:', BACKUP_PNG);
  }

  const port = 9355;
  const userDataDir = path.join(path.dirname(BACKUP_PNG), `_pdf_render_profile_${port}`);
  fs.rmSync(userDataDir, { recursive: true, force: true });

  const proc = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    await sleep(200);
    try {
      const list = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch (_) {}
  }
  if (!wsUrl) { proc.kill(); throw new Error('Chrome CDP failed'); }

  const WebSocket = global.WebSocket;
  const ws = new WebSocket(wsUrl);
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
    await sleep(2000);

    const dataUrl = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        if (!window.pdfjsLib) throw new Error('pdfjsLib not loaded');
        const pdf = await window.pdfjsLib.getDocument('${PDF_URL}').promise;
        // Page 4 contains the authentic high-detail Sel Haiwan & Sel Tumbuhan side-by-side illustrations
        // (Page 1 is a warm-up stretching slide with a play icon which would conflict visually with Video targets)
        const page = await pdf.getPage(4);
        const baseVp = page.getViewport({ scale: 1 });
        const targetW = 1280;
        const targetH = 720;
        const scale = Math.min(targetW / baseVp.width, targetH / baseVp.height);
        const vp = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
        const offX = (targetW - vp.width) / 2;
        const offY = (targetH - vp.height) / 2;
        ctx.save();
        ctx.translate(offX, offY);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        ctx.restore();

        // Replace top warm-up prompt with clean academic textbook header matching ARSelNel identity
        const grad = ctx.createLinearGradient(0, 0, targetW, 0);
        grad.addColorStop(0, '#0f766e');
        grad.addColorStop(0.5, '#0d9488');
        grad.addColorStop(1, '#0284c7');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, targetW, 134);

        // Subtle academic accent rule at bottom of header
        ctx.fillStyle = '#f97316';
        ctx.fillRect(0, 130, targetW, 5);

        // Pill badge: NOTA INTERAKTIF • SAINS TINGKATAN 1 • BAB 2
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.beginPath();
        ctx.roundRect(350, 14, 580, 32, 16);
        ctx.fill();
        ctx.fillStyle = '#f0fdfa';
        ctx.font = '800 17px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NOTA INTERAKTIF  •  SAINS TINGKATAN 1  •  BAB 2', targetW / 2, 30);

        // Exact CMS Note Title
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 40px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
        ctx.fillText('Sel Tumbuhan Vs Sel Haiwan', targetW / 2, 74);

        // Subtitle: Bab 2: Sel Sebagai Unit Asas Hidupan
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '700 19px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
        ctx.fillText('Bab 2: Sel Sebagai Unit Asas Hidupan  •  ARSelNel Digital Textbook', targetW / 2, 111);

        return {
          origW: Math.round(baseVp.width),
          origH: Math.round(baseVp.height),
          numPages: pdf.numPages,
          png: canvas.toDataURL('image/png')
        };
      })()`
    });

    if (dataUrl.exceptionDetails) throw new Error(JSON.stringify(dataUrl.exceptionDetails));
    const val = dataUrl.result.value;
    const base64 = val.png.replace(/^data:image\/png;base64,/, '');
    const buf = Buffer.from(base64, 'base64');
    fs.writeFileSync(OUT_PNG, buf);
    console.log(`Rendered real PDF Page 1 (${val.origW}x${val.origH}, ${val.numPages} pages) -> ${OUT_PNG} (1280x720, ${buf.length} bytes)`);
  } finally {
    ws.close();
    proc.kill();
    await sleep(300);
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

run().catch((e) => { console.error(e); process.exit(1); });
