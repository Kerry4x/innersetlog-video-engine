import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { box } from './room_parts.js';
import { enamel } from './kitchen_finish.js';
import { seeded } from './materials.js';

export const SPEC = {
  name: 'Hand-glazed kitchen backsplash', role: 'stands on', size: [5.30, 0.59, 0.026],
  source: 'GUESS: small cream and celadon tiles laid across the work wall.', by: 'codex',
};

export function build({ width = 5.30, height = 0.59, seed = 1 } = {}) {
  const wall = new THREE.Group();
  const rows = Math.round(height / 0.074);
  const columns = Math.round(width / 0.093);
  const h = height / rows;
  const w = width / columns;
  const random = seeded(seed);
  const grout = enamel('lime grout', '#d1be9e', 0.91);
  box(wall, width, height, 0.018, grout, 0, height / 2, -0.009, 0.001);
  const glaze = Array.from({ length: 12 }, (_, i) => {
    const tint = new THREE.Color('#b6b6a1').offsetHSL((i % 3 - 1) * 0.019, 0.024, (i / 11 - 0.5) * 0.10);
    return enamel('celadon glaze', tint, 0.22, { clearcoat: 0.62, clearcoatRoughness: 0.25 });
  });
  const regular = new RoundedBoxGeometry(w - 0.0035, h - 0.0035, 0.010, 1, 0.0015);
  const half = new RoundedBoxGeometry(w / 2 - 0.0035, h - 0.0035, 0.010, 1, 0.0015);
  for (let row = 0; row < rows; row++) {
    const staggered = row % 2 === 1;
    const count = columns + Number(staggered);
    for (let i = 0; i < count; i++) {
      const end = staggered && (i === 0 || i === count - 1);
      const x = staggered ? (end ? (i === 0 ? w / 4 : width - w / 4) : i * w) : (i + 0.5) * w;
      const tile = new THREE.Mesh(end ? half : regular, glaze[Math.floor(random() * glaze.length)]);
      tile.position.set(x - width / 2, (row + 0.5) * h, 0.003);
      tile.rotation.y = (random() - 0.5) * 0.023;
      wall.add(tile);
    }
  }
  return wall;
}
