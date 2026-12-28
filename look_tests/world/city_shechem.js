import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { carved, dressed } from '../kit/stone.js';
import { timber, WOOD } from '../kit/craft.js';
import { seeded } from './materials.js';

export const SPEC = {
  name: 'Terraced settlement around the Shechem square',
  role: 'ground',
  size: [238, 47, 252],
  source: 'DIG: Tell Balata lies in the pass between Gerizim and Ebal. GUESS: compressed slopes, houses, and street plan for the film.',
  by: 'codex',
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

function terrainY(x, z) {
  const bank = Math.abs(x);
  const flank = Math.max(0, bank - 23);
  const end = Math.max(0, z - 38, -z - 25);
  const climb = Math.min(24, flank * 0.155 + end * 0.131);
  const shoulder = Math.exp(-(((bank - 61) / 36) ** 2))
    * (7 + 4.1 * Math.sin(z * 0.043 + (x < 0 ? 1.2 : -0.8)));
  const toe = THREE.MathUtils.smoothstep(flank, 1, 24);
  const roll = THREE.MathUtils.smoothstep(end + flank, 1, 30);
  const risingDistrict = 18.2 * THREE.MathUtils.smoothstep(-z, 25, 64)
    + 5.8 * THREE.MathUtils.smoothstep(z, 42, 65);
  return GROUND - 0.05 + climb + shoulder * toe + risingDistrict
    + roll * (0.77 * Math.sin(x * 0.18 + z * 0.12) + 0.60 * Math.cos(z * 0.18));
}

function palette() {
  const plaster = ['#c4ae90', '#d1bd9e', '#c5b69f', '#d6c7ac', '#b5a58f'];
  const aged = ['#b8a795', '#baa995', '#b7aea0', '#c3b6a5', '#b7ac9e'];
  const far = ['#b5a99b', '#aaa698', '#b3aca3', '#c2b6a6'];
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
    stones: ['#a89478', '#b6a284', '#c0aa8a'].map((c, i) => dressed(c, 'terrace_limestone_' + i)),
    interior: plain('#685c4d', 'shaded_plaster'),
    roof: plain('#ab967b', 'roof_earth'),
    wood,
    reed: plain('#968669', 'reed mat'),
    linen: plain('#c2b79d', 'washed linen'),
    madder: plain('#9c7966', 'faded madder wool'),
    clay: plain('#b18a70', 'terracotta'),
    olive: ['#72795b', '#808262', '#8b8967'].map((c, i) => plain(c, 'olive_leaf_' + i)),
    sand: plain('#b1a086', 'sand'),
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
    c.set('#bfaa8b').lerp(new THREE.Color('#999886'), extra);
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

function streetPoint(z) {
  return 9.3 * THREE.MathUtils.smoothstep(z, 38, 62)
    - 6.0 * THREE.MathUtils.smoothstep(z, 76, 105);
}

function road(group, material) {
  const positions = [];
  const indices = [];
  for (let i = 0; i <= 30; i++) {
    const z = 32.7 + 2.5 * i;
    const x = streetPoint(z);
    const width = 1.9 + 0.23 * Math.sin(i * 1.19);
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

function buildHouse(r, materials, x, z, azimuth, distance, details = '') {
  const house = new THREE.Group();
  house.name = details ? 'Street house with ' + details : 'Terrace dwelling';
  const w = line(r, distance === 0 ? 3.95 : 2.7, 5.45);
  const d = line(r, 3.1, 4.55);
  const h = line(r, 2.15, 3.45);
  const base = terraceBase(x, z, w + 0.8, d + 0.8, r);
  house.position.set(x, base.ground, z);
  house.rotation.y = azimuth;
  const selected = [materials.near, materials.middle, materials.far][distance];
  const plaster = selected[Math.floor(r() * selected.length)];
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
    const woven = place(house, new THREE.BoxGeometry(2.36, 0.041, 1.14), mat.reed, 0, 1.917, front + 0.64);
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
  city.name = 'Shechem beyond the square';
  const r = seeded(seed);
  const m = palette();
  city.add(hillside(m.sand));
  road(city, m.stones[2]);
  // The first pair frames the walk beyond the tower. Beyond it the road turns east.
  city.add(buildHouse(r, m, -3.5, 37.1, Math.PI - 0.32, 0, 'ladder'));
  city.add(buildHouse(r, m, 3.8, 36.8, Math.PI + 0.43, 0, 'wash'));
  city.add(buildHouse(r, m, -0.6, 53.2, Math.PI - 0.19, 0, 'awning'));
  // Along the bending gate street, set backs leave a continuous path between near homes.
  for (const [side, rows] of [[-1, [42.6, 48.4, 55.1, 62.6, 69.4]], [1, [42.2, 48.8, 54.6, 61.8, 68.5]]]) {
    for (const [i, z] of rows.entries()) {
      const x = streetPoint(z) + side * line(r, 5.35, 6.65);
      const detail = i === 1 ? (side < 0 ? 'awning' : 'ladder') : i === 2 ? 'wash' : '';
      city.add(buildHouse(r, m, x, z, -side * Math.PI / 2 + line(r, -0.27, -0.04), 0, detail));
    }
  }
  for (const side of [-1, 1]) {
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 8; i++) {
        if ((row + i * 2 + (side < 0 ? 1 : 0)) % 9 === 5) continue;
        const z = 37.4 + i * 6.78 + (row % 2) * 2.8 + line(r, -0.35, 0.35);
        const x = streetPoint(z) * 0.48 + side * (13.0 + row * 6.12 + line(r, -0.54, 0.54));
        city.add(buildHouse(r, m, x, z, -0.24 + line(r, -0.37, 0.2), 1));
      }
    }
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 6; i++) {
        const z = -26.2 - row * 7.9 + line(r, -0.47, 0.5);
        const x = side * ((row < 1 ? 10.1 : 3.9) + i * 5.85 + line(r, -0.53, 0.55));
        city.add(buildHouse(r, m, x, z, Math.PI + line(r, -0.22, 0.23), 1));
      }
    }
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
      const x = side * (27.9 + row * 6.24 + line(r, -0.31, 0.46));
      const z = -9 + i * 7.5 + (row % 2) * 2.5 + line(r, -0.73, 0.73);
      city.add(buildHouse(r, m, x, z, -side * Math.PI / 2 + line(r, -0.26, 0.15), 1));
    }
  }
  const far = new THREE.Group();
  for (const dir of [-1, 1]) for (const side of [-1, 1]) {
    for (let row = 0; row < 4; row++) for (let i = 0; i < 8; i++) {
      if (r() < 0.14) continue;
      const x = side * (8 + i * 6.4 + line(r, -1.3, 1.3));
      const z = dir * ((dir < 0 ? 61 : 92) + row * 7.0 + line(r, -1.8, 1.8));
      far.add(buildHouse(r, m, x, z, dir > 0 ? Math.PI : 0, 2));
    }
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
  steps(city, m, -7.8, 46.7, 1.11, seed + 719);
  steps(city, m, 11.9, 53, -1.13, seed + 521);
  for (const [i, x, z] of [[1,-11.8,39.8], [2,11.8,39], [3,-8.6,48.5], [4,19.8,58], [5,-17.6,-25.8], [6,11.0,-33.2]]) {
    garden(city, m, x, z, seed + i * 13);
  }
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
