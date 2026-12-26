import * as THREE from 'three';
import { box, turn } from './room_parts.js';
import { mat } from './materials.js';
import { timber } from './kitchen_finish.js';

export const SPEC = {
  name: 'Backless cedar stool with a sewn wool cushion', role: 'stands on', size: [0.50, 0.54, 0.50],
  source: 'GUESS: low, backless seating for the private discussion in 1 Kings 12:8–11.', by: 'codex',
};

export function build({ height = 0.54, textile = 'crimson', rotation = 0 } = {}) {
  const stool = new THREE.Group();
  const wood = timber('stool cedar', '#8e4d2b', 0.62);
  const trim = mat('bronze');
  const wool = mat(textile);
  const piping = mat('rope');
  const seatBase = height - 0.068;
  const ends = [];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2 + rotation;
    const vector = r => new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
    const foot = vector(0.176);
    foot.y = 0.002;
    const join = vector(0.137);
    join.y = seatBase - 0.030;
    const direction = join.clone().sub(foot);
    const h = direction.length();
    const leg = turn(stool, [[0, 0], [0.025, 0], [0.028, 0.014], [0.035, h - 0.035],
      [0.040, h], [0, h]], wood, ...foot.toArray(), 20);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    leg.updateMatrix();
    leg.geometry.applyMatrix4(leg.matrix);
    leg.position.set(0, 0, 0);
    leg.quaternion.identity();
    leg.geometry.computeBoundingBox();
    const brace = foot.clone().lerp(join, 0.44);
    ends.push(brace);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 7), trim);
    pin.position.copy(brace).addScaledVector(vector(1), 0.026);
    stool.add(pin);
  }
  for (const [i, a] of ends.entries()) {
    const b = ends[(i + 1) % ends.length];
    const centre = a.clone().add(b).multiplyScalar(0.5);
    const angle = Math.atan2(b.z - a.z, b.x - a.x);
    box(stool, a.distanceTo(b), 0.026, 0.031, wood, ...centre.toArray(), 0.004, -angle);
  }
  turn(stool, [[0, 0], [0.168, 0], [0.199, 0.014], [0.225, 0.044],
    [0.219, 0.065], [0.199, 0.072], [0, 0.072]], wood, 0, seatBase - 0.072, 0, 52);
  turn(stool, [[0, 0], [0.194, 0], [0.228, 0.008], [0.243, 0.032], [0.227, 0.054],
    [0.175, 0.067], [0, 0.068]], wool, 0, seatBase, 0, 62);
  const welt = new THREE.Mesh(new THREE.TorusGeometry(0.233, 0.0048, 8, 56), piping);
  welt.rotation.x = Math.PI / 2;
  welt.position.y = seatBase + 0.022;
  stool.add(welt);
  return stool;
}
