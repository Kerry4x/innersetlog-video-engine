import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'worn Roman road segment',
  role: 'ground',
  size: [9.8, 0.38, 16],
  source: 'GUESS: an Imperial-era paved road with a shallow camber, low kerbs and roadside drainage; a generic scenic segment.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const road = new THREE.Group();
  const random = seeded(seed);
  const dust = mat('earth', { repeat: [3, 6] });
  const dark = mat('limestone_dark');
  const grey = mat('fieldstone').clone();
  grey.color.lerp(mat('goat_hair').color, 0.22);
  const base = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.16, 16), dust);
  base.position.y = 0.08;
  road.add(base);

  const fill = new THREE.Mesh(new THREE.BoxGeometry(4.01, 0.12, 16), dark);
  fill.position.y = 0.204;
  road.add(fill);
  const rows = 30;
  for (let row = 0; row < rows; row++) {
    const n = 6 + (row % 2);
    const offsets = Array.from({ length: n + 1 }, (_, i) => 4 * i / n - 2
      + (i > 0 && i < n ? (random() - 0.5) * 0.29 : 0));
    for (let i = 0; i < n; i++) {
      const x = (offsets[i] + offsets[i + 1]) / 2;
      const z = (row + 0.5) * 16 / rows - 8;
      const camber = 0.070 * (1 - (x / 2.1) ** 2);
      const rut = 0.023 * Math.exp(-(((Math.abs(x) - 0.72) / 0.185) ** 2));
      const height = 0.109 + 0.024 * random();
      const paver = new RoundedBoxGeometry(offsets[i + 1] - offsets[i] - 0.018,
        height, 16 / rows - 0.019, 2, 0.039);
      const p = paver.attributes.position;
      const phase = random() + row;
      for (let j = 0; j < p.count; j++) {
        const px = p.getX(j), py = p.getY(j), pz = p.getZ(j);
        const shift = 0.023 * Math.sin(px * 12 + pz * 19 + phase);
        p.setXYZ(j, px + shift, py + 0.006 * Math.cos(phase + pz * 22), pz + 0.018 * Math.sin(px * 17));
      }
      paver.computeVertexNormals();
      const stone = new THREE.Mesh(paver, random() < 0.15 ? dark : grey);
      stone.position.set(x, 0.23 + camber - rut, z);
      road.add(stone);
    }
  }
  for (const side of [-1, 1]) {
    const bed = new THREE.Mesh(new RoundedBoxGeometry(0.59, 0.055, 15.96, 1, 0.023), dust);
    bed.position.set(side * 2.58, 0.166, 0);
    road.add(bed);
    for (let i = 0; i < 17; i++) {
      const kerb = new THREE.Mesh(new RoundedBoxGeometry(0.239, 0.198, 0.901, 2, 0.041), dark);
      kerb.position.set(side * (2.098 + 0.021 * random()), 0.246,
        (i + 0.5) * (15.9 / 17) - 7.95);
      kerb.rotation.y = 0.11 * (random() - 0.5);
      road.add(kerb);
    }
  }
  road.userData.anchor = { start: [0, 0.36, -8], end: [0, 0.36, 8], width: 4 };
  return road;
}
