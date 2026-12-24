import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Shechem town gate',
  role: 'stands on',
  size: [9, 6.8, 6],
  source: 'DIG: older gate and wall remains at Tell Balata (production/rehoboam/WORLD.md). GUESS: the dimensions, roof, stonework and repairs shown here.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const gate = new THREE.Group();
  const random = seeded(seed);
  const stones = new Map();
  const geometry = {
    masonry: new RoundedBoxGeometry(1, 1, 1, 1, 0.10),
    worn: new RoundedBoxGeometry(1, 1, 1, 1, 0.23),
  };

  function stone(material, x, y, z, width, height, depth, angle = 0, shape = 'masonry') {
    const key = material + '/' + shape;
    if (!stones.has(key)) stones.set(key, []);
    const block = new THREE.Object3D();
    block.position.set(x, y, z);
    block.scale.set(width, height, depth);
    block.rotation.y = angle;
    block.updateMatrix();
    stones.get(key).push(block.matrix);
  }

  function core(x, y, z, width, height, depth, material = 'limestone_dark') {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      mat(material),
    );
    mesh.position.set(x, y, z);
    gate.add(mesh);
  }

  // Faces share course heights so the recessed joints turn the corners.
  function dressFace(x, z, angle, length, top, patches, wornEnd) {
    const footing = 2.02;
    const upperCourses = Math.round((top - footing) / 0.52);
    for (let row = 0; row < 3 + upperCourses; row++) {
      const baseCourse = row < 3;
      const rise = baseCourse ? footing / 3 : (top - footing) / upperCourses;
      const base = baseCourse ? row * rise : footing + (row - 3) * rise;
      const stoneWidth = baseCourse ? 1.12 : 0.79;
      const count = Math.max(1, Math.round(length / stoneWidth + (row % 2) * 0.46));
      const edges = [0];
      for (let j = 1; j < count; j++) {
        edges.push((j + (random() - 0.5) * 0.52) * length / count);
      }
      edges.push(length);

      function setBlock(left, right, bottom, height, material, shape = 'masonry') {
        const along = (left + right - length) / 2;
        const depth = 0.22 + 0.025 * random();
        stone(
          material,
          x + Math.cos(angle) * along - Math.sin(angle) * depth / 2,
          bottom + height / 2,
          z - Math.sin(angle) * along - Math.cos(angle) * depth / 2,
          right - left, height, depth, angle, shape,
        );
      }

      for (let col = 0; col < count; col++) {
        const left = edges[col] + 0.014;
        const right = edges[col + 1] - 0.014;
        const bottom = base + (row === 0 ? 0 : 0.011);
        const height = base + rise - bottom - 0.011;
        if (patches.some(([r, c]) => row === r && col === c)) {
          const split = left + (right - left) * (0.42 + random() * 0.16);
          setBlock(left, split - 0.010, bottom, height, 'fieldstone');
          setBlock(split + 0.010, right, bottom, height * 0.46, 'limestone_dark');
          setBlock(split + 0.010, right, bottom + height * 0.51, height * 0.49, 'limestone');
        } else {
          const tone = random() < 0.15 ? 'ashlar' : 'limestone';
          const worn = baseCourse && (wornEnd === 'left' && col === 0
            || wornEnd === 'right' && col === count - 1);
          setBlock(left, right, bottom, height, tone, worn ? 'worn' : 'masonry');
        }
      }
    }
  }

  function pier(x, z, width, depth, height, frontPatches, rearPatches) {
    const top = height - 0.16;
    const inner = x < 0 ? 'right' : 'left';
    core(x, top / 2, z, width - 0.24, top, depth - 0.24);
    dressFace(x, z + depth / 2, 0, width - 0.48, top, frontPatches);
    dressFace(x, z - depth / 2, Math.PI, width - 0.48, top, rearPatches);
    dressFace(x + width / 2, z, Math.PI / 2, depth, top, [], inner === 'right' ? 'left' : undefined);
    dressFace(x - width / 2, z, -Math.PI / 2, depth, top, [], inner === 'left' ? 'right' : undefined);
    stone('limestone', x, height - 0.08, z, width, 0.16, depth);
  }

  function parapet(x, missing) {
    const course = 0.31;
    for (let row = 0; row < 2; row++) {
      const y = 6.18 + course * (row + 0.5);
      for (let edge = 0; edge < 4; edge++) {
        const angle = edge * Math.PI / 2;
        const alongX = Math.cos(angle);
        const alongZ = -Math.sin(angle);
        // Each side owns one corner. The top course has broken stretches.
        for (let i = 0; i < 4; i++) {
          if (row === 1 && missing[edge].includes(i)) continue;
          const along = -1.07 + 0.655 * i;
          const inset = 1.30;
          stone('limestone', x + alongX * along + Math.sin(angle) * inset, y,
            1.5 + alongZ * along + Math.cos(angle) * inset,
            0.638, course, 0.40, angle);
        }
      }
    }
  }

  pier(-3, 1.5, 3, 3, 6.18, [[0, 1], [1, 1], [2, 1], [2, 2]], []);
  pier(3, 1.5, 3, 3, 6.18, [[3, 0], [3, 1], [4, 0], [5, 0]], []);
  parapet(-3, [[1, 2], [3], [0], [2, 3]]);
  parapet(3, [[1], [0, 1], [2], [3]]);

  // Lower passage walls extend behind the two square towers.
  pier(-2.025, -1.5, 1.05, 3, 4.55, [], [[1, 0], [2, 0]]);
  pier(2.025, -1.5, 1.05, 3, 4.55, [], []);

  // Five square joists bear 0.45 m into each wall and keep 4 m of headroom.
  for (let i = 0; i < 5; i++) {
    stone('cedar_dark', 0, 4.2, (i - 2) * 1.175, 3.90, 0.40, 0.40);
  }

  // Flat stones sit on the joists. The packed roof surface is recessed at the ends.
  const deckJoints = [-2.70, -2.35, -1.175, 0, 1.175, 2.35, 2.70];
  for (let i = 1; i < deckJoints.length; i++) {
    const near = deckJoints[i - 1];
    const far = deckJoints[i];
    for (const x of [-0.85, 0.85]) {
      stone('limestone', x, 4.465, (near + far) / 2, 1.70, 0.13, far - near);
    }
  }
  // Packed earth meets both jambs, with an irregular lip and a crown
  // that sheds water toward the ends of the deck.
  const nx = 10;
  const nz = 14;
  const stride = nx + 1;
  const count = stride * (nz + 1);
  const soil = [];
  const uv = [];
  const faces = [];
  for (const top of [true, false]) {
    for (let iz = 0; iz <= nz; iz++) {
      const v = iz / nz;
      for (let ix = 0; ix <= nx; ix++) {
        const u = ix / nx;
        const x = (2 * u - 1) * (1.54 + 0.035 * Math.cos(15 * v));
        const front = 2.59 + 0.06 * Math.sin(19 * u) + 0.033 * Math.cos(31 * u);
        const back = -2.59 + 0.045 * Math.sin(18 * u + 1);
        const z = THREE.MathUtils.lerp(back, front, v);
        const swell = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
        const y = top ? 4.565 + 0.077 * swell + 0.011 * Math.cos(13 * u + 17 * v) : 4.519;
        soil.push(x, y, z);
        uv.push(u, v);
      }
    }
  }
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * stride + ix;
      const b = a + count;
      faces.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
      faces.push(b, b + 1, b + stride, b + 1, b + stride + 1, b + stride);
    }
  }
  const rim = [];
  for (let i = 0; i < nx; i++) rim.push(i);
  for (let i = 0; i < nz; i++) rim.push(i * stride + nx);
  for (let i = nx; i > 0; i--) rim.push(nz * stride + i);
  for (let i = nz; i > 0; i--) rim.push(i * stride);
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % rim.length];
    faces.push(count + a, a, b, count + a, b, count + b);
  });
  const packed = new THREE.BufferGeometry();
  packed.setAttribute('position', new THREE.Float32BufferAttribute(soil, 3));
  packed.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  packed.setIndex(faces);
  packed.computeVertexNormals();
  gate.add(new THREE.Mesh(packed, mat('earth', { repeat: [1.8, 2.5] })));

  for (const [key, matrices] of stones) {
    const [material, shape] = key.split('/');
    const blocks = new THREE.InstancedMesh(geometry[shape], mat(material), matrices.length);
    matrices.forEach((matrix, i) => blocks.setMatrixAt(i, matrix));
    gate.add(blocks);
  }
  return gate;
}
