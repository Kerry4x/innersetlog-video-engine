// Outside the Palace at Shechem (Phase 1: Palace Front, Covered Cedar Porch, Three Broad Steps,
// Lit 18 m Hall Interior visible down the red runner to the throne, and Gathering Square Ground).
// Drop-in replacement for world/shechem.js in look_tests/film_shechem.html.
// Fixed measures (1 = 1 metre, matching world/hall.js with bays: 6, palace: true):
//   - Hall: 10 m wide x 18 m long (6 bays), main entrance at z = 0.0: 2.9 m wide x 3.3 m high
//   - Raised royal plinth: +0.50 m above square groundY (0.16 m); 3 broad rounded steps down 0.50 m
//   - Style: thick, rounded, few big shapes, warm light stone, daylight blue sky, zero black doorway.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat } from './materials.js';
import { build as buildHall } from './hall.js';
import { build as pillar } from './pillar_cedar.js';
import { build as beam } from './beam_cedar.js';
import { build as wallBay } from './wall_bay.js';
import { build as clearing } from './ground_open.js';

export const SPEC = {
  name: 'Outside the Palace at Shechem (Phase 1: palace front, porch, steps, lit hall)',
  role: 'ground',
  size: [150, 31, 220],
  source: 'world/hall.js (palace: true, 6 bays = 18 m) + production/rehoboam/WORLD.md + Kerry-approved floor plan (36_outside_floor_plan.png).',
  by: 'antigravity',
};

const GROUND_Y = 0.16;
const PLINTH_H = 0.50; // 3 broad steps down 0.50 m to square GROUND_Y

function rbox(w, h, d, material, r = 0.04) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function makePlain() {
  const shape = new THREE.Shape();
  shape.moveTo(-75, -110); shape.lineTo(75, -110); shape.lineTo(75, 110); shape.lineTo(-75, 110); shape.closePath();
  const inner = new THREE.Path();
  // Note: rotateX(-PI/2) maps shape +Y -> world -Z, so world z in [-10..+30] is shape y in [-30..+10]!
  inner.moveTo(-20, -30); inner.lineTo(-20, 10); inner.lineTo(20, 10); inner.lineTo(20, -30); inner.closePath();
  shape.holes.push(inner);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: GROUND_Y, bevelEnabled: false });
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 8, 0.5 + p.getY(i) / 8);
  geo.rotateX(-Math.PI / 2);
  const material = mat('earth').clone();
  material.color.lerp(mat('earth_dark').color, 0.35);
  const m = new THREE.Mesh(geo, material);
  m.name = 'Plain around Shechem';
  m.receiveShadow = true;
  return m;
}

function buildWoolRunner(len = 15.2) {
  const g = new THREE.Group();
  g.name = 'Hall wool runner';
  const red = new THREE.MeshPhysicalMaterial({ color: '#9c2c24', roughness: 0.94 });
  const gold = new THREE.MeshPhysicalMaterial({ color: '#d4a644', roughness: 0.85 });
  const blue = new THREE.MeshPhysicalMaterial({ color: '#2b476b', roughness: 0.90 });

  const base = rbox(2.15, 0.032, len, gold, 0.012);
  base.position.y = 0.016;
  g.add(base);
  const field = rbox(1.92, 0.036, len - 0.24, red, 0.010);
  field.position.y = 0.018;
  g.add(field);

  const count = Math.floor(len / 1.5);
  for (let i = 0; i < count; i++) {
    const z = -len / 2 + 1.0 + i * 1.45;
    const dia = rbox(0.54, 0.042, 0.54, blue, 0.012);
    dia.rotation.y = Math.PI / 4;
    dia.position.set(0, 0.021, z);
    g.add(dia);
    const core = rbox(0.24, 0.046, 0.24, gold, 0.008);
    core.rotation.y = Math.PI / 4;
    core.position.set(0, 0.023, z);
    g.add(core);
  }
  return g;
}

export function build({ seed = 1 } = {}) {
  const place = new THREE.Group();
  place.name = 'Outside the Palace at Shechem';

  const mAshlar = mat('ashlar');
  const mLime   = mat('limestone');
  const mLimeDk = mat('limestone_dark');
  const mCedar  = mat('cedar');
  const mCedarD = mat('cedar_dark');
  const mPlast  = mat('plaster');
  const mBronze = mat('bronze');

  const topY = GROUND_Y + PLINTH_H; // 0.66 m = palace floor & porch landing height

  // =========================================================================
  // 1. REAL 6-BAY (18 m) RECEPTION HALL (world/hall.js, palace: true)
  //    Front entrance (2.9 m wide x 3.3 m high) sits cleanly at z = 0.00!
  // =========================================================================
  const hall = buildHall({ bays: 6, width: 10, aisle: 2.5, h: 4.6, rich: false, nSteps: 2, roof: true, palace: true, seed });
  // hall.userData.door.z = len/2 + 0.23 = 9.23, floor FL = 0.14
  const hallZ = -hall.userData.door.z; // -9.23 -> puts main entrance at z = 0.00!
  hall.position.set(0, topY - hall.userData.anchor.floor, hallZ);
  place.add(hall);

  // Red wool runner extending from the entrance back toward the throne so looking inside reads immediately!
  const runner = buildWoolRunner(13.8);
  runner.position.set(0, topY + 0.002, -7.2);
  place.add(runner);

  // Warm interior lights inside the hall so the doorway is NEVER a black hole — you see down the red rug to the lit throne!
  const lMid = new THREE.PointLight('#ffdca8', 22, 18, 1.4);
  lMid.position.set(0, topY + 3.6, -5.6);
  const lThrone = new THREE.PointLight('#ffd28e', 34, 20, 1.3);
  lThrone.position.set(0, topY + 3.8, -14.8);
  const lEntry = new THREE.PointLight('#ffe8c4', 12, 14, 1.5);
  lEntry.position.set(0, topY + 3.1, -3.4);
  place.add(lMid, lThrone, lEntry);

  // =========================================================================
  // 2. RAISED PALACE PLINTH & FLANKING ROYAL WINGS (24.4 m wide total facade!)
  // =========================================================================
  // Thick rounded ashlar plinth base beneath hall + flanking wings + porch landing (z = -18.6 .. +2.15)
  const plinth = rbox(24.8, PLINTH_H + 0.06, 20.8, mLime, 0.06);
  plinth.position.set(0, GROUND_Y + (PLINTH_H - 0.06) / 2, -8.25);
  place.add(plinth);

  // Dressed stone slabs across the front porch landing (z = 0.0 .. +2.15, x = -5.4 .. +5.4)
  for (let ix = 0; ix < 8; ix++) {
    for (let iz = 0; iz < 2; iz++) {
      const slab = rbox(1.30, 0.08, 1.02, (ix + iz) % 2 === 0 ? mAshlar : mLime, 0.025);
      slab.position.set(-4.55 + ix * 1.30, topY - 0.03, 0.56 + iz * 1.04);
      place.add(slab);
    }
  }

  // Thick rounded exterior dressed limestone facade skin flanking the 2.9x3.3 m doorway (hides indoor wainscot outside!)
  const fH = 5.45;
  const dw = 2.9, dh = 3.3;
  const cheekW = 3.85;
  for (const s of [-1, 1]) {
    // Warm plastered upper stone wall + thick rounded ashlar lower dado courses
    const extUpper = rbox(cheekW, fH - 1.50, 0.34, mPlast, 0.05);
    extUpper.position.set(s * (dw / 2 + cheekW / 2 + 0.08), topY + 1.50 + (fH - 1.50) / 2, 0.24);
    place.add(extUpper);
    const extDado = rbox(cheekW + 0.06, 1.50, 0.40, mAshlar, 0.05);
    extDado.position.set(s * (dw / 2 + cheekW / 2 + 0.08), topY + 0.75, 0.26);
    place.add(extDado);
    const extCap = rbox(cheekW + 0.12, 0.16, 0.48, mLime, 0.035);
    extCap.position.set(s * (dw / 2 + cheekW / 2 + 0.08), topY + 1.52, 0.28);
    place.add(extCap);
    // Exterior cedar portal jamb
    const jamb = rbox(0.42, dh + 0.08, 0.48, mCedar, 0.05);
    jamb.position.set(s * (dw / 2 + 0.16), topY + dh / 2, 0.32);
    place.add(jamb);
  }
  const lintel = rbox(dw + 0.96, 0.46, 0.54, mCedar, 0.05);
  lintel.position.set(0, topY + dh + 0.22, 0.34);
  place.add(lintel);
  const bronzeStrip = rbox(dw + 1.12, 0.14, 0.60, mBronze, 0.03);
  bronzeStrip.position.set(0, topY + dh + 0.48, 0.34);
  place.add(bronzeStrip);

  // Heavy rounded stone parapet cornice crowning the central hall facade
  const hallCornice = rbox(11.3, 0.44, 1.15, mAshlar, 0.06);
  hallCornice.position.set(0, topY + fH + 0.15, 0.15);
  place.add(hallCornice);
  const hallBand = rbox(11.0, 0.24, 0.80, mCedarD, 0.04);
  hallBand.position.set(0, topY + fH - 0.18, 0.28);
  place.add(hallBand);

  // Two flanking royal wings (7.0 m wide x 4.45 m tall each, slightly recessed at z = -0.35 so the central hall projects!)
  for (const s of [-1, 1]) {
    const wx = s * 8.7;
    const wing = rbox(7.1, 4.45, 12.6, mPlast, 0.08);
    wing.position.set(wx, topY + 2.225, -6.65);
    place.add(wing);

    const dado = rbox(7.18, 1.45, 0.36, mAshlar, 0.05);
    dado.position.set(wx, topY + 0.725, -0.32);
    place.add(dado);
    const dadoCap = rbox(7.26, 0.18, 0.46, mLime, 0.04);
    dadoCap.position.set(wx, topY + 1.50, -0.30);
    place.add(dadoCap);

    for (const dx of [-1.75, +1.75]) {
      const winX = wx + dx;
      const sill = rbox(1.18, 0.16, 0.36, mCedar, 0.03);
      sill.position.set(winX, topY + 2.38, -0.28);
      place.add(sill);
      const wLint = rbox(1.26, 0.20, 0.38, mCedar, 0.04);
      wLint.position.set(winX, topY + 3.48, -0.28);
      place.add(wLint);
      const recess = rbox(0.92, 0.96, 0.18, mCedarD, 0.02);
      recess.position.set(winX, topY + 2.93, -0.32);
      place.add(recess);
      const mull = rbox(0.12, 0.96, 0.22, mCedar, 0.02);
      mull.position.set(winX, topY + 2.93, -0.28);
      place.add(mull);
    }

    const wCorn = rbox(7.4, 0.38, 13.0, mAshlar, 0.06);
    wCorn.position.set(wx, topY + 4.62, -6.65);
    place.add(wCorn);
    const wFascia = rbox(7.28, 0.20, 0.50, mCedar, 0.04);
    wFascia.position.set(wx, topY + 4.32, -0.30);
    place.add(wFascia);

    const bWall = rbox(4.6, 2.15, 0.82, mLime, 0.06);
    bWall.position.set(s * 14.5, GROUND_Y + 1.075, -0.35);
    place.add(bWall);
    const bCap = rbox(4.8, 0.22, 0.96, mAshlar, 0.05);
    bCap.position.set(s * 14.5, GROUND_Y + 2.22, -0.35);
    place.add(bCap);
    const bPier = rbox(1.15, 2.75, 1.15, mAshlar, 0.06);
    bPier.position.set(s * 16.5, GROUND_Y + 1.375, -0.35);
    place.add(bPier);
  }

  // =========================================================================
  // 3. COVERED 4-COLUMN CEDAR PORCH (same proto-Aeolic pillars & beams as hall!)
  // =========================================================================
  const porchZ = 1.92;
  const porchH = 3.85;
  for (const cx of [-4.25, -1.95, 1.95, 4.25]) {
    const pad = rbox(0.86, 0.16, 0.86, mAshlar, 0.04);
    pad.position.set(cx, topY + 0.08, porchZ);
    place.add(pad);
    // Exact height so volute capital kisses the cedar architrave beam flush (zero gap!)
    const p = pillar({ h: porchH + 0.04, gold: false });
    p.position.set(cx, topY + 0.14, porchZ);
    place.add(p);
  }
  const mainBeam = beam({ l: 9.8, h: 0.42, d: 0.56 });
  mainBeam.position.set(0, topY + porchH + 0.18, porchZ);
  place.add(mainBeam);

  // Cross cedar rafters connecting the porch beam back into the palace front wall
  for (let i = 0; i < 7; i++) {
    const rx = -4.2 + i * 1.4;
    const rafter = rbox(0.24, 0.26, 2.55, mCedar, 0.04);
    rafter.position.set(rx, topY + porchH + 0.34, 1.05);
    place.add(rafter);
  }
  // Thick rounded stone & cedar porch roof slab (generous shade, clean silhouette)
  const porchRoof = rbox(10.2, 0.36, 2.65, mAshlar, 0.06);
  porchRoof.position.set(0, topY + porchH + 0.60, 1.10);
  place.add(porchRoof);
  const porchRim = rbox(10.35, 0.14, 2.75, mCedarD, 0.04);
  porchRim.position.set(0, topY + porchH + 0.44, 1.10);
  place.add(porchRim);

  // =========================================================================
  // 4. THREE BROAD ROUNDED STONE STEPS DOWN 0.50 m (z = +2.15 .. +3.95)
  // =========================================================================
  const stepSpecs = [
    { w: 9.4,  h: PLINTH_H,         z: 2.45, d: 0.62, blocks: 9 }, // top step extension
    { w: 10.2, h: PLINTH_H * 0.667, z: 3.05, d: 0.62, blocks: 10 }, // middle step
    { w: 11.0, h: PLINTH_H * 0.333, z: 3.65, d: 0.62, blocks: 11 }, // bottom step
  ];
  for (const [si, st] of stepSpecs.entries()) {
    const bw = st.w / st.blocks;
    for (let i = 0; i < st.blocks; i++) {
      const matB = (i + si) % 3 === 0 ? mLime : mAshlar;
      const blk = rbox(bw - 0.025, st.h, st.d, matB, 0.032);
      blk.position.set(-st.w / 2 + bw * (i + 0.5), GROUND_Y + st.h / 2, st.z);
      place.add(blk);
    }
  }
  // Low flanking rounded cheek-walls beside the steps (frames the royal stair cleanly!)
  for (const s of [-1, 1]) {
    const cheek = rbox(0.68, PLINTH_H + 0.24, 2.05, mAshlar, 0.05);
    cheek.position.set(s * 5.25, GROUND_Y + (PLINTH_H + 0.24) / 2, 2.95);
    place.add(cheek);
  }

  // =========================================================================
  // 5. SUNLIT GATHERING SQUARE GROUND (32 x 20 m open square + plain)
  // =========================================================================
  const pads = [
    { x: 0, z: -6.5, halfX: 16.8, halfZ: 11.2 }, // palace compound & steps footprint
  ];
  const sqGround = clearing({ seed, pads, levelBorder: true });
  sqGround.position.set(0, 0, 10.0);
  sqGround.name = 'Shechem gathering square';
  place.add(sqGround, makePlain());

  // Subtle flagstone threshold apron right at the foot of the 3 steps (grounds the wooden yoke!)
  for (let ix = 0; ix < 9; ix++) {
    const ap = rbox(1.18, 0.04, 1.35, ix % 2 === 0 ? mAshlar : mLime, 0.018);
    ap.position.set(-4.8 + ix * 1.20, GROUND_Y + 0.01, 4.65);
    place.add(ap);
  }

  // =========================================================================
  // 6. ANCHORS FOR film_shechem.html (king on steps, crowd, 10 streams, yoke)
  // =========================================================================
  const kingZ = 2.45; // top step landing (friends at z = 1.55 under porch, yoke at z = 4.30 on apron)
  place.userData.anchor = {
    king: [0, topY, kingZ],
    crowd: [0, GROUND_Y, 12.0],
    yoke: [0.15, GROUND_Y + 0.08, kingZ + 1.85],
    crowdBounds: { minX: -12.5, maxX: 12.5, minZ: 5.5, maxZ: 20.5 },
    lane: { x: 0, width: 3.2 },
    streams: [
      // 10 entry/exit streams (3 W alleys, 3 E alleys, 3 south gate lanes, 1 center axis)
      { from: [-19, 6.5],  to: [-9, 8.5] },
      { from: [-19, 12.5], to: [-9, 13.0] },
      { from: [-19, 18.5], to: [-9, 17.5] },
      { from: [19, 6.5],   to: [9, 8.5] },
      { from: [19, 12.5],  to: [9, 13.0] },
      { from: [19, 18.5],  to: [9, 17.5] },
      { from: [-2.2, 26],  to: [-5.5, 18.0] },
      { from: [0.0, 28],   to: [0.0, 17.0] },
      { from: [2.2, 26],   to: [5.5, 18.0] },
      { from: [0.0, 17.0], to: [0.0, 7.5] },
    ],
  };

  place.userData.cameras = {
    shot25: { position: [0.25, 1.45, kingZ + 5.2], target: [0, 1.65, kingZ], fov: 44 },
    shot29: { position: [0.60, 2.25, kingZ + 13.0], target: [0, 1.95, kingZ], fov: 42 },
  };

  return place;
}
