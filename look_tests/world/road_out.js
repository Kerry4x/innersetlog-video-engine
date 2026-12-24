import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Road out from Shechem gate',
  role: 'ground',
  size: [28, 0.9, 58],
  source: 'TEXT: the departing tribes going to their tents (1 Kings 12:16). GUESS: worn winding dirt track curving between the roadside tents toward the pass between Gerizim and Ebal, edged with fieldstones and dry scrub.',
  by: 'antigravity',
};

// Keep-out rectangles in Shechem world XZ coordinates (measured from shechem.js)
// so no scrub tuft or stone ever clips a tent wall, peg rope, campfire or house.
const KEEP_OUT = [
  { x0: -5.9, x1: -0.05, z0: -15.8, z1: -8.7 },  // left roadside tent + guy ropes
  { x0: 0.15, x1: 5.5, z0: -19.8, z1: -13.1 },   // right roadside tent + guy ropes
  { x0: -6.3, x1: -4.3, z0: -10.1, z1: -8.1 },   // campfire behind gate
  { x0: 10.0, x1: 18.2, z0: -13.7, z1: -6.6 },   // roadside house
  { x0: -15.2, x1: -7.1, z0: -13.1, z1: -5.5 },  // olive by the road
];

function inKeepOut(x, z, pad = 0.25) {
  for (const r of KEEP_OUT) {
    if (x >= r.x0 - pad && x <= r.x1 + pad && z >= r.z0 - pad && z <= r.z1 + pad) return true;
  }
  return false;
}

export function roadCenterX(z) {
  const d = Math.max(0, -3.6 - z);
  const t = d / 57.4;
  const tentGap = 0.08 * Math.exp(-Math.pow((z + 14.3) / 4.2, 2));
  const sweep = -3.8 * Math.sin(t * Math.PI * 1.15) * Math.pow(t, 1.35) + 2.2 * Math.sin(t * Math.PI * 2.05) * Math.pow(t, 1.9);
  return tentGap + sweep;
}

export function roadHalfWidth(z) {
  const d = Math.max(0, -3.6 - z);
  // Flare softly at the gate threshold (z=-3.6), stay clean past the tents, widen slightly down the valley
  const gateFlare = 0.34 * Math.exp(-Math.pow(d / 4.5, 2));
  const pinch = 0.38 * Math.exp(-Math.pow((z + 14.3) / 5.0, 2));
  return 1.35 + gateFlare - pinch + 0.014 * Math.min(d, 40) + 0.14 * Math.sin(d * 0.21);
}

/**
 * Builds one closed watertight contoured dirt road ribbon using mirrored top
 * and bottom grids sharing the exact same perimeter strip (never a single-center
 * fan, which cuts outside curved S-bends!).
 */
function buildRoadMesh(seed) {
  const zStart = -3.5;
  const zEnd = -61.0;
  const segZ = 88;
  const segU = 14;

  const cols = segU + 1;
  const rows = segZ + 1;
  const topCount = rows * cols;
  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];

  const roadMat = mat('earth', { repeat: [2, 10] }).clone();
  roadMat.vertexColors = true;
  roadMat.roughness = 0.97;

  const cBase = roadMat.color;
  const cTrack = new THREE.Color('#c8a574');     // sun-bleached beaten track
  const cRut = new THREE.Color('#9c774a');       // subtle wheel/sandal tracks
  const cShoulder = new THREE.Color('#ab8758');  // softer verges merging to plain
  const cTmp = new THREE.Color();

  const random = seeded(seed * 41 + 3);
  const ph = random() * Math.PI * 2;

  const xs = new Float32Array(topCount);
  const ys = new Float32Array(topCount);
  const zs = new Float32Array(topCount);

  // Top surface vertices (0 .. topCount - 1)
  for (let r = 0; r <= segZ; r++) {
    const v = r / segZ;
    const z = THREE.MathUtils.lerp(zStart, zEnd, v);
    const cx = roadCenterX(z);
    const hw = roadHalfWidth(z) * (1.26 + 0.08 * Math.sin(v * 14 + ph));
    const endFade = THREE.MathUtils.smoothstep(v, 0.0, 0.04) * (1 - THREE.MathUtils.smoothstep(v, 0.88, 1.0));

    for (let c = 0; c <= segU; c++) {
      const u = (c / segU) * 2 - 1;
      const absU = Math.abs(u);
      const edgeNoise = 0.09 * Math.sin(z * 0.65 + u * 2.1 + ph);
      const x = cx + u * hw + edgeNoise * (0.35 + 0.65 * absU);

      // Gentle smooth dome tapering flush to y=0.004 at edges (zero dark lip!)
      const edgeTap = 1 - THREE.MathUtils.smoothstep(absU, 0.42, 1.0);
      const rut = Math.exp(-Math.pow((absU - 0.36) / 0.14, 2));
      const bump = 0.006 * Math.sin(x * 1.1 + z * 0.5 + ph);
      const y = (0.036 * edgeTap - 0.011 * rut * edgeTap + bump * edgeTap) * (0.25 + 0.75 * endFade) + 0.004;

      const idx = r * cols + c;
      xs[idx] = x; ys[idx] = y; zs[idx] = z;
      positions.push(x, y, z);
      uvs.push((u + 1) * 0.5, v);

      cTmp.copy(cShoulder).lerp(cTrack, edgeTap);
      cTmp.lerp(cRut, rut * 0.58 * edgeTap);
      colors.push(cTmp.r / cBase.r, cTmp.g / cBase.g, cTmp.b / cBase.b);

      if (r < segZ && c < segU) {
        const a = r * cols + c;
        indices.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols);
      }
    }
  }

  // Bottom grid vertices (topCount .. 2*topCount - 1), exact same XZ, y = 0
  for (let i = 0; i < topCount; i++) {
    positions.push(xs[i], 0, zs[i]);
    uvs.push(uvs[i * 2], uvs[i * 2 + 1]);
    colors.push(colors[i * 3], colors[i * 3 + 1], colors[i * 3 + 2]);
  }
  for (let r = 0; r < segZ; r++) {
    for (let c = 0; c < segU; c++) {
      const a = topCount + r * cols + c;
      // Reversed winding so bottom normals point -Y (outward)
      indices.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
    }
  }

  // Perimeter stitch joining top edge directly to mirrored bottom edge (exact same indices!)
  const rim = [];
  for (let c = 0; c < segU; c++) rim.push(c);
  for (let r = 0; r < segZ; r++) rim.push(r * cols + segU);
  for (let c = segU; c > 0; c--) rim.push(segZ * cols + c);
  for (let r = segZ; r > 0; r--) rim.push(r * cols);

  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    const tA = rim[i], tB = rim[j];
    const bA = topCount + tA, bB = topCount + tB;
    indices.push(tA, bA, tB, bA, bB, tB);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, roadMat);
  mesh.name = 'Worn dirt road';
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

/**
 * Builds one smooth rounded clay stone geometry whose exact bottom sits at y = 0
 * (so instancing at y = 0 never floats and never dips below the base plane).
 */
function makeClayStoneGeo(rx, ry, rz, seed) {
  const random = seeded(seed);
  const g = new THREE.SphereGeometry(1, 10, 8);
  const p = g.attributes.position;
  const pa = random() * Math.PI * 2;
  const pb = random() * Math.PI * 2;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
    const bump = 1 + 0.14 * Math.sin(vx * 2.6 + pa) * Math.cos(vz * 2.4 + pb);
    const yf = vy < 0 ? vy * 0.55 : vy;
    p.setXYZ(i, vx * rx * bump, yf * ry * bump, vz * rz * bump);
  }
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox.min.y, 0);
  g.computeVertexNormals();
  return g;
}

/**
 * Builds one smooth clay Mediterranean scrub tuft out of overlapping rounded
 * cushions rooted at y = 0 (zero low-poly faceting, zero floating parts).
 */
function buildScrubCluster(seed, matLeaf, matBark) {
  const random = seeded(seed);
  const cluster = new THREE.Group();
  const count = 3 + Math.floor(random() * 3);
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + (random() - 0.5) * 0.7;
    const dist = i === 0 ? 0 : 0.13 + random() * 0.17;
    const r = i === 0 ? 0.25 + random() * 0.08 : 0.16 + random() * 0.09;
    const hScale = 0.68 + random() * 0.28;

    const g = new THREE.SphereGeometry(1, 14, 10);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const vx = p.getX(k), vy = p.getY(k), vz = p.getZ(k);
      const lump = 1 + 0.15 * Math.sin(vx * 3.1 + i * 1.9) * Math.cos(vz * 2.8 - i * 1.1);
      const yFlat = vy < 0 ? vy * 0.58 : vy;
      p.setXYZ(k, vx * r * lump, yFlat * r * hScale * lump, vz * r * lump);
    }
    g.computeBoundingBox();
    g.translate(0, -g.boundingBox.min.y, 0);
    g.computeVertexNormals();

    const m = new THREE.Mesh(g, matLeaf);
    m.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist);
    m.castShadow = true;
    m.receiveShadow = true;
    cluster.add(m);
  }
  if (random() > 0.35) {
    const h = 0.18;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.060, h, 8), matBark);
    stem.position.set(0.03 * (random() - 0.5), h * 0.5 + 0.025, 0.03 * (random() - 0.5));
    stem.rotation.set((random() - 0.5) * 0.16, 0, (random() - 0.5) * 0.16);
    cluster.add(stem);
  }
  return cluster;
}

export function build({ seed = 1 } = {}) {
  const random = seeded(seed * 73 + 5);
  const group = new THREE.Group();
  group.name = 'Road out of Shechem';

  const road = buildRoadMesh(seed);
  group.add(road);

  const stoneGeo = makeClayStoneGeo(1, 0.72, 0.92, seed * 19 + 3);
  const stoneLists = [[], []];
  const tmp = new THREE.Object3D();

  // Roadside chunky clay stones seated cleanly at y = 0
  for (let i = 0; i < 110; i++) {
    const v = 0.02 + random() * 0.94;
    const z = THREE.MathUtils.lerp(-3.8, -58.5, Math.pow(v, 0.88));
    const cx = roadCenterX(z);
    const hw = roadHalfWidth(z);
    const side = random() < 0.5 ? -1 : 1;
    const off = hw * (1.02 + random() * 1.4) + (i % 5 === 0 ? random() * 4.5 : 0);
    const x = cx + side * off;
    if (inKeepOut(x, z, 0.4)) continue;

    const sx = 0.13 + random() * 0.24;
    const sy = 0.14 + random() * 0.18;
    const sz = 0.12 + random() * 0.24;
    tmp.position.set(x, 0, z);
    tmp.rotation.set(0, random() * Math.PI * 2, 0);
    tmp.scale.set(sx, sy, sz);
    tmp.updateMatrix();
    stoneLists[random() < 0.55 ? 0 : 1].push(tmp.matrix.clone());
  }

  // Worn limestone kerbstone rows framing the gate exit (z = -4.3..-7.6)
  const kerbSpecs = [
    [-2.05, -4.4], [-2.22, -5.3], [-2.12, -6.3], [-2.30, -7.3],
    [2.02, -4.4], [2.18, -5.3], [2.08, -6.2], [2.28, -7.4],
  ];
  for (const [kx, kz] of kerbSpecs) {
    tmp.position.set(kx + (random() - 0.5) * 0.10, 0, kz + (random() - 0.5) * 0.12);
    tmp.rotation.set(0, (random() - 0.5) * 0.30, 0);
    tmp.scale.set(0.28 + random() * 0.10, 0.22 + random() * 0.08, 0.42 + random() * 0.12);
    tmp.updateMatrix();
    stoneLists[1].push(tmp.matrix.clone());
  }

  const stoneMats = [mat('fieldstone'), mat('limestone_dark')];
  for (let m = 0; m < 2; m++) {
    const arr = stoneLists[m];
    if (!arr.length) continue;
    const im = new THREE.InstancedMesh(stoneGeo, stoneMats[m], arr.length);
    im.name = m === 0 ? 'Roadside fieldstones' : 'Roadside limestone stones';
    arr.forEach((mtx, idx) => im.setMatrixAt(idx, mtx));
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = true;
    im.receiveShadow = true;
    group.add(im);
  }

  // Dry olive-grey and darker valley scrub flanking the road (outside tent/house footprints!)
  const matOlive = mat('leaf_olive');
  const matDark = mat('leaf_dark');
  const matBark = mat('bark');

  const scrubAnchors = [
    [-2.6, -5.8, 0.85], [3.0, -6.5, 0.92],
    [3.6, -9.8, 1.05], [5.8, -11.4, 1.2],
    [-6.9, -12.6, 1.15], [-3.2, -17.5, 1.18],
    [4.6, -21.2, 1.28], [-5.4, -22.5, 1.32],
    [-1.4, -25.8, 1.12], [2.8, -28.0, 1.35],
    [-7.2, -31.0, 1.48], [6.4, -33.2, 1.42],
    [-3.6, -37.5, 1.45], [3.1, -40.2, 1.52],
    [-9.2, -42.5, 1.68], [8.5, -45.0, 1.62],
    [-5.1, -48.5, 1.55], [4.2, -52.0, 1.65],
    [-11.2, -54.5, 1.80], [9.8, -56.0, 1.75],
  ];

  for (let i = 0; i < scrubAnchors.length; i++) {
    const [bx, bz, sc] = scrubAnchors[i];
    const x = bx + (random() - 0.5) * 1.1;
    const z = bz + (random() - 0.5) * 1.1;
    if (inKeepOut(x, z, 0.55)) continue;
    if (Math.abs(x - roadCenterX(z)) < roadHalfWidth(z) * 1.38) continue;

    const tuft = buildScrubCluster(seed * 97 + i * 23, i % 3 === 0 ? matDark : matOlive, matBark);
    tuft.name = `Roadside scrub ${i + 1}`;
    tuft.position.set(x, 0, z);
    tuft.rotation.y = random() * Math.PI * 2;
    tuft.scale.setScalar(sc * (0.88 + random() * 0.24));
    group.add(tuft);
  }

  return group;
}
