import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'stone-ring campfire',
  role: 'stands on',
  size: [1.17, 0.56, 1.17],
  source: 'GUESS: a cooking fire with locally gathered stones and a low bed of fuel.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const fire = new THREE.Group();
  const random = seeded(seed);
  const ash = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.47, 0.035, 32), mat('earth_dark'));
  ash.position.y = 0.0175;
  fire.add(ash);

  const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat('fieldstone'), 11);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rocks.count; i++) {
    const angle = i * 2 * Math.PI / rocks.count + 0.07 * random();
    const height = 0.09 + 0.04 * random();
    dummy.position.set(0.46 * Math.cos(angle), height, 0.46 * Math.sin(angle));
    dummy.scale.set(0.13 + 0.02 * random(), height, 0.105 + 0.02 * random());
    dummy.rotation.y = angle;
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  fire.add(rocks);

  function log(a, b, radius, material) {
    const start = new THREE.Vector3(...a);
    const delta = new THREE.Vector3(...b).sub(start);
    const piece = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius, delta.length(), 9), mat(material));
    piece.position.copy(start).addScaledVector(delta, 0.5);
    piece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    fire.add(piece);
  }
  log([-0.30, 0.098, -0.16], [0.29, 0.100, 0.12], 0.072, 'cedar_dark');
  log([-0.28, 0.093, 0.21], [0.28, 0.091, -0.03], 0.063, 'bark');
  log([-0.17, 0.18, -0.25], [0.20, 0.178, 0.20], 0.054, 'cedar_dark');

  // Solid clay flame shapes anchored in the fuel, with no particles or lights.
  for (const [x, z, height, lean, tone] of [
    [-0.082, 0.01, 0.30, -0.11, 'terracotta'],
    [0.025, -0.016, 0.42, 0.08, 'ochre'],
    [0.107, 0.035, 0.23, 0.11, 'terracotta'],
  ]) {
    const profile = [[0, 0], [0.05, 0.02], [0.07, 0.10], [0.057, 0.27], [0.035, 0.58], [0.023, 0.83], [0, 1]];
    const geometry = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1] * height)), 18);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      p.setX(i, p.getX(i) + lean * (y / height) ** 2);
    }
    geometry.computeVertexNormals();
    const flame = new THREE.Mesh(geometry, mat(tone));
    flame.position.set(x, 0.145, z);
    fire.add(flame);
  }
  return fire;
}
