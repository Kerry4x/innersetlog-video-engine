import { blaze } from '../kit/fire.js';
import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'stone-ring campfire',
  role: 'stands on',
  size: [1.22, 0.54, 1.22],
  source: 'GUESS: a cooking fire with locally gathered stones and a low bed of fuel.',
  by: 'codex',
};

export function charredLog(a, b, radius) {
  const fuelWood = mat('olive_wood').clone();
  fuelWood.vertexColors = true;
  const charred = mat('cedar_dark').color;
  const tone = new THREE.Color();

  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const delta = end.clone().sub(start);
  const length = delta.length();
  const geometry = new THREE.CylinderGeometry(radius, radius, length, 16, 8);
  const vertices = geometry.attributes.position;
  const colours = [];
  for (let i = 0; i < vertices.count; i++) {
    const v = vertices.getY(i) / length + 0.5;
    const grain = 0.05 * Math.sin(100 * vertices.getX(i) + 17 * v);
    tone.copy(fuelWood.color).lerp(charred, THREE.MathUtils.smoothstep(v + grain, 0.62, 0.95));
    colours.push(tone.r / fuelWood.color.r, tone.g / fuelWood.color.g, tone.b / fuelWood.color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  const piece = new THREE.Mesh(geometry, fuelWood);
  piece.position.copy(start).addScaledVector(delta, 0.5);
  piece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return piece;
}

export function build({ seed = 1 } = {}) {
  const fire = new THREE.Group();
  const random = seeded(seed);
  const ash = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.065, 32), mat('earth_dark'));
  ash.position.y = 0.0325;
  fire.add(ash);

  const rock = new THREE.SphereGeometry(1, 18, 12);
  const rough = rock.attributes.position;
  for (let i = 0; i < rough.count; i++) {
    const x = rough.getX(i), y = rough.getY(i), z = rough.getZ(i);
    const soften = 1 + 0.07 * Math.cos(x * 4 + z * 3) * (1 - Math.abs(y));
    rough.setXYZ(i, x * soften, y, z * soften);
  }
  rock.computeVertexNormals();
  const rocks = new THREE.InstancedMesh(rock, mat('fieldstone'), 11);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rocks.count; i++) {
    const angle = i * 2 * Math.PI / rocks.count + 0.07 * random();
    const height = 0.045 + 0.10 * random();
    const ring = 0.405 + 0.066 * random();
    dummy.position.set(ring * Math.cos(angle), height, ring * Math.sin(angle));
    dummy.scale.set(0.08 + 0.083 * random(), height, 0.082 + 0.028 * random());
    dummy.rotation.y = angle;
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  fire.add(rocks);

  const low = 0.065 + 0.061;
  fire.add(charredLog([-0.157, low, -0.27], [-0.157, low, 0.27], 0.061));
  fire.add(charredLog([0.157, low, 0.23], [0.157, low, -0.30], 0.061));
  const high = low + 0.061 + 0.055;
  fire.add(charredLog([-0.29, high, 0.177], [0.29, high, 0.177], 0.055));
  const fuel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.108, 0.083, 24), mat('earth_dark'));
  fuel.position.set(0, 0.1065, -0.061);
  fire.add(fuel);

  const burning = blaze({ h: 0.44, r: 0.105, n: 7, seed: 3 });
  burning.position.set(0, 0.13, -0.06); // in the bed of fuel
  fire.add(burning);
  return fire;
}
