// Shechem along one road (L151). House builder, dressing and materials by Codex (city_shechem.js); the plan is new after Kerry: "too busy, cluttered", "a clear path to the king's palace with buildings beside that", "at the very end a little something", "all the same colors and all tall".
//   One straight road from the gate, low houses on both sides, open ground between them; at its end a small square with the old oak of Shechem (Genesis 35:4, Joshua 24:26) and a well; behind it the pass between the two mountains.
//   build({ seed }) -> Group; heightAt(x, z) = the ground, so that people on the road stand on it
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { carved, dressed, roughen } from '../kit/stone.js';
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
/* Gerizim and Ebal: rounded crests, gullies, and on the lower slopes the old field terraces. `terrace` tells the colour and the stones where a step is */
const wave = (x, z) => 0.5 * Math.sin(x * 0.21 + z * 0.13) + 0.3 * Math.sin(x * 0.47 - z * 0.29 + 1.7) + 0.2 * Math.sin(x * 0.83 + z * 0.61 + 0.6);
const STEP = 1.55;
function slope(x, z) {
  const ax = Math.abs(x), d = Math.max(0, z - OAK_Z - 9);
  /* the flanks beside the town: the foot of the same two mountains */ const w = SM(z, 34, 44), out = ax - 24 - 3 * Math.sin(z * 0.11 + (x < 0 ? 2 : 0)), fg = Math.abs(Math.sin(z * 0.13 + 0.7 * Math.sin(ax * 0.09) + (x < 0 ? 1.1 : 0)));
  const flank = w && out > 0 ? w * Math.max(0, 24 * (1 - Math.exp(-out / 34)) * SM(out, 0, 11) * (1 + 0.12 * Math.sin(z * 0.17 + 1)) - (1 - SM(fg, 0, 0.45)) * 2.6 * SM(out, 5, 16) + 0.5 * wave(x, z) * SM(out, 4, 12)) : 0;
  if (!d) return flank;
  const crest = (x < 0 ? 23 : 26) * SM(ax, 3, x < 0 ? 40 : 46) * (1 + 0.10 * Math.sin(ax * 0.19 + (x < 0 ? 0.4 : 2.2)) + 0.05 * Math.sin(ax * 0.43)) + 1.6;
  const u = Math.min(1.6, d / 46), rise = u < 1 ? Math.sin(u * Math.PI / 2) ** 1.35 : Math.max(0, 1 - 0.7 * (u - 1) ** 2);
  const g = Math.abs(Math.sin(ax * 0.155 + 0.9 * Math.sin(d * 0.07) + (x < 0 ? 0.9 : 0))), gully = (1 - SM(g, 0, 0.42)) * 3.1 * SM(u, 0.12, 0.5) * SM(ax, 9, 22);
  const m = Math.max(0, crest * rise - gully + 0.55 * wave(x, z) * SM(u, 0.1, 0.4)), t = Math.max(0, 1 - Math.abs(m - flank) / 4); return Math.max(m, flank) + t * t; // the two run into each other softly
}
function terraced(x, z) { // how strong the steps are here
  const y = slope(x, z); return SM(y, 1.2, 3) * (1 - SM(y, 11 + 3 * wave(x * 0.6, 5), 17 + 3 * wave(x * 0.6, 5))) * SM(wave(x * 0.55 + 11, z * 0.55), -0.62, -0.2);
}
function mountain(x, z) {
  const y = slope(x, z), k = terraced(x, z); if (!k) return y;
  const q = y / STEP + 0.22 * wave(x * 0.8, z * 0.4), f = q - Math.floor(q); return y + k * STEP * (SM(f, 0.66, 0.97) - f) * 0.92;
}
function riser(x, z) { const k = terraced(x, z); if (!k) return 0; const q = slope(x, z) / STEP + 0.22 * wave(x * 0.8, z * 0.4), f = q - Math.floor(q); return k * SM(f, 0.6, 0.72); }
function terrainY(x, z) {
  const ax = Math.abs(x), along = Math.max(0, Math.min(z, OAK_Z - 7) - 35), road = 0.082 * along; // the road climbs a little, so one sees it over the heads
  const beside = 0.05 * Math.max(0, ax - 9) * SM(z, 33, 46), hill = 0.30 * Math.max(0, ax - 27) * SM(ax, 27, 40);
  const back = z > 34 ? mountain(x, z) : 0;
  const north = z < -24 ? (-z - 24) * (0.10 + 0.34 * SM(ax, 8, 60)) : 0;
  const soft = 0.35 * Math.sin(x * 0.13 + z * 0.07) * SM(ax, 12, 30);
  return GROUND - 0.05 + (z > 33 ? road + beside : 0) + Math.min(hill, 26) * (1 - SM(z, 34, 44)) + back + Math.min(north, 30) + (z > 33 || ax > 27 || z < -24 ? soft : 0);
}

function palette() {
  const plaster = ['#eadfc8' /* whitewash */, '#dcb878' /* honey */, '#c98e58' /* ochre */, '#cf9a80' /* rose clay */, '#b8ad84' /* olive earth */, '#b87454' /* burnt clay */, '#e2cfa6'];
  const aged = ['#e6d9bf', '#d8b680', '#c89a6c', '#caa08a', '#bdb18c', '#dcc59a'];
  const far = ['#e4d2ac', '#d9bb88', '#cfa87f', '#d6c199'];
  /* nothing stays smooth (Kerry, L152): each kind of surface has its own grain, in world size. [size of the pattern in metres, relief, how much the tone wanders, patches] */
  const SURF = [[/tuft|grass/, 0.3, 0.004, 0.24, 0.12], [/path/, 1.5, 0.0085, 0.26, 0.16], [/sand/, 1.9, 0.0095, 0.24, 0.14], [/roof/, 1.1, 0.0065, 0.24, 0.16], [/far/, 2.6, 0.006, 0.18, 0.12], [/plaster/, 1.35, 0.0042, 0.2, 0.14], [/wool|linen/, 0.35, 0.003, 0.12, 0.06], [/reed/, 0.3, 0.006, 0.26, 0.1], [/terracotta/, 0.5, 0.0025, 0.2, 0.12], [/leaf/, 0.45, 0.006, 0.26, 0.2]];
  const plain = (color, name) => { const material = new THREE.MeshPhysicalMaterial({ color, roughness: 0.92 }); material.name = name; const f = SURF.find(([t]) => t.test(name)); return f ? roughen(material, { kind: 'matte', size: f[1], relief: f[2], colour: f[3], layers: f[4] }) : material; };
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
    clay: plain('#b5663f', 'terracotta'), indigo: plain('#54718a', 'indigo wool'), path: plain('#dfc18a', 'trodden path'),
    olive: ['#66773f', '#728048', '#586a3a'].map((c, i) => plain(c, 'olive_leaf_' + i)), leaves: ['#95a35a', '#7d8f4a', '#65783c'].map((c, i) => plain(c, 'oak_tuft_' + i)), grass: plain('#a89a58', 'dry grass'),
    sand: plain('#e3c795', 'sand'),
  };
}

function hillside(material) {
  /* fine where the mountains stand, coarse elsewhere */
  const lines = (from, to, step) => { const L = [from]; while (L[L.length - 1] < to - 0.01) L.push(Math.min(to, L[L.length - 1] + step(L[L.length - 1]))); return L; };
  const X = lines(-X_MAX, X_MAX, x => Math.abs(x) < 62 ? 0.62 : 2.6), Z = lines(Z_MIN, Z_MAX + 26, z => z > 93 ? 0.45 : z > 34 ? 0.62 : 2.6), P = [], I = [];
  for (const z of Z) for (const x of X) P.push(x, terrainY(x, z), z);
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < X.length - 1; j++) { const a = i * X.length + j, b = a + X.length; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geometry.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); geometry.setIndex(I);
  const p = geometry.attributes.position, colors = [], c = new THREE.Color(), T = ['#b9b178', '#98a266', '#cbb888', '#c2a679', '#d9cdb0'].map(q => new THREE.Color(q));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const extra = THREE.MathUtils.smoothstep(y, 0.5, 18);
    c.set('#e6cb98').lerp(new THREE.Color('#a9b07a'), extra * 0.9);
    const h = slope(x, z), on = SM(h, 0.8, 3.5);
    if (on > 0) { const w = wave(x * 1.7, z * 1.3), k = T[0].clone().lerp(T[1], SM(w, -0.1, 0.5)).lerp(T[2], SM(-w, 0.05, 0.6)); /* bare limestone high up and where the slope breaks */ k.lerp(T[4], SM(h, 13, 24) * SM(wave(x * 2.3 + 4, z * 2.9), 0.0, 0.4) * 0.85); k.lerp(T[3], riser(x, z) * 0.9); c.lerp(k, on); }
    c.offsetHSL(0, 0, 0.018 * Math.sin(z * 0.32 + x * 0.13) + 0.016 * Math.sin(x * 0.46));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.95 }); mat.name = 'open sand'; void material; /* a clone kept the mark 'already rough' but lost the grain */
  mat.color.set('#ffffff');
  mat.vertexColors = true; roughen(mat, { kind: 'matte', size: 2.1, relief: 0.013, colour: 0.32, layers: 0.2 });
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

function road(group, material, stones) {
  const Z0 = 30.6, Z1 = OAK_Z - 3.2, NZ = 150, NX = 26, P = [], I = [], half = z => 2.55 + 0.1 * Math.sin(z * 0.48) + 0.05 * Math.sin(z * 1.7);
  for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NX; j++) { const z = Z0 + (Z1 - Z0) * i / NZ, u = j / NX * 2 - 1, x = u * half(z), rut = [-0.72, 0.72].reduce((m, c) => m + Math.exp(-(((x - c - 0.09 * Math.sin(z * 0.31)) / 0.15) ** 2)), 0), edge = Math.max(0, Math.abs(u) - 0.86) / 0.14;
    P.push(x, Math.max(GROUND + 0.002, terrainY(x, z)) + 0.075 * THREE.MathUtils.smoothstep(z, 30.6, 34.5) - 0.034 * rut * THREE.MathUtils.smoothstep(z, 31.5, 35) * (0.65 + 0.35 * Math.sin(z * 0.9 + x)) + 0.014 * Math.sin(x * 3.1 + z * 1.3) * Math.sin(z * 2.2 - x) - 0.05 * edge * edge, z); }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NX; j++) { const a = i * (NX + 1) + j, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geometry.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); geometry.setIndex(I); geometry.computeVertexNormals(); place(group, geometry, material, 0, 0, 0).name = 'Road to the palace';
  /* kerb: low field stones, no two alike, a gap here and there where one has gone; a few big worn slabs in the road itself */ const q = seeded(4177), sets = stones.map(() => []), lay = (g, x, y, z, ry, k) => { g.rotateY(ry); g.translate(x, y, z); sets[k % sets.length].push(g); }; let k = 0;
  for (const side of [-1, 1]) for (let z = 33.15; z < Z1; ) { const l = line(q, 0.42, 0.95), w = line(q, 0.24, 0.36), h = line(q, 0.15, 0.24); if (q() > 0.12) { const x = side * (half(z + l / 2) + 0.05 + 0.05 * q()); lay(carved(w, h, l - 0.03, { seed: ++k, bevel: 0.026, cuts: 0.006, chip: 0.5, tone: 0.7 }), x, terrainY(x, z + l / 2) + h / 2 - 0.02, z + l / 2, line(q, -0.07, 0.07), k); } z += l; }
  for (let i = 0; i < 22; i++) { const z = line(q, Z0 + 1, Z1 - 1), x = line(q, -1.9, 1.9), w = line(q, 0.6, 1.15), d = line(q, 0.55, 1.0); lay(carved(w, 0.1, d, { seed: 400 + i, bevel: 0.02, cuts: 0.004, chip: 0.6, tone: 0.5 }), x, Math.max(GROUND, terrainY(x, z)) + 0.045, z, line(q, -0.2, 0.2), i); }
  sets.forEach((L, i) => { if (!L.length) return; const m = place(group, mergeGeometries(L), stones[i], 0, 0, 0); m.name = 'Kerb and worn slabs'; m.castShadow = true; for (const g of L) g.dispose(); });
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
      : distance === 1 ? carved(width, height, depth, { seed: seed + Math.round(31 * x + 51 * y), bevel: 0.022, cuts: 0.005, chip: 0.25, tone: 0.4 }) : new THREE.BoxGeometry(width, height, depth);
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
  const openingX = doorX > 0 ? -w * 0.30 : w * 0.30;
  const windowY = Math.min(doorH - 0.33, 1.39);
  const openingW = Math.min(0.57, Math.abs(openingX - doorX) - doorW / 2 - 0.15);
  for (const [left, right] of [[-w / 2, jambLeft], [jambRight, w / 2]]) {
    const cut = o.craft && openingW > 0.28 && openingX - openingW / 2 > left && openingX + openingW / 2 < right;
    if (!cut) {
      block(right - left + 0.008, doorH, 0.33, (left + right) / 2, doorH / 2, front - 0.165);
      continue;
    }
    for (const [a, b, low, high] of [[left, openingX - openingW / 2, 0, doorH],
      [openingX + openingW / 2, right, 0, doorH], [openingX - openingW / 2, openingX + openingW / 2, 0, windowY - 0.24],
      [openingX - openingW / 2, openingX + openingW / 2, windowY + 0.25, doorH]]) {
      block(b - a + 0.008, high - low, 0.33, (a + b) / 2, (low + high) / 2, front - 0.165);
    }
    for (const side of [-1, 1]) block(0.095, 0.47, 0.15,
      openingX + side * (openingW / 2 - 0.035), windowY, front - 0.015, stone);
    for (const [y, h, depth] of [[windowY - 0.245, 0.10, 0.33], [windowY + 0.258, 0.12, 0.27]]) {
      block(openingW + 0.18, h, depth, openingX, y, front - 0.04, stone);
    }
    block(openingW, 0.47, 0.05, openingX, windowY, front - 0.48, materials.interior);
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
  if (!o.craft) for (const dx of [-w * 0.31, w * 0.31]) {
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
  if (o.craft) {
    const door = new THREE.Group();
    door.position.set(jambLeft + 0.026, 0.036, front - 0.29);
    door.rotation.y = o.variant % 3 === 0 ? -0.31 : -0.045;
    house.add(door);
    const span = doorW - 0.052;
    const pitch = span / 5;
    const worked = (group, w, h, d, x, y, z, n) => place(group,
      timber(w, h, d, { fine: false, seed: seed + n, bevel: 0.008, depth: 0.0016 }), materials.wood, x, y, z);
    for (let i = 0; i < 5; i++) worked(door, pitch - 0.005, doorH - 0.092, 0.054,
      (i + 0.5) * pitch, (doorH - 0.092) / 2, 0, i);
    for (const y of [0.39, doorH - 0.38]) worked(door, span - 0.015, 0.085, 0.049, span / 2, y, 0.041, 7);
    worked(door, 0.087, 0.052, 0.067, span - 0.15, 0.81, 0.064, 8);
    block(doorW + 0.22, 0.12, 0.52, doorX, 0.054, front + 0.095, stone);
    for (const s of [-1, 1]) {
      if ((s + o.variant) % 3 === 0) continue;
      worked(house, 0.15, 0.15, 0.68, s * w * 0.40, h - 0.086, front + 0.03, 18 + s);
    }
    const yard = new THREE.Group();
    yard.position.set(doorX < 0 ? w * 0.24 : -w * 0.24, 0, front + 0.57);
    house.add(yard);
    house.updateMatrixWorld(true);
    const feet = yard.getWorldPosition(new THREE.Vector3());
    const y = terrainY(feet.x, feet.z) - base.ground + 0.045;
    yard.position.y = y;
    if (o.variant % 4 === 0) {
      for (const s of [-1, 1]) worked(yard, 0.13, 0.38, 0.32, s * 0.52, 0.175, 0, 64);
      worked(yard, 1.46, 0.103, 0.37, 0, 0.413, 0, 65);
    } else if (o.variant % 4 === 1) {
      for (const s of [-1, 1]) worked(yard, 0.087, 1.29, 0.09, s * 0.464, 0.62, 0, 51 + s);
      for (const h of [0.40, 1.14]) worked(yard, 1.025, 0.080, 0.085, 0, h, 0, 52);
      place(yard, new THREE.BoxGeometry(0.815, 0.57, 0.029), materials.linen, 0, 0.83, 0.022);
      worked(yard, 1.25, 0.090, 0.78, 0, 1.37, 0.10, 53);
      place(yard, new THREE.BoxGeometry(1.28, 0.036, 0.79), materials.reed, 0, 1.43, 0.10);
    } else {
      const profile = [[0, 0], [0.14, 0], [0.22, 0.14], [0.224, 0.31], [0.12, 0.44], [0.091, 0.50],
        [0.064, 0.50], [0.064, 0.47], [0.12, 0.40], [0, 0.38]];
      place(yard, new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 24), materials.clay, 0, 0, 0);
    }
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
    for (const x of [-1.08, 1.08]) beam(0.09, 2.6, 0.08, x, 0.57, front + 1.16); // down into the ground, which lies lower than the house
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

/* a house looks for the flattest place near where it was wanted, as a builder would */
function flat(x, z, reach = 5.5) {
  let best = 1e9, at = [x, z]; const s = Math.sign(x) || 1;
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const X = x + i / 5 * reach, Z = z + j / 5 * reach; if (X * s < 11) continue; const h = []; for (const a of [-2.2, 0, 2.2]) for (const b of [-2.2, 0, 2.2]) h.push(terrainY(X + a, Z + b)); const cost = (Math.max(...h) - Math.min(...h)) + 0.05 * Math.hypot(i, j) + 0.12 * Math.max(0, slope(X, Z) - 7); if (cost < best) { best = cost; at = [X, Z, Math.max(...h) - Math.min(...h)]; } }
  return at;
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
  road(city, m.path, m.stones);
  // Beside the road: low houses, each its own colour, never two alike next to each other, and breathing room between them
  const COL = { '-1': [0, 2, 1, 4, 0, 3], 1: [1, 3, 0, 5, 2, 6] }, DET = { '-1': ['awning', '', 'wash', 'ladder', '', ''], 1: ['', 'wash', 'awning', '', 'ladder', ''] }, UP = { '-1': [0, 0, 1, 0, 0, -1], 1: [0, 1, 0, 0, -1, 0] };
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const z = 38.6 + i * 6.7 + (side > 0 ? 2.1 : 0) + line(r, -0.4, 0.4);
    if (z > OAK_Z - 9) continue;
    city.add(buildHouse(r, m, side * line(r, 5.35, 5.75), z, -side * Math.PI / 2 + line(r, -0.09, 0.09), 0, DET[side][i], { colour: COL[side][i], upper: UP[side][i], h: line(r, 2.05, 2.5), craft: i < 4, variant: i + (side > 0 ? 2 : 0) }));
  }
  // A second, looser row behind, then only a few on the slopes
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    if ((i + (side > 0 ? 1 : 0)) % 4 === 3) continue;
    city.add(buildHouse(r, m, side * line(r, 14.4, 16.8), 40 + i * 7.6 + line(r, -1, 1), -side * Math.PI / 2 + line(r, -0.3, 0.3), 1, '', { colour: i * 2 + (side > 0 ? 1 : 0), upper: i % 3 === 1 ? side : 0 }));
    if (i % 2 === 0) city.add(buildHouse(r, m, ...flat(side * line(r, 24, 29), 44 + i * 8.5 + line(r, -2, 2), 3).slice(0, 2), -side * Math.PI / 2 + line(r, -0.4, 0.4), 1, '', { colour: i + 3 }));
  }
  // At the end: the oak of Shechem on its small square, a ring of stones to sit on, the well; two houses close the square
  { const y = terrainY(0, OAK_Z - 1), oak = oldTree({ seed: seed + 4 }); oak.scale.setScalar(1.75); oak.position.set(0.2, y - 0.05, OAK_Z); oak.name = 'Oak of Shechem'; city.add(oak);
    const bark = oak.children[0].material;
    { /* bark: long ridges that follow the twist, a grain of its own; the olive's small grey leaves are taken off (L152) */ oak.updateMatrixWorld(true); const q = new THREE.MeshPhysicalMaterial({ color: '#8a7356', roughness: 0.95 }); q.name = 'oak bark'; roughen(q, { kind: 'stone', size: 0.9, relief: 0.022, colour: 0.42, layers: 0.2 }); const inv = oak.matrixWorld.clone().invert(); [...oak.children].forEach((o, i) => o.traverse(c => { if (!c.isMesh) return; if ([].concat(c.material)[0] !== bark) { c.visible = false; return; } const P = c.geometry.attributes.position, N = c.geometry.attributes.normal, to = inv.clone().multiply(c.matrixWorld), v = new THREE.Vector3(); for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(to); const a = Math.atan2(v.z, v.x) + v.y * 1.1, d = 0.016 * Math.sin(a * 13 + 2 * Math.sin(v.y * 3)) + 0.009 * Math.sin(a * 29 + v.y * 5); P.setXYZ(k, P.getX(k) + N.getX(k) * d, P.getY(k) + N.getY(k) * d, P.getZ(k) + N.getZ(k) * d); } P.needsUpdate = true; c.geometry.computeVertexNormals(); c.material = q; })); }
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const root = place(oak, timber(0.72 + 0.12 * (i % 3), 0.18, 0.24, {
        fine: false, seed: seed + 81 + i, bevel: 0.024, depth: 0.005,
      }), m.wood, 0.37 * Math.cos(a), 0.052, 0.37 * Math.sin(a));
      root.rotation.y = -a;
      root.rotation.z = -0.15;
    }
    // the olive's trunk, but an oak's crown: dense, round, one mass with a few soft lobes
    const LOBES = []; for (let i = 0; i < 34; i++) { const t = i / 34, a = i * 2.39996, up = 1 - Math.pow(t, 0.8), rad = 2.5 * Math.sqrt(1 - up * up * 0.86), g0 = new THREE.IcosahedronGeometry(line(r, 0.78, 1.12), 4); g0.deleteAttribute('normal'); g0.deleteAttribute('uv'); const g = mergeVertices(g0, 1e-3), q = g.attributes.position; for (let k = 0; k < q.count; k++) { const X = q.getX(k), Y = q.getY(k), Z = q.getZ(k), f = 1 + 0.07 * Math.sin(X * 7 + i) * Math.sin(Y * 6 + 2 * i) * Math.cos(Z * 7); q.setXYZ(k, X * f, Y * f * 0.8, Z * f); } g.computeVertexNormals(); const at = new THREE.Vector3(Math.cos(a) * rad, 3.35 + up * 1.75, Math.sin(a) * rad * 0.92), l = place(oak, g, m.olive[i % 3], at.x, at.y, at.z); l.castShadow = true; LOBES.push([at, g]); }
    { /* leaves in small tufts, thick as clay, only where the lobe looks outward; three greens, lighter on top */ const tuft = new THREE.IcosahedronGeometry(1, 1), C0 = new THREE.Vector3(0, 3.3, 0), M = m.olive.map(() => []), v = new THREE.Vector3(), nn = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), qt = new THREE.Quaternion(), spin = new THREE.Quaternion(); for (const [at, g] of LOBES) { const P = g.attributes.position, N = g.attributes.normal; for (let k = 0; k < 95; k++) { const j = Math.floor(r() * P.count); v.fromBufferAttribute(P, j).add(at); nn.fromBufferAttribute(N, j); if (nn.dot(v.clone().sub(C0).normalize()) < 0.12) continue; if (LOBES.some(([o, h]) => o !== at && v.distanceTo(o) < 0.72)) continue; const s1 = line(r, 0.085, 0.15); qt.setFromUnitVectors(Z, nn); spin.setFromAxisAngle(Z, r() * 6.28); M[Math.min(2, Math.max(0, Math.round(1 + nn.y * -0.6 + line(r, -0.8, 0.8))))].push(new THREE.Matrix4().compose(v.clone().addScaledVector(nn, s1 * 0.12), qt.clone().multiply(spin), new THREE.Vector3(s1 * 1.35, s1 * 0.8, s1 * 0.5))); } }
      M.forEach((L, i) => { if (!L.length) return; const im = new THREE.InstancedMesh(tuft, m.leaves[i], L.length); L.forEach((q, j) => im.setMatrixAt(j, q)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.name = 'oak leaves'; oak.add(im); }); }
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + 0.33; const st = place(city, carved(line(r, 0.81, 1.08), 0.37, 0.54, { seed: seed + i, cuts: 0.002, bevel: 0.03, tone: 0.3 }), m.stones[i % 3], 0.2 + Math.sin(a) * 2.1, terrainY(0.2 + Math.sin(a) * 2.1, OAK_Z + Math.cos(a) * 2.1) + 0.165, OAK_Z + Math.cos(a) * 2.1); st.rotation.y = a; }
    const w = well({ seed: seed + 9 }); w.position.set(-4.3, terrainY(-4.3, OAK_Z - 3.4), OAK_Z - 3.4); city.add(w);
    city.add(buildHouse(r, m, -8.6, OAK_Z + 4.5, 0.62 + Math.PI, 0, '', { colour: 5, h: 2.3 }), buildHouse(r, m, 8.4, OAK_Z + 4.0, -0.6 + Math.PI, 0, '', { colour: 0, h: 2.2, upper: 1 }));
    const t = watchtower({ seed: seed + 2 }); t.position.set(-21, terrainY(-21, OAK_Z + 36) - 0.2, OAK_Z + 36); t.rotation.y = Math.PI - 0.3; /* the tower only: its own flat vineyard hung in the air on a slope */ t.children.forEach((o, i) => { o.visible = i === 1; }); for (const o of [...t.children]) if (!o.visible) t.remove(o); t.position.y = Math.min(...[-2, 0, 2].flatMap(a => [-2, 0, 2].map(b => terrainY(-21 + a, OAK_Z + 36 + b)))) - 0.15; city.add(t); }
  // Behind the palace: a few low roofs and the slope, quiet
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) city.add(buildHouse(r, m, side * (3.6 + i * 7.4 + line(r, -0.8, 0.8)), -29 - (i % 2) * 6 + line(r, -1, 1), line(r, -0.2, 0.2), 1, '', { colour: i * 3 + (side > 0 ? 2 : 0), upper: i === 2 ? side : 0 }));
  const far = new THREE.Group();
  for (const [dir, z0] of [[1, OAK_Z + 16], [-1, 47]]) for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    const x0 = side * (12 + (i % 5) * 6.4 + line(r, -1.6, 1.6)), z1 = dir * (z0 + Math.floor(i / 5) * 11 + line(r, -3, 3)), [x, z, steep] = dir > 0 ? flat(x0, z1) : [x0, z1, 0]; if (steep > 1.7 || (far.userData.at ||= []).some(q => Math.hypot(q[0] - x, q[1] - z) < 6.2)) continue; far.userData.at.push([x, z]); far.add(buildHouse(r, m, x, z, dir > 0 ? Math.PI : 0, 2, '', { h: line(r, 1.9, 2.4) }));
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
  { /* the open ground: loose stones and low dry grass, in patches, more along the walls */ const q = seeded(9021), bush = m.grass, S = [[], [], []], G = [], blade = new THREE.ConeGeometry(0.022, 0.3, 5); blade.translate(0, 0.14, 0); const M = (x, y, z, rx, ry, sc) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rx * 0.6)), new THREE.Vector3(sc, sc, sc));
    for (let c = 0; c < 70; c++) { const z = line(q, 35, 96), side = q() < 0.5 ? -1 : 1, x = side * (3.1 + Math.pow(q(), 1.6) * 20); if (Math.abs(x) < 3 && z < OAK_Z) continue; for (let i = 0; i < 9; i++) { const X = x + line(q, -0.9, 0.9), Z = z + line(q, -0.9, 0.9), Y = Math.max(GROUND, terrainY(X, Z)); S[i % 3].push(M(X, Y + 0.01, Z, line(q, -0.4, 0.4), q() * 6.28, 0.05 + 0.16 * Math.pow(q(), 3))); } if (q() < 0.6) for (let i = 0; i < 26; i++) { const X = x + line(q, -0.35, 0.35), Z = z + line(q, -0.35, 0.35); G.push(M(X, Math.max(GROUND, terrainY(X, Z)), Z, line(q, -0.5, 0.5), q() * 6.28, line(q, 0.6, 1.25))); } }
    const put = (geo, mat, L, name) => { const im = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((k, i) => im.setMatrixAt(i, k)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.name = name; city.add(im); }; S.forEach((L, i) => put(carved(1, 0.7, 0.85, { seed: 60 + i, bevel: 0.12, cuts: 0.02, chip: 1 }), m.stones[i], L, 'loose stones')); put(blade, bush, G, 'dry grass'); }
  { /* on the mountains: field stones along the terrace edges, rock where the slope breaks, small olives on the steps */
    const q = seeded(6151), S = [[], [], []], O = [[], [], []], Tk = [], M = (x, y, z, ry, a, b, c, t = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(t, ry, t * 0.6)), new THREE.Vector3(a, b, c));
    for (let i = 0; i < 26000; i++) { const x = line(q, -60, 60), z = line(q, 38, 134), h = slope(x, z); if (h < 1.4) continue; const e = riser(x, z), high = SM(h, 12, 20) * SM(wave(x * 2.3 + 4, z * 2.9), 0.05, 0.3);
      if (e > 0.55 && e < 0.98 && S[0].length + S[1].length < 3600) { S[i % 2].push(M(x, terrainY(x, z) + 0.02, z, line(q, -0.4, 0.4), line(q, 0.5, 1.1), line(q, 0.35, 0.6), line(q, 0.4, 0.7), line(q, -0.12, 0.12))); }
      else if (high > 0.3 && q() < 0.2) { const k = line(q, 0.7, 2.1); S[2].push(M(x, terrainY(x, z) - k * 0.06, z, q() * 6.28, k * line(q, 0.8, 1.5), k * line(q, 0.5, 0.95), k, line(q, -0.42, 0.42))); }
      else if (e < 0.05 && terraced(x, z) > 0.4 && q() < 0.035) { const k = line(q, 0.62, 1.05), y = terrainY(x, z); Tk.push(M(x, y + 0.45 * k, z, q() * 6.28, k, k, k, line(q, -0.1, 0.1))); const n = 3 + (q() * 2 | 0), a0 = q() * 6.28; for (let j = 0; j < n; j++) { const a = a0 + j / n * 6.28, s0 = k * line(q, 0.5, 0.72); O[i % 3].push(M(x + Math.cos(a) * k * 0.42, y + k * line(q, 1.12, 1.42), z + Math.sin(a) * k * 0.42, a, s0, s0 * 0.8, s0)); } } }
    const put = (geo, mat, L, name) => { if (!L.length) return; const im = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((k, i) => im.setMatrixAt(i, k)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.name = name; city.add(im); };
    const rock = new THREE.MeshPhysicalMaterial({ color: '#d8c8a4', roughness: 0.94 }); rock.name = 'mountain limestone'; roughen(rock, { kind: 'stone', size: 0.9, relief: 0.03, colour: 0.4, layers: 0.3 }); const stem = new THREE.MeshPhysicalMaterial({ color: '#86704f', roughness: 0.95 }); stem.name = 'olive bark'; roughen(stem, { kind: 'stone', size: 0.4, relief: 0.012, colour: 0.35, layers: 0.2 });
    const knob = i => { const g0 = new THREE.IcosahedronGeometry(0.62, 4); g0.deleteAttribute('normal'); g0.deleteAttribute('uv'); const g = mergeVertices(g0), a = g.attributes.position, N = Array.from({ length: 11 }, () => new THREE.Vector3(q() - 0.5, q() - 0.5, q() - 0.5).normalize()), D = N.map(() => line(q, 0.38, 0.54)), w = new THREE.Vector3(); /* weathered block: flat faces cut from a ball, soft where they meet */ for (let j = 0; j < a.count; j++) { w.fromBufferAttribute(a, j); for (let n = 0; n < N.length; n++) { const over = w.dot(N[n]) - D[n]; if (over > 0) w.addScaledVector(N[n], -over * 0.93); } a.setXYZ(j, w.x, w.y, w.z); } g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(a.count * 2), 2)); return g; };
    S.forEach((L, i) => put(i < 2 ? carved(1, 0.8, 0.9, { seed: 90 + i, bevel: 0.09, cuts: 0.02, chip: 0.7, tone: 0.8 }) : knob(i), i < 2 ? m.stones[i] : rock, L, 'Mountain stones'));
    const lump = new THREE.IcosahedronGeometry(1, 3), v = new THREE.Vector3(), lp = lump.attributes.position; for (let i = 0; i < lp.count; i++) { v.fromBufferAttribute(lp, i); v.multiplyScalar(1 + 0.09 * Math.sin(v.x * 7 + 1) * Math.sin(v.y * 6) + 0.07 * Math.sin(v.z * 9 + v.x * 4)); lp.setXYZ(i, v.x, v.y, v.z); } const round = mergeVertices((lump.deleteAttribute('normal'), lump.deleteAttribute('uv'), lump)); round.computeVertexNormals(); round.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(round.attributes.position.count * 2), 2));
    O.forEach((L, i) => put(round, m.olive[i], L, 'Mountain olives')); put(new THREE.CylinderGeometry(0.09, 0.16, 1.1, 7), stem, Tk, 'Mountain olive trunks'); }
  city.userData.cameras = CAMERAS;
  city.userData.replaces = [...REPLACES];
  return city;
}

/* the old gate, wider and lower, so that one looks down the road from the king's steps; the wall steps aside and is as high as the gate */
export function openGate(palace) { const g = palace.getObjectByName('Old Shechem town gate'), X = 1.42, Y = 0.68; if (!g || g.userData.open) return; g.userData.open = true; g.scale.set(X, Y, 1); for (const [side, s] of [['west', -1], ['east', 1]]) for (let i = 1; i <= 4; i++) { const w = palace.getObjectByName(`Old town wall ${side} ${i}`); if (w) { w.position.x += s * 4.49 * (X - 1); w.scale.y = Y; } } palace.updateMatrixWorld(true); }
