import * as THREE from 'three';
import { box, panel } from './room_parts.js';
import { enamel, hardware, roundBar } from './kitchen_finish.js';

export const SPEC = {
  name: 'Framed kitchen cabinet with drawer and worktop', role: 'stands on', size: [0.84, 1.045, 0.84],
  source: 'GUESS: painted fitted cabinet in the sister’s kitchen.', by: 'codex',
};

export function build({ width = 0.8, height = 1.045, depth = 0.744, top = true, drawers = true } = {}) {
  const unit = new THREE.Group();
  const carcass = enamel('cabinet painted wood', '#5d7468', 0.49);
  const front = enamel('cabinet sage enamel', '#809589', 0.37);
  const handle = hardware('cabinet brushed brass', '#c5a376', 0.31);
  const worktop = enamel('cream stone worktop', '#d9c4a5', 0.31, { clearcoat: 0.1 });
  const toe = 0.087;
  const cap = height - 0.040;
  const yFront = (toe + cap) / 2;
  const face = depth / 2 - 0.002;
  box(unit, width - 0.027, toe, depth - 0.092, carcass, 0, toe / 2, -0.036, 0.003);
  for (const side of [-1, 1]) {
    box(unit, 0.019, cap - toe, depth, carcass, side * (width - 0.019) / 2, yFront, 0, 0.003);
  }
  box(unit, width - 0.038, 0.019, depth, carcass, 0, toe + 0.0095, 0, 0.003);
  box(unit, width - 0.038, 0.019, depth, carcass, 0, cap - 0.0095, 0, 0.003);
  box(unit, width - 0.038, cap - toe - 0.038, 0.017, carcass, 0, yFront, -depth / 2 + 0.0085, 0.002);
  box(unit, width - 0.035, cap - toe, 0.018, carcass, 0, yFront, face - 0.031, 0.003);

  const drawerH = drawers ? 0.158 : 0;
  if (drawers) {
    box(unit, width - 0.006, drawerH - 0.004, 0.039, front, 0, cap - drawerH / 2, face - 0.016, 0.0035);
    roundBar(unit, [[-0.079, cap - drawerH / 2, face - 0.004], [-0.076, cap - drawerH / 2, face + 0.026],
      [0.076, cap - drawerH / 2, face + 0.026], [0.079, cap - drawerH / 2, face - 0.004]], 0.007, handle);
  }
  const doorH = cap - toe - drawerH - 0.008;
  for (const side of [-1, 1]) {
    const cx = side * width / 4;
    const doorY = toe + doorH / 2 + 0.004;
    panel(unit, width / 2 - 0.004, doorH, front, cx, doorY, face, { stile: 0.043 });
    const x = cx - side * (width / 4 - 0.031);
    const y = toe + doorH - 0.125;
    roundBar(unit, [[x, y - 0.045, face - 0.010], [x, y - 0.041, face + 0.025],
      [x, y + 0.041, face + 0.025], [x, y + 0.045, face - 0.010]], 0.0065, handle);
  }
  if (top) box(unit, width - 0.001, 0.040, depth + 0.035, worktop,
    0, height - 0.020, 0.0175, 0.0035);
  return unit;
}
