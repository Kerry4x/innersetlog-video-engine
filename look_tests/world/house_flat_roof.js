import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'flat-roofed town house',
  role: 'stands on',
  size: [6.61, 3.30, 5.53],
  source: 'GUESS: domestic wall, roof, and stair layout for the Shechem set.',
  by: 'codex',
};

export function build({ seed = 1, size = 'small' } = {}) {
  const house = new THREE.Group();
  const random = seeded(seed);
  const width = size === 'large' ? 7.2 : 5.6;
  const depth = size === 'large' ? 6.0 : 5.2;
  const wall = 0.38;
  const roofY = size === 'large' ? 3.02 : 2.84;
  const front = depth / 2;
  const half = width / 2;

  function put(geometry, material, x, y, z, metreTexture = true) {
    if (metreTexture) {
      // Project by the face normal in metres, so a full wall and a stone
      // corner use the same scale rather than stretching a square map.
      const p = geometry.attributes.position;
      const n = geometry.attributes.normal;
      const uv = geometry.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const ax = Math.abs(n.getX(i));
        const ay = Math.abs(n.getY(i));
        const az = Math.abs(n.getZ(i));
        const u = ax > az && ax > ay ? p.getZ(i) : p.getX(i);
        const v = ay > ax && ay > az ? p.getZ(i) : p.getY(i);
        uv.setXY(i, (u + x) / 2.6, (v + y) / 2.6);
      }
    }
    const mesh = new THREE.Mesh(geometry, mat(material));
    mesh.position.set(x, y, z);
    house.add(mesh);
    return mesh;
  }

  function block(material, x, z, w, d, low, high, r = 0.028) {
    const h = high - low;
    return put(new RoundedBoxGeometry(w, h, d, 1, r), material, x, (high + low) / 2, z);
  }

  const footing = 0.48;
  block('limestone_dark', 0, 0, width - 0.04, depth - 0.04, 0, 0.17);
  block('plaster', 0, -front + wall / 2, width, wall, 0.15, roofY - 0.16, 0.04);
  for (const side of [-1, 1]) {
    block('plaster', side * (half - wall / 2), 0, wall, depth - 2 * wall + 0.08, 0.15, roofY - 0.16, 0.04);
    for (let i = 0; i < Math.floor(depth); i++) {
      const length = (depth - 0.55) / Math.floor(depth);
      block('limestone', side * (half - 0.065), -front + 0.28 + (i + 0.5) * length,
        0.16, length - 0.015, 0.02, footing - 0.03 - 0.04 * random());
    }
  }

  const bevel = 0.04;
  const doorL = -1.44;
  const doorR = -0.39;
  const facade = new THREE.Shape();
  facade.moveTo(-half + bevel, 0.15 + bevel);
  facade.lineTo(doorL - bevel, 0.15 + bevel);
  facade.lineTo(doorL - bevel, 2.13 + bevel);
  facade.lineTo(doorR + bevel, 2.13 + bevel);
  facade.lineTo(doorR + bevel, 0.15 + bevel);
  facade.lineTo(half - bevel, 0.15 + bevel);
  facade.lineTo(half - bevel, roofY - 0.16 - bevel);
  facade.lineTo(-half + bevel, roofY - 0.16 - bevel);
  facade.closePath();
  const window = new THREE.Path();
  window.moveTo(0.59 - bevel, 1.49 - bevel);
  window.lineTo(0.59 - bevel, 1.95 + bevel);
  window.lineTo(1.16 + bevel, 1.95 + bevel);
  window.lineTo(1.16 + bevel, 1.49 - bevel);
  window.closePath();
  facade.holes.push(window);

  function plasterExtrusion(shape, thickness, r, steps = 1) {
    return new THREE.ExtrudeGeometry(shape, {
      depth: thickness - 2 * r, steps, curveSegments: 8, bevelEnabled: true,
      bevelSegments: 2, bevelSize: r, bevelThickness: r,
    });
  }
  put(plasterExtrusion(facade, wall, bevel), 'plaster', 0, 0, front - wall + bevel);
  for (const [a, b] of [[-half, doorL], [doorR, half]]) {
    const count = Math.ceil((b - a) / 0.82);
    const length = (b - a) / count;
    for (let i = 0; i < count; i++) {
      block('limestone', a + (i + 0.5) * length, front - 0.035, length - 0.015, 0.17,
        0.02, footing - 0.05 + 0.04 * random());
    }
  }
  block('limestone', -0.92, front - 0.02, 1.24, 0.44, 0, 0.12);
  block('limestone', 0.875, front - 0.035, 0.66, 0.39, 1.40, 1.49);

  // One ragged patch of revealed masonry beside the stair approach.
  const patch = new THREE.Shape();
  patch.moveTo(half - 0.77, 0.45);
  patch.lineTo(half - 0.72, 0.71);
  patch.quadraticCurveTo(half - 0.58, 0.67, half - 0.51, 0.84);
  patch.lineTo(half - 0.18, 0.78);
  patch.quadraticCurveTo(half - 0.24, 0.59, half - 0.13, 0.50);
  patch.lineTo(half - 0.34, 0.45);
  patch.closePath();
  put(plasterExtrusion(patch, 0.027, 0.009), 'mudbrick', 0, 0, front - 0.012);

  block('plaster', 0, 0, width, depth, roofY - 0.17, roofY);
  block('earth', 0, 0, width - 0.23, depth - 0.23, roofY - 0.015, roofY + 0.010, 0.010);
  for (let i = 0; i < Math.floor(width / 0.65); i++) {
    const x = -half + 0.42 + i * 0.65;
    const end = 0.20 + random() * 0.12;
    block('cedar_dark', x, end / 2, 0.15, depth + end, roofY - 0.29, roofY - 0.12, 0.016);
  }
  block('cedar_dark', (doorL + doorR) / 2, front - wall / 2, 1.28, 0.43, 2.13, 2.29, 0.019);

  function parapet(length, x, z, angle) {
    const section = new THREE.Shape();
    const r = 0.034;
    section.moveTo(-length / 2 + r, roofY + r - 0.012);
    section.lineTo(length / 2 - r, roofY + r - 0.012);
    for (let i = 12; i >= 0; i--) {
      const t = i / 12;
      const corner = Math.abs(2 * t - 1) ** 5;
      section.lineTo((t - 0.5) * (length - 2 * r), roofY + 0.34 + corner * 0.06 + 0.025 * Math.sin(t * 21 + angle));
    }
    section.closePath();
    const geometry = plasterExtrusion(section, 0.25, r);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const dx = p.getX(i);
      const corner = Math.abs(2 * dx / length) ** 6;
      const d = p.getZ(i) - (0.125 - r);
      p.setZ(i, d + Math.min(0, d) * 0.33 * corner);
    }
    geometry.rotateY(angle);
    geometry.computeVertexNormals();
    put(geometry, 'plaster', x, 0, z);
  }

  parapet(width - 0.06, 0, front - 0.15, 0);
  parapet(width - 0.06, 0, -front + 0.15, Math.PI);
  parapet(depth - 0.36, -half + 0.15, 0, -Math.PI / 2);
  parapet(depth - 1.49, half - 0.15, 0.49, Math.PI / 2);

  const count = Math.round(roofY / 0.20);
  const stairX = half + 0.48;
  const landingStart = -front + 0.84;
  const run = depth - 0.99;
  const stair = new THREE.Shape();
  stair.moveTo(-front + 0.02, 0.014);
  stair.lineTo(landingStart + run, 0.014);
  for (let i = 1; i <= count; i++) {
    const z = landingStart + run * (1 - (i - 1) / count);
    const level = roofY * i / count - 0.014;
    stair.lineTo(z, level);
    stair.lineTo(z - run / count, level);
  }
  stair.lineTo(-front + 0.02, roofY - 0.014);
  stair.closePath();
  const steps = plasterExtrusion(stair, 1.04, 0.014, 8);
  const stairVertices = steps.attributes.position;
  for (let i = 0; i < stairVertices.count; i++) {
    const t = THREE.MathUtils.clamp(stairVertices.getZ(i) / 1.012, 0, 1);
    const y = stairVertices.getY(i);
    if (y > 0.13 && stairVertices.getX(i) > landingStart + 0.04) {
      stairVertices.setY(i, y - 0.024 * Math.sin(t * Math.PI) ** 2);
    }
  }
  steps.rotateY(-Math.PI / 2);
  steps.computeVertexNormals();
  put(steps, 'plaster', stairX + 0.506, 0, 0);

  house.position.x = -0.50;
  return new THREE.Group().add(house);
}
