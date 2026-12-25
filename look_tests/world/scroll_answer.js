import * as THREE from 'three';
import { cord, grey, lathe } from './grey_blockout.js';

export const SPEC = {
  name: 'Grey blockout of the elders’ rolled answer',
  role: 'stands on',
  size: [0.27, 0.068, 0.066],
  source: 'TEXT: the elders’ answer to Rehoboam (1 Kings 12:7). GUESS: the physical scroll used as the film’s recurring prop.',
  by: 'codex',
};

export function build() {
  const roll = new THREE.Group();
  const parchment = grey(0.79, 'Parchment blockout');
  const tie = grey(0.20, 'Cord blockout');
  const body = lathe(roll, [[0.015, -0.135], [0.025, -0.135], [0.030, -0.128],
    [0.029, -0.082], [0.027, 0], [0.030, 0.112], [0.029, 0.135],
    [0.013, 0.135], [0.012, 0.12], [0.0125, -0.122], [0.015, -0.135]], [0, 0.032, 0], parchment);
  body.rotation.z = -Math.PI / 2;
  const wrap = Array.from({ length: 27 }, (_, i) => {
    const a = i * 4 * Math.PI / 26;
    return [-0.016 + i * 0.00123, 0.032 + 0.029 * Math.cos(a), 0.029 * Math.sin(a)];
  });
  cord(roll, wrap, 0.003, tie, 70);
  cord(roll, [[0.017, 0.062, 0], [0.031, 0.061, 0.009], [0.061, 0.052, 0.024]], 0.0035, tie);
  cord(roll, [[0.017, 0.061, 0], [0.021, 0.059, -0.013], [0.037, 0.045, -0.026]], 0.0035, tie);
  roll.userData.anchor = { grip: [0, 0.032, 0], axis: [1, 0, 0] };
  return roll;
}
