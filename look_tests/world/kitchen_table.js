import * as THREE from 'three';
import { block, grey, lathe } from './grey_blockout.js';
import { build as mug } from './mug.js';
import { build as scrollAnswer } from './scroll_answer.js';

export const SPEC = {
  name: 'Grey kitchen for Rehoboam’s modern scenes',
  role: 'ground',
  size: [4.86, 2.79, 4.48],
  source: 'GUESS: evening kitchen layout for shots 35, 38, 39 and 40.',
  by: 'codex',
};

export function build() {
  const kitchen = new THREE.Group();
  const shell = grey(0.55, 'Walls blockout');
  const floor = grey(0.34, 'Floor blockout');
  const cabinetry = grey(0.42, 'Cabinets blockout');
  const timber = grey(0.28, 'Table and chairs blockout');
  const counter = grey(0.69, 'Counter blockout');
  const blueHour = grey(0.28, 'Evening window blockout');
  blueHour.emissive.setScalar(0.22);
  const floorY = 0.085;
  const tableY = 0.844;

  block(kitchen, [4.86, floorY, 4.48], [0, floorY / 2, 0], floor, 0.014);
  block(kitchen, [4.86, 0.10, 4.48], [0, 2.725, 0], shell, 0.014);
  block(kitchen, [0.16, 2.60, 4.46], [-2.345, 1.385, 0], shell, 0.016);
  // A 0.94 m opening on the right gives the scene a clear exit.
  block(kitchen, [0.16, 2.60, 2.27], [2.345, 1.385, -1.095], shell, 0.016);
  block(kitchen, [0.16, 2.60, 1.25], [2.345, 1.385, 1.609], shell, 0.016);
  block(kitchen, [0.16, 0.52, 0.94], [2.345, 2.425, 0.506], shell, 0.016);
  block(kitchen, [4.72, 0.99, 0.16], [0, floorY + 0.495, -2.17], shell);
  block(kitchen, [4.72, 0.47, 0.16], [0, 2.45, -2.17], shell);
  block(kitchen, [1.54, 1.142, 0.16], [-1.59, 1.645, -2.17], shell);
  block(kitchen, [1.31, 1.142, 0.16], [1.705, 1.645, -2.17], shell);
  block(kitchen, [1.84, 1.12, 0.025], [0.114, 1.646, -2.226], blueHour, 0.010);
  const trim = grey(0.47, 'Window trim blockout');
  for (const x of [-0.818, 0.108, 1.049]) block(kitchen, [0.055, 1.16, 0.093], [x, 1.645, -2.117], trim);
  for (const y of [1.082, 2.208]) block(kitchen, [1.90, 0.06, 0.115], [0.114, y, -2.112], trim);

  block(kitchen, [3.78, 0.81, 0.55], [0, floorY + 0.405, -1.821], cabinetry, 0.041);
  block(kitchen, [3.91, 0.071, 0.62], [0, 0.92, -1.805], counter, 0.026);
  block(kitchen, [0.58, 1.98, 0.61], [-1.99, floorY + 0.99, -1.695], cabinetry, 0.043);

  block(kitchen, [1.43, 0.096, 0.91], [0, tableY - 0.048, 0.29], timber, 0.035);
  for (const x of [-0.575, 0.575]) {
    for (const z of [-0.047, 0.627]) block(kitchen, [0.102, 0.683, 0.102],
      [x, floorY + 0.3415, z], timber, 0.027);
  }

  for (const side of [-1, 1]) {
    const chair = new THREE.Group();
    chair.position.set(side * 1.02, floorY, 0.29);
    chair.rotation.y = -side * Math.PI / 2;
    block(chair, [0.49, 0.074, 0.46], [0, 0.437, 0], cabinetry, 0.030);
    for (const x of [-0.17, 0.17]) {
      for (const z of [-0.153, 0.153]) {
        const rear = z < 0;
        const height = rear ? 0.854 : 0.429;
        block(chair, [0.066, height, 0.066], [x, height / 2, z], timber, 0.021);
      }
    }
    block(chair, [0.446, 0.18, 0.074], [0, 0.787, -0.153], cabinetry, 0.028);
    kitchen.add(chair);
  }

  lathe(kitchen, [[0, 0], [0.015, 0], [0.015, 0.646], [0, 0.646]],
    [0, 2.04, 0.29], timber);
  lathe(kitchen, [[0.213, 0], [0.231, 0], [0.222, 0.037], [0.145, 0.166],
    [0.053, 0.210], [0, 0.210], [0, 0.174], [0.049, 0.174], [0.138, 0.130],
    [0.208, 0.021], [0.213, 0]], [0, 1.87, 0.29], cabinetry);

  const cup = mug();
  cup.position.set(0.43, tableY, 0.18);
  cup.rotation.y = 0.22;
  kitchen.add(cup);
  const answer = scrollAnswer();
  answer.position.set(0.035, tableY, 0.405);
  answer.rotation.y = -0.29;
  kitchen.add(answer);

  kitchen.userData.anchor = {
    tableTop: tableY, floor: floorY, lamp: [0, 1.86, 0.29],
    sister: { seat: [-1.02, 0.559, 0.29], facing: [1, 0, 0] },
    listener: { seat: [1.02, 0.559, 0.29], facing: [-1, 0, 0] },
    listenerExit: [2.345, floorY, 0.506], mug: cup.position.toArray(), scroll: answer.position.toArray(),
  };
  kitchen.userData.cameras = {
    conversation: { position: [-0.025, 1.29, 3.63], target: [0, 1.20, 0.11], fov: 66, aspect: 9 / 16 },
    empty: { position: [1.32, 1.44, 1.65], target: [0.13, 1.14, 0.18], fov: 52, aspect: 9 / 16 },
  };
  return kitchen;
}
