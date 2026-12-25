import * as THREE from 'three';
import { block, grey } from './grey_blockout.js';

export const SPEC = {
  name: 'Grey blockout of the cloth and low crown stand',
  role: 'stands on',
  size: [0.68, 0.54, 0.62],
  source: 'GUESS: the cloth and low stand supporting Solomon’s crown in shot 5.',
  by: 'codex',
};

export function build() {
  const stand = new THREE.Group();
  const timber = grey(0.46, 'Stand blockout');
  for (const x of [-0.224, 0.224]) {
    for (const z of [-0.193, 0.193]) block(stand, [0.098, 0.454, 0.098], [x, 0.227, z], timber, 0.024);
  }
  block(stand, [0.53, 0.080, 0.47], [0, 0.474, 0], timber, 0.027);
  const shape = new THREE.BoxGeometry(0.65, 0.028, 0.60, 22, 1, 22);
  const p = shape.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const edge = Math.max(Math.abs(x) / 0.325, Math.abs(z) / 0.30);
    const fold = THREE.MathUtils.smoothstep(edge, 0.84, 1);
    p.setXYZ(i, x * (1 - 0.067 * fold), p.getY(i) - fold * (0.105 + 0.033 * Math.sin(x * 19 + z * 10)),
      z * (1 - 0.048 * fold));
  }
  shape.computeVertexNormals();
  const cloth = new THREE.Mesh(shape, grey(0.19, 'Dark cloth blockout'));
  cloth.position.y = 0.526;
  stand.add(cloth);
  stand.userData.anchor = { crown: [0, 0.540, 0] };
  return stand;
}
