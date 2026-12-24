import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Gerizim and Ebal backdrops',
  role: 'stands on',
  size: [130, 14, 34],
  source: 'DIG: Shechem (Tell Balata) lies in the pass between Mount Gerizim and Mount Ebal (production/rehoboam/WORLD.md). GUESS: compressed slopes and silhouettes for the set.',
  by: 'codex',
};

const sides = 96;
const rings = 20;
const tau = Math.PI * 2;

function makeRidge({ centre, width, depth, height, lean, phase, material }) {
  const positions = [];
  const indices = [];

  for (let ring = 0; ring < rings; ring++) {
    const radius = 1 - ring / rings;
    const profile = Math.pow(1 - radius * radius, 1.45);
    for (let side = 0; side < sides; side++) {
      const angle = side * tau / sides;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const outline = 0.94 + 0.035 * Math.cos(3 * angle + phase)
        + 0.025 * Math.sin(5 * angle + phase);
      const spurs = Math.sin(3 * angle + 4 * radius + phase)
        + 0.35 * Math.sin(7 * angle - 2 * radius + phase);
      const shoulder = Math.pow(Math.max(0, Math.cos(2 * angle + phase)), 2);
      const relief = radius * radius * profile * (0.32 * spurs + 0.38 * shoulder);
      positions.push(
        centre + width * outline * radius * cos + lean * profile,
        height * Math.min(1, profile + relief),
        depth * outline * radius * sin - 2.2 * profile,
      );
    }
  }

  const peak = positions.length / 3;
  const bottom = peak + 1;
  positions.push(centre + lean, height, -2.2, centre, 0, 0);
  // Duplicate the floor rim so its downward normals do not crease the slopes.
  positions.push(...positions.slice(0, sides * 3));
  for (let side = 0; side < sides; side++) {
    const next = (side + 1) % sides;
    indices.push(bottom, bottom + 1 + side, bottom + 1 + next);
    for (let ring = 0; ring < rings - 1; ring++) {
      const a = ring * sides + side;
      const b = ring * sides + next;
      indices.push(a, a + sides, b, b, a + sides, b + sides);
    }
    const row = (rings - 1) * sides;
    indices.push(row + side, peak, row + next);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const uv = [];
  for (let i = 0; i < positions.length; i += 3) {
    uv.push(0.5 + (positions[i] - centre) / (2 * width), 0.5 + positions[i + 2] / (2 * depth));
  }
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return new THREE.Mesh(geometry, mat(material, { repeat: [4, 3] }));
}

export function build({ seed = 1 } = {}) {
  const random = seeded(seed);
  const mountains = new THREE.Group();
  const gerizim = makeRidge({
    centre: -36, width: 29, depth: 17, height: 11, lean: -6,
    phase: random() * tau, material: 'hill_near',
  });
  gerizim.name = 'Gerizim';

  const ebal = makeRidge({
    centre: 37, width: 30, depth: 16, height: 14, lean: 4,
    phase: random() * tau, material: 'hill_far',
  });
  ebal.name = 'Ebal';

  mountains.add(gerizim, ebal);
  const centre = new THREE.Box3().setFromObject(mountains).getCenter(new THREE.Vector3());
  for (const ridge of mountains.children) {
    ridge.position.set(-centre.x, 0, -centre.z);
  }
  return mountains;
}
