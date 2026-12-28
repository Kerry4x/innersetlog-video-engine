// look_tests/cast_new/antigravity.js — Two finished crowd characters sculpted to belong natively in our clay world
//   1. boaz_old    — Stooped old townsman (1.60 m): 64x64 spline weathered skull, 4 cm visible forward neck,
//                    organic cheek-to-chin carved beard (upper edge sunk into skin, zero rim/gap), unified hair
//                    strands across beard/moustache/brows/head-hair (all seated flush ON skin), moustache flowing
//                    around mouth corners into beard leaving a visible natural-toned mouth, hair flat at upper
//                    edge & fuller/lower behind ears, arms emerging at widest shoulder point under mantle edge,
//                    clean tied belt below mantle hem, hand-carved wooden walking stick in right hand, kit hands & feet.
//   2. naomi_child — Small street child (1.18 m): 64x64 spline round skull, seamless continuous carved curly hair
//                    (zero crown-to-ear seam) with varied rounded front/temple curls, smooth continuous dress-to-sleeve
//                    shoulder slope (zero peak/notch), natural warm clay lips (not red), tied sash, kit hands & feet.
//
// Format: export const WHO, export function build(who, { THREE, clay, M, lathe })

import { buildCharacter, smoothSeams } from '../kit/claychar.js';
import { sandalFoot } from '../kit/feet.js';
import { stick, WOOD } from '../kit/craft.js';

export const WHO = ['boaz_old', 'naomi_child'];

const clamp01 = x => Math.max(0, Math.min(1, x));
const sm = (x, a, b) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Extract genuine kit sculpted hands (palm + 4 fingers + thumb) AND their curl setter from kit/claychar.js.
// NOTE: In kit/claychar.js, arms[0] is s = -1 (RIGHT hand, -x) and arms[1] is s = +1 (LEFT hand, +x)!
function makeKitHands(skinHex) {
  const tmp = buildCharacter({ skin: skinHex });
  const hR = tmp.arms[0].hand; // s = -1 -> RIGHT hand (-x)
  const hL = tmp.arms[1].hand; // s = +1 -> LEFT hand (+x)
  hL.g.removeFromParent();
  hR.g.removeFromParent();
  return { L: hL, R: hR };
}

function smoothLathe(THREE, ctrlPts, radialSegs = 64, verticalSegs = 64) {
  const curve = new THREE.SplineCurve(ctrlPts.map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = curve.getPoints(verticalSegs).map(p => new THREE.Vector2(Math.max(0.0004, p.x), p.y));
  const geo = new THREE.LatheGeometry(pts, radialSegs, Math.PI, Math.PI * 2);
  return smoothSeams(geo);
}

// Evaluate radius of a spline profile at height y (used to sink beard/hair borders cleanly INTO the skull skin!)
function makeProfileSampler(THREE, ctrlPts) {
  const curve = new THREE.SplineCurve(ctrlPts.map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = curve.getPoints(120);
  return y => {
    if (y <= pts[0].y) return pts[0].x;
    for (let i = 1; i < pts.length; i++) {
      if (y <= pts[i].y) {
        const t = (y - pts[i - 1].y) / Math.max(1e-5, pts[i].y - pts[i - 1].y);
        return pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t;
      }
    }
    return pts[pts.length - 1].x;
  };
}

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
      const belowBelt = clamp01((beltY - y) / Math.max(0.05, beltY - hemY));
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

// ONE continuous shoulder-to-cuff sculpted clay sleeve with smooth tangential shoulder slope (zero peak/notch!),
// outward normals, and properly oriented genuine kit hand (palms inward, thumbs forward!).
function buildContinuousArm(THREE, M, cfg, parent, sideSign, kitHandObj) {
  const {
    p0x, p0y, p0z,          // deep shoulder anchor inside torso along natural slope
    sx, sy, sz,             // outer widest shoulder tangent point
    upperLen, foreLen,
    rFlare, rSh, rEl, rWr,
    sleeveMat, skinMat, bareForearm = false, cuffHex = null,
    handScale = 1.0, clay,
  } = cfg;

  const rootG = new THREE.Group();
  parent.add(rootG);

  const segsU = 26, segsV = 22;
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
        idx.push(a, b, c, b, d, c);
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    return geo;
  }

  const sleeveGeo = makeTubeGeom(0, sleeveEnd, bareForearm ? 16 : segsU);
  M(sleeveGeo, sleeveMat, rootG);

  let foreGeo = null;
  if (bareForearm) {
    foreGeo = makeTubeGeom(sleeveEnd - 0.04, 1.0, 14);
    M(foreGeo, skinMat, rootG);
  }

  let cuffRing = null;
  if (cuffHex) {
    const cuffR = bareForearm ? rEl * 1.06 : rWr * 1.12;
    cuffRing = M(new THREE.TorusGeometry(cuffR, cuffR * 0.28, 14, 28), clay(cuffHex), rootG);
  }

  const wrG = new THREE.Group();
  rootG.add(wrG);
  M(new THREE.SphereGeometry(rWr * 0.90, 16, 12), skinMat, wrG);
  kitHandObj.g.scale.setScalar(1.22 * handScale);
  kitHandObj.g.position.set(0, 0.004, 0);
  wrG.add(kitHandObj.g);

  const radiusAt = t => {
    if (t < 0.10) {
      // Taper start ring cleanly INSIDE torso so zero open edge ever pokes out above the shoulder!
      const k = t / 0.10;
      return rFlare * (0.68 + 0.32 * k);
    }
    if (t < 0.26) {
      const k = (t - 0.10) / 0.16;
      return rFlare + (rSh - rFlare) * k * k;
    }
    if (t < 0.58) {
      const k = (t - 0.26) / 0.32;
      return rSh + (rEl - rSh) * k;
    }
    const k = (t - 0.58) / 0.42;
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

  function poseArm({ fwd = 0.12, out = 0.14, bend = 0.35, curl = null } = {}) {
    // Smooth tangential shoulder slope from inside torso out to widest shoulder point -> elbow -> wrist
    const p0 = new THREE.Vector3(sideSign * p0x, p0y, p0z);
    const p1 = new THREE.Vector3(sideSign * sx, sy, sz);

    const shEuler = new THREE.Euler(-fwd, 0, sideSign * out, 'XYZ');
    const uVec = new THREE.Vector3(0, -upperLen, 0).applyEuler(shEuler);
    const p2 = p1.clone().add(uVec);

    const elEuler = new THREE.Euler(-(fwd + bend), 0, sideSign * (out * 0.55), 'XYZ');
    const fVec = new THREE.Vector3(0, -foreLen, 0).applyEuler(elEuler);
    const p3 = p2.clone().add(fVec);

    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3], false, 'centripetal', 0.5);
    updateTube(sleeveGeo, curve, 0, sleeveEnd, bareForearm ? 16 : segsU);
    if (foreGeo) updateTube(foreGeo, curve, sleeveEnd - 0.04, 1.0, 14);

    // Explicit orthonormal wrist frame: -Y along forearm, +Z forward (thumb forward), palm inward!
    const down = curve.getTangentAt(1.0).normalize();
    const yAxis = down.clone().negate();
    const fwdHint = new THREE.Vector3(0, 0, 1);
    const xAxis = new THREE.Vector3().crossVectors(yAxis, fwdHint).normalize();
    const zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis).normalize();
    const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);

    wrG.position.copy(p3);
    wrG.quaternion.setFromRotationMatrix(basis);

    if (curl !== null) kitHandObj.set(curl);

    if (cuffRing) {
      const ct = bareForearm ? sleeveEnd : 0.92;
      cuffRing.position.copy(curve.getPointAt(ct));
      const cTan = curve.getTangentAt(ct).normalize();
      cuffRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cTan);
    }
  }

  return { poseArm, wrG, hand: kitHandObj };
}

// Expressive clay face rig: flush brows (carved strands optional!), natural skin-toned lips (not red!),
// dynamic 3D curved clay mouth visible across all 5 faces.
function buildFaceRig(THREE, clay, M, head, spec) {
  const {
    skinHex, browHex, lipHex,
    eyeX, eyeY, eyeZ, eyeR, eyeSquashY = 1.0, eyeTiltZ = 0,
    browY, browZ, browW, browThick, carvedBrows = false,
    mouthY, mouthZ, mouthW,
    beardSide = null,
  } = spec;

  const skM = clay(skinHex);
  const whiteM = clay('#f5efe3', { roughness: 0.42, bumpScale: 0 });
  const pupilM = clay('#141210', { roughness: 0.25, bumpScale: 0 });
  const browM = clay(browHex, { bumpScale: carvedBrows ? 0.16 : 0.35 });
  const lipM = clay(lipHex || skinHex, { roughness: 0.58, bumpScale: 0.2 });
  const darkM = clay('#2b1512', { roughness: 0.95, bumpScale: 0 });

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

  // Brows: curved slightly back in -z at the outer ends so they sit 100% FLUSH ON THE SKIN from the side!
  const brows = [-1, 1].map(s => {
    const p = new THREE.Group();
    p.position.set(s * eyeX * 1.02, browY, browZ);
    head.add(p);
    const hw = browW * 0.55;
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-s * hw, 0, -0.005),
      new THREE.Vector3(0, 0.003, 0.002),
      new THREE.Vector3(s * hw, -0.002, -0.014), // hugs skull curve at temples -> zero light gap!
    ]);
    const bGeo = new THREE.TubeGeometry(bCurve, 28, browThick, 14, false);
    if (carvedBrows) {
      // Same clay hair strand grooves as beard/moustache/hair!
      const bp = bGeo.attributes.position;
      for (let i = 0; i < bp.count; i++) {
        const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
        const g = 0.0026 * Math.sin(x * 165 + y * 55);
        bp.setXYZ(i, x, y + g * 0.6, z + g);
      }
      bGeo.computeVertexNormals();
    }
    M(bGeo, browM, p);
    // Closed rounded tips flush into forehead
    for (const endPt of [bCurve.getPoint(0), bCurve.getPoint(1)]) {
      const cap = M(new THREE.SphereGeometry(browThick * 0.92, 12, 10), browM, p);
      cap.position.copy(endPt);
    }
    return { p, s, y0: browY };
  });

  const mouthG = new THREE.Group();
  mouthG.position.set(0, mouthY, mouthZ);
  head.add(mouthG);

  const cavity = M(new THREE.SphereGeometry(mouthW * 0.42, 20, 16), darkM, mouthG);
  cavity.scale.set(1.05, 0.14, 0.45);
  cavity.position.z = -0.003;

  const upLipMesh = M(new THREE.BufferGeometry(), lipM, mouthG);
  const loLipMesh = M(new THREE.BufferGeometry(), lipM, mouthG);

  function rebuildCurvedLips(joy, sad, angry, open) {
    const hw = mouthW * (0.54 + joy * 0.15 - open * 0.14);
    const cornerY = joy * 0.019 - sad * 0.017 - angry * 0.013;
    const midUpY = 0.004 + open * 0.015 - angry * 0.004;
    const midLoY = -0.006 - open * 0.025 - sad * 0.004;
    const zBack = -hw * hw * 2.4;
    const upCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-hw, cornerY, zBack),
      new THREE.Vector3(-hw * 0.48, (cornerY + midUpY) * 0.55, zBack * 0.22 + 0.003),
      new THREE.Vector3(0, midUpY, 0.005),
      new THREE.Vector3(hw * 0.48, (cornerY + midUpY) * 0.55, zBack * 0.22 + 0.003),
      new THREE.Vector3(hw, cornerY, zBack),
    ]);
    const loCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-hw * 0.94, cornerY - 0.002, zBack),
      new THREE.Vector3(-hw * 0.44, (cornerY + midLoY) * 0.55, zBack * 0.22 + 0.002),
      new THREE.Vector3(0, midLoY, 0.004),
      new THREE.Vector3(hw * 0.44, (cornerY + midLoY) * 0.55, zBack * 0.22 + 0.002),
      new THREE.Vector3(hw * 0.94, cornerY - 0.002, zBack),
    ]);
    if (upLipMesh.geometry) upLipMesh.geometry.dispose();
    if (loLipMesh.geometry) loLipMesh.geometry.dispose();
    upLipMesh.geometry = new THREE.TubeGeometry(upCurve, 20, 0.0085, 10, false);
    loLipMesh.geometry = new THREE.TubeGeometry(loCurve, 20, 0.0095, 10, false);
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
      const lift = raise * 0.025 + sad * 0.013 - angry * 0.015 + smugLift;
      p.position.y = y0 + lift;
      // Hug forehead curvature tightly so zero gap ever opens from the side!
      p.position.z = browZ - Math.max(0, lift) * 0.22 + angry * 0.005;
      p.rotation.z = s * (-sad * 0.38 + angry * 0.40 - joy * 0.06);
    });

    const o = Math.max(0, Math.min(1, open));
    rebuildCurvedLips(joy, sad, angry, o);
    cavity.scale.y = 0.08 + o * 1.15;
    cavity.scale.x = 0.95 - o * 0.18 + joy * 0.22;
    cavity.position.y = -o * 0.006 + joy * 0.005 - sad * 0.005;
    cavity.position.z = -0.003 + o * 0.008;

    if (beardSide) {
      beardSide.forEach(({ g, s, y0 }) => {
        g.rotation.z = s * (0.14 * joy - 0.10 * sad - 0.08 * angry);
        g.position.y = y0 + 0.004 * joy + 0.005 * o;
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
  const onPose = defaults.onPose || null;

  function setArm(side, pose = {}) {
    const a = side === 'L' ? armL : armR;
    const d = side === 'L' ? baseL : baseR;
    if (a) a.poseArm({ fwd: pose.fwd ?? d.fwd, out: pose.out ?? d.out, bend: pose.bend ?? d.bend, curl: pose.curl ?? d.curl ?? null });
    if (onPose) onPose();
  }
  setArm('L', baseL);
  setArm('R', baseR);

  function setHead({ nod = 0, turn = 0, tilt = 0 } = {}) { head.rotation.set(nod, turn, tilt); }
  function setBody({ lean = baseLean, sway = 0, twist = 0, bob = 0, shift = 0 } = {}) {
    body.rotation.set(lean, twist, sway);
    body.position.x = shift;
    body.position.y = baseBodyY + bob;
    if (onPose) onPose();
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
      armR: defaults.hasStick ? { ...baseR, fwd: baseR.fwd + sw * 0.35 } : { fwd: baseR.fwd + sw, out: baseR.out, bend: baseR.bend + Math.max(0, sw) * 0.22 },
    };
  }

  return { root, head, body, setFace: faceRig.setFace, setArm, setHead, setBody, stride };
}

// =========================================================================
// 1. BOAZ_OLD — The Very Old Man ("bent like a question mark", 1.62 m)
// =========================================================================
function buildBoazOld({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#b67a56', beardHex = '#ddd6c8', robeHex = '#6c5c4a', cloakHex = '#8d7a5f', trimHex = '#483b2e';
  const skM = clay(skinHex);
  // ONE unified white hair material across beard, moustache, brows, and head hair!
  const hairWhiteM = clay(beardHex, { bumpScale: 0.16 });
  const robeM = clay(robeHex), cloakM = clay(cloakHex);

  // Firm tailored clay lower robe (belt sits cleanly at y = 0.65 BELOW the mantle hem at y = 0.74 -> ZERO poking belt ends!)
  const lowerRobe = buildTailoredGarment(THREE, [
    [0.245, 0.075], [0.256, 0.12], [0.246, 0.28], [0.220, 0.48], [0.194, 0.65], [0.200, 0.78], [0.188, 0.90]
  ], robeM, { scaleX: 1.0, scaleZ: 0.92, foldCount: 8, foldAmp: 0.015, beltY: 0.65, hemY: 0.08 });
  body.add(lowerRobe);

  const hemRim = M(new THREE.TorusGeometry(0.245, 0.014, 14, 52), robeM, body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.0, 0.92, 1.0); hemRim.position.y = 0.082;

  // Clean tied clay waist belt completely BELOW the mantle hem (y = 0.65, zero clipping into mantle!)
  addTiedBelt(THREE, M, clay, body, { y: 0.65, rx: 0.196, rz: 0.182, thick: 0.020, hex: trimHex, tailLen: 0.15, knotX: 0.065 });

  // Firm hunched upper wool mantle ending cleanly at y = 0.74 (clear of belt!) with lowered neck opening (y = 1.02)
  const upperMantle = buildTailoredGarment(THREE, [
    [0.220, 0.74], [0.232, 0.84], [0.230, 0.96], [0.195, 1.03], [0.118, 1.06], [0.068, 1.07]
  ], cloakM, { scaleX: 1.05, scaleZ: 1.04, foldCount: 6, foldAmp: 0.009, beltY: 0.86, hemY: 0.74, tiltX: 0.18, shiftZ: -0.14 });
  body.add(upperMantle);

  // Lowered, slimmer mantle collar (y = 1.025) so 4 cm of real sculpted neck shows coming forward out of the bent back!
  const collar = M(new THREE.TorusGeometry(0.112, 0.024, 16, 44), cloakM, body);
  collar.rotation.x = Math.PI / 2 + 0.34;
  collar.position.set(0, 1.025, 0.048);

  // Clear 4 cm sculpted neck emerging forward from the stooped upper back
  const neck = M(new THREE.CylinderGeometry(0.062, 0.072, 0.15, 24), skM, body);
  neck.position.set(0, 1.095, 0.095);
  neck.rotation.x = 0.38;

  // Head raised slightly above the lowered collar so neck reads unmistakably from front, 3/4, side & back!
  head.position.set(0, 1.150, 0.142);
  head.scale.setScalar(1.12);

  // Smooth 64x64 spline weathered skull
  const skullPts = [
    [0.001, 0.00], [0.095, 0.022], [0.138, 0.085], [0.148, 0.18],
    [0.151, 0.29], [0.145, 0.38], [0.118, 0.44], [0.065, 0.468], [0.001, 0.476]
  ];
  const skullR = makeProfileSampler(THREE, skullPts);
  const skull = M(smoothLathe(THREE, skullPts, 64, 64), skM, head);
  skull.scale.set(0.96, 1.0, 1.06);

  // Prominent curved/hooked clay nose
  const noseUpper = M(new THREE.CapsuleGeometry(0.022, 0.058, 12, 20), skM, head);
  noseUpper.position.set(0, 0.224, 0.172);
  noseUpper.rotation.x = -0.34;
  const noseHook = M(new THREE.SphereGeometry(0.032, 24, 20), skM, head);
  noseHook.scale.set(0.92, 1.05, 1.24);
  noseHook.position.set(0, 0.180, 0.194);

  // Large low-set clay ears
  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.040, 22, 18), skM, head);
    ear.scale.set(0.55, 1.25, 0.85);
    ear.position.set(s * 0.150, 0.190, -0.012);
    ear.rotation.z = -s * 0.12;
  }

  // HEAD HAIR: grows out of the head — FLAT/SUNK into skull at the upper edge (zero rolled sausage!),
  // fuller & lower behind the ears and across the nape, with unified clay hair strands!
  const backHairGeo = new THREE.SphereGeometry(1, 72, 56);
  const bhPos = backHairGeo.attributes.position;
  const bv = new THREE.Vector3();
  for (let i = 0; i < bhPos.count; i++) {
    bv.fromBufferAttribute(bhPos, i);
    const dir = bv.clone().normalize();
    const y = 0.06 + (dir.y * 0.5 + 0.5) * 0.26; // spans y = 0.06 .. 0.32
    const sr = skullR(y);
    const a = Math.atan2(dir.x, dir.z);
    // Hair lives behind/beside the ears (z < 0.02), lower & fuller at the nape behind ears, tapering flat to 0 at y = 0.275
    const backMask = sm(-dir.z, -0.08, 0.28);
    const topTaper = 1 - sm(y, 0.225, 0.285); // sinks cleanly into skull at upper edge!
    const lowMask = sm(y, 0.075, 0.125);
    const mask = backMask * topTaper * lowMask;
    // Fuller lower down behind the ears & nape (y ~ 0.14..0.21), thin/flat at upper border!
    const napeFull = 0.026 * sm(0.24 - y, 0, 0.10) * sm(-dir.z, 0.1, 0.65);
    const strand = 0.0042 * Math.sin(a * 28 + y * 14);
    const offset = mask > 0.01 ? (-0.008 + mask * (0.018 + napeFull + strand)) : -0.016;
    const rx = (sr * 0.96 + offset);
    const rz = (sr * 1.06 + offset);
    bhPos.setXYZ(i, Math.sin(a) * rx * Math.sqrt(Math.max(0.02, 1 - dir.y * dir.y * 0.45)), y, Math.cos(a) * rz * Math.sqrt(Math.max(0.02, 1 - dir.y * dir.y * 0.45)));
  }
  backHairGeo.computeVertexNormals();
  smoothSeams(backHairGeo);
  M(backHairGeo, hairWhiteM, head);

  // ORGANIC CHEEK-TO-CHIN CARVED BEARD (grows thin from sideburns beside the ears, uneven soft cheek line
  // sunk directly INTO the skin -> ZERO straight rim, ZERO cup gap! Thickens toward chin, clears mantle!)
  const beardGeo = new THREE.SphereGeometry(1, 76, 60);
  const bPos = beardGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    bv.fromBufferAttribute(bPos, i);
    const dir = bv.clone().normalize();
    // Map sphere vertically over y = -0.115 (beard tip) .. 0.235 (sideburns beside ears)
    const uY = dir.y * 0.5 + 0.5;
    const y = -0.115 + uY * 0.350;
    const a = Math.atan2(dir.x, dir.z);
    const absX = Math.abs(Math.sin(a));

    // Uneven organic upper cheek border: high at sideburns beside ears (y ~ 0.215), swooping softly down cheeks toward mouth corners (y ~ 0.112)
    const sideburnH = 0.095 + 0.125 * Math.pow(absX, 1.55) + 0.009 * Math.sin(a * 9 + 0.7);
    const upperFade = 1 - sm(y, sideburnH - 0.032, sideburnH + 0.008);
    // Keep front-facing & side cheeks covered, tuck cleanly behind jawline at back of head
    const frontMask = sm(Math.cos(a), -0.35, 0.20);
    // Clean open oval field of skin around the visible mouth (y ~ 0.114, |x| < 0.055)
    const mouthDist = Math.hypot((Math.sin(a) * 0.145) / 0.058, (y - 0.116) / 0.034);
    const mouthClear = sm(mouthDist, 0.72, 1.15);

    const mask = upperFade * frontMask * mouthClear;

    // Base radius hugs actual skull above jaw (y >= 0.085), then tapers smoothly with ZERO waist/pinch down to chin tip (-0.115)!
    const jawR = skullR(0.085);
    const baseR = y >= 0.085 ? skullR(y) : jawR * Math.pow(Math.max(0.001, (y + 0.115) / 0.200), 0.56);
    // Thinner on upper cheeks, fuller toward chin; unified medium clay strand carving (not overly harsh!)
    const chinThick = 0.009 + 0.026 * sm(0.11 - y, 0, 0.14);
    const strand = (0.0044 * Math.sin(a * 26 + y * 10 + Math.sin(y * 18) * 0.5) + 0.0085 * Math.pow(0.5 + 0.5 * Math.sin(a * 8 + 1.1 + y * 4), 2)) * sm(sideburnH - y, 0.01, 0.06);

    // CRITICAL: where mask -> 0 (upper cheek border & mouth opening), offset goes NEGATIVE (-0.014) -> sinks cleanly INTO skull skin!
    const offset = -0.014 + mask * (0.014 + chinThick + strand);
    const rx = Math.max(0.001, baseR * 0.96 + offset);
    const rz = Math.max(0.001, baseR * 1.06 + offset);
    // Sweep lower chin tip gently forward so it rests cleanly OVER the front of his mantle (zero clipping!)
    const forwardSweep = Math.max(0, (0.08 - y) / 0.195) * 0.036 * frontMask;
    bPos.setXYZ(i, Math.sin(a) * rx, y, Math.cos(a) * rz + forwardSweep);
  }
  beardGeo.computeVertexNormals();
  smoothSeams(beardGeo);
  M(beardGeo, hairWhiteM, head);

  // MOUSTACHE: starts flush ON upper lip skin under the nose, curves around the corners of the mouth
  // and flows directly INTO the cheek beard — leaving the mouth completely free in a clean field of skin!
  const beardSide = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.position.set(s * 0.016, 0.146, 0.148); // seated directly ON the skin (zero light gap from side!)
    head.add(g);
    const mCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.002, 0.004),
      new THREE.Vector3(s * 0.036, 0.000, -0.002),
      new THREE.Vector3(s * 0.064, -0.022, -0.018),
      new THREE.Vector3(s * 0.072, -0.048, -0.030), // flows straight into cheek beard at mouth corner!
    ]);
    const mGeo = new THREE.TubeGeometry(mCurve, 28, 0.0155, 14, false);
    const mp = mGeo.attributes.position;
    for (let i = 0; i < mp.count; i++) {
      const x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i);
      // Matching carved clay hair strands (unified with beard, brows & head hair!)
      const gr = 0.0028 * Math.sin(x * 150 + y * 95);
      mp.setXYZ(i, x, y + gr * 0.5, z + gr);
    }
    mGeo.computeVertexNormals();
    M(mGeo, hairWhiteM, g);
    const tip0 = M(new THREE.SphereGeometry(0.0145, 12, 10), hairWhiteM, g);
    tip0.position.copy(mCurve.getPoint(0));
    return { g, s, y0: 0.146 };
  });

  // Natural warm-skin-toned visible mouth (NOT red!), unified carved brows flush on forehead!
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: beardHex, lipHex: '#9a6144',
    eyeX: 0.052, eyeY: 0.252, eyeZ: 0.134, eyeR: 0.034, eyeSquashY: 0.92, eyeTiltZ: -0.04,
    browY: 0.302, browZ: 0.146, browW: 0.054, browThick: 0.0145, carvedBrows: true,
    mouthY: 0.114, mouthZ: 0.150, mouthW: 0.046,
    beardSide,
  });

  // Arms emerge cleanly at the WIDEST SHOULDER POINT under the mantle's side edge (NOT sunk into front of chest!)
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.140, p0y: 0.968, p0z: -0.020,
    sx: 0.228, sy: 0.955, sz: -0.015,
    upperLen: 0.25, foreLen: 0.24,
    rFlare: 0.068, rSh: 0.048, rEl: 0.040, rWr: 0.033,
    sleeveMat: cloakM, skinMat: skM, cuffHex: trimHex, handScale: 0.96, clay,
  };
  const armL = buildContinuousArm(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildContinuousArm(THREE, M, armCfg, body, -1, kh.R);

  // HAND-CARVED WOODEN WALKING STICK (kit/craft.js stick()) held cleanly in his right hand, tip grounded on y = 0!
  const staffGeo = stick([[0, 0.014], [0.4, 0.016], [1.05, 0.019], [1.24, 0.023]], { seed: 9, seg: 28, cell: 0.012 });
  const staffMesh = M(staffGeo, WOOD('#6e4b2e'), root);
  const updateStaff = () => {
    root.updateMatrixWorld(true);
    const wp = new THREE.Vector3();
    armR.wrG.getWorldPosition(wp);
    root.worldToLocal(wp);
    // Position stick so its handle passes cleanly through the curled right palm and its tip rests squarely on y = 0!
    staffMesh.position.set(wp.x - 0.015, 0, wp.z + 0.045);
    staffMesh.rotation.set(0.05, 0, -0.04);
  };

  // Genuine kit sandal feet on y = 0
  const footL = sandalFoot(skinHex, { side: 1, leg: 0.24, sole: '#4a3626', strap: '#5c4430', sandal: true });
  footL.scale.setScalar(0.94); footL.position.set(0.095, 0, 0.02); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.24, sole: '#4a3626', strap: '#5c4430', sandal: true });
  footR.scale.setScalar(0.94); footR.position.set(-0.095, 0, 0.02); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, lowerRobe, {
    lean: 0.04,
    stepLen: 0.62,
    armSwing: 0.22,
    hemKickY: 0.46,
    hasStick: true,
    onPose: updateStaff,
    armL: { fwd: 0.14, out: 0.14, bend: 0.42 },
    armR: { fwd: 0.48, out: 0.12, bend: 0.62, curl: 'grip' },
  });
}

// =========================================================================
// 2. NAOMI_CHILD — Small Street Child (1.18 m, seamless carved curls, smooth shoulder slope)
// =========================================================================
function buildNaomiChild({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#cc8e62', hairHex = '#382214', tunicHex = '#c9a65b', sashHex = '#7c4c3a', trimHex = '#9c6e38';
  const skM = clay(skinHex), hairM = clay(hairHex, { bumpScale: 0.22 }), tunicM = clay(tunicHex);

  // Raised smooth shoulder slope on the dress itself so sleeve continues the exact slope with ZERO peak/notch!
  const tunic = buildTailoredGarment(THREE, [
    [0.195, 0.22], [0.205, 0.26], [0.190, 0.38], [0.156, 0.52],
    [0.154, 0.62], [0.158, 0.70], [0.142, 0.748], [0.095, 0.772], [0.054, 0.782]
  ], tunicM, { scaleX: 1.02, scaleZ: 0.90, foldCount: 7, foldAmp: 0.013, beltY: 0.52, hemY: 0.22 });
  body.add(tunic);

  const hemRim = M(new THREE.TorusGeometry(0.194, 0.011, 14, 48), clay(trimHex), body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.02, 0.90, 1.0); hemRim.position.y = 0.228;

  const collar = M(new THREE.TorusGeometry(0.066, 0.013, 14, 32), clay(trimHex), body);
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.774;

  addTiedBelt(THREE, M, clay, body, { y: 0.52, rx: 0.152, rz: 0.138, thick: 0.016, hex: sashHex, tailLen: 0.12, knotX: 0.045 });

  const neck = M(new THREE.CylinderGeometry(0.048, 0.056, 0.08, 22), skM, body);
  neck.position.y = 0.800;

  head.position.y = 0.820;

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

  // ONE CONTINUOUS HEAD OF CARVED CURLY HAIR (zero straight seam from crown to ear!)
  // Uses smooth 3D Cartesian curl displacement + smoothstep hairline, PLUS varied rounded front & temple curls!
  const hairGeo = new THREE.SphereGeometry(0.200, 76, 60);
  // Rotate sphere so UV seam sits at the very back-bottom, never across the side!
  hairGeo.rotateY(Math.PI);
  const hPos = hairGeo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < hPos.count; i++) {
    v.fromBufferAttribute(hPos, i);
    const dir = v.clone().normalize();
    const c1 = Math.abs(Math.sin(dir.x * 9.8 + dir.z * 4.4) * Math.cos(dir.y * 9.2 - dir.z * 3.8));
    const c2 = 0.5 + 0.5 * Math.sin(dir.x * 17.5 - dir.y * 13.5 + dir.z * 7.5);
    const ridge = 0.017 * Math.pow(c1, 0.85) + 0.0045 * c2;
    const crownBoost = 0.018 * sm(dir.y, 0.05, 0.75);
    const backFull = 0.016 * sm(-dir.z, 0.0, 0.75);
    // Smooth, continuous forehead clearing (zero hard conditional -> ZERO vertical seam from crown to ear!)
    const frontClear = -0.028 * sm(dir.z, 0.15, 0.65) * sm(0.55 - dir.y, 0.0, 0.45);
    const rad = 0.193 + ridge + crownBoost + backFull + frontClear;
    hPos.setXYZ(i, dir.x * rad * 1.03, dir.y * rad * 1.02, dir.z * rad * 1.03);
  }
  hairGeo.computeVertexNormals();
  smoothSeams(hairGeo);
  const hairMesh = M(hairGeo, hairM, head);
  hairMesh.position.set(0, 0.236, -0.044);

  // Varied rounded front & temple curls connected solidly into main hair mass (no disconnected islands!)
  for (const [x, y, z, rx, ry, rz] of [
    [-0.102, 0.304,  0.112, 0.033, 0.027, 0.028], // left temple curl (medium)
    [-0.046, 0.328,  0.138, 0.036, 0.028, 0.028], // left-center curl (larger)
    [ 0.024, 0.334,  0.142, 0.030, 0.025, 0.026], // right-center curl (smaller, uneven gap!)
    [ 0.088, 0.312,  0.122, 0.035, 0.027, 0.028], // right forehead curl
    [-0.146, 0.270,  0.048, 0.032, 0.030, 0.030], // left temple curl anchored solidly into side hair
    [ 0.146, 0.272,  0.046, 0.033, 0.030, 0.030], // right temple curl anchored solidly into side hair
  ]) {
    const cg = new THREE.SphereGeometry(1, 20, 16);
    const cp = cg.attributes.position;
    for (let k = 0; k < cp.count; k++) {
      const cx = cp.getX(k), cy = cp.getY(k), cz = cp.getZ(k);
      const d = 1 + 0.06 * Math.sin(cx * 9 + cy * 7);
      cp.setXYZ(k, cx * rx * d, cy * ry * d, cz * rz * d);
    }
    cg.computeVertexNormals();
    const cm = M(cg, hairM, head);
    cm.position.set(x, y, z);
  }

  // Natural warm clay lips (just slightly darker than skin #cc8e62 -> #ad704c, ZERO lipstick red!)
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#ad704c',
    eyeX: 0.064, eyeY: 0.204, eyeZ: 0.154, eyeR: 0.046, eyeSquashY: 1.02,
    browY: 0.266, browZ: 0.156, browW: 0.046, browThick: 0.0095,
    mouthY: 0.098, mouthZ: 0.158, mouthW: 0.054,
  });

  // Smooth tangential shoulder continuation (p0 tucked cleanly INSIDE upper torso -> ZERO peak!)
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.090, p0y: 0.706, p0z: 0.0,
    sx: 0.162, sy: 0.684, sz: 0.0,
    upperLen: 0.16, foreLen: 0.15,
    rFlare: 0.056, rSh: 0.038, rEl: 0.030, rWr: 0.025,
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
