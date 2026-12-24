import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat } from './materials.js';

export const SPEC = {
  name: 'Wool runner and stone throne step',
  role: 'stands on',
  size: [2.4, 0.2, 4.54],
  source: 'GUESS: a bound wool runner and dressed limestone step for the throne-room staging of 2 Samuel 12.',
  by: 'codex',
};

function block(parent, material, width, height, depth, x, y, z, radius) {
  const part = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 3, radius), material);
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

function rectangle(path, w, d, r) {
  const x = w / 2, y = d / 2;
  path.moveTo(-x + r, -y);
  path.lineTo(x - r, -y);
  path.quadraticCurveTo(x, -y, x, -y + r);
  path.lineTo(x, y - r);
  path.quadraticCurveTo(x, y, x - r, y);
  path.lineTo(-x + r, y);
  path.quadraticCurveTo(-x, y, -x, y - r);
  path.lineTo(-x, -y + r);
  path.quadraticCurveTo(-x, -y, -x + r, -y);
  path.closePath();
}

function tuft(shape, material, y, z, depth, bevel) {
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true,
    bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 });
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, y, z);
  return mesh;
}

function runner() {
  const rug = new THREE.Group();
  rug.name = 'Wool runner proposal';
  const red = mat('crimson').clone();
  red.color.lerp(mat('terracotta').color, 0.38).lerp(mat('goat_hair').color, 0.19);
  const border = red.clone();
  border.color.lerp(mat('goat_hair').color, 0.42);
  const cord = mat('rope').clone();
  cord.color.lerp(mat('ochre').color, 0.22);
  const blue = mat('indigo').clone();
  blue.color.lerp(mat('goat_hair').color, 0.27).lerp(mat('wool_cream').color, 0.10);
  const base = block(rug, border, 1.49, 0.036, 2.555, 0, 0.018, 0, 0.016);
  base.name = 'Bound wool body';
  const pile = new THREE.BoxGeometry(1.31, 0.028, 2.348, 64, 1, 110);
  const vertices = pile.attributes.position;
  const colors = [];
  const shade = new THREE.Color();
  const paleBlue = blue.color.clone().lerp(mat('indigo').color, 0.36);
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
    const centered = Math.min(...[-0.675, 0, 0.675].map(center => Math.abs(z - center)));
    const step = Math.abs(x) * 1.13 + centered + 0.028 * Math.floor(centered / 0.079);
    const patch = 1 - THREE.MathUtils.smoothstep(step, 0.190, 0.222);
    const fade = 1 - THREE.MathUtils.smoothstep(Math.abs(x), 0.43, 0.655);
    const weave = Math.sin(z * 135) * 0.0009 + Math.sin(x * 82 + z * 3) * 0.00065;
    if (y > 0) vertices.setY(i, y + fade * (0.0082 * patch + weave));
    shade.copy(red.color).lerp(paleBlue, patch);
    const wool = 0.985 + 0.028 * Math.sin(z * 135) * (0.7 + 0.3 * Math.cos(x * 21));
    colors.push(shade.r / red.color.r * wool, shade.g / red.color.g * wool, shade.b / red.color.b * wool);
  }
  pile.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  pile.computeVertexNormals();
  red.vertexColors = true;
  const surface = new THREE.Mesh(pile, red);
  surface.name = 'Raised wool pile';
  surface.position.y = 0.032;
  rug.add(surface);

  const binding = new THREE.Shape();
  rectangle(binding, 1.448, 2.511, 0.075);
  const inner = new THREE.Path();
  rectangle(inner, 1.369, 2.432, 0.057);
  binding.holes.push(inner);
  rug.add(tuft(binding, cord, 0.032, 0, 0.012, 0.009));
  const tassel = new THREE.CapsuleGeometry(0.017, 0.076, 5, 12);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const bundle = new THREE.Mesh(tassel, cord);
      bundle.rotation.set(Math.PI / 2, 0, 0.12 * Math.sin(i * 2.3 + side));
      bundle.position.set((i - 5) * 0.116, 0.018, side * (1.302 + 0.013 * Math.sin(i * 2.5)));
      bundle.scale.y = 0.93 + 0.12 * Math.sin(13 * i + side);
      rug.add(bundle);
    }
  }
  return rug;
}

function step() {
  const dais = new THREE.Group();
  dais.name = 'Limestone throne step proposal';
  const riser = mat('limestone_dark').clone();
  riser.color.lerp(mat('limestone').color, 0.34);
  const tread = mat('limestone').clone();
  tread.color.lerp(mat('limestone_dark').color, 0.30);
  tread.roughness = 0.88;
  tread.vertexColors = true;
  block(dais, riser, 2.28, 0.052, 1.58, 0, 0.026, -0.015, 0.017);
  for (const [x, w] of [[-0.762, 0.708], [0, 0.790], [0.762, 0.708]]) {
    block(dais, riser, w, 0.102, 1.60, x, 0.079, -0.012, 0.028);
  }
  const cap = block(dais, tread, 2.4, 0.094, 1.7, 0, 0.153, 0, 0.038);
  const p = cap.geometry.attributes.position;
  const colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const wear = 0.09 * Math.exp(-((x / 0.67) ** 2 + ((z - 0.54) / 0.34) ** 2));
    const wash = 0.95 + wear + 0.015 * Math.sin(3.2 * x + 5 * z);
    colors.push(wash, wash, wash * 0.985);
  }
  cap.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  cap.name = 'Rounded limestone tread';
  return dais;
}

export function build() {
  const proposal = new THREE.Group();
  const wool = runner();
  wool.position.set(0.7, 0, 0.93);
  wool.rotation.y = -0.12;
  const stone = step();
  stone.position.set(1, 0, -1.35);
  proposal.add(wool, stone);
  proposal.userData.anchor = { stepTop: 0.2 };
  return proposal;
}

export function mountDavidFloor(scene) {
  const rug = scene.getObjectByName('rug');
  const existingDais = scene.children.find(part => part.isMesh && part.geometry.type === 'BoxGeometry' &&
    part.position.distanceToSquared(new THREE.Vector3(1, 0.1, -1.35)) < 1e-8);
  if (!rug || !existingDais) throw new Error('The existing throne step and rug could not be located.');
  const trim = scene.children.filter(part => part.isGroup && part.position.equals(rug.position) &&
    part.rotation.equals(rug.rotation));
  for (const part of [rug, existingDais, ...trim]) part.visible = false;
  const proposal = build();
  proposal.traverse(part => {
    if (part.isMesh) part.castShadow = part.receiveShadow = true;
  });
  scene.add(proposal);
  return proposal;
}
