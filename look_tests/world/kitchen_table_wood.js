import * as THREE from 'three';
import { box } from './room_parts.js';
import { timber } from './kitchen_finish.js';

export const SPEC = {
  name: 'Five-board oak kitchen table', role: 'stands on', size: [1.105, 0.759, 0.91],
  source: 'GUESS: the family table for the four modern kitchen shots.', by: 'codex',
};

export function build({ height = 0.759, width = 1.105, depth = 0.91 } = {}) {
  const table = new THREE.Group();
  const legs = timber('oiled oak apron', '#946a47', 0.53);
  const boards = ['#ba8d61', '#be9466', '#b88b5b', '#c29768', '#be8f63']
    .map(color => timber('scrubbed oak tabletop', color, 0.42));
  for (const [i, material] of boards.entries()) {
    box(table, width, 0.039, depth / 5 - 0.0015, material,
      0, height - 0.0195, depth * ((i + 0.5) / 5 - 0.5), i === 0 || i === 4 ? 0.007 : 0.0045);
  }
  const top = height - 0.039;
  const lx = (width - 0.23) / 2;
  const lz = (depth - 0.23) / 2;
  for (const x of [-lx, lx]) {
    for (const z of [-lz, lz]) box(table, 0.075, top, 0.075, legs, x, top / 2, z, 0.006);
    box(table, 0.026, 0.070, 2 * lz, legs, x, top - 0.034, 0, 0.004);
  }
  for (const z of [-lz, lz]) box(table, 2 * lx, 0.070, 0.026, legs, 0, top - 0.034, z, 0.004);
  return table;
}
