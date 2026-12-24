import * as THREE from 'three';
import { mat, seeded } from './materials.js';
import { clayLeaf, woodyLimb } from './plant_parts.js';

export const SPEC = {
  name: 'low full-crowned fig tree',
  role: 'stands on',
  size: [5.9, 3.76, 5.9],
  source: 'TEXT: sitting under a fig tree (1 Kings 4:25). GUESS: a bent fig trunk and broad, low crown.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const tree = new THREE.Group();
  const random = seeded(seed);
  const bark = mat('bark', { repeat: [2, 2] });
  const phase = random() * Math.PI * 2;
  const trunk = [[0, 0, 0], [-0.16, 0.43, -0.10], [-0.10, 0.90, 0.04],
    [0.13, 1.36, 0.11], [0.17, 1.76, 0.05], [0.061, 2.27, -0.08]].map(p => new THREE.Vector3(...p));
  woodyLimb(tree, trunk, [0.33, 0.31, 0.27, 0.23, 0.18, 0.084], bark, phase, { segments: 30, sides: 24 });
  woodyLimb(tree, [new THREE.Vector3(-0.59, 0, 0.24), new THREE.Vector3(-0.32, 0.16, 0.12), trunk[1]],
    [0.089, 0.14, 0.137], bark, phase + 2);
  woodyLimb(tree, [new THREE.Vector3(0.53, 0, -0.28), new THREE.Vector3(0.16, 0.14, -0.17), trunk[1]],
    [0.085, 0.14, 0.141], bark, phase + 3);

  const crown = new THREE.SphereGeometry(1, 18, 12);
  const verts = crown.attributes.position;
  const colours = [];
  for (let i = 0; i < verts.count; i++) {
    const x = verts.getX(i), y = verts.getY(i), z = verts.getZ(i);
    const flutes = Math.cos(x * 8 + z * 5) * Math.sin(z * 9 - y * 5);
    const fluff = 1 + 0.105 * flutes + 0.035 * Math.sin(x * 19 + z * 11);
    verts.setXYZ(i, x * fluff, y * fluff, z * fluff);
    const light = 0.88 + 0.22 * THREE.MathUtils.smoothstep(y + flutes * 0.14, -0.9, 0.73);
    colours.push(light, light, light * 0.97);
  }
  crown.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  crown.computeVertexNormals();
  const greens = mat('leaf_olive').clone();
  greens.color.lerp(mat('leaf_dark').color, 0.51).lerp(mat('indigo').color, 0.12);
  greens.vertexColors = true;
  const topGreen = mat('leaf_olive').clone();
  topGreen.color.lerp(mat('leaf_dark').color, 0.17).lerp(mat('indigo').color, 0.21);
  const masses = new THREE.InstancedMesh(crown, greens, 22);
  const leaves = new THREE.InstancedMesh(clayLeaf(5, 0.265), topGreen, 70);
  const fruits = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 9), mat('royal_purple'), 7);
  const dummy = new THREE.Object3D();

  for (let b = 0; b < 7; b++) {
    const a = phase + b * 2 * Math.PI / 7 + 0.12 * random();
    const axis = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const spread = 1.26 + 0.43 * random();
    const low = 2.43 + 0.32 * random();
    const start = trunk[3].clone().lerp(trunk[4], 0.20 + 0.55 * random());
    const elbow = start.clone().addScaledVector(axis, spread * 0.54);
    elbow.y = low - 0.53;
    const tip = new THREE.Vector3(0, low, 0).addScaledVector(axis, spread);
    const turn = new THREE.Vector3(-axis.z, 0, axis.x);
    woodyLimb(tree, [start, elbow, elbow.clone().lerp(tip, 0.72).addScaledVector(turn, 0.21), tip],
      [0.15, 0.108, 0.055, 0.017], bark, a, { sides: 16, segments: 23 });

    for (let i = 0; i < 3; i++) {
      const fan = (i - 1) * 0.47;
      const balloon = tip.clone().addScaledVector(turn, fan).addScaledVector(axis, i === 1 ? 0.33 : -0.04);
      balloon.y += 0.18 + 0.16 * random();
      const shoot = elbow.clone().lerp(tip, 0.70);
      woodyLimb(tree, [shoot, shoot.clone().lerp(balloon, 0.57), balloon],
        [0.051, 0.027, 0.008], bark, a + i, { sides: 12, segments: 12 });
      dummy.position.copy(balloon);
      dummy.rotation.set(0.10 * random(), a, -0.14 + 0.25 * random());
      dummy.scale.set(0.80 + 0.13 * random(), 0.44 + 0.12 * random(), 0.67 + 0.19 * random());
      dummy.updateMatrix();
      masses.setMatrixAt(b * 3 + i, dummy.matrix);
    }
    const stem = elbow.clone().lerp(tip, 0.87);
    const fig = stem.clone().add(new THREE.Vector3(0.035, -0.079, 0.027));
    woodyLimb(tree, [stem, stem.clone().lerp(fig, 0.55), fig], [0.012, 0.009, 0.006], bark, a,
      { sides: 8, segments: 6 });
    dummy.position.copy(fig);
    dummy.rotation.set(0.18, a, 0.23);
    dummy.scale.set(0.077, 0.090, 0.065);
    dummy.updateMatrix();
    fruits.setMatrixAt(b, dummy.matrix);
  }

  dummy.position.set(0.08, 2.95, -0.026);
  dummy.rotation.set(0, phase, 0);
  dummy.scale.set(1.36, 0.64, 1.29);
  dummy.updateMatrix();
  masses.setMatrixAt(21, dummy.matrix);
  woodyLimb(tree, [trunk[4], trunk[5], new THREE.Vector3(0.09, 2.91, -0.055)],
    [0.106, 0.065, 0.013], bark, phase, { segments: 12 });
  tree.add(masses);
  masses.computeBoundingSphere();
  const ray = new THREE.Raycaster();
  for (let i = 0; i < leaves.count; i++) {
    const angle = phase + 2.399 * i;
    const direction = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    let at;
    if (i < 33) {
      const y = 2.96 + 0.18 * Math.sin(i * 4.2);
      ray.set(new THREE.Vector3(4 * direction.x, y, 4 * direction.z), direction.clone().negate());
      const [hit] = ray.intersectObject(masses);
      at = hit ? hit.point.addScaledVector(direction, 0.018) : new THREE.Vector3(0, 2.90, 0);
      dummy.rotation.set(0.69 + 0.39 * random(), angle + Math.PI / 2, 0.34 * Math.sin(i * 1.7));
    } else {
      const r = 1.96 * Math.sqrt((i - 33 + 0.6) / (leaves.count - 33));
      ray.set(new THREE.Vector3(direction.x * r, 5, direction.z * r), new THREE.Vector3(0, -1, 0));
      const [hit] = ray.intersectObject(masses);
      at = hit ? hit.point : new THREE.Vector3(0, 3.32, 0);
      at.y += 0.017;
      dummy.rotation.set(0.21 * Math.sin(i * 2.5), angle, 0.12 * Math.cos(i * 2));
    }
    dummy.position.copy(at);
    dummy.scale.setScalar(0.80 + 0.30 * random());
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
  }
  tree.add(leaves, fruits);
  return tree;
}
