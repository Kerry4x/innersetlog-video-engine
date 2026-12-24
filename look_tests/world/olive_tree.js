import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'old olive tree',
  role: 'stands on',
  size: [6.3, 4.8, 5.5],
  source: 'GUESS: an old, spreading olive for the Shechem set.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const tree = new THREE.Group();
  const random = seeded(seed);
  const bark = mat('bark', { repeat: [2, 2] }).clone();
  bark.vertexColors = true;
  const barkTone = mat('cedar_dark').color;
  const barkShade = new THREE.Color();

  function limb(points, radii, phase, oldTrunk = false) {
    const lines = points.map(point => new THREE.Vector3(...point));
    const path = new THREE.CatmullRomCurve3(lines);
    const segments = oldTrunk ? 34 : 11;
    const sides = oldTrunk ? 26 : 9;
    const frames = path.computeFrenetFrames(segments);
    const positions = [];
    const uv = [];
    const colours = [];
    const triangles = [];
    for (let row = 0; row <= segments; row++) {
      const t = row / segments;
      const u = t * (radii.length - 1);
      const radius = THREE.MathUtils.lerp(radii[Math.floor(u)], radii[Math.min(radii.length - 1, Math.floor(u) + 1)], u % 1);
      const center = path.getPointAt(t);
      for (let col = 0; col < sides; col++) {
        const angle = col * 2 * Math.PI / sides;
        const s = angle + t * (oldTrunk ? 2.3 : 1.1);
        const channels = Math.cos(s * 5 + phase);
        const profile = oldTrunk ? 0.16 * channels + 0.09 * Math.sin(s * 9) : 0.10 * Math.cos(3 * s + phase);
        const radial = frames.normals[row].clone().multiplyScalar(Math.cos(angle))
          .addScaledVector(frames.binormals[row], Math.sin(angle));
        const hollow = oldTrunk
          ? Math.exp(-((t - 0.34) ** 2) / 0.0024) * THREE.MathUtils.smoothstep(radial.z, 0.79, 0.99)
          : 0;
        const point = center.clone().addScaledVector(radial, radius * (1 + profile - 0.61 * hollow));
        positions.push(point.x, Math.max(0, point.y), point.z);
        barkShade.copy(bark.color).lerp(barkTone, Math.min(0.93, hollow * 0.92 + (1 - channels) * 0.083));
        colours.push(barkShade.r / bark.color.r, barkShade.g / bark.color.g, barkShade.b / bark.color.b);
        uv.push(col / sides, t);
        if (row < segments) {
          const a = row * sides + col;
          const b = row * sides + (col + 1) % sides;
          triangles.push(a, b, a + sides, b, b + sides, a + sides);
        }
      }
    }
    const cap = positions.length / 3;
    positions.push(...lines[0].toArray(), ...lines.at(-1).toArray());
    uv.push(0.5, 0, 0.5, 1);
    colours.push(1, 1, 1, 1, 1, 1);
    for (let col = 0; col < sides; col++) {
      const next = (col + 1) % sides;
      const end = segments * sides;
      triangles.push(cap, next, col, cap + 1, end + col, end + next);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    tree.add(new THREE.Mesh(geometry, bark));
  }

  limb([[0, 0, 0], [-0.26, 0.58, 0.08], [0.20, 1.26, 0.06], [0.31, 1.87, -0.18], [0.05, 2.55, -0.24]],
    [0.52, 0.42, 0.35, 0.25, 0.08], 1.4, true);
  limb([[-0.86, 0, 0.31], [-0.48, 0.20, 0.15], [-0.28, 0.60, 0.05]], [0.13, 0.21, 0.22], 0.3);
  limb([[0.71, 0, -0.43], [0.32, 0.17, -0.28], [0, 0.39, -0.07]], [0.09, 0.23, 0.18], 2.4);

  const rawCrown = new THREE.IcosahedronGeometry(1, 3);
  rawCrown.deleteAttribute('normal');
  rawCrown.deleteAttribute('uv');
  const crown = mergeVertices(rawCrown);
  const vertices = crown.attributes.position;
  const leaf = mat('leaf_olive').clone();
  leaf.vertexColors = true;
  const upper = leaf.color.clone().lerp(mat('indigo').color, 0.33).lerp(mat('wool_cream').color, 0.25);
  const lower = mat('leaf_dark').color.clone().lerp(mat('indigo').color, 0.20);
  const colour = new THREE.Color();
  const colours = [];
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);
    const lobes = Math.sin(13 * x + 6 * y) * Math.cos(12 * z + 5 * x)
      + 0.46 * Math.sin(20 * (x + z - y));
    const ripple = 1 + 0.12 * lobes + 0.11 * Math.sin(5 * (x - z) + y);
    vertices.setXYZ(i, x * ripple, y * ripple, z * ripple);
    const light = THREE.MathUtils.smoothstep(y + 0.16 * lobes, -0.78, 0.73);
    colour.copy(lower).lerp(upper, light);
    colours.push(colour.r / leaf.color.r, colour.g / leaf.color.g, colour.b / leaf.color.b);
  }
  crown.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  crown.computeVertexNormals();

  const foliage = [];
  function spray(origin, tip, turn) {
    for (let fan = 0; fan < 4; fan++) {
      const direction = turn + fan * 1.92;
      const distance = 0.30 + random() * 0.54;
      const point = [
        tip[0] + Math.cos(direction) * distance,
        tip[1] + (random() - 0.44) * 0.62 + fan * 0.02,
        tip[2] + Math.sin(direction) * distance,
      ];
      const fork = [
        0.24 * origin[0] + 0.76 * tip[0],
        0.24 * origin[1] + 0.76 * tip[1],
        0.24 * origin[2] + 0.76 * tip[2],
      ];
      const mid = fork.map((v, i) => (v + point[i]) / 2 + (i === 1 ? -0.07 : 0));
      limb([fork, mid, point], [0.065, 0.032, 0.013], direction);

      for (let n = 0; n < 4; n++) {
        const angle = direction + n * 2.38;
        const distance = 0.045 + random() * 0.18;
        const clump = new THREE.Object3D();
        const radius = 0.15 + random() * 0.098;
        clump.position.set(
          point[0] + Math.cos(angle) * distance,
          point[1] + (n - 1.1) * 0.09,
          point[2] + Math.sin(angle) * distance,
        );
        clump.rotation.set((random() - 0.5) * 0.35, angle, (random() - 0.5) * 0.35);
        clump.scale.set(radius * (0.94 + 0.21 * random()), radius * 0.72, radius);
        clump.updateMatrix();
        foliage.push(clump.matrix);
      }
    }
  }

  const arms = [
    { base: [0.12, 1.28, 0.06], elbow: [-0.86, 2.01, 0.56], tip: [-2.10, 2.85, 0.65] },
    { base: [0.21, 1.66, -0.10], elbow: [0.9, 2.12, 0.39], tip: [2.07, 3.03, 0.53] },
    { base: [0.25, 1.75, -0.22], elbow: [0.52, 2.53, -1.05], tip: [1.16, 3.56, -1.51] },
    { base: [0.18, 2.00, -0.14], elbow: [-0.48, 2.57, -0.98], tip: [-1.15, 3.49, -1.46] },
    { base: [0.20, 2.13, -0.21], elbow: [0.08, 2.86, 0.25], tip: [-0.26, 3.88, 0.42] },
    { base: [0.13, 1.69, -0.04], elbow: [-0.10, 2.31, 0.91], tip: [0.12, 3.08, 1.59] },
  ];
  arms.forEach(({ base, elbow, tip }, index) => {
    const adjusted = [
      tip[0] + (random() - 0.5) * 0.55,
      tip[1] + (random() - 0.5) * 0.42,
      tip[2] + (random() - 0.5) * 0.62,
    ];
    limb([base, elbow, adjusted], [0.21 - index * 0.012, 0.108, 0.05], 5 * random());
    spray(elbow, adjusted, index * 1.7 + random());
  });
  const clusters = new THREE.InstancedMesh(crown, leaf, foliage.length);
  foliage.forEach((matrix, i) => clusters.setMatrixAt(i, matrix));
  tree.add(clusters);
  return tree;
}
