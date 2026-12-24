import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'threshing floor and sledge',
  role: 'ground',
  size: [12.5, 0.44, 12.5],
  source: 'TEXT: threshing floors (Ruth 3:2) and threshing sledges (Isaiah 41:15). GUESS: an exposed packed-earth floor, sledge and straw.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const scene = new THREE.Group();
  const random = seeded(seed);
  const phase = 2 * Math.PI * random();
  const earth = mat('earth', { repeat: [4, 4] }).clone();
  const dark = mat('earth_dark').color;
  const clay = new THREE.Color();
  earth.vertexColors = true;
  const grade = 0.145;
  const profile = [[0, 0], [5.78, 0], [5.99, 0.014], [6.12, 0.048], [6.10, 0.094],
    [5.98, 0.129], [5.66, grade], [5.3, grade], [4.55, grade], [3.55, grade],
    [2.4, grade], [1.17, grade], [0, grade]];
  const padGeo = new THREE.LatheGeometry(profile.map(point => new THREE.Vector2(...point)), 96);
  const vertices = padGeo.attributes.position;
  const uv = padGeo.attributes.uv;
  const colors = [];
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);
    const angle = Math.atan2(x, z);
    const radius = Math.hypot(x, z);
    const contour = 1 + 0.023 * Math.sin(4 * angle + phase) + 0.014 * Math.cos(9 * angle);
    vertices.setXYZ(i, x * contour, y, z * contour);
    uv.setXY(i, 0.5 + x / 12, 0.5 + z / 12);
    const verge = THREE.MathUtils.smoothstep(radius, 4.44, 6.04);
    const wear = 0.06 + 0.43 * verge + 0.046 * Math.sin(2.7 * radius - 1.5 * Math.sin(angle));
    const trace = Math.exp(-((radius - 2.92 - 0.16 * Math.sin(3 * angle + phase)) ** 2) / 0.25);
    clay.copy(earth.color).lerp(dark, wear).lerp(mat('rope').color, 0.32 * trace);
    colors.push(clay.r / earth.color.r, clay.g / earth.color.g, clay.b / earth.color.b);
  }
  padGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  padGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(padGeo, earth));

  const sledge = new THREE.Group();
  // The two shorter crosspieces hold the three separate runners together.
  for (const [i, x] of [-0.32, 0, 0.32].entries()) {
    const board = new RoundedBoxGeometry(0.315, 0.108, 1.87, 2, 0.024);
    const p = board.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const z = p.getZ(j);
      p.setY(j, p.getY(j) + 0.175 * THREE.MathUtils.smoothstep(z, 0.52, 0.94));
    }
    board.computeVertexNormals();
    const runner = new THREE.Mesh(board, mat(i === 1 ? 'olive_wood' : 'cedar'));
    runner.position.set(x, 0.068, 0);
    sledge.add(runner);
  }
  const timber = mat('cedar_dark');
  for (const z of [-0.55, 0.34]) {
    const crossbar = new THREE.Mesh(new RoundedBoxGeometry(0.90, 0.097, 0.145, 2, 0.021), timber);
    crossbar.position.set(0, 0.159, z);
    sledge.add(crossbar);
    for (const x of [-0.32, 0, 0.32]) {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.069, 10), mat('olive_wood'));
      peg.position.set(x, 0.184, z);
      sledge.add(peg);
    }
  }
  const tooth = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat('limestone_dark'), 27);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < tooth.count; i++) {
    dummy.scale.set(0.041 + 0.013 * random(), 0.026, 0.026 + 0.010 * random());
    dummy.position.set(-0.36 + (i % 3) * 0.34 + 0.05 * random(), 0.025, -0.77 + 0.145 * Math.floor(i / 3));
    dummy.rotation.y = random() * Math.PI;
    dummy.updateMatrix();
    tooth.setMatrixAt(i, dummy.matrix);
  }
  sledge.add(tooth);
  sledge.position.set(1.25, grade, 0.76);
  sledge.rotation.y = -0.37;
  scene.add(sledge);

  // Close, flattened reed strands lie along the prevailing drag direction.
  const straw = new THREE.InstancedMesh(new THREE.CapsuleGeometry(1, 2, 2, 5), mat('ochre'), 36);
  for (let i = 0; i < straw.count; i++) {
    const cluster = Math.floor(i / 12);
    const lane = i % 6;
    const row = Math.floor(i % 12 / 6);
    const x = -2.2 - cluster * 0.84 + lane * 0.102 + (random() - 0.5) * 0.047;
    const z = -0.64 - cluster * 0.22 + row * 0.33 + (random() - 0.5) * 0.065;
    dummy.position.set(x, grade + 0.006, z);
    dummy.scale.set(0.009, 0.034 + 0.023 * random(), 0.012);
    dummy.rotation.set(Math.PI / 2, 0, -0.12 + 0.24 * random());
    dummy.updateMatrix();
    straw.setMatrixAt(i, dummy.matrix);
  }
  scene.add(straw);
  const strawGold = mat('ochre').clone();
  strawGold.color.lerp(mat('wool_cream').color, 0.32);
  const sheaves = new THREE.InstancedMesh(new THREE.CapsuleGeometry(1, 2, 3, 7), strawGold, 45);
  for (let i = 0; i < sheaves.count; i++) {
    const bundle = Math.floor(i / 15);
    const pair = i % 15;
    dummy.position.set(-3.10 - 0.44 * bundle + (pair % 5 - 2) * 0.047,
      grade + 0.020 + Math.floor(pair / 5) * 0.036,
      2.05 + 0.32 * bundle + (random() - 0.5) * 0.19);
    dummy.scale.set(0.026, 0.181 + 0.04 * random(), 0.029);
    dummy.rotation.set(Math.PI / 2, 0, 0.55 - bundle * 0.66);
    dummy.updateMatrix();
    sheaves.setMatrixAt(i, dummy.matrix);
  }
  scene.add(sheaves);
  const grain = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.50, 0], [0.56, 0.025], [0.41, 0.101],
    [0.29, 0.19], [0.10, 0.274], [0, 0.29]].map(p => new THREE.Vector2(...p)), 25), strawGold);
  grain.position.set(2.48, grade, -2.05);
  scene.add(grain);

  const fork = new THREE.Group();
  const wood = mat('olive_wood');
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.037, 0.99, 12), wood);
  handle.position.set(0, 0.66, 0);
  fork.add(handle);
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.30, 0.092, 0.064, 2, 0.021), wood);
  head.position.y = 0.186;
  fork.add(head);
  for (const x of [-0.106, 0, 0.106]) {
    const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.011, 0.19, 10), wood);
    tine.position.set(x, 0.104, -0.021);
    fork.add(tine);
  }
  fork.position.set(2.50, grade + 0.22, -2.08);
  fork.rotation.z = -0.32;
  scene.add(fork);
  scene.userData.anchor = { centre: [0, grade, 0], sledge: sledge.position.toArray() };
  return scene;
}
