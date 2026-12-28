import * as THREE from 'three';
import { box, turn } from './room_parts.js';
import { mat } from './materials.js';
import { timber } from './kitchen_finish.js';

export const SPEC = {
  name: 'Round cedar serving table on one pedestal', role: 'stands on', size: [1.04, 0.41, 1.04],
  source: 'TEXT: Rehoboam consulted the young men (1 Kings 12:8–11). GUESS: the table, food service, and construction.',
  by: 'codex',
};

export function build({ height = 0.41 } = {}) {
  const table = new THREE.Group();
  const cedar = timber('cedar tabletop', '#a55c37', 0.54);
  const darker = timber('oiled cedar pedestal', '#824526', 0.58);
  const collar = mat('bronze').clone();
  collar.roughness = 0.23;
  const ivory = mat('ivory').clone();
  ivory.roughness = 0.18;
  const seam = timber('cedar end grain', '#895030', 0.61);
  const rim = new THREE.Mesh(new THREE.LatheGeometry([
    [0.485, height - 0.052], [0.498, height - 0.052], [0.513, height - 0.045],
    [0.52, height - 0.030], [0.52, height - 0.010], [0.512, height - 0.002],
    [0.485, height - 0.002], [0.485, height - 0.052],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 86), seam);
  table.add(rim);
  turn(table, [[0, 0], [0.180, 0], [0.199, 0.013], [0.202, 0.034], [0.178, 0.05],
    [0.10, 0.087], [0.073, 0.122], [0.071, height - 0.11], [0.095, height - 0.091],
    [0.153, height - 0.062], [0.167, height - 0.048], [0, height - 0.048]],
    darker, 0, 0, 0, 62);
  for (const y of [0.065, height - 0.085]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(y < 0.1 ? 0.144 : 0.110, 0.007, 8, 48), collar);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    table.add(band);
  }
  const r = 0.499;
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.2 - 0.099;
    const b = i * 0.2 + 0.099;
    const boundary = new THREE.Shape();
    const xs = [Math.max(-r, a), Math.min(r, b)];
    // Plane coordinates are x and z, and each stave ends at the round rim.
    for (const sign of [1, -1]) {
      for (let j = 0; j <= 20; j++) {
        const x = THREE.MathUtils.lerp(...xs, sign > 0 ? j / 20 : 1 - j / 20);
        const z = sign * Math.sqrt(Math.max(0, r * r - x * x));
        if (j === 0 && sign > 0) boundary.moveTo(x, z);
        else boundary.lineTo(x, z);
      }
    }
    boundary.closePath();
    const plank = new THREE.Mesh(new THREE.ExtrudeGeometry(boundary, {
      depth: 0.042, bevelEnabled: true, bevelSize: 0.0035, bevelThickness: 0.0035, bevelOffset: -0.0035, bevelSegments: 1, // each board has its own cut edge
    }), cedar);
    plank.rotation.x = -Math.PI / 2;
    plank.position.y = height - 0.0455;
    table.add(plank);
  }
  // One continuous fine line: twenty short ticks read as broken pixels in the picture.
  const line = new THREE.Mesh(new THREE.TorusGeometry(0.478, 0.0042, 10, 128), ivory);
  line.rotation.x = Math.PI / 2; line.scale.z = 0.35; line.position.y = height + 0.0002;
  table.add(line);
  return table;
}
