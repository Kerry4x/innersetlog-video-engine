import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'unhitched ox cart',
  role: 'stands on',
  size: [1.9, 1.39, 3.6],
  source: 'GUESS: a low timber farm cart with spoke wheels, axle and drawpole.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const cart = new THREE.Group();
  const random = seeded(seed);
  const axleY = 0.635;
  const wheelZ = -0.48;
  const timber = mat('olive_wood');
  const dark = mat('cedar_dark');
  const floor = mat('cedar');

  function beam(a, b, width, depth, material) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = end.clone().sub(start);
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(width, direction.length(), depth, 1, 0.015), material);
    mesh.position.copy(start).addScaledVector(direction, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    cart.add(mesh);
  }

  function cylinder(x, y, z, radius, length, material) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 14), material);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(x, y, z);
    cart.add(mesh);
  }

  cylinder(0, axleY, wheelZ, 0.075, 1.86, dark);
  const tread = new THREE.TorusGeometry(0.57, 0.065, 8, 36);
  for (const x of [-0.82, 0.82]) {
    const wheel = new THREE.Mesh(tread, timber);
    wheel.position.set(x, axleY, wheelZ);
    wheel.rotation.y = Math.PI / 2;
    cart.add(wheel);
    cylinder(x, axleY, wheelZ, 0.135, 0.215, dark);
    const spokes = new THREE.InstancedMesh(new RoundedBoxGeometry(0.065, 0.49, 0.073, 1, 0.015), timber, 8);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4 + 0.08;
      dummy.position.set(x, axleY + 0.33 * Math.cos(angle), wheelZ + 0.33 * Math.sin(angle));
      dummy.rotation.set(angle, 0, 0);
      dummy.updateMatrix();
      spokes.setMatrixAt(i, dummy.matrix);
    }
    cart.add(spokes);
  }

  for (const x of [-0.48, 0.48]) {
    beam([x, axleY, wheelZ], [x, 0.83, wheelZ], 0.16, 0.17, dark);
    beam([x, 0.82, -1.51], [x, 0.82, 0.69], 0.14, 0.13, timber);
  }

  for (let i = 0; i < 9; i++) {
    const z = -1.43 + i * 0.239;
    const wiggle = 0.012 * random();
    beam([-0.65 + wiggle, 0.92, z], [0.66, 0.92, z], 0.09, 0.23, floor);
  }
  for (const x of [-0.625, 0.625]) {
    beam([x, 1.18, -1.52], [x, 1.18, 0.61], 0.093, 0.15, timber);
    for (const z of [-1.47, -0.47, 0.56]) {
      beam([x, 0.9, z], [x, 1.35, z], 0.10, 0.108, dark);
    }
  }
  beam([0, 0.82, -0.58], [0, 0.11, 1.99], 0.14, 0.14, timber);
  beam([-0.58, 0.055, 1.97], [0.58, 0.055, 1.97], 0.11, 0.15, dark);

  const centered = new THREE.Group();
  cart.position.z = -0.24;
  centered.add(cart);
  return centered;
}
