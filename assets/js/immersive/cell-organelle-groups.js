/**
 * ARSelNel Phase 4.1 — Cohesive Organelle Grouping & Coordinate-Safe Transform Snapshot
 *
 * Works exclusively with active production GLBs (zero GLB duplication/replacement):
 *   - models/animal_cell_final.glb   (15 nodes)
 *   - models/plant_cell_arselnel.glb (316 nodes / 155 meshes)
 *
 * Key Guarantees:
 *   1. Groups multi-mesh organelles into cohesive units:
 *      - Animal Cell: 4 Nucleus sub-meshes -> 1 unit; 2 Mitochondria sub-meshes -> 1 unit;
 *        Centrioles pivot offsets handled via Box3 centroid in modelRoot space;
 *        Overlapping cell body (CellBody_Inner + Sphere.001) anchored cleanly.
 *      - Plant Cell: 109 chloroplast meshes grouped strictly by GLB hierarchy:
 *        * Group003 (53/53 chloroplast meshes) -> 1 rigid chloroplast unit
 *        * Group002 (53 chloroplast meshes, EXCLUDING 1 cytoplasm mesh) -> 1 rigid unit
 *        * Box018, Box017, Box013 -> 3 rigid chloroplast units
 *        * Nucleus + Nucleolus (3 meshes) -> 1 cohesive unit
 *        * 30 unidentified/needs_review meshes -> anchored at 0 offset (never float)
 *   2. Saves exact original position, rotation, scale, visible, parent & material states.
 *   3. Precomputes each node's local-space displacement vector in its DIRECT parent's
 *      coordinate space (never mixing world-space offsets with local-space node.position).
 */
(function (global) {
  'use strict';

  const ANIMAL_GROUP_RULES = {
    CellBody_Outer: { groupId: 'animal_membrane', organelleId: 'membrane', explodeFactor: 0.22, dirBias: [0, -0.35, 0], isShell: true },
    CellBody_Inner: { groupId: 'animal_cytoplasm', organelleId: 'cytoplasm', explodeFactor: 0.0, isAnchor: true },
    'Sphere.001': { groupId: 'animal_cytoplasm', organelleId: 'vacuole', explodeFactor: 0.0, isAnchor: true },
    Sphere001: { groupId: 'animal_cytoplasm', organelleId: 'vacuole', explodeFactor: 0.0, isAnchor: true },
    Nucleus: { groupId: 'animal_nucleus', organelleId: 'nucleus', explodeFactor: 0.85, dirBias: [0, 0.85, -0.15] },
    Nucleus_Cutaway: { groupId: 'animal_nucleus', organelleId: 'nucleus', explodeFactor: 0.85, dirBias: [0, 0.85, -0.15] },
    Nucleus_Inner: { groupId: 'animal_nucleus', organelleId: 'nucleus', explodeFactor: 0.85, dirBias: [0, 0.85, -0.15] },
    Nucleus_Outer: { groupId: 'animal_nucleus', organelleId: 'nucleus', explodeFactor: 0.85, dirBias: [0, 0.85, -0.15] },
    Mitochondria_OuterMembrane: { groupId: 'animal_mitochondria', organelleId: 'mitochondria', explodeFactor: 0.95, dirBias: [0.1, 0.35, 0.65] },
    Mitochondrion: { groupId: 'animal_mitochondria', organelleId: 'mitochondria', explodeFactor: 0.95, dirBias: [0.1, 0.35, 0.65] },
    EndoplasmicReticulum: { groupId: 'animal_er', organelleId: 'er', explodeFactor: 0.68, dirBias: [-0.45, 0.55, -0.25] },
    GolgiApparatus: { groupId: 'animal_golgi', organelleId: 'golgi', explodeFactor: 0.88, dirBias: [0.55, 0.4, 0.35] },
    Lysosome_01: { groupId: 'animal_lysosome_1', organelleId: 'lysosome', explodeFactor: 0.95, dirBias: [0.7, 0.35, 0.1] },
    Lysosome_02: { groupId: 'animal_lysosome_2', organelleId: 'lysosome', explodeFactor: 0.95, dirBias: [-0.7, 0.35, 0.35] },
    Centrioles_01: { groupId: 'animal_centrioles_1', organelleId: 'centrioles', explodeFactor: 0.92, dirBias: [0.35, 0.6, 0.4] },
    Centrioles_02: { groupId: 'animal_centrioles_2', organelleId: 'centrioles', explodeFactor: 0.92, dirBias: [0.2, 0.72, 0.45] }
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
    // Fallback: anchor unknown/procedural meshes cleanly
    const uid = (mesh.userData && mesh.userData.id) ? mesh.userData.id : 'cytoplasm';
    if (uid === 'cytoplasm') {
      return { groupId: 'animal_cytoplasm', organelleId: 'cytoplasm', explodeFactor: 0.0, isAnchor: true };
    }
    return { groupId: 'animal_' + uid + '_' + mesh.uuid.slice(0, 4), organelleId: uid, explodeFactor: 0.75 };
  }

  function classifyPlantMesh(mesh, modelRoot) {
    const ud = mesh.userData || {};
    const names = getAncestorNames(mesh, modelRoot);
    const nodeName = (mesh.name || '').toLowerCase();
    const orgId = ud.id || ud.organelleId || null;
    const status = ud.identificationStatus || null;

    // 1. Preserve 30 unidentified / needs_review meshes anchored on original structure
    if (status === 'unidentified' || status === 'needs_review' || nodeName.startsWith('centrosome_source_label')) {
      return { groupId: 'plant_unidentified_anchor', organelleId: null, explodeFactor: 0.0, isAnchor: true };
    }

    // 2. Cytoplasm always stays anchored at 0 offset (including candidate_cytoplasm_001 inside Group002!)
    if (orgId === 'cytoplasm' || nodeName.includes('cytoplasm')) {
      return { groupId: 'plant_cytoplasm', organelleId: 'cytoplasm', explodeFactor: 0.0, isAnchor: true };
    }

    // 3. Cell Wall & Cell Membrane — gentle outward/downward structural shell
    if (orgId === 'wall' || orgId === 'cell_wall' || nodeName.includes('cell_wall')) {
      return { groupId: 'plant_cell_wall', organelleId: 'wall', explodeFactor: 0.25, dirBias: [0, -0.55, 0], isShell: true };
    }
    if (orgId === 'membrane' || orgId === 'cell_membrane' || nodeName.includes('cell_membrane')) {
      return { groupId: 'plant_cell_membrane', organelleId: 'membrane', explodeFactor: 0.16, dirBias: [0, -0.35, 0], isShell: true };
    }

    // 4. Chloroplasts (109 meshes) — strictly grouped by GLB parent hierarchy so ZERO grana shatter!
    if (orgId === 'chloroplast') {
      if (names.includes('Group003')) {
        return { groupId: 'plant_chloroplast_Group003', organelleId: 'chloroplast', explodeFactor: 0.92 };
      }
      if (names.includes('Group002')) {
        return { groupId: 'plant_chloroplast_Group002', organelleId: 'chloroplast', explodeFactor: 0.92 };
      }
      if (names.includes('Box018')) {
        return { groupId: 'plant_chloroplast_Box018', organelleId: 'chloroplast', explodeFactor: 0.92 };
      }
      if (names.includes('Box017')) {
        return { groupId: 'plant_chloroplast_Box017', organelleId: 'chloroplast', explodeFactor: 0.92 };
      }
      if (names.includes('Box013')) {
        return { groupId: 'plant_chloroplast_Box013', organelleId: 'chloroplast', explodeFactor: 0.92 };
      }
      // Any other verified chloroplast mesh stays grouped safely
      return { groupId: 'plant_chloroplast_other', organelleId: 'chloroplast', explodeFactor: 0.0, isAnchor: true };
    }

    // 5. Nucleus + Nucleolus -> 1 cohesive unit
    if (orgId === 'nucleus' || orgId === 'nucleolus' || nodeName.includes('nucleus') || nodeName.includes('nucleolus')) {
      return { groupId: 'plant_nucleus', organelleId: 'nucleus', explodeFactor: 0.92, dirBias: [0.35, 0.85, -0.15] };
    }

    // 6. Vacuole -> cohesive unit
    if (orgId === 'vacuole' || nodeName.includes('vacuole')) {
      return { groupId: 'plant_vacuole', organelleId: 'vacuole', explodeFactor: 0.72, dirBias: [-0.35, 0.7, 0.25] };
    }

    // 7. Mitochondria (5 verified meshes) -> each distinct mitochondrion moves cleanly
    if (orgId === 'mitochondria' || orgId === 'mitochondrion' || nodeName.includes('mitochondri')) {
      return { groupId: 'plant_mitochondria_' + (mesh.name || mesh.uuid.slice(0, 6)), organelleId: 'mitochondria', explodeFactor: 0.95 };
    }

    // 8. Golgi & Endoplasmic Reticulum -> cohesive units
    if (orgId === 'golgi' || orgId === 'golgi_apparatus' || nodeName.includes('golgi')) {
      return { groupId: 'plant_golgi', organelleId: 'golgi', explodeFactor: 0.88 };
    }
    if (orgId === 'er' || orgId === 'endoplasmic_reticulum' || nodeName.includes('endoplasmic')) {
      return { groupId: 'plant_er', organelleId: 'er', explodeFactor: 0.78 };
    }

    // Default safe anchor for any unrecognized mesh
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

  /**
   * Builds cohesive organelle groups & exact coordinate-safe displacement vectors.
   * @param {THREE.Object3D} modelRoot - The loaded GLB scene root (child inside holder/anchor)
   * @param {'animal'|'plant'} cellType
   * @returns {Object} groupRegistry
   */
  function buildOrganelleGroups(modelRoot, cellType) {
    const THREE = global.THREE;
    if (!THREE || !modelRoot) return null;

    modelRoot.updateMatrixWorld(true);

    // 1. Compute overall cell bounding box & center in WORLD space, then convert to modelRoot local space
    const cellWorldBox = new THREE.Box3().setFromObject(modelRoot);
    const cellWorldCenter = cellWorldBox.getCenter(new THREE.Vector3());
    const cellWorldSize = cellWorldBox.getSize(new THREE.Vector3());
    const cellRadius = Math.max(0.001, cellWorldSize.length() * 0.5);

    const groupMap = new Map();
    const allSnapshots = [];

    modelRoot.traverse((node) => {
      if (!node.isMesh || !node.parent) return;
      // Ignore non-organelle helper rings/sprites if any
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
          members: [],
          worldBox: new THREE.Box3()
        });
      }

      const grp = groupMap.get(rule.groupId);
      const meshBox = new THREE.Box3().setFromObject(node);
      if (!meshBox.isEmpty()) {
        grp.worldBox.union(meshBox);
      }

      const snap = {
        node,
        parent: node.parent,
        origPos: node.position.clone(),
        origRot: node.rotation.clone(),
        origScale: node.scale.clone(),
        origVisible: node.visible,
        materials: snapshotMaterials(node),
        // Computed below in direct parent local space:
        localDelta: new THREE.Vector3(0, 0, 0)
      };

      grp.members.push(snap);
      allSnapshots.push(snap);
    });

    // 2. Compute cohesive displacement vector per group using Box3 centroid in consistent coordinate space
    const maxExplodeWorldDist = cellRadius * 0.58; // Clear separation without leaving viewport
    const tmpWorldStart = new THREE.Vector3();
    const tmpWorldEnd = new THREE.Vector3();
    const tmpLocalStart = new THREE.Vector3();
    const tmpLocalEnd = new THREE.Vector3();

    const groups = [];
    groupMap.forEach((grp) => {
      const grpCenter = grp.worldBox.isEmpty()
        ? cellWorldCenter.clone()
        : grp.worldBox.getCenter(new THREE.Vector3());

      // Radial direction from cell center to group's Box3 centroid (world space)
      const dir = new THREE.Vector3().subVectors(grpCenter, cellWorldCenter);
      if (dir.lengthSq() < 1e-6) {
        dir.set(0, 1, 0);
      } else {
        dir.normalize();
      }

      // Blend with gentle upward/educational bias so organelles fan out clearly without colliding
      if (grp.dirBias) {
        const biasVec = new THREE.Vector3(grp.dirBias[0], grp.dirBias[1], grp.dirBias[2]);
        if (biasVec.lengthSq() > 0) {
          biasVec.normalize();
          dir.lerp(biasVec, 0.55).normalize();
        }
      } else if (!grp.isAnchor && !grp.isShell) {
        // Lift internal organelles slightly upward for clear top-down/isometric readability
        dir.y += 0.25;
        dir.normalize();
      }

      const worldDist = grp.isAnchor ? 0 : (maxExplodeWorldDist * grp.explodeFactor);
      const worldOffset = dir.clone().multiplyScalar(worldDist);

      // Convert the group's worldOffset into EACH member's direct parent local coordinate space
      // Because every member in a group shares the exact same worldOffset, multi-mesh organelles
      // (like Group003's 53 chloroplast meshes or Animal Nucleus's 4 meshes) move as ONE rigid unit!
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

  global.CellOrganelleGroups = {
    buildOrganelleGroups
  };
})(typeof window !== 'undefined' ? window : globalThis);
