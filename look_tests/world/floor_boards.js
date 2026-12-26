import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { box } from './room_parts.js';
import { enamel, timber } from './kitchen_finish.js';
import { seeded } from './materials.js';

export const SPEC = {
  name: 'Staggered kitchen floorboards', role: 'ground', size: [6.56, 0.085, 6.05],
  source: 'GUESS: a light honey oak floor in the sister’s kitchen.', by: 'codex',
};

export function build({ width = 6.561, depth = 6.048, height = 0.085, seed = 1 } = {}) {
  const floor = new THREE.Group();
  box(floor, width, height - 0.016, depth, enamel('subfloor', '#82694c', 0.92),
    0, (height - 0.016) / 2, 0, 0.003);
  const rows = Math.round(depth / 0.155);
  const pitch = depth / rows;
  const boardLength = width / 6;
  const random = seeded(seed);
  const batches = new Map();
  const finish = timber('honey oak planks', '#ffffff', 0.69);
  finish.specularIntensity = 0.18;
  for (let row = 0; row < rows; row++) {
    const phase = [0, 0.33, 0.68, 0.15, 0.51][row % 5];
    let start = -width / 2;
    for (let end = start + (phase || 1) * boardLength; start < width / 2 - 0.002; end += boardLength) {
      const edge = Math.min(end, width / 2);
      const length = +(edge - start - 0.003).toFixed(5);
      const instances = batches.get(length) || [];
      instances.push({ x: (start + edge) / 2, z: -depth / 2 + pitch * (row + 0.5),
        color: new THREE.Color('#a38462').offsetHSL((random() - 0.5) * 0.023, 0, (random() - 0.5) * 0.12) });
      batches.set(length, instances);
      start = edge;
    }
  }
  const helper = new THREE.Object3D();
  for (const [length, boards] of batches) {
    const mesh = new THREE.InstancedMesh(new RoundedBoxGeometry(length, 0.018, pitch - 0.003, 1, 0.002),
      finish, boards.length);
    for (const [index, board] of boards.entries()) {
      helper.position.set(board.x, height - 0.009 + (index % 3) * 0.00018 - 0.00036, board.z);
      helper.updateMatrix();
      mesh.setMatrixAt(index, helper.matrix);
      mesh.setColorAt(index, board.color);
    }
    mesh.receiveShadow = true;
    floor.add(mesh);
  }
  return floor;
}
