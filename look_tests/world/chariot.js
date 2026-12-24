import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'Light two-wheeled chariot',
  role: 'stands on',
  size: [1.78, 1.56, 3.05],
  source: 'TEXT: Rehoboam fled in his chariot to Jerusalem (1 Kings 12:18). DIG: Late Bronze / Iron Age Levantine-Egyptian light 2-wheeled chariot (6-spoke wheels, open back, curved draught pole, 2-horse withers yoke). GUESS: leather quiver detail, warm terracotta leather cab panels tuned for two 1.8 m cast members.',
  by: 'antigravity',
};

/**
 * Helper: builds a TubeGeometry whose open start/end rings are capped cleanly with rounded spheres
 * (prevents open-pipe warnings and gives hand-finished clay ends).
 */
function makeCappedTube(curve, tubularSegments, radius, radialSegments, material, capMat = material) {
  const grp = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false), material);
  tube.castShadow = tube.receiveShadow = true;
  grp.add(tube);
  for (const t of [0, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.99, radialSegments, 8), capMat);
    cap.position.copy(curve.getPoint(t));
    grp.add(cap);
  }
  return grp;
}

/**
 * Builds one closed 6-spoke chariot wheel centered at (0,0,0) with axle along X.
 * Spokes stop strictly inside hub and felloe; axle cap closes the outer face.
 */
function makeWheel(axleMat, woodMat, tyreMat, hubMat) {
  const wheel = new THREE.Group();
  const rMid = 0.448;
  const felloeTube = 0.032;

  const felloe = new THREE.Mesh(new THREE.TorusGeometry(rMid, felloeTube, 12, 36), woodMat);
  felloe.rotation.y = Math.PI / 2;
  felloe.name = 'Wheel felloe';
  felloe.castShadow = felloe.receiveShadow = true;
  wheel.add(felloe);

  const tyre = new THREE.Mesh(new THREE.TorusGeometry(rMid + 0.025, 0.013, 10, 36), tyreMat);
  tyre.rotation.y = Math.PI / 2;
  tyre.name = 'Bronze tyre';
  tyre.castShadow = tyre.receiveShadow = true;
  wheel.add(tyre);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.21, 16), woodMat);
  hub.rotation.z = Math.PI / 2;
  hub.name = 'Wheel hub';
  hub.castShadow = hub.receiveShadow = true;
  wheel.add(hub);

  for (const s of [-1, 1]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.073, 0.073, 0.034, 16), hubMat);
    band.rotation.z = Math.PI / 2;
    band.position.x = s * 0.078;
    wheel.add(band);
  }

  // Six tapered spokes spanning strictly from hub core (0.04) to felloe core (0.442)
  const spokeLen = 0.402;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.022, spokeLen, 10), woodMat);
    const mid = 0.241;
    spoke.position.set(0, Math.cos(ang) * mid, Math.sin(ang) * mid);
    spoke.rotation.x = ang;
    spoke.name = `Spoke ${i + 1}`;
    spoke.castShadow = spoke.receiveShadow = true;
    wheel.add(spoke);
  }

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), axleMat);
  cap.scale.set(0.72, 1, 1);
  cap.position.x = 0.112;
  cap.name = 'Axle cap';
  wheel.add(cap);

  return wheel;
}

/**
 * Builds the thick D-shaped cab breastwork facing FORWARD (+Z curved bow, -Z open back!).
 * Note: rotateX(Math.PI / 2) maps XY shape (+Y -> +Z world, extrude depth -> -Y world) with
 * outward normals intact (never use negative scale!).
 */
function makeCabBody(floorY, hideMat, woodMat, bronzeMat, trimMat, ropeMat) {
  const g = new THREE.Group();
  g.name = 'Chariot cab';

  const innerR = 0.53;
  const wallThick = 0.040; // thinner stretched hide panel so bent-wood frame stands proud!
  const outerR = innerR + wallThick;
  const straightBack = 0.34;
  const wallH = 0.84;

  // Solid D-shaped floor platform (+Y arc -> +Z front bow, -straightBack -> -Z open back!)
  const floorOuter = innerR + 0.064;
  const floorShape = new THREE.Shape();
  floorShape.moveTo(-floorOuter, -straightBack);
  floorShape.lineTo(floorOuter, -straightBack);
  floorShape.lineTo(floorOuter, 0);
  floorShape.absarc(0, 0, floorOuter, 0, Math.PI, false);
  floorShape.lineTo(-floorOuter, -straightBack);

  const floorGeo = new THREE.ExtrudeGeometry(floorShape, {
    depth: 0.062,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 24,
  });
  floorGeo.rotateX(Math.PI / 2);
  floorGeo.computeVertexNormals();
  const floorMesh = new THREE.Mesh(floorGeo, woodMat);
  floorMesh.position.y = floorY + 0.062;
  floorMesh.name = 'Cab floor';
  floorMesh.castShadow = floorMesh.receiveShadow = true;
  g.add(floorMesh);

  // W47: Stretched weathered rawhide wall panels (recessed slightly inside bent-wood ribs & rails!)
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-outerR, -straightBack);
  wallShape.lineTo(-outerR, 0);
  wallShape.absarc(0, 0, outerR, Math.PI, 0, true);
  wallShape.lineTo(outerR, -straightBack);
  wallShape.lineTo(innerR, -straightBack);
  wallShape.lineTo(innerR, 0);
  wallShape.absarc(0, 0, innerR, 0, Math.PI, false);
  wallShape.lineTo(-innerR, -straightBack);
  wallShape.closePath();

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: wallH - 0.04,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 28,
  });
  wallGeo.rotateX(Math.PI / 2);
  wallGeo.computeVertexNormals();
  const wallMesh = new THREE.Mesh(wallGeo, hideMat);
  wallMesh.position.y = floorY + 0.072 + (wallH - 0.04);
  wallMesh.name = 'Stretched hide panels';
  wallMesh.castShadow = wallMesh.receiveShadow = true;
  g.add(wallMesh);

  // Bent-wood bottom sill & top handrail rim proud of the rawhide panels
  const midR = innerR + 0.022;
  const makeArchPts = rad => {
    const pts = [new THREE.Vector3(-rad, 0, -straightBack), new THREE.Vector3(-rad, 0, 0)];
    for (let i = 1; i < 16; i++) {
      const a = Math.PI - (i / 16) * Math.PI;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, 0, Math.sin(a) * rad));
    }
    pts.push(new THREE.Vector3(rad, 0, 0), new THREE.Vector3(rad, 0, -straightBack));
    return pts;
  };
  const sillTube = makeCappedTube(new THREE.CatmullRomCurve3(makeArchPts(midR + 0.018)), 34, 0.030, 8, woodMat);
  sillTube.position.y = floorY + 0.088;
  sillTube.name = 'Bottom wood sill';
  g.add(sillTube);

  const rimTube = makeCappedTube(new THREE.CatmullRomCurve3(makeArchPts(midR)), 36, 0.042, 10, woodMat);
  rimTube.position.y = floorY + 0.064 + wallH;
  rimTube.name = 'Top bent-wood handrail';
  g.add(rimTube);

  // Mid-height royal crimson/gold trim strap hugging the stretched hide outside
  const bandPts = makeArchPts(outerR + 0.008);
  const bandTube = makeCappedTube(new THREE.CatmullRomCurve3(bandPts), 32, 0.016, 8, trimMat);
  bandTube.position.y = floorY + 0.064 + wallH * 0.56;
  bandTube.name = 'Royal trim band';
  g.add(bandTube);

  // W47: Five visible vertical bent-wood frame ribs standing proud outside the hide + visible rope lashings!
  const ribAngles = [0.22, 0.62, 1.0, 1.38, 1.78].map(u => u * Math.PI * 0.5);
  const ribR = outerR + 0.012;
  for (let i = 0; i < ribAngles.length; i++) {
    const a = ribAngles[i];
    const rx = Math.cos(a) * ribR;
    const rz = Math.sin(a) * ribR;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, wallH - 0.02, 10), i === 2 ? bronzeMat : woodMat);
    rib.position.set(rx, floorY + 0.07 + wallH * 0.5, rz);
    rib.name = `Frame rib ${i + 1}`;
    rib.castShadow = rib.receiveShadow = true;
    g.add(rib);

    // W47 v2: Thicker rope lashing wraps securing each rib to top handrail and bottom sill (bold double band on front 3 ribs!)
    const isFront = i >= 1 && i <= 3;
    const lashR = isFront ? 0.016 : 0.013;
    for (const ly of [floorY + 0.062 + wallH, floorY + 0.095]) {
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.038, lashR, 9, 14), ropeMat);
      lash.position.set(rx, ly, rz);
      lash.rotation.x = Math.PI / 2;
      lash.name = `Rib lashing ${i + 1}`;
      lash.castShadow = true;
      g.add(lash);

      if (isFront) {
        const lash2 = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.012, 8, 14), ropeMat);
        lash2.position.set(rx, ly - (ly > floorY + 0.5 ? 0.024 : -0.024), rz);
        lash2.rotation.x = Math.PI / 2;
        lash2.rotation.y = 0.25;
        lash2.name = `Rib cross-lashing ${i + 1}`;
        lash2.castShadow = true;
        g.add(lash2);
      }
    }
  }

  // Rear corner posts capping the open back ends cleanly + thick top/bottom lashing collars
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, wallH + 0.08, 12), woodMat);
    post.position.set(s * midR, floorY + 0.05 + wallH * 0.5, -straightBack);
    post.name = `Rear post ${s < 0 ? 'L' : 'R'}`;
    post.castShadow = post.receiveShadow = true;
    g.add(post);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), bronzeMat);
    finial.position.set(s * midR, floorY + 0.09 + wallH, -straightBack);
    finial.name = `Rear finial ${s < 0 ? 'L' : 'R'}`;
    g.add(finial);

    for (const ly of [floorY + 0.14, floorY + wallH - 0.02]) {
      const pLash = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.014, 8, 14), ropeMat);
      pLash.rotation.x = Math.PI / 2;
      pLash.position.set(s * midR, ly, -straightBack);
      pLash.castShadow = true;
      g.add(pLash);
    }
  }

  return g;
}

/**
 * Story detail: leather quiver strapped diagonally onto the outer right side of the cab.
 */
function makeQuiver(floorY, leatherMat, ropeMat, woodMat, creamMat) {
  const q = new THREE.Group();
  q.name = 'Side quiver';

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.56, 14), leatherMat);
  body.castShadow = body.receiveShadow = true;
  q.add(body);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 8, 16), leatherMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.275;
  q.add(rim);

  for (const ry of [-0.14, 0.14]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(ry < 0 ? 0.064 : 0.071, 0.012, 8, 16), ropeMat);
    strap.rotation.x = Math.PI / 2;
    strap.position.y = ry;
    q.add(strap);
  }

  for (let i = 0; i < 3; i++) {
    const ang = (i - 1) * 0.07;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.34, 8), woodMat);
    shaft.position.set((i - 1) * 0.022, 0.32 + (i === 1 ? 0.04 : 0), (i % 2 ? 0.014 : -0.014));
    shaft.rotation.z = ang;
    q.add(shaft);

    const fletch = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.075, 0.008), creamMat);
    fletch.position.set(shaft.position.x + Math.sin(-ang) * 0.13, shaft.position.y + 0.13, shaft.position.z);
    fletch.rotation.z = ang;
    q.add(fletch);
  }

  q.position.set(0.618, floorY + 0.48, 0.08);
  q.rotation.set(0.28, 0, -0.05);
  return q;
}

export function build({ seed = 1, rich = false } = {}) {
  const random = seeded(seed);
  const g = new THREE.Group();
  g.name = 'Light chariot';

  const woodMat = mat('cedar').clone(); woodMat.name = 'cedar';
  const darkWoodMat = mat('cedar_dark').clone(); darkWoodMat.name = 'cedar_dark';
  // W47: Weathered stretched rawhide panels (clearly distinct from bent cedar wood frame!)
  const hideMat = mat(rich ? 'royal_purple' : 'wool_cream').clone();
  if (!rich) hideMat.color.set('#c8ae82');
  hideMat.roughness = 0.88;
  hideMat.name = rich ? 'royal_purple' : 'wool_cream';
  const trimMat = mat(rich ? 'gold' : 'crimson');
  const bronzeMat = mat('bronze');
  const ropeMat = mat('rope');
  const creamMat = mat('wool_cream');

  const wheelRadius = 0.489;
  const axleY = wheelRadius;
  const floorY = axleY + 0.01;
  const axleZ = -0.06;

  // Rear axle stops cleanly INSIDE the outer bronze hub caps (1.42 m wide, zero poke-through!)
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.42, 14), darkWoodMat);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, axleY, axleZ);
  axle.name = 'Main axle';
  axle.castShadow = axle.receiveShadow = true;
  g.add(axle);

  const leftWheel = makeWheel(bronzeMat, woodMat, bronzeMat, bronzeMat);
  leftWheel.position.set(-0.74, axleY, axleZ);
  leftWheel.rotation.y = Math.PI;
  leftWheel.rotation.x = (random() - 0.5) * 0.25;
  leftWheel.name = 'Left wheel';
  g.add(leftWheel);

  const rightWheel = makeWheel(bronzeMat, woodMat, bronzeMat, bronzeMat);
  rightWheel.position.set(0.74, axleY, axleZ);
  rightWheel.rotation.x = (random() - 0.5) * 0.25;
  rightWheel.name = 'Right wheel';
  g.add(rightWheel);

  g.add(makeCabBody(floorY, hideMat, woodMat, bronzeMat, trimMat, ropeMat));

  // Curved draught pole rising cleanly to top of horse withers/neck base (~1.50 m)
  const hitchY = 1.50;
  const hitchZ = 2.30;
  const poleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, axleY + 0.01, -0.26),
    new THREE.Vector3(0, axleY + 0.02, 0.58),
    new THREE.Vector3(0, 0.72, 1.18),
    new THREE.Vector3(0, 1.22, 1.76),
    new THREE.Vector3(0, hitchY, hitchZ),
  ]);
  const pole = makeCappedTube(poleCurve, 28, 0.036, 12, woodMat);
  pole.name = 'Draught pole';
  g.add(pole);

  // W47: Brace strap starts strictly OUTSIDE the bronze front bow rib (z = 0.635, no 6.6 cm shared space!)
  const braceCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, floorY + 0.90, 0.640),
    new THREE.Vector3(0, 1.18, 1.16),
    new THREE.Vector3(0, 1.18, 1.66),
  ]);
  const brace = makeCappedTube(braceCurve, 14, 0.015, 8, ropeMat);
  brace.name = 'Pole brace strap';
  g.add(brace);

  // Twin-horse carved yoke crossbar seated cleanly ON TOP of the pole tip (withers crest!)
  const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 1.56, 12), woodMat);
  yoke.rotation.z = Math.PI / 2;
  yoke.position.set(0, hitchY + 0.034, hitchZ);
  yoke.name = 'Yoke crossbar';
  yoke.castShadow = yoke.receiveShadow = true;
  g.add(yoke);

  for (const s of [-1, 1]) {
    const yf = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), bronzeMat);
    yf.position.set(s * 0.79, hitchY + 0.034, hitchZ);
    g.add(yf);
  }

  for (const off of [-0.04, 0.04]) {
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.011, 8, 14), ropeMat);
    lash.position.set(off, hitchY + 0.018, hitchZ);
    lash.rotation.y = Math.PI / 2;
    g.add(lash);
  }

  // Curved leather neck-yoke saddles curving gently over each horse's neck crest (x = ±0.46 m)
  for (const s of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.024, 8, 16, Math.PI), darkWoodMat);
    pad.position.set(s * 0.46, hitchY + 0.015, hitchZ);
    pad.rotation.z = Math.PI;
    pad.name = `Yoke pad ${s < 0 ? 'L' : 'R'}`;
    g.add(pad);
  }

  g.add(makeQuiver(floorY, mat('earth_dark'), ropeMat, woodMat, creamMat));

  g.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g);
  const shift = -box.min.y;
  g.children.forEach(ch => { ch.position.y += shift; });

  g.userData.anchor = {
    floorY: floorY + 0.062 + shift,
    driver: [-0.26, floorY + 0.062 + shift, 0.02],
    passenger: [0.26, floorY + 0.062 + shift, -0.02],
    hitch: [0, hitchY + shift, hitchZ],
    horseOffsets: [[-0.46, 0, 2.00], [0.46, 0, 2.00]],
  };
  return g;
}
