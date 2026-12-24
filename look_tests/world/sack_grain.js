import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'tied grain sack',
  role: 'stands on',
  size: [0.60, 0.70, 0.52],
  source: 'GUESS: a cloth sack resting under the weight of stored grain.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const sack = new THREE.Group();
  const random = seeded(seed);
  const phase = random() * Math.PI * 2;
  const profile = [[0, 0], [0.17, 0], [0.245, 0.04], [0.278, 0.12], [0.288, 0.24],
    [0.270, 0.40], [0.223, 0.51], [0.147, 0.575], [0.077, 0.60], [0.064, 0.626],
    [0.105, 0.664], [0.11, 0.688], [0.065, 0.68], [0, 0.672]];
  const geometry = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 40);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const x = p.getX(i);
    const z = p.getZ(i);
    const angle = Math.atan2(z, x);
    const neck = THREE.MathUtils.smoothstep(y, 0.44, 0.65);
    const radius = 1 + (0.018 + neck * 0.09) * Math.cos(9 * angle + phase + 2 * y);
    const lean = y * y * 0.14;
    p.setXYZ(i, x * radius + lean, y + Math.max(0, y - 0.5) * 0.08 * Math.sin(angle * 3), z * 0.88 * radius);
  }
  geometry.computeVertexNormals();
  sack.add(new THREE.Mesh(geometry, mat('wool_cream')));

  for (const [height, turn] of [[0.609, 0.09], [0.624, -0.10]]) {
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.008, 6, 32), mat('rope'));
    tie.rotation.set(Math.PI / 2, 0, turn);
    tie.position.set(height * height * 0.14, height, 0);
    sack.add(tie);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 8), mat('rope'));
  knot.scale.set(1.5, 1, 1);
  knot.position.set(0.058, 0.613, 0.077);
  sack.add(knot);
  return sack;
}
