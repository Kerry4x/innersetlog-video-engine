import * as THREE from 'three';
import { mat } from './materials.js';

export const SPEC = {
  name: 'pinched clay oil lamp',
  role: 'stands on',
  size: [0.18, 0.076, 0.24],
  source: 'GUESS: a shallow clay lamp with a pinched wick spout.',
  by: 'codex',
};

export function build() {
  const lamp = new THREE.Group();
  const profile = [[0, 0], [0.045, 0], [0.063, 0.009], [0.081, 0.023], [0.087, 0.045],
    [0.083, 0.067], [0.075, 0.071], [0.070, 0.059], [0.069, 0.046], [0.053, 0.026], [0, 0.021]];
  const body = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 48);
  const p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const z = p.getZ(i);
    const theta = Math.atan2(p.getX(i), z);
    const spout = Math.exp(-42 * theta * theta) * Math.max(0, z) / 0.087;
    const upper = THREE.MathUtils.smoothstep(y, 0.02, 0.06);
    p.setXYZ(i, p.getX(i) * (1 - 0.24 * spout * upper), y - 0.017 * upper * spout, z + 0.051 * upper * spout - 0.021);
  }
  body.computeVertexNormals();
  lamp.add(new THREE.Mesh(body, mat('terracotta')));

  const wick = new THREE.Mesh(new THREE.CapsuleGeometry(0.0035, 0.032, 4, 8), mat('cedar_dark'));
  wick.rotation.x = Math.PI / 2 - 0.11;
  wick.position.set(0, 0.052, 0.099);
  lamp.add(wick);
  lamp.userData.wick = new THREE.Vector3(0, 0.0545, 0.1185); // the burning end: kit/fire.js puts the flame here
  return lamp;
}
