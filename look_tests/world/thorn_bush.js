import * as THREE from 'three';
import { mat, seeded } from './materials.js';
import { stem } from './plant_parts.js';

export const SPEC = {
  name: 'low dry thorn bush',
  role: 'stands on',
  size: [1.95, 1.17, 1.95],
  source: 'TEXT: thorns and briers (Isaiah 7:23–24). GUESS: a low, partly dry hill-country shrub.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const shrub = new THREE.Group();
  const random = seeded(seed);
  const wood = mat('bark');
  const leaflets = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 7), mat('leaf_olive'), 60);
  const dummy = new THREE.Object3D();
  const phase = 2 * Math.PI * random();
  for (let limb = 0; limb < 6; limb++) {
    const angle = phase + limb * 2.399;
    const dx = Math.cos(angle);
    const dz = Math.sin(angle);
    const from = new THREE.Vector3(dx * 0.15, 0, dz * 0.15);
    const crook = new THREE.Vector3(dx * 0.48, 0.39 + 0.16 * random(), dz * 0.48);
    const tip = new THREE.Vector3(dx * (0.67 + 0.16 * random()), 0.78 + 0.13 * random(),
      dz * (0.67 + 0.16 * random()));
    stem(shrub, from, crook, 0.065, 0.040, wood);
    stem(shrub, crook, tip, 0.045, 0.011, wood);
    for (let i = 0; i < 5; i++) {
      const fraction = 0.18 + i * 0.16;
      const sign = i % 2 ? -1 : 1;
      const joint = crook.clone().lerp(tip, fraction);
      const end = joint.clone().add(new THREE.Vector3(0.16 * dx + 0.17 * dz * sign,
        0.19 + 0.13 * random(), 0.16 * dz - 0.17 * dx * sign));
      stem(shrub, joint, end, 0.020, 0.003, wood);
      const thorn = joint.clone().lerp(end, 0.45);
      const barb = thorn.clone().add(new THREE.Vector3(0.062 * dz * sign, 0.081, -0.062 * dx * sign));
      stem(shrub, thorn, barb, 0.009, 0.0017, wood);
      for (let k = 0; k < 2; k++) {
        dummy.position.copy(joint).lerp(end, 0.28 + 0.28 * k);
        dummy.rotation.set(0.24 * sign, angle + k * 0.4, 0.63 * sign);
        dummy.scale.set(0.069, 0.021, 0.061);
        dummy.updateMatrix();
        leaflets.setMatrixAt(limb * 10 + i * 2 + k, dummy.matrix);
      }
    }
  }
  shrub.add(leaflets);
  return shrub;
}
