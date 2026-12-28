// look_tests/cast_new/antigravity.js — Two finished crowd characters built to belong natively in our clay world
//   1. boaz_old    — Stooped old townsman (1.60 m): 64x64 spline rectangular weathered skull, hooked nose,
//                    carved stranded clay beard clear of his clothes, separated moustache with a VISIBLE sculpted
//                    mouth between them, carved white hair-fringe, firm pleated clay robe + mantle, tied belt
//                    with knot & tails, continuous seamless sleeves, genuine kit hands (correctly oriented!) & feet.
//   2. naomi_child — Small street child (1.18 m): 64x64 spline round-cheeked skull, crisp carved clay curls
//                    (not soft balls!), dynamic 3D curved clay mouth (5 distinct faces), firm pleated clay tunic,
//                    tied sash with knot & tails, continuous seamless sleeves, genuine kit hands & feet.
//
// Format: export const WHO, export function build(who, { THREE, clay, M, lathe })

import { buildCharacter, smoothSeams } from '../kit/claychar.js';
import { sandalFoot } from '../kit/feet.js';

export const WHO = ['boaz_old', 'naomi_child'];

// Genuine kit sculpted hands (palm + 4 fingers + thumb) from kit/claychar.js.
// NOTE: In kit/claychar.js, arms[0] is s = -1 (RIGHT hand, -x) and arms[1] is s = +1 (LEFT hand, +x)!
function makeKitHands(skinHex) {
  const tmp = buildCharacter({ skin: skinHex });
  const hR = tmp.arms[0].hand.g; // s = -1 -> RIGHT hand (-x)
  const hL = tmp.arms[1].hand.g; // s = +1 -> LEFT hand (+x)
  hL.removeFromParent();
  hR.removeFromParent();
  return { L: hL, R: hR };
}

// Smooth 64x64 spline-sampled LatheGeometry + smoothSeams — ZERO polygon corners!
function smoothLathe(THREE, ctrlPts, radialSegs = 64, verticalSegs = 64) {
  const curve = new THREE.SplineCurve(ctrlPts.map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = curve.getPoints(verticalSegs).map(p => new THREE.Vector2(Math.max(0.0004, p.x), p.y));
  const geo = new THREE.LatheGeometry(pts, radialSegs, Math.PI, Math.PI * 2);
  return smoothSeams(geo);
}

// Firm, crisp hand-sculpted ancient clay garment (uses exact world clay() material, NOT fuzzy knit!):
//   - Crisp vertical fold valleys (sharper carved crease profiles, never puffy/soft waves)
//   - Clean waist cinch & thick rolled hem
//   - Stores rest vertices so stride() kicks the front hem naturally over the advancing foot
function buildTailoredGarment(THREE, ctrlPts, material, opts = {}) {
  const {
    scaleX = 1.0, scaleZ = 0.92,
    foldCount = 8, foldAmp = 0.013,
    beltY = 0.68, hemY = 0.08,
    tiltX = 0, shiftZ = 0,
  } = opts;

  const geo = smoothLathe(THREE, ctrlPts, 72, 56);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * scaleX;
    const y = pos.getY(i);
    let z = pos.getZ(i) * scaleZ;
    const an = Math.atan2(x, z);
    const r = Math.hypot(x, z);

    if (r > 0.02) {
      const belowBelt = Math.max(0, Math.min(1, (beltY - y) / Math.max(0.05, beltY - hemY)));
      // Sharper carved crease valleys (abs(sin) pinched troughs, firm flat-ish ridges between folds)
      const ridge = 1 - Math.pow(Math.abs(Math.sin(an * (foldCount * 0.5) + 0.35 * Math.sin(an * 2))), 0.65);
      const pleat = -foldAmp * Math.pow(belowBelt, 1.25) * (ridge - 0.35);
      x += (x / r) * pleat;
      z += (z / r) * pleat;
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

// Real tied clay waist belt with sculpted knot + two hanging tails (matching farmer, elder_tall, mother!)
function addTiedBelt(THREE, M, clay, parent, { y, rx, rz, thick, hex, tailLen = 0.16, knotX = 0.06 }) {
  const bMat = clay(hex);
  const belt = M(new THREE.TorusGeometry(rx, thick, 16, 48), bMat, parent);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.0, rz / rx, 1.0);
  belt.position.y = y;

  const zFront = rz + thick * 0.55;
  const knot = M(new THREE.SphereGeometry(thick * 1.45, 18, 14), bMat, parent);
  knot.scale.set(1.15, 0.92, 0.85);
  knot.position.set(knotX, y - 0.005, zFront);

  for (const s of [-1, 1]) {
    const tail = M(new THREE.CapsuleGeometry(thick * 0.72, tailLen, 8, 14), bMat, parent);
    tail.position.set(knotX + s * thick * 0.85, y - tailLen * 0.58 - 0.015, zFront + 0.006);
    tail.rotation.z = s * 0.10;
    tail.rotation.x = -0.05;
  }
}

// ONE continuous shoulder-to-cuff sculpted clay sleeve with outward normals and properly oriented kit hand
// (palms face INWARD toward the body, thumbs point FORWARD — identical to farmer & elder_tall!).
function buildContinuousArm(THREE, M, cfg, parent, sideSign, kitHand) {
  const {
    sx, sy, sz, upperLen, foreLen,
    rFlare, rSh, rEl, rWr,
    sleeveMat, skinMat, bareForearm = false, cuffHex = null,
    handScale = 1.0, clay,
  } = cfg;

  const rootG = new THREE.Group();
  parent.add(rootG);

  const segsU = 24, segsV = 22;
  const sleeveEnd = bareForearm ? 0.46 : 1.0;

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
        idx.push(a, b, c, b, d, c); // outward-facing normals!
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    return geo;
  }

  const sleeveGeo = makeTubeGeom(0, sleeveEnd, bareForearm ? 14 : segsU);
  M(sleeveGeo, sleeveMat, rootG);

  let foreGeo = null;
  if (bareForearm) {
    foreGeo = makeTubeGeom(sleeveEnd - 0.04, 1.0, 14);
    M(foreGeo, skinMat, rootG);
  }

  // Thick firm rolled clay cuff band
  let cuffRing = null;
  if (cuffHex) {
    const cuffR = bareForearm ? rEl * 1.06 : rWr * 1.12;
    cuffRing = M(new THREE.TorusGeometry(cuffR, cuffR * 0.28, 14, 28), clay(cuffHex), rootG);
  }

  // Wrist group holding the genuine kit hand (palms inward, thumbs forward!)
  const wrG = new THREE.Group();
  rootG.add(wrG);
  M(new THREE.SphereGeometry(rWr * 0.90, 16, 12), skinMat, wrG);
  kitHand.scale.setScalar(1.22 * handScale);
  kitHand.position.set(0, 0.004, 0);
  wrG.add(kitHand);

  const radiusAt = t => {
    if (t < 0.16) {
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
    const p = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3();
    for (let i = 0; i <= rings; i++) {
      const u = i / rings;
      const t = tStart + (tEnd - tStart) * u;
      curve.getPointAt(t, p);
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
    const p0 = new THREE.Vector3(sideSign * (sx - rFlare * 0.72), sy + 0.008, sz);
    const p1 = new THREE.Vector3(sideSign * (sx + 0.012), sy - 0.015, sz);

    const shEuler = new THREE.Euler(-fwd, 0, sideSign * out, 'XYZ');
    const uVec = new THREE.Vector3(0, -upperLen, 0).applyEuler(shEuler);
    const p2 = p1.clone().add(uVec);

    const elEuler = new THREE.Euler(-(fwd + bend), 0, sideSign * (out * 0.55), 'XYZ');
    const fVec = new THREE.Vector3(0, -foreLen, 0).applyEuler(elEuler);
    const p3 = p2.clone().add(fVec);

    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3], false, 'centripetal', 0.45);
    updateTube(sleeveGeo, curve, 0, sleeveEnd, bareForearm ? 14 : segsU);
    if (foreGeo) updateTube(foreGeo, curve, sleeveEnd - 0.04, 1.0, 14);

    // Build an explicit orthonormal wrist frame:
    //   local -Y = forearm tangent (down toward fingertips)
    //   local +Z = forward (thumb forward!)
    //   local +X = character left (palm faces inward toward body!)
    const down = curve.getTangentAt(1.0).normalize();
    const yAxis = down.clone().negate();
    const fwdHint = new THREE.Vector3(0, 0, 1);
    const xAxis = new THREE.Vector3().crossVectors(yAxis, fwdHint).normalize();
    const zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis).normalize();
    const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);

    wrG.position.copy(p3);
    wrG.quaternion.setFromRotationMatrix(basis);

    if (cuffRing) {
      const ct = bareForearm ? sleeveEnd : 0.92;
      cuffRing.position.copy(curve.getPointAt(ct));
      const cTan = curve.getTangentAt(ct).normalize();
      cuffRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cTan);
    }
  }

  return { poseArm, wrG };
}

// Expressive clay face rig using exact world clay() material, real curved lids, flush brows,
// and a dynamic 3D curved clay mouth (visible even on boaz_old between his separated moustache & chin beard!).
function buildFaceRig(THREE, clay, M, head, spec) {
  const {
    skinHex, browHex, lipHex,
    eyeX, eyeY, eyeZ, eyeR, eyeSquashY = 1.0, eyeTiltZ = 0,
    browY, browZ, browW, browThick,
    mouthY, mouthZ, mouthW,
    beardSide = null, // optional separated moustache wings that lift/drop alongside the visible mouth!
  } = spec;

  const skM = clay(skinHex);
  const whiteM = clay('#f5efe3', { roughness: 0.42, bumpScale: 0 });
  const pupilM = clay('#141210', { roughness: 0.25, bumpScale: 0 });
  const browM = clay(browHex);
  const lipM = clay(lipHex || skinHex, { roughness: 0.55, bumpScale: 0.15 });
  const darkM = clay('#2b1210', { roughness: 0.95, bumpScale: 0 });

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

  // Visible 3D curved clay mouth (works for BOTH naomi_child AND boaz_old between his separated moustache & beard!)
  const mouthG = new THREE.Group();
  mouthG.position.set(0, mouthY, mouthZ);
  head.add(mouthG);

  const cavity = M(new THREE.SphereGeometry(mouthW * 0.44, 20, 16), darkM, mouthG);
  cavity.scale.set(1.05, 0.14, 0.45);
  cavity.position.z = -0.002;

  const upLipMesh = M(new THREE.BufferGeometry(), lipM, mouthG);
  const loLipMesh = M(new THREE.BufferGeometry(), lipM, mouthG);

  function rebuildCurvedLips(joy, sad, angry, open) {
    const hw = mouthW * (0.56 + joy * 0.16 - open * 0.14);
    const cornerY = joy * 0.020 - sad * 0.018 - angry * 0.013;
    const midUpY = 0.004 + open * 0.015 - angry * 0.004;
    const midLoY = -0.006 - open * 0.026 - sad * 0.004;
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
    upLipMesh.geometry = new THREE.TubeGeometry(upCurve, 20, 0.009, 10, false);
    loLipMesh.geometry = new THREE.TubeGeometry(loCurve, 20, 0.010, 10, false);
  }

  function setFace({ look = [0, 0], lid = 0, raise = 0, sad = 0, angry = 0, joy = 0, open = 0 } = {}) {
    const lx = Math.max(-1, Math.min(1, look[0] || 0));
    const ly = Math.max(-1, Math.min(1, look[1] || 0));

    eyes.forEach(({ aim, topPivot, botPivot, s }) => {
      aim.rotation.y = lx * 0.40;
      aim.rotation.x = -ly * 0.28;
      const topClose = -0.52 + lid * 0.85 - raise * 0.22 + sad * 0.18 + angry * 0.28 + joy * 0.14;
      topPivot.rotation.x = Math.max(-0.92, Math.min(0.48, topClose));
      topPivot.rotation.z = s * (sad * 0.30 - angry * 0.34);
      botPivot.rotation.x = -(joy * 0.14 + angry * 0.10);
    });

    brows.forEach(({ p, s, y0 }) => {
      const smugLift = (s === 1 ? 0.014 : -0.003) * joy;
      const lift = raise * 0.026 + sad * 0.014 - angry * 0.016 + smugLift;
      p.position.y = y0 + lift;
      p.position.z = browZ - Math.max(0, lift) * 0.25 + angry * 0.008;
      p.rotation.z = s * (-sad * 0.38 + angry * 0.42 - joy * 0.06);
    });

    const o = Math.max(0, Math.min(1, open));
    rebuildCurvedLips(joy, sad, angry, o);
    cavity.scale.y = 0.08 + o * 1.15;
    cavity.scale.x = 0.95 - o * 0.18 + joy * 0.22;
    cavity.position.y = -o * 0.006 + joy * 0.005 - sad * 0.005;
    cavity.position.z = -0.003 + o * 0.009;

    if (beardSide) {
      beardSide.forEach(({ g, s, y0 }) => {
        g.rotation.z = s * (0.26 * joy - 0.16 * sad - 0.14 * angry);
        g.position.y = y0 + 0.006 * joy + 0.008 * o;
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
  const skM = clay(skinHex), beardM = clay(beardHex, { bumpScale: 0.18 });
  const robeM = clay(robeHex), cloakM = clay(cloakHex);

  // Firm tailored clay lower robe with carved crease valleys & rolled hem
  const lowerRobe = buildTailoredGarment(THREE, [
    [0.245, 0.075], [0.256, 0.12], [0.246, 0.28], [0.220, 0.48], [0.192, 0.68], [0.196, 0.80], [0.185, 0.90]
  ], robeM, { scaleX: 1.0, scaleZ: 0.92, foldCount: 8, foldAmp: 0.015, beltY: 0.68, hemY: 0.08 });
  body.add(lowerRobe);

  const hemRim = M(new THREE.TorusGeometry(0.245, 0.014, 14, 52), robeM, body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.0, 0.92, 1.0); hemRim.position.y = 0.082;

  // Firm hunched upper wool mantle with crisp folded edge & carved drape (not puffy!)
  const upperMantle = buildTailoredGarment(THREE, [
    [0.205, 0.68], [0.220, 0.80], [0.222, 0.95], [0.190, 1.06], [0.118, 1.12], [0.068, 1.14]
  ], cloakM, { scaleX: 1.04, scaleZ: 1.06, foldCount: 6, foldAmp: 0.010, beltY: 0.82, hemY: 0.68, tiltX: 0.22, shiftZ: -0.17 });
  body.add(upperMantle);

  // Crisp folded collar opening with dark depth rim
  const collar = M(new THREE.TorusGeometry(0.145, 0.036, 16, 44), cloakM, body);
  collar.rotation.x = Math.PI / 2 + 0.28;
  collar.position.set(0, 1.055, 0.055);

  // Real tied clay waist belt with knot & two hanging tails (matches farmer, elder_tall, mother!)
  addTiedBelt(THREE, M, clay, body, { y: 0.68, rx: 0.196, rz: 0.182, thick: 0.022, hex: trimHex, tailLen: 0.16, knotX: 0.065 });

  // Forward-set neck
  const neck = M(new THREE.CylinderGeometry(0.066, 0.076, 0.12, 24), skM, body);
  neck.position.set(0, 1.09, 0.105);
  neck.rotation.x = 0.34;

  head.position.set(0, 1.11, 0.142);
  head.scale.setScalar(1.12);

  // Smooth 64x64 spline rectangular weathered skull (zero polygon corners!)
  const skull = M(smoothLathe(THREE, [
    [0.001, 0.00], [0.095, 0.022], [0.138, 0.085], [0.148, 0.18],
    [0.151, 0.29], [0.145, 0.38], [0.118, 0.44], [0.065, 0.468], [0.001, 0.476]
  ], 64, 64), skM, head);
  skull.scale.set(0.96, 1.0, 1.06);

  // Prominent curved/hooked clay nose
  const noseUpper = M(new THREE.CapsuleGeometry(0.023, 0.060, 12, 20), skM, head);
  noseUpper.position.set(0, 0.224, 0.174);
  noseUpper.rotation.x = -0.34;
  const noseHook = M(new THREE.SphereGeometry(0.034, 24, 20), skM, head);
  noseHook.scale.set(0.92, 1.05, 1.24);
  noseHook.position.set(0, 0.180, 0.196);

  // Large low-set clay ears
  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.042, 22, 18), skM, head);
    ear.scale.set(0.55, 1.26, 0.85);
    ear.position.set(s * 0.152, 0.188, -0.012);
    ear.rotation.z = -s * 0.12;
  }

  // Carved continuous white hair-fringe around temples & occiput (with crisp vertical hair grooves!)
  const fringeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.148, 0.258,  0.015),
    new THREE.Vector3(-0.146, 0.270, -0.045),
    new THREE.Vector3(-0.105, 0.256, -0.128),
    new THREE.Vector3( 0.000, 0.246, -0.158),
    new THREE.Vector3( 0.105, 0.256, -0.128),
    new THREE.Vector3( 0.146, 0.270, -0.045),
    new THREE.Vector3( 0.148, 0.258,  0.015),
  ]);
  const fringeGeo = new THREE.TubeGeometry(fringeCurve, 64, 0.036, 18, false);
  const fPos = fringeGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i), y = fPos.getY(i), z = fPos.getZ(i);
    const ang = Math.atan2(x, z);
    const groove = 0.0045 * Math.sin(ang * 28 + y * 16);
    const r = Math.hypot(x, z) || 1;
    fPos.setXYZ(i, x + (x / r) * groove, y, z + (z / r) * groove);
  }
  fringeGeo.computeVertexNormals();
  M(fringeGeo, beardM, head);
  for (const s of [-1, 1]) {
    const cap = M(new THREE.SphereGeometry(0.034, 16, 14), beardM, head);
    cap.position.set(s * 0.148, 0.258, 0.015);
  }

  // CARVED, STRANDED CHIN BEARD — clearly BELOW his visible mouth (y <= 0.088) AND resting CLEANLY IN FRONT OF
  // his mantle (tilted forward slightly, bottom at y = -0.115 so it NEVER clips through his clothes!).
  const beardGeo = smoothLathe(THREE, [
    [0.001, -0.118], [0.052, -0.098], [0.102, -0.045], [0.132, 0.015],
    [0.140, 0.068], [0.128, 0.088], [0.001, 0.090]
  ], 72, 48);
  const bPos = beardGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    let x = bPos.getX(i) * 0.96;
    const y = bPos.getY(i);
    let z = bPos.getZ(i) * 0.88;
    const r = Math.hypot(x, z);
    if (r > 0.005) {
      const a = Math.atan2(x, z);
      const fade = Math.max(0, Math.min(1, (0.082 - y) / 0.035));
      // Real vertical carved clay hair strands + chunky weathered locks (matches elder_tall's craft!)
      const fineStrands = 0.0065 * Math.sin(a * 26 + y * 10 + Math.sin(y * 22) * 0.7);
      const chunkyLocks = 0.016 * Math.pow(0.5 + 0.5 * Math.sin(a * 8 + 1.2 + y * 4), 2);
      const k = fade * (fineStrands + chunkyLocks);
      x += (x / r) * k;
      z += (z / r) * k;
      // Gently sweep lower beard forward so it clears his hunched mantle collar 100%!
      const sweep = Math.max(0, (0.04 - y) / 0.16) * 0.042;
      z += sweep;
    }
    bPos.setXYZ(i, x, y, z);
  }
  beardGeo.computeVertexNormals();
  smoothSeams(beardGeo);
  const beardMesh = M(beardGeo, beardM, head);
  beardMesh.position.set(0, 0.0, 0.048);

  // SEPARATED CARVED MOUSTACHE WINGS positioned cleanly ABOVE the visible mouth (y = 0.148)!
  const beardSide = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.position.set(s * 0.028, 0.148, 0.160);
    head.add(g);
    const mCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.004, 0.006),
      new THREE.Vector3(s * 0.038, 0.002, 0.000),
      new THREE.Vector3(s * 0.072, -0.012, -0.018),
    ]);
    const mGeo = new THREE.TubeGeometry(mCurve, 18, 0.016, 12, false);
    M(mGeo, beardM, g);
    const tip = M(new THREE.SphereGeometry(0.015, 12, 10), beardM, g);
    tip.position.set(s * 0.072, -0.012, -0.018);
    return { g, s, y0: 0.148 };
  });

  // VISIBLE MOUTH tucked cleanly at y = 0.114 right between his separated moustache (0.148) and chin beard (0.088)!
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: beardHex, lipHex: '#8f4c3c',
    eyeX: 0.052, eyeY: 0.252, eyeZ: 0.136, eyeR: 0.034, eyeSquashY: 0.92, eyeTiltZ: -0.04,
    browY: 0.302, browZ: 0.152, browW: 0.056, browThick: 0.0155,
    mouthY: 0.114, mouthZ: 0.156, mouthW: 0.050,
    beardSide,
  });

  // Seamless continuous sleeves + correctly oriented genuine kit hands!
  const kh = makeKitHands(skinHex);
  const armCfg = {
    sx: 0.205, sy: 0.94, sz: 0.048, upperLen: 0.25, foreLen: 0.24,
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
    armL: { fwd: 0.18, out: 0.14, bend: 0.48 },
    armR: { fwd: 0.24, out: 0.14, bend: 0.56 },
  });
}

// =========================================================================
// 2. NAOMI_CHILD — Small Street Child (1.18 m, crisp carved curls, tailored tunic & tied sash)
// =========================================================================
function buildNaomiChild({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#cc8e62', hairHex = '#382214', tunicHex = '#c9a65b', sashHex = '#7c4c3a', trimHex = '#9c6e38';
  const skM = clay(skinHex), hairM = clay(hairHex, { bumpScale: 0.22 }), tunicM = clay(tunicHex);

  // Firm tailored clay child's tunic with crisp vertical crease valleys & rolled hem
  const tunic = buildTailoredGarment(THREE, [
    [0.195, 0.22], [0.205, 0.26], [0.190, 0.38], [0.156, 0.52],
    [0.152, 0.62], [0.146, 0.70], [0.115, 0.755], [0.054, 0.775]
  ], tunicM, { scaleX: 1.02, scaleZ: 0.90, foldCount: 7, foldAmp: 0.013, beltY: 0.52, hemY: 0.22 });
  body.add(tunic);

  const hemRim = M(new THREE.TorusGeometry(0.194, 0.011, 14, 48), clay(trimHex), body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.02, 0.90, 1.0); hemRim.position.y = 0.228;

  const collar = M(new THREE.TorusGeometry(0.068, 0.014, 14, 32), clay(trimHex), body);
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.768;

  // Real tied clay sash with knot & two hanging tails (matches farmer, elder_tall, mother!)
  addTiedBelt(THREE, M, clay, body, { y: 0.52, rx: 0.152, rz: 0.138, thick: 0.016, hex: sashHex, tailLen: 0.12, knotX: 0.045 });

  const neck = M(new THREE.CylinderGeometry(0.048, 0.056, 0.08, 22), skM, body);
  neck.position.y = 0.795;

  head.position.y = 0.815;

  // Smooth 64x64 spline round-cheeked child skull
  const skull = M(smoothLathe(THREE, [
    [0.001, 0.00], [0.095, 0.022], [0.158, 0.082], [0.184, 0.16],
    [0.182, 0.245], [0.158, 0.32], [0.105, 0.368], [0.001, 0.382]
  ], 64, 64), skM, head);
  skull.scale.set(1.02, 1.0, 0.98);

  const nose = M(new THREE.SphereGeometry(0.021, 20, 16), skM, head);
  nose.scale.set(1.12, 0.88, 1.0);
  nose.position.set(0, 0.168, 0.182);

  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.027, 18, 14), skM, head);
    ear.scale.set(0.60, 1.08, 0.82);
    ear.position.set(s * 0.184, 0.180, -0.006);
  }

  // CRISP CARVED CLAY CURLY HAIR (high-res INDEXED SphereGeometry + smoothSeams -> ZERO flat crystal facets,
  // ZERO soft dough balls! Firm hand-carved curl ridges & clean forehead hairline above her brows!)
  const hairGeo = new THREE.SphereGeometry(0.200, 72, 56);
  const hPos = hairGeo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < hPos.count; i++) {
    v.fromBufferAttribute(hPos, i);
    const dir = v.clone().normalize();
    // Smooth, firm sculpted curl locks & valleys (matches elder_tall's carved clay language)
    const c1 = Math.abs(Math.sin(dir.x * 10.0 + dir.z * 4.5) * Math.cos(dir.y * 9.5 - dir.z * 4.0));
    const c2 = 0.5 + 0.5 * Math.sin(dir.x * 18.0 - dir.y * 14.0 + dir.z * 8.0);
    const ridge = 0.017 * Math.pow(c1, 0.85) + 0.005 * c2;
    const crownBoost = dir.y > 0.15 ? 0.018 * dir.y : 0;
    const backFull = dir.z < 0 ? 0.016 * (-dir.z) : 0;
    // Tuck lower front hairline cleanly back so brows & forehead stay 100% clear on all 5 faces!
    const frontTuck = (dir.z > 0.25 && dir.y < 0.45) ? -0.026 * Math.min(1, (dir.z - 0.25) / 0.45) * Math.min(1, (0.45 - dir.y) / 0.45) : 0;
    const rad = 0.194 + ridge + crownBoost + backFull + frontTuck;
    hPos.setXYZ(i, dir.x * rad * 1.03, dir.y * rad * 1.02, dir.z * rad * 1.03);
  }
  hairGeo.computeVertexNormals();
  smoothSeams(hairGeo);
  const hairMesh = M(hairGeo, hairM, head);
  hairMesh.position.set(0, 0.236, -0.048);

  // Expressive face with dynamic 3D curved clay mouth
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#9d5044',
    eyeX: 0.064, eyeY: 0.204, eyeZ: 0.154, eyeR: 0.046, eyeSquashY: 1.02,
    browY: 0.266, browZ: 0.158, browW: 0.046, browThick: 0.0095,
    mouthY: 0.098, mouthZ: 0.160, mouthW: 0.056,
  });

  // Seamless continuous sleeves + correctly oriented genuine kit hands (clearing waist belt cleanly!)
  const kh = makeKitHands(skinHex);
  const armCfg = {
    sx: 0.168, sy: 0.68, sz: 0.0, upperLen: 0.16, foreLen: 0.15,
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
