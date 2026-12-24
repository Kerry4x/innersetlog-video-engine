import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'worn limestone bench',
  role: 'stands on',
  size: [1.66, 0.46, 0.47],
  source: 'GUESS: a limestone seat slab on paired low stone supports.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const bench = new THREE.Group();
  const random = seeded(seed);
  const seat = new RoundedBoxGeometry(1.66, 0.145, 0.47, 3, 0.032);
  const surface = seat.attributes.position;
  for (let i = 0; i < surface.count; i++) {
    const x = surface.getX(i);
    const y = surface.getY(i);
    const z = surface.getZ(i);
    const worn = Math.exp(-5.2 * (x + 0.12) ** 2 - 14 * (z - 0.06) ** 2);
    const top = THREE.MathUtils.smoothstep(y, 0.015, 0.0725);
    surface.setY(i, y - top * 0.018 * worn);
  }
  seat.computeVertexNormals();
  const slab = new THREE.Mesh(seat, mat('limestone', { repeat: [2, 1] }));
  slab.position.y = 0.388;
  bench.add(slab);
  for (const x of [-0.54, 0.55]) {
    const block = new THREE.Mesh(new RoundedBoxGeometry(0.31 + 0.035 * random(), 0.34, 0.39, 2, 0.028),
      mat(x < 0 ? 'limestone_dark' : 'limestone'));
    block.position.set(x, 0.17, -0.012);
    block.rotation.y = (random() - 0.5) * 0.10;
    bench.add(block);
  }
  return bench;
}
