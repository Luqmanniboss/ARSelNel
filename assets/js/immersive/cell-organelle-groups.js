/**
 * ARSelNel Phase 4.2.2 — Cohesive Organelle Grouping, Detailed Cross-Section Priority & Balanced Layout
 *
 * Works exclusively with active production GLBs (zero GLB duplication/replacement):
 *   - models/animal_cell_final.glb   (15 nodes)
 *   - models/plant_cell_arselnel.glb (316 nodes / 155 meshes)
 *
 * Phase 4.2.2 Upgrades:
 *   1. Plant Mitochondrion Cutaway Grouping:
 *      - `mitochondrion_003` (matrix), `mitochondrion_004` (inner cristae), and
 *        `mitochondrion_005` (cutaway outer shell) are grouped as ONE rigid detailed cutaway unit
 *        (`plant_mitochondria_cutaway`, isDetailedCutaway: true) so yellow cristae NEVER separate
 *        from the outer shell!
 *      - `mitochondrion_001` & `mitochondrion_002` are marked exterior units (isDetailedCutaway: false).
 *   2. Plant Chloroplast Cutaway Priority:
 *      - `Group003` (53 meshes) & `Group002` (53 chloroplast meshes, excluding cytoplasm) are marked
 *        `isDetailedCutaway: true` (showing real stacked grana & thylakoids).
 *      - `Box018`, `Box017`, `Box013` are marked exterior units (`isDetailedCutaway: false`).
 *   3. Balanced Exploded View vectors so Chloroplast & Mitochondrion NEVER clump/overlap.
 *   4. Saves exact original position, rotation, scale, visible, parent & material states.
 */
(function (global) {
  'use strict';

  const ANIMAL_GROUP_RULES = {
    CellBody_Outer: { groupId: 'animal_membrane', organelleId: 'membrane', explodeFactor: 0.16, dirBias: [0, -0.45, 0], isShell: true },
    CellBody_Inner: { groupId: 'animal_cytoplasm', organelleId: 'cytoplasm', explodeFactor: 0.0, isAnchor: true },
    'Sphere.001': { groupId: 'animal_cytoplasm', organelleId: 'cytoplasm', explodeFactor: 0.0, isAnchor: true },
    Sphere001: { groupId: 'animal_cytoplasm', organelleId: 'cytoplasm', explodeFactor: 0.0, isAnchor: true },
    Nucleus: { groupId: 'animal_nucleus', organelleId: 'nucleus', explodeFactor: 0.88, dirBias: [0.02, 0.96, -0.18], isDetailedCutaway: true },
    Nucleus_Cutaway: { groupId: 'animal_nucleus', organelleId: 'nucleus', explodeFactor: 0.88, dirBias: [0.02, 0.96, -0.18], isDetailedCutaway: true },
    Nucleus_Inner: { groupId: 'animal_nucleus', organelleId: 'nucleus', explodeFactor: 0.88, dirBias: [0.02, 0.96, -0.18], isDetailedCutaway: true },
    Nucleus_Outer: { groupId: 'animal_nucleus', organelleId: 'nucleus', explodeFactor: 0.88, dirBias: [0.02, 0.96, -0.18], isDetailedCutaway: true },
    Mitochondria_OuterMembrane: { groupId: 'animal_mitochondria', organelleId: 'mitochondria', explodeFactor: 0.82, dirBias: [-0.58, 0.46, 0.56], isDetailedCutaway: true },
    Mitochondrion: { groupId: 'animal_mitochondria', organelleId: 'mitochondria', explodeFactor: 0.82, dirBias: [-0.58, 0.46, 0.56], isDetailedCutaway: true },
    EndoplasmicReticulum: { groupId: 'animal_er', organelleId: 'er', explodeFactor: 0.54, dirBias: [-0.42, 0.56, -0.32], isDetailedCutaway: true },
    GolgiApparatus: { groupId: 'animal_golgi', organelleId: 'golgi', explodeFactor: 0.78, dirBias: [0.68, 0.40, 0.36], isDetailedCutaway: true },
    Lysosome_01: { groupId: 'animal_lysosome_1', organelleId: 'lysosome', explodeFactor: 0.84, dirBias: [0.78, 0.32, -0.08] },
    Lysosome_02: { groupId: 'animal_lysosome_2', organelleId: 'lysosome', explodeFactor: 0.84, dirBias: [-0.78, 0.34, 0.16] },
    Centrioles_01: { groupId: 'animal_centrioles_1', organelleId: 'centrioles', explodeFactor: 0.80, dirBias: [0.24, 0.56, 0.62] },
    Centrioles_02: { groupId: 'animal_centrioles_2', organelleId: 'centrioles', explodeFactor: 0.80, dirBias: [0.18, 0.64, 0.64] }
  };

  function getAncestorNames(node, stopAt) {
    const names = [];
    let cur = node;
    while (cur && cur !== stopAt) {
      if (cur.name) names.push(cur.name);
      cur = cur.parent;
    }
    return names;
  }

  function classifyAnimalMesh(mesh, modelRoot) {
    const names = getAncestorNames(mesh, modelRoot);
    for (let i = 0; i < names.length; i++) {
      const rule = ANIMAL_GROUP_RULES[names[i]];
      if (rule) return rule;
    }
    const uid = (mesh.userData && mesh.userData.id) ? mesh.userData.id : 'cytoplasm';
    if (uid === 'cytoplasm') {
      return { groupId: 'animal_cytoplasm', organelleId: 'cytoplasm', explodeFactor: 0.0, isAnchor: true };
    }
    return { groupId: 'animal_' + uid + '_' + mesh.uuid.slice(0, 4), organelleId: uid, explodeFactor: 0.72 };
  }

  function classifyPlantMesh(mesh, modelRoot) {
    const ud = mesh.userData || {};
    const names = getAncestorNames(mesh, modelRoot);
    const nodeName = (mesh.name || '').toLowerCase();
    const orgId = ud.id || ud.organelleId || null;
    const status = ud.identificationStatus || null;

    // 1. Keep 30 unidentified / needs_review meshes anchored cleanly
    if (status === 'unidentified' || status === 'needs_review' || nodeName.startsWith('centrosome_source_label')) {
      return { groupId: 'plant_unidentified_anchor', organelleId: null, explodeFactor: 0.0, isAnchor: true };
    }

    // 2. Cytoplasm always stays anchored at 0 offset (including candidate_cytoplasm_001 inside Group002!)
    if (orgId === 'cytoplasm' || nodeName.includes('cytoplasm')) {
      return { groupId: 'plant_cytoplasm', organelleId: 'cytoplasm', explodeFactor: 0.0, isAnchor: true };
    }

    // 3. Cell Wall & Cell Membrane — gentle downward anchor (NO opacity wash-out!)
    if (orgId === 'wall' || orgId === 'cell_wall' || nodeName.includes('cell_wall')) {
      return { groupId: 'plant_cell_wall', organelleId: 'wall', explodeFactor: 0.18, dirBias: [0, -0.6, 0], isShell: true };
    }
    if (orgId === 'membrane' || orgId === 'cell_membrane' || nodeName.includes('cell_membrane')) {
      return { groupId: 'plant_cell_membrane', organelleId: 'membrane', explodeFactor: 0.10, dirBias: [0, -0.35, 0], isShell: true };
    }

    // 4. Chloroplasts (109 meshes) — 2 detailed cutaway units (53 meshes each) + 3 exterior units
    //    Balanced dirBias vectors keep Chloroplast cleanly separated from Mitochondrion!
    if (orgId === 'chloroplast') {
      if (names.includes('Group003')) {
        return { groupId: 'plant_chloroplast_Group003', organelleId: 'chloroplast', explodeFactor: 0.85, dirBias: [-0.62, 0.58, 0.45], isDetailedCutaway: true };
      }
      if (names.includes('Group002')) {
        return { groupId: 'plant_chloroplast_Group002', organelleId: 'chloroplast', explodeFactor: 0.82, dirBias: [0.68, 0.48, 0.42], isDetailedCutaway: true };
      }
      if (names.includes('Box018')) {
        return { groupId: 'plant_chloroplast_Box018', organelleId: 'chloroplast', explodeFactor: 0.72, dirBias: [-0.35, 0.35, -0.55], isDetailedCutaway: false };
      }
      if (names.includes('Box017')) {
        return { groupId: 'plant_chloroplast_Box017', organelleId: 'chloroplast', explodeFactor: 0.72, dirBias: [0.42, 0.32, -0.45], isDetailedCutaway: false };
      }
      if (names.includes('Box013')) {
        return { groupId: 'plant_chloroplast_Box013', organelleId: 'chloroplast', explodeFactor: 0.72, dirBias: [0.18, 0.45, 0.58], isDetailedCutaway: false };
      }
      return { groupId: 'plant_chloroplast_other', organelleId: 'chloroplast', explodeFactor: 0.0, isAnchor: true };
    }

    // 5. Nucleus + Nucleolus -> 1 cohesive cutaway unit (top-left-back)
    if (orgId === 'nucleus' || orgId === 'nucleolus' || nodeName.includes('nucleus') || nodeName.includes('nucleolus')) {
      return { groupId: 'plant_nucleus', organelleId: 'nucleus', explodeFactor: 0.86, dirBias: [-0.12, 0.92, -0.22], isDetailedCutaway: true };
    }

    // 6. Vacuole -> cohesive unit (top-right)
    if (orgId === 'vacuole' || nodeName.includes('vacuole')) {
      return { groupId: 'plant_vacuole', organelleId: 'vacuole', explodeFactor: 0.68, dirBias: [0.55, 0.75, -0.15] };
    }

    // 7. Mitochondria (5 meshes):
    //    - mitochondrion_003 (matrix) + mitochondrion_004 (inner cristae) + mitochondrion_005 (cutaway outer shell)
    //      MUST move together as ONE cohesive cutaway unit (never rip cristae from outer shell!)
    //    - mitochondrion_001 & mitochondrion_002 are closed exterior units.
    if (orgId === 'mitochondria' || orgId === 'mitochondrion' || nodeName.includes('mitochondri')) {
      const isCutawayPart = names.some(n => /mitochondrion_00[345]/i.test(n)) || /mitochondrion_00[345]/i.test(nodeName);
      if (isCutawayPart) {
        return {
          groupId: 'plant_mitochondria_cutaway',
          organelleId: 'mitochondria',
          explodeFactor: 0.88,
          dirBias: [-0.82, 0.35, -0.25],
          isDetailedCutaway: true
        };
      }
      return {
        groupId: 'plant_mitochondria_ext_' + (mesh.name || mesh.uuid.slice(0, 6)),
        organelleId: 'mitochondria',
        explodeFactor: 0.76,
        dirBias: [0.78, 0.25, -0.35],
        isDetailedCutaway: false
      };
    }

    // 8. Golgi & Endoplasmic Reticulum
    if (orgId === 'golgi' || orgId === 'golgi_apparatus' || nodeName.includes('golgi')) {
      return { groupId: 'plant_golgi', organelleId: 'golgi', explodeFactor: 0.74, dirBias: [0.45, 0.38, 0.55] };
    }
    if (orgId === 'er' || orgId === 'endoplasmic_reticulum' || nodeName.includes('endoplasmic')) {
      return { groupId: 'plant_er', organelleId: 'er', explodeFactor: 0.68, dirBias: [-0.32, 0.52, -0.45] };
    }

    return { groupId: 'plant_unidentified_anchor', organelleId: null, explodeFactor: 0.0, isAnchor: true };
  }

  function snapshotMaterials(mesh) {
    if (!mesh.material) return [];
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    return mats.map((m) => ({
      mat: m,
      opacity: typeof m.opacity === 'number' ? m.opacity : 1,
      transparent: !!m.transparent,
      depthWrite: m.depthWrite !== undefined ? m.depthWrite : true,
      emissiveHex: m.emissive ? m.emissive.getHex() : null,
      emissiveIntensity: typeof m.emissiveIntensity === 'number' ? m.emissiveIntensity : 0
    }));
  }

  function buildOrganelleGroups(modelRoot, cellType) {
    const THREE = global.THREE;
    if (!THREE || !modelRoot) return null;

    modelRoot.updateMatrixWorld(true);

    const cellWorldBox = new THREE.Box3().setFromObject(modelRoot);
    const cellWorldCenter = cellWorldBox.getCenter(new THREE.Vector3());
    const cellWorldSize = cellWorldBox.getSize(new THREE.Vector3());
    const cellRadius = Math.max(0.001, cellWorldSize.length() * 0.5);

    const groupMap = new Map();
    const allSnapshots = [];

    modelRoot.traverse((node) => {
      if (!node.isMesh || !node.parent) return;
      if (node.userData && (node.userData.isHighlightRing || node.userData.isLabelSprite)) return;

      const rule = cellType === 'plant'
        ? classifyPlantMesh(node, modelRoot)
        : classifyAnimalMesh(node, modelRoot);

      if (!groupMap.has(rule.groupId)) {
        groupMap.set(rule.groupId, {
          groupId: rule.groupId,
          organelleId: rule.organelleId,
          explodeFactor: rule.explodeFactor || 0,
          dirBias: rule.dirBias || null,
          isAnchor: !!rule.isAnchor,
          isShell: !!rule.isShell,
          isDetailedCutaway: !!rule.isDetailedCutaway,
          members: [],
          worldBox: new THREE.Box3()
        });
      }

      const grp = groupMap.get(rule.groupId);
      const meshBox = new THREE.Box3().setFromObject(node);
      if (!meshBox.isEmpty()) grp.worldBox.union(meshBox);

      const snap = {
        node,
        parent: node.parent,
        origPos: node.position.clone(),
        origRot: node.rotation.clone(),
        origScale: node.scale.clone(),
        origVisible: node.visible,
        materials: snapshotMaterials(node),
        localDelta: new THREE.Vector3(0, 0, 0)
      };

      grp.members.push(snap);
      allSnapshots.push(snap);
    });

    // Balanced separation distance so all organelles stay clearly visible & compact in viewport
    const maxExplodeWorldDist = cellRadius * 0.48;
    const tmpWorldStart = new THREE.Vector3();
    const tmpWorldEnd = new THREE.Vector3();
    const tmpLocalStart = new THREE.Vector3();
    const tmpLocalEnd = new THREE.Vector3();

    const groups = [];
    groupMap.forEach((grp) => {
      const grpCenter = grp.worldBox.isEmpty()
        ? cellWorldCenter.clone()
        : grp.worldBox.getCenter(new THREE.Vector3());

      const dir = new THREE.Vector3().subVectors(grpCenter, cellWorldCenter);
      if (dir.lengthSq() < 1e-6) {
        dir.set(0, 1, 0);
      } else {
        dir.normalize();
      }

      if (grp.dirBias) {
        const biasVec = new THREE.Vector3(grp.dirBias[0], grp.dirBias[1], grp.dirBias[2]);
        if (biasVec.lengthSq() > 0) {
          biasVec.normalize();
          dir.lerp(biasVec, 0.72).normalize();
        }
      } else if (!grp.isAnchor && !grp.isShell) {
        dir.y += 0.25;
        dir.normalize();
      }

      const worldDist = grp.isAnchor ? 0 : (maxExplodeWorldDist * grp.explodeFactor);
      const worldOffset = dir.clone().multiplyScalar(worldDist);

      grp.members.forEach((snap) => {
        if (worldDist === 0 || !snap.parent) {
          snap.localDelta.set(0, 0, 0);
          return;
        }
        tmpWorldStart.copy(grpCenter);
        tmpWorldEnd.copy(grpCenter).add(worldOffset);
        tmpLocalStart.copy(tmpWorldStart);
        tmpLocalEnd.copy(tmpWorldEnd);
        snap.parent.worldToLocal(tmpLocalStart);
        snap.parent.worldToLocal(tmpLocalEnd);
        snap.localDelta.subVectors(tmpLocalEnd, tmpLocalStart);
      });

      groups.push({
        groupId: grp.groupId,
        organelleId: grp.organelleId,
        memberCount: grp.members.length,
        isAnchor: grp.isAnchor,
        isShell: grp.isShell,
        isDetailedCutaway: grp.isDetailedCutaway,
        worldDistance: +worldDist.toFixed(4),
        members: grp.members
      });
    });

    return {
      cellType,
      modelRoot,
      cellRadius,
      totalMeshes: allSnapshots.length,
      groups,
      allSnapshots
    };
  }

  /**
   * Selects the preferred group for an organelleId:
   *  - 'cutaway' (default): prioritizes `isDetailedCutaway: true` with highest memberCount
   *  - 'exterior': prioritizes `isDetailedCutaway: false` (for Plant Mitochondrion / Chloroplast toggle)
   */
  function selectPreferredGroup(registry, organelleId, variant = 'cutaway') {
    if (!registry || !registry.groups || !organelleId) return null;
    const matches = registry.groups.filter((g) => g.organelleId === organelleId && g.members.length > 0);
    if (!matches.length) return null;

    if (variant === 'exterior') {
      const ext = matches.filter((g) => !g.isDetailedCutaway && !g.isAnchor);
      if (ext.length) return ext[0];
    }

    const detailed = matches.filter((g) => g.isDetailedCutaway);
    if (detailed.length) {
      detailed.sort((a, b) => b.members.length - a.members.length);
      return detailed[0];
    }
    const nonAnchor = matches.filter((g) => !g.isAnchor);
    const pool = nonAnchor.length ? nonAnchor : matches;
    pool.sort((a, b) => b.members.length - a.members.length);
    return pool[0];
  }

  /**
   * Returns true ONLY if the organelle genuinely has BOTH a detailed cross-section unit
   * and a closed exterior unit in the loaded GLB (e.g., Plant Mitochondrion & Plant Chloroplast).
   */
  function hasBothVariants(registry, organelleId) {
    if (!registry || !registry.groups || !organelleId) return false;
    const matches = registry.groups.filter((g) => g.organelleId === organelleId && !g.isAnchor && g.members.length > 0);
    const hasCutaway = matches.some((g) => g.isDetailedCutaway);
    const hasExterior = matches.some((g) => !g.isDetailedCutaway);
    return hasCutaway && hasExterior;
  }

  global.CellOrganelleGroups = {
    buildOrganelleGroups,
    selectPreferredGroup,
    hasBothVariants
  };
})(typeof window !== 'undefined' ? window : globalThis);
