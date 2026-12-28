// Shechem along one road (L151). House builder, dressing and materials by Codex (city_shechem.js); the plan is new after Kerry: "too busy, cluttered", "a clear path to the king's palace with buildings beside that", "at the very end a little something", "all the same colors and all tall".
//   One straight road from the gate, low houses on both sides, open ground between them; at its end a small square with the old oak of Shechem (Genesis 35:4, Joshua 24:26) and a well; behind it the pass between the two mountains.
//   build({ seed }) -> Group; heightAt(x, z) = the ground, so that people on the road stand on it
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { carved, dressed } from '../kit/stone.js';
import { timber, WOOD } from '../kit/craft.js';
import { seeded } from './materials.js'; import { build as oldTree } from './olive_tree.js'; import { build as well } from './well_stone.js'; import { build as watchtower } from './watchtower.js';

export const SPEC = {
  name: 'Shechem along one road',
  role: 'ground',
  size: [238, 47, 252],
  source: 'DIG: Tell Balata lies in the pass between Gerizim and Ebal. GUESS: compressed slopes, houses, and street plan for the film.',
  by: 'codex (houses), claude (plan)',
};

export const CAMERAS = {
  6: { position: [0.25, 3.5, 3], target: [0, 1.35, 12.4], fov: 38 },
  7: { position: [-1, 2.35, 3.7], target: [0.16, 0.95, 7.8], fov: 42 },
  9: { position: [0.2, 3, 2.7], target: [-0.08, 1.12, 7.8], fov: 44 },
  24: { position: [0.25, 2.8, -11.9], target: [0, 2, 0], fov: 40 },
  29: { position: [0.6, 2.2, 17.2], target: [0, 1.9, 4.2], fov: 42 },
};

export const REPLACES = [
  'Gerizim and Ebal', 'Northern ridge behind palace',
  'House beyond gate west', 'House beyond gate east',
];

const GROUND = 0.16;
const Z_MIN = -118;
const Z_MAX = 134;
const X_MAX = 119;
const line = (r, a, b) => a + (b - a) * r();

const SM = THREE.MathUtils.smoothstep, OAK_Z = 82;
export function heightAt(x, z) { return terrainY(x, z); }
function terrainY(x, z) {
  const ax = Math.abs(x), along = Math.max(0, Math.min(z, OAK_Z - 7) - 35), road = 0.082 * along; // the road climbs a little, so one sees it over the heads
  const beside = 0.05 * Math.max(0, ax - 9) * SM(z, 33, 46), hill = 0.30 * Math.max(0, ax - 27) * SM(ax, 27, 40);
  const back = z > OAK_Z + 9 ? (z - OAK_Z - 9) * (0.05 + 0.62 * SM(ax, 5, 46)) * SM(z, OAK_Z + 9, OAK_Z + 40) : 0; // two mountains, the pass in the middle
  const north = z < -24 ? (-z - 24) * (0.10 + 0.34 * SM(ax, 8, 60)) : 0;
  const soft = 0.35 * Math.sin(x * 0.13 + z * 0.07) * SM(ax, 12, 30);
  return GROUND - 0.05 + (z > 33 ? road + beside : 0) + Math.min(hill, 26) + Math.min(back, 40) + Math.min(north, 30) + (z > 33 || ax > 27 || z < -24 ? soft : 0);
}

function palette() {
  const plaster = ['#eadfc8' /* whitewash */, '#dcb878' /* honey */, '#c98e58' /* ochre */, '#cf9a80' /* rose clay */, '#b8ad84' /* olive earth */, '#b87454' /* burnt clay */, '#e2cfa6'];
  const aged = ['#e6d9bf', '#d8b680', '#c89a6c', '#caa08a', '#bdb18c', '#dcc59a'];
  const far = ['#e4d2ac', '#d9bb88', '#cfa87f', '#d6c199'];
  const plain = (color, name) => {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
    material.name = name;
    return material;
  };
  const wood = WOOD('#6f5843');
  wood.name = 'worked cedar';
  return {
    near: plaster.map((c, i) => dressed(c, 'town_plaster_' + i)),
    middle: aged.map((c, i) => plain(c, 'slope_plaster_' + i)),
    far: far.map((c, i) => plain(c, 'far_plaster_' + i)),
    stones: ['#c9ae84', '#d3bb92', '#bfa27a'].map((c, i) => dressed(c, 'terrace_limestone_' + i)),
    interior: plain('#6b4a34', 'shaded_plaster'),
    roof: plain('#c9a878', 'roof_earth'),
    wood,
    reed: plain('#c7a25c', 'reed mat'),
    linen: plain('#efe6d2', 'washed linen'),
    madder: plain('#a4513f', 'madder wool'),
    clay: plain('#b5663f', 'terracotta'), indigo: plain('#54718a', 'indigo wool'), path: plain('#dfc18a', 'trodden sand'),
    olive: ['#6f7f4a', '#7f8c54', '#5f7044'].map((c, i) => plain(c, 'olive_leaf_' + i)),
    sand: plain('#e3c795', 'sand'),
  };
}

function hillside(material) {
  const xCount = 90;
  const zCount = 80;
  const geometry = new THREE.PlaneGeometry(X_MAX * 2, Z_MAX - Z_MIN, xCount, zCount);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0, (Z_MIN + Z_MAX) / 2);
  const p = geometry.attributes.position;
  const colors = [];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = terrainY(x, z);
    p.setY(i, y);
    const extra = THREE.MathUtils.smoothstep(y, 0.5, 18);
    c.set('#e6cb98').lerp(new THREE.Color('#a9b07a'), extra * 0.9);
    c.offsetHSL(0, 0, 0.018 * Math.sin(z * 0.32 + x * 0.13) + 0.016 * Math.sin(x * 0.46));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mat = material.clone();
  mat.color.set('#ffffff');
  mat.vertexColors = true;
  const land = new THREE.Mesh(geometry, mat);
  land.name = 'Continuous foothills through the pass';
  land.receiveShadow = true;
  return land;
}

function place(group, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function streetPoint() { return 0; }

function road(group, material) {
  const positions = [];
  const indices = [];
  for (let i = 0; i <= 18; i++) {
    const z = 32.7 + 2.5 * i;
    const x = streetPoint(z);
    const width = 2.55 + 0.12 * Math.sin(i * 1.19);
    for (const s of [-1, 1]) {
      const edge = x + width * s;
      positions.push(edge, Math.max(GROUND + 0.002, terrainY(edge, z) + 0.065), z);
    }
    if (i) {
      const j = i * 2;
      indices.push(j - 2, j, j - 1, j, j + 1, j - 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = place(group, geometry, material, 0, 0, 0);
  mesh.name = 'Street through the southern gate';
}

function terraceBase(x, z, w, d, r) {
  const samples = [];
  for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) {
    samples.push(terrainY(x + dx * w / 2, z + dz * d / 2));
  }
  return {
    ground: Math.max(GROUND, ...samples) + line(r, 0.07, 0.28),
    buried: Math.min(GROUND - 0.02, ...samples) - 0.03,
  };
}

function buildHouse(r, materials, x, z, azimuth, distance, details = '', o = {}) {
  const house = new THREE.Group();
  house.name = details ? 'Street house with ' + details : 'Terrace dwelling';
  const w = line(r, distance === 0 ? 3.95 : 2.7, 5.45);
  const d = line(r, 3.1, 4.55);
  const h = o.h || line(r, 2.05, 2.6); // low: one storey; only some carry an upper room
  const base = terraceBase(x, z, w + 0.8, d + 0.8, r);
  house.position.set(x, base.ground, z);
  house.rotation.y = azimuth;
  const selected = [materials.near, materials.middle, materials.far][distance];
  const plaster = o.colour === undefined ? selected[Math.floor(r() * selected.length)] : selected[o.colour % selected.length];
  const stone = distance === 0 ? materials.stones[Math.floor(r() * materials.stones.length)] : plaster;
  const seed = Math.round(r() * 100000);
  const block = (width, height, depth, x, y, z, material = plaster) => {
    const geometry = distance === 0
      ? carved(width, height, depth, { seed: seed + Math.round(31 * x + 51 * y), bevel: 0.014, cuts: 0.003, chip: 0.17, tone: 0.28 })
      : new THREE.BoxGeometry(width, height, depth);
    return place(house, geometry, material, x, y, z);
  };
  const bed = base.ground - base.buried;
  block(w + 0.34, bed, d + 0.41, 0, -bed / 2 + 0.005, 0, stone);
  const cap = distance === 0 ? 0.23 : 0.15;
  const front = d / 2;
  if (distance > 1) {
    block(w, h, d, 0, h / 2, 0);
    block(w + 0.14, 0.22, d + 0.02, 0, h + 0.08, 0);
    return house;
  }
  const doorX = line(r, -w * 0.19, w * 0.17);
  const doorW = line(r, 0.73, 0.95);
  const doorH = Math.min(h - 0.4, line(r, 1.66, 1.91));
  const jambLeft = doorX - doorW / 2;
  const jambRight = doorX + doorW / 2;
  for (const [left, right] of [[-w / 2, jambLeft], [jambRight, w / 2]]) {
    block(right - left + 0.008, doorH, 0.33, (left + right) / 2, doorH / 2, front - 0.165);
  }
  block(w, h - doorH, 0.33, 0, doorH + (h - doorH) / 2, front - 0.165);
  block(w - 0.58, h - 0.11, 0.31, 0, (h - 0.11) / 2, -front + 0.155);
  for (const s of [-1, 1]) block(0.32, h, d - 0.31, s * (w / 2 - 0.16), h / 2, -0.135);
  block(doorW + 0.11, doorH, 0.11, doorX, doorH / 2, front - 0.46, materials.interior);
  block(w + 0.09, cap, d + 0.11, 0, h + cap / 2, 0, materials.roof);
  const parapet = line(r, 0.26, 0.54);
  block(w + 0.10, parapet, 0.19, 0, h + cap + parapet / 2, front - 0.04);
  if (r() > 0.33) block(0.18, parapet, d - 0.19, w / 2 - 0.07, h + cap + parapet / 2, -0.07);
  if (o.upper) { const uw = w * 0.5, ud = d * 0.56, ux = (o.upper < 0 ? -1 : 1) * (w / 2 - uw / 2 - 0.12), uy = h + cap; block(uw, 1.75, ud, ux, uy + 0.875, -d / 2 + ud / 2 + 0.1); block(uw + 0.12, 0.17, ud + 0.12, ux, uy + 1.83, -d / 2 + ud / 2 + 0.1, materials.roof); block(0.62, 1.35, 0.06, ux, uy + 0.68, -d / 2 + ud + 0.1, materials.interior); }
  if (distance !== 0) return house;

  const lintel = timber(doorW + 0.22, 0.14, 0.39, { fine: false, seed, bevel: 0.007, depth: 0.0013 });
  place(house, lintel, materials.wood, doorX, doorH + 0.052, front - 0.13);
  for (const side of [-1, 1]) block(0.19, doorH, 0.37,
    doorX + side * (doorW / 2 + 0.069), doorH / 2, front - 0.125, stone);
  for (const dx of [-w * 0.31, w * 0.31]) {
    if (Math.abs(dx - doorX) < 0.63) continue;
    // A small surround with a shadowed sill instead of a painted dark mark.
    block(0.48, 0.45, 0.079, dx, Math.min(h - 0.34, 1.65), front + 0.022, stone);
    block(0.25, 0.25, 0.031, dx, Math.min(h - 0.34, 1.65), front + 0.066, materials.interior);
    block(0.33, 0.053, 0.118, dx, Math.min(h - 0.34, 1.65) - 0.13, front + 0.077, stone);
  }
  for (let i = 0; i < 6; i++) {
    const bx = w * ((i + 0.5) / 6 - 0.5);
    const beam = timber(0.11, 0.105, 0.50, { fine: false, seed: seed + i, depth: 0.001 });
    place(house, beam, materials.wood, bx, h - 0.073, front - 0.15);
  }
  if (details) dressHouse(house, materials, details, w, d, h + cap, seed, r);
  return house;
}

function dressHouse(house, mat, kind, w, d, roof, seed, r) {
  const beam = (w, h, d, x, y, z, spin = 0) => {
    const mesh = place(house, timber(w, h, d, { fine: false, seed, depth: 0.0012 }), mat.wood, x, y, z);
    mesh.rotation.x = spin;
    return mesh;
  };
  const front = d / 2;
  if (kind === 'wash') {
    for (const x of [-0.83, 0.83]) beam(0.065, 0.94, 0.065, x, roof + 0.47, 0.11);
    beam(1.71, 0.017, 0.025, 0, roof + 0.89, 0.11);
    for (const [x, w, h, m] of [[-0.47, 0.50, 0.51, mat.linen], [0.15, 0.46, 0.44, mat.madder], [0.57, 0.33, 0.49, mat.reed]]) {
      place(house, new THREE.BoxGeometry(w, h, 0.028), m, x, roof + 0.89 - h / 2 + 0.008, 0.11);
    }
  } else if (kind === 'ladder') {
    const tilt = -0.235;
    for (const x of [-0.28, 0.28]) beam(0.075, roof + 0.29, 0.067,
      x + w * 0.30, (roof + 0.18) / 2, front + 0.39, tilt);
    for (let i = 0; i <= 8; i++) {
      const y = 0.31 + i * (roof - 0.16) / 9;
      beam(0.61, 0.047, 0.063, w * 0.30, y, front + 0.39 + (y - (roof + 0.18) / 2) * Math.sin(tilt));
    }
  } else if (kind === 'awning') {
    for (const x of [-1.08, 1.08]) beam(0.077, 1.87, 0.066, x, 0.935, front + 1.16);
    for (const z of [front + 1.13, front + 0.16]) beam(2.32, 0.087, 0.065, 0, z > front + 1 ? 1.82 : 1.98, z);
    const woven = place(house, new THREE.BoxGeometry(2.36, 0.041, 1.14), [mat.reed, mat.madder, mat.indigo][seed % 3], 0, 1.917, front + 0.64);
    woven.rotation.x = 0.161;
    for (const x of [-0.70, 0.7]) beam(0.10, 0.72, 0.31, x, 0.36, front + 0.63);
    beam(1.61, 0.084, 0.43, 0, 0.728, front + 0.62);
  }
  for (const [x, z] of [[w * 0.32, -0.54], [w * 0.20, -0.34]]) {
    const s = line(r, 0.83, 1.18);
    const jar = new THREE.LatheGeometry([[0, 0], [0.11, 0], [0.17, 0.09], [0.18, 0.23],
      [0.146, 0.34], [0.059, 0.40], [0.061, 0.44], [0.043, 0.442],
      [0.040, 0.39], [0.028, 0.37], [0, 0.37]].map(([x, y]) => new THREE.Vector2(x * s, y * s)), 17);
    place(house, jar, mat.clay, x, roof, z);
  }
}

function steps(group, materials, x, z, angle, seed) {
  const rise = 1.20;
  const stair = new THREE.Group();
  stair.position.set(x, terrainY(x, z) + 0.015, z);
  stair.rotation.y = angle;
  for (let i = 0; i < 7; i++) {
    const h = rise * (i + 1) / 7;
    place(stair, carved(1.09, h, 0.34, { seed: seed + i, cuts: 0.001, bevel: 0.010, tone: 0.26 }),
      materials.stones[i % materials.stones.length], 0, h / 2, -0.324 * i);
  }
  group.add(stair);
}

function garden(group, materials, x, z, seed) {
  const r = seeded(seed);
  const tree = new THREE.Group();
  tree.position.set(x, terrainY(x, z), z);
  group.add(tree);
  place(tree, new THREE.CylinderGeometry(0.105, 0.17, 1.57, 7), materials.wood, 0, 0.78, 0);
  for (const [i, dx, dz] of [[0, -0.44, -0.32], [1, 0.43, -0.21], [2, 0.25, 0.48], [3, -0.34, 0.30], [4, 0.04, 0.01]]) {
    const foliage = place(tree, new THREE.IcosahedronGeometry(line(r, 0.49, 0.72), 1), materials.olive[i % 3],
      dx, line(r, 1.51, 2.03), dz);
    foliage.scale.y = line(r, 0.66, 0.87);
  }
}

export function build({ seed = 1 } = {}) {
  const city = new THREE.Group();
  city.name = 'Shechem along the road';
  const r = seeded(seed);
  const m = palette();
  city.add(hillside(m.sand));
  road(city, m.path);
  // Beside the road: low houses, each its own colour, never two alike next to each other, and breathing room between them
  const COL = { '-1': [0, 2, 1, 4, 0, 3], 1: [1, 3, 0, 5, 2, 6] }, DET = { '-1': ['awning', '', 'wash', 'ladder', '', ''], 1: ['', 'wash', 'awning', '', 'ladder', ''] }, UP = { '-1': [0, 0, 1, 0, 0, -1], 1: [0, 1, 0, 0, -1, 0] };
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const z = 38.6 + i * 6.7 + (side > 0 ? 2.1 : 0) + line(r, -0.4, 0.4);
    if (z > OAK_Z - 9) continue;
    city.add(buildHouse(r, m, side * line(r, 5.35, 5.75), z, -side * Math.PI / 2 + line(r, -0.09, 0.09), 0, DET[side][i], { colour: COL[side][i], upper: UP[side][i], h: line(r, 2.05, 2.5) }));
  }
  // A second, looser row behind, then only a few on the slopes
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    if ((i + (side > 0 ? 1 : 0)) % 4 === 3) continue;
    city.add(buildHouse(r, m, side * line(r, 14.4, 16.8), 40 + i * 7.6 + line(r, -1, 1), -side * Math.PI / 2 + line(r, -0.3, 0.3), 1, '', { colour: i * 2 + (side > 0 ? 1 : 0), upper: i % 3 === 1 ? side : 0 }));
    if (i % 2 === 0) city.add(buildHouse(r, m, side * line(r, 24, 29), 44 + i * 8.5 + line(r, -2, 2), -side * Math.PI / 2 + line(r, -0.4, 0.4), 1, '', { colour: i + 3 }));
  }
  // At the end: the oak of Shechem on its small square, a ring of stones to sit on, the well; two houses close the square
  { const y = terrainY(0, OAK_Z - 1), oak = oldTree({ seed: seed + 4 }); oak.scale.setScalar(1.75); oak.position.set(0.2, y - 0.05, OAK_Z); oak.name = 'Oak of Shechem'; city.add(oak);
    // the olive's trunk, but an oak's crown: dense, round, one mass with a few soft lobes
    for (let i = 0; i < 34; i++) { const t = i / 34, a = i * 2.39996, up = 1 - Math.pow(t, 0.8), rad = 2.5 * Math.sqrt(1 - up * up * 0.86), g0 = new THREE.IcosahedronGeometry(line(r, 0.78, 1.12), 4); g0.deleteAttribute('normal'); g0.deleteAttribute('uv'); const g = mergeVertices(g0, 1e-3), q = g.attributes.position; for (let k = 0; k < q.count; k++) { const X = q.getX(k), Y = q.getY(k), Z = q.getZ(k), f = 1 + 0.07 * Math.sin(X * 7 + i) * Math.sin(Y * 6 + 2 * i) * Math.cos(Z * 7); q.setXYZ(k, X * f, Y * f * 0.8, Z * f); } g.computeVertexNormals(); const l = place(oak, g, m.olive[i % 3], Math.cos(a) * rad, 3.35 + up * 1.75, Math.sin(a) * rad * 0.92); l.castShadow = true; }
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + 0.2; const st = place(city, carved(line(r, 0.75, 1.0), 0.42, 0.5, { seed: seed + i, cuts: 0.002, bevel: 0.03, tone: 0.3 }), m.stones[i % 3], 0.2 + Math.sin(a) * 2.1, y + 0.2, OAK_Z + Math.cos(a) * 2.1); st.rotation.y = a; }
    const w = well({ seed: seed + 9 }); w.position.set(-4.3, terrainY(-4.3, OAK_Z - 3.4), OAK_Z - 3.4); city.add(w);
    city.add(buildHouse(r, m, -8.6, OAK_Z + 4.5, 0.62 + Math.PI, 0, '', { colour: 5, h: 2.3 }), buildHouse(r, m, 8.4, OAK_Z + 4.0, -0.6 + Math.PI, 0, '', { colour: 0, h: 2.2, upper: 1 }));
    const t = watchtower({ seed: seed + 2 }); t.position.set(-21, terrainY(-21, OAK_Z + 36) - 0.2, OAK_Z + 36); t.rotation.y = Math.PI - 0.3; city.add(t); }
  // Behind the palace: a few low roofs and the slope, quiet
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) city.add(buildHouse(r, m, side * (3.6 + i * 7.4 + line(r, -0.8, 0.8)), -29 - (i % 2) * 6 + line(r, -1, 1), line(r, -0.2, 0.2), 1, '', { colour: i * 3 + (side > 0 ? 2 : 0), upper: i === 2 ? side : 0 }));
  const far = new THREE.Group();
  for (const [dir, z0] of [[1, OAK_Z + 16], [-1, 47]]) for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    const x = side * (12 + (i % 5) * 6.4 + line(r, -1.6, 1.6)), z = dir * (z0 + Math.floor(i / 5) * 11 + line(r, -3, 3)); far.add(buildHouse(r, m, x, z, dir > 0 ? Math.PI : 0, 2, '', { h: line(r, 1.9, 2.4) }));
  }
  far.updateMatrixWorld(true);
  const batches = new Map();
  far.traverse(mesh => {
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    const stash = batches.get(mesh.material) || [];
    stash.push(geometry);
    batches.set(mesh.material, stash);
    mesh.geometry.dispose();
  });
  for (const [material, shapes] of batches) {
    const run = place(city, mergeGeometries(shapes), material, 0, 0, 0);
    run.name = 'Merged distant houses';
    for (const geometry of shapes) geometry.dispose();
  }
  for (const [i, x, z] of [[1, -10.6, 44.5], [2, 10.9, 41], [3, -11.2, 58], [4, 11.4, 62], [5, -5.2, 74.5], [6, 5.6, 75.5], [7, -19, 52], [8, 20.5, 66], [9, -12, -25.5], [10, 13, -27], [11, -30, 97], [12, 26, 101], [13, 17, 95]]) garden(city, m, x, z, seed + i * 13);
  const smoke = new THREE.MeshBasicMaterial({ color: '#c9beaa', transparent: true, opacity: 0.13, depthWrite: false });
  smoke.name = 'distant hearth smoke';
  for (const h of city.children.filter(o => o.name === 'Street house with wash').slice(0, 2)) {
    const x = h.position.x - 0.6, z = h.position.z - 0.72;
    const y = new THREE.Box3().setFromObject(h).max.y - 0.40;
    for (let i = 0; i < 5; i++) {
      const p = place(city, new THREE.SphereGeometry(0.17 + i * 0.075, 9, 6), smoke,
        x + 0.17 * i, y + 0.34 * i, z + i * 0.08);
      p.scale.set(1.05, 1.50, 0.85);
    }
  }
  city.userData.cameras = CAMERAS;
  city.userData.replaces = [...REPLACES];
  return city;
}

/* the old gate, wider and lower, so that one looks down the road from the king's steps; the wall steps aside and is as high as the gate */
export function openGate(palace) { const g = palace.getObjectByName('Old Shechem town gate'), X = 1.42, Y = 0.68; if (!g || g.userData.open) return; g.userData.open = true; g.scale.set(X, Y, 1); for (const [side, s] of [['west', -1], ['east', 1]]) for (let i = 1; i <= 4; i++) { const w = palace.getObjectByName(`Old town wall ${side} ${i}`); if (w) { w.position.x += s * 4.49 * (X - 1); w.scale.y = Y; } } palace.updateMatrixWorld(true); }
