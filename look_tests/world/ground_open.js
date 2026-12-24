import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Shechem gathering ground',
  role: 'ground',
  size: [40, 0.25, 40],
  source: 'TEXT: the congregation gathered at Shechem (1 Kings 12:1–3). GUESS: the clearing, paths and scattered stones.',
  by: 'codex',
};

const edge = 20;
const grade = 0.16;

function pathCentre(z) {
  const distance = Math.max(0, Math.abs(z) - 3);
  return Math.sign(z) * 0.015 * distance * distance;
}

function pathWear(x, z) {
  const width = 1.22 + Math.max(0, Math.abs(z) - 3) * 0.09;
  const main = 1 - THREE.MathUtils.smoothstep(Math.abs(x - pathCentre(z)), width * 0.5, width);
  const forkDistance = Math.abs(x - pathCentre(z) + Math.max(0, z - 3) * 0.63);
  const fork = (1 - THREE.MathUtils.smoothstep(forkDistance, 0.40, 0.95))
    * THREE.MathUtils.smoothstep(z, 2, 9);
  return Math.max(main, fork * 0.72);
}

function elevation(x, z) {
  const wear = pathWear(x, z);
  const relief = 0.014 * Math.sin(x * 0.45) * Math.cos(z * 0.39)
    + 0.012 * Math.cos(x * 0.82 + z * 0.27);
  return grade + (1 - wear * 0.75) * relief - 0.030 * wear;
}

export function build({ seed = 1 } = {}) {
  const ground = new THREE.Group();
  const random = seeded(seed);
  const geometry = new THREE.PlaneGeometry(2 * edge, 2 * edge, 160, 160);
  geometry.rotateX(-Math.PI / 2);
  const vertices = geometry.attributes.position;
  const earth = mat('earth', { repeat: [5, 5] }).clone();
  const dark = mat('earth_dark').color;
  const colour = new THREE.Color();
  const vertexColours = [];

  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const z = vertices.getZ(i);
    vertices.setY(i, elevation(x, z));
    const variation = 0.11 * (1 + Math.sin(0.70 * x + 0.38 * z) * Math.cos(0.88 * z));
    const blend = (0.44 + variation) * (1 - 0.85 * pathWear(x, z));
    colour.copy(earth.color).lerp(dark, blend);
    vertexColours.push(colour.r / earth.color.r, colour.g / earth.color.g, colour.b / earth.color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(vertexColours, 3));
  geometry.computeVertexNormals();
  earth.vertexColors = true;
  ground.add(new THREE.Mesh(geometry, earth));

  // Close the ground mesh down to y = 0 along the four sides and underneath.
  const border = [];
  const indices = [];
  for (let i = 0; i <= 160; i++) {
    const t = -edge + i * 2 * edge / 160;
    for (const [side, x, z] of [[0, t, edge], [1, edge, -t], [2, -t, -edge], [3, -edge, t]]) {
      const start = border.length / 3;
      border.push(x, 0, z, x, elevation(x, z), z);
      if (i < 160) indices.push(start, start + 8, start + 1, start + 1, start + 8, start + 9);
    }
  }
  const sides = new THREE.BufferGeometry();
  sides.setAttribute('position', new THREE.Float32BufferAttribute(border, 3));
  sides.setIndex(indices);
  sides.computeVertexNormals();
  ground.add(new THREE.Mesh(sides, mat('earth')));
  const underside = new THREE.Mesh(new THREE.PlaneGeometry(2 * edge, 2 * edge), mat('earth_dark'));
  underside.rotation.x = Math.PI / 2;
  ground.add(underside);

  const pebble = new THREE.IcosahedronGeometry(1, 1);
  const stones = new Map([['fieldstone', []], ['limestone_dark', []]]);
  const transform = new THREE.Object3D();
  for (let i = 0; i < 210; i++) {
    const x = (random() - 0.5) * 39;
    const z = (random() - 0.5) * 39;
    if (pathWear(x, z) > 0.24 || (Math.abs(x) < 5.2 && Math.abs(z) < 3.6)) continue;
    const radius = 0.035 + random() * 0.11;
    transform.position.set(x, elevation(x, z) - 0.012, z);
    transform.scale.set(radius, radius * 0.46, radius * (0.56 + random() * 0.40));
    transform.rotation.y = random() * Math.PI;
    transform.updateMatrix();
    stones.get(random() < 0.44 ? 'fieldstone' : 'limestone_dark').push(transform.matrix.clone());
  }
  for (const [material, matrices] of stones) {
    const batch = new THREE.InstancedMesh(pebble, mat(material), matrices.length);
    matrices.forEach((matrix, i) => batch.setMatrixAt(i, matrix));
    ground.add(batch);
  }
  return ground;
}
