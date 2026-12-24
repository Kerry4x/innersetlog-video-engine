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
const sections = 160;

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

export function build({ seed = 1, pads = [], levelBorder = false, replacementRoad } = {}) {
  function roadBlend(x, z) {
    if (!replacementRoad || z > -3.5) return 0;
    return 1 - THREE.MathUtils.smoothstep(
      Math.abs(x - replacementRoad.centre(z)) - replacementRoad.halfWidth(z), 0.1, 1.4);
  }

  function surfaceY(x, z) {
    let fixed = levelBorder
      ? 1 - THREE.MathUtils.smoothstep(edge - Math.max(Math.abs(x), Math.abs(z)), 0, 2)
      : 0;
    for (const pad of pads) {
      const distance = Math.max(Math.abs(x - pad.x) - pad.halfX, Math.abs(z - pad.z) - pad.halfZ);
      fixed = Math.max(fixed, 1 - THREE.MathUtils.smoothstep(distance, 0, 0.65));
    }
    const base = replacementRoad && z < -3.5
      ? grade + 0.014 * Math.sin(x * 0.45) * Math.cos(z * 0.39) + 0.012 * Math.cos(x * 0.82 + z * 0.27)
      : elevation(x, z);
    return THREE.MathUtils.lerp(base, grade, Math.max(fixed, roadBlend(x, z)));
  }
  const ground = new THREE.Group();
  const random = seeded(seed);
  const surface = new THREE.PlaneGeometry(2 * edge, 2 * edge, sections, sections);
  surface.rotateX(-Math.PI / 2);
  const vertices = surface.attributes.position;
  const earth = mat('earth', { repeat: [5, 5] }).clone();
  const dark = mat('earth_dark').color;
  const colour = new THREE.Color();
  const vertexColours = [];

  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const z = vertices.getZ(i);
    vertices.setY(i, surfaceY(x, z));
    const variation = 0.11 * (1 + Math.sin(0.70 * x + 0.38 * z) * Math.cos(0.88 * z));
    const wear = replacementRoad && z < -3.5 ? 0 : pathWear(x, z);
    const original = (0.44 + variation) * (1 - 0.85 * wear);
    const edgeWeight = levelBorder
      ? 1 - THREE.MathUtils.smoothstep(edge - Math.max(Math.abs(x), Math.abs(z)), 0, 2.2)
      : 0;
    const blend = THREE.MathUtils.lerp(original, 0.50, edgeWeight);
    colour.copy(earth.color).lerp(dark, blend);
    vertexColours.push(colour.r / earth.color.r, colour.g / earth.color.g, colour.b / earth.color.b);
  }
  // Use the same perimeter samples for the top, sides and underside.
  const stride = sections + 1;
  const rim = [];
  for (let i = 0; i < sections; i++) rim.push(i);
  for (let i = 0; i < sections; i++) rim.push(i * stride + sections);
  for (let i = sections; i > 0; i--) rim.push(sections * stride + i);
  for (let i = sections; i > 0; i--) rim.push(i * stride);
  const positions = Array.from(vertices.array);
  const uv = Array.from(surface.attributes.uv.array);
  const triangles = Array.from(surface.index.array);
  const topCount = triangles.length;
  const bottom = vertices.count;
  positions.push(0, 0, 0);
  uv.push(0.5, 0.5);
  vertexColours.push(1, 1, 1);

  rim.forEach((point, i) => {
    const next = (i + 1) % rim.length;
    const a = bottom + 1 + i;
    const b = bottom + 1 + next;
    positions.push(vertices.getX(point), 0, vertices.getZ(point));
    uv.push(uv[point * 2], uv[point * 2 + 1]);
    vertexColours.push(...vertexColours.slice(point * 3, point * 3 + 3));
    const topA = bottom + 1 + rim.length + i;
    const topB = bottom + 1 + rim.length + next;
    triangles.push(bottom, a, b, a, topA, topB, a, topB, b);
  });
  rim.forEach(point => {
    positions.push(vertices.getX(point), vertices.getY(point), vertices.getZ(point));
    uv.push(uv[point * 2], uv[point * 2 + 1]);
    vertexColours.push(...vertexColours.slice(point * 3, point * 3 + 3));
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(vertexColours, 3));
  geometry.setIndex(triangles);
  geometry.addGroup(0, topCount, 0);
  geometry.addGroup(topCount, triangles.length - topCount, 1);
  geometry.computeVertexNormals();
  earth.vertexColors = true;
  ground.add(new THREE.Mesh(geometry, [earth, mat('earth_dark')]));

  const pebble = new THREE.IcosahedronGeometry(1, 1);
  const stones = new Map([['fieldstone', []], ['limestone_dark', []]]);
  const transform = new THREE.Object3D();
  for (let i = 0; i < 210; i++) {
    const x = (random() - 0.5) * 39;
    const z = (random() - 0.5) * 39;
    const wear = replacementRoad && z < -3.5 ? roadBlend(x, z) : pathWear(x, z);
    if (wear > 0.24 || (Math.abs(x) < 5.2 && Math.abs(z) < 3.6)) continue;
    if (pads.some(pad => Math.abs(x - pad.x) < pad.halfX + 0.18
      && Math.abs(z - pad.z) < pad.halfZ + 0.18)) continue;
    const radius = 0.035 + random() * 0.11;
    transform.position.set(x, surfaceY(x, z) - 0.012, z);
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
