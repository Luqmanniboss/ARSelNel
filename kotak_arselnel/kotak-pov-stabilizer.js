/**
 * ARSelNel Phase 4.2.12 — Cross-Platform POV Lock Sensor Stabilizer,
 * Visibility Hysteresis Controller & Optional Dev Diagnostics (?ff_pov_debug=1)
 *
 * Root Cause Solved:
 * On Android Chrome (e.g., Pixel 6, HONOR 200 Smart), both `deviceorientation`
 * (relative gyro frame) and `deviceorientationabsolute` (magnetic compass frame)
 * fire concurrently at ~60Hz each with completely different alpha origins.
 * Feeding both streams into one handler caused the camera quaternion to alternate
 * wildly between two reference frames, repeatedly crossing FOV thresholds and
 * making locked AR panels/3D cells flicker and disappear.
 *
 * Capability-based design:
 * - Zero device-model sniffing; preserves approved iOS Safari behaviour unchanged.
 * - Zero DOM overhead in normal production usage (diagnostics activate ONLY with ?ff_pov_debug=1).
 */
(function (global) {
  'use strict';

  const OUT_OF_FOV_CONFIRM_MS = 120;
  const STREAM_FALLBACK_MS = 260;
  const STREAM_TAKEOVER_SILENCE_MS = 1500;
  const SENSOR_STALL_MS = 3500;
  const MAX_TRANSITION_LOG = 6;

  function isDebugEnabled() {
    try {
      if (global.__ARS_POV_DEBUG__ === true) return true;
      const params = new URLSearchParams(global.location ? global.location.search : '');
      const val = params.get('ff_pov_debug');
      return val === '1' || val === 'true';
    } catch (_) {
      return false;
    }
  }

  function normalizeAngleDelta(fromDeg, toDeg) {
    if (!Number.isFinite(fromDeg) || !Number.isFinite(toDeg)) return 0;
    let d = (toDeg - fromDeg) % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  }

  function normalizeHeading360(deg) {
    if (!Number.isFinite(deg)) return 0;
    return ((deg % 360) + 360) % 360;
  }

  function isEnLang() {
    try {
      const lang = (global.ArselnelI18n && typeof global.ArselnelI18n.getLang === 'function')
        ? global.ArselnelI18n.getLang()
        : (document.documentElement.lang || 'ms');
      return String(lang).toLowerCase().startsWith('en');
    } catch (_) {
      return false;
    }
  }

  const state = {
    // Sensor arbitration
    activeSource: null,          // 'deviceorientation' | 'deviceorientationabsolute' | 'simulated' | null
    activeAbsolute: null,        // boolean | null
    sessionStartTime: 0,
    lastValidTime: 0,
    lastAnyEventTime: 0,
    lastSlerpTime: 0,
    lastValidSample: null,       // { alpha, beta, gamma, absolute, source, ts }
    sampleTimestamps: [],        // sliding 1s window for Hz calculation
    sampleHz: 0,
    validCount: 0,
    rejectedInvalidCount: 0,
    ignoredCompetingCount: 0,
    competingSourceSeen: false,
    stallBannerShown: false,
    stallTimerId: null,

    // Filtered & anchor telemetry (for diagnostics)
    filtered: { yaw: 0, pitch: 0, roll: 0 },
    anchor: { yaw: 0, pitch: 0 },
    delta: { yaw: 0, pitch: 0 },

    // MindAR & WebGL telemetry
    markerStates: {
      video: 'IDLE',
      nota: 'IDLE',
      animal: 'IDLE',
      plant: 'IDLE'
    },
    webglContextLostCount: 0,
    webglContextRestoredCount: 0,
    webglCurrentlyLost: false,

    // Frame FPS tracking (for diagnostics)
    frameTimestamps: [],
    renderFps: 0,

    // Per-entity visibility & hysteresis state
    // entityId -> { visible: boolean, reason: string, outOfFovSince: number|null, lastReason: string }
    visState: Object.create(null),
    transitionLog: [],

    // Debug HUD DOM refs
    debugEnabled: false,
    debugEl: null,
    debugCollapsed: false,
    lastDebugPaint: 0
  };

  function getEntityVis(id) {
    if (!state.visState[id]) {
      state.visState[id] = {
        visible: true,
        reason: 'init',
        outOfFovSince: null
      };
    }
    return state.visState[id];
  }

  function recordTransition(id, nowVisible, reason) {
    const prev = getEntityVis(id);
    if (prev.visible === nowVisible && prev.reason === reason) return;
    const changedVis = prev.visible !== nowVisible;
    prev.visible = nowVisible;
    prev.reason = reason;
    if (changedVis) {
      const t = new Date();
      const ts = String(t.getMinutes()).padStart(2, '0') + ':' +
        String(t.getSeconds()).padStart(2, '0') + '.' +
        String(Math.floor(t.getMilliseconds() / 100));
      state.transitionLog.unshift({
        ts,
        id,
        state: nowVisible ? 'SHOW' : 'HIDE',
        reason
      });
      if (state.transitionLog.length > MAX_TRANSITION_LOG) {
        state.transitionLog.length = MAX_TRANSITION_LOG;
      }
    }
  }

  /**
   * Reset stream arbitration when starting/stopping POV session
   * (Does NOT wipe locked anchors or user state).
   */
  function resetSession() {
    state.activeSource = null;
    state.activeAbsolute = null;
    state.sessionStartTime = performance.now();
    state.lastSlerpTime = 0;
    state.sampleTimestamps = [];
    state.sampleHz = 0;
    state.stallBannerShown = false;
    hideStallBanner();
  }

  /**
   * Validate and arbitrate an incoming DeviceOrientationEvent.
   * Returns { accept: true, alpha, beta, gamma, source, absolute } or { accept: false, reason }.
   */
  function filterOrientationEvent(e) {
    const now = performance.now();
    state.lastAnyEventTime = now;
    if (!state.sessionStartTime) state.sessionStartTime = now;

    if (!e || typeof e !== 'object') {
      state.rejectedInvalidCount++;
      return { accept: false, reason: 'null_event' };
    }

    const source = (e.type === 'deviceorientationabsolute')
      ? 'deviceorientationabsolute'
      : 'deviceorientation';
    const isAbs = Boolean(e.absolute) || source === 'deviceorientationabsolute';

    // 1. Validate all three Euler components are finite numbers (reject partial/null samples)
    const a = e.alpha;
    const b = e.beta;
    const g = e.gamma;
    if (
      a === null || a === undefined || !Number.isFinite(a) ||
      b === null || b === undefined || !Number.isFinite(b) ||
      g === null || g === undefined || !Number.isFinite(g)
    ) {
      state.rejectedInvalidCount++;
      return { accept: false, reason: 'non_finite_sample' };
    }

    // 2. Reject transient all-zero (0, 0, 0) sensor reset glitches when we already have a real non-zero pose
    if (
      a === 0 && b === 0 && g === 0 &&
      state.lastValidSample &&
      (Math.abs(state.lastValidSample.alpha) > 2 || Math.abs(state.lastValidSample.beta) > 2 || Math.abs(state.lastValidSample.gamma) > 2) &&
      (now - state.lastValidTime) < 1000
    ) {
      state.rejectedInvalidCount++;
      return { accept: false, reason: 'zero_glitch_sample' };
    }

    // 3. Single-reference-frame arbitration (prevents Android dual-stream oscillation)
    if (!state.activeSource) {
      if (source === 'deviceorientation') {
        // Preferred: relative gyroscope stream (smooth, magnetometer-free on Android; sole stream on iOS)
        state.activeSource = 'deviceorientation';
        state.activeAbsolute = isAbs;
      } else {
        // Wait briefly (260ms) to see if preferred `deviceorientation` emits; otherwise lock onto absolute
        if ((now - state.sessionStartTime) < STREAM_FALLBACK_MS) {
          state.ignoredCompetingCount++;
          state.competingSourceSeen = true;
          return { accept: false, reason: 'awaiting_primary_stream' };
        }
        state.activeSource = 'deviceorientationabsolute';
        state.activeAbsolute = true;
      }
    } else if (source !== state.activeSource) {
      state.competingSourceSeen = true;
      // Only allow fallback takeover if active stream has been completely silent for > 1.5s
      if ((now - state.lastValidTime) > STREAM_TAKEOVER_SILENCE_MS) {
        state.activeSource = source;
        state.activeAbsolute = isAbs;
      } else {
        state.ignoredCompetingCount++;
        return { accept: false, reason: 'competing_stream_ignored' };
      }
    }

    // 4. Record valid sample & compute sliding 1-second Hz
    state.validCount++;
    state.lastValidTime = now;
    state.lastValidSample = { alpha: a, beta: b, gamma: g, absolute: isAbs, source, ts: now };

    state.sampleTimestamps.push(now);
    const cutoff = now - 1000;
    while (state.sampleTimestamps.length > 0 && state.sampleTimestamps[0] < cutoff) {
      state.sampleTimestamps.shift();
    }
    state.sampleHz = state.sampleTimestamps.length;

    if (state.stallBannerShown) {
      state.stallBannerShown = false;
      hideStallBanner();
    }

    return {
      accept: true,
      alpha: normalizeHeading360(a),
      beta: b,
      gamma: g,
      source,
      absolute: isAbs
    };
  }

  /**
   * Compute a real, clamped dtSec for quaternion SLERP so duplicate calls
   * in the same animation frame (or 90Hz/120Hz Android screens) never over-step.
   */
  function computeSlerpDt(explicitDtSec) {
    const now = performance.now();
    if (Number.isFinite(explicitDtSec) && explicitDtSec > 0) {
      state.lastSlerpTime = now;
      return Math.min(0.05, Math.max(0.004, explicitDtSec));
    }
    if (!state.lastSlerpTime) {
      state.lastSlerpTime = now;
      return 0.016;
    }
    const elapsedSec = (now - state.lastSlerpTime) / 1000;
    if (elapsedSec < 0.002) {
      // Called twice within 2ms (e.g. sensor event + rAF on same tick) -> skip redundant step
      return 0;
    }
    state.lastSlerpTime = now;
    return Math.min(0.05, Math.max(0.004, elapsedSec));
  }

  /**
   * Evaluate 2D spatial panel visibility with hysteresis + 120ms out-of-FOV confirmation.
   * Returns { isOffscreen: boolean, reason: string }.
   */
  function evaluatePanelVisibility(params) {
    const {
      id,
      isInFront,
      vCamZ,
      deltaYaw,
      deltaPitch,
      projX,
      projY,
      screenW,
      screenH,
      halfW,
      halfH,
      isExpandedSpatial
    } = params;

    const now = performance.now();
    const ent = getEntityVis(id);
    const currentlyVisible = ent.visible;

    const absYaw = Math.abs(Number.isFinite(deltaYaw) ? deltaYaw : 0);
    const absPitch = Math.abs(Number.isFinite(deltaPitch) ? deltaPitch : 0);

    // Hysteresis thresholds: wider to HIDE (when visible), tighter to SHOW (when hidden)
    let outReason = null;

    if (isExpandedSpatial) {
      const zHide = -0.12;
      const zShow = -0.18;
      const yawLimit = currentlyVisible ? 80 : 72;
      const pitchLimit = currentlyVisible ? 74 : 66;
      const pad = currentlyVisible ? 44 : 8;
      const leftEdge = projX - halfW;
      const rightEdge = projX + halfW;
      const topEdge = projY - halfH;
      const bottomEdge = projY + halfH;

      if (!isInFront || vCamZ >= (currentlyVisible ? zHide : zShow)) {
        outReason = 'behind_camera';
      } else if (absYaw > yawLimit) {
        outReason = 'yaw_out_of_fov';
      } else if (absPitch > pitchLimit) {
        outReason = 'pitch_out_of_fov';
      } else if (rightEdge < -pad || leftEdge > screenW + pad || bottomEdge < -pad || topEdge > screenH + pad) {
        outReason = 'screen_bounds';
      }
    } else {
      const zHide = -0.04;
      const zShow = -0.10;
      const yawLimit = currentlyVisible ? 42 : 35;
      const pitchLimit = currentlyVisible ? 42 : 35;
      const pad = currentlyVisible ? 140 : 85;

      if (!isInFront || vCamZ >= (currentlyVisible ? zHide : zShow)) {
        outReason = 'behind_camera';
      } else if (absYaw > yawLimit) {
        outReason = 'yaw_out_of_fov';
      } else if (absPitch > pitchLimit) {
        outReason = 'pitch_out_of_fov';
      } else if (projX < -pad || projX > screenW + pad || projY < -pad || projY > screenH + pad) {
        outReason = 'screen_bounds';
      }
    }

    if (!outReason) {
      // Genuinely inside FOV -> show immediately and cancel any pending hide debounce
      ent.outOfFovSince = null;
      recordTransition(id, true, 'in_fov');
      return { isOffscreen: false, reason: 'in_fov' };
    }

    // Outside FOV: if already hidden, remain hidden immediately
    if (!currentlyVisible) {
      recordTransition(id, false, outReason);
      return { isOffscreen: true, reason: outReason };
    }

    // Currently visible: require OUT_OF_FOV_CONFIRM_MS continuous out-of-FOV before hiding
    // (Immediate hide only if clearly behind camera, vCamZ > 0.15)
    if (vCamZ > 0.15) {
      ent.outOfFovSince = null;
      recordTransition(id, false, outReason);
      return { isOffscreen: true, reason: outReason };
    }

    if (!ent.outOfFovSince) {
      ent.outOfFovSince = now;
      return { isOffscreen: false, reason: 'hysteresis_hold' };
    }

    if ((now - ent.outOfFovSince) >= OUT_OF_FOV_CONFIRM_MS) {
      ent.outOfFovSince = null;
      recordTransition(id, false, outReason);
      return { isOffscreen: true, reason: outReason };
    }

    return { isOffscreen: false, reason: 'hysteresis_hold' };
  }

  /**
   * Evaluate 3D locked cell visibility with hysteresis + 120ms confirmation debounce.
   * Returns { visible: boolean, reason: string }.
   */
  function evaluateCellVisibility(type, vCamZ, isInFront) {
    const id = 'cell_' + type;
    const now = performance.now();
    const ent = getEntityVis(id);
    const currentlyVisible = ent.visible;

    const zHide = -0.02;
    const zShow = -0.08;
    const behind = !isInFront || vCamZ >= (currentlyVisible ? zHide : zShow);

    if (!behind) {
      ent.outOfFovSince = null;
      recordTransition(id, true, 'in_fov');
      return { visible: true, reason: 'in_fov' };
    }

    if (!currentlyVisible) {
      recordTransition(id, false, 'behind_camera');
      return { visible: false, reason: 'behind_camera' };
    }

    if (vCamZ > 0.15) {
      ent.outOfFovSince = null;
      recordTransition(id, false, 'behind_camera');
      return { visible: false, reason: 'behind_camera' };
    }

    if (!ent.outOfFovSince) {
      ent.outOfFovSince = now;
      return { visible: true, reason: 'hysteresis_hold' };
    }

    if ((now - ent.outOfFovSince) >= OUT_OF_FOV_CONFIRM_MS) {
      ent.outOfFovSince = null;
      recordTransition(id, false, 'behind_camera');
      return { visible: false, reason: 'behind_camera' };
    }

    return { visible: true, reason: 'hysteresis_hold' };
  }

  /**
   * Report MindAR marker tracking state changes (diagnostic only).
   */
  function reportMarkerState(moduleId, status) {
    const key = (moduleId === 'cellquest-animal' || moduleId === 'animal') ? 'animal'
      : (moduleId === 'cellquest-plant' || moduleId === 'plant') ? 'plant'
      : (moduleId === 'nota' ? 'nota' : (moduleId === 'video' ? 'video' : null));
    if (key) {
      state.markerStates[key] = status;
    }
  }

  /**
   * Attach WebGL context loss/restore observers on renderer canvas.
   */
  function attachWebGLMonitor(canvas) {
    if (!canvas || canvas.dataset.arsPovWebglMonitored === '1') return;
    canvas.dataset.arsPovWebglMonitored = '1';
    canvas.addEventListener('webglcontextlost', function () {
      state.webglContextLostCount++;
      state.webglCurrentlyLost = true;
      recordTransition('webgl', false, 'webgl_context_lost');
    });
    canvas.addEventListener('webglcontextrestored', function () {
      state.webglContextRestoredCount++;
      state.webglCurrentlyLost = false;
      recordTransition('webgl', true, 'webgl_context_restored');
    });
  }

  /**
   * Honest sensor-stall recovery banner for prolonged sensor unavailability (>3.5s while POV_LOCKED).
   */
  function showStallBanner() {
    if (document.getElementById('ars-pov-stall-banner')) return;
    const en = isEnLang();
    const banner = document.createElement('div');
    banner.id = 'ars-pov-stall-banner';
    banner.setAttribute('role', 'status');
    banner.style.cssText = [
      'position:fixed',
      'left:50%',
      'bottom:max(76px, calc(env(safe-area-inset-bottom, 0px) + 72px))',
      'transform:translateX(-50%)',
      'z-index:2200',
      'max-width:min(92vw, 380px)',
      'background:rgba(15,23,42,0.94)',
      'color:#f8fafc',
      'border:1px solid rgba(251,146,60,0.65)',
      'border-radius:14px',
      'padding:10px 12px',
      'box-shadow:0 10px 28px rgba(0,0,0,0.45)',
      'font-family:system-ui,-apple-system,sans-serif',
      'font-size:12px',
      'line-height:1.4',
      'pointer-events:auto'
    ].join(';');

    banner.innerHTML =
      '<div style="font-weight:700;color:#fdba74;margin-bottom:4px;">' +
        (en ? 'Orientation Sensor Unavailable (3DoF Paused)' : 'Sensor Orientasi Terhenti (3DoF Dijeda)') +
      '</div>' +
      '<div style="color:#cbd5e1;margin-bottom:8px;">' +
        (en
          ? 'No valid gyroscope updates were received. Retry sensor or switch to an explicitly screen-pinned view (non-3DoF).'
          : 'Tiada data giroskop sah diterima. Cuba semula sensor atau tukar ke Mod Semat Skrin (bukan 3DoF).') +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" id="ars-stall-retry-btn" style="flex:1;min-width:110px;padding:7px 10px;border-radius:8px;border:none;background:#f97316;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">' +
          (en ? 'Retry Sensor' : 'Cuba Semula Sensor') +
        '</button>' +
        '<button type="button" id="ars-stall-pin-btn" style="flex:1;min-width:130px;padding:7px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.45);background:rgba(30,41,59,0.9);color:#e2e8f0;font-weight:600;font-size:12px;cursor:pointer;">' +
          (en ? 'Screen-Pinned (No 3DoF)' : 'Semat Skrin (Tiada 3DoF)') +
        '</button>' +
      '</div>';

    document.body.appendChild(banner);

    const retryBtn = document.getElementById('ars-stall-retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        resetSession();
        state.lastValidTime = performance.now();
        if (global.KotakARSELNEL && typeof global.KotakARSELNEL.retryPOVSensor === 'function') {
          global.KotakARSELNEL.retryPOVSensor();
        }
      });
    }
    const pinBtn = document.getElementById('ars-stall-pin-btn');
    if (pinBtn) {
      pinBtn.addEventListener('click', function () {
        hideStallBanner();
        if (global.SpatialPanelManager && typeof global.SpatialPanelManager.getAllPanels === 'function') {
          global.SpatialPanelManager.getAllPanels().forEach(function (p) {
            if (p && p.placementMode === 'POV_LOCKED') {
              p.placementMode = 'SCREEN_PINNED';
              if (p.element) p.element.setAttribute('data-placement-mode', 'SCREEN_PINNED');
            }
          });
        }
        if (global.CellQuestARController && global.CellQuestARController.cells) {
          ['animal', 'plant'].forEach(function (t) {
            const c = global.CellQuestARController.cells[t];
            if (c && c.spatialMode === 'POV_LOCKED') c.spatialMode = 'SCREEN_PINNED';
          });
        }
        recordTransition('sensor', true, 'explicit_screen_pinned_fallback');
      });
    }
  }

  function hideStallBanner() {
    const el = document.getElementById('ars-pov-stall-banner');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  /**
   * Called once per POV render frame to update FPS, check prolonged sensor stall,
   * and refresh the optional ?ff_pov_debug=1 overlay.
   */
  function onRenderFrame(snapshot) {
    const now = performance.now();

    // Update FPS window only when debug is active (zero overhead in production)
    if (state.debugEnabled) {
      state.frameTimestamps.push(now);
      const cut = now - 1000;
      while (state.frameTimestamps.length > 0 && state.frameTimestamps[0] < cut) {
        state.frameTimestamps.shift();
      }
      state.renderFps = state.frameTimestamps.length;
    }

    if (snapshot) {
      if (Number.isFinite(snapshot.yaw)) state.filtered.yaw = snapshot.yaw;
      if (Number.isFinite(snapshot.pitch)) state.filtered.pitch = snapshot.pitch;
      if (Number.isFinite(snapshot.roll)) state.filtered.roll = snapshot.roll;
      if (Number.isFinite(snapshot.anchorYaw)) state.anchor.yaw = snapshot.anchorYaw;
      if (Number.isFinite(snapshot.anchorPitch)) state.anchor.pitch = snapshot.anchorPitch;
      if (Number.isFinite(snapshot.deltaYaw)) state.delta.yaw = snapshot.deltaYaw;
      if (Number.isFinite(snapshot.deltaPitch)) state.delta.pitch = snapshot.deltaPitch;

      // Prolonged sensor stall detection (real mobile locked sessions only)
      if (
        snapshot.anyLocked &&
        !snapshot.isSimulated &&
        state.lastValidTime > 0 &&
        (now - state.lastValidTime) > SENSOR_STALL_MS
      ) {
        if (!state.stallBannerShown) {
          state.stallBannerShown = true;
          recordTransition('sensor', false, 'sensor_stall_timeout');
          showStallBanner();
        }
      } else if (!snapshot.anyLocked && state.stallBannerShown) {
        state.stallBannerShown = false;
        hideStallBanner();
      }
    }

    if (state.debugEnabled && (now - state.lastDebugPaint) >= 120) {
      state.lastDebugPaint = now;
      paintDebugHUD(snapshot);
    }
  }

  function ensureDebugHUD() {
    if (!state.debugEnabled || state.debugEl || typeof document === 'undefined' || !document.body) return;
    const el = document.createElement('aside');
    el.id = 'ars-pov-debug-hud';
    el.setAttribute('aria-label', 'POV Lock Sensor Diagnostics');
    el.style.cssText = [
      'position:fixed',
      'left:8px',
      'bottom:max(8px, env(safe-area-inset-bottom, 8px))',
      'z-index:2600',
      'width:min(92vw, 310px)',
      'max-height:46vh',
      'overflow-y:auto',
      'background:rgba(2,6,23,0.88)',
      'color:#e2e8f0',
      'border:1px solid rgba(56,189,248,0.55)',
      'border-radius:10px',
      'padding:8px 10px',
      'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace',
      'font-size:10.5px',
      'line-height:1.38',
      'box-shadow:0 8px 24px rgba(0,0,0,0.45)',
      'pointer-events:auto'
    ].join(';');

    el.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;border-bottom:1px solid rgba(148,163,184,0.25);padding-bottom:4px;">' +
        '<strong style="color:#38bdf8;font-size:11px;">POV DEBUG (?ff_pov_debug=1)</strong>' +
        '<button type="button" id="ars-pov-debug-toggle" style="background:rgba(51,65,85,0.85);color:#f8fafc;border:none;border-radius:4px;padding:2px 6px;font-size:10px;cursor:pointer;">Hide</button>' +
      '</div>' +
      '<div id="ars-pov-debug-body"></div>';

    document.body.appendChild(el);
    state.debugEl = el;

    const btn = document.getElementById('ars-pov-debug-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        state.debugCollapsed = !state.debugCollapsed;
        const body = document.getElementById('ars-pov-debug-body');
        if (body) body.style.display = state.debugCollapsed ? 'none' : 'block';
        btn.textContent = state.debugCollapsed ? 'Show' : 'Hide';
      });
    }
  }

  function paintDebugHUD(snapshot) {
    ensureDebugHUD();
    const body = document.getElementById('ars-pov-debug-body');
    if (!body || state.debugCollapsed) return;

    const raw = state.lastValidSample;
    const rawStr = raw
      ? ('α:' + raw.alpha.toFixed(1) + ' β:' + raw.beta.toFixed(1) + ' γ:' + raw.gamma.toFixed(1) + ' abs:' + (raw.absolute ? '1' : '0'))
      : 'none';
    const filtStr = 'Y:' + state.filtered.yaw.toFixed(1) + '° P:' + state.filtered.pitch.toFixed(1) + '° R:' + state.filtered.roll.toFixed(1) + '°';
    const ancStr = 'Y:' + state.anchor.yaw.toFixed(1) + '° P:' + state.anchor.pitch.toFixed(1) + '°';
    const delStr = 'ΔY:' + state.delta.yaw.toFixed(1) + '° ΔP:' + state.delta.pitch.toFixed(1) + '°';

    const visLines = Object.keys(state.visState).map(function (k) {
      const v = state.visState[k];
      return k + ':' + (v.visible ? 'VIS' : 'HID') + '(' + v.reason + ')';
    }).join(' | ') || 'none';

    const mk = state.markerStates;
    const mkStr = 'V:' + mk.video + ' N:' + mk.nota + ' A:' + mk.animal + ' P:' + mk.plant;

    const logHtml = state.transitionLog.map(function (item) {
      const col = item.state === 'SHOW' ? '#4ade80' : '#f87171';
      return '<div style="color:' + col + ';">[' + item.ts + '] ' + item.id + ' -> ' + item.state + ' (' + item.reason + ')</div>';
    }).join('') || '<div style="color:#94a3b8;">No visibility transitions yet</div>';

    body.innerHTML =
      '<div><b>Src:</b> ' + (state.activeSource || (snapshot && snapshot.isSimulated ? 'simulated' : 'waiting')) +
        ' | <b>Hz:</b> ' + state.sampleHz + ' | <b>FPS:</b> ' + state.renderFps + '</div>' +
      '<div><b>Raw:</b> ' + rawStr + '</div>' +
      '<div><b>Filt:</b> ' + filtStr + '</div>' +
      '<div><b>Anc:</b> ' + ancStr + ' | <b>Diff:</b> ' + delStr + '</div>' +
      '<div><b>Stats:</b> ok=' + state.validCount + ' bad=' + state.rejectedInvalidCount + ' dupStream=' + state.ignoredCompetingCount + '</div>' +
      '<div><b>MindAR:</b> ' + mkStr + '</div>' +
      '<div><b>WebGL Lost:</b> ' + state.webglContextLostCount + (state.webglCurrentlyLost ? ' (ACTIVE)' : '') + '</div>' +
      '<div><b>Vis:</b> ' + visLines + '</div>' +
      '<div style="margin-top:4px;border-top:1px solid rgba(148,163,184,0.2);padding-top:3px;"><b>Transitions:</b>' + logHtml + '</div>';
  }

  function init() {
    state.debugEnabled = isDebugEnabled();
    state.sessionStartTime = performance.now();
    if (state.debugEnabled) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', ensureDebugHUD, { once: true });
      } else {
        ensureDebugHUD();
      }
    }
  }

  init();

  global.ARS_POV_STABILIZER = {
    version: '4.2.12',
    isDebugEnabled: function () { return state.debugEnabled; },
    normalizeAngleDelta,
    normalizeHeading360,
    resetSession,
    filterOrientationEvent,
    computeSlerpDt,
    evaluatePanelVisibility,
    evaluateCellVisibility,
    reportMarkerState,
    attachWebGLMonitor,
    onRenderFrame,
    getDiagnostics: function () {
      return {
        activeSource: state.activeSource,
        activeAbsolute: state.activeAbsolute,
        sampleHz: state.sampleHz,
        renderFps: state.renderFps,
        validCount: state.validCount,
        rejectedInvalidCount: state.rejectedInvalidCount,
        ignoredCompetingCount: state.ignoredCompetingCount,
        competingSourceSeen: state.competingSourceSeen,
        lastValidSample: state.lastValidSample ? Object.assign({}, state.lastValidSample) : null,
        filtered: Object.assign({}, state.filtered),
        anchor: Object.assign({}, state.anchor),
        delta: Object.assign({}, state.delta),
        markerStates: Object.assign({}, state.markerStates),
        webglContextLostCount: state.webglContextLostCount,
        webglCurrentlyLost: state.webglCurrentlyLost,
        visState: JSON.parse(JSON.stringify(state.visState)),
        transitionLog: state.transitionLog.slice()
      };
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
