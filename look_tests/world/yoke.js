import * as THREE from 'three';
import { block, cord, grey } from './grey_blockout.js';

export const SPEC = {
  name: 'Grey blockout of a two-ox yoke',
  role: 'stands on',
  size: [1.3, 0.13, 0.49],
  source: 'TEXT: the yoke the people ask Rehoboam to lighten (1 Kings 12:4). GUESS: the shape of the wooden prop put down in Shechem.',
  by: 'codex',
};

export function build() {
  const yoke = new THREE.Group();
  const timber = grey(0.48, 'Yoke timber blockout');
  const bentwood = grey(0.57, 'Yoke bows blockout');
  const bar = block(yoke, [1.3, 0.113, 0.18], [0, 0.061, 0], timber, 0.045);
  const p = bar.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const saddle = Math.exp(-(((Math.abs(x) - 0.321) / 0.154) ** 2));
    p.setZ(i, p.getZ(i) + 0.049 * saddle);
  }
  bar.geometry.computeVertexNormals();
  for (const x of [-0.329, 0.329]) {
    cord(yoke, [[x - 0.143, 0.041, 0.059], [x - 0.143, 0.030, 0.221],
      [x - 0.105, 0.026, 0.332], [x, 0.026, 0.371], [x + 0.112, 0.026, 0.33],
      [x + 0.147, 0.030, 0.218], [x + 0.147, 0.041, 0.061]], 0.026, bentwood, 36);
  }
  yoke.userData.anchor = { carryCenter: [0, 0.071, 0], ends: [[-0.57, 0.064, 0], [0.57, 0.064, 0]] };
  return yoke;
}
