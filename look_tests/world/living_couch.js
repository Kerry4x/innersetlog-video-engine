import * as THREE from 'three';
import { box, turn } from './room_parts.js';
import { enamel, roundBar, timber } from './kitchen_finish.js';

export const SPEC = {
  name: 'Two-seat living-room couch', role: 'stands on', size: [2.09, 0.70, 0.68],
  source: 'GUESS: a well-kept secondhand couch in the modern apartment.', by: 'codex',
};

export function build() {
  const couch = new THREE.Group();
  const wood = timber('sofa oak frame', '#776047', 0.51);
  const cloth = enamel('sofa slate wool', '#596873', 0.89, { sheen: 0.37 });
  const body = enamel('sofa dark ticking', '#485662', 0.83, { sheen: 0.28 });
  const seam = enamel('sofa piping', '#667a80', 0.89, { sheen: 0.34 });
  const linen = enamel('throw linen', '#ada388', 0.96, { sheen: 0.24 });
  const selvedge = enamel('woven hem', '#746b5f', 0.91);

  // Centre, left and right seat cushions occupy indices 4 through 6 for buildApt's seat gauge.
  box(couch, 1.91, 0.092, 0.650, body, 0, 0.169, -0.137, 0.028);
  box(couch, 1.89, 0.448, 0.135, body, 0, 0.386, -0.390, 0.027);
  for (const x of [-0.893, 0.893]) {
    box(couch, 0.197, 0.365, 0.651, cloth, x, 0.293, -0.153, 0.046);
  }
  for (const x of [-0.525, 0, 0.525]) {
    const seat = box(couch, 0.517, 0.106, 0.580, cloth, x, 0.247, -0.090, 0.038);
    seat.name = 'Seat cushion';
    seat.userData.contact = 'seat';
  }
  for (const x of [-0.525, 0, 0.525]) {
    welt(couch, x, 0.239, -0.090, 0.512, 0.570, 0.05, seam);
    const back = box(couch, 0.511, 0.401, 0.150, cloth, x, 0.498, -0.310, 0.043);
    back.rotation.x = -0.051;
    for (const dx of [-0.220, 0.220]) roundBar(couch, [[x + dx, 0.322, -0.247],
      [x + dx * 1.06, 0.51, -0.236], [x + dx, 0.669, -0.238]], 0.0038, seam);
  }
  box(couch, 1.818, 0.070, 0.567, wood, 0, 0.103, -0.148, 0.007);
  for (const x of [-0.812, 0.812]) for (const z of [-0.354, 0.103]) {
    turn(couch, [[0, 0], [0.026, 0], [0.028, 0.008], [0.036, 0.085], [0, 0.085]],
      wood, x, 0, z, 20);
  }

  // One folded throw turns over the right arm and hangs clear of the seat.
  const throwShape = new THREE.BoxGeometry(0.310, 0.017, 0.403, 30, 1, 14);
  const p = throwShape.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i);
    const z = p.getZ(i);
    const hanging = THREE.MathUtils.smoothstep(u, 0.054, 0.155);
    p.setXYZ(i, 0.940 + u,
      0.485 + p.getY(i) - 0.272 * hanging, -0.055 + z + 0.009 * hanging * Math.sin(z * 78));
  }
  throwShape.computeVertexNormals();
  couch.add(new THREE.Mesh(throwShape, linen));
  for (const x of [0.813, 0.833]) {
    roundBar(couch, [[x, 0.494, -0.247], [x + 0.002, 0.494, -0.05],
      [x, 0.494, 0.139]], 0.0028, selvedge);
  }
  return couch;
}

function welt(couch, x, y, z, w, d, r, material) {
  const path = new THREE.Path();
  path.moveTo(-w / 2 + r, -d / 2);
  path.lineTo(w / 2 - r, -d / 2);
  path.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  path.lineTo(w / 2, d / 2 - r);
  path.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  path.lineTo(-w / 2 + r, d / 2);
  path.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  path.lineTo(-w / 2, -d / 2 + r);
  path.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  const points = path.getPoints(6).slice(0, -1);
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(x + p.x, y, z + p.y)), true, 'centripetal');
  couch.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.0045, 8, true), material));
}
