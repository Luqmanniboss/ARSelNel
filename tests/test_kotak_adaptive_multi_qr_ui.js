/**
 * ARSelNel — Kotak ARSelNel Adaptive Mobile WebAR UI/UX & Multi-QR Acceptance Test Suite
 * Verifies all Section 16 acceptance scenarios across 320, 375, 390, 393, 414, 430px + Landscape.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACT_DIR = 'C:/Users/Owner/.gemini/antigravity/brain/79bd7697-b4c0-4d63-a433-1c26b97eaefb';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.mind': 'application/octet-stream'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/api/public-config') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ supabaseUrl: '', supabaseAnonKey: '' }));
      }
      let fp = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
      if (!fs.existsSync(fp)) { res.writeHead(404); return res.end('Not Found'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl); this.id = 0; this.pending = new Map();
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id); this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
      }
    };
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails)); return r.result ? r.result.value : undefined; }
  async setVP(width, height, mobile = true) { await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile }); }
  async shot(name) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, name), Buffer.from(data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (e) {} }
}

const wait = (ms) => new Promise(r => setTimeout(r, ms));

let passed = 0, failed = 0;
function check(label, cond, detail = '') {
  if (cond) { passed++; console.log(`  [PASS] ${label}${detail ? ' — ' + detail : ''}`); }
  else { failed++; console.error(`  [FAIL] ${label}${detail ? ' — ' + detail : ''}`); }
}

(async () => {
  const { server, port } = await startServer();
  const cdpPort = 9375;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kotak-adaptive-'));
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    `--remote-debugging-port=${cdpPort}`, '--headless=new', '--no-sandbox', '--disable-gpu',
    '--window-size=390,844', `--user-data-dir=${userDataDir}`, 'about:blank'
  ]);
  let cdp = null;

  try {
    for (let i = 0; i < 35; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
        const t = list.find(x => x.type === 'page');
        if (t?.webSocketDebuggerUrl) { cdp = new CDP(t.webSocketDebuggerUrl); await cdp.ready; break; }
      } catch (e) {}
      await wait(300);
    }
    await cdp.send('Page.enable');
    await cdp.setVP(390, 844, true);

    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/kotak_arselnel/code.html` });
    await wait(2800);
    // Dismiss loading/onboarding/tour overlays if present
    await cdp.eval(`(() => {
      document.getElementById('loading-screen')?.classList.add('hidden');
      document.getElementById('onboarding-modal')?.classList.add('hidden');
      document.querySelectorAll('[class*="ars-tour"], [id*="ars-tour"]').forEach(el => el.remove());
    })()`);

    // 1. Adaptive UI controller & Multi-QR registration (1 -> 2 -> 3 -> 4 QRs)
    const multiRes = await cdp.eval(`(async () => {
      const aui = window.ARSELNEL_ADAPTIVE_UI;
      const kotak = window.KotakARSELNEL;
      if (!aui || !kotak) return { error: 'Missing controllers' };

      // Register 4 simultaneous QRs: video, nota, cellquest-animal, cellquest-plant
      const st = kotak.state;
      st.activePanels.clear();
      st.activePanels.add('video');
      st.activeModule = 'video';
      if (typeof kotak.updateMultiPanelUI === 'function') kotak.updateMultiPanelUI();
      aui.syncContext({ activeModule: 'video' });
      const count1 = aui.getActiveCount();

      st.activePanels.add('nota');
      aui.syncContext({ activeModule: 'nota' });
      const count2 = aui.getActiveCount();

      st.activePanels.add('cellquest-animal');
      aui.syncContext({ activeModule: 'cellquest-animal' });
      const count3 = aui.getActiveCount();

      st.activePanels.add('cellquest-plant');
      // Show bar and test 4 QRs active while focused on Video
      const bar = document.getElementById('ar-multi-panel-bar');
      bar.classList.remove('hidden');
      st.activeModule = 'video';
      aui.syncContext({ activeModule: 'video' });
      const count4 = aui.getActiveCount();

      // Measure compact collapsed bar height & hit-test #btn-add-scan
      await new Promise(r => setTimeout(r, 200));
      const barRectCollapsed = bar.getBoundingClientRect();
      const countText = document.getElementById('multi-panel-count-text')?.innerText?.trim();
      const addBtn = document.getElementById('btn-add-scan');
      const addRect = addBtn.getBoundingClientRect();
      const hitEl = document.elementFromPoint(addRect.left + addRect.width / 2, addRect.top + addRect.height / 2);
      const addHitOk = Boolean(hitEl && (hitEl === addBtn || addBtn.contains(hitEl)));

      // Expand bar via #btn-multi-bar-toggle
      document.getElementById('btn-multi-bar-toggle').click();
      await new Promise(r => setTimeout(r, 200));
      const expanded = bar.classList.contains('is-expanded');
      const barRectExpanded = bar.getBoundingClientRect();

      return {
        count1, count2, count3, count4,
        countText,
        collapsedH: Math.round(barRectCollapsed.height),
        expanded,
        expandedH: Math.round(barRectExpanded.height),
        addHitOk,
        ctxVideo: document.body.classList.contains('ars-ctx-video')
      };
    })()`);
    check('TC01: Supports 1 -> 2 -> 3 -> 4 simultaneous QR registrations', multiRes.count1 === 1 && multiRes.count2 === 2 && multiRes.count3 === 3 && multiRes.count4 === 4, JSON.stringify({ c1: multiRes.count1, c2: multiRes.count2, c3: multiRes.count3, c4: multiRes.count4 }));
    check('TC02: Compact AR bar displays "4 Kad AR Aktif", height <= 50px collapsed, and expands on toggle', /4\s*(Kad\s*AR|QR)\s*Aktif/i.test(multiRes.countText) && multiRes.collapsedH <= 50 && multiRes.expanded, `text="${multiRes.countText}", collapsedH=${multiRes.collapsedH}px`);
    check('TC03: #btn-add-scan passes real elementFromPoint hit-test', multiRes.addHitOk === true);

    // Screenshot: Expanded compact bar
    await cdp.shot('after_mobile_bar_expanded_390x844.png');

    // Collapse bar for clean video/pointer checks
    await cdp.eval(`window.ARSELNEL_ADAPTIVE_UI.setBarExpanded(false);`);
    await wait(200);

    // 2. Context-Aware Exploded View Dock (Hidden on Video & Nota, Visible on 3D!)
    const dockRes = await cdp.eval(`(async () => {
      // Create a mock kotak exploded dock element if lazy dock hasn't mounted yet (matches exact CSS class)
      let dock = document.querySelector('.ars-exp-dock.ars-exp-ctx-kotak');
      if (!dock) {
        dock = document.createElement('div');
        dock.className = 'ars-exp-dock ars-exp-ctx-kotak';
        dock.innerHTML = '<div class="ars-exp-header">EXPLODED VIEW</div>';
        document.body.appendChild(dock);
      }
      const aui = window.ARSELNEL_ADAPTIVE_UI;
      aui.syncContext({ activeModule: 'video' });
      const dispVideo = getComputedStyle(dock).display;
      aui.syncContext({ activeModule: 'nota' });
      const dispNota = getComputedStyle(dock).display;
      aui.syncContext({ activeModule: 'cellquest-plant' });
      const disp3d = getComputedStyle(dock).display;
      // Switch back to video for next checks
      aui.syncContext({ activeModule: 'video' });
      return { dispVideo, dispNota, disp3d };
    })()`);
    check('TC04: Exploded View dock auto-hides on Video & Nota, reappears on 3D Cell', dockRes.dispVideo === 'none' && dockRes.dispNota === 'none' && dockRes.disp3d !== 'none', JSON.stringify(dockRes));

    // 3. Smart Edge-Aligned Directional Indicator (Right 78°, Left -101°, Tap-to-Expand, Auto-Hide in FOV & Immersive)
    const ptrRes = await cdp.eval(`(async () => {
      const dp = window.ARSELNEL_DIRECTION_POINTER;
      const ptr = document.getElementById('pov-offscreen-pointer');
      const aui = window.ARSELNEL_ADAPTIVE_UI;
      aui.syncContext({ activeModule: 'video', immersive: false });

      // Simulate off-screen target 78° to the right
      dp.report('cell', { targetId: 'plant', noun: 'Model', isInFront: true, effOffscreen: true, deltaYaw: 78, deltaPitch: 0 }, performance.now());
      await new Promise(r => setTimeout(r, 120));
      const rRight = ptr.getBoundingClientRect();
      const rightEdgeDist = Math.round(window.innerWidth - rRight.right);
      const compactW = Math.round(rRight.width);
      const degPillText = document.getElementById('pov-pointer-deg-pill')?.innerText?.trim();

      // Tap to expand
      ptr.click();
      await new Promise(r => setTimeout(r, 120));
      const expandedW = Math.round(ptr.getBoundingClientRect().width);
      const isExpanded = ptr.classList.contains('is-expanded');

      // Tap again to collapse & rotate left (-101°)
      ptr.click();
      await new Promise(r => setTimeout(r, 300));
      dp.report('cell', { targetId: 'plant', noun: 'Model', isInFront: false, effOffscreen: true, deltaYaw: -101, deltaPitch: 0, vCamX: -1 }, performance.now() + 600);
      await new Promise(r => setTimeout(r, 120));
      const rLeft = ptr.getBoundingClientRect();
      const leftEdgeDist = Math.round(rLeft.left);
      const isAtLeft = ptr.classList.contains('at-left');

      return { compactW, rightEdgeDist, degPillText, expandedW, isExpanded, leftEdgeDist, isAtLeft };
    })()`);
    check('TC05: Compact edge directional indicator hugs right/left edge (width <= 80px) & expands on tap', ptrRes.compactW <= 80 && ptrRes.rightEdgeDist <= 12 && ptrRes.leftEdgeDist <= 12 && ptrRes.isExpanded && ptrRes.expandedW > ptrRes.compactW && ptrRes.isAtLeft, JSON.stringify(ptrRes));

    await cdp.shot('after_mobile_pointer_edge_390x844.png');

    // Auto-hide in FOV & Immersive Mode
    const hideRes = await cdp.eval(`(async () => {
      const dp = window.ARSELNEL_DIRECTION_POINTER;
      const ptr = document.getElementById('pov-offscreen-pointer');
      const aui = window.ARSELNEL_ADAPTIVE_UI;

      // Enter Immersive Mode -> pointer MUST hide immediately!
      aui.syncContext({ activeModule: 'video', immersive: true });
      await new Promise(r => setTimeout(r, 100));
      const dispImmersive = getComputedStyle(ptr).display;

      // Exit Immersive Mode -> bring target into FOV (deltaYaw = 5°) -> pointer MUST auto-hide!
      aui.syncContext({ activeModule: 'video', immersive: false });
      dp.report('cell', { targetId: 'plant', noun: 'Model', isInFront: true, effOffscreen: false, deltaYaw: 5, deltaPitch: 2 }, performance.now() + 1200);
      await new Promise(r => setTimeout(r, 120));
      const hiddenInFov = ptr.classList.contains('hidden');
      return { dispImmersive, hiddenInFov };
    })()`);
    check('TC06: Directional indicator auto-hides in Mod Imersif and when target enters FOV', hideRes.dispImmersive === 'none' && hideRes.hiddenInFov === true, JSON.stringify(hideRes));

    // 4. Minimize & Restore panel without resetting other QRs or remounting iframe
    const minRes = await cdp.eval(`(() => {
      const aui = window.ARSELNEL_ADAPTIVE_UI;
      const beforeCount = aui.getActiveCount();
      const minimized = aui.toggleMinimizePanel('video');
      const afterMinCount = aui.getActiveCount();
      const restored = aui.toggleMinimizePanel('video');
      return { beforeCount, minimized, afterMinCount, restored, isMinAfterRestore: aui.state.minimizedPanels.has('video') };
    })()`);
    check('TC07: Minimize & restore preserves all 4 registered QRs without resetting', minRes.beforeCount === 4 && minRes.minimized === true && minRes.afterMinCount === 4 && minRes.restored === false && !minRes.isMinAfterRestore, JSON.stringify(minRes));

    // 5. Bilingual BM <-> EN Live Switch without reload or losing 4 QRs
    const i18nRes = await cdp.eval(`(async () => {
      const aui = window.ARSELNEL_ADAPTIVE_UI;
      if (window.ArselnelI18n && window.ArselnelI18n.setLang) window.ArselnelI18n.setLang('en');
      else localStorage.setItem('arselnel_lang', 'en');
      aui.syncMultiBarLabels();
      const enCount = document.getElementById('multi-panel-count-text')?.innerText?.trim();
      const enAdd = document.querySelector('#btn-add-scan span:last-child')?.innerText?.trim();

      if (window.ArselnelI18n && window.ArselnelI18n.setLang) window.ArselnelI18n.setLang('ms');
      else localStorage.setItem('arselnel_lang', 'ms');
      aui.syncMultiBarLabels();
      const msCount = document.getElementById('multi-panel-count-text')?.innerText?.trim();
      const msAdd = document.querySelector('#btn-add-scan span:last-child')?.innerText?.trim();
      return { enCount, enAdd, msCount, msAdd, qrCountKept: aui.getActiveCount() };
    })()`);
    check('TC08: Live BM <-> EN switch updates AR card toolbar ("4 Active AR Cards" / "Scan AR Card" <-> "4 Kad AR Aktif" / "Imbas Kad AR") without redundant "+" or losing cards', /4 Active (AR Cards?|QR)/i.test(i18nRes.enCount) && /^Scan( AR Card)?$/i.test(i18nRes.enAdd) && /4 (Kad AR|QR) Aktif/i.test(i18nRes.msCount) && /^Imbas( Kad AR)?$/i.test(i18nRes.msAdd) && i18nRes.qrCountKept === 4, JSON.stringify(i18nRes));

    // 6. Remove 1 QR & Re-add another QR cleanly
    const remAddRes = await cdp.eval(`(() => {
      const kotak = window.KotakARSELNEL;
      const aui = window.ARSELNEL_ADAPTIVE_UI;
      kotak.state.activePanels.delete('nota');
      aui.syncContext();
      const afterRemove = aui.getActiveCount();
      kotak.state.activePanels.add('nota');
      aui.syncContext();
      const afterReAdd = aui.getActiveCount();
      return { afterRemove, afterReAdd };
    })()`);
    check('TC09: Removing 1 QR leaves remaining 3 intact, and re-adding restores 4 cleanly', remAddRes.afterRemove === 3 && remAddRes.afterReAdd === 4, JSON.stringify(remAddRes));

    // 7. 6 Mobile Viewports + Landscape Overflow Check (320, 375, 390, 393, 414, 430, 844x390)
    const viewports = [
      { name: '320x568', w: 320, h: 568 },
      { name: '375x667', w: 375, h: 667 },
      { name: '390x844', w: 390, h: 844 },
      { name: '393x852', w: 393, h: 852 },
      { name: '414x896', w: 414, h: 896 },
      { name: '430x932', w: 430, h: 932 },
      { name: '844x390 (Landscape)', w: 844, h: 390 }
    ];
    let allVpClean = true;
    const vpDetails = [];
    for (const vp of viewports) {
      await cdp.setVP(vp.w, vp.h, true);
      await wait(160);
      const ov = await cdp.eval(`(() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1
      }))()`);
      if (ov.overflow) allVpClean = false;
      vpDetails.push(`${vp.name}:${ov.overflow ? 'OVERFLOW' : 'OK'}`);
      if (vp.w === 844) await cdp.shot('after_mobile_landscape_844x390.png');
    }
    check('TC10: Zero horizontal overflow across all 6 mobile portrait widths (320-430px) + Landscape (844x390)', allVpClean, vpDetails.join(', '));

    console.log(`\nADAPTIVE MULTI-QR UI SUMMARY: ${passed} passed, ${failed} failed`);
    process.exitCode = failed === 0 ? 0 : 1;
  } finally {
    if (cdp) cdp.close();
    chrome.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (e) {}
  }
})();
