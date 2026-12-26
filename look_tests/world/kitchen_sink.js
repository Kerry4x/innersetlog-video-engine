import * as THREE from 'three';
import { box, turn } from './room_parts.js';
import { enamel, hardware, roundBar } from './kitchen_finish.js';

export const SPEC = {
  name: 'Undermount steel sink and high tap', role: 'stands on', size: [0.99, 0.48, 0.78],
  source: 'GUESS: kitchen sink under the window.', by: 'codex',
};

export function build({ width = 0.99, depth = 0.778 } = {}) {
  const sink = new THREE.Group();
  const steel = hardware('brushed sink steel', '#b8b9af', 0.34);
  const stone = enamel('cream stone worktop', '#d9c4a5', 0.31, { clearcoat: 0.1 });
  const bowlW = 0.52;
  const bowlD = 0.39;
  const lip = 0.166;
  const sideW = (width - bowlW) / 2;
  const stripD = (depth - bowlD) / 2;
  for (const side of [-1, 1]) {
    box(sink, sideW, 0.040, depth, stone, side * (bowlW + sideW) / 2, lip - 0.020, 0, 0.0035);
    box(sink, bowlW, 0.040, stripD, stone, 0, lip - 0.020, side * (bowlD + stripD) / 2, 0.0035);
    box(sink, 0.019, lip, bowlD, steel, side * (bowlW - 0.019) / 2, lip / 2, 0, 0.003);
    box(sink, bowlW - 0.038, lip, 0.019, steel, 0, lip / 2, side * (bowlD - 0.019) / 2, 0.003);
  }
  box(sink, bowlW - 0.033, 0.023, bowlD - 0.032, steel, 0, 0.0115, 0, 0.005);
  turn(sink, [[0, 0], [0.032, 0], [0.032, 0.012], [0, 0.012]], steel, 0, 0.021, 0, 24);
  turn(sink, [[0, 0], [0.029, 0], [0.029, 0.011], [0.020, 0.019], [0, 0.019]], steel,
    0, lip - 0.002, -0.259, 26);
  roundBar(sink, [[0, lip + 0.011, -0.259], [0, lip + 0.178, -0.259],
    [0, lip + 0.267, -0.226], [0, lip + 0.285, -0.135], [0, lip + 0.234, -0.067]], 0.012, steel);
  box(sink, 0.064, 0.012, 0.021, steel, 0.041, lip + 0.048, -0.259, 0.002);
  return sink;
}
