import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'upright warp-weighted loom',
  role: 'stands on',
  size: [2.08, 2.25, 0.98],
  source: 'GUESS: a household warp-weighted loom, showing clay weights on the hanging warp.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const loom = new THREE.Group();
  const random = seeded(seed);
  const wood = mat('olive_wood');
  const line = mat('rope');

  function timber(a, b, width, depth = width) {
    const start = new THREE.Vector3(...a);
    const direction = new THREE.Vector3(...b).sub(start);
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(width, direction.length(), depth, 1, 0.017), wood);
    mesh.position.copy(start).addScaledVector(direction, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    loom.add(mesh);
  }

  for (const x of [-0.94, 0.94]) {
    timber([x, 0.072, -0.49], [x, 0.072, 0.49], 0.19, 0.144);
    timber([x, 0.09, 0.02], [x, 2.21, -0.13], 0.13, 0.13);
    timber([x, 0.12, -0.42], [x, 0.98, -0.044], 0.086, 0.085);
  }
  timber([-0.995, 2.18, -0.12], [0.995, 2.18, -0.12], 0.15);
  timber([-1.00, 1.13, 0.04], [1.00, 1.13, 0.04], 0.072);

  const fabric = new THREE.BoxGeometry(1.54, 0.73, 0.039, 26, 12, 1);
  const p = fabric.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const loose = 1 - (y + 0.365) / 0.73;
    p.setXYZ(i, x, y + loose * 0.027 * Math.sin(x * 10),
      p.getZ(i) + 0.026 * Math.sin(x * 16 + y * 2) * loose);
  }
  fabric.computeVertexNormals();
  const cloth = new THREE.Mesh(fabric, mat('wool_cream'));
  cloth.position.set(-0.045, 1.795, -0.065);
  loom.add(cloth);
  const band = new THREE.Mesh(new RoundedBoxGeometry(1.56, 0.076, 0.045, 2, 0.011), mat('indigo'));
  band.position.set(-0.045, 2.08, -0.064);
  loom.add(band);

  const profile = [[0.016, 0], [0.048, 0], [0.065, 0.018], [0.069, 0.043],
    [0.051, 0.09], [0.029, 0.116], [0.016, 0.109], [0.014, 0.082], [0.016, 0]];
  const weight = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 18);
  const weights = new THREE.InstancedMesh(weight, mat('terracotta'), 12);
  const knots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.020, 8, 6), line, 12);
  const warps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0065, 0.0065, 1, 6), line, 36);
  const dummy = new THREE.Object3D();
  const axis = new THREE.Vector3(0, 1, 0);
  function thread(index, from, to) {
    const direction = to.clone().sub(from);
    dummy.position.copy(from).addScaledVector(direction, 0.5);
    dummy.scale.set(1, direction.length(), 1);
    dummy.quaternion.setFromUnitVectors(axis, direction.normalize());
    dummy.updateMatrix();
    warps.setMatrixAt(index, dummy.matrix);
  }

  for (let i = 0; i < 12; i++) {
    const x = -0.802 + i * 0.138;
    const low = 0.34 + (i % 2) * 0.157 + (random() - 0.5) * 0.027;
    const z = i % 2 === 0 ? -0.015 : 0.075;
    dummy.position.set(x, low, z);
    dummy.rotation.set(0, random() * Math.PI, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    weights.setMatrixAt(i, dummy.matrix);
    dummy.position.y = low - 0.006;
    dummy.updateMatrix();
    knots.setMatrixAt(i, dummy.matrix);

    const joined = new THREE.Vector3(x, low + 0.135, z);
    thread(i * 3, new THREE.Vector3(x, low - 0.006, z), joined);
    for (const [k, offset] of [-0.012, 0.012].entries()) {
      // The free warp disappears into the woven edge, so it cannot
      // flicker through the visible cloth when the pattern waves.
      const topX = x + offset;
      const topZ = -0.065 + 0.024 * Math.sin((topX + 0.045) * 16 - 0.61);
      thread(i * 3 + k + 1, joined, new THREE.Vector3(topX, 1.478, topZ));
    }
  }
  loom.add(weights, knots, warps);
  return loom;
}
