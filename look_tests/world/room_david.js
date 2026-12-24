import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'David’s throne-room background for shot 22',
  role: 'ground',
  size: [4.19, 4.6, 0.95],
  source: 'TEXT: David’s house of cedar (2 Samuel 7:2). GUESS: the relief on the chair back, the cedar joinery and the woven hanging.',
  by: 'codex',
};

function block(group, material, size, position, radius = 0.025, segments = 2) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, segments, radius), material);
  mesh.position.set(...position);
  group.add(mesh);
  return mesh;
}

function roundedRun(group, material, points, radius) {
  const profile = new THREE.Shape();
  profile.absarc(0, 0, radius, 0, 2 * Math.PI);
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(profile, {
    extrudePath: path, steps: Math.max(8, points.length * 4), curveSegments: 6, bevelEnabled: false,
  }), material);
  group.add(mesh);
  return mesh;
}

function cedarBack(group, wood, edge, dark) {
  const solid = block(group, wood, [0.992, 1.70, 0.154], [0, 1.25, -0.378], 0.051, 4);
  const surface = solid.geometry.attributes.position;
  for (let i = 0; i < surface.count; i++) {
    const x = surface.getX(i), y = surface.getY(i), z = surface.getZ(i);
    const face = THREE.MathUtils.smoothstep(z, 0.015, 0.076);
    surface.setXYZ(i, x, y, z + face * (0.009 * Math.sin(y * 4.6 + x * 8) + 0.0035 * Math.cos(x * 39 + y)));
  }
  solid.geometry.computeVertexNormals();

  for (const side of [-1, 1]) {
    block(group, dark, [0.105, 1.66, 0.122], [side * 0.435, 1.244, -0.336], 0.030, 3);
    block(group, edge, [0.056, 1.58, 0.078], [side * 0.439, 1.265, -0.299], 0.023, 3);
    const peg = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), wood);
    peg.position.set(side * 0.440, 1.902, -0.263);
    peg.scale.set(0.016, 0.018, 0.0055);
    group.add(peg);
  }
  block(group, edge, [0.99, 0.125, 0.129], [0, 2.025, -0.337], 0.036, 4);
  block(group, dark, [0.847, 0.068, 0.105], [0, 1.946, -0.326], 0.024, 3);

  // A small palm-shaped relief belongs to the chair’s upper shoulder.
  for (const side of [-1, 1]) {
    const centre = side * 0.316;
    roundedRun(group, edge, [[centre, 1.728, -0.299], [centre, 1.789, -0.293],
      [centre, 1.866, -0.302]], 0.011);
    for (let row = 0; row < 3; row++) {
      const y = 1.766 + 0.035 * row;
      const reach = 0.055 - 0.009 * row;
      for (const turn of [-1, 1]) {
        roundedRun(group, edge, [[centre, y, -0.298], [centre + turn * reach * 0.64, y + 0.022, -0.288],
          [centre + turn * reach, y + 0.026, -0.303]], 0.0082);
      }
    }
  }
}

export function build({ seed = 1 } = {}) {
  const room = new THREE.Group();
  room.name = 'David’s shot 22 background';
  const random = seeded(seed);
  const plaster = mat('plaster', { repeat: [1.65, 1.52] }).clone();
  plaster.color.lerp(mat('earth_dark').color, 0.26);
  plaster.bumpScale = 0.12;
  plaster.roughness = 0.93;
  plaster.vertexColors = true;
  const phase = random() * Math.PI * 2;
  const masonry = block(room, plaster, [4.19, 4.6, 0.17], [1.397, 2.3, -2.446], 0.022, 19);
  masonry.name = 'Trowelled lime plaster';
  const vertices = masonry.geometry.attributes.position;
  const tint = [];
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
    const front = THREE.MathUtils.smoothstep(z, 0.025, 0.084);
    const trowel = Math.sin(x * 8.1 + y * 4.2 + phase) * Math.cos(y * 8.1 - x * 1.4);
    const repair = Math.exp(-(((x - 1.02 + 0.12 * Math.sin(5 * y)) / 0.45) ** 2
      + ((y + 0.21) / 0.69) ** 2));
    const pass = Math.sin(16 * (y + 0.22 * x) + 1.1 * Math.sin(4 * x - 2 * y));
    const dip = front * (0.012 * trowel - 0.019 * repair + repair * 0.010 * pass);
    vertices.setXYZ(i, x, y, z + dip);
    const tone = 0.95 + 0.037 * trowel + repair * (0.028 + 0.017 * pass);
    tint.push(tone, tone * 0.988, tone * 0.976);
  }
  masonry.geometry.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  masonry.geometry.computeVertexNormals();

  const cedar = mat('cedar', { repeat: [0.77, 1.35] }).clone();
  cedar.color.lerp(mat('olive_wood').color, 0.28);
  cedar.bumpScale = 0.22;
  cedar.roughness = 0.8;
  const dark = cedar.clone();
  dark.color.lerp(mat('cedar_dark').color, 0.48);
  const edge = cedar.clone();
  edge.color.lerp(mat('olive_wood').color, 0.28);
  const warmWood = mat('olive_wood', { repeat: [0.85, 1.55] }).clone();
  warmWood.color.lerp(mat('cedar_dark').color, 0.28);
  warmWood.bumpScale = 0.12;
  warmWood.roughness = 0.76;
  const chairTrim = warmWood.clone();
  chairTrim.color.lerp(mat('rope').color, 0.12);
  const chairDark = warmWood.clone();
  chairDark.color.lerp(mat('cedar_dark').color, 0.28);

  block(room, dark, [4.11, 1.491, 0.078], [1.39, 0.746, -2.346], 0.018);
  const divisions = [-0.671, 0.154, 0.962, 1.801, 2.641, 3.448];
  for (let i = 1; i < divisions.length; i++) {
    const a = divisions[i - 1], b = divisions[i], width = b - a;
    const center = (a + b) / 2;
    block(room, cedar, [width - 0.122, 1.17, 0.053], [center, 0.763, -2.315], 0.039, 3);
    block(room, edge, [width - 0.192, 0.994, 0.043], [center, 0.755, -2.281], 0.034, 3);
    block(room, cedar, [0.069, 1.304, 0.06], [a + 0.035, 0.755, -2.288], 0.019);
  }
  block(room, edge, [4.12, 0.118, 0.127], [1.39, 1.465, -2.306], 0.034, 3);
  block(room, cedar, [4.12, 0.115, 0.108], [1.39, 0.0575, -2.32], 0.021);
  for (const x of [-0.25, 2.85]) {
    block(room, dark, [0.305, 4.35, 0.149], [x, 2.175, -2.323], 0.039, 3);
    block(room, cedar, [0.153, 3.957, 0.074], [x, 2.166, -2.248], 0.031, 3);
    block(room, edge, [0.416, 0.172, 0.196], [x, 4.277, -2.288], 0.033);
    block(room, edge, [0.393, 0.195, 0.195], [x, 0.0975, -2.291], 0.034);
  }

  const hangingMaterial = mat('crimson', { repeat: [3, 4] }).clone();
  hangingMaterial.color.lerp(mat('goat_hair').color, 0.42);
  hangingMaterial.roughness = 0.96;
  hangingMaterial.vertexColors = true;
  const w = 1.32, h = 1.87;
  const cloth = new THREE.BoxGeometry(w, h, 0.032, 45, 38, 1);
  const c = cloth.attributes.position;
  const colours = [];
  const ochre = mat('ochre').color;
  const cool = mat('indigo').color;
  const shade = new THREE.Color();
  function drape(x, v) {
    return (0.033 + 0.044 * v) * Math.sin(18.5 * x + 0.57 * v)
      + 0.014 * Math.cos(30 * x - v * 1.10) + v * 0.013;
  }
  for (let i = 0; i < c.count; i++) {
    const x = c.getX(i), y = c.getY(i);
    const v = (h / 2 - y) / h;
    const stripe = 1 - THREE.MathUtils.smoothstep(Math.abs((v * 5.4 + 0.51) % 1 - 0.5), 0.053, 0.094);
    const woven = ((x + w / 2 + 0.08) * 6.36) % 1;
    const diamond = Math.abs(woven - 0.5) + 2.4 * Math.abs((v * 5.4) % 1 - 0.5);
    shade.copy(hangingMaterial.color).lerp(ochre, stripe * 0.43);
    shade.lerp(cool, 0.43 * (1 - THREE.MathUtils.smoothstep(diamond, 0.32, 0.49)));
    colours.push(shade.r / hangingMaterial.color.r, shade.g / hangingMaterial.color.g, shade.b / hangingMaterial.color.b);
    c.setXYZ(i, x * (1 - v * 0.041), y + v * 0.019 * Math.cos(x * 13),
      c.getZ(i) + drape(x, v) + 0.004 * stripe);
  }
  cloth.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  cloth.computeVertexNormals();
  const curtain = new THREE.Mesh(cloth, hangingMaterial);
  curtain.name = 'Thick wool hanging';
  curtain.position.set(1.0, 2.571, -2.232);
  room.add(curtain);
  roundedRun(room, dark, [[0.24, 3.529, -2.233], [0.75, 3.524, -2.233],
    [1.23, 3.527, -2.233], [1.76, 3.529, -2.233]], 0.030);
  for (const x of [0.28, 1.72]) block(room, cedar, [0.095, 0.115, 0.188], [x, 3.529, -2.303], 0.029);
  const hem = mat('crimson').clone();
  hem.color.lerp(mat('goat_hair').color, 0.49);
  const seam = Array.from({ length: 20 }, (_, i) => {
    const x = (i / 19 - 0.5) * w;
    return [1 + x * 0.959, 2.571 - h / 2 + 0.019 * Math.cos(x * 13),
      -2.232 + drape(x, 1)];
  });
  roundedRun(room, hem, seam, 0.022);
  const fibre = mat('rope').clone();
  fibre.color.lerp(mat('cedar_dark').color, 0.54);
  for (let i = 0; i < 10; i++) {
    const x = (i / 9 - 0.5) * 1.26;
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.007, 8, 16), fibre);
    loop.position.set(1 + x, 3.514, -2.231 + drape(x, 0) * 0.39);
    loop.rotation.y = Math.PI / 2;
    room.add(loop);
  }

  const back = new THREE.Group();
  back.name = 'Throne back';
  back.position.set(1, 0.2, -1.4);
  cedarBack(back, warmWood, chairTrim, chairDark);
  // The upright backs of the chair reach the floor of the dais.
  for (const side of [-1, 1]) {
    block(back, chairDark, [0.108, 0.623, 0.12], [side * 0.428, 0.312, -0.362], 0.031);
  }
  const support = block(room, mat('limestone_dark'), [1.03, 0.2, 0.33], [1, 0.1, -1.76], 0.033);
  support.name = 'Throne back support';
  room.add(back);
  room.userData.anchor = { throne: [1, 0.2, -1.4] };
  return room;
}

// Mount only the surfaces being reviewed. The caller already has the original
// throne, lights, camera, and cast. The standalone support belongs to the
// preview piece; the existing dais carries the replacement in the actual shot.
export function mountDavidBackground(scene, throne, options = {}) {
  const replacement = build(options);
  const existingSet = scene.getObjectByName('set');
  const originals = existingSet?.children.filter(child => child.isMesh &&
    child.geometry.type === 'BoxGeometry' && child.position.x >= -0.65 && child.position.z > -2.40);
  const hanging = scene.children.filter(child => child.isMesh && Math.abs(child.position.x - 1) < 0.002 &&
    Math.abs(child.position.z + 2.34) < 0.04 &&
    ['PlaneGeometry', 'CylinderGeometry', 'CapsuleGeometry'].includes(child.geometry.type));
  const originalBack = throne.children.find(child => child.isMesh && child.geometry.type === 'BoxGeometry' &&
    Math.abs(child.position.y - 1.25) < 0.002 && Math.abs(child.position.z + 0.38) < 0.002);
  if (!existingSet || !originals.length || hanging.length !== 3 || !originalBack) {
    throw new Error('Shot 22 background mounts no longer match the throne-room scene.');
  }
  for (const object of [...originals, ...hanging, originalBack]) object.visible = false;
  replacement.remove(replacement.getObjectByName('Throne back support'));
  replacement.traverse(object => {
    if (object.isMesh) object.castShadow = object.receiveShadow = true;
  });
  scene.add(replacement);
  return replacement;
}
