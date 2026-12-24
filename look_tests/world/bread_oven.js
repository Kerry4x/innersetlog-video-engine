import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'domed clay bread oven',
  role: 'stands on',
  size: [2.45, 1.1, 2.30],
  source: 'GUESS: a plastered clay cooking dome with a low, sooted mouth.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const oven = new THREE.Group();
  const random = seeded(seed);
  const rows = 30;
  const columns = 50;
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
        const y = floor + (inner ? 0.744 : 0.92) * Math.sin(arc);
        const coils = (0.010 + 0.010 * Math.cos(theta * 2 + t * 11) ** 2)
          * Math.cos(t * 2 * Math.PI * 8.3 + 0.29 * Math.sin(3 * theta));
        const pats = 0.016 * Math.sin(theta * 10 + t * 3) * Math.sin(9 * t - 0.4);
        const wallRadius = inner ? radius : radius * (1 + coils + pats);
        positions.push(wallRadius * Math.sin(theta), y, wallRadius * Math.cos(theta));
        uv.push(u * 2.6, t);
        const front = Math.max(0, Math.cos(theta));
        const lick = Math.exp(-14 * (t - 0.41) ** 2) * front ** (15 + 5 * Math.sin(theta * 31 + t * 12));
        const scorch = lick * (0.82 + 0.18 * Math.sin(t * 18 + theta * 9));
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
  const ember = new THREE.IcosahedronGeometry(1, 1);
  const coals = new THREE.InstancedMesh(ember, mat('terracotta'), 10);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < coals.count; i++) {
    const x = (i % 5 - 2) * 0.105;
    const z = 0.25 + (i >= 5 ? 0.12 : 0);
    const h = 0.023 + 0.010 * random();
    dummy.position.set(x, floor + 0.012 + h, z);
    dummy.scale.set(0.045, h, 0.043);
    dummy.rotation.y = random() * 3.14;
    dummy.updateMatrix();
    coals.setMatrixAt(i, dummy.matrix);
  }
  oven.add(coals);

  const board = new THREE.Mesh(new RoundedBoxGeometry(0.60, 0.04, 0.46, 1, 0.015), mat('olive_wood'));
  board.position.set(0.82, 0.02, 1.07);
  oven.add(board);
  const dough = mat('ochre').clone();
  dough.vertexColors = true;
  const crumb = new THREE.Color(1.13, 1.08, 1.0);
  const crust = new THREE.Color(0.65, 0.59, 0.43);
  const colour = new THREE.Color();
  const loaves = [[0.65, 0.98], [0.91, 0.98], [0.79, 1.20]];
  for (const [index, [x, z]] of loaves.entries()) {
    const geometry = new THREE.SphereGeometry(1, 30, 16);
    const p = geometry.attributes.position;
    const colors = [];
    const phase = random() * Math.PI * 2;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
      const a = Math.atan2(px, pz);
      const rise = 0.022 + 0.010 * Math.sin(a * 3 + phase) ** 2;
      const uneven = 1 + 0.095 * Math.sin(a * 5 + phase) + 0.044 * Math.cos(a * 8);
      const torn = index === 2 ? Math.min(px, 0.45 + 0.062 * Math.sin(pz * 37)) : px;
      p.setXYZ(i, torn * uneven * 0.112, Math.max(0, (py + 0.68) * rise), pz * uneven * 0.095);
      const scorch = THREE.MathUtils.smoothstep(Math.sin(px * 16 + pz * 3) * Math.cos(pz * 13 + phase), 0.49, 0.91);
      colour.copy(crumb).lerp(crust, scorch * (py > 0 ? 0.84 : 0.34));
      colors.push(colour.r, colour.g, colour.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const bread = new THREE.Mesh(geometry, dough);
    bread.rotation.y = phase;
    bread.position.set(x, 0.04, z);
    oven.add(bread);
  }
  return oven;
}
