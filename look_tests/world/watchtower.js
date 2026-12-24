import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { build as vine } from './vine_trellis.js';
import { woodyLimb } from './plant_parts.js';

export const SPEC = {
  name: 'tapered fieldstone watchtower in vineyard rows',
  role: 'ground',
  size: [16.5, 5.4, 13.1],
  source: 'TEXT: a tower and gathered fieldstones in a vineyard (Isaiah 5:2). GUESS: dry-stone courses, stone posts, timber platform and branch shelter.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const scene = new THREE.Group();
  const random = seeded(seed);
  const grade = 0.14;
  const ground = new THREE.Mesh(new THREE.BoxGeometry(16.5, grade, 13.1),
    mat('earth', { repeat: [4, 4] }));
  ground.position.y = grade / 2;
  scene.add(ground);
  const tower = new THREE.Group();
  tower.position.y = grade;
  scene.add(tower);

  const field = mat('fieldstone');
  const muted = mat('limestone_dark');
  const chalk = mat('limestone');
  const contour = Array.from({ length: 6 }, (_, j) => {
    const stone = new RoundedBoxGeometry(1, 1, 1, 2, 0.135);
    const p = stone.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const chip = 0.072 * Math.sin(x * 9 + z * 5 + j) * Math.cos(10 * y - j);
      p.setXYZ(i, x + chip, y, z + 0.060 * Math.cos(x * 7 + y * 4 + j));
    }
    stone.computeVertexNormals();
    return stone;
  });
  function placeStone(w, h, d, x, y, z, yaw, n, material) {
    const stone = new THREE.Mesh(contour[n % contour.length], material);
    stone.scale.set(w, h, d);
    stone.position.set(x, y, z);
    stone.rotation.y = yaw;
    tower.add(stone);
  }

  const levels = [0, 0.461, 0.825, 1.168, 1.56, 1.91, 2.20, 2.52, 2.81, 3.13, 3.47, 3.78, 4.09];
  const phase = random() * 2 * Math.PI;
  for (let row = 0; row < levels.length - 1; row++) {
    const ring = 2.10 - 0.044 * row;
    const bottom = levels[row];
    const top = levels[row + 1];
    const open = top <= 2.20;
    const start = open ? 0.389 : 0;
    const stop = open ? (2 * Math.PI - start) : 2 * Math.PI;
    const count = 18 + (row % 4) + Number(open);
    const edges = Array.from({ length: count + 1 }, (_, i) => start + (stop - start) * i / count
      + (i === 0 || i === count ? 0 : (random() - 0.50) * 0.115));
    for (let i = 0; i < count; i++) {
      const span = edges[i + 1] - edges[i];
      const angle = (edges[i] + edges[i + 1]) / 2;
      const depth = 0.36 + random() * 0.20;
      const distance = ring + 0.039 * Math.sin(3 * angle + phase);
      const topChip = (i * 3 + row) % 7 === 4 ? 0.081 : 0;
      const height = top - bottom + 0.014 - topChip;
      const w = ring * span * 1.018;
      const x = distance * Math.sin(angle), z = distance * Math.cos(angle);
      const stone = random() < 0.29 ? muted : random() < 0.17 ? chalk : field;
      placeStone(w, height, depth, x, bottom + height / 2, z, angle, i + row, stone);
      if (topChip) {
        placeStone(w * 0.48, 0.089, depth * 0.75, x + 0.08 * Math.cos(angle), top - 0.044, z,
          angle + 0.21, i + 2, muted);
      }
    }
  }

  const jambHeight = 1.82;
  for (const side of [-1, 1]) {
    placeStone(0.46, jambHeight, 0.61, side * 0.78, jambHeight / 2, 1.84, side * -0.085, 2, chalk);
  }
  placeStone(2.13, 0.42, 0.645, 0, jambHeight + 0.19, 1.825, 0.01, 3, chalk);
  placeStone(1.11, 0.119, 0.45, 0, 0.059, 2.09, 0, 4, muted);

  const wood = mat('olive_wood');
  const bark = mat('bark');
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.71, 1.71, 0.13, 42), mat('cedar_dark'));
  const deckY = 3.62;
  deck.position.y = deckY - 0.065;
  tower.add(deck);
  for (const x of [-0.97, 0.97]) {
    for (const z of [-0.66, 0.66]) {
      woodyLimb(tower, [new THREE.Vector3(x, deckY - 0.011, z), new THREE.Vector3(x * 0.96, 4.21, z),
        new THREE.Vector3(x * 1.01, 5.03 - z * 0.19, z + 0.035)],
      [0.076, 0.061, 0.046], wood, phase, { segments: 12, sides: 10 });
    }
  }
  for (const z of [-0.66, 0.66]) {
    const y = 5.02 - z * 0.19;
    woodyLimb(tower, [new THREE.Vector3(-1.18, y, z), new THREE.Vector3(-0.3, y + 0.02, z),
      new THREE.Vector3(1.18, y - 0.023, z)], [0.048, 0.064, 0.043],
    wood, phase, { segments: 13, sides: 11 });
  }
  for (let j = 0; j < 24; j++) {
    const x = (j - 11.5) * 0.095;
    const twig = (random() - 0.5) * 0.12;
    woodyLimb(tower, [new THREE.Vector3(x, 5.24 + twig * 0.31, -0.91 + 0.07 * random()),
      new THREE.Vector3(x, 5.02 + 0.66 * 0.19 + 0.048, -0.66),
      new THREE.Vector3(x + twig, 5.07 + twig * 0.44, -0.06),
      new THREE.Vector3(x, 5.02 - 0.66 * 0.19 + 0.046, 0.66),
      new THREE.Vector3(x - twig, 4.93 + twig * 0.39, 0.93 + 0.11 * random())],
    [0.025, 0.046, 0.016], bark, phase + j, { segments: 10, sides: 9 });
  }

  for (const x of [-6.65, -4.45, 4.45, 6.65]) {
    for (const z of [-2.65, 1.45]) {
      const trellis = vine({ seed: seed + Math.round(x * 2 + z) });
      trellis.scale.setScalar(1.12);
      trellis.rotation.y = Math.PI / 2;
      trellis.position.set(x, grade, z);
      scene.add(trellis);
    }
  }
  scene.userData.anchor = { entry: [0, grade, 2.34], deck: [0, grade + deckY, 0] };
  scene.userData.cameras = {
    vineyard: { position: [0.40, 1.84, 6.30], target: [0, 1.89, -0.30], fov: 64, aspect: 9 / 16 },
  };
  return scene;
}
