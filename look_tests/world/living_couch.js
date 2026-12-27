import * as THREE from 'three';
import { box, turn } from './room_parts.js';
import { enamel, roundBar, timber } from './kitchen_finish.js';

export const SPEC = {
  name: 'Three-seat living-room couch, measured on the man (L122)', role: 'stands on', size: [2.78, 1.05, 0.84],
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
  box(couch, 2.52, 0.125, 0.770, body, 0, 0.228, -0.185, 0.028);
  box(couch, 2.50, 0.735, 0.150, body, 0, 0.610, -0.505, 0.030);
  for (const x of [-1.215, 1.215]) {
    box(couch, 0.240, 0.510, 0.780, cloth, x, 0.395, -0.190, 0.052);
  }
  for (const x of [-0.727, 0, 0.727]) {
    const seat = box(couch, 0.719, 0.140, 0.600, cloth, x, 0.330, -0.090, 0.044);
    seat.name = 'Seat cushion';
    seat.userData.contact = 'seat';
  }
  for (const x of [-0.727, 0, 0.727]) {
    welt(couch, x, 0.322, -0.090, 0.714, 0.592, 0.055, seam);
    const back = box(couch, 0.711, 0.640, 0.190, cloth, x, 0.722, -0.336, 0.056);
    back.rotation.x = -0.051;
    for (const dx of [-0.306, 0.306]) roundBar(couch, [[x + dx, 0.440, -0.2585],
      [x + dx * 1.03, 0.73, -0.2415], [x + dx, 0.985, -0.2335]], 0.0040, seam);
  }
  box(couch, 2.42, 0.078, 0.680, wood, 0, 0.130, -0.190, 0.007);
  for (const x of [-1.10, 1.10]) for (const z of [-0.460, 0.085]) {
    turn(couch, [[0, 0], [0.026, 0], [0.028, 0.008], [0.038, 0.096], [0, 0.096]],
      wood, x, 0, z, 20);
  }

  // One folded throw turns over the right arm and hangs clear of the seat.
  const throwShape = new THREE.BoxGeometry(0.310, 0.017, 0.403, 30, 1, 14);
  const p = throwShape.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i);
    const z = p.getZ(i);
    const hanging = THREE.MathUtils.smoothstep(u, 0.054, 0.155);
    p.setXYZ(i, 1.262 + u,
      0.660 + p.getY(i) - 0.330 * hanging, -0.090 + z + 0.009 * hanging * Math.sin(z * 78));
  }
  throwShape.computeVertexNormals();
  couch.add(new THREE.Mesh(throwShape, linen));
  for (const x of [1.135, 1.155]) {
    roundBar(couch, [[x, 0.669, -0.282], [x + 0.002, 0.669, -0.085],
      [x, 0.669, 0.104]], 0.0028, selvedge);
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
