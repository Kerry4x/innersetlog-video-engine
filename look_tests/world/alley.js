import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { build as house } from './house_flat_roof.js';
import { buildClosedJar } from './jar_stack.js';

export const SPEC = {
  name: 'narrow hillside town alley',
  role: 'ground',
  size: [15.2, 3.62, 17.6],
  source: 'GUESS: a domestic lane between flat-roofed houses, with a tied cloth line and jars.',
  by: 'codex',
};

function foldedCloth(vertical, material) {
  const thickness = 0.024;
  const width = 0.67;
  const height = vertical ? 0.89 : 0.62;
  const geometry = new THREE.BoxGeometry(width, height, thickness, 16, 19, 1);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const loose = 0.5 - y / height;
    p.setXYZ(i, x + 0.043 * loose * Math.sin(x * 12), y + 0.043 * loose * Math.cos(x * 9),
      p.getZ(i) + 0.085 * loose * Math.sin(x * 23 + y * 4) + 0.073 * loose);
  }
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

export function build({ seed = 1 } = {}) {
  const set = new THREE.Group();
  const random = seeded(seed);
  const grade = 0.125;
  const ground = new THREE.Mesh(new THREE.BoxGeometry(15, grade, 17.6), mat('earth', { repeat: [4, 4] }));
  ground.position.set(0, grade / 2, -0.95);
  set.add(ground);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const large = side < 0 && i === 1;
      const part = house({ seed: seed + i + side * 3, size: large ? 'large' : 'small' });
      part.rotation.y = -side * Math.PI / 2;
      part.position.set(0, grade, (i === 0 ? 3.32 : -3.85) + 0.26 * side + random() * 0.10);
      const bounds = new THREE.Box3().setFromObject(part);
      part.position.x = side * (i === 0 ? 1.17 : 1.36) - (side < 0 ? bounds.max.x : bounds.min.x);
      part.name = side < 0 ? 'House on the left' : 'House on the right';
      set.add(part);
    }
  }

  const fibre = mat('rope');
  const z = 3.32;
  const span = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.49, 2.66, z - 0.27),
    new THREE.Vector3(-0.83, 2.52, z - 0.16),
    new THREE.Vector3(0.2, 2.47, z),
    new THREE.Vector3(0.83, 2.54, z + 0.11),
    new THREE.Vector3(1.47, 2.68, z + 0.23),
  ]);
  const section = new THREE.Shape();
  section.absarc(0, 0, 0.015, 0, 2 * Math.PI);
  const line = new THREE.Mesh(new THREE.ExtrudeGeometry(section, {
    steps: 36, curveSegments: 5, bevelEnabled: false, extrudePath: span,
  }), fibre);
  line.name = 'Clothesline';
  set.add(line);
  for (const [i, t] of [0.26, 0.66].entries()) {
    const cloth = foldedCloth(i === 0, mat(i === 0 ? 'linen' : 'ochre'));
    const top = span.getPoint(t);
    cloth.position.copy(top);
    cloth.position.z += 0.028;
    cloth.position.y -= i === 0 ? 0.433 : 0.302;
    cloth.rotation.y = -0.16;
    set.add(cloth);
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.68, 10), cloth.material);
    hem.position.copy(top);
    hem.position.z += 0.018;
    hem.rotation.z = Math.PI / 2;
    hem.rotateX(0.16);
    set.add(hem);
    for (const dx of [-0.22, 0.22]) {
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.008, 7, 16), fibre);
      tie.position.set(top.x + dx, top.y + 0.004, top.z + 0.012 + dx * 0.16);
      tie.rotation.y = Math.PI / 2;
      set.add(tie);
    }
  }
  for (const [x, z, h] of [[-1.20, 1.31, 0.52], [-1.16, 1.85, 0.34], [1.25, -1.85, 0.62]]) {
    const vessel = buildClosedJar({ h });
    vessel.position.set(x, grade, z);
    vessel.rotation.y = random() * Math.PI;
    set.add(vessel);
  }
  // A low garden return closes the sightline while the lane turns right.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4; i++) {
      const block = new THREE.Mesh(new RoundedBoxGeometry(0.63, 0.245, 0.47, 2, 0.035),
        mat(i === 1 && row === 2 ? 'limestone_dark' : 'limestone'));
      block.position.set(-2.19 + 0.617 * i + 0.17 * (row % 2), grade + 0.121 + row * 0.235, -8.29);
      set.add(block);
    }
  }
  set.userData.anchor = { lane: { x: 0, width: 1.85 }, entrance: [0, grade, 6.9] };
  set.userData.cameras = {
    lane: { position: [0.36, 1.78, 7.16], target: [0, 1.73, -2.7], fov: 58, aspect: 9 / 16 },
  };
  return set;
}
