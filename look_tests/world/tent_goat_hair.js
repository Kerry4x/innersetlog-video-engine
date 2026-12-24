import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'goat-hair camp tent',
  role: 'stands on',
  size: [7.6, 2.55, 5.7],
  source: 'TEXT: tents (1 Kings 12:16). GUESS: the goat-hair canopy, pole arrangement, and rigging.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const tent = new THREE.Group();
  const random = seeded(seed);
  const cloth = mat('goat_hair');
  const wood = mat('olive_wood');
  const rope = mat('rope');
  const ridge = 2.50;
  const eave = 1.70;
  const halfWidth = 3.28;

  function rod(a, b, base, tip, material) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const vector = to.clone().sub(from);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(tip, base, vector.length(), 8), material);
    mesh.position.copy(from.addScaledVector(vector, 0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vector.normalize());
    tent.add(mesh);
  }

  const tiePoints = [-3.06, -1.00, 1.04, 3.06];
  const hem = cloth.clone();
  hem.color.lerp(mat('olive_wood').color, 0.20);
  const repaired = cloth.clone();
  repaired.color.lerp(mat('bark').color, 0.32);

  function clothY(x, z) {
    const reach = Math.abs(z) / 1.63;
    const span = x < 0.12 ? (x + 3.06) / 3.18 : (x - 0.12) / 2.94;
    const sag = 0.105 * Math.sin(Math.PI * THREE.MathUtils.clamp(span, 0, 1)) ** 2;
    const pull = Math.max(...tiePoints.map(p => Math.exp(-62 * (x - p) ** 2)));
    const fold = 0.042 * Math.sin(8 * x + 2 * reach) * Math.sin(Math.PI * reach)
      + 0.023 * Math.sin(18 * x - 5 * reach) * reach ** 2;
    return ridge - (ridge - eave) * (1 - (1 - reach) ** 1.25)
      - sag * (1 - 0.46 * reach) + fold + 0.04 * pull * reach ** 5;
  }

  // Each woven strip has two faces and sewn edges.
  function fabric(left, right, back, front, material, lift = () => 0, thickness = 0.027) {
    const nx = 12;
    const nz = 22;
    const stride = nx + 1;
    const count = stride * (nz + 1);
    const p = [];
    const uv = [];
    const index = [];
    for (const offset of [0, -thickness]) {
      for (let row = 0; row <= nz; row++) {
        for (let col = 0; col <= nx; col++) {
          const a = col / nx;
          const b = row / nz;
          const x = THREE.MathUtils.lerp(left, right, a);
          const z = THREE.MathUtils.lerp(back, front, b);
          p.push(x, clothY(x, z) + lift(a, b) + offset, z);
          uv.push(a, b);
        }
      }
    }
    for (let row = 0; row < nz; row++) {
      for (let col = 0; col < nx; col++) {
        const i = row * stride + col;
        index.push(i, i + stride, i + 1, i + 1, i + stride, i + stride + 1);
        const j = count + i;
        index.push(j, j + 1, j + stride, j + 1, j + stride + 1, j + stride);
      }
    }
    const border = [];
    for (let i = 0; i < nx; i++) border.push(i);
    for (let i = 0; i < nz; i++) border.push(i * stride + nx);
    for (let i = nx; i > 0; i--) border.push(nz * stride + i);
    for (let i = nz; i > 0; i--) border.push(i * stride);
    border.forEach((a, i) => {
      const b = border[(i + 1) % border.length];
      index.push(count + a, a, b, count + a, b, count + b);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(index);
    geo.computeVertexNormals();
    tent.add(new THREE.Mesh(geo, material));
  }

  function binding(points, radius, material, steps = points.length * 2) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
    const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
    const geometry = new THREE.ExtrudeGeometry(shape, { steps, curveSegments: 4,
      bevelEnabled: false, extrudePath: path });
    tent.add(new THREE.Mesh(geometry, material));
  }

  const count = 10;
  for (let i = 0; i < count; i++) {
    const left = -halfWidth + 2 * halfWidth * i / count;
    const right = -halfWidth + 2 * halfWidth * (i + 1) / count;
    fabric(left + 0.002, right - 0.002, -1.63, 1.63, i % 3 === 0 ? hem : cloth);
    if (i > 0) {
      binding(Array.from({ length: 25 }, (_, k) => {
        const z = -1.63 + k * 3.26 / 24;
        return [left, clothY(left, z) + 0.003, z];
      }), 0.012, hem);
    }
  }
  for (const z of [-1.63, 1.63]) {
    binding(Array.from({ length: 39 }, (_, k) => {
      const x = -halfWidth + k * 2 * halfWidth / 38;
      return [x, clothY(x, z) - 0.014, z + Math.sign(z) * 0.012];
    }), 0.021, hem);
  }
  // The right-hand front panel is thrown back over the canopy.
  fabric(1.41, 3.22, 0.58, 1.60, hem,
    (a, b) => 0.038 + 0.11 * Math.sin(Math.PI * b / 2) * Math.sin(4 * Math.PI * a) ** 2, 0.021);
  fabric(-2.72, -2.14, 0.65, 1.12, repaired,
    (a, b) => 0.023 + 0.020 * Math.sin(Math.PI * a) * Math.sin(Math.PI * b), 0.012);

  function skirt(width, x, z) {
    const geometry = new THREE.BoxGeometry(width, 1, 0.035, 28, 8, 1);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const across = p.getX(i);
      const v = p.getY(i) + 0.5;
      const top = clothY(across + x, z) + 0.003;
      const fold = (1 - v) * 0.024 * Math.sin(17 * across + 2 * v);
      p.setXYZ(i, across, 0.018 + v * (top - 0.018), p.getZ(i) + fold);
    }
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, cloth);
    mesh.position.set(x, 0, z);
    tent.add(mesh);
  }
  skirt(6.5, 0, -1.608);
  skirt(0.76, -2.87, 1.608);

  for (const x of [-3.06, 0.12, 3.06]) {
    rod([x - 0.05, 0, 0], [x, clothY(x, 0) - 0.037, 0], 0.043, 0.036, wood);
    rod([x, 0, 1.6], [x, clothY(x, 1.59) - 0.014, 1.59], 0.037, 0.03, wood);
    rod([x, 0, -1.60], [x, clothY(x, -1.59) - 0.014, -1.59], 0.037, 0.03, wood);
  }

  for (const side of [-1, 1]) {
    for (const x of tiePoints) {
      const anchorX = x + Math.sign(x) * (0.48 + random() * 0.31);
      const anchorZ = side * (2.59 + random() * 0.22);
      rod([anchorX, 0, anchorZ], [anchorX, 0.19, anchorZ], 0.036, 0.027, wood);
      const lipY = clothY(x, side * 1.63) - 0.025;
      rod([x - 0.067, lipY, side * 1.64], [x + 0.067, lipY, side * 1.64], 0.018, 0.017, wood);
      const toggleZ = side * 1.64;
      const loop = Array.from({ length: 13 }, (_, i) => {
        const angle = -Math.PI / 2 + i * Math.PI / 6;
        return [x - 0.018 + 0.025 * i / 12, lipY + 0.025 * Math.sin(angle),
          toggleZ + side * 0.025 * Math.cos(angle)];
      });
      const start = loop.at(-1);
      const incoming = Math.atan2(start[2] - anchorZ, start[0] - anchorX);
      const tangent = incoming - Math.PI / 2;
      const pointOnPeg = (angle, y, radius = 0.043) =>
        [anchorX + radius * Math.cos(angle), y, anchorZ + radius * Math.sin(angle)];
      const beginning = pointOnPeg(tangent, 0.155);
      const points = [...loop, [x + 0.02, lipY - 0.047, toggleZ + side * 0.05],
        start.map((v, i) => THREE.MathUtils.lerp(v, beginning[i], 0.86)), beginning];
      for (let i = 1; i <= 30; i++) {
        points.push(pointOnPeg(tangent - i * Math.PI / 8, 0.155 - i * 0.0026));
      }
      points.push(pointOnPeg(tangent - 31 * Math.PI / 8, 0.068, 0.068));
      binding(points, 0.009, rope, 150);
    }
  }

  return tent;
}
