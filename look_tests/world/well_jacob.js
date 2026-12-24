import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'deep well with a broad stone rim',
  role: 'ground',
  size: [5.7, 5.5, 5.7],
  source: 'TEXT: Jacob’s well (John 4:6, 11). GUESS: the shape of this well’s first-century rim and the depth visible for staging.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const well = new THREE.Group();
  const random = seeded(seed);
  const grade = 4.8;
  const rock = mat('limestone_dark', { repeat: [4, 4] }).clone();
  rock.vertexColors = true;
  const profile = [[0, 0], [2.5, 0], [2.65, 0.27], [2.65, 4.54], [2.71, 4.68], [2.70, grade],
    [1.16, grade], [0.94, grade + 0.06], [0.71, grade + 0.04], [0.63, grade - 0.10],
    [0.66, 4.31], [0.64, 3.67], [0.69, 2.86], [0.655, 2.11], [0.691, 1.52],
    [0.70, 0.76], [0.64, 0.42], [0.53, 0.31], [0, 0.28]];
  const geometry = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 72);
  const p = geometry.attributes.position;
  const dark = mat('earth_dark').color;
  const soot = mat('goat_hair').color;
  const colour = new THREE.Color();
  const colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const radius = Math.hypot(x, z);
    const a = Math.atan2(x, z);
    const shaft = radius < 0.98 ? 1 : 0;
    const variation = 1 + shaft * (0.024 * Math.cos(a * 6 + y * 3) + 0.018 * Math.sin(y * 14 - a * 9));
    p.setXYZ(i, x * variation, y, z * variation);
    colour.copy(rock.color).lerp(dark, shaft * 0.40);
    colour.lerp(soot, shaft * (1 - THREE.MathUtils.smoothstep(y, 0.27, 4.38)) * 0.87);
    colors.push(colour.r / rock.color.r, colour.g / rock.color.g, colour.b / rock.color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  well.add(new THREE.Mesh(geometry, rock));

  const rimCount = 12;
  const bevels = new RoundedBoxGeometry(0.54, 0.18, 0.45, 2, 0.036);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < rimCount; i++) {
      const angle = (i + (row % 2) * 0.48) * Math.PI * 2 / rimCount;
      const radius = 0.87 + 0.009 * (random() - 0.5);
      const surface = new THREE.Mesh(bevels, mat(row === 2 ? 'limestone' : i % 3 ? 'fieldstone' : 'limestone_dark'));
      surface.position.set(radius * Math.sin(angle), grade + 0.075 + row * 0.164, radius * Math.cos(angle));
      surface.rotation.y = angle;
      surface.scale.x = 0.88 + 0.12 * random();
      surface.scale.z = row === 2 ? 1.15 : 1;
      well.add(surface);
    }
  }

  const drawWater = mat('water').clone();
  drawWater.color.lerp(soot, 0.69);
  drawWater.roughness = 0.45;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.683, 0.59, 0.072, 52), drawWater);
  water.position.y = 0.417;
  well.add(water);
  const strip = new THREE.Shape();
  strip.absarc(0, 0, 0.022, 0, 2 * Math.PI);
  const hanging = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.22, grade + 0.035, 0.25), new THREE.Vector3(1.14, grade + 0.36, 0.20),
    new THREE.Vector3(0.94, grade + 0.50, 0.11), new THREE.Vector3(0.65, grade + 0.44, 0.09),
    new THREE.Vector3(0.51, grade - 0.20, 0.06), new THREE.Vector3(0.44, 1.74, 0.11),
  ]);
  const rope = new THREE.Mesh(new THREE.ExtrudeGeometry(strip,
    { extrudePath: hanging, steps: 88, bevelEnabled: false, curveSegments: 6 }), mat('rope'));
  well.add(rope);
  well.userData.anchor = { ground: grade, water: 0.453, lip: [0, grade + 0.493, 0] };
  return well;
}
