// Grey-box architectural blockout for Outside the Palace + Shechem Gathering Square + Old Gate + Two Mountains.
// Fixed measures (1 = 1 metre, matching world/hall.js with palace: true):
//   - Hall interior: 10 m wide (x: -5..+5), 15 m long (z: -7.5..+7.5), main entrance at z = +7.73: 2.9 m wide x 3.3 m high
//   - Raised palace plinth: y = +0.50 m; 3 broad steps go down 0.50 m -> y = 0.00 m (Shechem gathering square)
//   - Room for ~60 people (1.7-2.0 m tall) with 10 clear entry/exit streams; empty square looks genuinely empty in Shot 29
//   - Old patched city wall & twin-tower gate at z = +31 m opening to Mount Gerizim (west) and Mount Ebal (east); no temple.
import * as THREE from 'three';

export const SPEC = {
  name: 'Outside the Palace + Shechem Gate grey-box floor plan (1:1 scale)',
  source: 'world/hall.js (palace: true) + production/rehoboam/WORLD.md (Shechem between Gerizim & Ebal, old patched walls, no temple).',
  by: 'antigravity',
};

function gmat(hex, roughness = 0.88) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness, metalness: 0 });
}

function box(g, w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}

export function buildGreybox({ showCrowd = true } = {}) {
  const g = new THREE.Group();
  g.name = 'shechem_palace_greybox';

  const mGround   = gmat('#cfc8bc', 0.96); // square earth
  const mPaving   = gmat('#dcd6cb', 0.92); // palace plinth & steps
  const mPalace   = gmat('#b5aea2', 0.88); // palace mass (grey box)
  const mPortico  = gmat('#9d968a', 0.88); // porch columns & lintel
  const mDoorVoid = gmat('#383430', 0.98); // shaded hall interior behind entrance
  const mTown     = gmat('#a7a095', 0.92); // city houses (flanks)
  const mGate     = gmat('#8d867c', 0.92); // old patched Shechem wall & gate towers
  const mMtn      = gmat('#b8b4aa', 0.96); // Gerizim & Ebal
  const mRoad     = gmat('#c2bab0', 0.95);
  const mKing     = gmat('#c89c3c', 0.70); // gold-marked king cylinder (1.95 m)
  const mFriend   = gmat('#5b6f8a', 0.80); // friends behind king (1.85 m)
  const mSpeaker  = gmat('#9e523c', 0.80); // people's speaker (1.80 m)
  const mCrowd    = gmat('#78736c', 0.85); // 60 crowd people (1.70-1.95 m)
  const mYoke     = gmat('#6e5136', 0.85);

  // 1. Ground plane (covers square + town + valley out to mountains)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), mGround);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 50);
  ground.receiveShadow = true;
  g.add(ground);

  // =========================================================================
  // 2. THE PALACE COMPOUND (North side, z = -8.0 .. +11.3, raised +0.50 m!)
  // =========================================================================
  // Raised royal plinth (24.4 m wide x 17.5 m deep, y = 0..0.50 m)
  box(g, 24.4, 0.50, 17.5, 0, 0.25, 0.75, mPaving);

  // Main Reception Hall shell matching world/hall.js (10.4 m wide x 15.5 m deep, wallH = 5.32 m on y=0.50)
  // Back wall + side walls + roof
  box(g, 10.4, 5.4, 0.6, 0, 0.50 + 2.7, -7.7, mPalace);
  box(g, 0.6, 5.4, 15.5, -5.2, 0.50 + 2.7, 0.0, mPalace);
  box(g, 0.6, 5.4, 15.5, +5.2, 0.50 + 2.7, 0.0, mPalace);
  box(g, 11.2, 0.5, 16.0, 0, 0.50 + 5.55, 0.0, mPortico);

  // Front facade of the hall (z = +7.73) with exact 2.9 m wide x 3.3 m high main entrance!
  const dw = 2.9, dh = 3.3, wallH = 5.4;
  const sideW = (10.4 - dw) / 2; // 3.75 m each side
  box(g, sideW, wallH, 0.7, -(dw / 2 + sideW / 2), 0.50 + wallH / 2, 7.73, mPalace);
  box(g, sideW, wallH, 0.7, +(dw / 2 + sideW / 2), 0.50 + wallH / 2, 7.73, mPalace);
  box(g, dw, wallH - dh, 0.7, 0, 0.50 + dh + (wallH - dh) / 2, 7.73, mPalace);
  // Heavy lintel + jamb frame around the 2.9 x 3.3 m opening
  box(g, 0.36, dh, 0.85, -dw / 2, 0.50 + dh / 2, 7.73, mPortico);
  box(g, 0.36, dh, 0.85, +dw / 2, 0.50 + dh / 2, 7.73, mPortico);
  box(g, dw + 0.8, 0.44, 0.92, 0, 0.50 + dh + 0.20, 7.73, mPortico);
  // Shaded dark interior hall behind the open main entrance (so MS behind king's head reads deep & royal!)
  box(g, dw + 0.4, dh + 0.2, 0.4, 0, 0.50 + dh / 2, 6.2, mDoorVoid);

  // Two flanking royal palace wings (makes palace 24.4 m wide — unmistakably a king's compound, not a cottage!)
  for (const s of [-1, 1]) {
    box(g, 7.0, 4.4, 11.8, s * 8.7, 0.50 + 2.2, 1.8, mPalace);
    box(g, 7.3, 0.35, 12.1, s * 8.7, 0.50 + 4.55, 1.8, mPortico);
    // Boundary wall extending out to x = +-16.2 m (clear line where palace ends & city begins!)
    box(g, 4.2, 2.2, 0.7, s * 14.3, 1.1, 7.73, mPortico);
  }

  // Covered Entrance Porch / Loggia (z = +7.73 .. +9.53, 4 sturdy columns at x = -4.2, -1.8, +1.8, +4.2)
  for (const cx of [-4.2, -1.85, 1.85, 4.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.85, 16), mPortico);
    col.position.set(cx, 0.50 + 1.925, 9.35);
    col.castShadow = col.receiveShadow = true;
    g.add(col);
  }
  box(g, 9.4, 0.42, 2.1, 0, 0.50 + 4.05, 8.65, mPortico);

  // THREE BROAD STEPS going down 0.50 m (y = 0.50 -> 0.333 -> 0.167 -> 0.00, z = +9.53 .. +11.33)
  box(g, 9.2, 0.50, 0.60, 0, 0.25, 9.83, mPaving);    // top landing extension
  box(g, 9.8, 0.333, 0.60, 0, 0.166, 10.43, mPaving); // step 2
  box(g, 10.4, 0.167, 0.60, 0, 0.083, 11.03, mPaving);// step 3 (bottom)

  // =========================================================================
  // 3. THE CITY FLANKS (West x < -16, East x > +16) — with 3 side alleys each!
  // =========================================================================
  // 4 stepped house blocks per side leaving 3 real walkable alleys (z = 13.5, 20.0, 26.5) so crowds stream in/out!
  const houseBlocks = [
    [10.2, 4.2, 3.4, 5.2], // z center, h, w, d
    [16.8, 3.6, 4.2, 4.4],
    [23.2, 4.6, 4.0, 4.6],
    [29.0, 3.8, 4.4, 3.6],
  ];
  for (const s of [-1, 1]) {
    for (const [hz, hh, hw, hd] of houseBlocks) {
      box(g, hw, hh, hd, s * (16.2 + hw / 2), hh / 2, hz, mTown);
      // Second tier of town roofs behind them
      box(g, hw + 1.2, hh + 1.1, hd + 0.8, s * (21.5 + hw / 2), (hh + 1.1) / 2, hz + 0.6, mTown);
    }
  }

  // =========================================================================
  // 4. OLD PATCHED SHECHEM WALL & TWIN-TOWER GATE (South side, z = +31.5 m)
  // =========================================================================
  const gateW = 4.4, gateZ = 31.5;
  // Twin heavy gate towers (w=3.8, h=6.4, d=3.6)
  for (const s of [-1, 1]) {
    box(g, 3.8, 6.4, 3.6, s * (gateW / 2 + 1.9), 3.2, gateZ, mGate);
    // Old patched city wall extending left & right from the towers
    box(g, 22.0, 4.3, 2.0, s * (gateW / 2 + 3.8 + 11.0), 2.15, gateZ, mGate);
  }
  // Heavy timber gate lintel bridging the 4.4 m opening (clear height 3.8 m)
  box(g, gateW + 0.8, 0.55, 2.6, 0, 4.05, gateZ, mPortico);

  // Worn outer road heading south through the gate into the valley pass
  const road = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 70), mRoad);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, 62);
  g.add(road);

  // =========================================================================
  // 5. TWO MOUNTAINS (Mount Gerizim on west/left, Mount Ebal on east/right)
  // =========================================================================
  const addMtn = (x, z, rx, ry, rz) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), mMtn);
    m.scale.set(rx, ry, rz);
    m.position.set(x, -ry * 0.25, z);
    g.add(m);
  };
  addMtn(-42, 86, 46, 26, 36); // Mount Gerizim (left/west)
  addMtn(+46, 94, 50, 29, 38); // Mount Ebal (right/east)
  addMtn(-8, 118, 40, 14, 24); // Distant low saddle far down the pass

  // =========================================================================
  // 6. SCALE FIGURES (1.7-2.0 m cylinders): King, 3 friends, speaker, yoke, 60 crowd
  // =========================================================================
  const addPerson = (x, y, z, h, r, mat) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, h - 0.36, 12), mat);
    body.position.set(x, y + (h - 0.36) / 2, z);
    body.castShadow = body.receiveShadow = true;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), mat);
    head.position.set(x, y + h - 0.19, z);
    head.castShadow = true;
    g.add(head);
  };

  // King Rehoboam on top landing (y = 0.50, z = 9.75, h = 1.95 m)
  addPerson(0, 0.50, 9.75, 1.95, 0.24, mKing);
  // 3 friends slightly behind him on the porch landing (y = 0.50, z = 8.95)
  addPerson(-1.25, 0.50, 8.95, 1.85, 0.22, mFriend);
  addPerson(+1.15, 0.50, 8.95, 1.90, 0.23, mFriend);
  addPerson(+2.05, 0.50, 9.05, 1.82, 0.21, mFriend);

  // Wooden yoke resting on the ground at bottom of steps (z = 12.1)
  box(g, 1.35, 0.14, 0.16, 0, 0.08, 12.1, mYoke);

  if (showCrowd) {
    // Speaker facing king at z = 13.4
    addPerson(0.15, 0, 13.4, 1.82, 0.22, mSpeaker);
    // 60 people comfortably arrayed across the central gathering square (z = 14.6 .. 26.5, x = -11 .. +11)
    let placed = 0;
    for (let row = 0; row < 6 && placed < 60; row++) {
      const zBase = 14.8 + row * 2.05;
      const count = 8 + (row % 3) * 2; // 8, 10, 12, 8, 10, 12 = 60!
      const span = 12.5 + row * 1.8;
      for (let i = 0; i < count && placed < 60; i++) {
        const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        const jx = Math.sin(placed * 12.7) * 0.45;
        const jz = Math.cos(placed * 7.3) * 0.42;
        const h = 1.72 + ((placed * 17) % 10) * 0.024;
        addPerson(u * (span / 2) + jx, 0, zBase + jz, h, 0.21, mCrowd);
        placed++;
      }
    }
  }

  return g;
}
