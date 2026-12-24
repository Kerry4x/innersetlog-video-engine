import * as THREE from 'three';
import { mat, seeded } from './materials.js';
import { bowl } from './hall_things.js';

export const SPEC = {
  name: 'saddle hand mill',
  role: 'stands on',
  size: [0.84, 0.23, 0.46],
  source: 'TEXT: the upper and lower millstones (Deuteronomy 24:6). GUESS: saddle quern shape and visible wear.',
  by: 'codex',
};

function stoneSurface(profile, material, seed) {
  const sectors = 64;
  const positions = [];
  const colours = [];
  const uv = [];
  const indices = [];
  for (const [band, section] of profile.entries()) {
    for (let i = 0; i < sectors; i++) {
      const angle = i * 2 * Math.PI / sectors;
      const wobble = 1 + 0.045 * Math.sin(angle * 3 + seed) + 0.026 * Math.cos(angle * 7 - seed);
      const x = section.radius * Math.cos(angle) * wobble;
      const z = section.radius * Math.sin(angle) * wobble;
      const [px, y, pz, wear] = section.point(x, z);
      positions.push(px, y, pz);
      uv.push(px * 3 + 0.5, pz * 3 + 0.5);
      const abrasion = 0.95 + 0.21 * wear
        + 0.06 * Math.sin(px * 92 + pz * 38) * Math.cos(pz * 150);
      colours.push(abrasion, abrasion, abrasion * (0.99 - wear * 0.06));
      if (band === 0) continue;
      const a = (band - 1) * sectors + i;
      const b = (band - 1) * sectors + (i + 1) % sectors;
      indices.push(a, a + sectors, b, b, a + sectors, b + sectors);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

function grindingBed(x, z) {
  const bowl = Math.exp(-((x * 1.22 + z * 0.15) ** 2 + (z * 1.78) ** 2) * 2.5);
  const wear = bowl * 0.82;
  const handMarks = (1 - bowl) * 0.003 * Math.sin(x * 19 + z * 4) * Math.cos(z * 14);
  return [0.318 * x, 0.139 - 0.057 * bowl + handMarks, 0.196 * z, wear];
}

export function build({ seed = 1 } = {}) {
  const random = seeded(seed);
  const mill = new THREE.Group();
  const seam = random() * Math.PI * 2;
  const granite = mat('fieldstone').clone();
  granite.vertexColors = true;
  const lower = stoneSurface([
    { radius: 0, point: () => [0, 0, 0, 0] },
    { radius: 0.935, point: (x, z) => [0.318 * x, 0, 0.196 * z, 0] },
    { radius: 0.973, point: (x, z) => [0.318 * x, 0.012, 0.196 * z, 0] },
    { radius: 1, point: (x, z) => [0.318 * x, 0.087, 0.196 * z, 0] },
    ...[0.91, 0.80, 0.69, 0.57, 0.45, 0.33, 0.21, 0.10, 0]
      .map(radius => ({ radius, point: grindingBed })),
  ], granite, seam);
  mill.add(lower);

  const upper = stoneSurface([
    { radius: 0, point: () => [0, 0, 0, 0.6] },
    { radius: 0.63, point: (x, z) => [0.079 * x, 0.026, 0.148 * z, 0.6] },
    { radius: 0.92, point: (x, z) => [0.079 * x, 0.043, 0.148 * z, 0.25] },
    { radius: 1, point: (x, z) => [0.079 * x, 0.058, 0.148 * z, 0] },
    { radius: 0.81, point: (x, z) => [0.079 * x, 0.078 + 0.005 * z, 0.148 * z, 0] },
    { radius: 0.49, point: (x, z) => [0.079 * x, 0.093, 0.148 * z, 0] },
    { radius: 0, point: () => [0, 0.096, 0, 0] },
  ], granite, seam + 1.2);
  upper.position.set(0.09, 0, 0.015);
  upper.rotation.z = 0.10;
  upper.rotation.x = -0.09;
  upper.rotation.y = -0.07 + 0.14 * random();
  upper.updateMatrix();
  const point = new THREE.Vector3();
  const down = new THREE.Vector3(0, -1, 0);
  const ray = new THREE.Raycaster();
  const vertices = upper.geometry.attributes.position;
  let seat = 0;
  for (let i = 0; i < vertices.count; i++) {
    point.fromBufferAttribute(vertices, i).applyMatrix4(upper.matrix);
    ray.set(new THREE.Vector3(point.x, 1, point.z), down);
    const [hit] = ray.intersectObject(lower);
    if (hit) seat = Math.max(seat, hit.point.y - point.y);
  }
  upper.position.y = seat;
  mill.add(upper);

  const grain = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), mat('ochre'), 27);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < grain.count; i++) {
    const angle = i * 2.399 + seam;
    const distance = Math.sqrt(i / grain.count);
    const x = -0.108 + 0.061 * distance * Math.cos(angle);
    const z = 0.051 * distance * Math.sin(angle) + 0.004 * (random() - 0.5);
    ray.set(new THREE.Vector3(x, 1, z), down);
    const [hit] = ray.intersectObject(lower);
    dummy.position.set(x, hit.point.y + 0.003, z);
    dummy.scale.set(0.009, 0.005, 0.006);
    dummy.rotation.y = 0.5 * random();
    dummy.updateMatrix();
    grain.setMatrixAt(i, dummy.matrix);
  }
  mill.add(grain);
  const flourGeo = new THREE.SphereGeometry(1, 24, 10);
  const powdered = flourGeo.attributes.position;
  const flourTone = mat('wool_cream').clone();
  flourTone.color.lerp(granite.color, 0.38);
  for (let i = 0; i < powdered.count; i++) {
    const ux = powdered.getX(i), uz = powdered.getZ(i);
    const fray = 1 + 0.15 * Math.sin(Math.atan2(ux, uz) * 7 + seam);
    const x = -0.222 + 0.053 * ux * fray;
    const z = -0.060 + 0.032 * uz * fray;
    ray.set(new THREE.Vector3(x, 1, z), down);
    const [hit] = ray.intersectObject(lower);
    powdered.setXYZ(i, x, hit.point.y + 0.0008 + 0.003 * powdered.getY(i), z);
  }
  flourGeo.computeVertexNormals();
  mill.add(new THREE.Mesh(flourGeo, flourTone));
  const smallBowl = bowl();
  smallBowl.scale.setScalar(0.49);
  smallBowl.position.set(-0.430, 0, 0.119);
  mill.add(smallBowl);
  return mill;
}
