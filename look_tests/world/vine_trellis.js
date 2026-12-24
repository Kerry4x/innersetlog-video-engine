import * as THREE from 'three';
import { mat, seeded } from './materials.js';
import { stem, clayLeaf, woodyLimb } from './plant_parts.js';

export const SPEC = {
  name: 'tied grapevine trellis',
  role: 'stands on',
  size: [3.35, 2.08, 1.28],
  source: 'TEXT: vines in the land (Deuteronomy 8:8). GUESS: lashings, height and vine training.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const group = new THREE.Group();
  const random = seeded(seed);
  const wood = mat('olive_wood');
  const bark = mat('bark');
  const fibre = mat('rope');
  for (const x of [-1.48, 0.02, 1.47]) {
    stem(group, new THREE.Vector3(x, 0, 0), new THREE.Vector3(x + 0.045, 1.82, 0.02), 0.066, 0.044, wood);
    for (const y of [0.90, 1.62]) {
      for (const offset of [-0.022, 0.021]) {
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.077, 0.011, 7, 16), fibre);
        tie.position.set(x + 0.035, y + offset, 0.024);
        tie.rotation.x = Math.PI / 2;
        tie.scale.set(0.79, 1.18, 1);
        group.add(tie);
      }
    }
  }
  for (const y of [0.90, 1.62]) {
    stem(group, new THREE.Vector3(-1.59, y, 0.047), new THREE.Vector3(1.59, y - 0.022, 0.055), 0.046, 0.036, wood);
  }
  const leafTint = mat('leaf_olive').clone();
  leafTint.color.lerp(mat('leaf_dark').color, 0.34).lerp(mat('indigo').color, 0.13);
  const leafCount = 56;
  const foliage = new THREE.InstancedMesh(clayLeaf(5, 0.20), leafTint, leafCount);
  const grapeSkin = mat('royal_purple').clone();
  grapeSkin.color.lerp(mat('goat_hair').color, 0.31);
  const links = [
    [-1.36, 0, 0.22], [-1.31, 0.30, 0.20], [-1.49, 0.62, 0.10],
    [-1.57, 0.94, 0.04], [-1.46, 1.23, -0.03], [-1.38, 1.56, 0.10],
    [-0.97, 1.62, 0.17], [-0.58, 1.68, 0.076], [-0.10, 1.63, 0.103],
    [0.34, 1.58, 0.12], [0.72, 1.68, 0.03], [1.13, 1.62, 0.07], [1.47, 1.70, 0.15],
  ].map(p => new THREE.Vector3(...p));
  const phase = 2 * Math.PI * random();
  woodyLimb(group, links, [0.098, 0.092, 0.083, 0.071, 0.056, 0.047,
    0.042, 0.036, 0.031, 0.027, 0.023, 0.018, 0.006],
  bark, phase, { segments: 69, sides: 18 });
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 7; i++) {
    const base = links[i + 5];
    const dir = i % 2 === 0 ? 1 : -1;
    const midpoint = base.clone().add(new THREE.Vector3(0.065, 0.103, dir * 0.119));
    const tip = midpoint.clone().add(new THREE.Vector3(0.105 * dir, 0.078, dir * 0.174));
    woodyLimb(group, [base, midpoint, tip], [0.027, 0.016, 0.006], bark, phase + i,
      { segments: 12, sides: 11 });
    for (let j = 0; j < 8; j++) {
      const angle = j * 2.399 + i * 0.37;
      dummy.position.copy(base).lerp(tip, 0.22 + 0.10 * j);
      dummy.position.add(new THREE.Vector3(0.135 * Math.cos(angle), 0.039 + 0.064 * Math.sin(angle),
        0.122 * Math.sin(angle)));
      dummy.rotation.set(0.57 * Math.sin(angle), angle, 0.46 * Math.cos(angle));
      dummy.scale.setScalar(0.82 + 0.44 * random());
      dummy.updateMatrix();
      foliage.setMatrixAt(i * 8 + j, dummy.matrix);
    }
    if (i % 2 === 0) {
      const coil = Array.from({ length: 15 }, (_, j) => {
        const t = j / 14;
        const a = 2 * Math.PI * t;
        return midpoint.clone().add(new THREE.Vector3(0.072 * Math.sin(a), 0.071 * Math.cos(a) - 0.073,
          0.12 * t * dir));
      });
      woodyLimb(group, coil, [0.012, 0.009, 0.006, 0.0025], bark, i, { segments: 16, sides: 8 });
    }
  }
  group.add(foliage);

  for (let b = 0; b < 6; b++) {
    const base = links[b + 6].clone();
    const scale = 0.72 + 0.49 * random();
    const direction = b % 2 === 0 ? 1 : -1;
    const top = base.clone().add(new THREE.Vector3(0.09, -0.12, direction * 0.19));
    woodyLimb(group, [base, base.clone().lerp(top, 0.58), top], [0.021, 0.015, 0.007], bark, b,
      { segments: 8, sides: 9 });
    const berry = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 11, 8), grapeSkin, 18);
    const tail = top.clone();
    tail.y -= 0.213 * scale;
    stem(group, tail, top, 0.008, 0.011, bark);
    for (let i = 0; i < berry.count; i++) {
      const fraction = i / (berry.count - 1);
      const angle = i * 2.399 + b;
      const radius = 0.076 * scale * (1 - fraction * 0.80);
      dummy.position.copy(top).add(new THREE.Vector3(radius * Math.cos(angle), -0.208 * scale * fraction,
        radius * Math.sin(angle)));
      const axis = new THREE.Vector3(top.x, dummy.position.y, top.z);
      stem(group, axis, dummy.position, 0.007, 0.0045, bark);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(0.039 * scale, 0.047 * scale, 0.037 * scale);
      dummy.updateMatrix();
      berry.setMatrixAt(i, dummy.matrix);
    }
    group.add(berry);
  }
  return group;
}
