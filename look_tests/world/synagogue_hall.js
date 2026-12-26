import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'stone-bench synagogue hall',
  role: 'ground',
  size: [10.9, 4.25, 10.9],
  source: 'DIG: first-century synagogue at Magdala, Galilee, with stone benches. GUESS: this hall’s door, seating dimensions, columns and timber roof.',
  by: 'codex',
};

export function build({ seed = 1, roof = false } = {}) {
  const hall = new THREE.Group();
  const random = seeded(seed);
  const pale = mat('limestone');
  const dark = mat('limestone_dark');
  const basalt = mat('fieldstone').clone();
  basalt.color.lerp(mat('goat_hair').color, 0.31);
  const clay = mat('earth');
  const grade = 0.14;
  function block(w, h, d, x, y, z, material, edge = 0.028) {
    const object = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, edge), material);
    object.position.set(x, y, z);
    hall.add(object);
    return object;
  }

  block(10.8, grade, 10.8, 0, grade / 2, 0, clay, 0.033);
  const floor = new THREE.InstancedMesh(new RoundedBoxGeometry(0.92, 0.038, 0.92, 1, 0.012), pale, 100);
  const transform = new THREE.Matrix4();
  for (let i = 0; i < floor.count; i++) {
    const x = (i % 10 - 4.5) * 0.944;
    const z = (Math.floor(i / 10) - 4.5) * 0.944;
    floor.setMatrixAt(i, transform.makeTranslation(x, 0.157, z));
  }
  hall.add(floor);

  function wall(x0, z0, length, heading, wallHeight) {
    const dx = Math.cos(heading);
    const dz = -Math.sin(heading);
    const rows = Math.round(wallHeight / 0.42);
    for (let row = 0; row < rows; row++) {
      const count = Math.ceil(length / 0.96) + row % 2;
      const step = length / count;
      for (let i = 0; i < count; i++) {
        const along = (i + 0.5) * step - length / 2;
        const stone = block(step - 0.011, 0.422, 0.49 + 0.04 * random(),
          x0 + dx * along, grade + row * 0.414 + 0.21, z0 + dz * along,
          row === 0 ? basalt : random() < 0.17 ? dark : pale, 0.031);
        stone.rotation.y = heading;
      }
    }
  }
  wall(0, -4.97, 10.35, 0, 3.68);
  wall(-5.08, 0, 9.48, Math.PI / 2, 3.68);
  wall(5.08, 0, 9.48, Math.PI / 2, 3.68);
  for (const side of [-1, 1]) wall(side * 3.10, 4.97, 4.18, 0, 3.68);
  block(2.30, 0.41, 0.52, 0, 2.37, 4.97, dark);
  block(2.35, 0.42, 0.49, 0, 2.78, 4.97, pale);
  block(2.38, 0.42, 0.50, 0, 3.19, 4.97, pale);
  block(2.40, 0.42, 0.51, 0, 3.60, 4.97, pale);

  const seats = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const z = (i - 4) * 0.969;
      block(0.76, 0.40, 0.958, side * 4.55, 0.337, z, dark);
      block(0.61, 0.342, 0.958, side * 4.73, 0.645, z, pale);
      seats.push({ x: side * 4.33, y: 0.54, z, yaw: -side * Math.PI / 2 });
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.959;
    block(0.948, 0.39, 0.68, x, 0.328, -4.54, dark);
    block(0.948, 0.333, 0.47, x, 0.637, -4.70, pale);
  }

  const profile = [[0, 0], [0.252, 0], [0.255, 0.097], [0.225, 0.132], [0.207, 0.235], [0.190, 1.15],
    [0.181, 2.34], [0.217, 2.48], [0.229, 2.56], [0.259, 2.59], [0.259, 2.68], [0, 2.68]];
  const shaft = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 24);
  for (const x of [-2.83, 2.83]) {
    for (const z of [-2.41, 1.95]) {
      const post = new THREE.Mesh(shaft, dark);
      post.position.set(x, 0.176, z);
      hall.add(post);
      block(0.61, 0.11, 0.59, x, 2.867, z, pale, 0.023);
    }
  }
  if (roof) {
    const timber = mat('cedar_dark');
    for (const x of [-2.83, 2.83]) block(0.26, 0.32, 9.70, x, 3.04, 0, timber);
    for (let i = 0; i < 10; i++) block(10.30, 0.23, 0.20, 0, 3.31, (i - 4.5) * 1.06, timber);
    block(10.61, 0.30, 10.61, 0, 3.56, 0, clay, 0.056);
  }
  hall.userData.anchor = { floor: 0.176, assembly: [0, 0.176, 0], seats };
  hall.userData.cameras = {
    hall: { position: [0, 1.92, 5.8], target: [0, 1.05, -1.31], fov: 59, aspect: 9 / 16 },
  };
  return hall;
}
