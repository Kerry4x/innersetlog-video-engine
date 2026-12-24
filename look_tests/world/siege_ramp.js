import * as THREE from 'three';
import { mat, seeded } from './materials.js';
import { build as bay } from './wall_town.js';

export const SPEC = {
  name: 'earthen siege mound at a wall',
  role: 'ground',
  size: [8.8, 4.5, 11.0],
  source: 'TEXT: a siege mound against a city (2 Samuel 20:15). GUESS: the shape of this scene dressing.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const view = new THREE.Group();
  const random = seeded(seed);
  const phase = random() * 2 * Math.PI;
  const ground = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 11.0), mat('earth'));
  ground.position.set(0, 0.07, 3.8);
  view.add(ground);
  const masonry = bay({ seed, left: false, right: false });
  masonry.position.y = 0.14;
  view.add(masonry);
  const sections = 32;
  const rows = 30;
  const start = 0.512;
  const end = 8.58;
  const grade = 0.14;
  const berm = mat('earth', { repeat: [2, 4] }).clone();
  berm.vertexColors = true;
  const dark = mat('earth_dark').color;
  const c = new THREE.Color();
  const positions = [];
  const uv = [];
  const colours = [];
  const indices = [];
  const count = (sections + 1) * (rows + 1);

  function surface(x, t) {
    const crown = 1 - THREE.MathUtils.smoothstep(Math.abs(x), 0.26, 1);
    const relief = 0.042 * Math.sin(x * 15 + t * 31 + phase) * (1 - t);
    return grade - 0.021 + crown * (2.97 * (1 - t) + relief) * (1 - THREE.MathUtils.smoothstep(t, 0.81, 1));
  }

  for (const bottom of [false, true]) {
    for (let row = 0; row <= rows; row++) {
      const t = row / rows;
      const z = THREE.MathUtils.lerp(start, end, t);
      const width = 2.16 + 1.30 * t;
      for (let col = 0; col <= sections; col++) {
        const u = 2 * col / sections - 1;
        const x = u * width + 0.14 * Math.sin(t * 6 + phase);
        positions.push(x, bottom ? grade - 0.023 : surface(u, t), z);
        c.copy(berm.color).lerp(dark, 0.18 + 0.38 * THREE.MathUtils.smoothstep(Math.abs(u), 0.25, 0.95));
        colours.push(c.r / berm.color.r, c.g / berm.color.g, c.b / berm.color.b);
        uv.push(u, t);
        if (col === sections || row === rows) continue;
        const a = (bottom ? count : 0) + row * (sections + 1) + col;
        const b = a + sections + 1;
        if (bottom) indices.push(a, a + 1, b, a + 1, b + 1, b);
        else indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }

  const stride = sections + 1;
  const rim = [];
  for (let i = 0; i < sections; i++) rim.push(i);
  for (let i = 0; i < rows; i++) rim.push(i * stride + sections);
  for (let i = sections; i > 0; i--) rim.push(rows * stride + i);
  for (let i = rows; i > 0; i--) rim.push(i * stride);
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i];
    const b = rim[(i + 1) % rim.length];
    indices.push(a, b, a + count, b, b + count, a + count);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const fill = new THREE.Mesh(geometry, berm);
  fill.name = 'Mounded earth';
  view.add(fill);
  const rock = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat('fieldstone'), 96);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rock.count; i++) {
    const side = i % 2 ? 1 : -1;
    const t = 0.04 + 0.90 * random();
    const u = side * (0.54 + 0.36 * random());
    dummy.position.set(u * (2.16 + 1.30 * t) + 0.14 * Math.sin(t * 6 + phase),
      Math.max(grade, surface(u, t)) + 0.035, THREE.MathUtils.lerp(start, end, t));
    const r = 0.08 + 0.15 * random();
    dummy.scale.set(1.44 * r, 0.67 * r, r);
    dummy.rotation.y = random() * Math.PI;
    dummy.updateMatrix();
    rock.setMatrixAt(i, dummy.matrix);
  }
  rock.name = 'Stone inclusions in the shoulders';
  view.add(rock);
  return view;
}
