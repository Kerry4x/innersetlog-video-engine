import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'rows of ripe barley',
  role: 'ground',
  size: [7.4, 1.2, 7.6],
  source: 'TEXT: barley harvest (Ruth 1:22). GUESS: field spacing and the appearance of this ripe stand.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const field = new THREE.Group();
  const random = seeded(seed);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.10, 7.6), mat('earth', { repeat: [3, 3] }));
  soil.position.y = 0.05;
  field.add(soil);

  const rowCount = 9;
  const plantsPerRow = 22;
  const count = rowCount * plantsPerRow;
  const stalks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.007, 0.012, 1, 6), mat('leaf_olive'), count);
  const kernels = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 7), mat('ochre'), count);
  const awns = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0015, 0.005, 1, 5), mat('ochre'), count * 4);
  const blades = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), mat('leaf_olive'), count * 2);
  const dummy = new THREE.Object3D();
  const vertical = new THREE.Vector3(0, 1, 0);

  function setSegment(batch, index, start, tip, xScale, zScale, yFactor = 1) {
    const delta = tip.clone().sub(start);
    dummy.position.copy(start).lerp(tip, 0.5);
    dummy.quaternion.setFromUnitVectors(vertical, delta.clone().normalize());
    dummy.scale.set(xScale, yFactor * delta.length(), zScale);
    dummy.updateMatrix();
    batch.setMatrixAt(index, dummy.matrix);
  }

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / plantsPerRow);
    const col = i % plantsPerRow;
    const x = (row - 4) * 0.77 + (random() - 0.5) * 0.28;
    const z = (col - 10.5) * 0.32 + (random() - 0.5) * 0.25;
    const root = new THREE.Vector3(x, 0.097, z);
    const head = new THREE.Vector3(x + 0.11 + 0.095 * random(), 0.70 + 0.28 * random(), z + 0.1 * random());
    setSegment(stalks, i, root, head, 1, 1);
    const core = head.clone().add(new THREE.Vector3(0.036, 0.11, 0));
    setSegment(kernels, i, head, core, 0.034, 0.038, 0.65);
    for (let j = 0; j < 4; j++) {
      const angle = Math.PI / 2 * j;
      const foot = head.clone().lerp(core, 0.43);
      const tip = core.clone().add(new THREE.Vector3(0.095 * Math.cos(angle) + 0.055, 0.12 + 0.035 * random(),
        0.068 * Math.sin(angle)));
      setSegment(awns, i * 4 + j, foot, tip, 1, 1);
    }
    for (const [j, side] of [-1, 1].entries()) {
      const rootLeaf = root.clone().lerp(head, 0.42 + 0.22 * j);
      const tip = rootLeaf.clone().add(new THREE.Vector3(side * 0.13, 0.14, 0.045));
      setSegment(blades, i * 2 + j, rootLeaf, tip, 0.024, 0.008, 0.54);
    }
  }
  field.add(stalks, kernels, awns, blades);
  return field;
}
