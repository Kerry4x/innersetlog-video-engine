import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { build as jar } from './jar_clay.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'storage jars resting against a wall',
  role: 'stands on',
  size: [2.4, 1.16, 1.30],
  source: 'GUESS: household storage vessels braced together against a low masonry wall.',
  by: 'codex',
};

export function buildClosedJar({ h, clay = 'terracotta' }) {
  const pot = jar({ h });
  for (const part of pot.children) {
    const geometry = part.geometry;
    if (geometry.type === 'TubeGeometry') {
      const segments = geometry.parameters.radialSegments;
      const end = geometry.parameters.tubularSegments * (segments + 1);
      const indices = Array.from(geometry.index.array);
      for (let i = 1; i < segments - 1; i++) {
        indices.push(0, i, i + 1, end, end + i + 1, end + i);
      }
      geometry.setIndex(indices);
    }
    part.material = mat(clay);
  }
  return pot;
}

// Project the moving surface onto the support along the chosen axis.
// Seat against the first contact while leaving the visible surfaces whole.
function seatAgainst(moving, support, direction) {
  moving.updateMatrixWorld(true);
  support.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const vertex = new THREE.Vector3();
  const origin = new THREE.Vector3();
  let reach = Infinity;
  moving.traverse(part => {
    if (!part.isMesh) return;
    const p = part.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      vertex.fromBufferAttribute(p, i).applyMatrix4(part.matrixWorld);
      origin.copy(vertex).addScaledVector(direction, -1);
      ray.set(origin, direction);
      const [hit] = ray.intersectObject(support);
      if (hit) reach = Math.min(reach, hit.distance - 1);
    }
  });
  if (Number.isFinite(reach)) moving.position.addScaledVector(direction, reach);
}

export function build({ seed = 1 } = {}) {
  const display = new THREE.Group();
  const random = seeded(seed);
  const stone = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(2.36, 1.08, 0.33), mat('limestone_dark'));
  core.position.set(0, 0.54, -0.22);
  stone.add(core);
  for (let row = 0; row < 4; row++) {
    const bounds = row % 2 === 0 ? [-1.2, -0.60, 0.01, 0.59, 1.2] : [-1.2, -0.92, -0.29, 0.38, 0.88, 1.2];
    for (let i = 1; i < bounds.length; i++) {
      const a = bounds[i - 1];
      const b = bounds[i];
      const width = b - a - 0.012;
      const depth = 0.43 + 0.036 * random();
      const block = new THREE.Mesh(new RoundedBoxGeometry(width, 0.275, depth, 1, 0.031),
        mat(row === 3 && i === 2 ? 'ashlar' : 'limestone'));
      block.position.set((a + b) / 2, row * 0.285 + 0.1375, -0.22);
      stone.add(block);
    }
  }

  function vessel(h, x, z, pitch, roll, clay) {
    const pot = buildClosedJar({ h, clay });
    pot.rotation.set(pitch, 0.1 + random() * 0.28, roll);
    pot.updateMatrix();
    for (const part of pot.children) part.geometry.applyMatrix4(pot.matrix);
    pot.rotation.set(0, 0, 0);
    const box = new THREE.Box3().setFromObject(pot, true);
    pot.position.set(x, -box.min.y, z);
    return pot;
  }
  const againstWall = vessel(0.91, -0.43, 0.45, -0.22, 0.012, 'terracotta');
  seatAgainst(againstWall, stone, new THREE.Vector3(0, 0, -1));
  const againstJar = vessel(0.70, 0.24, againstWall.position.z + 0.06, 0.02, 0.24, 'terracotta_pale');
  seatAgainst(againstJar, againstWall, new THREE.Vector3(-1, 0, 0));
  const small = vessel(0.43, -0.80, 0.59, 0, 0, 'terracotta');
  const spare = vessel(0.53, 0.58, 0.35, 0, 0.03, 'terracotta_pale');
  display.add(stone, againstWall, againstJar, small, spare);
  return display;
}
