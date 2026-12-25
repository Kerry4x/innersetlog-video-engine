// Think Together #5: What does one see through the king's doorway?
// Two genuinely different proposals in David's Jerusalem c. 1000 BC (no Temple, no figures),
// staged along the exact elevated camera sightline of production/for_kerry/20_throne_room_with_arch.jpg
// so every element reads in half a second while keeping Nathan's head clear and legible.
import * as THREE from 'three';

export const SPEC = {
  name: 'King doorway view proposals (A: Palace Courtyard, B: City of David Terrace)',
  source: 'concepts/bible/world/JERUSALEM_c1000BC.md (Large Stone Structure, cedar palace, four-room flat-roofed houses on ridge terraces; no Temple).',
  by: 'antigravity',
};

function mat(color, roughness = 0.90, opts = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, ...opts });
}

function softBox(w, h, d, material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function smoothBranch(pts, r0, r1, material) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const segs = 18, radSegs = 10;
  const geo = new THREE.TubeGeometry(curve, segs, 1, radSegs, false);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const r = r0 + (r1 - r0) * t;
    curve.getPointAt(t, c);
    for (let j = 0; j <= radSegs; j++) {
      const idx = i * (radSegs + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/**
 * Hides the default placeholder courtyard meshes behind the doorway (z < -2.75) inside scene's 'set' group
 * so our proposals replace only what is OUTSIDE the arch (leaving Codex's arch, cornice, step & rug untouched).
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
 * Proposal A — Sunlit Palace Courtyard & Olive Tree (Private / Enclosed)
 * Flagged limestone courtyard, calm sunlit plaster back wall (quiet bright halo behind Nathan's head),
 * shaded cedar-lintel courtyard doorway off to the left, sculpted clay olive tree curving cleanly into
 * the upper-left arch, and a carved stone water basin + terracotta amphorae along the sunlit wall.
 */
export function buildProposalA() {
  const g = new THREE.Group();
  g.name = 'ag_doorway_proposal_A_courtyard';

  const stoneLight = mat('#e3d3b4', 0.90, { emissive: '#c8b28c', emissiveIntensity: 0.16 });
  const stoneMid   = mat('#d0bc98', 0.92, { emissive: '#b59d78', emissiveIntensity: 0.12 });
  const grout      = mat('#9e8664', 0.95);
  const plasterSun = mat('#ecddc2', 0.92, { emissive: '#d6be96', emissiveIntensity: 0.30 });
  const plasterShd = mat('#bfa47f', 0.94);
  const archDeep   = mat('#664d36', 0.95);
  const cedar      = mat('#6e4226', 0.84);
  const bark       = mat('#70563c', 0.92);
  const olive1     = mat('#6d7d4b', 0.88);
  const olive2     = mat('#82935e', 0.88);
  const olive3     = mat('#5a6a3d', 0.90);
  const terra      = mat('#b8663e', 0.82);

  // 1. Wide limestone courtyard floor base (covers entire downward sightline, zero black gaps!)
  const baseFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), grout);
  baseFloor.rotation.x = -Math.PI / 2;
  baseFloor.position.set(-4.0, 0.002, -6.5);
  baseFloor.receiveShadow = true;
  g.add(baseFloor);

  // Hand-laid limestone courtyard flagstones
  for (let iz = 0; iz < 8; iz++) {
    for (let ix = 0; ix < 10; ix++) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.64, 0.028, 0.58),
        (ix + iz) % 2 === 0 ? stoneLight : stoneMid
      );
      tile.position.set(-6.2 + ix * 0.68 + (iz % 2) * 0.24, 0.012, -2.75 - iz * 0.62);
      tile.receiveShadow = true;
      g.add(tile);
    }
  }

  // 2. Far sunlit courtyard wall at z = -6.2 (oriented right across the sightline x = -8 .. +1)
  const wall = softBox(10.0, 3.6, 0.36, plasterSun);
  wall.position.set(-3.8, 1.8, -6.2);
  g.add(wall);
  const plinth = softBox(10.0, 0.24, 0.44, stoneMid);
  plinth.position.set(-3.8, 0.12, -6.18);
  g.add(plinth);
  const coping = softBox(10.1, 0.16, 0.44, stoneMid);
  coping.position.set(-3.8, 3.64, -6.2);
  g.add(coping);

  // Recessed cedar-lintel courtyard doorway on the far-left wall (x = -3.7, z = -6.0 -> reads as a real courtyard!)
  const portBack = softBox(1.05, 1.85, 0.12, archDeep);
  portBack.position.set(-3.75, 0.92, -6.02);
  g.add(portBack);
  for (const s of [-1, 1]) {
    const jamb = softBox(0.16, 1.92, 0.18, plasterShd);
    jamb.position.set(-3.75 + s * 0.58, 0.96, -5.98);
    g.add(jamb);
  }
  const lintel = softBox(1.42, 0.18, 0.22, cedar);
  lintel.position.set(-3.75, 1.96, -5.97);
  g.add(lintel);

  // Low limestone courtyard bench & two terracotta jars along the sunlit wall right of the doorway
  const bench = softBox(1.15, 0.42, 0.42, stoneMid);
  bench.position.set(-2.35, 0.21, -5.78);
  g.add(bench);

  const jarPts = [
    [0.0, 0.0], [0.14, 0.0], [0.24, 0.20], [0.22, 0.44], [0.11, 0.58], [0.13, 0.65], [0.09, 0.65], [0.0, 0.61],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const jar1 = new THREE.Mesh(new THREE.LatheGeometry(jarPts, 24), terra);
  jar1.position.set(-2.85, 0.02, -5.45);
  jar1.castShadow = jar1.receiveShadow = true;
  g.add(jar1);
  const jar2 = new THREE.Mesh(new THREE.LatheGeometry(jarPts, 20), mat('#c87b4e', 0.84));
  jar2.scale.setScalar(0.72);
  jar2.position.set(-2.50, 0.02, -5.25);
  jar2.castShadow = jar2.receiveShadow = true;
  g.add(jar2);

  // 3. Sculpted clay olive tree rooted in a low stone planter at x = -3.45, z = -4.25 (smooth curved limbs!)
  const curb = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 0.22, 20), stoneMid);
  curb.position.set(-3.45, 0.11, -4.25);
  curb.castShadow = curb.receiveShadow = true;
  g.add(curb);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.04, 18), bark);
  soil.position.set(-3.45, 0.21, -4.25);
  g.add(soil);

  // Smooth gnarled trunk + arching limbs curving into the upper-left curve of the arch (zero raw cylinder ends!)
  g.add(smoothBranch([
    [-3.45, 0.18, -4.25],
    [-3.42, 0.72, -4.22],
    [-3.28, 1.28, -4.18],
    [-2.92, 1.72, -4.12],
    [-2.48, 1.98, -4.05],
  ], 0.125, 0.045, bark));
  g.add(smoothBranch([
    [-3.32, 1.15, -4.20],
    [-3.55, 1.55, -4.32],
    [-3.75, 1.92, -4.40],
  ], 0.075, 0.035, bark));
  g.add(smoothBranch([
    [-3.05, 1.58, -4.15],
    [-2.78, 1.95, -4.22],
    [-2.55, 2.22, -4.25],
  ], 0.055, 0.028, bark));

  // Silvery-olive clay foliage canopy framing the upper arch cleanly ABOVE Nathan's head!
  const puffs = [
    [-2.42, 2.02, -4.02, 0.42, 0.26, 0.36, olive2],
    [-2.82, 2.15, -4.15, 0.48, 0.30, 0.40, olive1],
    [-2.12, 2.18, -3.98, 0.34, 0.22, 0.30, olive2],
    [-3.22, 2.05, -4.25, 0.46, 0.28, 0.38, olive3],
    [-2.62, 1.88, -4.18, 0.34, 0.22, 0.30, olive3],
    [-2.95, 2.38, -4.20, 0.44, 0.26, 0.36, olive1],
    [-2.35, 2.34, -4.10, 0.36, 0.22, 0.30, olive1],
  ];
  for (const [x, y, z, rx, ry, rz, m] of puffs) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), m);
    p.scale.set(rx, ry, rz);
    p.position.set(x, y, z);
    p.castShadow = p.receiveShadow = true;
    g.add(p);
  }

  return g;
}

/**
 * Proposal B — High Palace Terrace Overlooking the Stepped City of David Ridge (Public / Panoramic)
 * Stone palace balcony with a waist-high limestone battlement parapet (Deut 22:8), dropping straight down
 * to stepped flat-roofed Iron Age four-room houses cascading down the sunlit hillside below (NO Temple!),
 * warm terraced ground & olive tufts, zero black void anywhere in the doorway.
 */
export function buildProposalB() {
  const g = new THREE.Group();
  g.name = 'ag_doorway_proposal_B_city_of_david';

  const stoneTerrace = mat('#e2d2b3', 0.90, { emissive: '#c4ae88', emissiveIntensity: 0.16 });
  const stoneParapet = mat('#d6c29f', 0.92, { emissive: '#b8a07a', emissiveIntensity: 0.14 });
  const house1 = mat('#e5d2b2', 0.92, { emissive: '#c7b08a', emissiveIntensity: 0.24 });
  const house2 = mat('#d9c29c', 0.93, { emissive: '#b89f78', emissiveIntensity: 0.22 });
  const house3 = mat('#cdb38a', 0.94, { emissive: '#ab8f68', emissiveIntensity: 0.20 });
  const roofMud = mat('#c5aa82', 0.94, { emissive: '#a88d67', emissiveIntensity: 0.18 });
  const winDark = mat('#5c4632', 0.95);
  const cedar   = mat('#6e4226', 0.85);
  const olive   = mat('#6d7e4c', 0.90);
  const terra   = mat('#b8663e', 0.84);
  const slopeM  = mat('#d4be98', 0.95, { emissive: '#bfa57c', emissiveIntensity: 0.30 });

  // 1. Palace stone terrace walkway outside the arch (z = -2.4 .. -3.9)
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.14, 1.65), stoneTerrace);
  terrace.position.set(-3.2, -0.06, -3.22);
  terrace.receiveShadow = true;
  g.add(terrace);

  // Subtle stone slabs on the terrace
  for (let ix = 0; ix < 10; ix++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.024, 0.72), ix % 2 ? stoneTerrace : stoneParapet);
    slab.position.set(-5.2 + ix * 0.72, 0.012, -3.15);
    slab.receiveShadow = true;
    g.add(slab);
  }

  // Waist-high limestone battlement parapet (Deut 22:8) along z = -4.02
  const parapet = softBox(10.0, 0.76, 0.24, stoneParapet);
  parapet.position.set(-3.2, 0.38, -4.02);
  g.add(parapet);
  const parapetCap = softBox(10.1, 0.09, 0.32, stoneTerrace);
  parapetCap.position.set(-3.2, 0.79, -4.02);
  g.add(parapetCap);

  // One carved stone pier off to the left (framing, never blocking Nathan's head!)
  const pier = softBox(0.28, 0.94, 0.32, stoneTerrace);
  pier.position.set(-3.08, 0.47, -4.02);
  g.add(pier);

  // 2. Continuous sunlit hillside slope below the palace (guarantees ZERO black background anywhere!)
  const slope = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), slopeM);
  slope.rotation.x = -Math.PI / 2 + 0.22; // gentle downhill slope away from the palace
  slope.position.set(-5.0, -2.0, -10.5);
  slope.receiveShadow = true;
  g.add(slope);

  // Stepped limestone retaining wall (Stepped Stone Structure / Millo) below the terrace
  const step1 = softBox(12.0, 1.4, 0.6, house3);
  step1.position.set(-4.0, -0.9, -4.9);
  g.add(step1);

  // Helper: handmade clay Iron Age four-room flat-roofed house (rooftop parapet, cedar beams, dark windows, roof jar)
  const addHouse = (x, yBase, z, w, h, d, mBody, rotY = 0, withJar = false) => {
    const hg = new THREE.Group();
    hg.position.set(x, yBase, z);
    hg.rotation.y = rotY;
    const body = softBox(w, h, d, mBody);
    body.position.y = h / 2;
    hg.add(body);
    // Flat mud-plaster roof slab + low battlement parapet rim around all 4 edges!
    const roof = softBox(w - 0.08, 0.06, d - 0.08, roofMud);
    roof.position.y = h + 0.02;
    hg.add(roof);
    const rimH = 0.14, rimT = 0.09;
    const rimF = softBox(w + 0.02, rimH, rimT, mBody); rimF.position.set(0, h + rimH / 2, d / 2 - rimT / 2); hg.add(rimF);
    const rimB = softBox(w + 0.02, rimH, rimT, mBody); rimB.position.set(0, h + rimH / 2, -d / 2 + rimT / 2); hg.add(rimB);
    const rimL = softBox(rimT, rimH, d, mBody);        rimL.position.set(-w / 2 + rimT / 2, h + rimH / 2, 0); hg.add(rimL);
    const rimR = softBox(rimT, rimH, d, mBody);        rimR.position.set(w / 2 - rimT / 2, h + rimH / 2, 0); hg.add(rimR);
    // Cedar roof beam ends poking through the front wall
    const nb = Math.max(3, Math.round(w / 0.34));
    for (let i = 0; i < nb; i++) {
      const bx = -w * 0.38 + (i / (nb - 1)) * w * 0.76;
      const bm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.14), cedar);
      bm.position.set(bx, h - 0.10, d / 2 + 0.02);
      hg.add(bm);
    }
    // 1-2 small dark recessed Iron Age windows
    const nw = w > 1.3 ? 2 : 1;
    for (let i = 0; i < nw; i++) {
      const wx = nw === 2 ? (i === 0 ? -w * 0.24 : w * 0.24) : 0;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.26, 0.06), winDark);
      win.position.set(wx, h * 0.56, d / 2 + 0.01);
      hg.add(win);
      const lint = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.08), cedar);
      lint.position.set(wx, h * 0.56 + 0.15, d / 2 + 0.02);
      hg.add(lint);
    }
    if (withJar) {
      const j = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), terra);
      j.scale.set(0.85, 1.25, 0.85);
      j.position.set(w * 0.24, h + 0.16, -d * 0.15);
      hg.add(j);
    }
    g.add(hg);
  };

  // Tier 1 houses right along the downward sightline (z = -6.0 .. -7.2, x = -2.2 .. -5.2)!
  addHouse(-3.35, -1.10, -6.15, 1.45, 1.65, 1.25, house1,  0.06, true);
  addHouse(-1.90, -1.25, -6.45, 1.35, 1.55, 1.20, house2, -0.05, false);
  addHouse(-4.75, -0.95, -6.50, 1.40, 1.70, 1.25, house2,  0.10, true);

  // Tier 2 stepped houses further down the City of David ridge (z = -8.4 .. -9.5, x = -2.8 .. -6.8)
  addHouse(-4.15, -1.25, -8.50, 1.65, 1.85, 1.35, house2, -0.04, true);
  addHouse(-2.55, -1.40, -8.85, 1.55, 1.75, 1.30, house1,  0.05, false);
  addHouse(-5.75, -1.10, -8.90, 1.60, 1.90, 1.35, house3,  0.08, false);

  // Tier 3 distant sunlit terraces (z = -11.4, x = -3.8 .. -7.5)
  addHouse(-5.10, -1.55, -11.2, 1.85, 2.05, 1.45, house1,  0.03, false);
  addHouse(-3.35, -1.70, -11.5, 1.75, 1.95, 1.40, house2, -0.06, false);

  // Small clay olive trees tucked along the terraced alleys between houses
  for (const [tx, ty, tz, r] of [
    [-2.62, 0.35, -5.85, 0.28],
    [-4.10, 0.55, -7.35, 0.34],
    [-3.15, 0.25, -7.65, 0.26],
    [-4.95, 0.45, -9.85, 0.36],
  ]) {
    const tr = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), olive);
    tr.scale.set(1.25, 0.78, 1.05);
    tr.position.set(tx, ty, tz);
    g.add(tr);
  }

  return g;
}
