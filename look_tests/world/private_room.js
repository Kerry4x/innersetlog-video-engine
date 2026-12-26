import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { box, moulding, panel } from './room_parts.js';
import { enamel, timber } from './kitchen_finish.js';
import { mat, seeded } from './materials.js';
import { build as wallBay } from './wall_bay.js';
import { build as beam } from './beam_cedar.js';
import { build as oilLamp } from './oil_lamp.js';
import { build as hallThing } from './hall_things.js';
import { build as jar } from './jar_clay.js';
import { build as tableUnit } from './private_table.js';
import { build as stool } from './private_stool.js';

export const SPEC = {
  name: 'Rehoboam’s private gathering room', role: 'ground', size: [6.88, 3.34, 9.57],
  source: 'TEXT: Rehoboam consults the young men (1 Kings 12:8–11); royal cedar and dressed stone (1 Kings 7:2–12). GUESS: the private location, furnishings, and Shechem palace layout.',
  by: 'codex',
};

const BACK = -2.90;
const FRONT = 5.80;
const HALF = 3.20;
const CEILING = 3.30;
const RUG_TOP = 0.012;
const TABLE_TOP = 0.41;
const SEAT_TOP = 0.54;
const PANEL_TOP = 0.79;
const FURNITURE = {
  king: { x: 0, z: -1.16, facing: [0, 0, 1], wool: 'indigo' },
  loud: { x: 1.10, z: -0.40, facing: [-0.936, 0, 0.351], wool: 'crimson' },
  small: { x: -0.84, z: -1.05, facing: [0.625, 0, 0.781], wool: 'ochre' },
  quiet: { x: -1.30, z: 0.13, facing: [0.995, 0, -0.100], wool: 'indigo' },
};

export function build({ seed = 1 } = {}) {
  const room = new THREE.Group();
  const random = seeded(seed);
  const plaster = enamel('private room lime plaster', '#e1c8a2', 0.94);
  const cedar = timber('reddish cedar rails', '#ad6840', 0.34);
  const panelCedar = timber('cedar inset panel', '#8f502f', 0.65);
  const ashlar = mat('ashlar', { repeat: [1.2, 1.25] });

  slabFloor(room, random);
  const hallDoor = wallBay({ seed, w: 2, h: CEILING, door: true, window: false });
  hallDoor.position.set(-2.20, 0, BACK - 0.22);
  room.add(hallDoor);
  const slot = { x: 1.60, half: 0.345, bottom: 2.18, top: 2.78 };
  // Use separate plaster returns so the opening has a deep stone reveal, open to the court.
  for (const [a, b, y0, y1] of [[-1.205, slot.x - slot.half, 0, CEILING],
    [slot.x + slot.half, HALF, 0, CEILING], [slot.x - slot.half, slot.x + slot.half, 0, slot.bottom],
    [slot.x - slot.half, slot.x + slot.half, slot.top, CEILING]]) {
    box(room, b - a + 0.010, y1 - y0, 0.31, plaster, (a + b) / 2, (y0 + y1) / 2, BACK - 0.153, 0.004);
  }
  windowFrame(room, slot, ashlar);
  cedarRun(room, -1.20, HALF - 0.04, BACK + 0.006, cedar, panelCedar, ashlar);

  const sideEnd = 3.25;
  for (const side of [-1, 1]) {
    const wall = new THREE.Group();
    wall.position.set(side * HALF, 0, (BACK + sideEnd) / 2);
    wall.rotation.y = -side * Math.PI / 2;
    const run = sideEnd - BACK;
    box(wall, run, CEILING, 0.24, plaster, 0, CEILING / 2, -0.120, 0.004);
    cedarRun(wall, -run / 2, run / 2, 0.006, cedar, panelCedar, ashlar);
    moulding(wall, [[0, 0], [0.045, 0], [0.053, 0.038], [0.049, 0.070], [0, 0.070]],
      run, cedar, 0, CEILING - 0.075, 0.005);
    room.add(wall);
  }
  for (let i = 0; i < 6; i++) {
    const z = BACK + 0.235 + i * 1.17;
    const joist = beam({ l: 6.64, h: 0.209, d: 0.205 });
    joist.position.set(0, CEILING - 0.17, z);
    room.add(joist);
  }
  for (let i = 0; i < 26; i++) {
    box(room, 6.58, 0.044, 0.224, i % 4 === 0 ? cedar : panelCedar,
      0, CEILING + 0.021, BACK + 0.132 + i * 0.225, 0.004);
  }
  doorReturn(room, plaster, ashlar);
  addRug(room);

  const table = tableUnit({ height: TABLE_TOP - RUG_TOP });
  table.position.y = RUG_TOP;
  room.add(table);
  const serving = hallThing({ kind: 'drink_tray', seed });
  serving.scale.setScalar(0.82);
  serving.position.set(0.020, TABLE_TOP, 0.008);
  serving.rotation.y = -0.11;
  room.add(serving);

  const seats = {};
  for (const [id, { x, z, facing, wool }] of Object.entries(FURNITURE)) {
    const seat = stool({ height: SEAT_TOP - RUG_TOP - (id === 'small' ? 0.032 : 0.016) /* the robe lies on the cushion, not in the wood */, textile: wool, rotation: 0.15 });
    seat.position.set(x, RUG_TOP, z);
    seat.rotation.y = Math.atan2(facing[0], facing[2]);
    room.add(seat);
    seats[id] = { position: [x, SEAT_TOP, z], facing: [...facing], footClearance: 0.60 };
  }

  const lamps = [
    lampStation(room, -1.29, -2.59, 0.747, 0.45, cedar),
    lampStation(room, 0.78, -2.51, 0.888, -0.51, cedar),
  ];
  const shelf = new THREE.Group();
  shelf.position.set(2.79, 0, -2.26);
  room.add(shelf);
  for (const x of [-0.255, 0.255]) {
    for (const z of [-0.177, 0.177]) box(shelf, 0.072, 0.478, 0.069, panelCedar, x, 0.239, z, 0.006);
    box(shelf, 0.049, 0.073, 0.38, cedar, x, 0.420, 0, 0.004);
  }
  for (const z of [-0.177, 0.177]) box(shelf, 0.548, 0.073, 0.035, cedar, 0, 0.420, z, 0.004);
  for (const z of [-0.13, 0, 0.13]) box(shelf, 0.616, 0.041, 0.128, cedar, 0, 0.4875, z, 0.004);
  const reserve = jar({ h: 0.545, seed: seed + 31 });
  reserve.position.set(0.035, 0.508, -0.057);
  shelf.add(reserve);

  room.userData.anchor = {
    floor: 0, seats, tableTop: [0, TABLE_TOP, 0],
    door: { position: [-2.20, 0, BACK], inward: [0, 0, 1], width: 1.50, height: 2.75 },
    lamps,
  };
  room.userData.cameras = {
    wide: { position: [0.10, 1.95, 5.45], target: [-0.13, 1.06, -0.35], fov: 52, aspect: 9 / 16 },
    close: { position: [-0.70, 1.60, 2.60], target: [0.50, 1.16, -0.75], fov: 40, aspect: 9 / 16 },
  };
  return room;
}

function slabFloor(room, random) {
  const mortar = enamel('stone joints', '#a48c6f', 0.91);
  box(room, 6.62, 0.001, FRONT - BACK + 0.63, mortar, 0, 0.0005,
    (FRONT + BACK) / 2 - 0.315, 0.0003);
  const finishes = Array.from({ length: 11 }, (_, i) => enamel('dressed floor limestone',
    new THREE.Color('#dac4a2').offsetHSL((i % 3 - 1) * 0.014, 0, (i - 5) * 0.011), 0.77));
  const courses = 32;
  const start = BACK - 0.63;
  const course = (FRONT - start) / courses;
  const stone = 0.392;
  const geometries = new Map();
  for (let row = 0; row < courses; row++) {
    let left = -3.31;
    const shift = [0.50, 0.85, 0.25, 0.72][row % 4];
    for (let next = left + stone * shift; left < 3.307; next += stone) {
      const right = Math.min(next, 3.31);
      const width = +(right - left - 0.0033).toFixed(5);
      let geometry = geometries.get(width);
      if (!geometry) {
        geometry = new RoundedBoxGeometry(width, 0.0038, course - 0.0042, 1, 0.00125);
        geometries.set(width, geometry);
      }
      const tile = new THREE.Mesh(geometry, finishes[Math.floor(random() * finishes.length)]);
      tile.position.set((left + right) / 2, 0.0021, start + (row + 0.5) * course);
      room.add(tile);
      left = right;
    }
  }
}

function cedarRun(group, a, b, z, wood, field, stone) {
  const width = b - a;
  const n = Math.ceil(width / 0.69);
  const pitch = width / n;
  for (let i = 0; i < n; i++) {
    const x = a + (i + 0.5) * pitch;
    box(group, pitch - 0.006, 0.177, 0.116, stone, x, 0.090, z + 0.012, 0.004);
    box(group, pitch - 0.005, PANEL_TOP - 0.172, 0.048, field, x, 0.483, z + 0.007, 0.003);
    panel(group, pitch - 0.012, 0.56, wood, x, 0.474, z + 0.070, { stile: 0.042, deep: 0.019 });
    for (const side of [-1, 1]) {
      box(group, 0.021, 0.004, 0.014, mat('cedar_dark'), x + side * (pitch / 2 - 0.042),
        0.734, z + 0.071, 0.001);
    }
  }
  moulding(group, [[0, 0], [0.075, 0], [0.077, 0.010], [0.071, 0.021],
    [0.050, 0.031], [0, 0.031]], width, wood, (a + b) / 2, PANEL_TOP - 0.03, z + 0.004);
}

function windowFrame(room, { x, half, bottom, top }, stone) {
  for (let course = 0; course < 3; course++) {
    const thickness = 0.047;
    const width = half + (2 - course) * 0.055;
    const low = bottom - (2 - course) * 0.055;
    const high = top + (2 - course) * 0.055;
    const z = BACK + 0.004 - course * 0.061;
    for (const side of [-1, 1]) {
      box(room, thickness, high - low, 0.144, stone, x + side * (width - thickness / 2),
        (low + high) / 2, z, 0.0028);
    }
    for (const y of [low + thickness / 2, high - thickness / 2]) {
      box(room, 2 * (width - thickness), thickness, 0.144, stone, x, y, z, 0.0028);
    }
  }
  for (const dx of [-0.165, 0, 0.165]) {
    box(room, 0.055, top - bottom - 0.082, 0.080, stone, x + dx, (bottom + top) / 2,
      BACK - 0.107, 0.003);
  }
  // Deep, open reveal. A return catches daylight past it, beyond the slits.
  box(room, 1.10, 1.03, 0.075, enamel('sunlit court limewash', '#f4dfab', 0.92,
    { emissive: '#e6c58b', emissiveIntensity: 0.26 }), x, 2.395, BACK - 0.57, 0.003);
  for (const side of [-1, 1]) box(room, 0.13, 0.998, 0.39, stone,
    x + side * 0.52, 2.39, BACK - 0.38, 0.003);
}

function doorReturn(room, plaster, stone) {
  // The corridor angles away towards the throne room, leaving the inner threshold open.
  box(room, 0.22, 2.75, 0.62, plaster, -2.95, 1.375, BACK - 0.56, 0.004);
  box(room, 0.22, 2.75, 0.59, plaster, -1.46, 1.375, BACK - 0.545, 0.004);
  for (const side of [-1, 1]) {
    box(room, 0.25, 0.20, 0.62, stone, -2.20 + side * 0.744, 0.105, BACK - 0.54, 0.004);
  }
}

function addRug(room) {
  const canvas = document.createElement('canvas');
  canvas.width = 840;
  canvas.height = 650;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#7b4536';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const [inset, color, thickness] of [[12, '#c7a26b', 16], [37, '#313f57', 25],
    [58, '#bc9d74', 7], [68, '#a36c50', 8]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.strokeRect(inset, inset, canvas.width - 2 * inset, canvas.height - 2 * inset);
  }
  for (let row = 0; row < 3; row++) for (let column = 0; column < 5; column++) {
    const x = 121 + column * 149;
    const y = 160 + row * 162;
    for (const [r, color] of [[40, '#ab7955'], [25, '#533d3e'], [11, '#b79b70']]) {
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x, y - r * 0.68);
      ctx.lineTo(x + r, y); ctx.lineTo(x, y + r * 0.68); ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  const random = seeded(106);
  for (let i = 0; i < 2800; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(244,213,162,0.14)' : 'rgba(38,24,18,0.19)';
    ctx.fillRect(random() * 840, random() * 650, 3 + random() * 12, 1);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const textile = enamel('private room woven wool', '#e8c9a7', 0.98, { map, sheen: 0.26 });
  box(room, 3.58, 0.008, 3.38, textile, -0.01, 0.008, -0.536, 0.0034);
  const wool = mat('rope');
  for (const side of [-1, 1]) {
    for (let i = 0; i < 35; i++) {
      box(room, 0.046, 0.0048, 0.075 + i % 3 * 0.003, wool,
        -0.01 + (i - 17) * 0.100, 0.005, -0.536 + side * 1.705, 0.0018);
    }
  }
}

function lampStation(room, x, z, top, yaw, cedar) {
  const stone = mat('limestone');
  const bronze = mat('bronze');
  const station = new THREE.Group();
  station.position.set(x, 0, z);
  station.rotation.y = yaw;
  room.add(station);
  box(station, 0.37, 0.092, 0.333, stone, 0, 0.046, 0, 0.005);
  for (const s of [-1, 1]) {
    box(station, 0.060, top - 0.106, 0.23, cedar, s * 0.105, 0.088 + (top - 0.106) / 2, 0, 0.005);
  }
  box(station, 0.261, 0.041, 0.236, cedar, 0, 0.297, 0, 0.004);
  box(station, 0.317, 0.033, 0.275, cedar, 0, top - 0.0165, 0, 0.004);
  for (const s of [-1, 1]) box(station, 0.024, 0.016, 0.217, bronze, s * 0.127, top + 0.003, 0, 0.0018);
  const oil = oilLamp();
  oil.position.y = top;
  const burnishedClay = mat('terracotta').clone();
  burnishedClay.roughness = 0.42;
  oil.children[0].material = burnishedClay;
  station.add(oil);
  const flameMaterial = enamel('lit oil wick', '#ffaf59', 0.86, {
    emissive: '#ffa342', emissiveIntensity: 2.2,
  });
  const flame = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), flameMaterial);
  flame.scale.set(0.012, 0.021, 0.010);
  flame.position.set(0, top + 0.068, 0.109);
  flame.rotation.z = 0.22;
  station.add(flame);
  return [Math.sin(yaw) * 0.109 + x, top + 0.073, Math.cos(yaw) * 0.109 + z];
}
