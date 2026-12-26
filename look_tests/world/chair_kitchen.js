import * as THREE from 'three';
import { box } from './room_parts.js';
import { enamel, timber } from './kitchen_finish.js';

export const SPEC = {
  name: 'Kitchen chair with a ladder back and tied seat pad', role: 'stands on', size: [0.49, 0.85, 0.46],
  source: 'GUESS: a matching chair each side of the kitchen table.', by: 'codex',
};

export function build({ seatHeight = 0.474, cushion = '#687d69' } = {}) {
  const chair = new THREE.Group();
  const frame = timber('painted chair frame', '#6d795f', 0.47);
  const cloth = enamel('woven seat cushion', cushion, 0.94, { sheen: 0.32 });
  // The kitchen scene reads the first child for seat contact.
  box(chair, 0.428, 0.031, 0.385, cloth, 0, seatHeight - 0.0155, 0.004, 0.014);
  for (const x of [-0.188, 0.188]) {
    for (const z of [-0.17, 0.17]) {
      const height = z < 0 ? 0.86 : seatHeight - 0.029;
      box(chair, 0.049, height, 0.053, frame, x, height / 2, z, 0.005);
    }
    box(chair, 0.029, 0.033, 0.332, frame, x, 0.19, 0, 0.004);
    box(chair, 0.031, 0.073, 0.345, frame, x, seatHeight - 0.074, 0, 0.004);
  }
  for (const z of [-0.17, 0.17]) box(chair, 0.375, 0.064, 0.032, frame, 0, seatHeight - 0.070, z, 0.004);
  for (const [y, h] of [[0.573, 0.046], [0.683, 0.060], [0.796, 0.078]]) {
    box(chair, 0.389, h, 0.024, frame, 0, y, -0.174, 0.005);
  }
  box(chair, 0.446, 0.034, 0.403, frame, 0, seatHeight - 0.046, 0, 0.006);
  for (const x of [-0.19, 0.19]) box(chair, 0.032, 0.024, 0.035, cloth, x, seatHeight - 0.030, -0.175, 0.010);
  return chair;
}
