import * as THREE from 'three';
import { mat, seeded } from './materials.js';
import { stem, lobedLeaf } from './plant_parts.js';

export const SPEC = {
  name: 'tied grapevine trellis',
  role: 'stands on',
  size: [3.35, 1.97, 0.86],
  source: 'TEXT: vines in the land (Deuteronomy 8:8). GUESS: lashings, height and vine training.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const group = new THREE.Group();
  const random = seeded(seed);
  const wood = mat('olive_wood');
  const bark = mat('bark');
  const fibre = mat('rope');
  for (const x of [-1.48, 0.02, 1.47]) {
    stem(group, new THREE.Vector3(x, 0, 0), new THREE.Vector3(x + 0.045, 1.82, 0.02), 0.066, 0.044, wood);
    for (const y of [0.90, 1.62]) {
      for (const offset of [-0.022, 0.021]) {
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.077, 0.011, 7, 16), fibre);
        tie.position.set(x + 0.035, y + offset, 0.024);
        tie.rotation.x = Math.PI / 2;
        tie.scale.set(0.79, 1.18, 1);
        group.add(tie);
      }
    }
  }
  for (const y of [0.90, 1.62]) {
    stem(group, new THREE.Vector3(-1.59, y, 0.047), new THREE.Vector3(1.59, y - 0.022, 0.055), 0.046, 0.036, wood);
  }
  const foliage = new THREE.InstancedMesh(lobedLeaf(5, 0.156), mat('leaf_olive'), 72);
  const berry = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), mat('royal_purple'), 48);
  const dummy = new THREE.Object3D();
  for (const [side, rootX] of [-1.18, 1.06].entries()) {
    const root = new THREE.Vector3(rootX, 0, 0.16);
    const elbow = new THREE.Vector3(rootX * 0.86, 0.89, 0.114);
    const rising = new THREE.Vector3(rootX * 0.74, 1.62, 0.13);
    stem(group, root, elbow, 0.055, 0.036, bark);
    stem(group, elbow, rising, 0.036, 0.018, bark);
    const previous = rising.clone();
    for (let j = 0; j < 6; j++) {
      const x = rootX * (0.74 - j * 0.17);
      const y = 1.61 + 0.065 * Math.sin(j * 2.1 + side);
      const shoot = new THREE.Vector3(x, y, j % 2 ? 0.12 : 0.045);
      stem(group, previous, shoot, 0.025 - j * 0.0028, 0.020 - j * 0.0025, bark);
      previous.copy(shoot);
      for (let i = 0; i < 6; i++) {
        const angle = i * 2.399;
        dummy.position.copy(shoot).add(new THREE.Vector3(0.17 * Math.cos(angle),
          0.10 + 0.10 * Math.sin(angle), 0.17 * Math.sin(angle)));
        dummy.rotation.set(0.4 * Math.sin(angle), angle, 0.5 - random());
        dummy.scale.setScalar(0.83 + 0.36 * random());
        dummy.updateMatrix();
        foliage.setMatrixAt(side * 36 + j * 6 + i, dummy.matrix);
      }
    }
    const fruitX = rootX * 0.45;
    stem(group, new THREE.Vector3(fruitX, 1.62, 0.12), new THREE.Vector3(fruitX, 1.43, 0.20), 0.018, 0.010, bark);
    for (let i = 0; i < 24; i++) {
      const fraction = i / 23;
      const angle = i * 2.399;
      const radius = 0.086 * (1 - fraction * 0.78);
      dummy.position.set(fruitX + radius * Math.cos(angle), 1.44 - 0.22 * fraction, 0.21 + radius * Math.sin(angle));
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(0.045, 0.049, 0.043);
      dummy.updateMatrix();
      berry.setMatrixAt(side * 24 + i, dummy.matrix);
    }
  }
  group.add(foliage, berry);
  return group;
}
