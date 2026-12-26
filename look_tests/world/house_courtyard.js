import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { build as jar } from './jar_stack.js';

export const SPEC = {
  name: 'courtyard house with an opening in the roof',
  role: 'ground',
  size: [11.5, 3.36, 12.8],
  source: 'TEXT: a house and an opened roof at Capernaum (Mark 2:1–4). GUESS: the courtyard footprint and room layout.',
  by: 'codex',
};

export function build({ seed = 1, roofOpen = true } = {}) {
  const house = new THREE.Group();
  const random = seeded(seed);
  const dirt = mat('earth', { repeat: [3, 3] });
  const dark = mat('limestone_dark');
  const masonry = mat('fieldstone').clone();
  masonry.color.lerp(mat('goat_hair').color, 0.38);
  const pale = mat('limestone');
  const mud = mat('mudbrick');
  const beam = mat('cedar_dark');
  const grade = 0.13;
  function block(w, h, d, x, y, z, material, radius = 0.03) {
    const piece = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 1, radius), material);
    piece.position.set(x, y, z);
    house.add(piece);
    return piece;
  }
  block(11.4, grade, 12.7, 0, grade / 2, 0, dirt, 0.026);

  function wall(x, z, length, yaw, height = 2.66) {
    const count = Math.ceil(length / 0.77);
    const rows = Math.ceil(height / 0.38);
    for (let row = 0; row < rows; row++) {
      const stones = count + row % 2;
      for (let i = 0; i < stones; i++) {
        const d = (i + 0.5) * length / stones - length / 2;
        const stone = block(length / stones - 0.011, height / rows + 0.004, 0.45 + 0.044 * random(),
          x + d * Math.cos(yaw), grade + height * (row + 0.5) / rows, z - d * Math.sin(yaw),
          random() < 0.20 ? dark : masonry, 0.035);
        stone.rotation.y = yaw;
      }
    }
  }

  wall(0, -5.76, 10.77, 0);
  wall(-5.37, 0.02, 11.55, Math.PI / 2);
  wall(5.37, 0.02, 11.55, Math.PI / 2);
  for (const side of [-1, 1]) {
    wall(side * 3.16, 5.72, 4.18, 0, 2.25);
    wall(side * 3.05, -1.34, 4.53, 0);
    wall(side * 2.87, 0.18, 2.70, Math.PI / 2);
    wall(side * 2.87, 4.62, 2.23, Math.PI / 2);
    block(0.41, 0.31, 1.92, side * 2.87, 2.31, 2.48, beam, 0.024);
  }

  const opening = { x: 0.00, z: -3.82, width: 1.24, depth: 1.47 };
  for (const side of [-1, 1]) {
    block(2.42, 0.25, 7.36, side * 4.04, 2.91, 2.12, mud, 0.047);
    const left = 0.62, right = 5.37;
    block(right - left, 0.29, 4.54, side * ((left + right) / 2), 2.93, -3.60, dirt, 0.059);
  }
  block(opening.width, 0.29, 1.33, 0, 2.93, -5.218, dirt, 0.052);
  block(opening.width, 0.29, 1.74, 0, 2.93, -2.175, dirt, 0.052);
  if (!roofOpen) {
    block(opening.width - 0.017, 0.29, opening.depth - 0.017, opening.x, 2.93, opening.z, dirt, 0.044);
  }
  for (const z of [-4.61, -3.03]) block(9.99, 0.23, 0.235, 0, 2.75, z, beam, 0.030);
  for (const x of [-0.70, 0.70]) block(0.17, 0.24, 4.54, x, 2.76, -3.58, beam);
  for (const x of [-5.14, 5.14]) block(0.27, 0.33, 11.21, x, 3.08, 0.01, mud, 0.039);
  block(10.47, 0.31, 0.29, 0, 3.10, -5.64, mud, 0.034);

  for (let i = 0; i < 15; i++) {
    const h = 0.19 * (i + 1);
    block(0.91, h, 0.265, -2.30, grade + h / 2, 4.93 - 0.25 * i, pale, 0.020);
  }
  for (const [x, z, h] of [[-2.38, -0.70, 0.61], [2.19, -0.81, 0.47], [2.48, -0.57, 0.31]]) {
    const clay = jar({ h });
    clay.position.set(x, grade, z);
    clay.rotation.y = random() * Math.PI;
    house.add(clay);
  }
  house.userData.anchor = { court: [0, grade, 1.46],
    roof: [0, 3.075, -2.19], opening: [opening.x, 3.075, opening.z], openingWidth: opening.width };
  house.userData.cameras = {
    courtyard: { position: [0.26, 2.13, 5.24], target: [0, 1.65, -2.07], fov: 63, aspect: 9 / 16 },
  };
  return house;
}
