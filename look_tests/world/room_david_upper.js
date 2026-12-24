import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat } from './materials.js';

export const SPEC = {
  name: 'Cedar doorway and cornice for David’s room',
  role: 'attached to',
  size: [6.96, 4.35, 0.34],
  source: 'TEXT: cedar and Tyrian carpenters in David’s house (2 Samuel 5:11, 7:2). GUESS: the timber surround, scroll capitals and cornice, informed by regional Iron Age architecture.',
  by: 'codex',
};

const doorX = -1.45;
const spring = 2.25;

function block(group, material, width, height, depth, x, y, z, radius) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 3, radius), material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

// A true moulded half-ring with capped ends and a soft cylindrical face.
function arch(group, material, radius, radialHalf, depthHalf, z) {
  const positions = [];
  const indices = [];
  const uv = [];
  const steps = 46;
  const sides = 16;
  for (let step = 0; step <= steps; step++) {
    const angle = Math.PI * step / steps;
    for (let i = 0; i < sides; i++) {
      const a = 2 * Math.PI * i / sides;
      const r = radius + radialHalf * Math.cos(a);
      positions.push(doorX + r * Math.cos(angle), spring + r * Math.sin(angle), z + depthHalf * Math.sin(a));
      uv.push(step / steps, i / sides);
      if (step < steps) {
        const current = step * sides + i;
        const next = step * sides + (i + 1) % sides;
        indices.push(current, current + sides, next, next, current + sides, next + sides);
      }
    }
  }
  for (const end of [0, steps]) {
    const center = positions.length / 3;
    const i = end * sides;
    positions.push(doorX + (end ? -radius : radius), spring, z);
    uv.push(end ? 1 : 0, 0.5);
    for (let k = 0; k < sides; k++) {
      const next = i + (k + 1) % sides;
      if (end) indices.push(center, next, i + k);
      else indices.push(center, i + k, next);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  group.add(new THREE.Mesh(geometry, material));
}

function scroll(group, material, x, side) {
  const center = [x + side * 0.20, spring - 0.025];
  const profile = new THREE.Shape();
  profile.absarc(0, 0, 0.044, 0, Math.PI * 2);
  const points = Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    const angle = 2.2 + t * 2 * Math.PI * 0.91;
    const r = 0.106 * (1 - t) + 0.021;
    return new THREE.Vector3(center[0] + side * Math.cos(angle) * r,
      center[1] + Math.sin(angle) * r, -2.14);
  });
  const path = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.ExtrudeGeometry(profile, {
    extrudePath: path, steps: 48, curveSegments: 6, bevelEnabled: false,
  });
  group.add(new THREE.Mesh(geometry, material));
}

export function build() {
  const upper = new THREE.Group();
  upper.name = 'Cedar doorway and cornice proposal';
  const cedar = mat('cedar', { repeat: [1.05, 1.25] }).clone();
  cedar.color.lerp(mat('olive_wood').color, 0.18);
  cedar.roughness = 0.83;
  cedar.bumpScale = 0.07;
  const dark = cedar.clone();
  dark.color.lerp(mat('cedar_dark').color, 0.44);
  const moulding = cedar.clone();
  moulding.color.lerp(mat('rope').color, 0.22);

  // A continuous header meets the original room’s three pilaster lines.
  block(upper, dark, 6.94, 0.315, 0.150, 0, 4.178, -2.363, 0.037);
  block(upper, cedar, 6.94, 0.191, 0.222, 0, 4.120, -2.321, 0.047);
  block(upper, moulding, 6.96, 0.076, 0.245, 0, 4.211, -2.306, 0.029);

  for (const x of [-2.85, -0.25, 2.85]) {
    block(upper, dark, 0.296, 4.125, 0.147, x, 2.0625, -2.328, 0.039);
    block(upper, cedar, 0.178, 3.81, 0.080, x, 2.045, -2.254, 0.031);
    block(upper, cedar, 0.398, 0.192, 0.198, x, 0.096, -2.305, 0.043);
    block(upper, moulding, 0.375, 0.151, 0.224, x, 4.013, -2.302, 0.050);
  }

  for (const side of [-1, 1]) {
    const x = doorX + side * 0.793;
    // The aperture stays 1.2 m wide. The deep surround is outside the opening.
    block(upper, dark, 0.370, spring, 0.150, x, spring / 2, -2.327, 0.043);
    block(upper, cedar, 0.252, spring, 0.186, x, spring / 2, -2.279, 0.057);
    block(upper, moulding, 0.107, spring, 0.128, doorX + side * 0.702, spring / 2, -2.228, 0.045);
    block(upper, cedar, 0.445, 0.247, 0.248, x + side * 0.082, spring - 0.015, -2.262, 0.044);
    scroll(upper, moulding, x, side);
  }
  arch(upper, dark, 0.793, 0.194, 0.092, -2.327);
  arch(upper, cedar, 0.802, 0.132, 0.103, -2.279);
  arch(upper, moulding, 0.702, 0.057, 0.063, -2.228);
  upper.userData.anchor = { opening: [doorX, 0, -2.4], spring, clearWidth: 1.2 };
  return upper;
}

// Preview against Claude’s set2 room. The plaster reveal stays in place.
export function mountDavidUpper(scene) {
  const legacy = scene.getObjectByName('set');
  const modern = scene.getObjectByName('David’s shot 22 background');
  const frame = legacy?.children.find(child => child.isMesh && child.geometry.type === 'ExtrudeGeometry' &&
    child.position.z === -2.4);
  if (!frame || !modern) throw new Error('Load the throne room with set2 before mounting the cedar proposal.');

  const pilasterLines = [-2.85, -0.25, 2.85];
  const oldPilasters = [legacy, modern].flatMap(parent => parent.children.filter(child => child.isMesh &&
    child.geometry.type === 'BoxGeometry' && pilasterLines.includes(child.position.x) &&
    (child.position.y >= 2 || child.position.y < 0.11) &&
    child.position.z > -2.38 && child.position.z < -2.18));
  for (const child of [frame, ...oldPilasters]) child.visible = false;
  const upper = build();
  upper.traverse(child => {
    if (child.isMesh) child.castShadow = child.receiveShadow = true;
  });
  scene.add(upper);
  return upper;
}
