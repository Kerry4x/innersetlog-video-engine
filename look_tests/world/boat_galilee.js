import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Ginosar fishing boat',
  role: 'stands on',
  size: [2.3, 1.2, 8.2],
  source: 'DIG: ancient Ginosar hull (Shelley Wachsmann, The Sea of Galilee Boat, 1995), approximately 8.2 × 2.3 m. GUESS: complete stern, rails, benches and fittings.',
  by: 'codex',
};

const length = 8.2;
const stations = 56;
const cross = 36;

function section(t, u, inner = false) {
  const end = 2 * t - 1;
  const breadth = 0.042 + 1.058 * Math.max(0, 1 - end * end) ** 0.68
    * (1 - 0.07 * end);
  const keel = 0.31 * Math.abs(end) ** 5 + 0.077 * Math.max(0, end) ** 3;
  const flank = Math.abs(u) ** 2.38;
  const x = u * (breadth - (inner ? 0.035 * (1 - Math.abs(end) ** 2) : 0));
  const height = keel + flank * (0.97 - 0.24 * Math.abs(end) ** 4)
    + (inner ? 0.079 * (1 - flank) - 0.022 * flank : 0);
  const z = (t - 0.5) * length;
  return new THREE.Vector3(x, height, z - (inner ? Math.sign(end) * 0.052 * Math.abs(end) ** 4 : 0));
}

function strip(path, width, thickness, material) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -thickness / 2);
  shape.lineTo(width / 2, -thickness / 2);
  shape.lineTo(width / 2, thickness / 2);
  shape.lineTo(-width / 2, thickness / 2);
  shape.closePath();
  const curve = new THREE.CatmullRomCurve3(path);
  return new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {
    extrudePath: curve, steps: path.length * 2, bevelEnabled: false, curveSegments: 2,
  }), material);
}

export function build({ seed = 1 } = {}) {
  const boat = new THREE.Group();
  const random = seeded(seed);
  const wood = mat('cedar', { repeat: [2.4, 1.7] }).clone();
  const tarred = mat('cedar_dark').color;
  const waterline = 0.39;
  const repair = mat('olive_wood').color;
  const grain = new THREE.Color();
  wood.vertexColors = true;
  const stride = cross + 1;
  const surface = stride * (stations + 1);
  const positions = [];
  const colors = [];
  const uv = [];
  const indices = [];
  for (const inner of [false, true]) {
    for (let row = 0; row <= stations; row++) {
      const t = row / stations;
      for (let col = 0; col <= cross; col++) {
        const u = 2 * col / cross - 1;
        const p = section(t, u, inner);
        positions.push(...p.toArray());
        const strakes = Math.abs(u) * 6;
        const board = Math.min(5, Math.floor(strakes));
        const joint = Math.exp(-0.12 * (Math.min(strakes % 1, 1 - strakes % 1) * 14) ** 2);
        const wet = inner ? 0 : 0.28 * (1 - THREE.MathUtils.smoothstep(p.y, waterline - 0.055, waterline + 0.055));
        const darken = 0.075 + (board % 3) * 0.09 + 0.28 * joint + wet + (!inner ? 0.12 : 0);
        grain.copy(wood.color).lerp(tarred, darken);
        const repaired = row > 20 && row < 33 && u < -0.4 && u > -0.69;
        if (repaired) grain.lerp(repair, 0.33);
        colors.push(grain.r / wood.color.r, grain.g / wood.color.g, grain.b / wood.color.b);
        uv.push(t * 3, (1 + u) / 2);
        if (col === cross || row === stations) continue;
        const a = (inner ? surface : 0) + row * stride + col;
        const b = a + stride;
        if (inner) indices.push(a, b, a + 1, b, b + 1, a + 1);
        else indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const rim = [];
  for (let i = 0; i < cross; i++) rim.push(i);
  for (let i = 0; i < stations; i++) rim.push(i * stride + cross);
  for (let i = cross; i > 0; i--) rim.push(stations * stride + i);
  for (let i = stations; i > 0; i--) rim.push(i * stride);
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i], b = rim[(i + 1) % rim.length];
    indices.push(a, b, a + surface, b, b + surface, a + surface);
  }
  const shell = new THREE.BufferGeometry();
  shell.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shell.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  shell.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  shell.setIndex(indices);
  shell.computeVertexNormals();
  const hull = new THREE.Mesh(shell, wood);
  hull.name = 'Closed planked hull';
  boat.add(hull);

  const trim = mat('olive_wood');
  const dark = mat('cedar_dark');
  for (const t of [0, 1]) {
    const side = t === 0 ? -1 : 1;
    const bottom = section(t, 0).y - 0.034;
    const top = section(t, 1).y + 0.022;
    const h = top - bottom;
    const post = new RoundedBoxGeometry(0.149, h, 0.22, 3, 0.043);
    const p = post.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const rise = THREE.MathUtils.clamp(y / h + 0.5, 0, 1);
      p.setXYZ(i, p.getX(i) * (0.89 + 0.18 * rise), y,
        p.getZ(i) + side * (0.024 - 0.081 * (1 - rise) ** 1.6));
    }
    post.computeVertexNormals();
    const stem = new THREE.Mesh(post, dark);
    stem.name = side < 0 ? 'Stem post' : 'Stern post';
    stem.position.set(0, bottom + h / 2, side * (length / 2 - 0.045));
    boat.add(stem);
  }
  for (const side of [-1, 1]) {
    const path = Array.from({ length: 29 }, (_, j) => section(j / 28, side)
      .add(new THREE.Vector3(side * 0.003, 0.005, 0)));
    boat.add(strip(path, 0.072, 0.056, trim));
  }
  for (let i = 0; i < 11; i++) {
    const t = 0.10 + i * 0.080;
    const path = Array.from({ length: 19 }, (_, j) => section(t, 1.86 * j / 18 - 0.93, true)
      .add(new THREE.Vector3(0, 0.027, 0)));
    boat.add(strip(path, 0.064 + 0.015 * random(), 0.077, dark));
  }
  for (const t of [0.23, 0.42, 0.62, 0.80]) {
    const reach = section(t, 0.94, true);
    const seat = new THREE.Mesh(new RoundedBoxGeometry(2 * reach.x, 0.084, 0.33, 2, 0.022), trim);
    seat.position.set(0, reach.y - 0.004, reach.z);
    boat.add(seat);
  }
  const boards = mat('cedar');
  for (const x of [-0.175, 0, 0.175]) {
    const floor = new THREE.Mesh(new RoundedBoxGeometry(0.169, 0.052, 4.56, 2, 0.016), boards);
    floor.position.set(x, 0.141, 0);
    boat.add(floor);
  }
  function spar(from, to, base, tip, material) {
    const direction = to.clone().sub(from);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(tip, base, direction.length(), 14), material);
    mesh.position.copy(from).lerp(to, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    boat.add(mesh);
  }
  spar(new THREE.Vector3(0.017, 0.219, -2.2), new THREE.Vector3(0.038, 0.202, 2.02), 0.052, 0.032, trim);
  for (const side of [-1, 1]) {
    const x = side * 0.204;
    const offset = side * 0.19;
    spar(new THREE.Vector3(x, 0.196, -1.26 + offset), new THREE.Vector3(x, 0.196, 0.97 + offset),
      0.024, 0.028, trim);
    const blade = new RoundedBoxGeometry(0.147, 0.054, 0.52, 3, 0.023);
    const p = blade.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      const spread = THREE.MathUtils.lerp(0.40, 1, THREE.MathUtils.smoothstep(z, -0.26, 0.12));
      p.setX(i, p.getX(i) * spread);
    }
    blade.computeVertexNormals();
    const paddle = new THREE.Mesh(blade, trim);
    paddle.position.set(x, 0.193, 1.20 + offset);
    boat.add(paddle);
  }
  boat.userData.anchor = { amidships: [0, 0.167, 0], waterline,
    sternSeat: [0, section(0.80, 0.94, true).y + 0.038, section(0.80, 0.94, true).z] };
  return boat;
}
