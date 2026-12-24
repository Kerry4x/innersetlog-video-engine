import * as THREE from 'three';
import { mat, seeded } from './materials.js';
import { stem, lobedLeaf } from './plant_parts.js';

export const SPEC = {
  name: 'broad fig tree',
  role: 'stands on',
  size: [5.1, 4.05, 5.1],
  source: 'TEXT: fig trees in the land (Deuteronomy 8:8). GUESS: shape, maturity and crown.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const tree = new THREE.Group();
  const random = seeded(seed);
  const bark = mat('bark');
  const leaf = lobedLeaf(5, 0.23);
  const leaves = new THREE.InstancedMesh(leaf, mat('leaf_dark'), 210);
  const highlight = new THREE.InstancedMesh(leaf, mat('leaf_olive'), 70);
  const figs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat('royal_purple'), 14);
  const dummy = new THREE.Object3D();
  const base = new THREE.Vector3(0, 0, 0);
  const fork = new THREE.Vector3(-0.15, 1.1, 0.07);
  stem(tree, base, fork, 0.28, 0.19, bark);
  const phase = 2 * Math.PI * random();
  let dark = 0;
  let light = 0;
  let fruit = 0;

  for (let limb = 0; limb < 7; limb++) {
    const angle = phase + limb * 2.399;
    const rise = 1.75 + 0.80 * random() + (limb === 0 ? 0.32 : 0);
    const spread = 1.2 + 0.53 * random();
    const elbow = new THREE.Vector3(Math.cos(angle) * spread * 0.53, rise, Math.sin(angle) * spread * 0.53);
    const tip = new THREE.Vector3(Math.cos(angle) * spread, rise + 0.52, Math.sin(angle) * spread);
    const collar = fork.clone();
    collar.y += 0.13 * Math.sin(angle);
    stem(tree, collar, elbow, 0.125, 0.059, bark);
    stem(tree, elbow, tip, 0.065, 0.025, bark);
    for (let j = 0; j < 4; j++) {
      const spin = angle + (j - 1.5) * 0.57;
      const bud = tip.clone().add(new THREE.Vector3(0.56 * Math.cos(spin), 0.18 + 0.32 * random(), 0.56 * Math.sin(spin)));
      stem(tree, tip, bud, 0.028, 0.009, bark);
      for (let i = 0; i < 10; i++) {
        const sign = i % 2 ? 1 : -1;
        const cluster = i / 9;
        dummy.position.copy(tip).lerp(bud, 0.35 + cluster * 0.86);
        dummy.position.x += sign * 0.17 * Math.sin(spin);
        dummy.position.z -= sign * 0.17 * Math.cos(spin);
        dummy.position.y += 0.05 + 0.13 * random();
        dummy.rotation.set(-0.63 + 1.16 * random(), spin + sign * 1.1, (0.20 + 0.52 * random()) * sign);
        dummy.scale.setScalar(0.83 + 0.48 * random());
        dummy.updateMatrix();
        if ((limb * 40 + j * 10 + i) % 4 === 0) highlight.setMatrixAt(light++, dummy.matrix);
        else leaves.setMatrixAt(dark++, dummy.matrix);
      }
    }
    for (const t of [0.79, 0.95]) {
      dummy.position.copy(elbow).lerp(tip, t);
      dummy.position.y -= 0.046;
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(0.051, 0.067, 0.050);
      dummy.updateMatrix();
      figs.setMatrixAt(fruit++, dummy.matrix);
    }
  }
  tree.add(leaves, highlight, figs);
  return tree;
}
