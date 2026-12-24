import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Gerizim and Ebal backdrops',
  role: 'stands on',
  size: [200, 14, 80],
  source: 'DIG: Shechem (Tell Balata) lies in the pass between Mount Gerizim and Mount Ebal (production/rehoboam/WORLD.md). GUESS: compressed slopes and silhouettes for the set.',
  by: 'codex',
};

const columns = 64;
const rows = 44;
const halfWidth = 45;
const halfDepth = 40;
const stride = columns + 1;

function ridge({ x, height, shoulders, gullies, phase, material, haze, plain }) {
  const positions = [];
  const uv = [];
  const colours = [];
  const colour = new THREE.Color();
  const indices = [];
  const rim = [];
  for (let row = 0; row <= rows; row++) {
    const across = row / rows;
    const localZ = (2 * across - 1) * halfDepth;
    const apron = THREE.MathUtils.smoothstep(Math.min(across, 1 - across), 0, 0.15);
    for (let col = 0; col <= columns; col++) {
      const along = col / columns;
      const localX = (2 * along - 1) * halfWidth;
      const endFade = THREE.MathUtils.smoothstep(Math.min(along, 1 - along), 0, 0.15);
      const crest = shoulders.reduce((sum, [centre, width, rise]) => {
        const d = (along - centre) / width;
        return sum + rise * Math.exp(-d * d);
      }, 0);
      const drift = 0.04 * Math.sin(along * 9 + phase);
      const nearDepth = 0.71 + drift;
      const farDepth = 0.31 - drift;
      const near = 1 - THREE.MathUtils.smoothstep(Math.abs(across - nearDepth), 0, 0.27);
      const far = 1 - THREE.MathUtils.smoothstep(Math.abs(across - farDepth), 0, 0.26);
      const channels = gullies.reduce((sum, centre) => {
        const d = (along - centre - 0.065 * (across - nearDepth)) / 0.034;
        return sum + Math.exp(-d * d);
      }, 0);
      const nearHeight = height * ((0.26 + crest) * near - 0.17 * channels * near * (1 - 0.6 * near));
      const farHeight = 14 * (0.34 + 0.83 * crest) * far;
      const y = endFade * apron * Math.min(13.94, Math.max(nearHeight, farHeight) + 0.18 * Math.min(nearHeight, farHeight));
      positions.push(x + localX, 0.06 + y, localZ);
      colour.copy(material.color).lerp(haze, THREE.MathUtils.smoothstep(far, 0.1, 0.75));
      colour.lerp(plain, 1 - THREE.MathUtils.smoothstep(y, 0.08, 2.6));
      colours.push(colour.r / material.color.r, colour.g / material.color.g, colour.b / material.color.b);
      uv.push(along, across);
      if (row < rows && col < columns) {
        const a = row * stride + col;
        indices.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
      }
      if (row === 0) rim.push(row * stride + col);
    }
  }

  for (let row = 1; row <= rows; row++) rim.push(row * stride + columns);
  for (let col = columns - 1; col >= 0; col--) rim.push(rows * stride + col);
  for (let row = rows - 1; row > 0; row--) rim.push(row * stride);

  // Join the flat apron to the underside so every ridge is closed.
  const bottom = positions.length / 3;
  positions.push(x, 0, 0);
  uv.push(0.5, 0.5);
  colours.push(plain.r / material.color.r, plain.g / material.color.g, plain.b / material.color.b);
  rim.forEach((point, i) => {
    positions.push(positions[point * 3], 0, positions[point * 3 + 2]);
    uv.push(uv[point * 2], uv[point * 2 + 1]);
    colours.push(plain.r / material.color.r, plain.g / material.color.g, plain.b / material.color.b);
    const j = (i + 1) % rim.length;
    const a = bottom + 1 + i;
    const b = bottom + 1 + j;
    indices.push(bottom, a, b, a, rim[i], rim[j], a, rim[j], b);
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

export function build({ seed = 1 } = {}) {
  const random = seeded(seed);
  const mountains = new THREE.Group();
  const moss = mat('hill_near', { repeat: [3, 2] }).clone();
  moss.vertexColors = true;
  const haze = moss.color.clone().lerp(mat('hill_far').color, 0.5);
  const plain = mat('earth').color.clone().lerp(mat('limestone').color, 0.3);
  const slopes = [
    { name: 'Gerizim', x: -55, height: 11, shoulders: [[0.22, 0.15, 0.50], [0.47, 0.13, 0.79], [0.71, 0.11, 0.46]], gullies: [0.27, 0.48, 0.64, 0.79] },
    { name: 'Ebal', x: 55, height: 13.2, shoulders: [[0.23, 0.12, 0.45], [0.42, 0.12, 0.61], [0.60, 0.12, 0.78]], gullies: [0.22, 0.41, 0.58, 0.72] },
  ];
  for (const slope of slopes) {
    const terrain = ridge({ ...slope, phase: random() * Math.PI * 2, material: moss, haze, plain });
    terrain.name = slope.name;
    mountains.add(terrain);
  }
  return mountains;
}
