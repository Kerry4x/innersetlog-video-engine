import * as THREE from 'three';
import { carved, dressed } from '../kit/stone.js';
import { timber, WOOD } from '../kit/craft.js';
import { build as oilLamp } from './oil_lamp.js';

export const SPEC = {
  name: 'Finished facade of the palace at Shechem',
  role: 'attached to',
  size: [10.72, 7.06, 1.5],
  source: 'TEXT: cedar and hewn stone in palace construction (1 Kings 7:2–12). GUESS: the frontage and fittings at Shechem.',
  by: 'codex',
};

export const CAMERA = { position: [0.6, 2.2, 17.2], target: [0, 1.9, 4.2], fov: 42 };

export function build({ seed = 1 } = {}) {
  const front = new THREE.Group();
  front.name = 'Shechem palace frontage';
  const stone = ['#c8ae88', '#d5bf9c', '#d9c5a6'].map((tone, i) => dressed(tone, 'palace_front_ashlar_' + i));
  const cedar = WOOD('#914f2c');
  cedar.name = 'palace worked cedar';
  const deep = new THREE.MeshStandardMaterial({ color: '#695641', roughness: 0.92 });
  deep.name = 'palace shaded plaster';
  const bronze = new THREE.MeshStandardMaterial({ color: '#9d7551', roughness: 0.53, metalness: 0.48 });
  bronze.name = 'palace bronze';
  let shape = 0;
  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    front.add(mesh);
    return mesh;
  };
  const block = (w, h, d, x, y, z, index = 1) => add(carved(w, h, d, {
    seed: seed + ++shape * 19, even: 0.92, bevel: 0.012, cuts: 0.0018, chip: 0.03, tone: 0.37,
  }), stone[index], x, y, z);
  const beam = (w, h, d, x, y, z) => add(timber(w, h, d, {
    seed: seed + ++shape * 19, fine: false, bevel: 0.014, depth: 0.0016,
  }), cedar, x, y, z);
  function window(x, y, w, h, backZ) {
    const stile = 0.092;
    const jamb = w / 2 + stile * 0.48;
    for (const s of [-1, 1]) {
      block(stile, h, 0.231, x + s * jamb, y, backZ + 0.109, 0);
      block(0.053, h - 0.039, 0.095, x + s * (jamb - 0.063), y, backZ + 0.035, 1);
    }
    block(w + 0.24, 0.106, 0.33, x, y - h / 2 - 0.022, backZ + 0.142, 2);
    beam(w + 0.22, 0.108, 0.303, x, y + h / 2 + 0.010, backZ + 0.092);
    add(new THREE.BoxGeometry(w + 0.007, h - 0.045, 0.023), deep, x, y, backZ - 0.013);
    for (const dx of [-w * 0.23, 0, w * 0.23]) {
      beam(0.032, h - 0.043, 0.053, x + dx, y, backZ + 0.048);
    }
  }

  // A shallow stone course above the porch, with recessed reveals and independent lintels.
  const upperY = 1.08;
  const upperZ = 0.46;
  const topSlots = [-3.75, -1.80, 1.80, 3.75];
  const y = 5.53 + upperY;
  let left = -5.14;
  for (const x of topSlots) {
    const right = x - 0.37;
    block(right - left, 0.65, 0.59, (left + right) / 2, y, 0.222 + upperZ);
    window(x, y - 0.008, 0.57, 0.49, 0.376 + upperZ);
    left = x + 0.37;
  }
  block(5.14 - left, 0.65, 0.59, (left + 5.14) / 2, y, 0.222 + upperZ);
  for (const row of [[5.19, 0.16], [5.91, 0.128]]) {
    for (const x of [-4.285, -2.571, -0.857, 0.857, 2.571, 4.285]) {
      block(1.709, row[1], 0.63, x, row[0] + upperY,
        0.195 + upperZ, row[0] > 5.5 ? 2 : 0);
    }
  }
  beam(10.40, 0.129, 0.287, 0, 5.10 + upperY, 0.425 + upperZ);
  for (const x of [-4.72, -3.02, -0.95, 0.95, 3.02, 4.72]) {
    beam(0.166, 0.169, 0.38, x, 5.08 + upperY, 0.45 + upperZ);
  }

  // Flanking openings sit behind the guard marks and away from the throne-room portal.
  for (const s of [-1, 1]) {
    window(s * 3.33, 2.95, 0.61, 0.81, 0.430);
    for (const x of [2.93, 4.33]) {
      block(0.46, 0.165, 0.22, s * x, 2.48, 0.470, 0);
    }
    const x = s * 2.62;
    block(0.23, 0.44, 0.119, x, 1.63, 0.50, 0);
    beam(0.23, 0.076, 0.34, x, 1.56, 0.60);
    const strut = beam(0.070, 0.30, 0.095, x, 1.44, 0.592);
    strut.rotation.x = -0.49;
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.053, 12), bronze);
    peg.rotation.x = Math.PI / 2;
    peg.position.set(x, 1.63, 0.579);
    front.add(peg);
    const lamp = oilLamp();
    lamp.position.set(x, 1.602, 0.657);
    lamp.rotation.y = s * 0.16;
    front.add(lamp);
  }
  front.userData.anchor = {
    guards: { west: [-2.2, 0.663, 1.38], east: [2.2, 0.663, 1.38] },
    lamps: [[-2.62, 1.67, 0.74], [2.62, 1.67, 0.74]],
  };
  front.userData.cameras = { 29: CAMERA };
  return front;
}
