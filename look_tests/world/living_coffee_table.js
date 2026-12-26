import * as THREE from 'three';
import { box } from './room_parts.js';
import { timber } from './kitchen_finish.js';

export const SPEC = {
  name: 'Oak coffee table with a lower magazine shelf', role: 'stands on', size: [1.25, 0.40, 0.62],
  source: 'GUESS: a narrow repairable low table in the modern apartment.', by: 'codex',
};

export function build() {
  const table = new THREE.Group();
  const oak = timber('coffee table oak', '#9b7855', 0.55);
  const shelf = timber('low shelf oak', '#86684a', 0.58);
  for (let i = 0; i < 4; i++) box(table, 0.9, 0.029, 0.124, oak,
    0, 0.2555, (i - 1.5) * 0.125, 0.0045);
  for (const x of [-0.382, 0.382]) {
    for (const z of [-0.191, 0.191]) box(table, 0.054, 0.247, 0.052, oak, x, 0.1235, z, 0.0045);
    box(table, 0.024, 0.048, 0.382, oak, x, 0.224, 0, 0.004);
    box(table, 0.031, 0.022, 0.390, shelf, x, 0.070, 0, 0.003);
  }
  for (const z of [-0.191, 0.191]) box(table, 0.767, 0.047, 0.026, oak, 0, 0.223, z, 0.004);
  for (let i = 0; i < 7; i++) box(table, 0.776, 0.017, 0.040, shelf, 0, 0.087, (i - 3) * 0.051, 0.003);
  table.scale.set(1.39, 1.48, 1.24); /* as high as the seat (L122) */
  return table;
}
