// look_tests/cast_new/antigravity.js — Two finished clay characters built from scratch to MAKING_STANDARD.md
// Focused per Claude's review on the two crowd characters Kerry wants for this film:
//   1. boaz_old    — The very old man bent like a question mark (1.60 m stooped): smooth spline-sculpted
//                    weathered rectangular skull (zero polygon corners), prominent hooked nose, low-set ears,
//                    continuous sculpted white hair-fringe, integrated drop-beard, weighted pleated wool robe
//                    & hunched mantle with real cloth grain, seamless shoulder-to-cuff sleeves, kit hands & feet.
//   2. naomi_child — Small street child (1.18 m): smooth round-cheeked skull, cohesive sculpted clay curls,
//                    huge curious eyes, dynamic 3D curved clay mouth (5 distinct faces!), weighted pleated
//                    woven tunic with real cloth grain, seamless shoulder-to-cuff arms, kit hands & feet.
//
// Format: export const WHO, export function build(who, { THREE, clay, M, lathe })

import { buildCharacter, knit, smoothSeams } from '../kit/claychar.js';
import { sandalFoot } from '../kit/feet.js';

export const WHO = ['boaz_old', 'naomi_child'];

// Matte hand-pressed clay skin / hair material (zero plastic sheen)
function skinMat(clay, hex, extra = {}) {
  return clay(hex, { roughness: 0.72, clearcoat: 0, sheen: 0.04, bumpScale: 0.55, ...extra });
}

// Matte woven wool / linen cloth material with subtle tactile weave grain (never a smooth plastic cone!)
function clothMat(hex, rep = [14, 9]) {
  return knit(hex, rep);
}

// Genuine kit sculpted hands (palm + 4 fingers + thumb) extracted from kit/claychar.js
function makeKitHands(skinHex) {
  const tmp = buildCharacter({ skin: skinHex });
  const hL = tmp.arms[0].hand.g;
  const hR = tmp.arms[1].hand.g;
  hL.removeFromParent();
  hR.removeFromParent();
  return { L: hL, R: hR };
}

// Ultra-smooth spline-sampled LatheGeometry (64 vertical x 64 radial + smoothSeams) — ZERO polygon corners!
function smoothLathe(THREE, ctrlPts, radialSegs = 64, verticalSegs = 64) {
  const curve = new THREE.SplineCurve(ctrlPts.map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = curve.getPoints(verticalSegs).map(p => new THREE.Vector2(Math.max(0.0004, p.x), p.y));
  const geo = new THREE.LatheGeometry(pts, radialSegs, Math.PI, Math.PI * 2);
  return smoothSeams(geo);
}

// Weighted, pleated clay garment (robe or tunic):
//   - Dense 64x56 spline lathe with soft broad vertical drape folds deepening toward the thick rolled hem
//   - Subtle gravity blousing just above the waist belt (zero smooth-cone stiffness!)
//   - Stores rest vertices so stride() can kick the front hem naturally over the advancing foot!
function buildWeightedGarment(THREE, ctrlPts, material, opts = {}) {
  const {
    scaleX = 1.0, scaleZ = 0.92,
    foldCount = 7, foldAmp = 0.014,
    beltY = 0.68, hemY = 0.08,
    blouseAmp = 0.012,
    tiltX = 0, shiftZ = 0,
  } = opts;

  const geo = smoothLathe(THREE, ctrlPts, 64, 56);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * scaleX;
    const y = pos.getY(i);
    let z = pos.getZ(i) * scaleZ;
    const an = Math.atan2(x, z);
    const r = Math.hypot(x, z);

    if (r > 0.02) {
      // Broad soft vertical pleats below the belt, deepest near the hem
      const belowBelt = Math.max(0, Math.min(1, (beltY - y) / Math.max(0.05, beltY - hemY)));
      const pleat = foldAmp * Math.pow(belowBelt, 1.35) * (0.55 * Math.cos(an * foldCount + 0.4 * Math.sin(an * 2)) + 0.45 * Math.cos(an * (foldCount - 2) - 0.7));

      // Gentle cloth blousing pooling just above the waist belt
      const aboveBelt = Math.exp(-(((y - (beltY + 0.065)) / 0.06) ** 2));
      const blouse = blouseAmp * aboveBelt * (0.85 + 0.15 * Math.cos(an * 5));

      // Subtle organic clay asymmetry so it never reads machine-turned
      const organic = 0.003 * Math.sin(y * 9.0 + an * 3.0);

      const dr = pleat + blouse + organic;
      x += (x / r) * dr;
      z += (z / r) * dr;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  smoothSeams(geo);

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = mesh.receiveShadow = true;
  if (tiltX) mesh.rotation.x = tiltX;
  if (shiftZ) mesh.position.z = shiftZ;
  mesh.userData.base = pos.array.slice();
  return mesh;
}

// ONE CONTINUOUS SKIN from shoulder socket through elbow to wrist cuff (ZERO plugged-on shoulder balls!).
// Dynamically re-skins along a smooth 3D Catmull-Rom curve whenever setArm() poses the arm,
// flaring softly into the torso at t=0 and meeting the kit hand cleanly at t=1!
function buildContinuousArm(THREE, M, cfg, parent, sideSign, kitHand) {
  const {
    sx, sy, sz, upperLen, foreLen,
    rFlare, rSh, rEl, rWr,
    sleeveMat, skinMat: skMat, bareForearm = false, cuffHex = null,
    handScale = 1.0, clay,
  } = cfg;

  const rootG = new THREE.Group();
  parent.add(rootG);

  const segsU = 24, segsV = 20;
  // Build one continuous sleeve/arm mesh (and if bareForearm, split seamlessly at sleeveEnd = 0.48 with a rolled cuff!)
  const sleeveEnd = bareForearm ? 0.48 : 1.0;

  function makeTubeGeom(tStart, tEnd, rings) {
    const geo = new THREE.BufferGeometry();
    const verts = new Float32Array((rings + 1) * (segsV + 1) * 3);
    const uvs = new Float32Array((rings + 1) * (segsV + 1) * 2);
    const idx = [];
    for (let i = 0; i <= rings; i++) {
      const u = i / rings;
      for (let j = 0; j <= segsV; j++) {
        const v = j / segsV;
        const k = i * (segsV + 1) + j;
        uvs[k * 2] = v * 2.0;
        uvs[k * 2 + 1] = (tStart + (tEnd - tStart) * u) * 3.0;
      }
    }
    for (let i = 0; i < rings; i++) {
      for (let j = 0; j < segsV; j++) {
        const a = i * (segsV + 1) + j, b = a + 1, c = a + (segsV + 1), d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    return geo;
  }

  const sleeveGeo = makeTubeGeom(0, sleeveEnd, bareForearm ? 14 : segsU);
  const sleeveMesh = M(sleeveGeo, sleeveMat, rootG);

  let foreGeo = null;
  if (bareForearm) {
    foreGeo = makeTubeGeom(sleeveEnd - 0.04, 1.0, 14);
    M(foreGeo, skMat, rootG);
  }

  // Optional solid cuff ring positioned dynamically at the sleeve edge
  let cuffRing = null;
  if (cuffHex) {
    cuffRing = M(new THREE.TorusGeometry(rWr * 1.05, rWr * 0.22, 12, 24), skinMat(clay, cuffHex), rootG);
  }

  // Wrist group holding the genuine kit hand
  const wrG = new THREE.Group();
  rootG.add(wrG);
  M(new THREE.SphereGeometry(rWr * 0.90, 14, 12), skMat, wrG);
  kitHand.scale.setScalar(1.22 * handScale);
  kitHand.position.set(0, 0.004, 0);
  wrG.add(kitHand);

  const radiusAt = t => {
    if (t < 0.16) {
      // Smoothly flares INTO the torso shoulder so there is ZERO plugged-on ball seam!
      const k = 1 - t / 0.16;
      return rSh + (rFlare - rSh) * k * k;
    }
    if (t < 0.52) {
      const k = (t - 0.16) / 0.36;
      return rSh + (rEl - rSh) * k;
    }
    const k = (t - 0.52) / 0.48;
    return rEl + (rWr - rEl) * k;
  };

  function updateTube(geo, curve, tStart, tEnd, rings) {
    const pos = geo.attributes.position;
    const frames = curve.computeFrenetFrames(rings, false);
    const p = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3();
    for (let i = 0; i <= rings; i++) {
      const u = i / rings;
      const t = tStart + (tEnd - tStart) * u;
      curve.getPointAt(t, p);
      // Use stable world-referenced frame to prevent twist artifacts
      const tang = curve.getTangentAt(t).normalize();
      const ref = Math.abs(tang.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
      n.crossVectors(tang, ref).normalize();
      b.crossVectors(tang, n).normalize();
      const rad = radiusAt(t);
      for (let j = 0; j <= segsV; j++) {
        const ang = (j / segsV) * Math.PI * 2;
        const ca = Math.cos(ang) * rad, sa = Math.sin(ang) * rad;
        const k = i * (segsV + 1) + j;
        pos.setXYZ(k, p.x + n.x * ca + b.x * sa, p.y + n.y * ca + b.y * sa, p.z + n.z * ca + b.z * sa);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  function poseArm({ fwd = 0.12, out = 0.14, bend = 0.35 } = {}) {
    // 4-point continuous curve: deep inside torso -> shoulder -> elbow -> wrist
    const p0 = new THREE.Vector3(sideSign * (sx - rFlare * 0.72), sy + 0.008, sz);
    const p1 = new THREE.Vector3(sideSign * (sx + 0.012), sy - 0.015, sz);

    const shEuler = new THREE.Euler(-fwd, 0, sideSign * out, 'XYZ');
    const uVec = new THREE.Vector3(0, -upperLen, 0).applyEuler(shEuler);
    const p2 = p1.clone().add(uVec);

    const elEuler = new THREE.Euler(-(fwd + bend), 0, sideSign * (out * 0.65), 'XYZ');
    const fVec = new THREE.Vector3(0, -foreLen, 0).applyEuler(elEuler);
    const p3 = p2.clone().add(fVec);

    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3], false, 'centripetal', 0.45);
    updateTube(sleeveGeo, curve, 0, sleeveEnd, bareForearm ? 14 : segsU);
    if (foreGeo) updateTube(foreGeo, curve, sleeveEnd - 0.04, 1.0, 14);

    // Orient wrist & kit hand smoothly along the forearm tangent
    const endTan = curve.getTangentAt(1.0).normalize();
    wrG.position.copy(p3);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), endTan);
    wrG.quaternion.copy(q);

    if (cuffRing) {
      const ct = bareForearm ? sleeveEnd : 0.93;
      cuffRing.position.copy(curve.getPointAt(ct));
      const cTan = curve.getTangentAt(ct).normalize();
      cuffRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cTan);
    }
  }

  return { poseArm, wrG };
}

// Expressive clay face rig with real curved lids, flush brows, and either:
//   - dynamic 3D curved clay mouth (for unbearded faces: unmistakable quiet / sad / smug / afraid / angry!)
//   - or articulated clay moustache + visible open dark mouth (for bearded faces!)
function buildFaceRig(THREE, clay, M, head, spec) {
  const {
    skinHex, browHex, lipHex,
    eyeX, eyeY, eyeZ, eyeR, eyeSquashY = 1.0, eyeTiltZ = 0,
    browY, browZ, browW, browThick,
    mouthY, mouthZ, mouthW,
    beardSide = null,
  } = spec;

  const skM = skinMat(clay, skinHex);
  const whiteM = clay('#f5efe3', { roughness: 0.42, clearcoat: 0, sheen: 0, bumpScale: 0 });
  const pupilM = clay('#141210', { roughness: 0.25, clearcoat: 0, sheen: 0, bumpScale: 0 });
  const browM = skinMat(clay, browHex);
  const lipM = skinMat(clay, lipHex || skinHex);
  const darkM = clay('#2b1412', { roughness: 0.95, bumpScale: 0 });

  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.position.set(s * eyeX, eyeY, eyeZ);
    g.rotation.z = s * eyeTiltZ;
    head.add(g);

    const ball = M(new THREE.SphereGeometry(eyeR, 28, 22), whiteM, g);
    ball.scale.set(1.0, eyeSquashY, 0.88);

    const aim = new THREE.Group();
    g.add(aim);
    const pupil = M(new THREE.SphereGeometry(eyeR * 0.36, 20, 16), pupilM, aim);
    pupil.scale.set(1.0, 1.0, 0.45);
    pupil.position.z = eyeR * 0.84;

    const topPivot = new THREE.Group();
    g.add(topPivot);
    const topLid = M(
      new THREE.SphereGeometry(eyeR * 1.11, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      skM,
      topPivot
    );
    topLid.scale.set(1.04, eyeSquashY * 1.03, 0.96);

    const botPivot = new THREE.Group();
    g.add(botPivot);
    const botLid = M(
      new THREE.SphereGeometry(eyeR * 1.09, 28, 14, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38),
      skM,
      botPivot
    );
    botLid.scale.set(1.04, eyeSquashY * 1.02, 0.95);

    return { g, aim, topPivot, botPivot, s };
  });

  const brows = [-1, 1].map(s => {
    const p = new THREE.Group();
    p.position.set(s * eyeX * 1.02, browY, browZ);
    head.add(p);
    const bar = M(new THREE.CapsuleGeometry(browThick, browW, 10, 18), browM, p);
    bar.rotation.z = Math.PI / 2;
    bar.scale.set(1.0, 1.0, 0.72);
    return { p, s, y0: browY };
  });

  const mouthG = new THREE.Group();
  mouthG.position.set(0, mouthY, mouthZ);
  head.add(mouthG);

  const cavity = M(new THREE.SphereGeometry(mouthW * 0.44, 20, 16), darkM, mouthG);
  cavity.scale.set(1.05, 0.14, 0.45);
  cavity.position.z = -0.002;

  // Dynamic curved clay lip meshes (for unbearded faces)
  let upLipMesh = null, loLipMesh = null;
  if (!beardSide) {
    upLipMesh = M(new THREE.BufferGeometry(), lipM, mouthG);
    loLipMesh = M(new THREE.BufferGeometry(), lipM, mouthG);
  }

  function rebuildCurvedLips(joy, sad, angry, open) {
    const hw = mouthW * (0.56 + joy * 0.16 - open * 0.14);
    const cornerY = joy * 0.022 - sad * 0.020 - angry * 0.014;
    const midUpY = 0.004 + open * 0.016 - angry * 0.004;
    const midLoY = -0.006 - open * 0.028 - sad * 0.004;
    // Hug the front skull curvature (outer corners tuck back slightly in -z!)
    const zBack = -hw * hw * 2.2;
    const upCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-hw, cornerY, zBack),
      new THREE.Vector3(-hw * 0.48, (cornerY + midUpY) * 0.55, zBack * 0.22 + 0.004),
      new THREE.Vector3(0, midUpY, 0.006),
      new THREE.Vector3(hw * 0.48, (cornerY + midUpY) * 0.55, zBack * 0.22 + 0.004),
      new THREE.Vector3(hw, cornerY, zBack),
    ]);
    const loCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-hw * 0.94, cornerY - 0.002, zBack),
      new THREE.Vector3(-hw * 0.44, (cornerY + midLoY) * 0.55, zBack * 0.22 + 0.003),
      new THREE.Vector3(0, midLoY, 0.005),
      new THREE.Vector3(hw * 0.44, (cornerY + midLoY) * 0.55, zBack * 0.22 + 0.003),
      new THREE.Vector3(hw * 0.94, cornerY - 0.002, zBack),
    ]);
    if (upLipMesh.geometry) upLipMesh.geometry.dispose();
    if (loLipMesh.geometry) loLipMesh.geometry.dispose();
    upLipMesh.geometry = new THREE.TubeGeometry(upCurve, 20, 0.0095, 10, false);
    loLipMesh.geometry = new THREE.TubeGeometry(loCurve, 20, 0.0105, 10, false);
  }

  function setFace({ look = [0, 0], lid = 0, raise = 0, sad = 0, angry = 0, joy = 0, open = 0 } = {}) {
    const lx = Math.max(-1, Math.min(1, look[0] || 0));
    const ly = Math.max(-1, Math.min(1, look[1] || 0));

    eyes.forEach(({ aim, topPivot, botPivot, s }) => {
      aim.rotation.y = lx * 0.40;
      aim.rotation.x = -ly * 0.28;
      // Clean lid closure for smug/sad/angry and wide-eyed opening for afraid
      const topClose = -0.52 + lid * 0.85 - raise * 0.22 + sad * 0.18 + angry * 0.28 + joy * 0.14;
      topPivot.rotation.x = Math.max(-0.92, Math.min(0.48, topClose));
      topPivot.rotation.z = s * (sad * 0.30 - angry * 0.34);
      botPivot.rotation.x = -(joy * 0.14 + angry * 0.10);
    });

    brows.forEach(({ p, s, y0 }) => {
      // Asymmetrical subtle smug lift on left brow when joy > 0.3
      const smugLift = (s === 1 ? 0.014 : -0.003) * joy;
      const lift = raise * 0.026 + sad * 0.014 - angry * 0.016 + smugLift;
      p.position.y = y0 + lift;
      p.position.z = browZ - Math.max(0, lift) * 0.25 + angry * 0.008;
      p.rotation.z = s * (-sad * 0.38 + angry * 0.42 - joy * 0.06);
    });

    const o = Math.max(0, Math.min(1, open));
    if (!beardSide) {
      rebuildCurvedLips(joy, sad, angry, o);
      cavity.scale.y = 0.08 + o * 1.15;
      cavity.scale.x = 0.95 - o * 0.18 + joy * 0.25;
      cavity.position.y = -o * 0.006 + joy * 0.006 - sad * 0.005;
      cavity.position.z = -0.003 + o * 0.009;
    } else {
      cavity.scale.y = 0.08 + o * 1.35;
      cavity.scale.x = 0.90 + o * 0.28;
      cavity.position.y = -0.004;
      cavity.position.z = 0.018 + o * 0.018;
      beardSide.forEach(({ g, s, y0 }) => {
        g.rotation.z = s * (0.34 * joy - 0.18 * sad - 0.14 * angry);
        g.position.y = y0 + 0.008 * joy + 0.010 * o;
      });
    }
  }

  setFace({});
  return { setFace, eyes, brows, mouthG };
}

function attachControls(root, body, head, armL, armR, footL, footR, faceRig, garment, defaults = {}) {
  const baseBodyY = body.position.y;
  const baseLean = defaults.lean || 0;
  const baseL = defaults.armL || { fwd: 0.12, out: 0.14, bend: 0.34 };
  const baseR = defaults.armR || { fwd: 0.12, out: 0.14, bend: 0.34 };

  function setArm(side, pose = {}) {
    const a = side === 'L' ? armL : armR;
    const d = side === 'L' ? baseL : baseR;
    if (a) a.poseArm({ fwd: pose.fwd ?? d.fwd, out: pose.out ?? d.out, bend: pose.bend ?? d.bend });
  }
  setArm('L', baseL);
  setArm('R', baseR);

  function setHead({ nod = 0, turn = 0, tilt = 0 } = {}) { head.rotation.set(nod, turn, tilt); }
  function setBody({ lean = baseLean, sway = 0, twist = 0, bob = 0, shift = 0 } = {}) {
    body.rotation.set(lean, twist, sway);
    body.position.x = shift;
    body.position.y = baseBodyY + bob;
  }

  function stride(dist, amt = 1, S = defaults.stepLen || 0.72) {
    const ph = ((dist / S) % 1 + 1) % 1;
    const w = ph * Math.PI * 2;
    const A = S * 0.23;
    const moveFoot = (f, p) => {
      if (!f) return;
      if (p < 0.5) {
        const s = p * 2;
        f.position.z = A * (1 - 2 * s) * amt;
        f.position.y = 0;
        f.rotation.x = s < 0.18 ? -0.16 * (1 - s / 0.18) * amt : s > 0.78 ? 0.20 * ((s - 0.78) / 0.22) * amt : 0;
      } else {
        const k = (p - 0.5) * 2;
        const sm = k * k * (3 - 2 * k);
        f.position.z = (-A + 2 * A * sm) * amt;
        f.position.y = 0.040 * Math.sin(Math.PI * k) * amt;
        f.rotation.x = (0.20 * (1 - sm) - 0.16 * sm) * amt;
      }
    };
    moveFoot(footL, ph);
    moveFoot(footR, (ph + 0.5) % 1);

    // Subtle front hem kick over whichever foot is advancing
    if (garment && garment.userData.base) {
      const pos = garment.geometry.attributes.position;
      const B = garment.userData.base;
      const hemMax = defaults.hemKickY || 0.48;
      for (let i = 0; i < pos.count; i++) {
        const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2];
        let dz = 0;
        if (y < hemMax && z > 0) {
          const t = (hemMax - y) / Math.max(0.1, hemMax - 0.06);
          const fr = Math.min(1, z / 0.18);
          for (const f of [footL, footR]) {
            const e = Math.max(0, f.position.z - 0.02);
            dz = Math.max(dz, e * 0.55 * t * t * fr * Math.exp(-(((x - f.position.x) / 0.14) ** 2)));
          }
        }
        pos.setXYZ(i, x, y, z + dz);
      }
      pos.needsUpdate = true;
      garment.geometry.computeVertexNormals();
    }

    const half = (ph * 2) % 1;
    const bob = (half < 0.25 ? -0.020 * (half / 0.25) : -0.020 + 0.032 * Math.sin(((half - 0.25) / 0.75) * Math.PI)) * amt;
    const sw = Math.cos(w) * (defaults.armSwing || 0.34) * amt;
    return {
      bob, sway: 0, shift: Math.sin(w) * 0.020 * amt, twist: Math.cos(w) * 0.06 * amt, swing: sw,
      armL: { fwd: baseL.fwd - sw, out: baseL.out, bend: baseL.bend + Math.max(0, -sw) * 0.22 },
      armR: { fwd: baseR.fwd + sw, out: baseR.out, bend: baseR.bend + Math.max(0, sw) * 0.22 },
    };
  }

  return { root, head, body, setFace: faceRig.setFace, setArm, setHead, setBody, stride };
}

// =========================================================================
// 1. BOAZ_OLD — The Very Old Man ("bent like a question mark", 1.60 m)
// =========================================================================
function buildBoazOld({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#b67a56', beardHex = '#ddd6c8', robeHex = '#6c5c4a', cloakHex = '#8d7a5f', trimHex = '#483b2e';
  const skM = skinMat(clay, skinHex), beardM = skinMat(clay, beardHex);
  const robeM = clothMat(robeHex, [16, 10]), cloakM = clothMat(cloakHex, [14, 8]);

  // Weighted pleated wool lower robe (real weave grain + broad vertical hem falls + waist blousing!)
  const lowerRobe = buildWeightedGarment(THREE, [
    [0.245, 0.075], [0.258, 0.12], [0.248, 0.28], [0.222, 0.48], [0.194, 0.68], [0.198, 0.78], [0.185, 0.88]
  ], robeM, { scaleX: 1.0, scaleZ: 0.92, foldCount: 7, foldAmp: 0.016, beltY: 0.68, hemY: 0.08, blouseAmp: 0.010 });
  body.add(lowerRobe);

  // Thick rolled hem rim at bottom of robe (physical shape!)
  const hemRim = M(new THREE.TorusGeometry(0.245, 0.014, 12, 48), robeM, body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.0, 0.92, 1.0); hemRim.position.y = 0.082;

  // Smooth hunched upper wool mantle (spline lathe with real weave grain, seamlessly draped over upper back!)
  const upperMantle = buildWeightedGarment(THREE, [
    [0.205, 0.64], [0.222, 0.78], [0.225, 0.94], [0.192, 1.05], [0.120, 1.12], [0.068, 1.14]
  ], cloakM, { scaleX: 1.05, scaleZ: 1.08, foldCount: 5, foldAmp: 0.008, beltY: 0.70, hemY: 0.64, blouseAmp: 0.006, tiltX: 0.22, shiftZ: -0.17 });
  body.add(upperMantle);

  // Thick folded wool mantle collar wrapping warmly around hunched shoulders
  const collar = M(new THREE.TorusGeometry(0.148, 0.042, 18, 40), cloakM, body);
  collar.rotation.x = Math.PI / 2 + 0.28;
  collar.position.set(0, 1.05, 0.058);

  // Braided rope waist belt
  const belt = M(new THREE.TorusGeometry(0.196, 0.022, 16, 42), clothMat(trimHex, [24, 4]), body);
  belt.rotation.x = Math.PI / 2; belt.scale.set(1.0, 0.93, 1.0); belt.position.y = 0.68;

  // Forward-set neck bridging mantle collar into skull
  const neck = M(new THREE.CylinderGeometry(0.068, 0.078, 0.12, 24), skM, body);
  neck.position.set(0, 1.09, 0.105);
  neck.rotation.x = 0.34;

  head.position.set(0, 1.11, 0.14);
  head.scale.setScalar(1.12);

  // SILKY-SMOOTH spline-lathed weathered rectangular-oval skull (64x64 + smoothSeams -> ZERO polygon corners!)
  const skull = M(smoothLathe(THREE, [
    [0.001, 0.00], [0.095, 0.022], [0.138, 0.085], [0.148, 0.18],
    [0.151, 0.29], [0.145, 0.38], [0.118, 0.44], [0.065, 0.468], [0.001, 0.476]
  ], 64, 64), skM, head);
  skull.scale.set(0.96, 1.0, 1.06);

  // Prominent curved/hooked clay nose (embedded deeply into bridge & upper lip)
  const noseUpper = M(new THREE.CapsuleGeometry(0.023, 0.060, 12, 20), skM, head);
  noseUpper.position.set(0, 0.222, 0.174);
  noseUpper.rotation.x = -0.34;
  const noseHook = M(new THREE.SphereGeometry(0.034, 24, 20), skM, head);
  noseHook.scale.set(0.92, 1.05, 1.24);
  noseHook.position.set(0, 0.178, 0.196);

  // Large low-set rounded clay ears
  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.042, 22, 18), skM, head);
    ear.scale.set(0.55, 1.26, 0.85);
    ear.position.set(s * 0.152, 0.188, -0.012);
    ear.rotation.z = -s * 0.12;
  }

  // ONE continuous organic sculpted white clay hair-fringe around temples & occiput (zero stuck-on separate balls!)
  const fringeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.148, 0.258,  0.015),
    new THREE.Vector3(-0.146, 0.270, -0.045),
    new THREE.Vector3(-0.105, 0.256, -0.128),
    new THREE.Vector3( 0.000, 0.246, -0.158),
    new THREE.Vector3( 0.105, 0.256, -0.128),
    new THREE.Vector3( 0.146, 0.270, -0.045),
    new THREE.Vector3( 0.148, 0.258,  0.015),
  ]);
  const fringeGeo = new THREE.TubeGeometry(fringeCurve, 44, 0.036, 16, false);
  // Gently taper the temple tips and add soft organic wave fullness along the back
  const fPos = fringeGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i), y = fPos.getY(i), z = fPos.getZ(i);
    const wave = 1 + 0.08 * Math.sin(x * 38) * (z < -0.04 ? 1 : 0.3);
    fPos.setXYZ(i, x * wave, y + (z < -0.08 ? -0.008 : 0), z * wave);
  }
  fringeGeo.computeVertexNormals();
  M(fringeGeo, beardM, head);
  // Soft rounded caps on both temple ends so the tube is 100% closed clay
  for (const s of [-1, 1]) {
    const cap = M(new THREE.SphereGeometry(0.034, 16, 14), beardM, head);
    cap.position.set(s * 0.148, 0.258, 0.015);
  }

  // Smooth spline-lathed integrated drop-beard merged directly into jaw
  const beardMain = M(smoothLathe(THREE, [
    [0.001, -0.22], [0.055, -0.185], [0.108, -0.10], [0.142, 0.00],
    [0.154, 0.095], [0.144, 0.15], [0.001, 0.16]
  ], 48, 36), beardM, head);
  beardMain.scale.set(0.98, 1.0, 0.96);
  beardMain.position.set(0, 0.01, 0.035);

  const beardSide = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.position.set(s * 0.044, 0.132, 0.156);
    head.add(g);
    const st = M(new THREE.CapsuleGeometry(0.021, 0.054, 10, 16), beardM, g);
    st.rotation.z = Math.PI / 2 - s * 0.24;
    st.position.x = s * 0.022;
    return { g, s, y0: 0.132 };
  });

  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: beardHex, lipHex: skinHex,
    eyeX: 0.052, eyeY: 0.248, eyeZ: 0.136, eyeR: 0.034, eyeSquashY: 0.92, eyeTiltZ: -0.04,
    browY: 0.298, browZ: 0.152, browW: 0.056, browThick: 0.0155,
    mouthY: 0.102, mouthZ: 0.148, mouthW: 0.048,
    beardSide,
  });

  // Seamless continuous wool sleeves (ZERO shoulder ball plug!) + genuine kit hands
  const kh = makeKitHands(skinHex);
  const armCfg = {
    sx: 0.202, sy: 0.94, sz: 0.050, upperLen: 0.25, foreLen: 0.24,
    rFlare: 0.072, rSh: 0.050, rEl: 0.042, rWr: 0.034,
    sleeveMat: cloakM, skinMat: skM, cuffHex: trimHex, handScale: 0.96, clay,
  };
  const armL = buildContinuousArm(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildContinuousArm(THREE, M, armCfg, body, -1, kh.R);

  // Genuine kit sandal feet on y = 0
  const footL = sandalFoot(skinHex, { side: 1, leg: 0.24, sole: '#4a3626', strap: '#5c4430', sandal: true });
  footL.scale.setScalar(0.94); footL.position.set(0.095, 0, 0.02); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.24, sole: '#4a3626', strap: '#5c4430', sandal: true });
  footR.scale.setScalar(0.94); footR.position.set(-0.095, 0, 0.02); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, lowerRobe, {
    lean: 0.05,
    stepLen: 0.62,
    armSwing: 0.24,
    hemKickY: 0.46,
    armL: { fwd: 0.20, out: 0.12, bend: 0.50 },
    armR: { fwd: 0.26, out: 0.12, bend: 0.60 },
  });
}

// =========================================================================
// 2. NAOMI_CHILD — Small Street Child (1.18 m, oversized curious head, woven pleated tunic)
// =========================================================================
function buildNaomiChild({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#cc8e62', hairHex = '#382214', tunicHex = '#c9a65b', sashHex = '#7c4c3a', trimHex = '#9c6e38';
  const skM = skinMat(clay, skinHex), hairM = skinMat(clay, hairHex);
  const tunicM = clothMat(tunicHex, [14, 9]);

  // Weighted pleated woven child's tunic (real weave grain + gentle hem flutes + waist blousing!)
  const tunic = buildWeightedGarment(THREE, [
    [0.195, 0.22], [0.208, 0.26], [0.192, 0.38], [0.158, 0.52],
    [0.154, 0.62], [0.146, 0.70], [0.115, 0.755], [0.054, 0.775]
  ], tunicM, { scaleX: 1.02, scaleZ: 0.90, foldCount: 6, foldAmp: 0.013, beltY: 0.52, hemY: 0.22, blouseAmp: 0.010 });
  body.add(tunic);

  // Woven hem trim band & soft neck collar rim
  const hemRim = M(new THREE.TorusGeometry(0.194, 0.011, 12, 42), clothMat(trimHex, [20, 4]), body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.02, 0.90, 1.0); hemRim.position.y = 0.228;

  const collar = M(new THREE.TorusGeometry(0.068, 0.014, 12, 28), clothMat(trimHex, [16, 4]), body);
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.768;

  const sash = M(new THREE.TorusGeometry(0.150, 0.016, 14, 38), clothMat(sashHex, [20, 4]), body);
  sash.rotation.x = Math.PI / 2; sash.scale.set(1.02, 0.90, 1.0); sash.position.y = 0.52;

  const neck = M(new THREE.CylinderGeometry(0.048, 0.056, 0.08, 22), skM, body);
  neck.position.y = 0.795;

  head.position.y = 0.815;

  // Silky-smooth round-cheeked child skull (64x64 spline lathe — zero polygon edges!)
  const skull = M(smoothLathe(THREE, [
    [0.001, 0.00], [0.095, 0.022], [0.158, 0.082], [0.184, 0.16],
    [0.182, 0.245], [0.158, 0.32], [0.105, 0.368], [0.001, 0.382]
  ], 64, 64), skM, head);
  skull.scale.set(1.02, 1.0, 0.98);

  // Soft button clay nose
  const nose = M(new THREE.SphereGeometry(0.021, 20, 16), skM, head);
  nose.scale.set(1.12, 0.88, 1.0);
  nose.position.set(0, 0.168, 0.182);

  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.027, 18, 14), skM, head);
    ear.scale.set(0.60, 1.08, 0.82);
    ear.position.set(s * 0.184, 0.180, -0.006);
  }

  // Cohesive sculpted curly clay crown seamlessly hugging skull (zero bald gap, zero floating puffs!)
  const curlCap = M(new THREE.SphereGeometry(0.194, 36, 28), hairM, head);
  curlCap.scale.set(1.02, 1.02, 1.02);
  curlCap.position.set(0, 0.222, -0.036);
  for (const [x, y, z, rx, ry, rz] of [
    [-0.105, 0.335,  0.068, 0.068, 0.062, 0.064],
    [ 0.000, 0.372,  0.048, 0.078, 0.070, 0.072],
    [ 0.105, 0.335,  0.068, 0.068, 0.062, 0.064],
    [-0.155, 0.270, -0.028, 0.068, 0.068, 0.070],
    [ 0.155, 0.270, -0.028, 0.068, 0.068, 0.070],
    [-0.135, 0.195, -0.100, 0.070, 0.072, 0.070],
    [ 0.135, 0.195, -0.100, 0.070, 0.072, 0.070],
    [ 0.000, 0.315, -0.135, 0.095, 0.085, 0.082],
    [ 0.000, 0.205, -0.152, 0.096, 0.082, 0.075],
  ]) {
    const c = M(new THREE.SphereGeometry(1, 20, 16), hairM, head);
    c.scale.set(rx, ry, rz);
    c.position.set(x, y, z);
  }

  // Expressive face with dynamic 3D curved clay mouth (unmistakable quiet, sad, smug, afraid, angry!)
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#9d5044',
    eyeX: 0.064, eyeY: 0.204, eyeZ: 0.154, eyeR: 0.046, eyeSquashY: 1.02,
    browY: 0.266, browZ: 0.158, browW: 0.046, browThick: 0.0095,
    mouthY: 0.098, mouthZ: 0.160, mouthW: 0.056,
  });

  // Seamless continuous sleeve-to-forearm arms (ZERO plugged shoulder ball!) + genuine kit hands
  const kh = makeKitHands(skinHex);
  const armCfg = {
    sx: 0.166, sy: 0.68, sz: 0.0, upperLen: 0.16, foreLen: 0.15,
    rFlare: 0.052, rSh: 0.036, rEl: 0.030, rWr: 0.025,
    sleeveMat: tunicM, skinMat: skM, bareForearm: true, cuffHex: trimHex, handScale: 0.78, clay,
  };
  const armL = buildContinuousArm(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildContinuousArm(THREE, M, armCfg, body, -1, kh.R);

  // Genuine kit sandal feet on y = 0
  const footL = sandalFoot(skinHex, { side: 1, leg: 0.30, sole: '#6a4a32', strap: '#7a563a', sandal: true });
  footL.scale.setScalar(0.78); footL.position.set(0.078, 0, 0); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.30, sole: '#6a4a32', strap: '#7a563a', sandal: true });
  footR.scale.setScalar(0.78); footR.position.set(-0.078, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, tunic, {
    stepLen: 0.66,
    armSwing: 0.44,
    hemKickY: 0.38,
    armL: { fwd: 0.14, out: 0.22, bend: 0.32 },
    armR: { fwd: 0.14, out: 0.22, bend: 0.32 },
  });
}

const BUILDERS = {
  boaz_old: buildBoazOld,
  naomi_child: buildNaomiChild,
};

export function build(who, env) {
  const fn = BUILDERS[who];
  if (!fn) throw new Error(`Unknown antigravity character: ${who}`);
  return fn(env);
}
