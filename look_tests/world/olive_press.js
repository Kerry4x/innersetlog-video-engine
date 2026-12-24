import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'weighted olive beam press',
  role: 'stands on',
  size: [1.64, 1.81, 3.94],
  source: 'GUESS: an olive beam press with stacked mats, stone anchorage, and suspended stone loads.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const press = new THREE.Group();
  const random = seeded(seed);
  function part(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, mat(material));
    mesh.position.set(x, y, z);
    press.add(mesh);
    return mesh;
  }

  function block(w, h, d, material, x, y, z, bevel = 0.026) {
    return part(new RoundedBoxGeometry(w, h, d, 1, bevel), material, x, y, z);
  }

  const back = -1.60;
  const bedZ = -0.67;
  const level = 1.54;
  for (const x of [-0.42, 0.42]) {
    for (let row = 0; row < 4; row++) {
      const height = row === 3 ? 0.52 : 0.36;
      block(0.65, height, 0.71, row === 1 ? 'limestone_dark' : 'limestone',
        x + (random() - 0.5) * 0.041, row * 0.35 + height / 2, back);
    }
  }
  block(1.43, 0.25, 0.74, 'limestone', 0, 1.68, back);
  block(0.30, 0.23, 3.94, 'olive_wood', 0, level, -0.01, 0.029);
  block(1.23, 0.13, 0.18, 'olive_wood', 0, level - 0.035, 1.69, 0.019);
  part(new THREE.CylinderGeometry(0.079, 0.079, 1.50, 12), 'olive_wood', 0, level, back).rotation.z = Math.PI / 2;

  const basin = [[0, 0], [0.70, 0], [0.80, 0.09], [0.82, 0.26], [0.78, 0.33],
    [0.60, 0.32], [0.55, 0.23], [0, 0.23]];
  part(new THREE.LatheGeometry(basin.map(p => new THREE.Vector2(...p)), 42), 'limestone', 0, 0, bedZ);
  for (let i = 0; i < 7; i++) {
    const radius = 0.50 + random() * 0.024;
    const mat = part(new THREE.CylinderGeometry(radius, radius * 1.02, 0.059, 20), i % 3 === 1 ? 'earth_dark' : 'rope',
      (random() - 0.5) * 0.056, 0.252 + i * 0.053, bedZ + (random() - 0.5) * 0.035);
    mat.rotation.y = 0.16 * i;
  }
  block(0.88, 0.13, 0.85, 'olive_wood', 0, 0.625, bedZ);
  const plungerFoot = 0.688;
  const plungerHead = level - 0.105;
  block(0.27, plungerHead - plungerFoot, 0.28, 'olive_wood', 0,
    (plungerHead + plungerFoot) / 2, bedZ);

  for (const [x, radius, low] of [[-0.48, 0.32, 0.27], [0.48, 0.28, 0.43]]) {
    const z = 1.69;
    const weight = part(new THREE.IcosahedronGeometry(1, 2), 'fieldstone', x, low + radius, z);
    weight.scale.set(radius, radius, radius * 0.86);
    const wrap = [];
    const stoneTie = low + radius * 0.66;
    wrap.push(new THREE.Vector3(x - radius * 0.94, stoneTie, z));
    wrap.push(new THREE.Vector3(x - radius * 1.04, low + radius * 1.28, z));
    wrap.push(new THREE.Vector3(x - 0.057, level - 0.24, z));
    for (let step = 0; step <= 40; step++) {
      const t = step / 40;
      const angle = 4 * Math.PI * t;
      wrap.push(new THREE.Vector3(x - 0.050 + 0.097 * t,
        level - 0.035 - 0.112 * Math.cos(angle), z + 0.112 * Math.sin(angle)));
    }
    wrap.push(new THREE.Vector3(x + 0.06, level - 0.25, z));
    wrap.push(new THREE.Vector3(x + radius * 1.04, low + radius * 1.28, z));
    wrap.push(new THREE.Vector3(x + radius * 0.94, stoneTie, z));
    const rope = new THREE.Shape();
    rope.absarc(0, 0, 0.017, 0, 2 * Math.PI);
    const path = new THREE.CatmullRomCurve3(wrap);
    part(new THREE.ExtrudeGeometry(rope, {
      steps: 105, curveSegments: 4, bevelEnabled: false, extrudePath: path,
    }), 'rope', 0, 0, 0);
    const band = part(new THREE.TorusGeometry(radius * 0.93, 0.022, 6, 22), 'rope', x, low + radius * 0.66, z);
    band.rotation.x = -Math.PI / 2;
    band.scale.set(1, 0.86, 1);
  }
  return press;
}
