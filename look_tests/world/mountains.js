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

function ridge({ x, height, shoulders, gullies, phase, material, haze, plain, stone }) {
  const positions = [];
  const uv = [];
  const colours = [];
  const colour = new THREE.Color();
  const indices = [];
  for (let row = 0; row <= rows; row++) {
    const across = row / rows;
    const localZ = (2 * across - 1) * halfDepth;
    for (let col = 0; col <= columns; col++) {
      const along = col / columns;
      const edgeFray = 1 - THREE.MathUtils.smoothstep(Math.min(along, 1 - along), 0.02, 0.28);
      const side = Math.sin(8 * across + phase) + 0.34 * Math.sin(21 * across - phase);
      const localX = (2 * along - 1) * halfWidth + 3.2 * edgeFray * side;
      const toe = 0.025 + 0.021 * Math.sin(along * 17 + phase) + 0.013 * Math.cos(along * 31);
      const apron = THREE.MathUtils.smoothstep(Math.min(across, 1 - across), toe, toe + 0.26);
      const endFade = THREE.MathUtils.smoothstep(Math.min(along, 1 - along), 0.01, 0.19);
      const crest = shoulders.reduce((sum, [centre, width, rise]) => {
        const d = (along - centre) / width;
        return sum + rise * Math.exp(-d * d);
      }, 0);
      const drift = 0.04 * Math.sin(along * 9 + phase);
      const nearDepth = 0.71 + drift;
      const farDepth = 0.31 - drift;
      const near = 1 - THREE.MathUtils.smoothstep(Math.abs(across - nearDepth), 0, 0.27);
      const far = 1 - THREE.MathUtils.smoothstep(Math.abs(across - farDepth), 0, 0.26);
      const channels = gullies.reduce((sum, centre, i) => {
        const cut = across - nearDepth;
        const branch = Math.sin(cut * (10 + i) + phase) * (0.018 + 0.025 * Math.abs(cut));
        const width = 0.025 + 0.022 * Math.sin(across * 5 + i) ** 2;
        const d = (along - centre - 0.11 * cut - branch) / width;
        const fade = THREE.MathUtils.smoothstep(across, 0.44 + i * 0.042, 0.70 + i * 0.036);
        const split = Math.exp(-((d + 0.71 + 3.3 * cut) ** 2)) * fade * 0.43;
        return sum + fade * Math.exp(-d * d) + split;
      }, 0);
      const terracePhase = across * 29 + 2.7 * Math.sin(along * 7 + phase);
      const terraces = THREE.MathUtils.smoothstep(Math.cos(terracePhase), 0.67, 0.96);
      const bareRock = terraces * THREE.MathUtils.smoothstep(Math.sin(14 * along + 4.6 * across), -0.35, 0.75);
      const nearHeight = height * ((0.26 + crest) * near - 0.17 * channels * near * (1 - 0.6 * near));
      const farHeight = 14 * (0.34 + 0.83 * crest) * far;
      const shelf = bareRock * 0.65 * near * (1 - near * 0.60);
      const y = endFade * apron * Math.min(13.94,
        Math.max(nearHeight, farHeight) + 0.18 * Math.min(nearHeight, farHeight) + shelf);
      positions.push(x + localX, y, localZ);
      colour.copy(material.color).lerp(haze, THREE.MathUtils.smoothstep(far, 0.1, 0.75));
      colour.lerp(stone, bareRock * 0.64 * near * THREE.MathUtils.smoothstep(y, 1.2, 4));
      colour.lerp(plain, 1 - THREE.MathUtils.smoothstep(y, 0.16, 3.2));
      colours.push(colour.r / material.color.r, colour.g / material.color.g, colour.b / material.color.b);
      uv.push(along, across);
      if (row < rows && col < columns) {
        const a = row * stride + col;
        indices.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
      }
    }
  }

  // The underside shares the toe vertices. Omit zero-thickness cells
  // where the apron lies flat, so a closed shell can meet the plain at y=0.
  const surface = indices.splice(0);
  const underside = new Map();
  function atGround(i) {
    if (positions[i * 3 + 1] === 0) return i;
    if (!underside.has(i)) {
      underside.set(i, positions.length / 3);
      positions.push(positions[i * 3], 0, positions[i * 3 + 2]);
      uv.push(uv[i * 2], uv[i * 2 + 1]);
      colours.push(plain.r / material.color.r, plain.g / material.color.g, plain.b / material.color.b);
    }
    return underside.get(i);
  }
  for (let i = 0; i < surface.length; i += 3) {
    const [a, b, c] = surface.slice(i, i + 3);
    const flat = atGround(a) === a && atGround(b) === b && atGround(c) === c;
    if (!flat) indices.push(a, b, c, atGround(a), atGround(c), atGround(b));
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  const vertices = geometry.attributes.position;
  const west = new THREE.Vector3(), east = new THREE.Vector3();
  const fore = new THREE.Vector3(), aft = new THREE.Vector3();
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns; col++) {
      west.fromBufferAttribute(vertices, row * stride + Math.max(0, col - 1));
      east.fromBufferAttribute(vertices, row * stride + Math.min(columns, col + 1));
      fore.fromBufferAttribute(vertices, Math.max(0, row - 1) * stride + col);
      aft.fromBufferAttribute(vertices, Math.min(rows, row + 1) * stride + col);
      const normal = aft.sub(fore).cross(east.sub(west)).normalize();
      normals.setXYZ(row * stride + col, normal.x, normal.y, normal.z);
    }
  }
  return new THREE.Mesh(geometry, material);
}

export function build({ seed = 1 } = {}) {
  const random = seeded(seed);
  const mountains = new THREE.Group();
  const moss = mat('hill_near', { repeat: [3, 2] }).clone();
  moss.vertexColors = true;
  const haze = moss.color.clone().lerp(mat('hill_far').color, 0.5);
  const plain = mat('earth').color.clone().lerp(mat('earth_dark').color, 0.50);
  const slopes = [
    { name: 'Gerizim', x: -55, height: 11, shoulders: [[0.22, 0.15, 0.50], [0.47, 0.13, 0.79], [0.71, 0.11, 0.46]], gullies: [0.27, 0.48, 0.64, 0.79] },
    { name: 'Ebal', x: 55, height: 13.2, shoulders: [[0.23, 0.12, 0.45], [0.42, 0.12, 0.61], [0.60, 0.12, 0.78]], gullies: [0.22, 0.41, 0.58, 0.72] },
  ];
  for (const slope of slopes) {
    const terrain = ridge({ ...slope, phase: random() * Math.PI * 2, material: moss, haze, plain, stone: mat('limestone').color });
    terrain.name = slope.name;
    mountains.add(terrain);
  }
  return mountains;
}
