import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'domed clay bread oven',
  role: 'stands on',
  size: [2.1, 1.43, 2.1],
  source: 'GUESS: a plastered clay cooking dome with a low, sooted mouth.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const oven = new THREE.Group();
  const random = seeded(seed);
  const rows = 30;
  const columns = 58;
  const stride = columns + 1;
  const count = stride * (rows + 1);
  const mouthRows = 12;
  const floor = 0.18;
  const material = mat('terracotta_pale').clone();
  material.vertexColors = true;
  const soot = mat('cedar_dark').color;
  const clay = mat('mudbrick').color;
  const tone = new THREE.Color();
  const phase = random() * Math.PI * 2;
  const positions = [];
  const uv = [];
  const colours = [];
  const triangles = [];

  for (const inner of [false, true]) {
    for (let row = 0; row <= rows; row++) {
      const t = row / rows;
      const arc = Math.PI / 2 * t;
      const halfMouth = row < mouthRows ? 0.43 * Math.sqrt(1 - (row / mouthRows) ** 2) : 0;
      for (let col = 0; col <= columns; col++) {
        const u = col / columns;
        const theta = halfMouth + u * (2 * Math.PI - 2 * halfMouth);
        const ripple = 1 + (0.027 * Math.cos(theta * 3 + phase)
          + 0.016 * Math.cos(theta * 9 + t * 12)) * Math.cos(arc);
        const radius = (inner ? 0.83 : 1.01) * Math.cos(arc) * ripple;
        const y = floor + (inner ? 1.04 : 1.25) * Math.sin(arc);
        positions.push(radius * Math.sin(theta), y, radius * Math.cos(theta));
        uv.push(u * 2.6, t);
        const front = Math.max(0, Math.cos(theta));
        const scorch = Math.exp(-22 * (t - 0.43) ** 2) * front ** 24;
        const dark = inner ? 0.83 : 0.88 * scorch;
        tone.copy(material.color).lerp(clay, 0.12 * Math.sin(theta * 4 + phase) ** 2).lerp(soot, dark);
        colours.push(tone.r / material.color.r, tone.g / material.color.g, tone.b / material.color.b);
        if (row < rows && col < columns) {
          const a = (inner ? count : 0) + row * stride + col;
          const b = a + 1;
          const c = a + stride;
          if (inner) triangles.push(a, c, b, b, c, c + 1);
          else triangles.push(a, b, c, b, c + 1, c);
        }
      }
    }
  }
  // Bridge inner and outer surfaces along the opening and the base rim.
  for (let i = 0; i < columns; i++) {
    triangles.push(i, count + i, i + 1, i + 1, count + i, count + i + 1);
  }
  for (let row = 0; row < mouthRows; row++) {
    const a = row * stride;
    const b = a + stride;
    triangles.push(a, b, count + a, b, count + b, count + a);
    const c = a + columns;
    const d = b + columns;
    triangles.push(c, count + c, d, d, count + c, count + d);
  }

  const shell = new THREE.BufferGeometry();
  shell.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shell.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  shell.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  shell.setIndex(triangles);
  shell.computeVertexNormals();
  const normals = shell.attributes.normal;
  for (const offset of [0, count]) {
    for (let row = mouthRows; row < rows; row++) {
      const a = offset + row * stride;
      const b = a + columns;
      const normal = new THREE.Vector3().fromBufferAttribute(normals, a)
        .add(new THREE.Vector3().fromBufferAttribute(normals, b)).normalize();
      normals.setXYZ(a, normal.x, normal.y, normal.z);
      normals.setXYZ(b, normal.x, normal.y, normal.z);
    }
  }
  oven.add(new THREE.Mesh(shell, material));

  const foot = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, floor + 0.012, 48), mat('mudbrick'));
  foot.position.y = (floor + 0.012) / 2;
  oven.add(foot);
  const sill = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.11, 0.40, 2, 0.026), mat('limestone_dark'));
  sill.position.set(0, 0.055, 0.86);
  oven.add(sill);
  return oven;
}
