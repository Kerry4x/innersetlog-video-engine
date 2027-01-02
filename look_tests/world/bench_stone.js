import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { carved, dressed } from '../kit/stone.js';

export const SPEC = {
  name: 'worn limestone bench',
  role: 'stands on',
  size: [1.66, 0.46, 0.47],
  source: 'GUESS: a limestone seat slab on paired low stone supports.',
  by: 'codex',
};

/* ?bench=2 (Kerry, 2 January: "I don't like how the stone benches look. They still got that fake ui look"): it was the SHAPE, one even round edge like a button, with a blurred picture on it. Now cut like the stones of the palace: flat faces, a narrow clean bevel that is never quite parallel, a knocked-off corner, the same fine grain. Same measures: people sit on it at 0.46 */
const CUT = typeof location !== 'undefined' && new URLSearchParams(location.search).get('bench') === '2';
function cutBench(seed) {
  const g = new THREE.Group(), r = seeded(seed), pale = dressed('#b5a684', 'bench_slab'), dark = dressed('#a08f6e', 'bench_foot');
  const put = (w, h, d, x, y, z, m, o, turn = 0) => { const q = new THREE.Mesh(carved(w, h, d, { seed: seed * 5.3 + x * 3 + 2, ...o }), m); q.position.set(x, y, z); q.rotation.y = turn; q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  put(1.66, 0.13, 0.47, 0, 0.395, 0, pale, { bevel: 0.013, cuts: 0.004, chip: 0.9, tone: 0.5, even: 0.45 });
  for (const x of [-0.54, 0.55]) put(0.27 + 0.03 * r(), 0.332, 0.37, x, 0.166, -0.012, dark, { bevel: 0.012, cuts: 0.006, chip: 0, tone: 0.5, even: 0.3 }, (r() - 0.5) * 0.08);
  return g;
}

export function build({ seed = 1 } = {}) {
  if (CUT) return cutBench(seed);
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
