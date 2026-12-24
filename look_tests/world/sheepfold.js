import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'dry-stone sheepfold',
  role: 'stands on',
  size: [10.6, 1.4, 9.4],
  source: 'TEXT: a sheepfold (Numbers 32:16). GUESS: dry stone, entrance and dry thorn brush.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const wall = new THREE.Group();
  const random = seeded(seed);
  const phase = 2 * Math.PI * random();
  const stones = Array.from({ length: 5 }, (_, i) => {
    const geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.16);
    const p = geometry.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j);
      const y = p.getY(j);
      const z = p.getZ(j);
      const twist = 0.040 * Math.cos(6 * x + 4 * y + 3 * z + phase + i);
      p.setXYZ(j, x + twist, y, z + 0.050 * Math.sin(8 * y - 3 * x + i));
    }
    geometry.computeVertexNormals();
    return geometry;
  });

  function centre(a) {
    const bulge = 1 + 0.045 * Math.sin(3 * a + phase) + 0.025 * Math.cos(5 * a);
    return new THREE.Vector2(4.95 * Math.sin(a) * bulge, 4.35 * Math.cos(a) * bulge);
  }

  const gap = 0.21;
  const length = 2 * Math.PI - 2 * gap;
  const stoneCount = 35;
  const levels = [[0, 0.33, 0.63], [0.323, 0.627, 0.55], [0.621, 0.855, 0.44]];
  const caps = [];
  for (const [row, [bottom, top, width]] of levels.entries()) {
    const count = stoneCount + (row % 2);
    const edges = Array.from({ length: count + 1 }, (_, i) => gap + length * i / count
      + ((i === 0 || i === count) ? 0 : (random() - 0.5) * 0.049));
    for (let j = 0; j < count; j++) {
      const a = centre(edges[j]);
      const b = centre(edges[j + 1]);
      const midpoint = a.clone().lerp(b, 0.5);
      const d = b.clone().sub(a);
      const height = top - bottom + (row === 2 ? random() * 0.055 : 0);
      const rock = new THREE.Mesh(stones[(row * 3 + j) % stones.length],
        mat(random() < 0.18 ? 'limestone_dark' : 'fieldstone'));
      rock.scale.set(d.length() - 0.013, height, width + 0.08 * (random() - 0.5));
      rock.position.set(midpoint.x, bottom + height / 2, midpoint.y);
      rock.rotation.y = -Math.atan2(d.y, d.x);
      wall.add(rock);
      if (row === 2) caps.push({ x: midpoint.x, z: midpoint.y, y: bottom + height });
    }
  }

  const bark = mat('bark');
  function branch(a, b, radius, tip) {
    const d = b.clone().sub(a);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(tip, radius, d.length(), 7), bark);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    mesh.position.copy(a).addScaledVector(d, 0.5);
    wall.add(mesh);
  }
  for (let i = 1; i < caps.length; i += 2) {
    const angle = gap + length * (i + 0.5) / caps.length;
    const root = caps[i];
    const crown = centre(angle + 0.09 + 0.055 * random());
    const from = new THREE.Vector3(root.x, root.y - 0.012, root.z);
    const to = new THREE.Vector3(crown.x, root.y + 0.16 + 0.12 * random(), crown.y);
    branch(from, to, 0.044, 0.014);
    for (let j = 0; j < 4; j++) {
      const fork = from.clone().lerp(to, 0.35 + 0.17 * j);
      const outward = (j % 2 ? -1 : 1) * (0.13 + 0.09 * random());
      const tip = new THREE.Vector3(fork.x + outward * Math.sin(angle) + 0.12 * Math.cos(angle),
        fork.y + 0.18 + 0.07 * random(), fork.z + outward * Math.cos(angle) - 0.12 * Math.sin(angle));
      branch(fork, tip, 0.019, 0.0032);
    }
  }
  wall.userData.anchor = { entrance: [0, 0, (centre(gap).y + centre(-gap).y) / 2] };
  return wall;
}
