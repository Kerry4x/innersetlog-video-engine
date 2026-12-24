import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { build as basket } from './basket.js';

export const SPEC = {
  name: 'timber market stall',
  role: 'stands on',
  size: [4.32, 2.50, 2.92],
  source: 'GUESS: simple market awning with lashed poles and a portable table.',
  by: 'codex',
};

const layouts = [
  { width: 4.0, depth: 2.65, tableX: -0.36, tableZ: 0.26, tableWidth: 2.6, cloth: 'linen' },
  { width: 3.34, depth: 2.68, tableX: 0.47, tableZ: 0.35, tableWidth: 1.85, cloth: 'wool_cream' },
  { width: 4.32, depth: 2.92, tableX: 0.18, tableZ: 0.03, tableWidth: 3.0, cloth: 'ochre' },
];

export function build({ seed = 1 } = {}) {
  const stall = new THREE.Group();
  const random = seeded(seed);
  const layout = layouts[Math.abs(Math.trunc(seed)) % layouts.length];
  const { width, depth, tableX, tableZ, tableWidth, cloth } = layout;

  function block(w, h, d, x, y, z, material) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.016), mat(material));
    mesh.position.set(x, y, z);
    stall.add(mesh);
    return mesh;
  }

  function canopyY(x, z) {
    const across = 2 * x / width;
    const length = 2 * z / depth;
    const railDistance = Math.abs(z) - (depth / 2 - 0.14);
    const free = 1 - Math.exp(-railDistance * railDistance / 0.004);
    return 2.27 - 0.19 * length + free * (
      -0.085 * (1 - across * across) * (1 - 0.45 * length * length)
      + 0.023 * Math.sin(11 * across) * length * length);
  }

  const fabric = new THREE.BoxGeometry(width, 0.035, depth, 46, 1, 24);
  const p = fabric.attributes.position;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, p.getY(i) + canopyY(p.getX(i), p.getZ(i)));
  }
  fabric.computeVertexNormals();
  stall.add(new THREE.Mesh(fabric, mat(cloth)));

  for (const side of [-1, 1]) {
    const z = side * (depth / 2 - 0.14);
    const edgeY = canopyY(width / 2 - 0.14, z) - 0.077;
    block(width - 0.08, 0.073, 0.082, 0, edgeY, z, 'olive_wood');
    for (const x of [-width / 2 + 0.14, width / 2 - 0.14]) {
      const top = canopyY(x, z) - 0.024;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.077, top, 12), mat('olive_wood'));
      pole.position.set(x, top / 2, z);
      stall.add(pole);
      for (const offset of [-0.068, -0.039, -0.012]) {
        const lashing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.010, 6, 16), mat('rope'));
        lashing.position.set(x, edgeY + offset, z);
        lashing.rotation.set(Math.PI / 2, 0, offset * 2);
        stall.add(lashing);
      }
    }
  }

  const tableDepth = 0.88;
  for (const end of [-1, 1]) {
    for (const side of [-1, 1]) {
      block(0.12, 0.58, 0.105, tableX + end * (tableWidth / 2 - 0.14), 0.29,
        tableZ + side * (tableDepth / 2 - 0.10), 'olive_wood');
    }
    block(0.13, 0.085, tableDepth - 0.07, tableX + end * (tableWidth / 2 - 0.14), 0.55, tableZ, 'olive_wood');
  }
  for (let i = 0; i < 4; i++) {
    block(tableWidth, 0.07, 0.213, tableX, 0.605, tableZ - 0.33 + i * 0.22, 'olive_wood');
  }

  const goods = basket({ seed: seed + 71 });
  goods.scale.setScalar(0.68);
  goods.position.set(tableX - tableWidth * 0.25, 0.641, tableZ - 0.12);
  goods.rotation.y = (random() - 0.5) * 0.7;
  stall.add(goods);

  // One restitched near corner; the other spans are left plain.
  const patch = block(0.33, 0.019, 0.26, -width / 2 + 0.36, 0, depth / 2 - 0.36, 'rope');
  patch.position.y = canopyY(patch.position.x, patch.position.z) + 0.013;
  patch.rotation.x = Math.atan(0.38 / depth);
  return stall;
}
