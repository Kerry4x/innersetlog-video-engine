import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { box, CROWN, moulding, panel, RAIL, SKIRTING, turn } from './room_parts.js';
import { enamel, hardware, roundBar, timber } from './kitchen_finish.js';
import { seeded } from './materials.js';
import { build as couchUnit } from './living_couch.js';
import { build as coffeeTable } from './living_coffee_table.js';
import { build as readingLamp } from './living_lamp.js';
import { build as scrollAnswer } from './scroll_answer.js';
import { build as coffeeMug } from './mug.js';

export const SPEC = {
  name: 'Night living room for Rehoboam’s modern scenes', role: 'ground', size: [6.50, 3.19, 6.61],
  source: 'GUESS: apartment for shots 32–34 and 43–44, built to the existing seated pose.', by: 'codex',
};

/* PLAN (L122), everything measured on the man, who is 2.05 m tall in this world (real sizes x 1.17). Left to right along the back wall: window (its sill clear above the wainscot rail and the couch), the couch in front of the wall,
   the lamp beside its right arm so that it lights the free seat with the scroll, then the bookshelf. Nothing stands in front of the window */
export function build({ seed = 1, showScroll = false } = {}) {
  const room = new THREE.Group();
  const width = 6.50;
  const depth = 6.50;
  const wallZ = -2.66;
  const ceilingY = 3.30;
  const couchZ = -1.95;
  const tableZ = -0.98;
  const lamp = [1.63, 1.59, -2.28];
  const oak = timber('apartment floor oak', '#b59a7b', 0.63);
  oak.specularIntensity = 0.22;
  const plaster = enamel('soft taupe plaster', '#c9b99f', 0.94);
  const ceiling = enamel('painted ceiling', '#d8cabb', 0.87);
  const trim = enamel('cream joinery', '#c0b4a0', 0.53);
  const wainscot = enamel('mushroom wainscot', '#c2b5a2', 0.48);
  const random = seeded(seed);
  layFloor(room, width, depth, wallZ, oak, random);
  box(room, width, 0.065, depth, ceiling, 0, ceilingY + 0.0325, wallZ + depth / 2, 0.003);
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - 0.082);
    const z = wallZ + depth / 2;
    box(room, 0.164, ceilingY, depth, plaster, x, ceilingY / 2, z, 0.003);
    moulding(room, SKIRTING, depth - 0.16, trim, x - side * 0.080, 0, z + 0.004, -side * Math.PI / 2);
    moulding(room, CROWN, depth - 0.16, trim, x - side * 0.080, ceilingY - 0.13, z + 0.004, -side * Math.PI / 2);
  }

  // The asymmetrical window leaves uninterrupted plaster behind the actor.
  const win = { left: -2.42, right: -0.74, bottom: 1.30, top: 2.72 };
  const wall = new THREE.Shape();
  wall.moveTo(-width / 2, 0);
  wall.lineTo(width / 2, 0);
  wall.lineTo(width / 2, ceilingY);
  wall.lineTo(-width / 2, ceilingY);
  wall.closePath();
  const opening = new THREE.Path();
  opening.moveTo(win.left, win.bottom);
  opening.lineTo(win.left, win.top);
  opening.lineTo(win.right, win.top);
  opening.lineTo(win.right, win.bottom);
  opening.closePath();
  wall.holes.push(opening);
  const rear = new THREE.Mesh(new THREE.ExtrudeGeometry(wall, {
    depth: 0.108, bevelEnabled: false,
  }), plaster);
  rear.position.z = wallZ - 0.108;
  room.add(rear);
  moulding(room, CROWN, width - 0.15, trim, 0, ceilingY - 0.13, wallZ + 0.001);
  moulding(room, SKIRTING, width - 0.15, trim, 0, 0, wallZ + 0.002);
  moulding(room, RAIL, width - 0.15, trim, 0, 0.896, wallZ + 0.002);
  box(room, width - 0.18, 0.765, 0.029, wainscot, 0, 0.511, wallZ + 0.009, 0.003);
  for (let i = 0; i < 10; i++) {
    panel(room, 0.608, 0.703, wainscot, (i - 4.5) * 0.625, 0.506, wallZ + 0.034,
      { stile: 0.045, deep: 0.010 });
  }
  frameWindow(room, win, wallZ, trim);
  const shelf = new THREE.Group();
  bookshelf(shelf, 0, 0, random);
  shelf.scale.setScalar(1.18);
  shelf.position.set(2.48, 0, wallZ + 0.01);
  room.add(shelf);

  const couch = couchUnit();
  couch.name = 'Living room couch';
  couch.position.z = couchZ;
  room.add(couch);
  const table = coffeeTable();
  table.name = 'Living room coffee table';
  table.position.z = tableZ;
  room.add(table);
  readingThings(room, tableZ);
  entryRunner(room);
  const fixture = readingLamp();
  fixture.position.set(lamp[0], 0, lamp[2]);
  room.add(fixture);

  const scrollSpot = [0.70, 0.400, -1.965];
  if (showScroll) {
    const scroll = scrollAnswer();
    scroll.position.fromArray(scrollSpot);
    scroll.rotation.y = -0.14;
    scroll.name = 'Answer on the free cushion';
    room.add(scroll);
  }
  const practical = new THREE.PointLight('#ffd5a4', 6.6, 5, 1.7);
  practical.position.fromArray(lamp);
  const key = new THREE.SpotLight('#ffd3a4', 18, 7, 0.72, 0.9);
  key.position.set(lamp[0] - 0.12, 2.15, -0.10);
  key.target.position.set(0, 0.92, couchZ);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.012;
  key.shadow.intensity = 0.48;
  key.shadow.radius = 4;
  const windowLight = new THREE.SpotLight('#b4c4f0', 2.6, 6, 0.83, 0.92);
  windowLight.position.set(-1.90, 2.10, wallZ + 0.16);
  windowLight.target.position.set(-0.26, 0.70, couchZ + 0.43);
  room.add(practical, key, key.target, windowLight, windowLight.target,
    new THREE.HemisphereLight('#f8e8d4', '#8a7868', 1.42));

  room.userData.anchor = {
    floor: 0, couchSeat: [0, 0.40, couchZ], scrollSpot, tableTop: [0, 0.40, tableZ], lamp,
  };
  room.userData.cameras = {
    medium: { position: [0.38, 1.28, 2.25], target: [0.10, 1.10, couchZ], fov: 36, aspect: 9 / 16 },
    close: { position: [0.82, 1.47, 0.48], target: [-0.065, 1.25, couchZ + 0.09], fov: 32, aspect: 9 / 16 },
    seat: { position: [1.02, 1.12, -0.35], target: [0.62, 0.60, couchZ], fov: 40, aspect: 9 / 16 },
  };
  return room;
}

function layFloor(room, width, depth, wallZ, material, random) {
  const joints = enamel('dark oak joint bed', '#594936', 0.92);
  box(room, width, 0.0005, depth, joints, 0, 0.00025, wallZ + depth / 2, 0.00018);
  // The room origin is the finished walking level. Model the visible wear layer above it.
  const rows = Math.round(width / 0.079);
  const w = width / rows;
  const length = depth / 12.5;
  const geometryByLength = new Map();
  const finish = Array.from({ length: 13 }, (_, i) => {
    const surface = material.clone();
    surface.color.offsetHSL((i - 6) * 0.0018, 0, (i - 6) * 0.0085);
    return surface;
  });
  for (let row = 0; row < rows; row++) {
    const offset = length * (0.24 + (row % 5) * 0.15);
    let start = wallZ;
    for (let next = wallZ + offset; start < wallZ + depth - 0.002; next += length) {
      const end = Math.min(next, wallZ + depth);
      const size = +(end - start - 0.0025).toFixed(5);
      let geometry = geometryByLength.get(size);
      if (!geometry) {
        geometry = new RoundedBoxGeometry(size, 0.0016, w - 0.0023, 1, 0.00065);
        geometryByLength.set(size, geometry);
      }
      const board = new THREE.Mesh(geometry, finish[Math.floor(random() * finish.length)]);
      board.position.set((row + 0.5) * w - width / 2, 0.001, (start + end) / 2);
      board.rotation.y = Math.PI / 2;
      room.add(board);
      start = end;
    }
  }
}

function frameWindow(room, { left, right, bottom, top }, wallZ, casing) {
  const w = right - left;
  const h = top - bottom;
  const x = (left + right) / 2;
  const y = (bottom + top) / 2;
  const sash = enamel('painted sash', '#a4a9aa', 0.41);
  const bronze = hardware('aged window latch', '#9c865f', 0.34);
  const curtain = enamel('charcoal curtain linen', '#777d80', 0.91, { sheen: 0.46 });
  const glass = nightGlass();
  box(room, w - 0.042, h - 0.047, 0.017, glass, x, y, wallZ - 0.067, 0.0011);
  for (const dx of [-1, 1]) {
    box(room, 0.060, h + 0.08, 0.052, casing, x + dx * w / 2, y, wallZ + 0.010, 0.003);
    box(room, w + 0.060, 0.061, 0.054, casing, x, y + dx * h / 2, wallZ + 0.009, 0.003);
    box(room, 0.029, h - 0.056, 0.064, sash, x + dx * (w / 2 - 0.046), y, wallZ - 0.036, 0.0022);
    box(room, w - 0.063, 0.028, 0.064, sash, x, y + dx * (h / 2 - 0.035), wallZ - 0.036, 0.0022);
  }
  box(room, 0.031, h - 0.051, 0.064, sash, x, y, wallZ - 0.037, 0.0022);
  box(room, w - 0.054, 0.031, 0.064, sash, x, y - 0.08, wallZ - 0.037, 0.0022);
  box(room, w + 0.23, 0.040, 0.301, casing, x, bottom - 0.007, wallZ + 0.08, 0.004);
  const sillTile = ['#ae9982', '#b8a287', '#bbab92', '#b09d87']
    .map(tint => enamel('hand-set sill ceramic', tint, 0.24, { clearcoat: 0.14 }));
  for (let i = 0; i < 19; i++) for (let row = 0; row < 2; row++) {
    const pitch = w / 19;
    box(room, pitch - 0.0038, 0.008, 0.068, sillTile[(i + 2 * row) % 4],
      left + (i + 0.5) * pitch, bottom + 0.015, wallZ + 0.089 + row * 0.071, 0.0015);
  }
  box(room, 0.066, 0.031, 0.025, bronze, x - 0.002, y - 0.079, wallZ + 0.005, 0.002);
  const rodY = top + 0.098;
  const rodZ = wallZ + 0.138;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, w + 0.24, 18), bronze);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(x, rodY, rodZ);
  room.add(rod);
  for (const px of [left - 0.093, right + 0.093]) {
    box(room, 0.047, 0.047, 0.160, bronze, px, rodY, wallZ + 0.065, 0.0025);
  }
  for (const [px, cw] of [[left + 0.12, 0.47], [right - 0.075, 0.30]]) {
    const ch = rodY - bottom - 0.040; /* it ends just above the window board. It ran through the board (Kerry, L171) */
    const geometry = new THREE.BoxGeometry(cw, ch, 0.016, 36, 9, 1);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i);
      const down = 0.5 - p.getY(i) / ch;
      p.setXYZ(i, u * (1 + 0.1 * down), p.getY(i) - 0.012 * Math.cos(u * 40) * down,
        p.getZ(i) + (0.015 + 0.007 * down) * Math.cos(u * 76 + down));
    }
    geometry.computeVertexNormals();
    const drape = new THREE.Mesh(geometry, curtain);
    drape.position.set(px, rodY - ch / 2, rodZ + 0.006);
    room.add(drape);
    for (let i = 0; i < 5; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.004, 8, 16), bronze);
      ring.position.set(px + (i - 2) * cw / 5, rodY - 0.010, rodZ);
      ring.rotation.y = Math.PI / 2;
      room.add(ring);
    }
  }
}

function nightGlass() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, '#17243f');
  sky.addColorStop(1, '#546179');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 480);
  ctx.filter = 'blur(4px)';
  for (const [left, roof, w] of [[-19, 195, 175], [146, 238, 125], [273, 174, 186], [462, 216, 191]]) {
    ctx.fillStyle = '#293245';
    ctx.fillRect(left, roof, w, 480 - roof);
    ctx.fillStyle = '#67728a';
    ctx.fillRect(left - 4, roof, w + 8, 4);
    for (const [x, y] of [[left + 32, roof + 48], [left + 77, roof + 49],
      [left + 25, roof + 90], [left + 105, roof + 94]]) {
      ctx.fillStyle = '#a18a6d';
      ctx.fillRect(x, y, 16, 22);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return enamel('night reflecting glass', '#8d9eaa', 0.18, {
    map, emissive: '#b9cafe', emissiveMap: map, emissiveIntensity: 0.42, specularIntensity: 0.06,
  });
}

function bookshelf(room, x, wallZ, random) {
  const oak = timber('reading cabinet oak', '#806c57', 0.52);
  const panelPaint = enamel('reading cabinet painted elm', '#8a8a7d', 0.42);
  const brass = hardware('reading cabinet brass', '#b09569', 0.31);
  const paper = enamel('book page block', '#c6bba6', 0.83);
  const cloths = ['#757e78', '#9d7b68', '#81796e', '#777e89', '#aea089']
    .map(color => enamel('clothbound book', color, 0.74, { sheen: 0.19 }));
  const width = 0.86;
  const z = wallZ + 0.19;
  for (const dx of [-1, 1]) {
    box(room, 0.034, 1.335, 0.36, oak, x + dx * (width - 0.034) / 2, 0.6675, z, 0.004);
  }
  box(room, width - 0.038, 1.26, 0.019, oak, x, 0.654, wallZ + 0.033, 0.003);
  for (const y of [0.092, 0.514, 0.940, 1.325]) {
    box(room, width - 0.065, 0.032, 0.357, oak, x, y, z, 0.004);
  }
  panel(room, width - 0.048, 0.374, panelPaint, x, 0.306, z + 0.191, { stile: 0.047 });
  roundBar(room, [[x - 0.057, 0.435, z + 0.188], [x - 0.051, 0.435, z + 0.213],
    [x + 0.051, 0.435, z + 0.213], [x + 0.057, 0.435, z + 0.188]], 0.006, brass);

  for (const [row, y] of [0.532, 0.958].entries()) {
    let offset = -0.347 + row * 0.08;
    for (let i = 0; i < 7 - row; i++) {
      const w = 0.038 + random() * 0.038;
      const h = 0.166 + random() * 0.102;
      const cx = x + offset + w / 2;
      const dz = z + 0.04 - random() * 0.032;
      const cover = cloths[(i + 2 * row) % cloths.length];
      box(room, w - 0.010, h - 0.009, 0.153, paper, cx, y + h / 2, dz, 0.002);
      for (const side of [-1, 1]) box(room, 0.006, h, 0.168, cover,
        cx + side * (w - 0.006) / 2, y + h / 2, dz, 0.0018);
      box(room, w, h, 0.013, cover, cx, y + h / 2, dz + 0.080, 0.0043);
      for (const dy of [0.035, h - 0.031]) box(room, w - 0.014, 0.0025, 0.0025, brass,
        cx, y + dy, dz + 0.087, 0.001);
      offset += w + 0.006;
    }
  }
  const frameX = x - 0.18;
  const frameZ = z + 0.035;
  const mount = enamel('map paper', '#d4c6ae', 0.9);
  box(room, 0.203, 0.246, 0.012, mount, frameX, 1.465, frameZ, 0.002);
  for (const side of [-1, 1]) {
    box(room, 0.022, 0.275, 0.024, oak, frameX + side * 0.111, 1.479, frameZ, 0.003);
    box(room, 0.201, 0.022, 0.024, oak, frameX, 1.479 + side * 0.126, frameZ, 0.003);
  }
  const ink = enamel('faded map ink', '#808681', 0.92);
  for (const [dx, dy, size, angle] of [[-0.019, 0.018, 0.11, 0.3],
    [0.015, -0.018, 0.135, -0.55], [-0.018, -0.046, 0.118, 0.20]]) {
    const path = box(room, size, 0.0034, 0.002, ink, frameX + dx, 1.471 + dy, frameZ + 0.0065, 0.001);
    path.rotation.z = angle;
  }
}

function readingThings(room, tableZ) {
  const mug = coffeeMug();
  mug.name = 'Living room mug';
  mug.position.set(-0.36, 0.400, tableZ + 0.09);
  mug.scale.setScalar(1.15);
  mug.rotation.y = 0.5;
  room.add(mug);
  const coaster = enamel('satin ceramic coaster', '#a58569', 0.15, { clearcoat: 0.20 });
  turn(room, [[0, 0], [0.063, 0], [0.065, 0.0018], [0.061, 0.0038], [0, 0.0038]],
    coaster, mug.position.x - 0.001, 0.40, mug.position.z, 28);
  mug.position.y += 0.0038;
  const cover = enamel('notebook waxed cover', '#7f8065', 0.34);
  const paper = enamel('notebook pages', '#c3b59c', 0.87);
  const journal = new THREE.Group();
  journal.name = 'Closed notebook';
  journal.position.set(0.27, 0.400, tableZ + 0.03);
  journal.scale.setScalar(1.15);
  journal.rotation.y = -0.092;
  for (const y of [0.004, 0.031]) box(journal, 0.232, 0.008, 0.153, cover, 0, y, 0, 0.003);
  box(journal, 0.222, 0.023, 0.144, paper, 0, 0.018, -0.002, 0.002);
  box(journal, 0.011, 0.034, 0.149, cover, -0.115, 0.017, 0, 0.003);
  box(journal, 0.033, 0.0024, 0.093, paper, 0.040, 0.0355, 0.008, 0.001);
  room.add(journal);
}


function entryRunner(room) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#a9705a';
  ctx.fillRect(0, 0, 640, 384);
  for (const [y, width, color] of [[30, 10, '#a58b77'], [45, 3, '#b3a18f'], [61, 8, '#705f5b'],
    [314, 8, '#705f5b'], [331, 3, '#b3a18f'], [344, 10, '#a58b77']]) {
    ctx.fillStyle = color;
    ctx.fillRect(0, y, 640, width);
  }
  const rng = seeded(42);
  for (let i = 0; i < 1050; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(213,189,159,0.11)' : 'rgba(60,53,49,0.16)';
    ctx.fillRect(rng() * 640, rng() * 384, 8 + rng() * 20, 1);
  }
  const weave = new THREE.CanvasTexture(canvas);
  weave.colorSpace = THREE.SRGBColorSpace;
  const fabric = enamel('woven entry runner', '#ccc0ae', 0.98, { map: weave, sheen: 0.28 });
  const binding = enamel('runner rolled binding', '#857366', 0.81, { sheen: 0.33 });
  /* L122: a rug belongs to the seat: under the table and the couch's front feet */ box(room, 2.95, 0.004, 1.72, fabric, 0, 0.0021, -0.98, 0.0015);
  for (const side of [-1, 1]) {
    box(room, 2.944, 0.004, 0.016, binding, 0, 0.0024, -0.98 + side * 0.853, 0.0015);
    for (let i = 0; i < 36; i++) {
      box(room, 0.031, 0.0033, 0.036 + (i % 4) * 0.003, binding,
        (i - 17.5) * 0.080, 0.0022, -0.98 + side * 0.878, 0.0013);
    }
  }
}
