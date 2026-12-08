import * as THREE from 'three';
import { SEED_ARCHETYPES } from '../engine/archetypes';
import {
  evaluatePartKineticTransform,
  type PartKineticMeta,
} from '../engine/kineticRig';
import {
  cloneNormalizedGlb,
  type ImportedGlbAsset,
} from '../engine/importedGlbStore';
import { compileSemanticGenome } from '../engine/meshCompiler';
import type { SemanticGenome } from '../engine/semanticGenome';
import type {
  BiomePalette,
  LandmarkKind,
} from './worldGenome';
import type {
  CompiledActorInstance,
  FloraInstance,
  GroundedLandmark,
  RockInstance,
} from './terrainSolver';

const _dummy = new THREE.Object3D();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _colorTmp = new THREE.Color();

export interface LivingActorHandle {
  spec: CompiledActorInstance;
  rootGroup: THREE.Group;
  parts: Array<{
    pivotGroup: THREE.Group;
    rootPos: [number, number, number];
    meta: PartKineticMeta;
  }>;
  assemblyCenterZ: number;
}

/**
 * Builds a composite 5-10 part architectural landmark pivoted at bottom-center (y = 0)
 * with an embedded stone foundation skirt down to y = -2.2 so nothing ever floats on slopes.
 */
export function buildCompositeLandmark(
  lm: GroundedLandmark,
  biome: BiomePalette,
  bumpTex: THREE.Texture,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();
  group.name = `Landmark_${lm.id}`;
  group.position.set(lm.x, lm.y, lm.z);
  group.rotation.y = lm.rotationY;
  group.scale.setScalar(lm.scale);
  group.userData.landmarkId = lm.id;

  const stoneMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(biome.landmarkPrimary),
    roughness: 0.84,
    metalness: 0.06,
    bumpMap: bumpTex,
    bumpScale: 0.04,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(biome.landmarkAccent),
    roughness: 0.34,
    metalness: 0.78,
  });

  const darkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(biome.rockColor).multiplyScalar(0.7),
    roughness: 0.72,
    metalness: 0.25,
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(biome.landmarkAccent),
    emissive: new THREE.Color(biome.landmarkAccent),
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.2,
  });

  const addPart = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    m.userData.landmarkId = lm.id;
    group.add(m);
    return m;
  };

  const kind: LandmarkKind = lm.kind;

  if (kind === 'monolith_arch') {
    // Embedded stone plinths
    addPart(new THREE.BoxGeometry(2.6, 3.0, 2.6), darkMat, -3.4, -0.9, 0);
    addPart(new THREE.BoxGeometry(2.6, 3.0, 2.6), darkMat, 3.4, -0.9, 0);
    // Twin battered stone piers
    addPart(new THREE.CylinderGeometry(0.85, 1.25, 7.2, 6), stoneMat, -3.4, 3.6, 0);
    addPart(new THREE.CylinderGeometry(0.85, 1.25, 7.2, 6), stoneMat, 3.4, 3.6, 0);
    // Metallic capitals
    addPart(new THREE.BoxGeometry(2.1, 0.55, 2.1), trimMat, -3.4, 7.2, 0);
    addPart(new THREE.BoxGeometry(2.1, 0.55, 2.1), trimMat, 3.4, 7.2, 0);
    // Semicircular beveled vault arch
    addPart(new THREE.TorusGeometry(3.4, 0.72, 10, 24, Math.PI), stoneMat, 0, 7.2, 0);
    addPart(new THREE.TorusGeometry(3.4, 0.22, 8, 24, Math.PI), trimMat, 0, 7.2, 0.58);
    // Keystone finial + floating beacon prism
    addPart(new THREE.ConeGeometry(0.7, 2.4, 4), trimMat, 0, 11.4, 0);
    addPart(new THREE.OctahedronGeometry(0.55, 0), glowMat, 0, 8.1, 0);
  } else if (kind === 'citadel_spire') {
    addPart(new THREE.CylinderGeometry(2.6, 3.4, 3.4, 6), darkMat, 0, -0.6, 0);
    addPart(new THREE.CylinderGeometry(1.15, 2.1, 11.5, 6), stoneMat, 0, 5.8, 0);
    // 3 radial buttress fins
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      addPart(
        new THREE.BoxGeometry(0.55, 7.5, 2.4),
        darkMat,
        Math.sin(a) * 1.65,
        3.4,
        Math.cos(a) * 1.65,
        0,
        a,
        0
      );
    }
    // Metallic crown collar + glowing lantern + needle mast
    addPart(new THREE.TorusGeometry(1.55, 0.22, 8, 18), trimMat, 0, 10.6, 0, Math.PI / 2);
    addPart(new THREE.OctahedronGeometry(0.9, 0), glowMat, 0, 12.2, 0);
    addPart(new THREE.CylinderGeometry(0.08, 0.28, 4.4, 6), trimMat, 0, 14.5, 0);
  } else if (kind === 'observatory_dome') {
    addPart(new THREE.CylinderGeometry(4.4, 5.2, 3.2, 12), darkMat, 0, -0.7, 0);
    addPart(new THREE.CylinderGeometry(3.8, 4.1, 2.4, 16), stoneMat, 0, 1.8, 0);
    // Main hemisphere dome
    addPart(
      new THREE.SphereGeometry(3.6, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      stoneMat,
      0,
      3.0,
      0
    );
    // Metallic equatorial collar & telescope hood
    addPart(new THREE.TorusGeometry(3.75, 0.22, 8, 28), trimMat, 0, 3.0, 0, Math.PI / 2);
    addPart(new THREE.BoxGeometry(1.2, 1.4, 4.6), trimMat, 0, 5.4, 0.6, -0.22, 0, 0);
    addPart(new THREE.CylinderGeometry(0.45, 0.55, 2.4, 12), glowMat, 0, 5.8, 2.1, Math.PI / 2 - 0.3);
    // Flanking relay mast
    addPart(new THREE.CylinderGeometry(0.14, 0.24, 6.5, 8), darkMat, 4.1, 3.2, -1.2);
    addPart(new THREE.SphereGeometry(0.32, 10, 8), glowMat, 4.1, 6.6, -1.2);
  } else if (kind === 'aqueduct_span') {
    // 4 stone piers across 16m span with vaulted arches + top conduit
    for (let i = 0; i < 4; i++) {
      const x = -7.5 + i * 5.0;
      addPart(new THREE.BoxGeometry(1.5, 8.8, 2.2), stoneMat, x, 2.2, 0);
      addPart(new THREE.BoxGeometry(1.9, 1.4, 2.6), darkMat, x, -1.4, 0);
      if (i < 3) {
        addPart(
          new THREE.TorusGeometry(2.0, 0.48, 8, 16, Math.PI),
          stoneMat,
          x + 2.5,
          4.4,
          0
        );
      }
    }
    addPart(new THREE.BoxGeometry(17.5, 1.15, 2.4), stoneMat, 0, 6.8, 0);
    addPart(new THREE.BoxGeometry(17.7, 0.28, 2.65), trimMat, 0, 7.45, 0);
    addPart(new THREE.BoxGeometry(16.5, 0.2, 1.1), glowMat, 0, 7.62, 0);
  } else if (kind === 'orbital_ring') {
    // Stepped stone foundation + angled cradle piers
    addPart(new THREE.CylinderGeometry(3.2, 4.2, 3.0, 8), darkMat, 0, -0.8, 0);
    addPart(new THREE.BoxGeometry(1.2, 4.5, 1.6), stoneMat, -3.5, 2.2, 0, 0, 0, -0.25);
    addPart(new THREE.BoxGeometry(1.2, 4.5, 1.6), stoneMat, 3.5, 2.2, 0, 0, 0, 0.25);
    // Outer monumental brushed-metal gyroscope ring
    addPart(new THREE.TorusGeometry(4.4, 0.36, 12, 34), stoneMat, 0, 6.4, 0, 0.22, 0.15, 0);
    addPart(new THREE.TorusGeometry(3.55, 0.2, 10, 32), trimMat, 0, 6.4, 0, -0.35, 0.4, 0);
    // Suspended core crystal
    addPart(new THREE.OctahedronGeometry(0.95, 0), glowMat, 0, 6.4, 0);
    addPart(new THREE.ConeGeometry(0.42, 2.2, 6), trimMat, 0, 1.9, 0);
  } else {
    // basalt_temple: 3-tier stepped ziggurat + colonnade + roof frieze + glowing sanctum
    addPart(new THREE.BoxGeometry(9.6, 3.0, 9.6), darkMat, 0, -0.8, 0);
    addPart(new THREE.BoxGeometry(7.8, 1.6, 7.8), stoneMat, 0, 1.5, 0);
    addPart(new THREE.BoxGeometry(6.0, 1.4, 6.0), stoneMat, 0, 3.0, 0);
    // 4 corner temple columns
    const offsets = [
      [-2.1, -2.1],
      [2.1, -2.1],
      [-2.1, 2.1],
      [2.1, 2.1],
    ];
    for (const [cx, cz] of offsets) {
      addPart(new THREE.CylinderGeometry(0.36, 0.44, 4.2, 8), stoneMat, cx, 5.7, cz);
    }
    // Overhanging cornice & golden crest
    addPart(new THREE.BoxGeometry(6.4, 0.8, 6.4), darkMat, 0, 8.1, 0);
    addPart(new THREE.BoxGeometry(5.2, 0.35, 5.2), trimMat, 0, 8.65, 0);
    addPart(new THREE.OctahedronGeometry(0.82, 0), glowMat, 0, 5.6, 0);
  }

  return group;
}

/**
 * Builds composite multi-part instanced flora (2-3 synchronized InstancedMesh layers per biome)
 * so every tree or crystal formation has rich layered silhouette & per-instance tinting.
 */
export function buildInstancedFloraGroup(
  flora: FloraInstance[],
  biome: BiomePalette,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'World_InstancedFlora';
  if (flora.length === 0) return group;

  const count = flora.length;
  _colorA.set(biome.floraPrimary);
  _colorB.set(biome.floraAccent);

  if (biome.floraStyle === 'crystal') {
    // Multi-shard faceted crystal clusters (main prism + secondary canted shard + base stone)
    const baseGeo = new THREE.DodecahedronGeometry(0.55, 0);
    const mainGeo = new THREE.CylinderGeometry(0.08, 0.36, 3.4, 6);
    mainGeo.translate(0, 1.7, 0);
    const sideGeo = new THREE.CylinderGeometry(0.05, 0.24, 2.2, 6);
    sideGeo.translate(0, 1.1, 0);

    const baseMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(biome.rockColor),
      roughness: 0.85,
      metalness: 0.1,
    });
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.25,
      clearcoat: 0.9,
    });

    const baseInst = new THREE.InstancedMesh(baseGeo, baseMat, count);
    const mainInst = new THREE.InstancedMesh(mainGeo, crystalMat, count);
    const sideInst = new THREE.InstancedMesh(sideGeo, crystalMat, count);

    for (let i = 0; i < count; i++) {
      const f = flora[i];
      _colorTmp.copy(_colorA).lerp(_colorB, f.tintMix);

      _dummy.position.set(f.x, f.y + 0.15, f.z);
      _dummy.rotation.set(0, f.rotY, 0);
      _dummy.scale.setScalar(f.scale);
      _dummy.updateMatrix();
      baseInst.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(f.x, f.y, f.z);
      _dummy.rotation.set(f.tiltX * 2, f.rotY, f.tiltZ * 2);
      _dummy.scale.setScalar(f.scale);
      _dummy.updateMatrix();
      mainInst.setMatrixAt(i, _dummy.matrix);
      mainInst.setColorAt(i, _colorTmp);

      _dummy.position.set(
        f.x + Math.cos(f.rotY) * 0.32 * f.scale,
        f.y,
        f.z + Math.sin(f.rotY) * 0.32 * f.scale
      );
      _dummy.rotation.set(0.32, f.rotY + 1.1, -0.26);
      _dummy.scale.setScalar(f.scale * 0.85);
      _dummy.updateMatrix();
      sideInst.setMatrixAt(i, _dummy.matrix);
      sideInst.setColorAt(i, _colorTmp);
    }

    for (const inst of [baseInst, mainInst, sideInst]) {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
      inst.castShadow = !isSoftwareGl;
      inst.receiveShadow = !isSoftwareGl;
      group.add(inst);
    }
    return group;
  }

  // Organic Tree Flora (pine, ash_pine, cypress, palm): trunk + 2 distinct canopy layers
  const isPalm = biome.floraStyle === 'palm';
  const isCypress = biome.floraStyle === 'cypress';

  const trunkGeo = new THREE.CylinderGeometry(
    isPalm ? 0.14 : 0.16,
    isPalm ? 0.28 : 0.32,
    isPalm ? 4.2 : 2.6,
    6
  );
  trunkGeo.translate(0, isPalm ? 2.1 : 1.3, 0);

  const lowerCanopyGeo = isPalm
    ? new THREE.ConeGeometry(2.1, 0.9, 7)
    : isCypress
      ? new THREE.ConeGeometry(0.95, 3.8, 7)
      : new THREE.ConeGeometry(1.55, 2.8, 7);
  lowerCanopyGeo.translate(0, isPalm ? 4.1 : isCypress ? 2.9 : 2.5, 0);

  const upperCanopyGeo = isPalm
    ? new THREE.DodecahedronGeometry(0.85, 0)
    : isCypress
      ? new THREE.ConeGeometry(0.65, 2.8, 7)
      : new THREE.ConeGeometry(1.05, 2.5, 7);
  upperCanopyGeo.translate(0, isPalm ? 4.55 : isCypress ? 4.8 : 4.15, 0);

  const trunkMat = new THREE.MeshStandardMaterial({
    color: biome.floraStyle === 'ash_pine' ? 0x3b3532 : 0x5c4636,
    roughness: 0.92,
    metalness: 0.02,
  });

  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.04,
  });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const lowerInst = new THREE.InstancedMesh(lowerCanopyGeo, canopyMat, count);
  const upperInst = new THREE.InstancedMesh(upperCanopyGeo, canopyMat, count);

  for (let i = 0; i < count; i++) {
    const f = flora[i];
    _dummy.position.set(f.x, f.y, f.z);
    _dummy.rotation.set(f.tiltX, f.rotY, f.tiltZ);
    _dummy.scale.setScalar(f.scale);
    _dummy.updateMatrix();

    trunkInst.setMatrixAt(i, _dummy.matrix);
    lowerInst.setMatrixAt(i, _dummy.matrix);

    _dummy.rotation.y = f.rotY + 0.55;
    _dummy.updateMatrix();
    upperInst.setMatrixAt(i, _dummy.matrix);

    _colorTmp.copy(_colorA).lerp(_colorB, f.tintMix);
    lowerInst.setColorAt(i, _colorTmp);
    _colorTmp.offsetHSL(0, 0, 0.05);
    upperInst.setColorAt(i, _colorTmp);
  }

  for (const inst of [trunkInst, lowerInst, upperInst]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    inst.castShadow = !isSoftwareGl;
    inst.receiveShadow = !isSoftwareGl;
    group.add(inst);
  }

  return group;
}

/**
 * Builds instanced sculpted rock outcrops embedded flush into the terrain.
 */
export function buildInstancedRocks(
  rocks: RockInstance[],
  rockColor: string,
  bumpTex: THREE.Texture,
  isSoftwareGl: boolean
): THREE.InstancedMesh | null {
  if (rocks.length === 0) return null;
  const geo = new THREE.DodecahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.06,
    bumpMap: bumpTex,
    bumpScale: 0.05,
  });

  const inst = new THREE.InstancedMesh(geo, mat, rocks.length);
  inst.name = 'World_InstancedRocks';
  _colorA.set(rockColor);

  for (let i = 0; i < rocks.length; i++) {
    const r = rocks[i];
    _dummy.position.set(r.x, r.y, r.z);
    _dummy.rotation.set(r.rotX, r.rotY, r.rotZ);
    _dummy.scale.set(r.scaleX, r.scaleY, r.scaleZ);
    _dummy.updateMatrix();
    inst.setMatrixAt(i, _dummy.matrix);

    _colorTmp.copy(_colorA).multiplyScalar(r.shade);
    inst.setColorAt(i, _colorTmp);
  }

  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  inst.castShadow = !isSoftwareGl;
  inst.receiveShadow = !isSoftwareGl;
  return inst;
}

/**
 * Compiles living zero-weight auto-rigged Loom3D creatures & spacecraft directly into the world!
 */
export function buildLivingWorldActors(
  actorSpecs: CompiledActorInstance[],
  isSoftwareGl: boolean,
  customActorGenome?: SemanticGenome | null,
  importedGlb?: ImportedGlbAsset | null
): LivingActorHandle[] {
  const compiledCache = new Map<string, ReturnType<typeof compileSemanticGenome>>();
  const handles: LivingActorHandle[] = [];

  for (const spec of actorSpecs) {
    // If the user uploaded a real Blender .GLB model, mount it on the staged hero actor!
    if (spec.archetypeId === 'custom_asset' && importedGlb) {
      const rootGroup = new THREE.Group();
      rootGroup.name = `WorldActor_GLB_${spec.id}`;
      const glbClone = cloneNormalizedGlb(importedGlb, 2.2 * spec.scale);
      rootGroup.add(glbClone);
      handles.push({
        spec,
        rootGroup,
        parts: [],
        assemblyCenterZ: 0,
      });
      continue;
    }

    const cacheKey =
      spec.archetypeId === 'custom_asset' && customActorGenome
        ? `custom_${customActorGenome.id}`
        : spec.archetypeId;

    let assembly = compiledCache.get(cacheKey);
    if (!assembly) {
      const arch =
        spec.archetypeId === 'custom_asset' && customActorGenome
          ? customActorGenome
          : SEED_ARCHETYPES.find((a) => a.id === spec.archetypeId) ?? SEED_ARCHETYPES[0];
      assembly = compileSemanticGenome(arch, undefined, 'hybrid');
      compiledCache.set(cacheKey, assembly);
    }

    const rootGroup = new THREE.Group();
    rootGroup.name = `WorldActor_${spec.id}`;
    rootGroup.scale.setScalar(spec.scale);

    const parts: LivingActorHandle['parts'] = [];

    assembly.parts.forEach((part, partIndex) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(part.positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(part.normals, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(part.uvs, 2));
      geo.setIndex(new THREE.BufferAttribute(part.indices, 1));
      geo.computeBoundingSphere();

      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(part.material.color),
        roughness: part.material.roughness,
        metalness: part.material.metalness,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = !isSoftwareGl;
      mesh.position.set(-part.rootPos[0], -part.rootPos[1], -part.rootPos[2]);

      const pivotGroup = new THREE.Group();
      pivotGroup.position.set(part.rootPos[0], part.rootPos[1], part.rootPos[2]);
      pivotGroup.add(mesh);
      rootGroup.add(pivotGroup);

      parts.push({
        pivotGroup,
        rootPos: part.rootPos,
        meta: {
          partId: part.partId,
          instanceId: part.instanceId,
          role: part.role,
          isMirrored: part.isMirrored,
          rootPos: part.rootPos,
          centroid: part.centroid,
          partIndex,
        },
      });
    });

    handles.push({
      spec,
      rootGroup,
      parts,
      assemblyCenterZ: assembly.bounds.center[2],
    });
  }

  return handles;
}

/**
 * Updates a living world actor's patrol trajectory (hugging terrain for walkers, soaring for fliers)
 * and zero-weight anatomical limb/wing articulation in-place (zero GC).
 */
export function updateLivingActorFrame(
  handle: LivingActorHandle,
  worldTimeSec: number,
  sampleTerrainY: (x: number, z: number) => number,
  waterLevel: number
): void {
  const s = handle.spec;
  const theta = worldTimeSec * s.speed + s.phaseOffset;
  const x = s.centerX + Math.cos(theta) * s.patrolRadius;
  const z = s.centerZ + Math.sin(theta) * s.patrolRadius;

  // Tangent heading along circular patrol
  const dx = -Math.sin(theta);
  const dz = Math.cos(theta);
  const yaw = Math.atan2(dx, dz);

  const groundY = sampleTerrainY(x, z);
  const baseFloor = Math.max(groundY, waterLevel + 0.35);
  const y =
    s.altitudeOffset > 0.5
      ? baseFloor + s.altitudeOffset + Math.sin(theta * 2.5) * 1.4
      : baseFloor;

  handle.rootGroup.position.set(x, y, z);
  handle.rootGroup.rotation.set(0, yaw, 0);

  const kineticPhase = (worldTimeSec * 3.4 + s.phaseOffset) % (Math.PI * 2);
  for (const p of handle.parts) {
    const xf = evaluatePartKineticTransform(
      p.meta,
      s.motionMode,
      kineticPhase,
      1.0,
      handle.assemblyCenterZ
    );
    p.pivotGroup.position.set(
      p.rootPos[0] + xf.offset[0],
      p.rootPos[1] + xf.offset[1],
      p.rootPos[2] + xf.offset[2]
    );
    p.pivotGroup.rotation.set(xf.rotation[0], xf.rotation[1], xf.rotation[2]);
    p.pivotGroup.scale.set(xf.scale[0], xf.scale[1], xf.scale[2]);
  }
}
