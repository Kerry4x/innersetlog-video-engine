import * as THREE from 'three';
import { box } from './room_parts.js';
import { enamel, hardware, roundBar } from './kitchen_finish.js';

export const SPEC = {
  name: 'Kitchen sash window at blue hour', role: 'stands on', size: [2.65, 1.44, 0.34],
  source: 'GUESS: sash window with a short cloth valance, looking onto the neighbouring houses.', by: 'codex',
};

export function build({ width = 2.55, height = 1.38 } = {}) {
  const win = new THREE.Group();
  const frame = enamel('painted window casing', '#e9d8b9', 0.47);
  const sash = enamel('window sash', '#bfb49c', 0.40);
  const cloth = enamel('cotton valance', '#d0a68d', 0.85, { sheen: 0.3 });
  const brass = hardware('window latch brass', '#a58a61', 0.29);
  const pane = eveningPane();
  for (const x of [-1, 1]) {
    const centre = x * width / 4;
    box(win, width / 2 - 0.044, height - 0.068, 0.024, pane[x > 0 ? 1 : 0], centre, height / 2, -0.075, 0.001);
    for (const dx of [-1, 1]) box(win, 0.025, height - 0.049, 0.047, sash,
      centre + dx * (width / 4 - 0.016), height / 2, -0.038, 0.0025);
    for (const y of [0.038, height - 0.034]) box(win, width / 2 - 0.040, 0.026, 0.048,
      sash, centre, y, -0.039, 0.0025);
    box(win, 0.035, height - 0.031, 0.062, frame, x * width / 2, height / 2, -0.011, 0.003);
  }
  box(win, width + 0.12, 0.041, 0.183, frame, 0, 0.0205, 0.004, 0.003);
  box(win, width + 0.066, 0.043, 0.074, frame, 0, height - 0.010, 0.002, 0.003);
  box(win, 0.038, 0.105, 0.018, brass, 0.022, height * 0.42, -0.006, 0.0018);
  roundBar(win, [[0.027, height * 0.42, -0.007], [0.032, height * 0.42, 0.026],
    [0.089, height * 0.42, 0.027]], 0.007, brass);

  // A narrow valance folds around its rod; both faces and hems have thickness.
  const rodY = height - 0.010;
  const rodZ = 0.060;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, width + 0.010, 16), brass);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, rodY, rodZ);
  win.add(rod);
  for (const x of [-width / 2, width / 2]) box(win, 0.027, 0.038, 0.063, brass, x, rodY, 0.032, 0.002);
  const curtain = new THREE.BoxGeometry(width - 0.03, 0.168, 0.018, 68, 5, 1);
  const p = curtain.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const down = (0.084 - p.getY(i)) / 0.168;
    const fold = Math.cos(x * 54);
    p.setXYZ(i, x, p.getY(i) - 0.012 * down * fold,
      p.getZ(i) + 0.018 * fold * down);
  }
  curtain.computeVertexNormals();
  const valance = new THREE.Mesh(curtain, cloth);
  valance.position.set(0, rodY - 0.082, rodZ);
  win.add(valance);
  return win;
}

function eveningPane() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#243f73');
  sky.addColorStop(1, '#798caf');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 256);
  ctx.filter = 'blur(5px)';
  for (const [x, y, w, h] of [[14, 142, 111, 115], [139, 177, 91, 83], [310, 151, 135, 109], [457, 110, 80, 150]]) {
    ctx.fillStyle = '#354365';
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 9, y + 6);
    ctx.lineTo(x + w * 0.48, y - 33);
    ctx.lineTo(x + w + 9, y + 6);
    ctx.fill();
  }
  ctx.fillStyle = '#f2be78';
  for (const [x, y] of [[40, 174], [77, 171], [180, 205], [341, 187], [388, 185], [482, 141]]) {
    ctx.fillRect(x, y, 15, 22);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.repeat.x = 0.5;
  const left = enamel('blue hour glass', '#c3d5f4', 0.62, {
    map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.58, specularIntensity: 0.02,
  });
  const rightMap = map.clone();
  rightMap.offset.x = 0.5;
  const right = left.clone();
  right.map = right.emissiveMap = rightMap;
  return [left, right];
}
