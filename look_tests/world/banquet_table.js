import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { bowl, cup } from './hall_things.js';

export const SPEC = {
  name: 'low banquet tables with places',
  role: 'stands on',
  size: [8.4, 0.82, 2.9],
  source: 'TEXT: the feast prepared by Solomon (1 Kings 3:15) and the food of his table (1 Kings 10:5). GUESS: low dining tables, cushions and place settings.',
  by: 'codex',
};

function block(w, h, d, radius, material) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material);
}

function makeTable(group, x, length, top) {
  const cedar = mat('cedar');
  const frame = mat('cedar_dark');
  const breadth = 1.30;
  const boardCount = 4;
  for (let i = 0; i < boardCount; i++) {
    const board = block(length, 0.076, breadth / boardCount - 0.004, 0.014, cedar);
    board.position.set(x, top - 0.038, breadth * ((i + 0.5) / boardCount - 0.5));
    group.add(board);
  }
  for (const dx of [-length / 2 + 0.22, length / 2 - 0.22]) {
    for (const z of [-0.46, 0.46]) {
      const leg = block(0.116, top - 0.046, 0.116, 0.016, frame);
      leg.position.set(x + dx, (top - 0.046) / 2, z);
      group.add(leg);
    }
    const crossbar = block(0.109, 0.092, 1.041, 0.015, frame);
    crossbar.position.set(x + dx, top - 0.126, 0);
    group.add(crossbar);
  }
  for (const z of [-0.46, 0.46]) {
    const apron = block(length - 0.37, 0.093, 0.066, 0.015, frame);
    apron.position.set(x, top - 0.113, z);
    group.add(apron);
  }
}

function pillow(w, d, material, phase) {
  const geometry = new RoundedBoxGeometry(w, 0.152, d, 3, 0.056);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const y = p.getY(i);
    const slack = Math.exp(-((x / w * 2.4) ** 2 + (z / d * 2.4) ** 2));
    const fold = 0.010 * Math.sin(x * 34 + z * 11 + phase) * (1 - slack);
    const top = (y + 0.076) / 0.152;
    p.setY(i, y + top * (fold - 0.019 * slack));
  }
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

export function build({ seed = 1, seats = 6 } = {}) {
  if (![6, 12, 20].includes(seats)) throw new RangeError('Banquet seats must be 6, 12, or 20.');
  const meal = new THREE.Group();
  const random = seeded(seed);
  const top = 0.465;
  const perSide = seats / 2;
  const spacing = 0.81;
  const length = perSide * spacing;
  const modules = seats === 6 ? 1 : seats === 12 ? 2 : 3;

  for (let i = 0; i < modules; i++) {
    const part = new THREE.Group();
    const x = ((i + 0.5) / modules - 0.5) * length;
    makeTable(part, x, length / modules - 0.017, top);
    const pitcher = new THREE.Mesh(new THREE.LatheGeometry([
      [0, 0], [0.08, 0], [0.105, 0.024], [0.112, 0.107], [0.101, 0.168], [0.073, 0.216],
      [0.045, 0.247], [0.050, 0.277], [0.045, 0.294], [0.034, 0.287], [0.030, 0.235], [0, 0.215],
    ].map(point => new THREE.Vector2(...point)), 32), mat(i % 2 ? 'terracotta' : 'terracotta_pale'));
    pitcher.position.set(x - 0.39, top, 0.018);
    part.add(pitcher);
    const serving = bowl();
    serving.scale.setScalar(1.20);
    serving.position.set(x + 0.29, top, 0);
    part.add(serving);
    const figs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat('royal_purple'), 7);
    const dummy = new THREE.Object3D();
    for (let j = 0; j < figs.count; j++) {
      const radius = j === 0 ? 0 : 0.101;
      const angle = j * 2.399;
      dummy.position.set(serving.position.x + radius * Math.cos(angle), top + 0.100, radius * Math.sin(angle));
      dummy.scale.set(0.044, 0.054 + 0.007 * random(), 0.047);
      dummy.updateMatrix();
      figs.setMatrixAt(j, dummy.matrix);
    }
    part.add(figs);
    meal.add(part);
  }

  meal.userData.anchor = { tableHeight: top, seats: [] };
  for (const side of [-1, 1]) {
    for (let i = 0; i < perSide; i++) {
      const x = (i - (perSide - 1) / 2) * spacing;
      const colors = ['indigo', 'goat_hair', 'crimson', 'ochre'];
      const cushion = pillow(0.57, 0.60, mat(colors[(i + (side > 0 ? 1 : 0)) % colors.length]), random() * 7);
      cushion.position.set(x + 0.035 * (random() - 0.5), 0.076, side * (1.095 + 0.047 * random()));
      cushion.rotation.y = 0.15 * (random() - 0.5);
      meal.add(cushion);

      const dish = bowl(mat(i % 4 ? 'terracotta_pale' : 'terracotta'));
      dish.scale.setScalar(0.73);
      dish.position.set(x, top, side * 0.437);
      meal.add(dish);
      const drinking = cup();
      drinking.scale.setScalar(0.88);
      drinking.position.set(x + 0.197 * side, top, side * 0.32);
      meal.add(drinking);
      meal.userData.anchor.seats.push({ x: cushion.position.x, y: 0.13, z: cushion.position.z,
        yaw: side === 1 ? Math.PI : 0 });
    }
  }
  return meal;
}
