import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { build as vine } from './vine_trellis.js';

export const SPEC = {
  name: 'round watchtower in a vineyard',
  role: 'ground',
  size: [12.5, 5.35, 10.4],
  source: 'TEXT: a tower in a vineyard (Isaiah 5:2). GUESS: a round stone tower with a small entry and upper parapet.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const scene = new THREE.Group();
  const random = seeded(seed);
  const grade = 0.14;
  const ground = new THREE.Mesh(new THREE.BoxGeometry(12.5, grade, 10.4), mat('earth', { repeat: [3, 3] }));
  ground.position.y = grade / 2;
  scene.add(ground);
  const tower = new THREE.Group();
  tower.position.y = grade;
  scene.add(tower);
  const radius = 1.84;
  const courses = 12;
  const rowH = 0.368;
  const sector = Math.PI * 2 / 20;
  const rounded = new RoundedBoxGeometry(0.565, rowH, 0.404, 2, 0.045);
  for (let row = 0; row < courses; row++) {
    const shift = row % 2 ? 0.50 : 0;
    for (let j = 0; j < 20; j++) {
      const angle = (j + shift) * sector;
      if (row <= 4 && Math.cos(angle) > 0.949) continue;
      const distance = radius - 0.011 * row + 0.026 * (random() - 0.5);
      const stone = new THREE.Mesh(rounded, mat(random() < 0.17 ? 'limestone_dark' : 'limestone'));
      stone.position.set(distance * Math.sin(angle), (row + 0.5) * rowH, distance * Math.cos(angle));
      stone.rotation.y = angle;
      tower.add(stone);
    }
  }
  const lintel = new THREE.Mesh(new RoundedBoxGeometry(1.62, 0.285, 0.505, 2, 0.052), mat('ashlar'));
  lintel.position.set(0, 1.84, 1.69);
  tower.add(lintel);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.73, 1.73, 0.18, 48), mat('cedar_dark'));
  deck.position.y = 3.69;
  tower.add(deck);
  const first = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.135, 0.55, 2, 0.048), mat('fieldstone'));
  first.position.set(0, 0.0675, 1.9);
  tower.add(first);
  for (const x of [-4.3, 4.3]) {
    const trellis = vine({ seed: seed + (x < 0 ? 1 : 2) });
    trellis.rotation.y = Math.PI / 2;
    trellis.position.set(x, grade, 1.53);
    scene.add(trellis);
  }
  scene.userData.anchor = { entry: [0, grade, 2.18], roof: [0, grade + 3.78, 0] };
  return scene;
}
