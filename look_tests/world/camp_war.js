import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { build as tent } from './tent_goat_hair.js';
import { build as fire } from './campfire.js';
import { build as arms } from './weapons.js';

export const SPEC = {
  name: 'ancient campaign camp',
  role: 'ground',
  size: [27, 3.2, 27],
  source: 'TEXT: the Israelite camp before battle (1 Samuel 17:20–21). GUESS: its tents, racks and central lane.',
  by: 'codex',
};

export function build({ seed = 1 } = {}) {
  const camp = new THREE.Group();
  const grade = 0.17;
  const random = seeded(seed);
  const earth = mat('earth', { repeat: [5, 5] }).clone();
  earth.vertexColors = true;
  const earthDark = mat('earth_dark').color;
  const ground = new THREE.BoxGeometry(27, grade, 27, 52, 1, 52);
  const p = ground.attributes.position;
  const colours = [];
  const current = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const worn = 1 - THREE.MathUtils.smoothstep(Math.abs(x - 0.16 * Math.sin(z)), 1.2, 2.25);
    const variation = 0.41 - 0.29 * worn + 0.07 * Math.cos(x * 2.3) * Math.sin(z * 1.7);
    current.copy(earth.color).lerp(earthDark, variation);
    colours.push(current.r / earth.color.r, current.g / earth.color.g, current.b / earth.color.b);
  }
  ground.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  const base = new THREE.Mesh(ground, earth);
  base.position.y = grade / 2;
  camp.add(base);
  function place(name, part, x, z, yaw = 0, scale = 1) {
    part.position.set(x, grade, z);
    part.rotation.y = yaw;
    part.scale.setScalar(scale);
    part.name = name;
    camp.add(part);
  }
  place('Command tent', tent({ seed: seed + 10 }), 0.0, -8.65, 0.02, 1.16);
  for (const side of [-1, 1]) {
    for (let row = 0; row < 2; row++) {
      place('Camp tent', tent({ seed: seed + side * 11 + row }),
        side * (7.2 + 0.7 * row), 4.8 - row * 8.65,
        -side * (0.75 + 0.20 * random()), 0.83 + 0.08 * random());
    }
  }
  const rack = new THREE.Group();
  const wood = mat('olive_wood');
  for (const x of [-0.67, 0.67]) {
    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.13, 0.65, 2, 0.034), wood);
    foot.position.set(x, 0.065, 0);
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.145, 1.36, 0.15, 2, 0.024), wood);
    post.position.set(x, 0.71, 0);
    rack.add(foot, post);
  }
  const crossbar = new THREE.Mesh(new RoundedBoxGeometry(1.47, 0.12, 0.15, 2, 0.024), wood);
  crossbar.position.set(0, 1.06, 0.11);
  rack.add(crossbar);
  for (let i = 0; i < 4; i++) {
    const prop = arms({ seed: seed + i, kind: 'spear' });
    prop.position.set(-0.44 + i * 0.28, 0, -0.043);
    prop.rotation.x = 0.110;
    const bounds = new THREE.Box3().setFromObject(prop, true);
    prop.position.y = -bounds.min.y;
    rack.add(prop);
  }
  place('Resting camp spear rack', rack, 3.55, -4.95, -0.17);
  place('Campfire off the lane', fire({ seed: seed + 28 }), -3.6, 1.62, 0.60);
  camp.userData.anchor = { command: [0, grade, -6.5], lane: { x: 0, width: 2.6 } };
  camp.userData.cameras = {
    lane: { position: [0.22, 2.4, 12.2], target: [0, 1.13, -7.7], fov: 53, aspect: 9 / 16 },
  };
  return camp;
}
