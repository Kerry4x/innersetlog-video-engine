import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'stone well with a windlass',
  role: 'stands on',
  size: [2.27, 2.31, 2.0],
  source: 'GUESS: stone-lined well and timber winding gear for the Shechem set.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const well = new THREE.Group();
  const random = seeded(seed);
  function mesh(geometry, material, x, y, z) {
    const part = new THREE.Mesh(geometry, mat(material));
    part.position.set(x, y, z);
    well.add(part);
    return part;
  }
  const box = new RoundedBoxGeometry(1, 1, 1, 1, 0.08);
  function block(x, y, z, w, h, d) {
    mesh(box, 'olive_wood', x, y, z).scale.set(w, h, d);
  }
  const disk = mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.13, 36), 'limestone_dark', 0, 0.065, 0);
  disk.name = 'well base';
  mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.024, 36), 'water', 0, 0.143, 0);

  const count = 9;
  for (let row = 0; row < 4; row++) {
    const outer = row === 3 ? 1 : 0.94;
    const inner = row === 3 ? 0.66 : 0.70;
    const height = 0.235;
    for (let i = 0; i < count; i++) {
      const a = (i + row * 0.45) * 2 * Math.PI / count;
      const b = a + 2 * Math.PI / count - 0.014;
      const profile = new THREE.Shape();
      profile.absarc(0, 0, outer - 0.015, a, b, false);
      profile.lineTo((inner + 0.015) * Math.cos(b), (inner + 0.015) * Math.sin(b));
      profile.absarc(0, 0, inner + 0.015, b, a, true);
      profile.closePath();
      const stone = new THREE.ExtrudeGeometry(profile, {
        depth: height - 0.03, curveSegments: 5, bevelEnabled: true,
        bevelSegments: 1, bevelThickness: 0.015, bevelSize: 0.015,
      });
      stone.rotateX(-Math.PI / 2);
      mesh(stone, random() < 0.13 ? 'ashlar' : 'limestone', 0, 0.12 + row * height + 0.015, 0);
    }
  }
  for (const x of [-0.81, 0.81]) {
    block(x, 1.60, 0, 0.20, 1.36, 0.21);
    block(x, 2.23, 0, 0.30, 0.16, 0.27);
  }
  const shaft = mesh(new THREE.CylinderGeometry(0.071, 0.071, 2.01, 12), 'cedar_dark', 0, 2.07, 0);
  shaft.rotation.z = Math.PI / 2;
  const pulley = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.27, 18), 'olive_wood', 0, 2.07, 0);
  pulley.rotation.z = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.61, 8), 'rope', 0.05, 1.11, 0.12);
  block(1.04, 2.00, 0, 0.09, 0.26, 0.09);
  block(1.14, 1.89, 0, 0.25, 0.075, 0.075);
  return well;
}
