import * as THREE from 'three';
import { mat, seeded } from './materials.js';
import { clayLeaf, woodyLimb } from './plant_parts.js';

export const SPEC = {
  name: 'rounded dry thorn bush',
  role: 'stands on',
  size: [1.85, 1.33, 1.90],
  source: 'TEXT: thorns and briers (Isaiah 7:23–24). GUESS: a low, tangled hill-country shrub.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const shrub = new THREE.Group();
  const random = seeded(seed);
  const bark = mat('bark').clone();
  bark.color.lerp(mat('earth_dark').color, 0.23);
  const leaf = mat('leaf_olive').clone();
  leaf.color.lerp(mat('leaf_dark').color, 0.39);
  const phase = random() * 2 * Math.PI;
  const count = 16;
  const leaves = new THREE.InstancedMesh(clayLeaf(3, 0.055), leaf, count * 4);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const angle = phase + i * 2.399;
    const direction = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    const cross = new THREE.Vector3(-direction.z, 0, direction.x);
    const length = 0.32 + 0.58 * random();
    const height = 0.71 + 0.49 * random() - 0.21 * length;
    const root = direction.clone().multiplyScalar(0.035 + 0.033 * random());
    const curve = new THREE.CatmullRomCurve3([
      root,
      new THREE.Vector3(0, height * 0.33, 0).addScaledVector(direction, length * 0.15).addScaledVector(cross, -0.13),
      new THREE.Vector3(0, height * 0.79, 0).addScaledVector(direction, length * 0.44).addScaledVector(cross, 0.12),
      new THREE.Vector3(0, height + 0.15, 0).addScaledVector(direction, length * 0.72),
      new THREE.Vector3(0, height - 0.04, 0).addScaledVector(direction, length).addScaledVector(cross, -0.09),
    ]);
    woodyLimb(shrub, curve.points, [0.036, 0.030, 0.021, 0.014, 0.0027], bark, angle,
      { segments: 20, sides: 12 });
    for (let j = 0; j < 4; j++) {
      const sign = j % 2 === 0 ? -1 : 1;
      const from = curve.getPointAt(0.31 + j * 0.153);
      const ray = from.clone().addScaledVector(cross, sign * (0.10 + 0.13 * random()));
      ray.y += 0.12 + 0.09 * random();
      const tip = ray.clone().addScaledVector(direction, 0.17 + 0.052 * random());
      tip.y -= 0.095 + 0.04 * random();
      woodyLimb(shrub, [from, ray, tip], [0.019, 0.011, 0.002], bark, angle + j,
        { segments: 12, sides: 9 });
      const fork = from.clone().lerp(ray, 0.68);
      const needle = fork.clone().addScaledVector(cross, sign * 0.11);
      needle.y += 0.103;
      woodyLimb(shrub, [fork, fork.clone().lerp(needle, 0.54), needle], [0.013, 0.007, 0.0016], bark,
        j, { segments: 6, sides: 7 });
      dummy.position.copy(ray).lerp(tip, 0.35);
      dummy.rotation.set(0.61 * sign, angle, -0.31 * sign);
      dummy.scale.setScalar(0.70 + 0.48 * random());
      dummy.updateMatrix();
      leaves.setMatrixAt(i * 4 + j, dummy.matrix);
    }
  }
  shrub.add(leaves);
  return shrub;
}
