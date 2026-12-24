import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'wind-leaning rows of ripe barley',
  role: 'ground',
  size: [7.4, 1.3, 7.6],
  source: 'TEXT: barley harvest (Ruth 1:22). GUESS: the density and appearance of this ripe stand.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const field = new THREE.Group();
  const random = seeded(seed);
  const marks = [];
  for (let row = -5; row <= 5; row++) {
    for (let col = -15; col <= 15; col++) {
      const x = row * 0.58 + (random() - 0.5) * 0.40;
      const z = col * 0.236 + (random() - 0.5) * 0.26;
      const edge = Math.hypot(x / 3.95, z / 4.50);
      const thinned = THREE.MathUtils.smoothstep(edge, 0.64, 1.13);
      if (random() >= 0.88 * thinned) marks.push({ x, z, height: (0.62 + 0.30 * random()) * (1 - 0.19 * thinned) });
    }
  }
  const kernelGeo = new THREE.SphereGeometry(1, 10, 10);
  const p = kernelGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const grain = 1 + 0.13 * Math.cos(19 * y + 4.3 * Math.atan2(x, z));
    p.setXYZ(i, x * grain, y, z * grain);
  }
  kernelGeo.computeVertexNormals();
  const straw = mat('ochre').clone();
  straw.color.lerp(mat('wool_cream').color, 0.46);
  const topColor = straw.clone();
  topColor.color.lerp(mat('terracotta_pale').color, 0.16);
  const bladesGeo = new THREE.SphereGeometry(1, 8, 6);
  const thin = bladesGeo.attributes.position;
  for (let i = 0; i < thin.count; i++) {
    const y = thin.getY(i);
    thin.setX(i, thin.getX(i) * (0.78 - 0.12 * y) - 0.13 * y * y);
  }
  bladesGeo.computeVertexNormals();
  const stalks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.010, 1, 7), straw, marks.length * 2);
  const kernels = new THREE.InstancedMesh(kernelGeo, topColor, marks.length);
  const awns = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0009, 0.004, 1, 4), straw, marks.length * 4);
  const blades = new THREE.InstancedMesh(bladesGeo, straw, marks.length * 2);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const groundBox = new THREE.Box3();
  stalks.geometry.computeBoundingBox();

  function setSegment(batch, index, start, tip, xScale, zScale, scale = 1, root = false) {
    const delta = tip.clone().sub(start);
    dummy.position.copy(start).lerp(tip, 0.5);
    dummy.quaternion.setFromUnitVectors(up, delta.clone().normalize());
    dummy.scale.set(xScale, scale * delta.length(), zScale);
    dummy.updateMatrix();
    if (root) {
      groundBox.copy(stalks.geometry.boundingBox).applyMatrix4(dummy.matrix);
      const settle = -groundBox.min.y;
      dummy.position.y += settle;
      dummy.updateMatrix();
    }
    batch.setMatrixAt(index, dummy.matrix);
  }

  for (const [i, { x, z, height }] of marks.entries()) {
    const rise = 0.40 + 0.61 * random();
    const root = new THREE.Vector3(x, 0, z);
    const elbow = new THREE.Vector3(x + 0.045 * rise, height * 0.62, z + 0.02);
    const head = new THREE.Vector3(x + 0.24 * rise, height, z + 0.10 * rise);
    setSegment(stalks, 2 * i, root, elbow, 1.1, 1.1, 1, true);
    setSegment(stalks, 2 * i + 1, elbow, head, 0.86, 0.86);
    const core = head.clone().add(new THREE.Vector3(0.108 * rise, 0.137, 0.046 * rise));
    setSegment(kernels, i, head, core, 0.036, 0.033, 0.60);
    for (let j = 0; j < 4; j++) {
      const angle = j * Math.PI / 2;
      const start = head.clone().lerp(core, 0.43 + 0.09 * j);
      const tip = core.clone().add(new THREE.Vector3(0.07 * Math.cos(angle) + 0.10 * rise,
        0.13 + 0.04 * random(), 0.042 * Math.sin(angle) + 0.07 * rise));
      setSegment(awns, i * 4 + j, start, tip, 1, 1);
    }
    for (const [j, side] of [-1, 1].entries()) {
      const leaf = elbow.clone().lerp(head, j * 0.39);
      const tip = leaf.clone().add(new THREE.Vector3(0.21 * rise, 0.071 + 0.047 * j, side * 0.15));
      setSegment(blades, i * 2 + j, leaf, tip, 0.028, 0.011, 0.53);
    }
  }
  field.add(stalks, kernels, awns, blades);
  return field;
}
