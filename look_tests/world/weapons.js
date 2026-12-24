import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Iron Age arms for scene dressing',
  role: 'stands on',
  size: [0.82, 2.42, 0.31],
  source: 'TEXT: spear, sword, bow and shield (1 Samuel 17:45, 18:4; 1 Kings 10:17) and sling (1 Samuel 17:40). GUESS: stylised clay forms.',
  by: 'codex',
};

function solidOutline(points, depth, bevel, material) {
  const shape = new THREE.Shape();
  for (const [i, [x, y]] of points.entries()) {
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSegments: 2, bevelSize: bevel, bevelThickness: bevel, curveSegments: 16,
  });
  return new THREE.Mesh(geometry.translate(0, 0, -depth / 2), material);
}

function roundedDowel(radius, height, material, y = height / 2) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.91, height, 14), material);
  mesh.position.y = y;
  return mesh;
}

function addShield(model, tall, wood, metal) {
  const profile = [[0, 0.06], [0.61, 0.042], [0.90, 0.012], [0.97, -0.009],
    [1, -0.029], [0.98, -0.055], [0.89, -0.062], [0.56, -0.045], [0, -0.038]];
  const shell = new THREE.Mesh(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 48), wood);
  shell.geometry.scale(tall ? 0.34 : 0.40, 1, tall ? 0.66 : 0.40);
  shell.rotation.x = Math.PI / 2;
  model.add(shell);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), metal);
  boss.scale.set(0.133, 0.139, 0.083);
  boss.position.z = 0.035;
  model.add(boss);
  for (const sign of [-1, 1]) {
    const brace = new THREE.Mesh(new RoundedBoxGeometry(0.43, 0.092, 0.061, 2, 0.023), mat('cedar_dark'));
    brace.position.set(0, sign * (tall ? 0.25 : 0.16), -0.057);
    model.add(brace);
  }
}

export function build({ seed = 1, kind = 'spear' } = {}) {
  const model = new THREE.Group();
  const random = seeded(seed);
  const wood = mat('olive_wood');
  const metal = mat('bronze');
  const rope = mat('rope');

  switch (kind) {
    case 'spear': {
      model.add(roundedDowel(0.035, 2.04, wood));
      const blade = solidOutline([[-0.032, 1.96], [-0.064, 2.14], [-0.043, 2.25], [0, 2.39],
        [0.043, 2.25], [0.064, 2.14], [0.032, 1.96]], 0.028, 0.012, metal);
      model.add(blade);
      for (let i = 0; i < 5; i++) {
        const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.010, 7, 16), rope);
        wrap.position.y = 1.91 + i * 0.019;
        wrap.rotation.x = Math.PI / 2;
        model.add(wrap);
      }
      break;
    }
    case 'bow': {
      const outline = [[0, 0], [0.18, 0.16], [0.29, 0.43], [0.33, 0.73], [0.30, 1.02],
        [0.20, 1.32], [0.03, 1.48], [0.02, 1.42], [0.15, 1.30], [0.24, 1.02],
        [0.27, 0.73], [0.23, 0.43], [0.13, 0.18], [-0.014, 0.03]];
      model.add(solidOutline(outline, 0.046, 0.019, wood), roundedDowel(0.012, 1.43, rope, 0.741));
      break;
    }
    case 'quiver': {
      const leather = mat('cedar_dark');
      const profile = [[0, 0], [0.097, 0], [0.122, 0.04], [0.12, 0.62], [0.136, 0.67],
        [0.13, 0.72], [0.102, 0.72], [0.093, 0.65], [0.09, 0.07], [0, 0.056]];
      model.add(new THREE.Mesh(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 32), leather));
      for (let i = 0; i < 4; i++) {
        const shaft = roundedDowel(0.013, 0.78 + 0.12 * random(), wood, 0.45);
        const angle = i * 2.399;
        shaft.position.x = 0.052 * Math.cos(angle);
        shaft.position.z = 0.052 * Math.sin(angle);
        model.add(shaft);
      }
      break;
    }
    case 'sling': {
      const pouch = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), mat('goat_hair'));
      pouch.scale.set(0.104, 0.034, 0.052);
      const path = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.077, 0.014, 0), new THREE.Vector3(-0.23, 0.014, -0.04),
        new THREE.Vector3(-0.31, 0.014, 0.083), new THREE.Vector3(-0.20, 0.014, 0.17),
        new THREE.Vector3(0, 0.014, 0.16), new THREE.Vector3(0.19, 0.014, 0.099),
        new THREE.Vector3(0.14, 0.014, 0.022), new THREE.Vector3(0.080, 0.019, 0),
      ]);
      const circle = new THREE.Shape();
      circle.absarc(0, 0, 0.013, 0, Math.PI * 2);
      model.add(pouch, new THREE.Mesh(new THREE.ExtrudeGeometry(circle, {
        extrudePath: path, steps: 48, bevelEnabled: false, curveSegments: 5,
      }), rope));
      break;
    }
    case 'sword': {
      model.add(solidOutline([[0, 0], [0.057, 0.106], [0.071, 0.59], [-0.071, 0.59], [-0.057, 0.106]],
        0.025, 0.011, metal), roundedDowel(0.037, 0.18, wood, 0.672));
      const grip = new THREE.Mesh(new RoundedBoxGeometry(0.23, 0.047, 0.055, 2, 0.017), metal);
      grip.position.y = 0.592;
      model.add(grip);
      break;
    }
    case 'round_shield':
    case 'long_shield':
      addShield(model, kind === 'long_shield', wood, metal);
      break;
    default:
      throw new RangeError('Unknown display prop: ' + kind);
  }
  const bounds = new THREE.Box3().setFromObject(model);
  model.position.y = -bounds.min.y;
  return model;
}
