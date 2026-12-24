import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'open hillside for a seated crowd',
  role: 'ground',
  size: [45, 10.4, 49],
  source: 'TEXT: a seated teacher on a mountainside (Matthew 5:1). GUESS: the slope, exposed boulders and crowd layout.',
  by: 'codex',
};

const halfWidth = 22.5;
const halfDepth = 24.5;

function modelY(x, z) {
  const rise = THREE.MathUtils.smoothstep(z, -8, 23);
  const edge = 1 - THREE.MathUtils.smoothstep(Math.abs(x), 16.5, 22.5);
  const drain = 1 - 0.26 * Math.exp(-(((x - 9.7 + z * 0.12) / 2.17) ** 2));
  const fold = 0.28 * Math.sin(z * 0.74 + 0.19 * x) * Math.cos(x * 0.34);
  return Math.max(0.16, 0.16 + edge * (rise * 9.01 * drain + fold * rise));
}

export function build({ seed = 1 } = {}) {
  const hill = new THREE.Group();
  const random = seeded(seed);
  const material = mat('hill_near', { repeat: [6, 5] }).clone();
  material.vertexColors = true;
  const low = mat('earth').color;
  const rockTint = mat('limestone_dark').color;
  const paint = new THREE.Color();
  const n = 87;
  const m = 76;
  const stride = n + 1;
  const count = stride * (m + 1);
  const vertices = [];
  const colors = [];
  const uv = [];
  const indices = [];
  for (const bottom of [false, true]) {
    for (let row = 0; row <= m; row++) {
      const z = (2 * row / m - 1) * halfDepth;
      for (let col = 0; col <= n; col++) {
        const x = (2 * col / n - 1) * halfWidth;
        const high = modelY(x, z);
        vertices.push(x, bottom ? 0 : high, z);
        paint.copy(material.color).lerp(low, 1 - THREE.MathUtils.smoothstep(high, 0.12, 2.27));
        paint.lerp(rockTint, 0.16 * Math.sin(x * 0.41 + z * 0.87) ** 2);
        colors.push(paint.r / material.color.r, paint.g / material.color.g, paint.b / material.color.b);
        uv.push(col / n, row / m);
        if (row === m || col === n) continue;
        const a = (bottom ? count : 0) + (row * stride + col);
        const b = a + stride;
        if (bottom) indices.push(a, a + 1, b, a + 1, b + 1, b);
        else indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const perimeter = [];
  for (let i = 0; i < n; i++) perimeter.push(i);
  for (let j = 0; j < m; j++) perimeter.push(j * stride + n);
  for (let i = n; i > 0; i--) perimeter.push(m * stride + i);
  for (let j = m; j > 0; j--) perimeter.push(j * stride);
  for (let i = 0; i < perimeter.length; i++) {
    const a = perimeter[i], b = perimeter[(i + 1) % perimeter.length];
    indices.push(a, b, a + count, b, b + count, a + count);
  }
  const surface = new THREE.BufferGeometry();
  surface.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  surface.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  surface.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  surface.setIndex(indices);
  surface.computeVertexNormals();
  hill.add(new THREE.Mesh(surface, material));

  const raw = new THREE.IcosahedronGeometry(1, 2);
  const rocks = new THREE.InstancedMesh(raw, mat('fieldstone'), 45);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rocks.count; i++) {
    const side = i % 2 ? -1 : 1;
    const x = side * (13.2 + 7.2 * random());
    const z = -12 + 34 * random();
    const r = 0.21 + 0.83 * random() ** 2;
    dummy.position.set(x, Math.max(modelY(x, z) + r * 0.15, 0.58 * r), z);
    dummy.scale.set(1.25 * r, 0.58 * r, r);
    dummy.rotation.y = 2 * Math.PI * random();
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  hill.add(rocks);

  const teacher = [0, modelY(0, -6.8), -6.8];
  const seats = [];
  for (let row = 0; row < 15; row++) {
    const count = 12 + row;
    for (let i = 0; i < count; i++) {
      const a = (i / (count - 1) - 0.5) * 1.84;
      const r = 4.14 + 1.41 * row + 0.085 * (random() - 0.5);
      const x = Math.sin(a) * r + 0.12 * (random() - 0.5);
      const z = teacher[2] + Math.cos(a) * r;
      seats.push({ x, y: modelY(x, z), z, yaw: Math.atan2(-x, teacher[2] - z) });
    }
  }
  hill.userData.anchor = { teacher, seats };
  hill.userData.cameras = {
    slope: { position: [-0.45, 2.58, -15.4], target: [0, 2.8, 7], fov: 58, aspect: 9 / 16 },
  };
  return hill;
}
