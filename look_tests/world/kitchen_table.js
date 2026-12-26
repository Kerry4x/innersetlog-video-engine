import * as THREE from 'three';
import { box, CROWN, moulding, SKIRTING, turn as lathePart } from './room_parts.js';
import { enamel, hardware, roundBar as cord } from './kitchen_finish.js';
import { build as floorBoards } from './floor_boards.js';
import { build as wallTiles } from './wall_tiles.js';
import { build as cabinet } from './kitchen_cabinet.js';
import { build as sink } from './kitchen_sink.js';
import { build as cooker } from './kitchen_cooker.js';
import { build as fridge } from './fridge.js';
import { build as windowUnit } from './kitchen_window.js';
import { build as woodTable } from './kitchen_table_wood.js';
import { build as chair } from './chair_kitchen.js';

const block = (group, size, position, material, radius) => box(group, ...size, material, ...position, radius);
const lathe = (group, profile, position, material) => lathePart(group, profile, material, ...position, 32);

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

export function build({ seed = 1 } = {}) {
  const kitchen = new THREE.Group();
  const shell = mat('plaster', { repeat: [2, 1] }).clone();
  shell.bumpMap = null;
  shell.map = null;
  shell.color.multiplyScalar(0.91);
  const ceiling = mat('linen').clone();
  ceiling.emissive.copy(ceiling.color);
  ceiling.emissiveIntensity = 0.19;
  const floorY = 0.085;
  const tableY = 0.844;
  const sisterX = -0.805;
  const listenerX = 0.855;
  const tableZ = 0.29;
  const plan = 1.35;
  const wallHeight = 1.2;
  const raised = y => floorY + (y - floorY) * wallHeight;
  const roomBlock = (size, position, material, radius) => block(kitchen,
    [size[0] * plan, size[1] * wallHeight, size[2] * plan],
    [position[0] * plan, raised(position[1]), position[2] * plan], material, radius);

  kitchen.add(floorBoards({ height: floorY, seed }));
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
  const add = (piece, x, y, z) => {
    piece.position.set(x, y, z);
    kitchen.add(piece);
    return piece;
  };
  const wallFace = -2.09 * plan;
  const trim = mat('linen');
  add(windowUnit(), 0.114 * plan, raised(1.075) - 0.014, wallFace + 0.019);
  moulding(kitchen, SKIRTING, 6.31, trim, 0, floorY, wallFace + 0.002);
  moulding(kitchen, CROWN, 6.31, trim, 0, raised(2.625) - 0.130, wallFace + 0.002);
  moulding(kitchen, SKIRTING, 5.96, trim, -2.265 * plan, floorY, 0, Math.PI / 2);
  moulding(kitchen, CROWN, 5.96, trim, -2.265 * plan, raised(2.625) - 0.130, 0, Math.PI / 2);
  const surfaceY = raised(0.9555);
  // Stop the tiles below the window sill and keep the taller field at the sides.
  for (const [left, right, top] of [[-2.57, -1.12, surfaceY + 0.582],
    [-1.12, 1.43, raised(1.075) - 0.012], [1.43, 2.73, surfaceY + 0.582]]) {
    const bottom = surfaceY - 0.008;
    add(wallTiles({ width: right - left, height: top - bottom, seed }),
      (left + right) / 2, bottom, wallFace + 0.017);
  }

  const baseZ = -1.821 * plan;
  const unitH = surfaceY - floorY;
  for (const [x, width, top, drawers] of [[-2.11, 0.72, true, true], [-1.345, 0.81, true, true],
    [-0.54, 0.80, true, true], [0.355, 0.99, false, false], [1.99, 0.77, true, true]]) {
    add(cabinet({ width, height: unitH, top, drawers }), x, floorY, baseZ);
  }
  add(sink(), 0.355, surfaceY - 0.166, baseZ + 0.017);
  add(cooker({ width: 0.755, height: unitH }), 1.219, floorY, baseZ);
  add(fridge(), -1.990 * plan, floorY, -1.695 * plan);
  const wallCabinet = cabinet({ width: 0.72, height: 0.68, depth: 0.32, drawers: false });
  add(wallCabinet, 2.13, 1.80, wallFace + 0.155);
  dressKitchen(kitchen, roomBlock, raised, plan);
  finishServiceWall(kitchen, wallFace, surfaceY);

  add(woodTable({ height: tableY - floorY }), 0, floorY, tableZ);
  for (const x of [sisterX, listenerX]) {
    const seat = add(chair({ cushion: x < 0 ? '#af7c65' : '#657e76' }), x, floorY, tableZ);
    seat.rotation.y = -Math.sign(x) * Math.PI / 2;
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
  cup.position.set(listenerX - 0.05 - 0.42 * Math.sin(listenerTurn), tableY,
    tableZ + 0.42 * Math.cos(listenerTurn));
  cup.rotation.y = Math.PI * 1.29;
  kitchen.add(cup);
  const answer = scrollAnswer();
  answer.position.set(-0.1, tableY, 0.405);
  answer.rotation.y = -0.29;
  kitchen.add(answer);

  kitchen.userData.anchor = {
    tableTop: tableY, floor: floorY, lamp: lamp.position.toArray(),
    sister: { seat: [sisterX, 0.559, tableZ], facing: [1, 0, 0] },
    listener: { seat: [listenerX, 0.559, tableZ], facing: [-1, 0, 0] },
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

  const bowlX = -0.51;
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
  planter.position.set(1.94, counterTop, workZ);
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

  // Towel folded over the cooker rail, with space to pull the oven open.
  const railZ = -1.821 * plan + 0.377 + 0.059;
  const railY = 0.085 + 0.655;
  const towel = mat('wool_cream');
  box(kitchen, 0.222, 0.243, 0.023, towel, 1.106, railY - 0.112, railZ + 0.015, 0.012);
  box(kitchen, 0.222, 0.092, 0.021, towel, 1.106, railY - 0.026, railZ - 0.012, 0.009);
  box(kitchen, 0.221, 0.035, 0.049, towel, 1.106, railY + 0.002, railZ + 0.001, 0.014);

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
  roomBlock([0.159, 0.22, 0.012], [-2.08, 1.248, -1.343], drawing, 0.002);
  roomBlock([0.044, 0.037, 0.019], [-2.079, 1.351, -1.334], mat('crimson'), 0.008);
  roomBlock([0.04, 0.041, 0.017], [-1.92, 1.30, -1.340], mat('ochre'), 0.008);
}

function finishServiceWall(kitchen, wallZ, surfaceY) {
  const cream = enamel('bakelite plate', '#e8d2b1', 0.59);
  const inset = enamel('bakelite contact', '#806b53', 0.67);
  const oak = mat('olive_wood');
  const brass = hardware('small kitchen brass', '#a79574', 0.36);
  for (const x of [-1.32, 1.77]) {
    box(kitchen, 0.107, 0.091, 0.018, cream, x, surfaceY + 0.28, wallZ + 0.035, 0.0025);
    for (const dx of [-0.027, 0.027]) {
      for (const dy of [-0.009, 0.009]) box(kitchen, 0.006, 0.011, 0.004,
        inset, x + dx, surfaceY + 0.28 + dy, wallZ + 0.045, 0.001);
    }
  }
  // A small wash-up rail and round brush, tucked below the window.
  const y = surfaceY + 0.102;
  const z = wallZ + 0.142;
  for (const x of [-0.13, 0.70]) box(kitchen, 0.035, 0.041, 0.113, brass, x,
    y, wallZ + 0.082, 0.002);
  cord(kitchen, [[-0.13, y, z], [0.27, y, z], [0.70, y, z]], 0.007, brass);
  box(kitchen, 0.077, 0.041, 0.042, oak, 0.60, y + 0.019, z + 0.012, 0.005);
  box(kitchen, 0.123, 0.020, 0.023, oak, 0.50, y + 0.025, z + 0.014, 0.005);
  box(kitchen, 0.07, 0.020, 0.037, mat('linen'), 0.60, y - 0.004, z + 0.013, 0.004);
}
