import * as THREE from 'three';
import { box } from './room_parts.js';
import { enamel, hardware, roundBar } from './kitchen_finish.js';

export const SPEC = {
  name: 'Two-door enamel fridge', role: 'stands on', size: [0.8, 2.38, 0.91],
  source: 'GUESS: the family’s fridge and freezer on the left of the kitchen.', by: 'codex',
};

export function build({ height = 2.376, width = 0.783, depth = 0.823 } = {}) {
  const fridge = new THREE.Group();
  const shell = enamel('fridge sage enamel', '#65786a', 0.32, { clearcoat: 0.22 });
  const face = enamel('fridge door enamel', '#829486', 0.25, { clearcoat: 0.32 });
  const gasket = enamel('fridge rubber seals', '#39433d', 0.82);
  const steel = hardware('fridge nickel', '#c8c1b0', 0.28);
  for (const x of [-0.31, 0.31]) {
    for (const z of [-0.34, 0.34]) box(fridge, 0.064, 0.060, 0.062, gasket, x, 0.03, z, 0.003);
  }
  box(fridge, width, height - 0.055, depth, shell, 0, (height + 0.055) / 2, 0, 0.004);
  const split = height * 0.66;
  const front = depth / 2;
  for (const [low, high] of [[0.107, split - 0.005], [split + 0.005, height - 0.011]]) {
    const middle = (low + high) / 2;
    box(fridge, width - 0.029, high - low, 0.014, gasket, 0, middle, front + 0.004, 0.002);
    box(fridge, width - 0.014, high - low - 0.002, 0.058, face, 0, middle, front + 0.035, 0.004);
    roundBar(fridge, [[0.236, middle - 0.138, front + 0.057], [0.236, middle - 0.129, front + 0.103],
      [0.236, middle + 0.129, front + 0.103], [0.236, middle + 0.138, front + 0.057]], 0.011, steel);
    for (const y of [low + 0.058, high - 0.058]) {
      box(fridge, 0.045, 0.049, 0.031, steel, -width / 2 + 0.018, y, front + 0.008, 0.002);
    }
  }
  return fridge;
}
