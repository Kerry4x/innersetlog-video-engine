import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'low potter’s wheel',
  role: 'stands on',
  size: [1.15, 0.71, 0.74],
  source: 'TEXT: a potter working at the wheels (Jeremiah 18:3). GUESS: a low benchless wheel with a stone bearing and wooden head.',
  by: 'codex',
};

function turned(profile, material, { seed, roughness = 0.02, rimRipple = 0 } = {}) {
  const geometry = new THREE.LatheGeometry(profile.map(point => new THREE.Vector2(...point)), 48);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const angle = Math.atan2(z, x);
    const uneven = 1 + roughness * (Math.sin(3 * angle + seed) + 0.4 * Math.cos(7 * angle + 2 * seed));
    const y = p.getY(i);
    const press = rimRipple * THREE.MathUtils.smoothstep(y, 0.07, 0.12) * Math.sin(3 * angle + seed);
    p.setXYZ(i, x * uneven, y + press, z * uneven);
  }
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

export function build({ seed = 1 } = {}) {
  const wheel = new THREE.Group();
  const random = seeded(seed);
  const phase = random() * Math.PI * 2;
  const stand = turned([[0, 0], [0.25, 0], [0.28, 0.022], [0.257, 0.104], [0.205, 0.187],
    [0.162, 0.29], [0.155, 0.44], [0.145, 0.458], [0.071, 0.458], [0.059, 0.405], [0, 0.396]],
  mat('limestone_dark'), { seed: phase, roughness: 0.045 });
  const shaft = turned([[0, 0.397], [0.058, 0.397], [0.065, 0.439], [0.065, 0.547], [0, 0.547]],
    mat('cedar_dark'), { seed: phase, roughness: 0.005 });
  const head = turned([[0, 0.517], [0.08, 0.517], [0.08, 0.499], [0.164, 0.499], [0.174, 0.518],
    [0.326, 0.522], [0.367, 0.539], [0.372, 0.570], [0.356, 0.584], [0.290, 0.586], [0, 0.587]],
  mat('olive_wood'), { seed: phase, roughness: 0.008 });
  const wetClay = mat('terracotta').clone();
  wetClay.color.lerp(mat('earth_dark').color, 0.26);
  const workpiece = turned([[0, 0], [0.09, 0], [0.107, 0.008], [0.104, 0.026], [0.118, 0.042],
    [0.116, 0.055], [0.118, 0.069], [0.115, 0.084], [0.109, 0.099], [0.105, 0.114],
    [0.094, 0.123], [0.082, 0.122], [0.076, 0.103], [0.084, 0.078], [0.082, 0.053],
    [0.063, 0.03], [0, 0.024]], wetClay, { seed: phase, roughness: 0.032, rimRipple: 0.006 });
  workpiece.position.set(-0.005, 0.586, 0.006);
  const bowl = turned([[0, 0], [0.097, 0], [0.132, 0.026], [0.167, 0.078], [0.169, 0.093],
    [0.157, 0.099], [0.147, 0.083], [0.118, 0.044], [0.081, 0.028], [0, 0.026]],
  mat('terracotta_pale'), { seed: phase + 1, roughness: 0.043 });
  bowl.position.set(0.61, 0, 0.18);
  const basinWater = mat('water').clone();
  basinWater.color.lerp(mat('earth').color, 0.30);
  const water = turned([[0, 0.062], [0.128, 0.062], [0.133, 0.069], [0, 0.07]],
    basinWater, { seed: phase, roughness: 0 });
  bowl.add(water);
  wheel.add(stand, shaft, head, workpiece, bowl);
  return wheel;
}
