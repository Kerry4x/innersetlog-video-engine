import * as THREE from 'three';
import { cord, lathe } from './grey_blockout.js';
import { mat } from './materials.js';

export const SPEC = {
  name: 'Thick kitchen coffee mug',
  role: 'stands on',
  size: [0.141, 0.104, 0.095],
  source: 'GUESS: the kitchen’s thick ceramic coffee mug.',
  by: 'codex',
};

export function build() {
  const mug = new THREE.Group();
  const clay = mat('water').clone();
  clay.roughness = 0.64;
  lathe(mug, [[0, 0], [0.032, 0], [0.041, 0.004], [0.046, 0.014], [0.046, 0.089],
    [0.047, 0.097], [0.044, 0.103], [0.039, 0.104], [0.034, 0.099], [0.034, 0.025],
    [0.029, 0.017], [0, 0.017]], [0, 0, 0], clay);
  // Each end terminates inside the cup wall, between the outer and inner surfaces.
  cord(mug, [[0.041, 0.078, 0], [0.058, 0.086, 0], [0.076, 0.079, 0],
    [0.087, 0.057, 0], [0.078, 0.034, 0], [0.059, 0.027, 0], [0.040, 0.032, 0]], 0.008, clay);
  mug.userData.anchor = { grip: [0.085, 0.057, 0] };
  return mug;
}
