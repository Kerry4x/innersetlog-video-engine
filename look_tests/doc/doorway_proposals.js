// Think Together #5 (v2): Real 1:1 Architectural Floorplans Behind the King's Doorway
// Built at strict 1:1 human scale (Nathan = 2.0 m, doorway = 1.2 x 2.85 m) so every wall,
// column, bench, and walkway connects physically to the throne room and shows where Nathan walked from.
import * as THREE from 'three';

export const SPEC = {
  name: 'King doorway 1:1 architectural floorplans (1: Palace Entry Corridor, 2: Colonnaded Courtyard)',
  source: 'concepts/bible/world/JERUSALEM_c1000BC.md (Large Stone Structure, cedar beams & columns 2 Sam 5:11; strict 1:1 human scale).',
  by: 'antigravity',
};

function mat(color, roughness = 0.90, opts = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, ...opts });
}

function boxMesh(w, h, d, material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/**
 * Hides the default placeholder courtyard meshes behind the doorway (z < -2.75) inside scene's 'set' group
 * so our floorplans replace only what is OUTSIDE the arch (leaving Codex's arch, cornice, step & rug untouched).
 */
export function hideOldCourtyard(scene) {
  const setGrp = scene.getObjectByName('set');
  if (!setGrp) return;
  setGrp.children.forEach(obj => {
    if (obj.position && obj.position.z < -2.75) {
      obj.visible = false;
    }
  });
}

/**
 * Floorplan 1 — Real 1:1 Palace Entry Corridor / Antechamber (Indoor -> Sunlit Outer Doorway)
 * Direct continuation of the throne room floor through the arch into a real stone-and-cedar entry hall:
 *   - Corridor width 3.4 m (x = -3.45 .. -0.05), depth 4.8 m (z = -2.72 .. -7.52), ceiling 4.1 m
 *   - Same dressed limestone flagstones running straight from the threshold to the outer door
 *   - Left wall (x = -3.45) with cedar wainscot, carved 1:1 stone waiting bench, and a tall sunlit side opening
 *   - Far wall (z = -7.52) with a real 1:1 outer doorway opening onto bright daylight outside
 */
export function buildFloorplan1_Corridor() {
  const g = new THREE.Group();
  g.name = 'ag_doorway_plan1_corridor';

  const stoneA     = mat('#dfd0b0', 0.90, { emissive: '#bda680', emissiveIntensity: 0.14 });
  const stoneB     = mat('#d0bc96', 0.92, { emissive: '#ad946e', emissiveIntensity: 0.12 });
  const grout      = mat('#9c8360', 0.95);
  const plasterInt = mat('#d4bfa0', 0.93, { emissive: '#a8906e', emissiveIntensity: 0.16 });
  const plasterSun = mat('#efe0c4', 0.92, { emissive: '#dfca9e', emissiveIntensity: 0.45 });
  const cedar      = mat('#6e4226', 0.84);
  const cedarLight = mat('#825132', 0.85);
  const stoneTrim  = mat('#c9b28d', 0.92);

  // 1. Continuous limestone corridor floor (z = -2.4 .. -9.5)
  const subFloor = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 7.5), grout);
  subFloor.rotation.x = -Math.PI / 2;
  subFloor.position.set(-1.8, 0.002, -6.0);
  subFloor.receiveShadow = true;
  g.add(subFloor);

  for (let iz = 0; iz < 10; iz++) {
    for (let ix = 0; ix < 7; ix++) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.64, 0.026, 0.58),
        (ix + iz) % 2 === 0 ? stoneA : stoneB
      );
      tile.position.set(-3.45 + ix * 0.68 + (iz % 2) * 0.18, 0.012, -2.75 - iz * 0.62);
      tile.receiveShadow = true;
      g.add(tile);
    }
  }

  // Sunlit diagonal floor patch spilling in from the tall left corridor opening (shows real daylight direction!)
  const sunPatch = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 2.35),
    new THREE.MeshBasicMaterial({ color: '#fff0cf', transparent: true, opacity: 0.34, depthWrite: false })
  );
  sunPatch.rotation.x = -Math.PI / 2;
  sunPatch.rotation.z = -0.35;
  sunPatch.position.set(-2.35, 0.028, -4.65);
  g.add(sunPatch);

  // 2. Left corridor wall at x = -3.55 (real plaster + cedar dado + tall sunlit opening at z = -4.2 .. -5.6!)
  // Front wall pier (z = -2.72 .. -4.20)
  const lwFront = boxMesh(0.28, 4.1, 1.50, plasterInt);
  lwFront.position.set(-3.55, 2.05, -3.45);
  g.add(lwFront);
  const dadoFront = boxMesh(0.08, 1.42, 1.48, cedar);
  dadoFront.position.set(-3.39, 0.71, -3.45);
  g.add(dadoFront);
  const railFront = boxMesh(0.12, 0.09, 1.50, cedarLight);
  railFront.position.set(-3.38, 1.44, -3.45);
  g.add(railFront);

  // Tall sunlit opening in the left wall (z = -4.20 .. -5.65, framed with 1:1 cedar jambs & lintel at y = 2.65!)
  for (const jz of [-4.22, -5.63]) {
    const jamb = boxMesh(0.32, 2.70, 0.16, cedar);
    jamb.position.set(-3.52, 1.35, jz);
    g.add(jamb);
  }
  const winLintel = boxMesh(0.34, 0.22, 1.72, cedar);
  winLintel.position.set(-3.52, 2.74, -4.92);
  g.add(winLintel);
  // Wall above the left opening
  const lwAbove = boxMesh(0.28, 1.25, 1.50, plasterInt);
  lwAbove.position.set(-3.55, 3.47, -4.92);
  g.add(lwAbove);
  // Bright sunlit exterior courtyard visible through the left corridor opening
  const outsideLeft = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.5), plasterSun);
  outsideLeft.rotation.y = Math.PI / 2;
  outsideLeft.position.set(-5.2, 1.9, -5.0);
  g.add(outsideLeft);

  // Rear left wall pier (z = -5.65 .. -7.65)
  const lwRear = boxMesh(0.28, 4.1, 2.00, plasterInt);
  lwRear.position.set(-3.55, 2.05, -6.65);
  g.add(lwRear);
  const dadoRear = boxMesh(0.08, 1.42, 1.98, cedar);
  dadoRear.position.set(-3.39, 0.71, -6.65);
  g.add(dadoRear);
  const railRear = boxMesh(0.12, 0.09, 2.00, cedarLight);
  railRear.position.set(-3.38, 1.44, -6.65);
  g.add(railRear);

  // 1:1 Carved limestone waiting bench along the front-left corridor wall (h = 0.48 m, seat depth = 0.48 m)
  const benchSeat = boxMesh(0.48, 0.10, 1.22, stoneA);
  benchSeat.position.set(-3.12, 0.46, -3.48);
  g.add(benchSeat);
  for (const bz of [-3.02, -3.94]) {
    const leg = boxMesh(0.42, 0.42, 0.14, stoneTrim);
    leg.position.set(-3.14, 0.21, bz);
    g.add(leg);
  }

  // 3. Right corridor wall at x = -0.05 (encloses the hallway cleanly)
  const rw = boxMesh(0.28, 4.1, 5.0, plasterInt);
  rw.position.set(0.05, 2.05, -5.20);
  g.add(rw);
  const rwDado = boxMesh(0.08, 1.42, 4.95, cedar);
  rwDado.position.set(-0.10, 0.71, -5.20);
  g.add(rwDado);

  // 4. Far end wall at z = -7.52 with a real 1:1 outer palace doorway (1.35 m wide x 2.65 m high)
  const fwL = boxMesh(1.25, 4.1, 0.30, plasterInt);
  fwL.position.set(-2.95, 2.05, -7.52);
  g.add(fwL);
  const fwR = boxMesh(1.30, 4.1, 0.30, plasterInt);
  fwR.position.set(-0.45, 2.05, -7.52);
  g.add(fwR);
  const fwTop = boxMesh(1.45, 1.45, 0.30, plasterInt);
  fwTop.position.set(-1.70, 3.38, -7.52);
  g.add(fwTop);
  // Cedar door frame at the far outer entrance
  for (const fx of [-2.36, -1.04]) {
    const fj = boxMesh(0.14, 2.68, 0.36, cedar);
    fj.position.set(fx, 1.34, -7.50);
    g.add(fj);
  }
  const fl = boxMesh(1.58, 0.20, 0.38, cedar);
  fl.position.set(-1.70, 2.70, -7.50);
  g.add(fl);

  // Bright sunlit outer court beyond the far doorway
  const farSun = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 5.0), plasterSun);
  farSun.position.set(-1.8, 2.2, -9.2);
  g.add(farSun);

  // 5. Real cedar ceiling beams spanning the corridor overhead (y = 3.95)
  for (let i = 0; i < 6; i++) {
    const beam = boxMesh(3.8, 0.22, 0.22, cedar);
    beam.position.set(-1.75, 3.92, -3.1 - i * 0.85);
    g.add(beam);
  }

  return g;
}

/**
 * Floorplan 2 — Real 1:1 Colonnaded Palace Courtyard (Open Sky + Covered Cedar Portico)
 * True human-scale courtyard (9 m deep) outside the throne room:
 *   - Bordered 1:1 limestone entry walkway running straight from the doorway to the far outer gate
 *   - Left side (x = -3.15): covered cedar colonnade at strict 1:1 scale (2.85 m tall columns on carved
 *     stone plinths spaced every 2.1 m, carrying a heavy cedar architrave beam & roof overhang)
 *   - Shaded palace wing wall behind the colonnade (x = -5.4) with real 1:1 cedar-lintel doorway
 *   - Far sunlit limestone courtyard wall (z = -9.6, 3.4 m tall) with an outer palace gateway
 */
export function buildFloorplan2_Colonnade() {
  const g = new THREE.Group();
  g.name = 'ag_doorway_plan2_colonnade';

  const stoneLight = mat('#e5d5b6', 0.90, { emissive: '#cab38c', emissiveIntensity: 0.22 });
  const stoneMid   = mat('#d2be9a', 0.92, { emissive: '#b59d76', emissiveIntensity: 0.16 });
  const stonePath  = mat('#ece0c6', 0.88, { emissive: '#d6c19b', emissiveIntensity: 0.24 });
  const grout      = mat('#a38b68', 0.95);
  const plasterSun = mat('#eddec2', 0.92, { emissive: '#d9c39b', emissiveIntensity: 0.34 });
  const plasterShd = mat('#c7b08e', 0.94, { emissive: '#a68e6c', emissiveIntensity: 0.14 });
  const cedar      = mat('#6b4024', 0.84);
  const cedarLight = mat('#805030', 0.85);
  const doorDark   = mat('#59422e', 0.95);

  // 1. Full-scale open courtyard stone paving (z = -2.4 .. -10.5, x = -7.5 .. +1.5)
  const baseFloor = new THREE.Mesh(new THREE.PlaneGeometry(13.0, 10.0), grout);
  baseFloor.rotation.x = -Math.PI / 2;
  baseFloor.position.set(-3.2, 0.002, -6.8);
  baseFloor.receiveShadow = true;
  g.add(baseFloor);

  for (let iz = 0; iz < 11; iz++) {
    for (let ix = 0; ix < 11; ix++) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.024, 0.62),
        (ix + iz) % 2 === 0 ? stoneLight : stoneMid
      );
      tile.position.set(-6.4 + ix * 0.72 + (iz % 2) * 0.20, 0.011, -2.75 - iz * 0.66);
      tile.receiveShadow = true;
      g.add(tile);
    }
  }

  // Bordered 1:1 stone entry walkway leading straight out of the throne room arch (x = -1.45, width 1.55 m)
  // Slightly raised warm pale limestone slabs with low stone border curbs so the path reads immediately!
  for (let iz = 0; iz < 10; iz++) {
    const slab = boxMesh(1.36, 0.032, 0.68, stonePath);
    slab.position.set(-1.45, 0.018, -2.95 - iz * 0.72);
    g.add(slab);
  }
  for (const s of [-1, 1]) {
    const curb = boxMesh(0.14, 0.044, 7.2, stoneMid);
    curb.position.set(-1.45 + s * 0.76, 0.024, -6.3);
    g.add(curb);
  }

  // 2. Covered 1:1 cedar-and-stone colonnade running along the left side of the courtyard (x = -3.15)
  // Raised colonnade stylobate step (1:1 step height 0.14 m)
  const stylobate = boxMesh(2.55, 0.14, 7.6, stoneMid);
  stylobate.position.set(-4.35, 0.07, -6.4);
  g.add(stylobate);

  // 4 true human-scale cedar columns (2.85 m tall!) on carved square limestone plinths, spaced 2.15 m apart
  for (const cz of [-3.35, -5.50, -7.65, -9.55]) {
    // Square limestone column base
    const base = boxMesh(0.42, 0.26, 0.42, stoneLight);
    base.position.set(-3.20, 0.27, cz);
    g.add(base);
    // Tapered cedar shaft (2.55 m)
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.155, 2.55, 16), cedar);
    shaft.position.set(-3.20, 1.67, cz);
    shaft.castShadow = shaft.receiveShadow = true;
    g.add(shaft);
    // Carved cedar capital block
    const cap = boxMesh(0.44, 0.18, 0.44, cedarLight);
    cap.position.set(-3.20, 3.00, cz);
    g.add(cap);
  }

  // Heavy cedar architrave beam & portico roof overhang along x = -3.20 .. -5.60 at y = 3.18
  const architrave = boxMesh(0.36, 0.26, 7.6, cedar);
  architrave.position.set(-3.20, 3.22, -6.4);
  g.add(architrave);
  const porticoRoof = boxMesh(2.65, 0.22, 7.6, cedarLight);
  porticoRoof.position.set(-4.35, 3.44, -6.4);
  g.add(porticoRoof);

  // Shaded inner colonnade wall (x = -5.55) with a real 1:1 cedar-lintel doorway leading into the palace wing
  const wingWall = boxMesh(0.32, 3.6, 7.6, plasterShd);
  wingWall.position.set(-5.55, 1.8, -6.4);
  g.add(wingWall);
  const wingDoor = boxMesh(0.12, 2.35, 1.15, doorDark);
  wingDoor.position.set(-5.38, 1.32, -5.05);
  g.add(wingDoor);
  const wingLintel = boxMesh(0.18, 0.18, 1.45, cedar);
  wingLintel.position.set(-5.36, 2.54, -5.05);
  g.add(wingLintel);

  // 3. Far sunlit limestone courtyard wall at z = -9.9 (3.4 m tall, true human scale!) with outer palace gateway
  const farWallL = boxMesh(3.8, 3.4, 0.36, plasterSun);
  farWallL.position.set(-4.2, 1.7, -9.9);
  g.add(farWallL);
  const farWallR = boxMesh(3.2, 3.4, 0.36, plasterSun);
  farWallR.position.set(0.9, 1.7, -9.9);
  g.add(farWallR);
  const farCoping = boxMesh(10.0, 0.16, 0.44, stoneMid);
  farCoping.position.set(-2.2, 3.46, -9.9);
  g.add(farCoping);

  // Wide outer gateway centered on the walkway (x = -1.45, width 1.75 m, height 2.75 m)
  const gateTop = boxMesh(2.0, 0.65, 0.36, plasterSun);
  gateTop.position.set(-1.45, 3.08, -9.9);
  g.add(gateTop);
  for (const s of [-1, 1]) {
    const gj = boxMesh(0.22, 2.80, 0.44, stoneMid);
    gj.position.set(-1.45 + s * 0.96, 1.40, -9.88);
    g.add(gj);
  }
  const gateLint = boxMesh(2.25, 0.24, 0.46, cedar);
  gateLint.position.set(-1.45, 2.82, -9.88);
  g.add(gateLint);

  // Subtle diagonal sunlight shadow bars across the courtyard flagstones from the colonnade columns
  for (const sz of [-3.6, -5.75, -7.9]) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 0.30),
      new THREE.MeshBasicMaterial({ color: '#8a7052', transparent: true, opacity: 0.16, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.rotation.z = -0.32;
    sh.position.set(-2.55, 0.025, sz + 0.35);
    g.add(sh);
  }

  return g;
}
