/**
 * ARSelNel Phase 4.1 — Independent AR Exploded View Controller
 *
 * - Each cell instance owns an independent controller (e.g., Animal Cell vs Plant Cell
 *   locked simultaneously in Kotak ARSelNel will NEVER interfere with each other).
 * - Runs strictly inside the host's existing render loop via `tick(dt)` (zero extra rAF).
 * - Zero geometry/material allocations per frame.
 * - Transforms ONLY internal GLB child meshes (never marker anchor, POV Lock wrapper, or HUD).
 */
(function (global) {
  'use strict';

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  class ArExplodedViewController {
    constructor(options) {
      this.instanceId = (options && options.instanceId) || ('cell_' + Math.random().toString(36).slice(2, 7));
      this.onChange = (options && typeof options.onChange === 'function') ? options.onChange : null;
      this.registry = null;
      this.cellType = null;
      this.currentT = 0; // 0..1
      this.targetT = 0;  // 0..1
      this.animSpeed = 2.6; // smooth ~0.4s full transition
      this._dirty = false;
    }

    attachModel(modelRoot, cellType) {
      this.detach();
      if (!modelRoot || !global.CellOrganelleGroups) return false;
      this.cellType = cellType || 'animal';
      this.registry = global.CellOrganelleGroups.buildOrganelleGroups(modelRoot, this.cellType);
      this.currentT = 0;
      this.targetT = 0;
      this._dirty = false;
      this._notify();
      return !!this.registry;
    }

    setTargetPercent(percent, opts) {
      const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
      this.targetT = clamped / 100;
      if (opts && opts.immediate) {
        this.currentT = this.targetT;
        this._applyT(this.currentT);
        this._dirty = false;
      } else {
        this._dirty = Math.abs(this.targetT - this.currentT) > 1e-4;
      }
      this._notify();
    }

    explode(opts) {
      this.setTargetPercent(100, opts);
    }

    reassemble(opts) {
      this.setTargetPercent(0, opts);
    }

    reset() {
      this.setTargetPercent(0, { immediate: true });
    }

    /**
     * Called once per frame from the existing Three.js render loop.
     * Zero allocations; exits immediately when settled.
     */
    tick(dtSeconds) {
      if (!this.registry || !this._dirty) return false;
      const dt = Math.min(0.05, Math.max(0.004, Number(dtSeconds) || 0.016));
      const diff = this.targetT - this.currentT;
      const step = this.animSpeed * dt;
      if (Math.abs(diff) <= step) {
        this.currentT = this.targetT;
        this._dirty = false;
      } else {
        this.currentT += Math.sign(diff) * step;
      }
      this._applyT(this.currentT);
      this._notify();
      return true;
    }

    _applyT(t) {
      if (!this.registry) return;
      const snaps = this.registry.allSnapshots;
      const groups = this.registry.groups;

      if (t <= 1e-5) {
        // Exact bit-for-bit restoration of every original transform & material state
        for (let i = 0; i < snaps.length; i++) {
          const s = snaps[i];
          s.node.position.copy(s.origPos);
          s.node.rotation.copy(s.origRot);
          s.node.scale.copy(s.origScale);
          s.node.visible = s.origVisible;
          for (let m = 0; m < s.materials.length; m++) {
            const ms = s.materials[m];
            if (ms.mat) {
              ms.mat.opacity = ms.opacity;
              ms.mat.transparent = ms.transparent;
              ms.mat.depthWrite = ms.depthWrite;
            }
          }
        }
        return;
      }

      const eased = easeInOutCubic(t);
      for (let g = 0; g < groups.length; g++) {
        const grp = groups[g];
        const members = grp.members;
        for (let i = 0; i < members.length; i++) {
          const s = members[i];
          if (!grp.isAnchor) {
            s.node.position.x = s.origPos.x + s.localDelta.x * eased;
            s.node.position.y = s.origPos.y + s.localDelta.y * eased;
            s.node.position.z = s.origPos.z + s.localDelta.z * eased;
          }
          // Subtle shell translucency on outer membrane/wall during explode so inner organelles stay crystal clear
          if (grp.isShell) {
            for (let m = 0; m < s.materials.length; m++) {
              const ms = s.materials[m];
              if (ms.mat) {
                const targetOp = Math.max(0.32, ms.opacity * (1 - 0.55 * eased));
                ms.mat.transparent = true;
                ms.mat.opacity = targetOp;
              }
            }
          }
        }
      }
    }

    verifyExactRestore() {
      if (!this.registry) return { attached: false, maxDrift: 0, meshCount: 0 };
      let maxDrift = 0;
      const snaps = this.registry.allSnapshots;
      for (let i = 0; i < snaps.length; i++) {
        const s = snaps[i];
        const d = s.node.position.distanceTo(s.origPos);
        if (d > maxDrift) maxDrift = d;
      }
      return {
        attached: true,
        cellType: this.cellType,
        maxDrift,
        meshCount: snaps.length
      };
    }

    getGroupSummary() {
      if (!this.registry) return [];
      return this.registry.groups.map((g) => ({
        groupId: g.groupId,
        organelleId: g.organelleId,
        memberCount: g.memberCount,
        isAnchor: g.isAnchor,
        isShell: g.isShell,
        worldDistance: g.worldDistance
      }));
    }

    getState() {
      return {
        instanceId: this.instanceId,
        attached: !!this.registry,
        cellType: this.cellType,
        currentPercent: Math.round(this.currentT * 100),
        targetPercent: Math.round(this.targetT * 100),
        isExploded: this.targetT > 0.01,
        groupCount: this.registry ? this.registry.groups.length : 0,
        totalMeshes: this.registry ? this.registry.totalMeshes : 0
      };
    }

    _notify() {
      if (this.onChange) {
        try { this.onChange(this.getState()); } catch (_) {}
      }
    }

    detach() {
      if (this.registry) {
        this._applyT(0);
        this.registry = null;
      }
      this.currentT = 0;
      this.targetT = 0;
      this._dirty = false;
    }

    dispose() {
      this.detach();
      this.onChange = null;
    }
  }

  global.ArExplodedViewController = ArExplodedViewController;
})(typeof window !== 'undefined' ? window : globalThis);
