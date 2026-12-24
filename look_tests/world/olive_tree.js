import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'old olive tree',
  role: 'stands on',
  size: [6.7, 4.8, 5.8],
  source: 'GUESS: an old, spreading olive for the Shechem set.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const tree = new THREE.Group();
  const random = seeded(seed);
  const bark = mat('bark', { repeat: [2, 2] });

  function limb(points, radii, phase) {
    const lines = points.map(point => new THREE.Vector3(...point));
    const path = new THREE.CatmullRomCurve3(lines);
    const segments = 18;
    const sides = 10;
    const frames = path.computeFrenetFrames(segments);
    const positions = [];
    const uv = [];
    const triangles = [];
    for (let row = 0; row <= segments; row++) {
      const t = row / segments;
      const u = t * (radii.length - 1);
      const radius = THREE.MathUtils.lerp(radii[Math.floor(u)], radii[Math.min(radii.length - 1, Math.floor(u) + 1)], u % 1);
      const center = path.getPointAt(t);
      for (let col = 0; col < sides; col++) {
        const angle = col * 2 * Math.PI / sides;
        const ripple = 1 + 0.14 * Math.cos(angle * 3 + t * 7 + phase) + 0.07 * Math.sin(angle * 5 - t * 8);
        const point = center.clone()
          .addScaledVector(frames.normals[row], radius * ripple * Math.cos(angle))
          .addScaledVector(frames.binormals[row], radius * ripple * Math.sin(angle));
        positions.push(point.x, Math.max(0, point.y), point.z);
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
    for (let col = 0; col < sides; col++) {
      const next = (col + 1) % sides;
      const end = segments * sides;
      triangles.push(cap, next, col, cap + 1, end + col, end + next);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    tree.add(new THREE.Mesh(geometry, bark));
  }

  limb([[0, 0, 0], [-0.26, 0.58, 0.08], [0.20, 1.26, 0.06], [0.31, 1.87, -0.18], [0.05, 2.55, -0.24]],
    [0.52, 0.42, 0.35, 0.25, 0.08], 1.4);
  limb([[-0.86, 0, 0.31], [-0.48, 0.20, 0.15], [-0.28, 0.60, 0.05]], [0.13, 0.21, 0.22], 0.3);
  limb([[0.71, 0, -0.43], [0.32, 0.17, -0.28], [0, 0.39, -0.07]], [0.09, 0.23, 0.18], 2.4);

  const rawCrown = new THREE.IcosahedronGeometry(1, 2);
  rawCrown.deleteAttribute('normal');
  rawCrown.deleteAttribute('uv');
  const crown = mergeVertices(rawCrown);
  const positions = crown.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const ripple = 1 + 0.06 * Math.cos(9 * x + 7 * z) * Math.sin(8 * y + 4 * z);
    positions.setXYZ(i, x * ripple, y * ripple, z * ripple);
  }
  crown.computeVertexNormals();

  const foliage = { leaf_olive: [], leaf_dark: [] };
  function cluster(tip, index) {
    for (let n = 0; n < 3; n++) {
      const mesh = new THREE.Object3D();
      const angle = 2 * Math.PI * n / 3 + index;
      const width = 0.65 + random() * 0.36;
      mesh.position.set(tip[0] + 0.36 * Math.cos(angle), tip[1] + 0.15 + 0.14 * n, tip[2] + 0.36 * Math.sin(angle));
      mesh.rotation.y = angle;
      mesh.scale.set(width, 0.47 + 0.14 * random(), 0.75 * width);
      mesh.updateMatrix();
      foliage[n === 1 ? 'leaf_dark' : 'leaf_olive'].push(mesh.matrix);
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
    limb([base, elbow, tip], [0.21 - index * 0.012, 0.108, 0.04], 5 * random());
    cluster(tip, index);
  });
  for (const [material, matrices] of Object.entries(foliage)) {
    const mesh = new THREE.InstancedMesh(crown, mat(material), matrices.length);
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    tree.add(mesh);
  }
  return tree;
}
