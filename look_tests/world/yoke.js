import * as THREE from 'three';
import { cord } from './grey_blockout.js';
import { mat } from './materials.js';

export const SPEC = {
  name: 'Worn two-ox yoke',
  role: 'stands on',
  size: [1.3, 0.21, 0.54],
  source: 'TEXT: the yoke the people ask Rehoboam to lighten (1 Kings 12:4). GUESS: the shape of the wooden prop put down in Shechem.',
  by: 'codex',
};

export function build() {
  const yoke = new THREE.Group();
  const timber = mat('olive_wood');
  const bentwood = mat('cedar_dark');
  const geometry = new THREE.CylinderGeometry(1, 1, 1.3, 24, 48);
  const points = geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getY(i);
    const neck = Math.exp(-(((Math.abs(x) - 0.318) / 0.136) ** 2));
    const end = THREE.MathUtils.smoothstep(Math.abs(x), 0.518, 0.65);
    const height = 0.083 - 0.020 * neck - 0.044 * end;
    const depth = 0.102 - 0.013 * neck - 0.051 * end;
    points.setXYZ(i, x, 0.088 + 0.040 * neck - points.getX(i) * height,
      points.getZ(i) * depth - 0.063 * neck);
  }
  geometry.computeVertexNormals();
  yoke.add(new THREE.Mesh(geometry, timber));

  for (const x of [-0.318, 0.318]) {
    cord(yoke, [[x - 0.152, 0.073, 0.016], [x - 0.154, 0.059, 0.179],
      [x - 0.125, 0.035, 0.313], [x, 0.034, 0.396], [x + 0.121, 0.038, 0.319],
      [x + 0.156, 0.059, 0.180], [x + 0.152, 0.072, 0.016]], 0.034, bentwood, 44);
  }
  const bottom = new THREE.Box3().setFromObject(yoke, true).min.y;
  for (const part of yoke.children) part.position.y -= bottom;
  yoke.userData.anchor = { carryCenter: [0, 0.091 - bottom, 0],
    ends: [[-0.57, 0.085 - bottom, 0], [0.57, 0.085 - bottom, 0]] };
  return yoke;
}
