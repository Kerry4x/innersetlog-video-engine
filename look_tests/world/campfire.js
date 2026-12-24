import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'stone-ring campfire',
  role: 'stands on',
  size: [1.22, 0.54, 1.22],
  source: 'GUESS: a cooking fire with locally gathered stones and a low bed of fuel.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const fire = new THREE.Group();
  const random = seeded(seed);
  const ash = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.065, 32), mat('earth_dark'));
  ash.position.y = 0.0325;
  fire.add(ash);

  const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat('fieldstone'), 11);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rocks.count; i++) {
    const angle = i * 2 * Math.PI / rocks.count + 0.07 * random();
    const height = 0.045 + 0.10 * random();
    const ring = 0.405 + 0.066 * random();
    dummy.position.set(ring * Math.cos(angle), height, ring * Math.sin(angle));
    dummy.scale.set(0.08 + 0.083 * random(), height, 0.082 + 0.028 * random());
    dummy.rotation.y = angle;
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  fire.add(rocks);

  function log(a, b, radius) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const split = start.clone().lerp(end, 0.68);
    for (const [from, to, tone] of [[start, split, 'olive_wood'], [split, end, 'cedar_dark']]) {
      const delta = to.clone().sub(from);
      const piece = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.93, radius, delta.length() + 0.008, 11), mat(tone));
      piece.position.copy(from).addScaledVector(delta, 0.5);
      piece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
      fire.add(piece);
    }
  }
  log([-0.31, 0.126, -0.18], [0.21, 0.115, 0.10], 0.067);
  log([0.29, 0.122, -0.14], [-0.17, 0.117, 0.09], 0.064);
  log([-0.05, 0.13, 0.28], [0.03, 0.17, -0.15], 0.058);

  const orange = mat('terracotta').clone();
  orange.color.lerp(mat('ochre').color, 0.17);
  const gold = mat('ochre').clone();
  gold.color.lerp(mat('wool_cream').color, 0.20);
  for (const [material, light] of [[orange, 0.24], [gold, 0.42]]) {
    material.emissive.copy(material.color);
    material.emissiveIntensity = light;
  }
  // Nine curved solid tongues share a deep, overlapping base in the fuel.
  for (let i = 0; i < 9; i++) {
    const inner = i >= 6;
    const angle = i * 2.399;
    const distance = inner ? 0.076 : 0.125;
    const height = inner ? 0.34 + 0.07 * random() : 0.20 + 0.13 * random();
    const width = inner ? 0.052 : 0.071;
    const profile = [[0, 0], [0.80, 0.006], [1.0, 0.17], [0.99, 0.30], [0.81, 0.52],
      [0.62, 0.72], [0.39, 0.89], [0.22, 0.97], [0, 1]];
    const geometry = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x * width, y * height)), 18);
    const positions = geometry.attributes.position;
    for (let j = 0; j < positions.count; j++) {
      const v = positions.getY(j) / height;
      const drift = -0.115 * v + 0.036 * Math.sin(2 * Math.PI * v + angle) * v;
      positions.setXYZ(j, positions.getX(j) + drift, positions.getY(j),
        positions.getZ(j) * 0.71 + 0.026 * Math.sin(v * 5 + angle) * v);
    }
    geometry.computeVertexNormals();
    const tongue = new THREE.Mesh(geometry, inner ? gold : orange);
    tongue.rotation.y = -angle;
    tongue.position.set(distance * Math.cos(angle), 0.113, distance * Math.sin(angle));
    fire.add(tongue);
  }
  return fire;
}
