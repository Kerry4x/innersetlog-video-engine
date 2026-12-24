import * as THREE from 'three';
import { mat, seeded } from './materials.js';
import { stem } from './plant_parts.js';

export const SPEC = {
  name: 'date palm with arching fronds',
  role: 'stands on',
  size: [6.5, 7.8, 6.5],
  source: 'TEXT: the palm of Deborah (Judges 4:5). GUESS: a mature date palm, crown and fruit.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const palm = new THREE.Group();
  const random = seeded(seed);
  const phase = 2 * Math.PI * random();
  const bark = mat('bark');
  const trunkProfile = [[0, 0], [0.29, 0], [0.31, 0.12]];
  const crownHeight = 6.15;
  const crownX = 0.79 * Math.cos(phase);
  const crownZ = 0.79 * Math.sin(phase);
  for (let i = 1; i <= 47; i++) {
    const y = crownHeight * i / 47;
    const radius = 0.255 - 0.085 * i / 47;
    trunkProfile.push([radius + 0.019, y - 0.060], [radius - 0.007, y]);
  }
  trunkProfile.push([0.24, crownHeight + 0.10], [0.16, crownHeight + 0.24], [0, crownHeight + 0.27]);
  const trunk = new THREE.LatheGeometry(trunkProfile.map(point => new THREE.Vector2(...point)), 24);
  const positions = trunk.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const fraction = positions.getY(i) / crownHeight;
    const curve = 0.22 * Math.sin(Math.PI * fraction) * fraction;
    positions.setX(i, positions.getX(i) + crownX * fraction ** 1.65 - curve * Math.sin(phase));
    positions.setZ(i, positions.getZ(i) + crownZ * fraction ** 1.65 + curve * Math.cos(phase));
  }
  trunk.computeVertexNormals();
  palm.add(new THREE.Mesh(trunk, bark));

  const blade = new THREE.SphereGeometry(1, 8, 6);
  const frondCount = 14;
  const leafletCount = 11;
  const leaflets = new THREE.InstancedMesh(blade, mat('leaf_olive'), frondCount * leafletCount * 2);
  const fruit = new THREE.InstancedMesh(blade, mat('ochre'), 18);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const root = new THREE.Vector3(crownX, crownHeight + 0.04, crownZ);
  let index = 0;
  for (let i = 0; i < frondCount; i++) {
    const angle = phase + i * 2.399;
    const axis = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    const width = new THREE.Vector3(-axis.z, 0, axis.x);
    const radius = 2.03 + 1.13 * random();
    const arch = 0.50 + 0.52 * random() + (i > 9 ? 0.67 : 0);
    const drop = i > 9 ? -0.22 : 0.55 + 0.51 * random();
    const point = t => root.clone().addScaledVector(axis, radius * t)
      .addScaledVector(up, Math.sin(Math.PI * t) * arch - t * t * drop);
    let from = root;
    for (let j = 1; j <= 8; j++) {
      const to = point(j / 8);
      stem(palm, from, to, 0.055 - j * 0.005, 0.051 - j * 0.005, mat('leaf_dark'));
      from = to;
    }
    for (let j = 0; j < leafletCount; j++) {
      const t = 0.13 + j * 0.076;
      const span = 0.25 + 0.67 * Math.sin(Math.PI * t);
      for (const side of [-1, 1]) {
        const start = point(t);
        const end = start.clone().addScaledVector(width, span * side).addScaledVector(axis, 0.39)
          .addScaledVector(up, -0.16 - 0.16 * t);
        const direction = end.clone().sub(start);
        dummy.position.copy(start).lerp(end, 0.5);
        dummy.quaternion.setFromUnitVectors(up, direction.clone().normalize());
        dummy.scale.set(0.087 - 0.026 * t, direction.length() * 0.53, 0.025);
        dummy.updateMatrix();
        leaflets.setMatrixAt(index++, dummy.matrix);
      }
    }
  }
  for (let bunch = 0; bunch < 3; bunch++) {
    const angle = phase + 2.1 * bunch;
    const x = crownX + 0.24 * Math.cos(angle);
    const z = crownZ + 0.24 * Math.sin(angle);
    stem(palm, root, new THREE.Vector3(x, crownHeight - 0.29, z), 0.025, 0.012, bark);
    for (let i = 0; i < 6; i++) {
      dummy.position.set(x + 0.041 * Math.cos(i * 2.4), crownHeight - 0.23 - 0.050 * i,
        z + 0.041 * Math.sin(i * 2.4));
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(0.049, 0.070, 0.045);
      dummy.updateMatrix();
      fruit.setMatrixAt(bunch * 6 + i, dummy.matrix);
    }
  }
  palm.add(leaflets, fruit);
  return palm;
}
