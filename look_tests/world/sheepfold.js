import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { woodyLimb } from './plant_parts.js';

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
      + ((i === 0 || i === count) ? 0 : (random() - 0.5) * 0.082));
    for (let j = 0; j < count; j++) {
      const a = centre(edges[j]);
      const b = centre(edges[j + 1]);
      const midpoint = a.clone().lerp(b, 0.5);
      const d = b.clone().sub(a);
      const chipped = (row * 7 + j) % 6 === 3;
      const height = top - bottom + (row === 2 ? random() * 0.069 : 0) - (chipped ? 0.089 : 0);
      const rock = new THREE.Mesh(stones[(row * 3 + j) % stones.length],
        mat(random() < 0.18 ? 'limestone_dark' : 'fieldstone'));
      rock.scale.set(d.length() - 0.013, height, width + 0.08 * (random() - 0.5));
      rock.position.set(midpoint.x, bottom + height / 2, midpoint.y);
      rock.rotation.y = -Math.atan2(d.y, d.x);
      wall.add(rock);
      if (chipped) {
        const wedge = new THREE.Mesh(stones[(j + 2) % stones.length], mat('limestone_dark'));
        wedge.scale.set(d.length() * 0.43, 0.105, width * 0.84);
        wedge.position.set(midpoint.x + d.x * 0.13, bottom + height + 0.042, midpoint.y + d.y * 0.13);
        wedge.rotation.y = rock.rotation.y + (random() - 0.5) * 0.33;
        wall.add(wedge);
      }
      if (row === 2) caps.push({ x: midpoint.x, z: midpoint.y, y: bottom + height + (chipped ? 0.08 : 0) });
    }
  }

  const bark = mat('bark');
  for (let i = 0; i < caps.length; i++) {
    const root = caps[i];
    const angle = gap + length * (i + 0.5) / caps.length;
    const base = new THREE.Vector3(root.x, root.y - 0.017, root.z);
    for (const side of [-1, 1]) {
      const lean = angle + side * (0.105 + 0.08 * random());
      const rise = root.y + 0.18 + 0.18 * random();
      const tip = centre(THREE.MathUtils.clamp(lean, gap, Math.PI * 2 - gap));
      const branchEnd = new THREE.Vector3(tip.x, rise, tip.y);
      const middle = base.clone().lerp(branchEnd, 0.49);
      middle.y += 0.102;
      woodyLimb(wall, [base, middle, branchEnd], [0.034, 0.022, 0.004], bark, phase + i,
        { segments: 6, sides: 7 });
      for (const fraction of [0.25, 0.64]) {
        const joint = middle.clone().lerp(branchEnd, fraction);
        const outward = (side * 0.16) + 0.13 * (random() - 0.5);
        const end = joint.clone().add(new THREE.Vector3(Math.sin(angle) * outward, 0.17 + 0.12 * random(),
          Math.cos(angle) * outward));
        const mid = joint.clone().lerp(end, 0.55);
        mid.x += 0.06 * Math.cos(angle);
        mid.z -= 0.06 * Math.sin(angle);
        woodyLimb(wall, [joint, mid, end], [0.017, 0.012, 0.0028], bark, phase + fraction,
          { segments: 6, sides: 7 });
      }
    }
  }
  wall.userData.anchor = { entrance: [0, 0, (centre(gap).y + centre(-gap).y) / 2] };
  return wall;
}
