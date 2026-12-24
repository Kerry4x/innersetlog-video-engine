import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { charredLog } from './campfire.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'unhewn or horned stone altar',
  role: 'stands on',
  size: [1.65, 1.37, 1.59],
  source: 'TEXT: unhewn stones (Exodus 20:25) and horns of one piece (Exodus 27:2). DIG: the reassembled four-horned altar at Tel Be’er Sheva is the shape reference for the horned option.',
  by: 'codex',
};

function block(w, h, d, edge, material) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, edge), material);
}

export function build({ seed = 1, kind = 'unhewn' } = {}) {
  const altar = new THREE.Group();
  const random = seeded(seed);
  const ashlar = mat('limestone');
  const earth = mat('earth_dark');
  if (kind === 'unhewn') {
    const field = mat('fieldstone');
    const dark = mat('limestone_dark');
    function rough(w, h, d, x, y, z, material, cap = false) {
      const phase = random() * Math.PI * 2;
      const corners = [];
      const layers = [[-0.50, 0.72], [-0.25, 1.0], [0.22, 0.95], [0.50, cap ? 0.75 : 0.65]];
      for (const [row, [height, span]] of layers.entries()) {
        for (let i = 0; i < 10; i++) {
          // Flatten several opposing faces while breaking the perimeter.
          const a = i * Math.PI / 5 + 0.109 * row;
          const x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.65;
          const z = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.65;
          const split = 1 + 0.087 * Math.sin(i * 2.8 + phase) + 0.057 * Math.cos(row + i * 4.3);
          const bevel = 0.045 * Math.sin(a * 3 + phase) * (cap && row === 3 ? 0.19 : 1);
          corners.push(new THREE.Vector3(0.57 * w * x * span * split,
            h * (height + bevel), 0.58 * d * z * span * split));
        }
      }
      const form = new ConvexGeometry(corners);
      const p = form.attributes.position;
      const uv = [];
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        uv.push(0.5 + x * 0.96 + z * 0.41, 0.5 + y * 1.7 + z * 0.69);
      }
      form.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      form.computeBoundingBox();
      if (y === 0.17) form.translate(0, -form.boundingBox.min.y - y, 0);
      const stone = new THREE.Mesh(form, material);
      stone.position.set(x, y, z);
      altar.add(stone);
    }
    rough(0.91, 0.34, 0.61, -0.365, 0.17, 0.34, field);
    rough(0.68, 0.34, 0.61, 0.421, 0.17, 0.34, dark);
    rough(0.64, 0.34, 0.62, -0.48, 0.17, -0.31, dark);
    rough(0.93, 0.34, 0.68, 0.31, 0.17, -0.31, field);
    rough(0.57, 0.30, 0.59, -0.48, 0.476, 0.24, ashlar);
    rough(0.85, 0.30, 0.59, 0.21, 0.478, 0.26, field);
    rough(0.98, 0.30, 0.52, -0.18, 0.475, -0.30, field);
    rough(0.30, 0.24, 0.51, 0.47, 0.457, -0.30, dark);
    rough(0.25, 0.108, 0.31, 0.59, 0.601, -0.23, ashlar);
    rough(0.25, 0.107, 0.36, -0.55, 0.632, -0.30, dark);
    rough(1.39, 0.249, 1.11, -0.032, 0.741, 0, field, true);

    const hearth = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12), earth);
    hearth.scale.set(0.50, 0.016, 0.36);
    hearth.position.set(0.01, 0.869, 0);
    altar.add(hearth);
    const ash = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), mat('limestone_dark'), 18);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ash.count; i++) {
      const t = 2.399 * i;
      const r = Math.sqrt(i / ash.count);
      dummy.position.set(0.40 * r * Math.cos(t), 0.880, 0.30 * r * Math.sin(t));
      dummy.scale.set(0.042, 0.006, 0.031);
      dummy.updateMatrix();
      ash.setMatrixAt(i, dummy.matrix);
    }
    altar.add(ash);
    altar.add(charredLog([-0.23, 0.934, 0.24], [-0.17, 0.934, -0.18], 0.052));
    altar.add(charredLog([0.06, 0.927, 0.21], [0.025, 0.927, -0.143], 0.049));
    altar.add(charredLog([0.17, 0.932, 0.12], [0.29, 0.932, -0.21], 0.050));
  } else if (kind === 'horned') {
    const count = 3;
    for (let row = 0; row < 3; row++) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < count; i++) {
          const outer = block(0.499, 0.278, 0.772, 0.037,
            row === 0 || (i + row) % 4 === 0 ? mat('limestone_dark') : ashlar);
          outer.position.set((i - 1) * 0.506, 0.139 + row * 0.269, side * 0.383);
          altar.add(outer);
        }
      }
    }
    // The top is one carved piece, including the raised stone at all four corners.
    const segments = 42;
    const stride = segments + 1;
    const grid = [];
    const uv = [];
    const tri = [];
    for (let row = 0; row <= segments; row++) {
      for (let col = 0; col <= segments; col++) {
        const x = 1.55 * (col / segments - 0.5);
        const z = 1.55 * (row / segments - 0.5);
        const dx = (Math.abs(x) - 0.648) / 0.133;
        const dz = (Math.abs(z) - 0.648) / 0.133;
        const horn = 0.414 * Math.exp(-(dx ** 2 + dz ** 2));
        grid.push(x, 1.038 + horn, z);
        uv.push(col / segments, row / segments);
        if (row < segments && col < segments) {
          const a = row * stride + col;
          tri.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
        }
      }
    }
    const rim = [];
    for (let i = 0; i < segments; i++) rim.push(i);
    for (let j = 0; j < segments; j++) rim.push(j * stride + segments);
    for (let i = segments; i > 0; i--) rim.push(segments * stride + i);
    for (let j = segments; j > 0; j--) rim.push(j * stride);
    const lower = grid.length / 3;
    grid.push(0, 0.802, 0);
    uv.push(0.5, 0.5);
    for (const v of rim) {
      grid.push(grid[v * 3], 0.802, grid[v * 3 + 2]);
      uv.push(uv[v * 2], uv[v * 2 + 1]);
    }
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length;
      const a = lower + 1 + i, b = lower + 1 + j;
      tri.push(lower, a, b, rim[i], rim[j], a, rim[j], b, a);
    }
    const slab = new THREE.BufferGeometry();
    slab.setAttribute('position', new THREE.Float32BufferAttribute(grid, 3));
    slab.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    slab.setIndex(tri);
    slab.computeVertexNormals();
    const crown = new THREE.Mesh(slab, ashlar);
    altar.add(crown);
  } else {
    throw new RangeError('Unknown stone altar kind: ' + kind);
  }
  return altar;
}
