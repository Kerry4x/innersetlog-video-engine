import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'stone well with a worn cap',
  role: 'stands on',
  size: [2.72, 0.75, 2.10],
  source: "TEXT: a great stone upon the well's mouth (Genesis 29:2–3). GUESS: the ring at Shechem, its open cap, rope grooves and jar.",
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const well = new THREE.Group();
  const random = seeded(seed);
  const capTop = 0.73;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.14, 36), mat('water'));
  water.position.y = 0.07;
  well.add(water);

  const lining = [[0, 0], [0.82, 0], [0.85, 0.56], [0.61, 0.56], [0.61, 0.09], [0, 0.09]];
  well.add(new THREE.Mesh(new THREE.LatheGeometry(lining.map(p => new THREE.Vector2(...p)), 44), mat('limestone_dark')));
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 11; i++) {
      const angle = (i + 0.45 * row) * 2 * Math.PI / 11 + (random() - 0.5) * 0.055;
      const length = 0.42 + random() * 0.10;
      const depth = 0.32 + random() * 0.08;
      const stone = new THREE.Mesh(new RoundedBoxGeometry(length, 0.278, depth, 1, 0.048),
        mat(row === 0 && i === 5 ? 'fieldstone' : 'limestone'));
      stone.position.set(0.82 * Math.sin(angle), 0.14 + row * 0.267, 0.82 * Math.cos(angle));
      stone.rotation.y = angle;
      well.add(stone);
    }
  }

  // This is one closed annular slab. The depressions are cut into the top
  // surface and continue to the edge along the direction of the rope.
  const positions = [];
  const indices = [];
  const uv = [];
  const rings = [[0.52, 0.55], [1.00, 0.55], [1.055, 0.60], [1.035, 0.68],
    [0.97, capTop], [0.77, capTop + 0.012], [0.58, capTop], [0.52, 0.66], [0.50, 0.60]];
  const steps = 112;
  rings.forEach(([radius, height], row) => {
    for (let i = 0; i < steps; i++) {
      const angle = i * 2 * Math.PI / steps;
      const offset = Math.sin(angle * 5) * 0.018 + Math.cos(angle * 9) * 0.008;
      const grooves = [0.63, 0.82].reduce((sum, centre) => {
        const distance = Math.atan2(Math.sin(angle - centre), Math.cos(angle - centre));
        return sum + Math.exp(-1 * (distance / 0.045) ** 2);
      }, 0);
      const y = height - (row >= 3 && row <= 7 ? 0.042 * grooves : 0);
      const x = (radius + offset) * Math.sin(angle);
      const z = (radius + offset) * Math.cos(angle);
      positions.push(x, y, z);
      uv.push(0.5 + x * 0.53, 0.5 + z * 0.53);
      const a = row * steps + i;
      const b = row * steps + (i + 1) % steps;
      const c = ((row + 1) % rings.length) * steps + i;
      const d = ((row + 1) % rings.length) * steps + (i + 1) % steps;
      indices.push(a, b, c, b, d, c);
    }
  });
  const cap = new THREE.BufferGeometry();
  cap.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  cap.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  cap.setIndex(indices);
  cap.computeVertexNormals();
  well.add(new THREE.Mesh(cap, mat('ashlar')));

  const jarProfile = [[0, 0], [0.085, 0], [0.12, 0.05], [0.17, 0.24], [0.14, 0.36],
    [0.075, 0.41], [0.067, 0.45], [0.079, 0.49], [0.061, 0.49], [0.052, 0.45], [0.045, 0.42], [0, 0.40]];
  const vessel = new THREE.Mesh(new THREE.LatheGeometry(jarProfile.map(p => new THREE.Vector2(...p)), 28), mat('terracotta'));
  vessel.position.set(1.32, 0, 0.36);
  vessel.rotation.y = 0.32;
  well.add(vessel);

  const ropePoints = [[0.25, 0.22, 0.37], [0.30, 0.65, 0.41], [0.37, 0.702, 0.51],
    [0.51, 0.710, 0.70], [0.63, 0.652, 0.86], [0.70, 0.32, 0.92], [0.79, 0.055, 1.00]];
  for (let i = 0; i <= 19; i++) {
    const angle = i * 2 * Math.PI / 9;
    const radius = 0.17 - 0.0025 * i;
    ropePoints.push([1.02 + radius * Math.cos(angle + Math.PI), 0.019 + i * 0.0012, 1.01 + radius * Math.sin(angle)]);
  }
  const curve = new THREE.CatmullRomCurve3(ropePoints.map(p => new THREE.Vector3(...p)));
  const profile = new THREE.Shape();
  profile.absarc(0, 0, 0.012, 0, 2 * Math.PI);
  const rope = new THREE.ExtrudeGeometry(profile, { steps: 112, curveSegments: 4, extrudePath: curve, bevelEnabled: false });
  well.add(new THREE.Mesh(rope, mat('rope')));
  return well;
}
