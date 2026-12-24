import * as THREE from 'three';
import { mat, seeded } from '../world/materials.js';

export const SPEC = {
  name: 'Clay chariot horse',
  role: 'stands on',
  size: [0.68, 1.88, 2.25],
  source: 'DIG: Iron Age / ANE chariot horses ~1.35-1.45 m at withers (see found/SOURCES.md). GUESS: bay clay coat, sculpted proportions matched to our 1.8 m cast.',
  by: 'antigravity',
};

/**
 * Helper: builds a closed tapered sculpted limb segment along -Y from y=0 down to y=-len,
 * with smoothly rounded closed ends so joints never show flat caps.
 */
function makeSegment(len, rTop, rBot, { rMid = null, bulgeZ = 1, bulgeX = 1, segR = 14, segH = 10, material } = {}) {
  const pts = [];
  const rm = rMid ?? (rTop + rBot) * 0.5;
  for (let i = 0; i <= segH; i++) {
    const t = i / segH; // 0 = bottom (-len), 1 = top (0)
    const theta = t * Math.PI;
    const y = -len * 0.5 * (1 + Math.cos(theta)); // cosine spacing for round ends!
    const env = Math.sin(theta);
    const u = 0.5 * (1 - Math.cos(theta));
    const base = THREE.MathUtils.lerp(rBot, rTop, u);
    const midLift = Math.sin(u * Math.PI) * (rm - (rTop + rBot) * 0.5);
    // Keep thick shafts round-ended rather than pointy spindles
    const capBoost = Math.pow(Math.max(0.0001, env), 0.34);
    const r = i === 0 || i === segH ? 0.0001 : Math.max(0.004, (base + midLift) * capBoost);
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, segR);
  geo.scale(bulgeX, 1, bulgeZ);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/**
 * Builds one flared flat-bottomed clay hoof whose exact base sits at y = -height in local space.
 */
function makeHoof(radius, height, material) {
  const pts = [
    new THREE.Vector2(0.0001, -height),
    new THREE.Vector2(radius * 1.18, -height),
    new THREE.Vector2(radius * 1.16, -height * 0.86),
    new THREE.Vector2(radius * 0.96, -height * 0.18),
    new THREE.Vector2(radius * 0.78, 0),
    new THREE.Vector2(0.0001, 0),
  ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.scale(0.95, 1, 1.12);
  geo.translate(0, 0, radius * 0.14);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/**
 * Builds a broad, smoothly rounded sculpted barrel torso aligned along +Z
 * (chest forward +Z, rump back -Z). Uses cosine-spaced true ellipsoid ends so
 * the chest and rump are soft round clay domes with ZERO cone point.
 */
function makeBarrel(material) {
  const segZ = 28;
  const segR = 26;
  const halfLen = 0.74;
  const pts = [];
  for (let i = 0; i <= segZ; i++) {
    const theta = (i / segZ) * Math.PI; // 0 = rear rump (-halfLen), PI = front chest (+halfLen)
    const u = 0.5 - 0.5 * Math.cos(theta); // 0..1 smoothly bunched at ends!
    const z = -halfLen * Math.cos(theta);
    // True ellipsoid end curve: smooth dome tangent perpendicular to Z axis at both tips
    const env = Math.sin(theta);
    const chestFull = 0.048 * Math.exp(-Math.pow((u - 0.80) / 0.22, 2));
    const rumpFull = 0.052 * Math.exp(-Math.pow((u - 0.18) / 0.22, 2));
    const barrelFull = 0.032 * Math.exp(-Math.pow((u - 0.52) / 0.28, 2));
    const r = i === 0 || i === segZ ? 0.0001 : (0.255 + chestFull + rumpFull + barrelFull) * Math.pow(env, 0.76);
    pts.push(new THREE.Vector2(Math.max(0.0001, r), z));
  }
  const geo = new THREE.LatheGeometry(pts, segR);
  geo.rotateX(Math.PI / 2);

  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    let y = p.getY(i);
    const z = p.getZ(i);
    const u = THREE.MathUtils.clamp((z + halfLen) / (2 * halfLen), 0, 1);

    // Equine torso slab: slightly narrower horizontally than deep vertically
    const nx = x * 0.88;
    if (y > 0) {
      const withers = 0.088 * Math.exp(-Math.pow((u - 0.72) / 0.15, 2));
      const croup = 0.062 * Math.exp(-Math.pow((u - 0.18) / 0.18, 2));
      const dip = -0.022 * Math.exp(-Math.pow((u - 0.46) / 0.17, 2));
      y = y * 0.94 + (withers + croup + dip) * Math.min(1, y / 0.16);
    } else {
      const chestDrop = -0.072 * Math.exp(-Math.pow((u - 0.72) / 0.22, 2));
      const flankTuck = 0.068 * Math.exp(-Math.pow((u - 0.26) / 0.15, 2));
      y = y * 1.12 + (chestDrop + flankTuck) * Math.min(1, -y / 0.16);
    }
    p.setXYZ(i, nx, y, z);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  m.name = 'Barrel torso';
  return m;
}

/**
 * Helper to sweep a closed rounded cross-section ribbon along a CatmullRomCurve3
 * (zero open ends, smooth clay normals).
 */
function makeClosedRibbon(curve, segT, segR, profileFn, material) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const right = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= segT; i++) {
    const t = i / segT;
    const pt = curve.getPoint(t);
    const tan = curve.getTangent(t).normalize();
    const fwd = new THREE.Vector3().crossVectors(right, tan).normalize();
    const { rx, rz, crest = 1, dx = 0, dz = 0 } = profileFn(t, i, segT);
    for (let j = 0; j <= segR; j++) {
      const a = (j / segR) * Math.PI * 2;
      const lx = Math.cos(a) * rx + dx;
      const crestBoost = Math.sin(a) < 0 ? crest : 1.0;
      const lz = Math.sin(a) * rz * crestBoost + dz;
      const v = pt.clone().addScaledVector(right, lx).addScaledVector(fwd, lz);
      positions.push(v.x, v.y, v.z);
      uvs.push(j / segR, t);
    }
  }
  const stride = segR + 1;
  for (let i = 0; i < segT; i++) {
    for (let j = 0; j < segR; j++) {
      const a = i * stride + j;
      indices.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/**
 * Builds the thick, arched clay horse neck rising smoothly out of the chest/withers
 * with one continuous sculpted clay mane crest draped gently along the neck.
 */
function makeNeck(coatMat, maneMat) {
  const g = new THREE.Group();
  g.name = 'Neck group';

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.10, -0.10), // deeply rooted inside chest/withers!
    new THREE.Vector3(0, 0.14, 0.04),
    new THREE.Vector3(0, 0.36, 0.18),
    new THREE.Vector3(0, 0.57, 0.32),
  ]);
  const neckMesh = makeClosedRibbon(curve, 18, 18, (t, i, n) => {
    const cap = i === 0 || i === n ? 0.004 : Math.pow(Math.sin((i / n) * Math.PI), 0.18);
    return {
      rx: THREE.MathUtils.lerp(0.205, 0.098, Math.pow(t, 0.85)) * cap,
      rz: THREE.MathUtils.lerp(0.275, 0.132, Math.pow(t, 0.86)) * cap,
      crest: 1.22,
    };
  }, coatMat);
  neckMesh.name = 'Neck';
  g.add(neckMesh);

  // F05: Layered sculpted clay mane locks falling softly to the right side of the neck (no flat slab!)
  const lockSpecs = [
    { t: 0.06, len: 0.20, r: 0.032, droop: 0.14, out: 0.085, roll: 0.12 },
    { t: 0.18, len: 0.25, r: 0.036, droop: 0.16, out: 0.095, roll: 0.10 },
    { t: 0.30, len: 0.27, r: 0.038, droop: 0.18, out: 0.102, roll: 0.08 },
    { t: 0.42, len: 0.28, r: 0.038, droop: 0.19, out: 0.104, roll: 0.06 },
    { t: 0.54, len: 0.27, r: 0.036, droop: 0.18, out: 0.100, roll: 0.04 },
    { t: 0.66, len: 0.25, r: 0.035, droop: 0.17, out: 0.094, roll: 0.02 },
    { t: 0.78, len: 0.22, r: 0.033, droop: 0.15, out: 0.086, roll: -0.02 },
    { t: 0.89, len: 0.18, r: 0.030, droop: 0.12, out: 0.075, roll: -0.05 },
  ];
  // Soft inner crest spine so locks root cleanly into the neck without gaps
  const crestCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.012, 0.02, -0.20),
    new THREE.Vector3(0.018, 0.21, -0.07),
    new THREE.Vector3(0.016, 0.40, 0.07),
    new THREE.Vector3(0.008, 0.57, 0.23),
  ]);
  const crest = makeClosedRibbon(crestCurve, 14, 10, (t, i, n) => {
    const env = i === 0 || i === n ? 0.004 : Math.sin((i / n) * Math.PI);
    return { rx: 0.032 * Math.pow(env, 0.45), rz: 0.042 * Math.pow(env, 0.45) };
  }, maneMat);
  crest.name = 'Mane root';
  g.add(crest);

  lockSpecs.forEach((lk, idx) => {
    const base = crestCurve.getPoint(lk.t);
    const lCurve = new THREE.CatmullRomCurve3([
      base.clone().add(new THREE.Vector3(-0.005, 0.018, 0)),
      base.clone().add(new THREE.Vector3(lk.out * 0.58, -lk.droop * 0.25, -0.02)),
      base.clone().add(new THREE.Vector3(lk.out * 0.96, -lk.droop * 0.72, -0.04 - lk.roll * 0.12)),
      base.clone().add(new THREE.Vector3(lk.out * 1.06, -lk.droop * 1.18, -0.05 - lk.roll * 0.18)),
    ]);
    const lock = makeClosedRibbon(lCurve, 10, 8, (u, i, n) => {
      if (i === 0 || i === n) return { rx: 0.003, rz: 0.003 };
      const taper = Math.sin((1 - u * 0.65) * Math.PI * 0.72);
      return { rx: lk.r * 0.72 * taper, rz: lk.r * 1.25 * taper };
    }, maneMat);
    lock.name = `Mane lock ${idx}`;
    g.add(lock);
  });

  return g;
}

/**
 * Builds the calm, sculpted clay horse head projecting FORWARD (+Z, slightly downward):
 * rounded skull + jowls -> tapered nasal bridge -> dark blunt muzzle -> side eyes -> pointed ears.
 */
function makeHead(coatMat, darkMat, blazeMat) {
  const head = new THREE.Group();
  head.name = 'Head group';

  // Smooth high-segment skull + softly blended cheek/jowl
  const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), coatMat);
  skull.scale.set(0.118, 0.130, 0.158);
  skull.position.set(0, 0.0, 0.03);
  skull.name = 'Skull';
  skull.castShadow = skull.receiveShadow = true;
  head.add(skull);

  for (const s of [-1, 1]) {
    const jowl = new THREE.Mesh(new THREE.SphereGeometry(0.096, 22, 16), coatMat);
    jowl.scale.set(0.72, 0.96, 1.00);
    jowl.position.set(s * 0.048, -0.020, -0.008);
    jowl.castShadow = jowl.receiveShadow = true;
    head.add(jowl);
  }

  // Smooth high-segment tapered muzzle / nasal bridge seated high into skull so zero step ring shows
  const muzzleGroup = new THREE.Group();
  muzzleGroup.position.set(0, 0.030, 0.062);
  muzzleGroup.rotation.x = -0.92;
  const bridge = makeSegment(0.38, 0.116, 0.075, { rMid: 0.093, bulgeX: 0.89, bulgeZ: 1.05, segR: 28, segH: 18, material: coatMat });
  bridge.geometry.rotateY(Math.PI); // put LatheGeometry seam cleanly on underside of chin!
  bridge.name = 'Nasal bridge';
  muzzleGroup.add(bridge);

  // Dark blunt nose/muzzle pad blended smoothly into bridge tip
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.076, 28, 20), darkMat);
  nose.scale.set(0.90, 0.84, 1.02);
  nose.position.set(0, -0.354, 0.004);
  nose.name = 'Muzzle';
  nose.castShadow = nose.receiveShadow = true;
  muzzleGroup.add(nose);

  // Soft dark recessed oval nostril hollows tangent to the dark muzzle surface (ZERO protruding horns!)
  const nostrilHollowMat = darkMat.clone();
  nostrilHollowMat.color.set('#120a07');
  nostrilHollowMat.roughness = 0.99;
  for (const s of [-1, 1]) {
    const hollow = new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 12), nostrilHollowMat);
    hollow.scale.set(0.68, 0.92, 0.28);
    // Seated cleanly flush on front-outer curved cheeks of nose ellipsoid
    hollow.position.set(s * 0.043, -0.342, 0.056);
    hollow.rotation.set(0.18, s * 0.62, -s * 0.22);
    hollow.name = s < 0 ? 'Nostril L' : 'Nostril R';
    muzzleGroup.add(hollow);
  }

  // Soft tapered cream blaze hugging proudly along the outer front centerline of the nasal bridge
  const blazeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.075, 0.114),
    new THREE.Vector3(0, -0.175, 0.109),
    new THREE.Vector3(0, -0.265, 0.095),
  ]);
  const blaze = makeClosedRibbon(blazeCurve, 14, 12, (u, i, n) => {
    if (i === 0 || i === n) return { rx: 0.002, rz: 0.002 };
    const w = THREE.MathUtils.lerp(0.026, 0.017, u) * Math.sin(u * Math.PI * 0.90 + 0.15);
    return { rx: Math.max(0.003, w), rz: 0.008 };
  }, blazeMat);
  blaze.name = 'Blaze';
  muzzleGroup.add(blaze);

  head.add(muzzleGroup);

  // Concentric eyeball + wraparound curved lids tucked snugly into the side of the skull
  const eyeWhiteMat = mat('ivory').clone(); eyeWhiteMat.roughness = 0.34;
  const pupilMat = mat('iron').clone(); pupilMat.color.set('#140f0d'); pupilMat.roughness = 0.22;
  const lidMat = coatMat.clone();
  for (const s of [-1, 1]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.name = s < 0 ? 'Eye L group' : 'Eye R group';
    eyeGrp.position.set(s * 0.089, 0.028, 0.082);
    eyeGrp.rotation.y = s * 1.02;

    const eR = 0.030;
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(eR, 24, 18), eyeWhiteMat);
    sclera.name = s < 0 ? 'Eye L sclera' : 'Eye R sclera';
    eyeGrp.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(eR * 0.72, 20, 16), pupilMat);
    pupil.scale.z = 0.45;
    pupil.position.set(s * -0.002, 0.0, eR * 0.70);
    pupil.name = s < 0 ? 'Eye L' : 'Eye R';
    eyeGrp.add(pupil);

    // Concentric upper lid hugging eyeball surface cleanly
    const upLid = new THREE.Mesh(
      new THREE.SphereGeometry(eR * 1.08, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45),
      lidMat
    );
    upLid.rotation.x = -0.32;
    upLid.castShadow = false;
    upLid.name = s < 0 ? 'Eye L upper lid' : 'Eye R upper lid';
    eyeGrp.add(upLid);

    // Subtle concentric lower rim hugging eyeball surface
    const lowLid = new THREE.Mesh(
      new THREE.SphereGeometry(eR * 1.06, 22, 10, 0, Math.PI * 2, Math.PI * 0.78, Math.PI * 0.22),
      lidMat
    );
    lowLid.rotation.x = 0.14;
    lowLid.name = s < 0 ? 'Eye L lower lid' : 'Eye R lower lid';
    eyeGrp.add(lowLid);

    head.add(eyeGrp);
  }

  // Alert pointed ears seated firmly into the poll
  for (const s of [-1, 1]) {
    const earPts = [
      new THREE.Vector2(0.0001, 0),
      new THREE.Vector2(0.038, 0.01),
      new THREE.Vector2(0.034, 0.07),
      new THREE.Vector2(0.018, 0.145),
      new THREE.Vector2(0.0001, 0.175),
    ];
    const earGeo = new THREE.LatheGeometry(earPts, 16);
    earGeo.scale(0.82, 1.0, 0.62);
    earGeo.computeVertexNormals();
    const ear = new THREE.Mesh(earGeo, coatMat);
    ear.position.set(s * 0.068, 0.094, -0.008);
    ear.rotation.set(0.18, s * 0.18, -s * 0.20);
    ear.name = s < 0 ? 'Ear L' : 'Ear R';
    ear.castShadow = ear.receiveShadow = true;
    head.add(ear);
  }

  // Three overlapping curved clay forelock locks resting snugly ON the upper forehead (zero air gap, zero skull stitches!)
  const foreSpecs = [
    { x0: -0.016, x1: 0.006, x2: 0.030, x3: 0.044, r: 0.028, y1: 0.132, y2: 0.112, z2: 0.146, y3: 0.056, z3: 0.176 },
    { x0: 0.002,  x1: 0.012, x2: 0.016, x3: 0.008, r: 0.032, y1: 0.136, y2: 0.116, z2: 0.152, y3: 0.044, z3: 0.182 },
    { x0: 0.018,  x1: -0.004, x2: -0.026, x3: -0.040, r: 0.026, y1: 0.130, y2: 0.110, z2: 0.144, y3: 0.062, z3: 0.172 },
  ];
  foreSpecs.forEach((f, idx) => {
    const fCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(f.x0, 0.118, 0.016),
      new THREE.Vector3(f.x1, f.y1, 0.078),
      new THREE.Vector3(f.x2, f.y2, f.z2),
      new THREE.Vector3(f.x3, f.y3, f.z3),
    ]);
    const lock = makeClosedRibbon(fCurve, 12, 10, (u, i, n) => {
      if (i === 0 || i === n) return { rx: 0.003, rz: 0.003 };
      const taper = Math.sin((1 - u * 0.66) * Math.PI * 0.78);
      return { rx: f.r * taper, rz: f.r * 0.72 * taper };
    }, darkMat);
    lock.name = `Forelock lock ${idx + 1}`;
    head.add(lock);
  });

  return head;
}

/**
 * Articulated foreleg: shoulder tucked into torso -> forearm -> knee (carpus, bends BACK) -> cannon -> pastern -> hoof.
 */
function makeForeleg(side, coatMat, darkMat, hoofMat) {
  const hip = new THREE.Group();
  hip.name = `Foreleg ${side < 0 ? 'L' : 'R'} shoulder`;

  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.148, 18, 14), coatMat);
  sh.scale.set(0.82, 1.22, 1.12);
  sh.position.set(0, -0.02, 0.01);
  sh.castShadow = sh.receiveShadow = true;
  hip.add(sh);

  const upperLen = 0.455;
  const upper = makeSegment(upperLen, 0.128, 0.059, { rMid: 0.095, bulgeZ: 1.12, bulgeX: 0.90, material: coatMat });
  upper.position.set(0, -0.01, 0.01);
  hip.add(upper);

  // Knee / carpus joint: blended smoothly from upper forearm into cannon (no protruding wooden-doll ball!)
  const knee = new THREE.Group();
  knee.name = `Foreleg ${side < 0 ? 'L' : 'R'} knee`;
  knee.position.set(0, -upperLen + 0.015, 0.01);

  const cannonLen = 0.355;
  const cannon = makeSegment(cannonLen, 0.060, 0.048, { rMid: 0.049, bulgeZ: 1.08, bulgeX: 0.88, material: darkMat });
  cannon.position.y = 0.015;
  knee.add(cannon);

  const pastern = new THREE.Group();
  pastern.name = `Foreleg ${side < 0 ? 'L' : 'R'} pastern`;
  pastern.position.set(0, -cannonLen + 0.032, 0);

  const pSeg = makeSegment(0.115, 0.050, 0.048, { rMid: 0.048, bulgeZ: 1.06, bulgeX: 0.92, material: darkMat });
  pSeg.position.y = 0.012;
  pSeg.rotation.x = -0.34;
  pastern.add(pSeg);

  const hoof = makeHoof(0.068, 0.072, hoofMat);
  hoof.position.set(0, -0.088, 0.036);
  hoof.name = `Foreleg ${side < 0 ? 'L' : 'R'} hoof`;
  pastern.add(hoof);

  knee.add(pastern);
  hip.add(knee);
  return { root: hip, knee, pastern };
}

/**
 * Articulated hindleg: wide haunch tucked into croup -> gaskin angled back -> HOCK (bends FORWARD!) -> cannon -> pastern -> hoof.
 */
function makeHindleg(side, coatMat, darkMat, hoofMat) {
  const hip = new THREE.Group();
  hip.name = `Hindleg ${side < 0 ? 'L' : 'R'} hip`;

  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.180, 18, 14), coatMat);
  haunch.scale.set(0.84, 1.26, 1.16);
  haunch.position.set(0, -0.02, -0.02);
  haunch.castShadow = haunch.receiveShadow = true;
  hip.add(haunch);

  const upperPivot = new THREE.Group();
  upperPivot.position.set(0, -0.03, -0.02);
  const gaskinLen = 0.465;
  const gaskin = makeSegment(gaskinLen, 0.148, 0.060, { rMid: 0.106, bulgeZ: 1.18, bulgeX: 0.86, material: coatMat });
  gaskin.rotation.x = 0.24;
  upperPivot.add(gaskin);

  // Hock joint: smooth anatomical curve flowing down into cannon (no separate ball-on-stick sphere!)
  const hock = new THREE.Group();
  hock.name = `Hindleg ${side < 0 ? 'L' : 'R'} hock`;
  hock.position.set(0, -Math.cos(0.24) * (gaskinLen - 0.02), -Math.sin(0.24) * (gaskinLen - 0.02));

  const cannonLen = 0.375;
  const cannon = makeSegment(cannonLen, 0.064, 0.048, { rMid: 0.050, bulgeZ: 1.14, bulgeX: 0.86, material: darkMat });
  cannon.position.y = 0.018;
  hock.add(cannon);

  const pastern = new THREE.Group();
  pastern.name = `Hindleg ${side < 0 ? 'L' : 'R'} pastern`;
  pastern.position.set(0, -cannonLen + 0.032, 0);

  const pSeg = makeSegment(0.115, 0.050, 0.048, { rMid: 0.048, bulgeZ: 1.06, bulgeX: 0.92, material: darkMat });
  pSeg.position.y = 0.012;
  pSeg.rotation.x = -0.34;
  pastern.add(pSeg);

  const hoof = makeHoof(0.066, 0.072, hoofMat);
  hoof.position.set(0, -0.088, 0.036);
  hoof.name = `Hindleg ${side < 0 ? 'L' : 'R'} hoof`;
  pastern.add(hoof);

  hock.add(pastern);
  upperPivot.add(hock);
  hip.add(upperPivot);
  return { root: hip, knee: hock, pastern };
}

/**
 * Arched solid clay tail dock rooted deep inside the rump (no hollow back ring!).
 */
function makeTail(darkMat) {
  const g = new THREE.Group();
  g.name = 'Tail group';
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0.12),   // firmly rooted inside rump!
    new THREE.Vector3(0, -0.02, -0.08),
    new THREE.Vector3(0, -0.22, -0.17),
    new THREE.Vector3(0, -0.52, -0.17),
    new THREE.Vector3(0, -0.78, -0.14),
  ]);
  const tail = makeClosedRibbon(curve, 18, 14, (t, i, n) => {
    const r = i === 0 || i === n ? 0.004 : (0.046 + 0.050 * Math.sin(Math.pow(t, 0.85) * Math.PI));
    return { rx: r * 0.88, rz: r * 1.12 };
  }, darkMat);
  tail.name = 'Tail';
  g.add(tail);
  return g;
}

export function build({ seed = 1, coat = 'horse_bay' } = {}) {
  const random = seeded(seed);
  const root = new THREE.Group();
  root.name = 'Clay horse';

  // Use shared clay horse colours from world/materials.js (horse_bay / horse_dark)
  const coatMat = mat(coat).clone();
  coatMat.bumpMap = null;
  coatMat.roughness = 0.86;
  coatMat.name = coat;

  const darkMat = mat('horse_dark').clone();
  darkMat.bumpMap = null;
  darkMat.roughness = 0.90;
  darkMat.name = 'horse_dark';

  const hoofMat = mat('iron');
  const blazeMat = mat('ivory');

  const body = new THREE.Group();
  body.name = 'Horse body';
  body.position.set(0, 1.09, 0);
  root.add(body);

  body.add(makeBarrel(coatMat));

  // Neck rooted deep inside chest/withers so zero seam gap shows
  const neck = makeNeck(coatMat, darkMat);
  neck.position.set(0, 0.04, 0.36);
  body.add(neck);

  const head = makeHead(coatMat, darkMat, blazeMat);
  head.position.set(0, 0.57, 0.31);
  neck.add(head);

  const tail = makeTail(darkMat);
  tail.position.set(0, 0.14, -0.58);
  body.add(tail);

  // Shoulders & haunches tucked slightly inward so legs flow out of the barrel
  const fl = makeForeleg(-1, coatMat, darkMat, hoofMat);
  fl.root.position.set(0.138, -0.08, 0.45);
  const fr = makeForeleg(1, coatMat, darkMat, hoofMat);
  fr.root.position.set(-0.138, -0.08, 0.45);
  const bl = makeHindleg(-1, coatMat, darkMat, hoofMat);
  bl.root.position.set(0.148, -0.04, -0.45);
  const br = makeHindleg(1, coatMat, darkMat, hoofMat);
  br.root.position.set(-0.148, -0.04, -0.45);

  body.add(fl.root, fr.root, bl.root, br.root);

  const slight = (random() - 0.5) * 0.04;
  neck.rotation.y = slight;
  head.rotation.y = -slight * 0.6;

  // Ground absolute lowest hoof flat at exactly y = 0
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  body.position.y += -box.min.y;

  const joints = { body, neck, head, tail, fl, fr, bl, br };
  root.userData.joints = joints;
  root.userData.pose = ({
    neckPitch = 0, neckYaw = 0, headPitch = 0, headYaw = 0,
    tailPitch = 0, tailYaw = 0,
    flHip = 0, flKnee = 0, frHip = 0, frKnee = 0,
    blHip = 0, blHock = 0, brHip = 0, brHock = 0,
  } = {}) => {
    neck.rotation.set(neckPitch, neckYaw, 0);
    head.rotation.set(headPitch, headYaw, 0);
    tail.rotation.set(tailPitch, tailYaw, 0);
    fl.root.rotation.x = flHip; fl.knee.rotation.x = flKnee;
    fr.root.rotation.x = frHip; fr.knee.rotation.x = frKnee;
    bl.root.rotation.x = blHip; bl.knee.rotation.x = blHock;
    br.root.rotation.x = brHip; br.knee.rotation.x = brHock;
    return root;
  };
  root.userData.hitchHeight = 1.42;
  root.userData.backHeight = 1.41;

  return root;
}
