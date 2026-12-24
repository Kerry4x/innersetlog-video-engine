import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'flat-roofed town house',
  role: 'stands on',
  size: [6.61, 3.24, 5.52],
  source: 'GUESS: domestic wall, roof, and stair layout for the Shechem set.',
  by: 'codex',
};

export function build({ seed = 1, size = 'small' } = {}) {
  const house = new THREE.Group();
  const random = seeded(seed);
  const width = size === 'large' ? 7.2 : 5.6;
  const depth = size === 'large' ? 6.0 : 5.2;
  const wall = 0.38;
  const roofY = size === 'large' ? 3.02 : 2.84;
  const front = depth / 2;
  const half = width / 2;
  const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.06);
  const batch = new Map();
  const dummy = new THREE.Object3D();

  function block(material, x, y, z, w, h, d) {
    if (!batch.has(material)) batch.set(material, []);
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    batch.get(material).push(dummy.matrix.clone());
  }
  const slab = (material, x, z, w, d, low, high) => {
    block(material, x, (low + high) / 2, z, w, high - low, d);
  };

  slab('limestone_dark', 0, 0, width, depth, 0, 0.20);
  slab('mudbrick', -half + wall / 2, 0, wall, depth - 2 * wall, 0.20, roofY - 0.17);
  slab('mudbrick', half - wall / 2, 0, wall, depth - 2 * wall, 0.20, roofY - 0.17);
  slab('mudbrick', 0, -front + wall / 2, width, wall, 0.20, roofY - 0.17);

  // Split the facade into solid courses around the doorway and slit window.
  const holes = [
    { left: -1.44, right: -0.39, low: 0.20, high: 2.15 },
    { left: 0.61, right: 1.20, low: 1.47, high: 2.05 },
  ];
  const cuts = [0.20, 0.61, 1.47, 2.05, 2.15, roofY - 0.17];
  for (let i = 1; i < cuts.length; i++) {
    const low = cuts[i - 1];
    const high = cuts[i];
    const openings = holes.filter(hole => hole.low < high && hole.high > low);
    const edges = [-half, ...openings.flatMap(hole => [hole.left, hole.right]), half];
    for (let j = 0; j < edges.length; j += 2) {
      const a = edges[j];
      const b = edges[j + 1];
      slab(high <= 0.61 ? 'limestone' : 'plaster', (a + b) / 2, front - wall / 2, b - a, wall, low, high);
    }
  }
  slab('limestone', -0.92, front - 0.02, 1.24, 0.44, 0, 0.12);
  slab('cedar_dark', -0.915, front - wall / 2, 1.29, 0.43, 2.15, 2.31);
  slab('limestone', 0.905, front - wall / 2, 0.74, 0.43, 1.40, 1.47);

  slab('earth', 0, 0, width, depth, roofY - 0.18, roofY);
  for (let i = 0; i < Math.floor(width / 0.65); i++) {
    const x = -half + 0.42 + i * 0.65;
    const end = 0.20 + random() * 0.12;
    block('cedar_dark', x, roofY - 0.20, end / 2, 0.15, 0.17, depth + end);
  }
  slab('mudbrick', 0, front - 0.14, width, 0.28, roofY, roofY + 0.40);
  slab('mudbrick', 0, -front + 0.14, width, 0.28, roofY, roofY + 0.40);
  slab('mudbrick', -half + 0.14, 0, 0.28, depth - 0.54, roofY, roofY + 0.40);
  slab('mudbrick', half - 0.14, 0.54, 0.28, depth - 1.62, roofY, roofY + 0.40);

  const stairX = half + 0.49;
  const count = Math.ceil(roofY / 0.18);
  const landing = -front + 0.87;
  const tread = (depth - 1.1) / count;
  for (let i = 0; i < count; i++) {
    const z = landing + (count - i - 0.5) * tread;
    const high = roofY * (i + 1) / count;
    slab(i < 3 ? 'limestone' : 'limestone_dark', stairX, z, 1.03, tread + 0.006, 0, high);
  }
  slab('limestone_dark', stairX, landing - 0.43, 1.03, 0.86, 0, roofY);

  for (const [material, matrices] of batch) {
    const blocks = new THREE.InstancedMesh(rounded, mat(material), matrices.length);
    matrices.forEach((matrix, i) => blocks.setMatrixAt(i, matrix));
    house.add(blocks);
  }
  house.position.x = -0.50;
  return new THREE.Group().add(house);
}
