import * as THREE from 'three';
import { box, turn } from './room_parts.js';
import { enamel, hardware, roundBar } from './kitchen_finish.js';

export const SPEC = {
  name: 'Enamel range with four hobs and windowed oven', role: 'stands on', size: [0.84, 1.06, 0.84],
  source: 'GUESS: an electric range between the fitted kitchen units.', by: 'codex',
};

export function build({ width = 0.84, height = 1.045, depth = 0.754 } = {}) {
  const stove = new THREE.Group();
  const body = enamel('range cream enamel', '#bca987', 0.3);
  const iron = enamel('range cast iron', '#373b3b', 0.73);
  const glass = enamel('smoked oven glass', '#393c3b', 0.15, { clearcoat: 0.9 });
  const steel = hardware('oven nickel trim', '#c6b9a3', 0.27);
  const front = depth / 2;
  for (const x of [-width * 0.4, width * 0.4]) {
    for (const z of [-depth * 0.36, depth * 0.36]) box(stove, 0.068, 0.051, 0.068, iron, x, 0.0255, z, 0.003);
  }
  box(stove, width - 0.014, height - 0.069, depth, body, 0, (height + 0.029) / 2, 0, 0.0035);
  box(stove, width, 0.022, depth + 0.018, steel, 0, height - 0.011, 0.005, 0.0018);
  for (const x of [-width * 0.24, width * 0.24]) {
    for (const z of [-0.175, 0.17]) {
      const r = x * z > 0 ? 0.122 : 0.093;
      turn(stove, [[0, 0], [r, 0], [r, 0.011], [r - 0.008, 0.016], [0, 0.016]],
        iron, x, height - 0.002, z, 28);
    }
  }
  box(stove, width - 0.043, 0.50, 0.027, iron, 0, 0.405, front + 0.008, 0.003);
  box(stove, width - 0.129, 0.351, 0.015, steel, 0, 0.402, front + 0.023, 0.002);
  box(stove, width - 0.162, 0.317, 0.007, glass, 0, 0.403, front + 0.031, 0.001);
  roundBar(stove, [[-0.29, 0.655, front + 0.006], [-0.274, 0.655, front + 0.059],
    [0.274, 0.655, front + 0.059], [0.29, 0.655, front + 0.006]], 0.010, steel);
  for (let i = -2; i <= 2; i++) {
    const knob = turn(stove, [[0, 0], [0.024, 0], [0.024, 0.025], [0.018, 0.029], [0, 0.029]],
      iron, i * 0.128, height - 0.118, front - 0.002, 22);
    knob.rotation.x = Math.PI / 2;
    box(stove, 0.003, 0.011, 0.002, body, i * 0.128, height - 0.106, front + 0.027, 0.001);
  }
  for (let i = -5; i <= 5; i++) {
    box(stove, 0.031, 0.007, 0.0025, iron, i * 0.045, 0.116, front + 0.001, 0.001);
  }
  return stove;
}
