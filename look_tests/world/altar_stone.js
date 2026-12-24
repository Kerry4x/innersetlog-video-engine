import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'unhewn or horned stone altar',
  role: 'stands on',
  size: [1.7, 1.31, 1.5],
  source: 'TEXT: unhewn altar stones (Exodus 20:25) and altar horns (Exodus 27:2). GUESS: forms and proportions of the scene pieces.',
  by: 'codex',
};

export function build({ seed = 1, kind = 'unhewn' } = {}) {
  const altar = new THREE.Group();
  const random = seeded(seed);
  if (kind === 'unhewn') {
    const rock = new THREE.SphereGeometry(1, 16, 12);
    const p = rock.attributes.position;
    const phase = random() * Math.PI * 2;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const bulge = 1 + 0.12 * Math.sin(x * 5.7 + z * 5.1 + phase) * (1 - y * y);
      p.setXYZ(i, x * bulge, THREE.MathUtils.clamp(y * 1.48, -1, 1), z * bulge);
    }
    rock.computeVertexNormals();
    for (let layer = 0; layer < 3; layer++) {
      const count = layer === 2 ? 4 : 6;
      const radius = 0.395 - layer * 0.046;
      const stoneHeight = 0.163 - layer * 0.022;
      for (let i = 0; i < count; i++) {
        const a = (i + 0.20 * (layer % 2)) * 2 * Math.PI / count;
        const stone = new THREE.Mesh(rock, mat(random() < 0.32 ? 'limestone_dark' : 'fieldstone'));
        stone.scale.set(radius * 0.74 + 0.073 * random(), stoneHeight, radius * 0.64 + 0.064 * random());
        stone.position.set(radius * Math.cos(a), [0.163, 0.447, 0.681][layer], radius * Math.sin(a));
        stone.rotation.y = a + 0.2 * random();
        altar.add(stone);
      }
    }
  } else if (kind === 'horned') {
    const limestone = mat('limestone');
    const body = new THREE.Mesh(new RoundedBoxGeometry(1.30, 0.88, 1.20, 2, 0.063), limestone);
    body.position.y = 0.49;
    const footing = new THREE.Mesh(new RoundedBoxGeometry(1.47, 0.16, 1.37, 2, 0.045), mat('limestone_dark'));
    footing.position.y = 0.080;
    altar.add(body, footing);
    for (const x of [-0.51, 0.51]) {
      for (const z of [-0.459, 0.459]) {
        const tip = new RoundedBoxGeometry(0.238, 0.34, 0.222, 3, 0.075);
        const p = tip.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const y = p.getY(i);
          const rise = THREE.MathUtils.clamp((y + 0.17) / 0.34, 0, 1);
          const taper = 1 - 0.50 * rise ** 1.4;
          p.setXYZ(i, p.getX(i) * taper + Math.sign(x) * 0.060 * rise ** 2, y,
            p.getZ(i) * taper + Math.sign(z) * 0.043 * rise ** 2);
        }
        tip.computeVertexNormals();
        const horn = new THREE.Mesh(tip, limestone);
        horn.position.set(x, 1.021, z);
        altar.add(horn);
      }
    }
  } else {
    throw new RangeError('Unknown stone altar kind: ' + kind);
  }
  return altar;
}
