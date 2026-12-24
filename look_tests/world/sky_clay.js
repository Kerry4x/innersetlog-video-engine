import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Clay sky cloud backdrop',
  role: 'stands on',
  size: [152, 46, 36],
  source: 'GUESS: soft layered handmade clay clouds behind Mount Gerizim and Mount Ebal for the Shechem walk-out and exterior shots; moods for morning, noon, evening and storm.',
  by: 'antigravity',
};

// Colour palettes stay restrained so the clouds never compete with the stone gate.
// Undersides sit close to the sky/fog hue rather than dark brown so clouds feel airy.
const MOODS = {
  morning: {
    base: 'ivory',
    top: '#fff9ef',
    sun: '#ffebd0',
    shade: '#e2d7cc',
    bottom: '#d0c8c4',
    loft: 0.94,
  },
  noon: {
    base: 'linen',
    top: '#ffffff',
    sun: '#fffbf2',
    shade: '#dde4ec',
    bottom: '#c9d3df',
    loft: 1.0,
  },
  evening: {
    base: 'wool_cream',
    top: '#fff3da',
    sun: '#ffda9f',
    shade: '#e9c89d',
    bottom: '#d8b087',
    loft: 0.98,
  },
  storm: {
    base: 'limestone_dark',
    top: '#c4cad4',
    sun: '#aab2be',
    shade: '#7c8594',
    bottom: '#5e6675',
    loft: 1.16,
  },
};

/**
 * Builds one soft rounded clay puff from a closed sphere with gentle hand-patted
 * flattening on the underside (never a pinched point or hard edge).
 */
function makePuff({ rx, ry, rz, seed, mood, material, cx = 0, cy = 0, cz = 0 }) {
  const random = seeded(seed);
  const geo = new THREE.SphereGeometry(1, 28, 20);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cTop = new THREE.Color(mood.top);
  const cSun = new THREE.Color(mood.sun);
  const cShade = new THREE.Color(mood.shade);
  const cBottom = new THREE.Color(mood.bottom);
  const cTmp = new THREE.Color();
  const baseCol = material.color;

  const pA = random() * Math.PI * 2;
  const pB = random() * Math.PI * 2;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    // Gently flatten the underside (still fully rounded, soft clay cushion feel)
    const ySoft = uy >= 0 ? uy : -Math.pow(-uy, 1.18) * 0.56;
    const pat =
      0.032 * Math.sin(ux * 3.8 + pA) * Math.cos(uz * 3.1 + pB) +
      0.018 * Math.sin(uy * 4.5 - pA);

    pos.setXYZ(
      i,
      cx + (ux + pat * 0.6) * rx,
      cy + (ySoft + pat) * ry,
      cz + (uz + pat * 0.6) * rz
    );

    // Soft vertical + directional evening sun shading (+X/+Z/+Y catches warm rim)
    const up = THREE.MathUtils.clamp((uy + 0.72) / 1.72, 0, 1);
    const sunSide = THREE.MathUtils.clamp(0.45 + ux * 0.42 + uz * 0.25 + uy * 0.25, 0, 1);
    cTmp.copy(cBottom).lerp(cShade, THREE.MathUtils.smoothstep(up, 0.0, 0.45));
    cTmp.lerp(cTop, THREE.MathUtils.smoothstep(up, 0.35, 0.96));
    cTmp.lerp(cSun, THREE.MathUtils.smoothstep(sunSide, 0.46, 0.95) * 0.52);

    colors[i * 3] = cTmp.r / Math.max(0.05, baseCol.r);
    colors[i * 3 + 1] = cTmp.g / Math.max(0.05, baseCol.g);
    colors[i * 3 + 2] = cTmp.b / Math.max(0.05, baseCol.b);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

/**
 * Assembles one long, billowing handmade clay cloud bank out of 3 scales of
 * softly overlapping rounded puffs (big anchor dome, mid flanking lobes, small
 * calm ends). Ends stay pillowy and rounded rather than tapering to points.
 */
function buildCloudBank({ name, lobes, seed, mood, material, x, y, z, yaw = 0 }) {
  const bank = new THREE.Group();
  bank.name = name;
  for (let i = 0; i < lobes.length; i++) {
    const L = lobes[i];
    const puff = makePuff({
      cx: L.x,
      cy: L.y * mood.loft,
      cz: L.z || 0,
      rx: L.rx,
      ry: L.ry * mood.loft,
      rz: L.rz,
      seed: seed * 131 + i * 19 + 7,
      mood,
      material,
    });
    puff.name = `${name} puff ${i + 1}`;
    bank.add(puff);
  }
  bank.position.set(x, y, z);
  bank.rotation.y = yaw;
  return bank;
}

export function build({ seed = 1, time = 'evening' } = {}) {
  const moodKey = MOODS[time] ? time : 'evening';
  const mood = MOODS[moodKey];
  const random = seeded(seed + moodKey.length * 37);
  const group = new THREE.Group();
  group.name = `Clay sky (${moodKey})`;

  const cloudMat = mat(mood.base).clone();
  cloudMat.vertexColors = true;
  cloudMat.roughness = 0.98;

  // Four few, large asymmetrical banks spaced across both depth and height:
  // keeps the center right above the gate calm and fills the upper third cleanly
  // in both 9:16 portrait and 16:9 widescreen without crowding the towers.
  const defs = [
    {
      name: 'Cloud bank west low',
      x: -29 + (random() - 0.5) * 3.0,
      y: 12.0 + (random() - 0.5) * 1.2,
      z: 6.0,
      yaw: 0.05,
      lobes: [
        { x: -19, y: -0.4, rx: 10.5, ry: 3.4, rz: 5.5, z: -0.6 },
        { x: -8.5, y: 0.8, rx: 12.0, ry: 4.8, rz: 6.6, z: 0.2 },
        { x: 2.0, y: 2.2, rx: 13.5, ry: 5.9, rz: 7.4, z: 0.5 },
        { x: 13.0, y: 0.6, rx: 10.8, ry: 4.3, rz: 6.0, z: -0.2 },
        { x: 21.5, y: -0.6, rx: 8.2, ry: 2.9, rz: 4.8, z: -0.8 },
      ],
    },
    {
      name: 'Cloud bank east mid',
      x: 28 + (random() - 0.5) * 3.0,
      y: 26.5 + (random() - 0.5) * 1.4,
      z: -3.5,
      yaw: -0.06,
      lobes: [
        { x: -20, y: -0.6, rx: 9.0, ry: 3.2, rz: 5.2, z: -0.5 },
        { x: -9.5, y: 1.4, rx: 13.0, ry: 5.6, rz: 7.0, z: 0.4 },
        { x: 2.5, y: 2.8, rx: 15.0, ry: 6.6, rz: 8.0, z: 0.6 },
        { x: 14.5, y: 1.2, rx: 12.0, ry: 5.2, rz: 6.5, z: 0.1 },
        { x: 24.5, y: -0.4, rx: 9.2, ry: 3.4, rz: 5.0, z: -0.6 },
      ],
    },
    {
      name: 'Cloud bank west high',
      x: -16 + (random() - 0.5) * 3.0,
      y: 41.5 + (random() - 0.5) * 1.2,
      z: -12.0,
      yaw: 0.03,
      lobes: [
        { x: -16, y: -0.5, rx: 8.5, ry: 2.9, rz: 4.8, z: -0.4 },
        { x: -6.5, y: 0.9, rx: 11.2, ry: 4.5, rz: 6.0, z: 0.2 },
        { x: 3.5, y: 1.4, rx: 11.8, ry: 4.8, rz: 6.2, z: 0.4 },
        { x: 13.5, y: -0.3, rx: 8.4, ry: 3.0, rz: 4.8, z: -0.3 },
      ],
    },
    {
      name: 'Cloud drift far right',
      x: 44 + (random() - 0.5) * 2.5,
      y: 6.8 + (random() - 0.5) * 1.0,
      z: -14.0,
      yaw: -0.04,
      lobes: [
        { x: -11, y: -0.3, rx: 7.5, ry: 2.6, rz: 4.2, z: -0.3 },
        { x: -2, y: 0.7, rx: 10.2, ry: 3.9, rz: 5.2, z: 0.2 },
        { x: 8, y: 0.2, rx: 8.8, ry: 3.2, rz: 4.6, z: -0.1 },
      ],
    },
  ];

  const banks = [];
  for (let i = 0; i < defs.length; i++) {
    const b = buildCloudBank({ ...defs[i], seed: seed * 53 + i * 29 + 1, mood, material: cloudMat });
    group.add(b);
    banks.push(b);
  }

  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  for (const b of banks) b.position.y -= box.min.y;

  group.userData.mount = { x: 0, y: 31, z: -122 };
  group.userData.time = moodKey;
  return group;
}
