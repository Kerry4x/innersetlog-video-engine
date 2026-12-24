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

  const orange = mat('terracotta').clone();
  orange.color.lerp(mat('ochre').color, 0.17);
  const gold = mat('ochre').clone();
  gold.color.lerp(mat('wool_cream').color, 0.20);
  for (const [material, light] of [[orange, 0.24], [gold, 0.42]]) {
    material.emissive.copy(material.color);
    material.emissiveIntensity = light;
  }
  // Seven solid tongues share a bed of fuel.
  for (let i = 0; i < 7; i++) {
    const inner = i >= 5;
    const angle = i * 2.399;
    const distance = inner ? 0.025 : 0.056;
    const height = inner ? 0.34 + 0.07 * random() : 0.20 + 0.13 * random();
    const width = inner ? 0.057 : 0.058;
    const profile = [[0, 0], [0.80, 0.006], [1.0, 0.17], [0.99, 0.30], [0.81, 0.52],
      [0.62, 0.72], [0.39, 0.89], [0.22, 0.97], [0, 1]];
    const geometry = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x * width, y * height)), 18);
    const positions = geometry.attributes.position;
    for (let j = 0; j < positions.count; j++) {
      const v = positions.getY(j) / height;
      const drift = -0.115 * v + 0.036 * Math.sin(2 * Math.PI * v + angle) * v;
      positions.setXYZ(j, positions.getX(j) + drift, positions.getY(j),
        positions.getZ(j) * 0.93 + 0.026 * Math.sin(v * 5 + angle) * v);
    }
    geometry.computeVertexNormals();
    const tongue = new THREE.Mesh(geometry, inner ? gold : orange);
    tongue.rotation.y = -angle;
    tongue.position.set(distance * Math.cos(angle), 0.148, -0.061 + distance * Math.sin(angle));
    fire.add(tongue);
  }
  return fire;
}
