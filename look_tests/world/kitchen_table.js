import * as THREE from 'three';
import { block, cord, lathe } from './grey_blockout.js';
import { mat } from './materials.js';
import { build as mug } from './mug.js';
import { build as scrollAnswer } from './scroll_answer.js';

export const SPEC = {
  name: 'Evening kitchen for Rehoboam’s modern scenes',
  role: 'ground',
  size: [6.57, 3.32, 6.06],
  source: 'GUESS: evening kitchen layout for shots 35, 38, 39 and 40.',
  by: 'codex',
};

export function build() {
  const kitchen = new THREE.Group();
  const shell = mat('plaster', { repeat: [2, 1] }).clone();
  shell.bumpMap = null;
  shell.map = null;
  const ceiling = mat('linen').clone();
  ceiling.emissive.copy(ceiling.color);
  ceiling.emissiveIntensity = 0.19;
  const floor = mat('limestone_dark', { repeat: [3, 3] });
  const cabinetry = mat('leaf_olive');
  const timber = mat('olive_wood');
  const counter = mat('ivory');
  const floorY = 0.085;
  const tableY = 0.844;
  const chairX = 0.805;
  const tableZ = 0.29;
  const plan = 1.35;
  const wallHeight = 1.2;
  const raised = y => floorY + (y - floorY) * wallHeight;
  const roomBlock = (size, position, material, radius) => block(kitchen,
    [size[0] * plan, size[1] * wallHeight, size[2] * plan],
    [position[0] * plan, raised(position[1]), position[2] * plan], material, radius);

  block(kitchen, [4.86 * plan, floorY, 4.48 * plan], [0, floorY / 2, 0], floor, 0.014);
  roomBlock([4.86, 0.10, 4.48], [0, 2.725, 0], ceiling, 0.014);
  roomBlock([0.16, 2.60, 4.46], [-2.345, 1.385, 0], shell, 0.016);
  roomBlock([0.16, 2.60, 2.27], [2.345, 1.385, -1.095], shell, 0.016);
  roomBlock([0.16, 2.60, 1.25], [2.345, 1.385, 1.609], shell, 0.016);
  roomBlock([0.16, 0.52, 0.94], [2.345, 2.425, 0.506], shell, 0.016);

  // One plaster surface, with a real opening and trim covering its reveals.
  const backWall = new THREE.Shape();
  backWall.moveTo(-2.36 * plan, floorY);
  backWall.lineTo(2.36 * plan, floorY);
  backWall.lineTo(2.36 * plan, raised(2.685));
  backWall.lineTo(-2.36 * plan, raised(2.685));
  backWall.closePath();
  const opening = new THREE.Path();
  opening.moveTo(-0.82 * plan, raised(1.075));
  opening.lineTo(-0.82 * plan, raised(2.218));
  opening.lineTo(1.05 * plan, raised(2.218));
  opening.lineTo(1.05 * plan, raised(1.075));
  opening.closePath();
  backWall.holes.push(opening);
  const plaster = new THREE.Mesh(new THREE.ExtrudeGeometry(backWall, {
    depth: 0.16 * plan, bevelEnabled: false,
  }), shell);
  plaster.position.z = -2.25 * plan;
  kitchen.add(plaster);
  roomBlock([1.89, 1.155, 0.038], [0.114, 1.646, -2.229], eveningPane(), 0.009);
  const trim = mat('linen');
  for (const x of [-0.818, 0.108, 1.049]) {
    roomBlock([0.055, 1.16, 0.093], [x, 1.645, -2.117], trim, 0.014);
  }
  for (const y of [1.082, 2.208]) roomBlock([1.90, 0.06, 0.115], [0.114, y, -2.112], trim, 0.014);

  roomBlock([3.78, 0.81, 0.55], [0, floorY + 0.405, -1.821], cabinetry, 0.041);
  roomBlock([3.91, 0.071, 0.62], [0, 0.92, -1.805], counter, 0.026);
  roomBlock([0.58, 1.98, 0.61], [-1.99, floorY + 0.99, -1.695], cabinetry, 0.043);
  roomBlock([0.565, 1.31, 0.095], [-1.99, 0.759, -1.373], cabinetry, 0.032);
  roomBlock([0.565, 0.62, 0.095], [-1.99, 1.751, -1.373], cabinetry, 0.032);
  roomBlock([0.047, 0.29, 0.06], [-1.804, 0.985, -1.304], trim, 0.021);
  roomBlock([0.047, 0.19, 0.06], [-1.804, 1.643, -1.304], trim, 0.021);
  dressKitchen(kitchen, roomBlock, raised, plan);

  block(kitchen, [1.105, 0.084, 0.91], [0, tableY - 0.042, tableZ], timber, 0.035);
  for (const x of [-0.418, 0.418]) {
    for (const z of [-0.047, 0.627]) block(kitchen, [0.102, 0.683, 0.102],
      [x, floorY + 0.3415, z], timber, 0.027);
  }

  for (const side of [-1, 1]) {
    const chair = new THREE.Group();
    chair.position.set(side * chairX, floorY, tableZ);
    chair.rotation.y = -side * Math.PI / 2;
    block(chair, [0.49, 0.074, 0.46], [0, 0.437, 0], cabinetry, 0.030);
    for (const x of [-0.17, 0.17]) {
      for (const z of [-0.153, 0.153]) {
        const rear = z < 0;
        const height = rear ? 0.854 : 0.429;
        block(chair, [0.066, height, 0.066], [x, height / 2, z], timber, 0.021);
      }
    }
    block(chair, [0.446, 0.18, 0.074], [0, 0.787, -0.153], cabinetry, 0.028);
    kitchen.add(chair);
  }

  const shadeY = raised(2.10);
  const canopy = mat('ochre').clone();
  canopy.emissive.copy(canopy.color);
  canopy.emissiveIntensity = 0.14;
  lathe(kitchen, [[0.152, 0], [0.177, 0], [0.180, 0.023], [0.166, 0.058],
    [0.106, 0.151], [0.046, 0.188], [0.013, 0.188], [0.013, 0.698], [0, 0.698],
    [0, 0.158], [0.050, 0.158], [0.102, 0.113], [0.142, 0.042], [0.152, 0]],
    [0, shadeY, tableZ], canopy);
  const diffuser = mat('ivory').clone();
  diffuser.emissive.setHex(0xffb96d);
  diffuser.emissiveIntensity = 2.4;
  lathe(kitchen, [[0, 0], [0.118, 0], [0.124, 0.012], [0.125, 0.045], [0, 0.045]],
    [0, shadeY + 0.048, tableZ], diffuser);

  const lamp = new THREE.SpotLight(0xffd59e, 20, 6, 0.78, 0.77);
  lamp.position.set(0, shadeY - 0.045, tableZ);
  lamp.target.position.set(0, tableY, tableZ);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.normalBias = 0.012;
  const bounce = new THREE.PointLight(0xffcf93, 3.5, 3, 2);
  bounce.position.set(0, shadeY - 0.06, tableZ);
  const windowFill = new THREE.SpotLight(0xa2bffc, 15, 7, 0.78, 0.9);
  windowFill.position.set(0.114 * plan, raised(1.95), -1.995 * plan);
  windowFill.target.position.set(0, 1.12, 0.45);
  kitchen.add(lamp, lamp.target, bounce, windowFill, windowFill.target);

  const cup = mug();
  const listenerTurn = Math.PI / 2 - 0.42;
  cup.position.set(chairX - 0.42 * Math.sin(listenerTurn), tableY,
    tableZ + 0.42 * Math.cos(listenerTurn));
  cup.rotation.y = Math.PI * 1.29;
  kitchen.add(cup);
  const answer = scrollAnswer();
  answer.position.set(-0.1, tableY, 0.405);
  answer.rotation.y = -0.29;
  kitchen.add(answer);

  kitchen.userData.anchor = {
    tableTop: tableY, floor: floorY, lamp: lamp.position.toArray(),
    sister: { seat: [-chairX, 0.559, tableZ], facing: [1, 0, 0] },
    listener: { seat: [chairX, 0.559, tableZ], facing: [-1, 0, 0] },
    listenerExit: [2.345 * plan, floorY, 0.506 * plan], mug: cup.position.toArray(), scroll: answer.position.toArray(),
  };
  kitchen.userData.cameras = {
    conversation: { position: [0.1, 1.485, 5.3], target: [0, 1.185, tableZ], fov: 44, aspect: 9 / 16 },
    sister: { position: [0.505, 1.70, 1.79], target: [-0.765, 1.47, tableZ], fov: 34, aspect: 9 / 16 },
    listener: { position: [-0.505, 1.70, 1.79], target: [0.765, 1.47, tableZ], fov: 34, aspect: 9 / 16 },
    empty: { position: [1.48, 1.54, 1.99], target: [-0.20, 1.19, 0.23], fov: 54, aspect: 9 / 16 },
  };
  return kitchen;
}

function paintedMaterial(base, width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'));
  const surface = mat(base).clone();
  surface.map = new THREE.CanvasTexture(canvas);
  surface.map.colorSpace = THREE.SRGBColorSpace;
  surface.bumpMap = null;
  return surface;
}

function eveningPane() {
  const pane = paintedMaterial('indigo', 512, 256, ctx => {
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
  });
  pane.color.setHex(0xc3d5f4);
  pane.emissive.setHex(0xffffff);
  pane.emissiveMap = pane.map;
  pane.emissiveIntensity = 0.58;
  return pane;
}

function dressKitchen(kitchen, roomBlock, raised, plan) {
  const counterTop = raised(0.9555);
  const workZ = -1.80 * plan;
  const kettle = new THREE.Group();
  kettle.position.set(-1.18 * plan, counterTop, workZ);
  const enamel = mat('terracotta_pale');
  const iron = mat('iron');
  lathe(kettle, [[0, 0], [0.103, 0], [0.123, 0.020], [0.127, 0.066], [0.109, 0.133],
    [0.083, 0.159], [0.076, 0.174], [0.029, 0.177], [0, 0.177]], [0, 0, 0], enamel);
  lathe(kettle, [[0, 0], [0.033, 0], [0.032, 0.016], [0.021, 0.029], [0, 0.029]],
    [0, 0.171, 0], iron);
  cord(kettle, [[-0.103, 0.09, 0], [-0.145, 0.182, 0], [-0.093, 0.244, 0],
    [0.002, 0.255, 0], [0.106, 0.210, 0], [0.112, 0.097, 0]], 0.014, iron);
  cord(kettle, [[0.092, 0.057, 0.032], [0.146, 0.078, 0.039], [0.178, 0.135, 0.050],
    [0.208, 0.157, 0.052]], 0.023, enamel);
  kitchen.add(kettle);

  const bowlX = 0.30;
  lathe(kitchen, [[0, 0], [0.118, 0], [0.161, 0.054], [0.174, 0.096],
    [0.163, 0.104], [0.151, 0.081], [0.109, 0.024], [0, 0.019]],
    [bowlX, counterTop, workZ], mat('water'));
  for (const [dx, y, dz, r, color] of [[-0.065, 0.066, 0.049, 0.047, 'ochre'],
    [0.057, 0.061, 0.060, 0.043, 'crimson'], [0.013, 0.074, -0.048, 0.051, 'terracotta']]) {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 12), mat(color));
    fruit.position.set(bowlX + dx, counterTop + y, workZ + dz);
    kitchen.add(fruit);
  }

  const planter = new THREE.Group();
  planter.position.set(1.66 * plan, counterTop, workZ);
  lathe(planter, [[0, 0], [0.069, 0], [0.078, 0.016], [0.107, 0.131],
    [0.101, 0.142], [0.090, 0.142], [0.079, 0.113], [0, 0.113]],
    [0, 0, 0], mat('terracotta'));
  for (const [x, y, z] of [[-0.15, 0.32, 0.04], [0.04, 0.40, -0.045], [0.15, 0.31, 0.08], [-0.03, 0.28, 0.105]]) {
    const tip = new THREE.Vector3(x, y, z);
    const root = tip.clone().multiplyScalar(0.42);
    root.y = 0.20;
    cord(planter, [[0, 0.104, 0], root.toArray(), tip.toArray()], 0.009, mat('leaf_dark'), 10);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat('leaf_olive'));
    leaf.position.copy(root).lerp(tip, 0.72);
    leaf.scale.set(0.047, root.distanceTo(tip) * 0.58, 0.013);
    leaf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.sub(root).normalize());
    planter.add(leaf);
  }
  kitchen.add(planter);

  roomBlock([0.61, 0.62, 0.075], [1.03, 0.465, -1.531], iron, 0.022);
  roomBlock([0.47, 0.31, 0.065], [1.03, 0.434, -1.493], mat('indigo'), 0.024);
  roomBlock([0.43, 0.047, 0.093], [1.03, 0.629, -1.467], mat('bronze'), 0.020);
  roomBlock([0.22, 0.29, 0.045], [0.986, 0.506, -1.407], mat('wool_cream'), 0.020);
  roomBlock([0.20, 0.049, 0.053], [0.986, 0.624, -1.424], mat('wool_cream'), 0.019);

  const drawing = paintedMaterial('linen', 192, 222, ctx => {
    ctx.fillStyle = '#f2deb2';
    ctx.fillRect(0, 0, 192, 222);
    ctx.lineWidth = 8;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = '#a14839';
    ctx.beginPath(); ctx.moveTo(39, 110); ctx.lineTo(91, 57); ctx.lineTo(147, 109); ctx.stroke();
    ctx.strokeStyle = '#4d698f';
    ctx.strokeRect(52, 112, 82, 65);
    ctx.strokeStyle = '#6b8647';
    ctx.beginPath(); ctx.moveTo(36, 193); ctx.quadraticCurveTo(84, 176, 155, 193); ctx.stroke();
    ctx.fillStyle = '#ce8d36';
    ctx.beginPath(); ctx.arc(151, 44, 15, 0, 2 * Math.PI); ctx.fill();
  });
  roomBlock([0.159, 0.22, 0.012], [-2.08, 1.248, -1.319], drawing, 0.002);
  roomBlock([0.044, 0.037, 0.019], [-2.079, 1.351, -1.31], mat('crimson'), 0.008);
  roomBlock([0.04, 0.041, 0.017], [-1.92, 1.30, -1.315], mat('ochre'), 0.008);
}
