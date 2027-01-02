import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'rock-cut tomb with a rolling stone',
  role: 'ground',
  size: [7.5, 3.6, 8.6],
  source: 'TEXT: a rock-cut tomb and a rolled stone (Matthew 27:60). GUESS: the ground, chamber and stone track in this scene.',
  by: 'codex',
};

export function build({ seed = 1, open = 1 } = {}) {
  const set = new THREE.Group();
  const random = seeded(seed);
  const grade = 0.15;
  const earth = mat('earth', { repeat: [3, 4] });
  const pale = mat('limestone_dark', { repeat: [3, 2] });
  const interior = mat('fieldstone');
  const ground = new THREE.Mesh(new THREE.BoxGeometry(7.5, grade, 8.6), earth);
  ground.position.set(0, grade / 2, 0);
  set.add(ground);
  function block(w, h, d, x, y, z, material, radius = 0.039) {
    const piece = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material);
    piece.position.set(x, y, z);
    set.add(piece);
    return piece;
  }
  const opening = new THREE.Shape();
  opening.moveTo(-3.35, 0);
  opening.lineTo(-3.57, 0.8);
  opening.lineTo(-3.05, 2.76);
  opening.lineTo(-1.96, 3.16);
  opening.lineTo(0.85, 3.24);
  opening.lineTo(2.46, 3.17);
  opening.lineTo(3.35, 2.40);
  opening.lineTo(3.55, 0.6);
  opening.lineTo(3.36, 0);
  opening.lineTo(0.65, 0);
  opening.lineTo(0.65, 1.66);
  opening.quadraticCurveTo(0.62, 1.82, 0.49, 1.82);
  opening.lineTo(-0.59, 1.82);
  opening.quadraticCurveTo(-0.72, 1.81, -0.72, 1.64);
  opening.lineTo(-0.72, 0);
  opening.closePath();
  const wall = new THREE.ExtrudeGeometry(opening, {
    depth: 0.68, bevelEnabled: true, bevelThickness: 0.077, bevelSize: 0.07,
    bevelSegments: 3, curveSegments: 10,
  });
  const vp = wall.attributes.position;
  const phase = random() * Math.PI * 2;
  for (let i = 0; i < vp.count; i++) {
    const x = vp.getX(i), y = vp.getY(i), z = vp.getZ(i);
    const far = THREE.MathUtils.smoothstep(Math.abs(x), 0.72, 2.28);
    vp.setXYZ(i, x + far * 0.09 * Math.cos(y * 4.1 + phase),
      Math.max(0, y + far * 0.057 * Math.sin(x * 3.7 + y * 5.1)), z
      + far * 0.073 * Math.sin(x * 6.2 + y * 4.1 + phase));
  }
  wall.computeVertexNormals();
  const facade = new THREE.Mesh(wall, pale);
  facade.position.set(0, grade, 0.09);
  set.add(facade);

  for (const x of [-2.04, 2.04]) block(1.50, 2.72, 3.74, x, grade + 1.36, -1.84, pale, 0.086);
  block(5.72, 0.67, 3.66, 0, 2.67, -1.83, pale, 0.089);
  block(5.64, 2.83, 0.65, 0, grade + 1.41, -3.44, interior, 0.077);
  block(0.73, 0.31, 2.11, -0.89, grade + 0.153, -2.04, interior, 0.042);

  const laneY = grade + 0.065;
  for (const z of [0.81, 1.155]) {
    block(4.68, 0.124, 0.144, 0.84, grade + 0.062, z, interior);
  }
  block(4.63, 0.065, 0.282, 0.83, grade + 0.0315, 0.982, pale);
  const disk = new THREE.CylinderGeometry(1.061, 1.075, 0.235, 48, 7);
  const d = disk.attributes.position;
  for (let i = 0; i < d.count; i++) {
    const x = d.getX(i), z = d.getZ(i);
    const a = Math.atan2(x, z);
    const wear = 1 + 0.021 * Math.cos(7 * a + phase) + 0.012 * Math.sin(12 * a);
    d.setXYZ(i, x * wear, d.getY(i), z * wear);
  }
  disk.rotateX(Math.PI / 2);
  disk.computeBoundingBox();
  disk.computeVertexNormals();
  const stone = new THREE.Mesh(disk, mat('limestone'));
  stone.position.set(1.90 * THREE.MathUtils.clamp(open, 0, 1) - 0.025,
    laneY - disk.boundingBox.min.y, 0.979);
  set.add(stone);
  set.userData.anchor = { threshold: [0, grade, 0.81], ledge: [-0.89, grade + 0.31, -2.04] };
  return set;
}
