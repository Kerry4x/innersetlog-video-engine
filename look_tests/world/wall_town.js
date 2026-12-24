import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Shechem town wall bay',
  role: 'stands on',
  size: [4, 4.5, 1.08],
  source: 'DIG: wall remains at Tell Balata (production/rehoboam/WORLD.md). GUESS: this course pattern, scale and wall profile.',
  by: 'codex',
};

export function build({ seed = 1, left = true, right = true } = {}) {
  const wall = new THREE.Group();
  const random = seeded(seed);
  const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.09);
  const batches = new Map();
  const transform = new THREE.Object3D();

  function addStone(geometry, x, y, width, height, depth, material) {
    if (!batches.has(geometry)) batches.set(geometry, new Map());
    const byMaterial = batches.get(geometry);
    if (!byMaterial.has(material)) byMaterial.set(material, []);
    transform.position.set(x, y, 0);
    transform.scale.set(width, height, depth);
    transform.updateMatrix();
    byMaterial.get(material).push(transform.matrix.clone());
  }

  // The two mating halves retain the bevel on their exposed end. At the
  // module boundary they share a flat face and read as one long stone.
  function joinedHalf(openLeft) {
    const geo = rounded.clone();
    const positions = geo.attributes.position;
    const uv = geo.attributes.uv;
    const normals = geo.attributes.normal;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      if ((openLeft && x < 0) || (!openLeft && x > 0)) {
        positions.setXYZ(i, openLeft ? -0.5 : 0.5, positions.getY(i), positions.getZ(i));
        if (Math.abs(normals.getX(i)) < 0.5 && Math.abs(normals.getZ(i)) > 0.5) {
          uv.setX(i, 0.5);
        }
      } else {
        const half = openLeft ? 2 * x - 0.5 : 2 * x + 0.5;
        positions.setX(i, half);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }

  const leftHalf = joinedHalf(true);
  const rightHalf = joinedHalf(false);
  const courses = [0, 0.69, 1.37, 2.02, 2.50, 2.98, 3.46, 3.93, 4.29, 4.50];
  const core = new THREE.Mesh(new THREE.BoxGeometry(3.97, 4.29, 0.85), mat('limestone_dark'));
  core.position.y = 4.29 / 2;
  wall.add(core);

  for (let row = 0; row < courses.length - 1; row++) {
    const base = row < 3;
    const cap = row === courses.length - 2;
    const depth = cap ? 1.08 : base ? 1.04 : 0.99;
    const edges = base
      ? [-2, -1.1, 0, 1.12, 2]
      : [-2, -1.35, -0.65, 0, 0.65, 1.35, 2];
    const joined = row % 2 === 1;
    if (joined) {
      for (let i = 1; i < edges.length - 1; i++) edges[i] -= 0.25;
    }
    for (let i = 2; i < edges.length - 2; i++) {
      edges[i] += (random() - 0.5) * 0.24;
    }

    for (let i = 1; i < edges.length; i++) {
      const joinsLeft = left && joined && i === 1;
      const joinsRight = right && joined && i === edges.length - 1;
      const a = edges[i - 1] + (joinsLeft ? 0 : 0.013);
      const b = edges[i] - (joinsRight ? 0 : 0.013);
      const lo = courses[row] + (row === 0 || cap ? 0 : 0.009);
      const hi = courses[row + 1] - (cap ? 0 : 0.009);
      const material = joinsLeft || joinsRight || random() > 0.13 ? 'limestone' : 'ashlar';
      const geometry = joinsLeft ? leftHalf : joinsRight ? rightHalf : rounded;
      addStone(geometry, (a + b) / 2, (lo + hi) / 2, b - a, hi - lo, depth, material);
    }
  }

  for (const [geometry, byMaterial] of batches) {
    for (const [material, matrices] of byMaterial) {
      const stones = new THREE.InstancedMesh(geometry, mat(material), matrices.length);
      matrices.forEach((matrix, i) => stones.setMatrixAt(i, matrix));
      wall.add(stones);
    }
  }
  return wall;
}
