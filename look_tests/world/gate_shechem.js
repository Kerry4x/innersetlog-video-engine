import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Shechem town gate',
  role: 'stands on',
  size: [9, 5, 6],
  source: 'DIG: older gate and wall remains at Tell Balata (production/rehoboam/WORLD.md). GUESS: the dimensions, lintel, stonework and repairs shown here.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const gate = new THREE.Group();
  const random = seeded(seed);
  const stones = new Map();
  const stoneGeometry = new RoundedBoxGeometry(1, 1, 1, 1, 0.10);

  function stone(material, x, y, z, width, height, depth, angle = 0) {
    if (!stones.has(material)) stones.set(material, []);
    const block = new THREE.Object3D();
    block.position.set(x, y, z);
    block.scale.set(width, height, depth);
    block.rotation.y = angle;
    block.updateMatrix();
    stones.get(material).push(block.matrix);
  }

  function core(x, y, z, width, height, depth) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      mat('limestone_dark'),
    );
    mesh.position.set(x, y, z);
    gate.add(mesh);
  }

  // Each face is dressed with stones set into a recessed masonry core.
  function dressFace(x, z, angle, length, top, patches) {
    const courses = Math.round(top / 0.53);
    const rise = top / courses;
    for (let row = 0; row < courses; row++) {
      const count = Math.max(1, Math.round(length / 0.75) + row % 2);
      const edges = [0];
      for (let j = 1; j < count; j++) {
        edges.push((j + (random() - 0.5) * 0.56) * length / count);
      }
      edges.push(length);

      function setBlock(left, right, bottom, height, material) {
        const along = (left + right - length) / 2;
        const depth = 0.22 + 0.025 * random();
        stone(
          material,
          x + Math.cos(angle) * along - Math.sin(angle) * depth / 2,
          bottom + height / 2,
          z - Math.sin(angle) * along - Math.cos(angle) * depth / 2,
          right - left, height, depth, angle,
        );
      }

      for (let col = 0; col < count; col++) {
        const left = edges[col] + 0.014;
        const right = edges[col + 1] - 0.014;
        const bottom = row * rise + (row === 0 ? 0 : 0.011);
        const height = (row + 1) * rise - bottom - 0.011;
        if (patches.some(([r, c]) => row === r && col === c)) {
          const split = left + (right - left) * (0.42 + random() * 0.16);
          setBlock(left, split - 0.010, bottom, height, 'fieldstone');
          setBlock(split + 0.010, right, bottom, height * 0.46, 'limestone_dark');
          setBlock(split + 0.010, right, bottom + height * 0.51, height * 0.49, 'limestone');
        } else {
          const tone = random();
          setBlock(left, right, bottom, height,
            tone < 0.16 ? 'limestone_dark' : tone < 0.36 ? 'fieldstone' : 'limestone');
        }
      }
    }
  }

  function pier(x, z, width, depth, height, frontPatches, sidePatches) {
    const cap = 0.24;
    const top = height - cap;
    core(x, top / 2, z, width - 0.24, top, depth - 0.24);
    dressFace(x, z + depth / 2, 0, width - 0.48, top, frontPatches);
    dressFace(x, z - depth / 2, Math.PI, width - 0.48, top, []);
    dressFace(x + width / 2, z, Math.PI / 2, depth, top, sidePatches);
    dressFace(x - width / 2, z, -Math.PI / 2, depth, top, []);
    for (let i = 0; i < 3; i++) {
      stone('limestone', x, height - cap / 2, z + (i - 1) * depth / 3,
        width, cap, depth / 3);
    }
  }

  pier(-3, 1.5, 3, 3, 5, [[1, 2], [2, 2], [2, 3]], [[2, 2]]);
  pier(3, 1.5, 3, 3, 5, [[4, 0], [5, 0]], [[1, 1], [2, 1]]);

  // Lower passage walls extend behind the two square towers.
  pier(-2.025, -1.5, 1.05, 3, 4.55, [[3, 0]], [[1, 0], [2, 0]]);
  pier(2.025, -1.5, 1.05, 3, 4.55, [], []);

  // Lintels sit at y = 4. The jamb faces bound the clear opening at x = ±1.5.
  for (let i = 0; i < 6; i++) {
    const material = i === 0 || i === 5 ? 'ashlar' : 'limestone';
    stone(material, 0, 4.225, i - 2.5, 3, 0.45, 1);
  }

  for (const [material, matrices] of stones) {
    const blocks = new THREE.InstancedMesh(stoneGeometry, mat(material), matrices.length);
    matrices.forEach((matrix, i) => blocks.setMatrixAt(i, matrix));
    gate.add(blocks);
  }
  return gate;
}
