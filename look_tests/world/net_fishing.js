import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'fisher’s hanging or folded net',
  role: 'stands on',
  size: [3.6, 2.2, 1.22],
  source: 'TEXT: fishing nets used on the Sea of Galilee (John 21:6–11). GUESS: this cord mesh, floats and hanging arrangement.',
  by: 'codex',
};

function cord(points, radius, material, steps) {
  const loop = new THREE.Shape();
  loop.absarc(0, 0, radius, 0, 2 * Math.PI);
  return new THREE.Mesh(new THREE.ExtrudeGeometry(loop, { curveSegments: 4, steps, bevelEnabled: false,
    extrudePath: new THREE.CatmullRomCurve3(points) }), material);
}

export function build({ seed = 1, kind = 'hanging' } = {}) {
  if (!['hanging', 'folded'].includes(kind)) throw new RangeError('Unknown net arrangement: ' + kind);
  const net = new THREE.Group();
  const random = seeded(seed);
  const phase = 2 * Math.PI * random();
  const fibre = mat('rope');
  const wood = mat('olive_wood');
  const hanging = kind === 'hanging';

  function sample(u, v) {
    if (hanging) {
      const x = (u - 0.5) * (3.18 - v * 0.37) + 0.063 * v * Math.sin(13 * u);
      const height = 2.08 - 0.24 * Math.sin(Math.PI * u) - 1.38 * v
        + 0.032 * v * Math.cos(8 * u);
      const z = (0.23 * Math.sin(Math.PI * u) - 0.061 * Math.sin(u * 15 + phase)) * v;
      return new THREE.Vector3(x, height, z);
    }
    return new THREE.Vector3((u - 0.5) * (2.37 - 0.31 * Math.sin(Math.PI * v)) + 0.11 * Math.sin(v * 14 + u),
      0.015 + 0.154 * Math.abs(Math.sin(v * 3 * Math.PI)) * (0.56 + 0.44 * Math.sin(Math.PI * u)),
      0.92 * (v - 0.5) + 0.07 * Math.sin(14 * u + v * 4));
  }

  for (let i = 0; i <= 22; i++) {
    const u = i / 22;
    const knots = Array.from({ length: 16 }, (_, j) => sample(u, j / 15));
    net.add(cord(knots, i % 22 === 0 ? 0.019 : 0.008, fibre, 30));
  }
  for (let j = 0; j <= 15; j++) {
    const v = j / 15;
    const knots = Array.from({ length: 23 }, (_, i) => sample(i / 22, v));
    net.add(cord(knots, j % 15 === 0 ? 0.023 : 0.0075, fibre, 46));
  }
  const float = new THREE.SphereGeometry(1, 14, 9);
  for (let i = 1; i < 12; i++) {
    const cork = new THREE.Mesh(float, wood);
    cork.position.copy(sample(i / 12, 0));
    cork.scale.set(0.062, 0.038, 0.038);
    if (!hanging) cork.position.y += 0.023;
    cork.rotation.z = 0.18 * Math.sin(i);
    net.add(cork);
    if (hanging) {
      const stone = new THREE.Mesh(float, mat('fieldstone'));
      stone.position.copy(sample(i / 12, 1));
      stone.scale.set(0.032, 0.047 + 0.014 * random(), 0.034);
      net.add(stone);
    }
  }
  if (hanging) {
    for (const side of [-1, 1]) {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.094, 2.16, 15), wood);
      stand.position.set(side * 1.61, 1.08, 0);
      net.add(stand);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.84), wood);
      foot.position.set(side * 1.61, 0.05, 0);
      net.add(foot);
    }
  } else {
    const box = new THREE.Box3().setFromObject(net);
    net.position.y = -box.min.y;
  }
  return net;
}
