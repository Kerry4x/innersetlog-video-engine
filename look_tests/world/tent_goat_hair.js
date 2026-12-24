import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'goat-hair camp tent',
  role: 'stands on',
  size: [7.6, 2.22, 5.7],
  source: 'TEXT: tents (1 Kings 12:16). GUESS: the goat-hair canopy, pole arrangement, and rigging.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const tent = new THREE.Group();
  const random = seeded(seed);
  const cloth = mat('goat_hair');
  const wood = mat('olive_wood');
  const rope = mat('rope');
  const ridge = 2.22;
  const eave = 1.48;
  const halfWidth = 3.28;

  function rod(a, b, base, tip, material) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const vector = to.clone().sub(from);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(tip, base, vector.length(), 8), material);
    mesh.position.copy(from.addScaledVector(vector, 0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vector.normalize());
    tent.add(mesh);
  }

  // A closed cross-section gives the canopy thickness and a sag between supports.
  const cut = new THREE.Shape();
  cut.moveTo(-1.63, eave);
  cut.quadraticCurveTo(-0.83, 1.72, 0, ridge);
  cut.quadraticCurveTo(0.8, 1.71, 1.63, eave - 0.03);
  cut.lineTo(1.63, eave - 0.06);
  cut.quadraticCurveTo(0.8, 1.68, 0, ridge - 0.03);
  cut.quadraticCurveTo(-0.83, 1.69, -1.63, eave - 0.03);
  cut.closePath();
  const roofGeometry = new THREE.ExtrudeGeometry(cut, { depth: 2 * halfWidth, bevelEnabled: false, curveSegments: 12, steps: 18 });
  roofGeometry.rotateY(Math.PI / 2);
  roofGeometry.translate(-halfWidth, 0, 0);
  const vertices = roofGeometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const span = x < 0.12 ? (x + 3.06) / 3.18 : (x - 0.12) / 2.94;
    const sag = 0.06 * Math.sin(Math.PI * THREE.MathUtils.clamp(span, 0, 1)) ** 2;
    vertices.setY(i, y - sag * THREE.MathUtils.smoothstep(y, eave - 0.04, ridge));
  }
  roofGeometry.computeVertexNormals();
  tent.add(new THREE.Mesh(roofGeometry, cloth));

  function skirt(width, height, x, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.035), cloth);
    mesh.position.set(x, height / 2 + 0.025, z);
    tent.add(mesh);
  }
  skirt(6.5, 1.42, 0, -1.62);
  skirt(0.76, 1.45, -2.87, 1.61);
  skirt(0.60, 1.45, 2.96, 1.61);

  for (const x of [-3.06, 0.12, 3.06]) {
    rod([x - 0.05, 0, 0], [x, ridge - 0.02, 0], 0.043, 0.036, wood);
    rod([x, 0, 1.6], [x, eave - 0.015, 1.59], 0.037, 0.03, wood);
    rod([x, 0, -1.60], [x, eave - 0.045, -1.59], 0.037, 0.03, wood);
  }

  for (const side of [-1, 1]) {
    for (const x of [-3.06, -1.00, 1.04, 3.06]) {
      const anchorX = x + Math.sign(x) * (0.48 + random() * 0.31);
      const anchorZ = side * (2.59 + random() * 0.22);
      rod([anchorX, 0, anchorZ], [anchorX, 0.19, anchorZ], 0.036, 0.027, wood);
      const lipY = side > 0 ? eave : eave - 0.03;
      rod([x, lipY - 0.02, side * 1.61], [anchorX, 0.11, anchorZ], 0.012, 0.012, rope);
    }
  }

  return tent;
}
