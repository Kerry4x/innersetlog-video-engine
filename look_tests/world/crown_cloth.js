import * as THREE from 'three';
import { block } from './grey_blockout.js';
import { mat } from './materials.js';

export const SPEC = {
  name: 'Dark floor-length cloth over Solomon’s crown stand',
  role: 'stands on',
  size: [0.78, 0.55, 0.71],
  source: 'GUESS: the cloth and low stand supporting Solomon’s crown in shot 5.',
  by: 'codex',
};

export function build() {
  const stand = new THREE.Group();
  const timber = mat('cedar_dark');
  for (const x of [-0.224, 0.224]) {
    for (const z of [-0.193, 0.193]) block(stand, [0.098, 0.454, 0.098], [x, 0.227, z], timber, 0.024);
  }
  block(stand, [0.54, 0.080, 0.48], [0, 0.474, 0], timber, 0.027);

  const shape = new THREE.BoxGeometry(0.68, 0.018, 0.60, 32, 1, 32);
  const p = shape.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const edge = Math.max(Math.abs(x) / 0.34, Math.abs(z) / 0.30);
    const fall = THREE.MathUtils.smoothstep(edge, 0.83, 1);
    const fold = 0.5 + 0.5 * Math.cos(x * 24 + z * 8 + 0.55);
    const pleat = fall * (0.012 + 0.037 * fold);
    const y = THREE.MathUtils.lerp(0.526, 0.010, fall) + p.getY(i);
    p.setXYZ(i, x + x / 0.34 * pleat, y, z + z / 0.30 * pleat);
  }
  shape.computeVertexNormals();
  stand.add(new THREE.Mesh(shape, mat('indigo')));
  stand.userData.anchor = { crown: [0, 0.535, 0] };
  return stand;
}
