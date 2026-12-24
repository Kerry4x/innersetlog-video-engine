import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'woven carrying basket',
  role: 'stands on',
  size: [0.69, 0.63, 0.69],
  source: 'GUESS: shallow woven basket with a bound rim and a carrying handle.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const basket = new THREE.Group();
  const random = seeded(seed);
  const fibre = mat('rope');
  const bind = mat('olive_wood');
  const profile = [[0, 0], [0.20, 0], [0.22, 0.035], [0.25, 0.10],
    [0.30, 0.22], [0.325, 0.32], [0.319, 0.337], [0.298, 0.324],
    [0.277, 0.23], [0.204, 0.07], [0.181, 0.04], [0, 0.04]];
  basket.add(new THREE.Mesh(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 40), fibre));
  const hoops = [[0.052, 0.232], [0.083, 0.246], [0.113, 0.26], [0.144, 0.273],
    [0.175, 0.286], [0.206, 0.299], [0.237, 0.309], [0.268, 0.317],
    [0.299, 0.325], [0.33, 0.326]];
  for (const [row, [y, radius]] of hoops.entries()) {
    const rim = row === hoops.length - 1;
    const geometry = new THREE.TorusGeometry(radius, rim ? 0.014 : 0.009, 5, 48);
    const p = geometry.attributes.position;
    if (!rim) {
      for (let i = 0; i < p.count; i++) {
        const angle = Math.atan2(p.getY(i), p.getX(i));
        const weave = 1 + 0.009 * Math.cos(12 * angle + row * Math.PI);
        p.setX(i, p.getX(i) * weave);
        p.setY(i, p.getY(i) * weave);
      }
      geometry.computeVertexNormals();
    }
    const band = new THREE.Mesh(geometry, rim ? bind : fibre);
    band.rotation.x = -Math.PI / 2;
    band.position.y = y;
    basket.add(band);
  }

  const ribs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.007, 0.009, 1, 6), bind, 24);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ribs.count; i++) {
    const angle = i * 2 * Math.PI / ribs.count + 0.02 * random();
    const from = new THREE.Vector3(0.21 * Math.cos(angle), 0.055, 0.21 * Math.sin(angle));
    const underHandle = i === 0 || i === ribs.count / 2;
    const rimRadius = underHandle ? 0.313 : 0.323;
    const to = new THREE.Vector3(rimRadius * Math.cos(angle), underHandle ? 0.305 : 0.325, rimRadius * Math.sin(angle));
    const direction = to.clone().sub(from);
    dummy.position.copy(from).addScaledVector(direction, 0.5);
    dummy.scale.y = direction.length();
    dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
  }
  basket.add(ribs);

  const handle = new THREE.Shape();
  handle.moveTo(-0.313, 0.306);
  handle.bezierCurveTo(-0.32, 0.715, 0.32, 0.715, 0.313, 0.306);
  handle.lineTo(0.288, 0.306);
  handle.bezierCurveTo(0.291, 0.676, -0.291, 0.676, -0.288, 0.306);
  handle.closePath();
  basket.add(new THREE.Mesh(new THREE.ExtrudeGeometry(handle, {
    depth: 0.028, curveSegments: 14, bevelEnabled: true, bevelSegments: 1, bevelSize: 0.005, bevelThickness: 0.005,
  }).translate(0, 0, -0.014), bind));
  return basket;
}
