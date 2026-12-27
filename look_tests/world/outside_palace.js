// Outside the Palace at Shechem (Complete: Palace Front, Covered Cedar Porch, Three Broad Steps,
// Lit 18 m Hall Interior visible down the red runner to the throne, Sunlit Light-Sand & Worn-Slab
// Gathering Square, Flanking Town Houses with 6 Alleys, Old Patched Shechem Gate & Town Wall,
// Olive Trees, and Mount Gerizim & Mount Ebal in the reverse view).
// Drop-in replacement for world/shechem.js in look_tests/film_shechem.html.
// Fixed measures (1 = 1 metre, matching world/hall.js with bays: 6, palace: true):
//   - Hall: 10 m wide x 18 m long (6 bays), main entrance at z = 0.0: 2.9 m wide x 3.3 m high
//   - Raised royal plinth: +0.50 m above square groundY (0.16 m); 3 broad rounded steps down 0.50 m
//   - Gathering square: 30 m wide x 24 m deep (z = 4 .. 28), flanked by flat-roofed houses + 6 alleys
//   - Old patched Shechem gate & town wall at z = +30.5 m opening toward Gerizim & Ebal.
//   - Style: thick, rounded, few big shapes, warm light stone, daylight blue sky, zero black doorway.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { build as buildHall } from './hall.js';
import { build as pillar } from './pillar_cedar.js';
import { build as beam } from './beam_cedar.js';
import { royalSteps } from '../kit/stone.js';
import { build as clearing } from './ground_open.js';
import { build as gate } from './gate_shechem.js';
import { build as wallBay } from './wall_town.js';
import { build as house } from './house_flat_roof.js';
import { build as tree } from './olive_tree.js';
import { build as mountains } from './mountains.js';
import { build as well } from './well_stone.js';
import { build as bench } from './bench_stone.js';
import { build as basket } from './basket.js';
import { build as sack } from './sack_grain.js';
import { build as jar } from './jar_clay.js';

export const SPEC = {
  name: 'Outside the Palace at Shechem (complete town square, palace front, gate & mountains)',
  role: 'ground',
  size: [160, 34, 240],
  source: 'world/hall.js (palace: true, 6 bays = 18 m) + world/gate_shechem.js + world/house_flat_roof.js + world/mountains.js + Kerry-approved floor plan.',
  by: 'antigravity',
};

const GROUND_Y = 0.16;
const PLINTH_H = 0.50; // 3 broad steps down 0.50 m to square GROUND_Y

function rbox(w, h, d, material, r = 0.04) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function makePlain(sandMat) {
  const shape = new THREE.Shape();
  shape.moveTo(-85, -135); shape.lineTo(85, -135); shape.lineTo(85, 115); shape.lineTo(-85, 115); shape.closePath();
  const inner = new THREE.Path();
  // rotateX(-PI/2) maps shape +Y -> world -Z, so world z in [-10..+30] is shape y in [-30..+10]
  inner.moveTo(-20, -30); inner.lineTo(-20, 10); inner.lineTo(20, 10); inner.lineTo(20, -30); inner.closePath();
  shape.holes.push(inner);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: GROUND_Y, bevelEnabled: false });
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 9, 0.5 + p.getY(i) / 9);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, sandMat);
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

  const count = 0; /* no pattern on this one: seen low from outside, half behind a person, its tips read as spikes (L132) */
  for (let i = 0; i < count; i++) {
    const z = -len / 2 + 1.0 + i * 1.45;
    // small: at 0.54 their tips stood out beside a person like spikes (L132)
    const dia = rbox(0.30, 0.042, 0.30, blue, 0.012);
    dia.rotation.y = Math.PI / 4;
    dia.position.set(0, 0.021, z);
    g.add(dia);
    const core = rbox(0.13, 0.046, 0.13, gold, 0.008);
    core.rotation.y = Math.PI / 4;
    core.position.set(0, 0.023, z);
    g.add(core);
  }
  return g;
}

export function build({ seed = 1 } = {}) {
  const place = new THREE.Group();
  place.name = 'Outside the Palace at Shechem';
  const rand = seeded(seed + 41);

  const mAshlar = mat('ashlar');
  const mLime   = mat('limestone');
  const mCedar  = mat('cedar');
  const mCedarD = mat('cedar_dark');
  const mBronze = mat('bronze');

  // Matte cedar for doorway jambs/lintel so grazing light NEVER causes hard white streaks (Shots 25 & 26)
  const mCedarMatte = mat('cedar').clone();
  mCedarMatte.roughness = 0.91;
  mCedarMatte.bumpScale = 0.32;
  mCedarMatte.name = 'cedar_matte_jamb';

  // Warm honey-cream limestone & plaster for the palace front so shaded cheeks match the lit hall (never dull grey)
  const mWallWarm = mat('plaster').clone();
  mWallWarm.color.set('#f0dcba');
  mWallWarm.roughness = 0.92;
  mWallWarm.name = 'palace_plaster_warm';

  const mDadoWarm = mat('ashlar').clone();
  mDadoWarm.color.set('#ebd5ad');
  mDadoWarm.roughness = 0.86;
  mDadoWarm.name = 'palace_ashlar_warm';

  // Sun-warmed golden Mediterranean sand (lit ground is warm and lighter than the steps; cast shadows stay cool!)
  const mSquareSand = mat('plaster', { repeat: [8, 8] }).clone();
  mSquareSand.color.set('#f8d59a');
  mSquareSand.roughness = 0.96;
  mSquareSand.bumpScale = 0.32;
  mSquareSand.vertexColors = false;
  mSquareSand.name = 'square_light_sand';

  const mPlainSand = mat('plaster', { repeat: [16, 16] }).clone();
  mPlainSand.color.set('#edc584');
  mPlainSand.roughness = 0.97;
  mPlainSand.bumpScale = 0.28;
  mPlainSand.vertexColors = false;
  mPlainSand.name = 'plain_warm_sand';

  // Worn sun-warmed limestone paving slabs nestled into the warm sand
  const mSlabA = mat('ashlar').clone();
  mSlabA.color.set('#f1ce94');
  mSlabA.roughness = 0.90;
  const mSlabB = mat('limestone').clone();
  mSlabB.color.set('#e5be80');
  mSlabB.roughness = 0.92;

  // Same warm hill-country limestone as the palace, just older & patched, for the Shechem gate and town wall
  const mGateLime = mat('limestone').clone();
  mGateLime.color.set('#f6e3be');
  mGateLime.roughness = 0.88;
  const mGateAshlar = mat('ashlar').clone();
  mGateAshlar.color.set('#faebcb');
  mGateAshlar.roughness = 0.84;
  const mGateDark = mat('limestone_dark').clone();
  mGateDark.color.set('#e0c290');
  mGateDark.roughness = 0.92;
  const mGatePatch = mat('fieldstone').clone();
  mGatePatch.color.set('#d4af7c');
  mGatePatch.roughness = 0.94;

  function warmGateStone(root) {
    root.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const swap = (m) => {
        if (!m || !m.name) return m;
        if (m.name === 'limestone') return mGateLime;
        if (m.name === 'ashlar') return mGateAshlar;
        if (m.name === 'limestone_dark') return mGateDark;
        if (m.name === 'fieldstone') return mGatePatch;
        return m;
      };
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
    });
    return root;
  }

  const topY = GROUND_Y + PLINTH_H; // 0.66 m = palace floor & porch landing height

  // =========================================================================
  // 1. REAL 6-BAY (18 m) RECEPTION HALL (world/hall.js, palace: true)
  //    Front entrance (2.9 m wide x 3.3 m high) sits cleanly at z = 0.00!
  // =========================================================================
  const hall = buildHall({ bays: 6, width: 10, aisle: 2.5, h: 4.6, rich: false, nSteps: 2, roof: true, palace: true, seed });
  const doorLocalZ = hall.userData.door.z; // 9.23
  const hallZ = -doorLocalZ;               // -9.23 -> puts main entrance at z = 0.00
  hall.position.set(0, topY - hall.userData.anchor.floor, hallZ);

  // Tame specular streaks on the front doorway's cedar jambs & lintel inside hall.js without editing hall.js
  hall.traverse(o => {
    if (o.isMesh && o.material && o.material.name === 'cedar' && o.position.z > doorLocalZ - 0.6) {
      o.material = mCedarMatte;
    }
  });
  place.add(hall);

  // Red wool runner extending from the entrance back toward the throne so looking inside reads immediately
  const runner = buildWoolRunner(13.8);
  runner.position.set(0, topY + 0.002, -7.2);
  place.add(runner);

  // Warm interior lights inside the hall so the doorway is NEVER a black hole, kept deep enough to avoid jamb glare
  const lMid = new THREE.PointLight('#ffdca8', 22, 18, 1.4);
  lMid.position.set(0, topY + 3.6, -5.8);
  const lThrone = new THREE.PointLight('#ffd28e', 34, 20, 1.3);
  lThrone.position.set(0, topY + 3.8, -14.8);
  const lEntry = new THREE.PointLight('#ffe4ba', 7.5, 12, 1.6);
  lEntry.position.set(0, topY + 3.0, -4.2);
  // Soft warm limestone bounce under the porch so the shaded facade cheeks stay warm cream (never cool grey)
  const lPorchBounce = new THREE.PointLight('#ffe2b4', 6.0, 10, 1.7);
  lPorchBounce.position.set(0, topY + 2.3, 2.3);
  place.add(lMid, lThrone, lEntry, lPorchBounce);

  // =========================================================================
  // 2. RAISED PALACE PLINTH & FLANKING ROYAL WINGS (24.4 m wide total facade)
  // =========================================================================
  const plinth = rbox(24.8, PLINTH_H + 0.06, 20.8, mDadoWarm, 0.06);
  plinth.position.set(0, GROUND_Y + (PLINTH_H - 0.06) / 2, -8.25);
  place.add(plinth);

  // Dressed stone slabs across the front porch landing (z = 0.0 .. +2.15, x = -5.4 .. +5.4)
  for (let ix = 0; ix < 8; ix++) {
    for (let iz = 0; iz < 2; iz++) {
      const slab = rbox(1.30, 0.08, 1.02, (ix + iz) % 2 === 0 ? mDadoWarm : mWallWarm, 0.025);
      slab.position.set(-4.55 + ix * 1.30, topY - 0.03, 0.56 + iz * 1.04);
      place.add(slab);
    }
  }

  // Thick rounded exterior warm-limestone facade skin flanking the 2.9x3.3 m doorway (same warm stone as hall!)
  const fH = 5.45;
  const dw = 2.9, dh = 3.3;
  const cheekW = 3.85;
  for (const s of [-1, 1]) {
    const extUpper = rbox(cheekW, fH - 1.50, 0.34, mWallWarm, 0.05);
    extUpper.position.set(s * (dw / 2 + cheekW / 2 + 0.08), topY + 1.50 + (fH - 1.50) / 2, 0.24);
    place.add(extUpper);
    const extDado = rbox(cheekW + 0.06, 1.50, 0.40, mDadoWarm, 0.05);
    extDado.position.set(s * (dw / 2 + cheekW / 2 + 0.08), topY + 0.75, 0.26);
    place.add(extDado);
    const extCap = rbox(cheekW + 0.12, 0.16, 0.48, mWallWarm, 0.035);
    extCap.position.set(s * (dw / 2 + cheekW / 2 + 0.08), topY + 1.52, 0.28);
    place.add(extCap);
    // Matte cedar exterior portal jamb (zero white streaks)
    const jamb = rbox(0.42, dh + 0.08, 0.48, mCedarMatte, 0.05);
    jamb.position.set(s * (dw / 2 + 0.16), topY + dh / 2, 0.32);
    place.add(jamb);
  }
  const lintel = rbox(dw + 0.96, 0.46, 0.54, mCedarMatte, 0.05);
  lintel.position.set(0, topY + dh + 0.22, 0.34);
  place.add(lintel);
  const bronzeStrip = rbox(dw + 1.12, 0.14, 0.60, mBronze, 0.03);
  bronzeStrip.position.set(0, topY + dh + 0.48, 0.34);
  place.add(bronzeStrip);

  // Heavy rounded stone parapet cornice crowning the central hall facade
  const hallCornice = rbox(11.3, 0.44, 1.15, mDadoWarm, 0.06);
  hallCornice.position.set(0, topY + fH + 0.15, 0.15);
  place.add(hallCornice);
  const hallBand = rbox(11.0, 0.24, 0.80, mCedarD, 0.04);
  hallBand.position.set(0, topY + fH - 0.18, 0.28);
  place.add(hallBand);

  // Two flanking royal wings (7.0 m wide x 4.45 m tall each, slightly recessed at z = -0.35)
  for (const s of [-1, 1]) {
    const wx = s * 8.7;
    const wing = rbox(7.1, 4.45, 12.6, mWallWarm, 0.08);
    wing.position.set(wx, topY + 2.225, -6.65);
    place.add(wing);

    const dado = rbox(7.18, 1.45, 0.36, mDadoWarm, 0.05);
    dado.position.set(wx, topY + 0.725, -0.32);
    place.add(dado);
    const dadoCap = rbox(7.26, 0.18, 0.46, mWallWarm, 0.04);
    dadoCap.position.set(wx, topY + 1.50, -0.30);
    place.add(dadoCap);

    for (const dx of [-1.75, +1.75]) {
      const winX = wx + dx;
      const sill = rbox(1.18, 0.16, 0.36, mCedarMatte, 0.03);
      sill.position.set(winX, topY + 2.38, -0.28);
      place.add(sill);
      const wLint = rbox(1.26, 0.20, 0.38, mCedarMatte, 0.04);
      wLint.position.set(winX, topY + 3.48, -0.28);
      place.add(wLint);
      const recess = rbox(0.92, 0.96, 0.18, mCedarD, 0.02);
      recess.position.set(winX, topY + 2.93, -0.32);
      place.add(recess);
      const mull = rbox(0.12, 0.96, 0.22, mCedarMatte, 0.02);
      mull.position.set(winX, topY + 2.93, -0.28);
      place.add(mull);
    }

    const wCorn = rbox(7.4, 0.38, 13.0, mDadoWarm, 0.06);
    wCorn.position.set(wx, topY + 4.62, -6.65);
    place.add(wCorn);
    const wFascia = rbox(7.28, 0.20, 0.50, mCedarMatte, 0.04);
    wFascia.position.set(wx, topY + 4.32, -0.30);
    place.add(wFascia);

    // Palace boundary wall & corner pier (clear separation between palace compound and town)
    const bWall = rbox(4.6, 2.15, 0.82, mDadoWarm, 0.06);
    bWall.position.set(s * 14.5, GROUND_Y + 1.075, -0.35);
    place.add(bWall);
    const bCap = rbox(4.8, 0.22, 0.96, mWallWarm, 0.05);
    bCap.position.set(s * 14.5, GROUND_Y + 2.22, -0.35);
    place.add(bCap);
    const bPier = rbox(1.15, 2.75, 1.15, mDadoWarm, 0.06);
    bPier.position.set(s * 16.5, GROUND_Y + 1.375, -0.35);
    place.add(bPier);
  }

  // =========================================================================
  // 3. COVERED 4-COLUMN CEDAR PORCH (proto-Aeolic pillars kissing beam flush)
  // =========================================================================
  const porchZ = 1.92;
  const porchH = 3.85;
  for (const cx of [-4.25, -1.95, 1.95, 4.25]) {
    const pad = rbox(0.86, 0.16, 0.86, mDadoWarm, 0.04);
    pad.position.set(cx, topY + 0.08, porchZ);
    place.add(pad);
    const p = pillar({ h: porchH + 0.04, gold: false });
    p.position.set(cx, topY + 0.14, porchZ);
    place.add(p);
  }
  const mainBeam = beam({ l: 9.8, h: 0.42, d: 0.56 });
  mainBeam.position.set(0, topY + porchH + 0.18, porchZ);
  place.add(mainBeam);

  for (let i = 0; i < 7; i++) {
    const rx = -4.2 + i * 1.4;
    const rafter = rbox(0.24, 0.26, 2.55, mCedarMatte, 0.04);
    rafter.position.set(rx, topY + porchH + 0.34, 1.05);
    place.add(rafter);
  }
  const porchRoof = rbox(10.2, 0.36, 2.65, mDadoWarm, 0.06);
  porchRoof.position.set(0, topY + porchH + 0.60, 1.10);
  place.add(porchRoof);
  const porchRim = rbox(10.35, 0.14, 2.75, mCedarD, 0.04);
  porchRim.position.set(0, topY + porchH + 0.44, 1.10);
  place.add(porchRim);

  // =========================================================================
  // 4. THREE BROAD ROUNDED STONE STEPS DOWN 0.50 m (z = +2.15 .. +3.95)
  // =========================================================================
  const stepSpecs = [
    { w: 9.4,  h: PLINTH_H,         z: 2.45, d: 0.62, blocks: 9 },
    { w: 10.2, h: PLINTH_H * 0.667, z: 3.05, d: 0.62, blocks: 10 },
    { w: 11.0, h: PLINTH_H * 0.333, z: 3.65, d: 0.62, blocks: 11 },
  ];
  // One builder for the scene and the test stage (kit/stone.js royalSteps). Each course is only as high as what is seen of it, plus a little under the next one
  const mMortar = mat('plaster').clone();
  mMortar.color.set('#9c855e');
  mMortar.name = 'palace_plaster_mortar';
  const below = [PLINTH_H * 0.667, PLINTH_H * 0.333, 0];
  place.add(royalSteps(stepSpecs.map((st, i) => ({ w: st.w, h: st.h - below[i] + (i < 2 ? 0.03 : 0), y0: GROUND_Y + below[i] - (i < 2 ? 0.03 : 0), z: st.z, d: st.d })),
    { stones: ['#cdb389', '#d2c0a0', '#c6aa80'].map((c, i) => { const m = mat('ashlar').clone(); m.color.set(c); m.name = 'palace_step_ashlar_' + i; return m; }), mortar: mMortar, seed: 4 })); // a tone deeper than the walls: under the noon sun the top was so bright that the lit edge was lost
  for (const s of [-1, 1]) {
    const cheek = rbox(0.68, PLINTH_H + 0.24, 2.05, mDadoWarm, 0.05);
    cheek.position.set(s * 5.25, GROUND_Y + (PLINTH_H + 0.24) / 2, 2.95);
    place.add(cheek);
  }

  // =========================================================================
  // 5. REVERSE VIEW: FLANKING TOWN HOUSES (6 ALLEYS), OLD SHECHEM GATE,
  //    TOWN WALL, OLIVE TREES, SQUARE PROPS & MOUNT GERIZIM + MOUNT EBAL
  // =========================================================================
  const pads = [
    { x: 0, z: -6.5, halfX: 16.8, halfZ: 11.2 }, // palace compound & steps
    { x: 0, z: 30.5, halfX: 20.5, halfZ: 3.4 },  // old Shechem gate & town wall
  ];

  function setPiece(label, part, x, z, angle = 0, y = GROUND_Y) {
    part.name = label;
    part.position.set(x, y, z);
    part.rotation.y = angle;
    place.add(part);
    return part;
  }

  function addLot(label, part, x, z, angle = 0) {
    setPiece(label, part, x, z, angle);
    const b = new THREE.Box3().setFromObject(part);
    const c = b.getCenter(new THREE.Vector3());
    const sz = b.getSize(new THREE.Vector3());
    pads.push({ x: c.x, z: c.z, halfX: sz.x / 2 + 0.25, halfZ: sz.z / 2 + 0.25 });
    return part;
  }

  // 5a. Flanking Shechem flat-roofed houses (West x ~ -14.2, East x ~ +14.2) leaving 3 walkable alleys per side!
  //     Alleys sit at z = 9.2, 16.2, 23.2 (3.0-3.4 m clear width each) so crowds stream out & frame TOP/reverse shots.
  const flankRows = [
    { z: 5.2,  sz: 'large', yaw: 0.06 },
    { z: 12.6, sz: 'small', yaw: -0.05 },
    { z: 19.6, sz: 'large', yaw: 0.05 },
    { z: 26.0, sz: 'small', yaw: -0.08 },
  ];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'west' : 'east';
    flankRows.forEach((row, idx) => {
      const h1 = house({ seed: seed + 100 + idx * 3 + (s > 0 ? 20 : 0), size: row.sz });
      addLot(`Town house ${side} front ${idx + 1}`, h1, s * 14.2, row.z, -s * Math.PI / 2 + s * row.yaw);

      // Second staggered town tier behind the alleys so looking down any alley sees real roofs/walls
      const h2 = house({ seed: seed + 160 + idx * 5 + (s > 0 ? 30 : 0), size: idx % 2 === 0 ? 'small' : 'large' });
      const backZ = row.z + (idx % 2 === 0 ? 2.4 : -1.8);
      setPiece(`Town house ${side} back ${idx + 1}`, h2, s * 21.4, backZ, -s * Math.PI / 2 - s * 0.12);
    });
  }

  // 5b. Old patched Shechem twin-tower gate & town wall closing the south end of the square (z = +30.5)
  //     Same warm limestone as the palace, just older and patched (repair holes stay!)
  setPiece('Old Shechem town gate', warmGateStone(gate({ seed: seed + 2 })), 0, 30.5, Math.PI);
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'west' : 'east';
    for (let i = 0; i < 4; i++) {
      setPiece(`Old town wall ${side} ${i + 1}`,
        warmGateStone(wallBay({ seed: seed + 40 + i + (s > 0 ? 12 : 0) })),
        s * (6.49 + 4.0 * i), 30.5, Math.PI);
    }
    setPiece(`House beyond gate ${side}`,
      house({ seed: seed + 88 + s, size: 'small' }),
      s * 15.8, 38.5, s * 0.25 + Math.PI);
  }

  // 5c. Olive trees tucked cleanly beside house fronts (NEVER blocking the 6 alley mouths at z = 9.2, 16.2, 23.2!)
  //     East olive at (10.0, 12.2) stays in front of East House 2 while casting dappled shadows across Shot 29!
  addLot('Square olive west', tree({ seed: seed + 16 }), -10.4, 5.8, -0.35);
  addLot('Square olive east', tree({ seed: seed + 17 }),  10.0, 12.2, 0.55);
  setPiece('Gate road olive west', tree({ seed: seed + 18 }), -8.8, 41.5, 0.40);
  setPiece('Gate road olive east', tree({ seed: seed + 19 }), 10.2, 44.0, -0.25);

  // 5d. Lived-in square edge props tucked strictly in front of houses (all 6 alleys & gate lane 100% unobstructed!)
  addLot('Square stone well', well({ seed: seed + 21 }), -10.5, 19.6, 0.18);
  addLot('Basket by well', basket({ seed: seed + 22 }), -9.8, 20.6, 0.35);
  addLot('West waiting bench', bench({ seed: seed + 23 }), -10.6, 12.6, Math.PI / 2 - 0.08);
  addLot('East waiting bench', bench({ seed: seed + 24 }), 10.6, 5.6, -Math.PI / 2 + 0.08);
  addLot('East grain sack', sack({ seed: seed + 25 }), 10.6, 19.2, 0.4);
  addLot('East clay jar', jar({ seed: seed + 26 }), 10.2, 20.0, -0.2);

  // 5e. Mount Gerizim & Mount Ebal rising beyond the old Shechem gate (reverse view Shots 24, 27, 28)
  const hillsSouth = setPiece('Gerizim and Ebal', mountains({ seed }), 0, 96, Math.PI, GROUND_Y - 0.002);
  hillsSouth.scale.set(0.86, 2.35, 1.0);
  const hillsNorth = setPiece('Northern ridge behind palace', mountains({ seed: seed + 7 }), 0, -98, 0, GROUND_Y - 0.002);
  hillsNorth.scale.set(0.92, 1.65, 1.0);

  // =========================================================================
  // 6. SUNLIT LIGHT-SAND GATHERING SQUARE & A FEW LARGE WORN PAVING SLABS
  //    Lighter than the steps, organic worn limestone slabs leading to the steps!
  // =========================================================================
  const sqGround = clearing({ seed, pads, levelBorder: true });
  sqGround.position.set(0, 0, 10.0);
  sqGround.name = 'Shechem gathering square';
  // ground_open.js uses an array [earth, earth_dark] with vertexColors; replace both with sunlit light sand!
  sqGround.traverse(o => {
    if (o.isMesh && Array.isArray(o.material)) {
      o.material = [mSquareSand, mPlainSand];
    }
  });
  place.add(sqGround, makePlain(mPlainSand));

  // A few large worn limestone paving slabs nestled flush into the sunlit sand leading up to the steps
  // (Organic ancient path — NOT a checkerboard grid! Leaves open light sand around the lone yoke at z = 7.05.)
  const slabGroup = new THREE.Group();
  slabGroup.name = 'Square worn paving slabs';
  const putSlab = (x, z, w, d, ry = 0, alt = false) => {
    const h = 0.042;
    const s = rbox(w, h, d, alt ? mSlabB : mSlabA, 0.018);
    s.position.set(x, GROUND_Y + 0.010 + (rand() - 0.5) * 0.004, z);
    s.rotation.y = ry;
    s.castShadow = false;
    s.receiveShadow = true;
    slabGroup.add(s);
  };

  // Compact threshold stone border right at foot of the lowest step (z = 4.48)
  for (let ix = 0; ix < 6; ix++) {
    putSlab(-3.75 + ix * 1.50, 4.48, 1.38, 0.88, (rand() - 0.5) * 0.025, ix % 2 === 1);
  }
  // Organic worn stone slabs leading from the gate up to the steps (broken natural path, never uniform tiles!)
  const wornSlabs = [
    // Flanking the yoke clearing (yoke sits cleanly on sunlit light sand at x=0.22, z=7.05)
    [-2.55, 6.2,  2.1, 1.35,  0.04, 0],
    [ 2.85, 6.5,  1.9, 1.25, -0.05, 1],
    // Gentle worn path continuing toward the gate (z = 9.0 .. 28.0)
    [-1.45, 9.4,  2.2, 1.55,  0.03, 1],
    [ 1.60, 9.9,  2.4, 1.45, -0.04, 0],
    [-2.10, 12.2, 2.0, 1.50, -0.03, 0],
    [ 0.75, 12.6, 2.5, 1.60,  0.05, 1],
    [-0.95, 15.6, 2.3, 1.55,  0.02, 1],
    [ 2.15, 16.0, 1.9, 1.40, -0.06, 0],
    [-1.65, 19.0, 2.1, 1.50, -0.04, 0],
    [ 1.20, 19.5, 2.3, 1.55,  0.03, 1],
    [-0.55, 22.8, 2.4, 1.65,  0.04, 0],
    [ 1.85, 24.4, 1.9, 1.45, -0.05, 1],
    [-1.35, 26.2, 2.1, 1.60,  0.02, 1],
    [ 0.00, 30.2, 3.2, 2.40,  0.00, 0], // stone threshold inside the old Shechem gate
    // A couple of subtle worn side slabs near the flanks
    [-5.60, 10.8, 1.9, 1.35,  0.07, 1],
    [ 5.40, 13.8, 2.0, 1.40, -0.06, 0],
  ];
  for (const [x, z, w, d, ry, alt] of wornSlabs) putSlab(x, z, w, d, ry, alt === 1);
  place.add(slabGroup);

  // =========================================================================
  // 7. ANCHORS & RECOMMENDED CAMERAS FOR film_shechem.html
  // =========================================================================
  const kingZ = 2.45; // top step landing (friends under porch at z = 1.30, yoke clear on sunlit sand at z = 7.05)
  place.userData.anchor = {
    king: [0, topY, kingZ],
    crowd: [0, GROUND_Y, 13.0],
    yoke: [0.22, GROUND_Y + 0.08, 7.05], // clear of lowest step (z=3.96) & threshold (z=4.92), own shadow on sand
    crowdBounds: { minX: -9.5, maxX: 9.5, minZ: 6.2, maxZ: 24.5 },
    lane: { x: 0, width: 3.2 },
    streams: [
      // 10 entry/exit streams fanning from the square into 3 W alleys, 3 E alleys, 3 south gate lanes, 1 center
      { from: [-16, 9.2],  to: [-4.5, 9.2] },
      { from: [-16, 16.2], to: [-5.0, 15.6] },
      { from: [-16, 23.2], to: [-5.2, 21.5] },
      { from: [16, 9.2],   to: [4.5, 9.2] },
      { from: [16, 16.2],  to: [5.0, 15.6] },
      { from: [16, 23.2],  to: [5.2, 21.5] },
      { from: [-2.4, 32],  to: [-3.8, 18.5] },
      { from: [0.0, 34],   to: [0.0, 16.5] },
      { from: [2.4, 32],   to: [3.8, 18.5] },
      { from: [0.0, 16.0], to: [0.0, 8.8] },
    ],
  };

  place.userData.cameras = {
    shot24: { position: [0.0, topY + 1.95, -8.5], target: [0.0, topY + 1.55, 16.0], fov: 46 },
    shot25: { position: [0.25, 2.08, kingZ + 6.9], target: [0.0, 2.15, kingZ], fov: 46 },
    shot26: { position: [-0.38, 1.88, kingZ + 2.45], target: [0.02, 2.06, kingZ], fov: 36 },
    shot27: { position: [-0.55, 2.02, kingZ + 0.85], target: [0.15, 1.50, kingZ + 3.8], fov: 40 },
    shot28: { position: [0.0, 37.5, kingZ + 27.0], target: [0.0, 0.2, kingZ + 13.5], fov: 53 },
    shot29: { position: [0.55, 2.35, kingZ + 11.4], target: [0.0, 1.72, kingZ + 0.8], fov: 44 },
  };

  return place;
}
