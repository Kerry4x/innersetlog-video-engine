import * as THREE from 'three';
import { timber, WOOD } from '../kit/craft.js';
import { carved, dressed, roughen } from '../kit/stone.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: "The great cedar mast in Haman's courtyard",
  role: 'stands on',
  size: [14, 23, 30],
  source: 'TEXT: Esther 5:14 and 7:9 give the fifty cubits and the house. GUESS: the timber assembly, raising detail and courtyard.',
  by: 'codex',
};

export const CAMERAS = {
  front: { position: [0, 1.5, 12], target: [0.3, 7.5, 0], fov: 81 },
  below: { position: [3.9, 0.32, 5.4], target: [0.35, 7.8, 0], fov: 84 },
  side: { position: [20.5, 3.2, 7.4], target: [0.33, 11.1, -0.5], fov: 62 },
};

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const MAST_PIVOT = 0.86;
const FLOOR = 0.10;

function roundedSection(w, d, r) {
  const points = [];
  for (const [x, z, offset] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
    for (let i = 0; i <= 5; i++) {
      const a = (offset + i / 5) * Math.PI / 2;
      points.push([x * (w / 2 - r) + r * Math.cos(a), z * (d / 2 - r) + r * Math.sin(a)]);
    }
  }
  return points;
}

function collarGeometry(w, d, height) {
  const loops = [
    [w, d, -height / 2], [w, d, height / 2],
    [w + 0.052, d + 0.052, height / 2 - 0.012],
    [w + 0.052, d + 0.052, -height / 2 + 0.012],
  ];
  const vertices = loops.flatMap(([x, z, y]) => roundedSection(x, z, 0.054).flatMap(([u, v]) => [u, y, v]));
  const n = vertices.length / 12;
  const indices = [];
  for (let i = 0; i < loops.length; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j;
    const b = i * n + (j + 1) % n;
    const c = (i + 1) % loops.length * n + j;
    const d = (i + 1) % loops.length * n + (j + 1) % n;
    indices.push(a, b, c, b, d, c);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function cappedTube(curve, segments, radius, sides) {
  const geometry = new THREE.TubeGeometry(curve, segments, radius, sides, false);
  const indices = Array.from(geometry.index.array);
  const end = segments * (sides + 1);
  for (let j = 1; j < sides - 1; j++) indices.push(0, j + 1, j, end, end + j, end + j + 1);
  geometry.setIndex(indices);
  return geometry;
}

export function build({ seed = 1, stage = 1 } = {}) {
  const g = new THREE.Group();
  g.name = "Haman's courtyard mast";
  const courtyard = new THREE.Group();
  const footing = new THREE.Group();
  const mast = new THREE.Group();
  courtyard.name = 'House wall, door and paved yard';
  footing.name = 'Stones and timber at the foot';
  mast.name = 'Raising mast';
  mast.position.y = MAST_PIVOT;
  g.add(courtyard, footing, mast);

  const random = seeded(seed);
  let serial = 0;
  const pale = dressed(mat('ashlar').color, 'courtyard dressed stone');
  const darkStone = dressed(mat('limestone_dark').color, 'dark footing stone');
  const blue = mat('indigo').clone();
  blue.color.set('#2f6a78');
  blue.name = 'courtyard blue glaze';
  const gold = mat('ochre');
  const cream = mat('ivory');
  const cedar = [mat('cedar'), mat('cedar_dark'), mat('olive_wood')].map(m => {
    const wood = WOOD(m.color.clone());
    wood.name = 'worked ' + m.name;
    wood.roughness = 0.86;
    return wood;
  });

  function part(parent, geometry, material, name, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function stone(parent, name, w, h, d, x, y, z, material = pale) {
    return part(parent, carved(w, h, d, { seed: seed + 19 * ++serial,
      bevel: Math.min(0.024, h * 0.14), cuts: 0.002, even: 0.94, chip: 0.025, tone: 0.45 }),
    material, name, x, y, z);
  }

  function beam(parent, name, w, h, d, x, y, z, wood = cedar[0]) {
    return part(parent, timber(w, h, d, { seed: seed + 23 * ++serial,
      fine: false, bevel: 0.026, depth: 0.002 }), wood, name, x, y, z);
  }

  function diagonal(parent, name, from, to, width, depth, wood) {
    const v = to.clone().sub(from);
    const at = from.clone().addScaledVector(v, 0.5);
    const mesh = beam(parent, name, width, v.length(), depth, at.x, at.y, at.z, wood);
    mesh.quaternion.setFromUnitVectors(UP, v.normalize());
    return mesh;
  }

  const ground = mat('earth').clone();
  ground.name = 'compacted courtyard earth';
  roughen(ground, { kind: 'sand', size: 1.2, relief: 0.009, colour: 0.22 });
  part(courtyard, new THREE.BoxGeometry(14, FLOOR, 30), ground, 'Courtyard ground', 0, FLOOR / 2, 10.5);
  for (let i = 0; i < 6; i++) {
    const paver = stone(courtyard, 'Paving at the house', 1.76, 0.077, 1.46,
      -5.7 + 2.02 * i, FLOOR + 0.0325, -2.38);
    paver.rotation.y = (random() - 0.5) * 0.032;
  }

  // Domestic-scale version of the Susa wall band and stepped door reveal.
  const wallZ = -3.54;
  const wallH = 3.30;
  const doorX = -2.93;
  const doorW = 1.56;
  const doorTop = 2.36;
  function wallRun(parent, lo, hi) {
    for (let j = 0; j < 4; j++) {
      const h = 0.61;
      const n = Math.ceil((hi - lo) / 2.8);
      const width = (hi - lo) / n;
      for (let i = 0; i < n; i++) {
        stone(parent, 'Coursed house stone', width - 0.012, h - 0.007, 0.37,
          lo + width * (i + 0.5), FLOOR + h * (j + 0.5), 0);
      }
    }
    stone(parent, 'Backing at the decorative course', hi - lo, 0.86, 0.34,
      (lo + hi) / 2, FLOOR + 2.44 + 0.43, -0.018);
  }

  const front = new THREE.Group();
  front.position.z = wallZ;
  courtyard.add(front);
  wallRun(front, -6.7, doorX - doorW / 2);
  wallRun(front, doorX + doorW / 2, 6.7);
  stone(front, 'Over-door masonry', doorW + 0.012, wallH - doorTop, 0.37,
    doorX, FLOOR + (doorTop + wallH) / 2, 0);
  const returnWall = new THREE.Group();
  returnWall.position.set(-6.58, 0, wallZ);
  returnWall.rotation.y = -Math.PI / 2;
  courtyard.add(returnWall);
  wallRun(returnWall, 0.14, 5.65);

  const petal = new THREE.SphereGeometry(1, 8, 5);
  const medallion = new THREE.CylinderGeometry(0.112, 0.112, 0.029, 14).rotateX(Math.PI / 2);
  function glaze(wall, lo, hi) {
    const y = 2.75;
    const x = (lo + hi) / 2;
    stone(wall, 'Wall coping', hi - lo + 0.04, 0.14, 0.45, x, FLOOR + wallH + 0.058, 0);
    part(wall, new THREE.BoxGeometry(hi - lo, 0.34, 0.047), blue, 'Blue glazed course', x, y, 0.181);
    for (const sign of [-1, 1]) {
      part(wall, new THREE.BoxGeometry(hi - lo, 0.052, 0.055), gold,
        'Gold glazed border', x, y + sign * 0.173, 0.188);
    }
    const n = Math.ceil((hi - lo) / 0.71);
    for (let i = 0; i < n; i++) {
      const cx = lo + (hi - lo) * (i + 0.5) / n;
      part(wall, medallion, gold, 'Rosette ground', cx, y, 0.212);
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3;
        const p = part(wall, petal, cream, 'Glazed rosette petal',
          cx + 0.054 * Math.cos(a), y + 0.054 * Math.sin(a), 0.232);
        p.scale.set(0.044, 0.020, 0.017);
        p.rotation.z = a;
      }
    }
  }
  glaze(front, -6.7, 6.7);
  glaze(returnWall, 0.15, 5.65);

  const sill = FLOOR + 0.06;
  stone(front, 'Door sill', doorW + 0.40, 0.095, 0.55, doorX, sill - 0.013, 0.095);
  for (let layer = 0; layer < 2; layer++) {
    const w = doorW + layer * 0.20;
    const faceZ = 0.168 + layer * 0.078;
    for (const s of [-1, 1]) {
      stone(front, 'Stepped door jamb', 0.145, doorTop + 0.02 + layer * 0.12,
        0.23, doorX + s * w / 2, sill + (doorTop + layer * 0.12) / 2, faceZ);
    }
    stone(front, 'Stepped door lintel', w + 0.145, 0.16, 0.23, doorX, sill + doorTop + layer * 0.12, faceZ);
  }
  for (let i = 0; i < 7; i++) {
    beam(front, 'Cedar door plank', 0.208, 2.18, 0.12,
      doorX + (i - 3) * 0.211, sill + 1.09, 0.003, i % 2 ? cedar[1] : cedar[0]);
  }
  for (const y of [0.55, 1.75]) beam(front, 'Door crosspiece', 1.48, 0.090, 0.075, doorX, y, 0.078, cedar[2]);
  part(front, new THREE.TorusGeometry(0.077, 0.013, 6, 20), gold,
    'Door ring', doorX + 0.15, 1.27, 0.071);

  function jar(x, z, h, material) {
    const rows = [[0, 0], [0.17, 0], [0.22, 0.035], [0.34, 0.31], [0.36, 0.49],
      [0.27, 0.73], [0.13, 0.86], [0.15, 0.95], [0.15, 1], [0.11, 1],
      [0.105, 0.88], [0.23, 0.71], [0.29, 0.45], [0.23, 0.13], [0, 0.09]];
    return part(courtyard, new THREE.LatheGeometry(rows.map(([r, y]) => new THREE.Vector2(r * h, y * h)), 32),
      material, 'Water jar', x, FLOOR, z);
  }
  jar(3.88, -2.55, 0.94, mat('terracotta'));
  jar(4.93, -2.79, 0.72, mat('terracotta_pale'));

  // The stationary parts flank the swept path of the mast.
  for (const s of [-1, 1]) {
    stone(footing, 'Bearing pad', 0.80, 0.30, 1.48, s * 0.89, FLOOR + 0.15, -0.11, darkStone);
    beam(footing, 'Ground sleeper', 0.69, 0.21, 2.06, s * 0.875, 0.505, -0.15, cedar[1]);
    beam(footing, 'Hinge cheek', 0.47, 0.42, 0.72, s * 0.758, 0.813, 0, cedar[2]);
    const axle = new THREE.CylinderGeometry(0.109, 0.109, 0.64, 18).rotateZ(Math.PI / 2);
    part(footing, axle, mat('bronze'), 'Hinge end', s * 0.728, MAST_PIVOT, 0);
    const wedge = new THREE.Shape();
    wedge.moveTo(-0.28, 0); wedge.lineTo(0.28, 0); wedge.lineTo(0.22, 0.155); wedge.closePath();
    const cut = new THREE.ExtrudeGeometry(wedge, { depth: 0.17, bevelEnabled: false }).translate(0, 0, -0.085);
    part(footing, cut, cedar[2], 'Sleeper wedge', s * 0.89, 0.391, 0.72).rotation.y = s * Math.PI / 2;
  }

  // At the low stage this trestle carries a straight run of the wooden mast.
  for (const s of [-1, 1]) beam(footing, 'Low trestle foot', 0.37, 0.21, 0.53, s * 0.54, 0.205, 5.13, cedar[1]);
  beam(footing, 'Low trestle crosspiece', 1.48, 0.199, 0.32, 0, 0.405, 5.13, cedar[2]);

  const sections = [
    [0, 5.74, 0.84, 0.71],
    [5.74, 11.46, 0.81, 0.69],
    [11.46, 16.90, 0.76, 0.66],
    [16.90, 22.14, 0.70, 0.61],
  ];
  for (const [i, [low, high, w, d]] of sections.entries()) {
    beam(mast, 'Cedar mast timber ' + (i + 1), w, high - low, d, 0, (low + high) / 2, 0,
      i % 2 ? cedar[0] : cedar[2]);
    if (!i) continue;
    const [, , lowerW, lowerD] = sections[i - 1];
    for (const s of [-1, 1]) {
      beam(mast, 'Splice cheek', Math.min(w, lowerW) * 0.78, 1.72, 0.13,
        0, low, s * (d / 2 + 0.042), cedar[1]);
    }
    for (const dy of [-0.58, 0.56]) {
      const collarW = dy < 0 ? lowerW : w;
      const collarD = dy < 0 ? lowerD : d;
      part(mast, collarGeometry(collarW - 0.009, collarD + 0.20, 0.137), mat('iron'),
        'Splice band', 0, low + dy, 0);
      for (const s of [-1, 1]) {
        const peg = new THREE.CylinderGeometry(0.056, 0.050, 0.112, 9).rotateX(Math.PI / 2);
        part(mast, peg, mat('cedar_dark'), 'Flush timber peg',
          s * 0.20, low + dy * 0.49, s * (d / 2 + 0.109));
      }
    }
  }

  beam(mast, 'Cedar cross arm', 3.76, 0.50, 0.63, 1.14, 21.63, 0, cedar[0]);
  diagonal(mast, 'Braced root of cross arm', V(0.29, 19.54, 0), V(1.98, 21.50, 0), 0.365, 0.42, cedar[2]);
  const pin = new THREE.CylinderGeometry(0.072, 0.069, 0.119, 10).rotateX(Math.PI / 2);
  for (const [x, y, z] of [[0.14, 21.68, 0.316], [1.84, 21.60, 0.317], [0.32, 19.57, 0.208]]) {
    part(mast, pin, mat('cedar_dark'), 'Cross arm peg', x, y, z);
  }

  // Only the short tied raising line is modeled. The animator can extend it from the anchor.
  const turns = roundedSection(0.79, 0.70, 0.105);
  const ropePoints = [V(0.045, 20.27, 0.338), V(0.16, 20.23, 0.359)];
  const first = 20.27;
  const wraps = 3;
  for (let i = 0; i <= turns.length * wraps; i++) {
    const [x, z] = turns[(i + 5) % turns.length];
    ropePoints.push(V(x, first + 0.092 * i / turns.length, z));
  }
  ropePoints.push(V(0.32, 20.54, 0.305), V(0.25, 20.61, 0.383), V(0.12, 20.57, 0.392),
    V(0.10, 20.46, 0.345), V(0.17, 20.45, 0.342));
  part(mast, cappedTube(new THREE.CatmullRomCurve3(ropePoints), 120, 0.042, 9),
    mat('rope'), 'Tied raising rope', 0, 0, 0);
  const ropePoint = V(0.24, 20.60, 0.39);

  const block = beam(courtyard, 'Work block', 0.64, 0.28, 0.45, 2.56, FLOOR + 0.14, 1.06, cedar[2]);
  block.rotation.y = -0.2;
  diagonal(courtyard, 'Carpenter mallet handle', V(2.26, 0.40, 1.04), V(2.78, 0.43, 1.13), 0.064, 0.067, cedar[0]);
  beam(courtyard, 'Carpenter mallet head', 0.18, 0.18, 0.30, 2.76, 0.466, 1.13, cedar[1]).rotation.y = -0.17;
  beam(courtyard, 'Cedar offcut', 0.95, 0.11, 0.21, 2.50, FLOOR + 0.052, 1.83, cedar[2]).rotation.y = 0.32;
  beam(courtyard, 'Short cedar offcut', 0.49, 0.076, 0.19, 3.18, FLOOR + 0.035, 1.58, cedar[0]).rotation.y = -0.59;

  for (let i = 0; i < 11; i++) {
    const r = 0.042 + 0.023 * random();
    const shaving = new THREE.TorusGeometry(r, 0.012, 5, 13, Math.PI * 1.36);
    const index = Array.from(shaving.index.array);
    for (let j = 1; j < 4; j++) index.push(0, (j + 1) * 14, j * 14, 13, j * 14 + 13, (j + 1) * 14 + 13);
    shaving.setIndex(index);
    const curl = part(courtyard, shaving, mat('olive_wood'), 'Curled cedar shaving',
      2.03 + random() * 1.6, FLOOR + 0.012, 1.30 + random() * 0.89);
    curl.rotation.set(-Math.PI / 2, 0, random() * Math.PI * 2);
    curl.scale.z = 0.55;
  }

  mast.rotation.x = (1 - THREE.MathUtils.clamp(stage, 0, 1)) * Math.PI / 2;
  mast.userData.anchor = { rope: ropePoint.toArray() };
  g.userData.mast = mast;
  g.userData.anchor = {
    hinge: mast.position.toArray(),
    get rope() {
      mast.updateMatrix();
      return ropePoint.clone().applyMatrix4(mast.matrix).toArray();
    },
  };
  g.userData.cameras = CAMERAS;
  return g;
}
