import * as THREE from 'three';
import { grey, lathe } from './grey_blockout.js';

export const SPEC = {
  name: 'Grey blockout of the kitchen mug',
  role: 'stands on',
  size: [0.145, 0.104, 0.095],
  source: 'GUESS: the kitchen’s thick ceramic coffee mug.',
  by: 'codex',
};

export function build() {
  const mug = new THREE.Group();
  const clay = grey(0.61, 'Mug clay blockout');
  lathe(mug, [[0, 0], [0.032, 0], [0.041, 0.004], [0.046, 0.014], [0.046, 0.089],
    [0.047, 0.097], [0.044, 0.103], [0.039, 0.104], [0.034, 0.099], [0.034, 0.025],
    [0.029, 0.017], [0, 0.017]], [0, 0, 0], clay);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 10, 28), clay);
  loop.scale.set(1.14, 1.34, 1);
  loop.position.set(0.059, 0.057, 0);
  mug.add(loop);
  mug.userData.anchor = { grip: [0.083, 0.057, 0] };
  return mug;
}
