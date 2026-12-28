// look_tests/cast_new/antigravity.js — Two finished crowd characters sculpted to belong natively in our clay world
//   1. boaz_old    — Stooped old townsman (1.60 m): 64x64 spline weathered skull, 4 cm visible forward neck,
//                    real sculpted 3D clay ears (inward-rolling helix rim, concave hollow, lobe, anchored front root),
//                    Kerry-approved beard/moustache/brows/head-hair kept UNTOUCHED, ONE continuous gathered wool robe
//                    with seamless smin-blended sleeves (zero shoulder seam, zero cut at waist), tied waist belt,
//                    wooden walking stick HELD in closed kit fist via poleAt(0.0128) + curl:'pole', kit hands & feet.
//   2. naomi_child — Small street child (1.18 m): 64x64 spline round skull, real sculpted 3D clay ears clearly
//                    visible with curls parted around/behind them, smooth rounded front curls seated flush ON forehead,
//                    ONE continuous gathered dress with seamless smin-blended short sleeves (zero shoulder seam),
//                    natural warm clay lips, tied sash, kit hands & feet.
//
// Format: export const WHO, export function build(who, { THREE, clay, M, lathe })

import { buildCharacter, smoothSeams, poleAt } from '../kit/claychar.js';
import { sculpt, smin, smax, cone, ell, dents } from '../kit/sculpt.js';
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

// Evaluate radius of a spline profile at height y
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

// REAL SCULPTED 3D CLAY EAR (kit/sculpt.js SDF):
// - Outer helix rim that rolls inward/forward over the inner bowl
// - Concave inner hollow (concha) catching clear shadow from the side
// - Soft rounded lower ear lobe
// - Front root growing solidly out of the side of the head (never a flat oval!)
const EAR_CACHE = {};
function buildClayEar(THREE, skM, parent, { side = 1, h = 0.092, w = 0.062, d = 0.030, pos = [0, 0, 0], rotY = 0, rotZ = 0 }) {
  const key = `${side}_${h.toFixed(4)}_${w.toFixed(4)}_${d.toFixed(4)}`;
  if (!EAR_CACHE[key]) {
    // Local ear coordinates (unit scale, then scaled to [d, h, w]):
    // +x = outward from head (mirrored by `side`), +y = up, +z = forward toward face
    const rimPts = [
      [-0.04, 0.36,  0.22], // upper front root growing seamlessly out of head
      [0.28,  0.44,  0.02], // top helix arch
      [0.42,  0.22, -0.32], // upper-back helix rim
      [0.39, -0.10, -0.36], // mid-back helix rim
      [0.28, -0.35, -0.18], // lower-back into lobe
    ];
    const rimSegs = [];
    for (let i = 0; i < rimPts.length - 1; i++) {
      rimSegs.push(cone(rimPts[i], rimPts[i + 1], 0.145, 0.140));
    }
    // Outer backing plate (slightly cupped forward)
    const backCup = ell([0.10, 0.02, -0.06], [0.22, 0.45, 0.36]);
    // Rounded fleshy lobe at bottom
    const lobe = ell([0.16, -0.37, 0.02], [0.18, 0.17, 0.21]);
    // Front tragus root merging solidly into the skull side (-x goes into skull)
    const rootAnchor = ell([-0.14, 0.04, 0.16], [0.28, 0.38, 0.22]);
    // Subtle inner antihelix ridge
    const antiHelix = cone([0.18, 0.18, -0.14], [0.16, -0.16, -0.14], 0.095, 0.085);
    // Concave hollow (concha) carved out of the outer side (+x) inside the rim!
    const hollow = ell([0.38, 0.01, -0.04], [0.25, 0.28, 0.21]);
    // Upper scapha groove just inside the top-back rim so the helix clearly rolls inward
    const scapha = ell([0.40, 0.24, -0.14], [0.20, 0.13, 0.16]);

    const fUnit = (x0, y, z) => {
      const x = x0 * side;
      let q = smin(backCup(x, y, z), lobe(x, y, z), 0.12);
      q = smin(q, rootAnchor(x, y, z), 0.14);
      for (const r of rimSegs) q = smin(q, r(x, y, z), 0.10);
      // Carve the concave concha hollow + scapha recess
      q = smax(q, -hollow(x, y, z), 0.08);
      q = smax(q, -scapha(x, y, z), 0.07);
      // Add subtle antihelix swell back inside the hollow
      q = smin(q, antiHelix(x, y, z), 0.07);
      return q;
    };

    // Map unit SDF to physical metres (x: d, y: h, z: w)
    const f = (x, y, z) => fUnit(x / d, y / h, z / w) * Math.min(d, h, w);
    const pad = 0.008;
    const mn = [side > 0 ? -0.45 * d - pad : -0.68 * d - pad, -0.62 * h - pad, -0.58 * w - pad];
    const mx = [side > 0 ?  0.68 * d + pad :  0.45 * d + pad,  0.64 * h + pad,  0.46 * w + pad];
    const cell = Math.max(0.0022, Math.min(d, h, w) * 0.085);
    EAR_CACHE[key] = sculpt(f, mn, mx, cell, (x, y, z) => [z * 12, y * 12]);
  }
  const mesh = new THREE.Mesh(EAR_CACHE[key], skM);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.position.set(...pos);
  mesh.rotation.y = rotY;
  mesh.rotation.z = rotZ;
  parent.add(mesh);
  return mesh;
}

function addTiedBelt(THREE, M, clay, parent, { y, rx, rz, thick, hex, tailLen = 0.16, knotX = 0.06, centerZ = 0 }) {
  const bMat = clay(hex);
  const belt = M(new THREE.TorusGeometry(rx, thick, 18, 56), bMat, parent);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.0, rz / rx, 1.0);
  belt.position.set(0, y, centerZ);

  const zFront = centerZ + rz + thick * 0.55;
  const knot = M(new THREE.SphereGeometry(thick * 1.42, 18, 14), bMat, parent);
  knot.scale.set(1.15, 0.92, 0.85);
  knot.position.set(knotX, y - 0.004, zFront);

  for (const s of [-1, 1]) {
    const tail = M(new THREE.CapsuleGeometry(thick * 0.70, tailLen, 8, 14), bMat, parent);
    tail.position.set(knotX + s * thick * 0.85, y - tailLen * 0.58 - 0.014, zFront + 0.006);
    tail.rotation.z = s * 0.10;
    tail.rotation.x = -0.05;
  }
}

// Compute arm joint points [p0 (shoulder core), p1 (shoulder outer), p2 (elbow), p3 (wrist)] in body space
function computeArmPoints(THREE, cfg, sideSign, { fwd = 0.12, out = 0.14, bend = 0.35 } = {}) {
  const { p0x, p0y, p0z, sx, sy, sz, upperLen, foreLen } = cfg;
  const p0 = new THREE.Vector3(sideSign * p0x, p0y, p0z);
  const p1 = new THREE.Vector3(sideSign * sx, sy, sz);

  const shEuler = new THREE.Euler(-fwd, 0, sideSign * out, 'XYZ');
  const uVec = new THREE.Vector3(0, -upperLen, 0).applyEuler(shEuler);
  const p2 = p1.clone().add(uVec);

  const elEuler = new THREE.Euler(-(fwd + bend), 0, sideSign * (out * 0.55), 'XYZ');
  const fVec = new THREE.Vector3(0, -foreLen, 0).applyEuler(elEuler);
  const p3 = p2.clone().add(fVec);
  return { p0, p1, p2, p3 };
}

// Build wrist/hand/cuff + optional bare forearm for an arm whose clothed sleeve is smin-blended into the torso SDF!
function buildSculptedArmEnd(THREE, M, cfg, parent, sideSign, kitHandObj) {
  const { rEl, rWr, skinMat, bareForearm = false, cuffHex = null, handScale = 1.0, clay, uprightPole = false } = cfg;

  const rootG = new THREE.Group();
  parent.add(rootG);

  let foreMesh = null;
  if (bareForearm) {
    // Smooth tapered bare forearm emerging from inside the short sleeve cuff down to the wrist
    const segsU = 14, segsV = 20;
    const geo = new THREE.BufferGeometry();
    const verts = new Float32Array((segsU + 1) * (segsV + 1) * 3);
    const uvs = new Float32Array((segsU + 1) * (segsV + 1) * 2);
    const idx = [];
    for (let i = 0; i <= segsU; i++) {
      for (let j = 0; j <= segsV; j++) {
        const k = i * (segsV + 1) + j;
        uvs[k * 2] = (j / segsV) * 2;
        uvs[k * 2 + 1] = (i / segsU) * 2;
      }
    }
    for (let i = 0; i < segsU; i++) {
      for (let j = 0; j < segsV; j++) {
        const a = i * (segsV + 1) + j, b = a + 1, c = a + (segsV + 1), d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    foreMesh = M(geo, skinMat, rootG);
  }

  let cuffRing = null;
  if (cuffHex) {
    const cuffR = bareForearm ? rEl * 1.12 : rWr * 1.16;
    cuffRing = M(new THREE.TorusGeometry(cuffR, cuffR * 0.25, 14, 28), clay(cuffHex), rootG);
  }

  const wrG = new THREE.Group();
  rootG.add(wrG);
  M(new THREE.SphereGeometry(rWr * 0.88, 16, 12), skinMat, wrG);
  kitHandObj.g.scale.setScalar(1.22 * handScale);
  kitHandObj.g.position.set(0, 0.004, 0);
  wrG.add(kitHandObj.g);

  const state = { pose: null, pts: null };

  function poseArm(pose = {}) {
    state.pose = { ...pose };
    const pts = computeArmPoints(THREE, cfg, sideSign, pose);
    state.pts = pts;
    const { p0, p1, p2, p3 } = pts;
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3], false, 'centripetal', 0.5);

    if (foreMesh) {
      const geo = foreMesh.geometry;
      const pos = geo.attributes.position;
      const segsU = 14, segsV = 20;
      const tStart = 0.44, tEnd = 1.0;
      const p = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3();
      for (let i = 0; i <= segsU; i++) {
        const u = i / segsU;
        const t = tStart + (tEnd - tStart) * u;
        curve.getPointAt(t, p);
        const tang = curve.getTangentAt(t).normalize();
        const ref = Math.abs(tang.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
        n.crossVectors(tang, ref).normalize();
        b.crossVectors(tang, n).normalize();
        const rad = rEl * 0.88 + (rWr - rEl * 0.88) * u;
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

    const down = curve.getTangentAt(1.0).normalize();
    let basis;
    if (uprightPole && pose.curl === 'pole') {
      // Align hand.g's local +Z (the kit poleAt() hole axis!) upright along the walking stick!
      // Thumb at top (+Z -> up), pinky at bottom, palm facing inward (+X for s = -1 right hand).
      const zAxis = new THREE.Vector3(0.015 * sideSign, 1.0, 0.035).normalize();
      const yAxis = down.clone().negate();
      yAxis.addScaledVector(zAxis, -yAxis.dot(zAxis)).normalize();
      const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
      basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
    } else {
      const yAxis = down.clone().negate();
      const fwdHint = new THREE.Vector3(0, 0, 1);
      const xAxis = new THREE.Vector3().crossVectors(yAxis, fwdHint).normalize();
      const zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis).normalize();
      basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
    }

    wrG.position.copy(p3);
    wrG.quaternion.setFromRotationMatrix(basis);

    if (pose.curl !== undefined && pose.curl !== null) kitHandObj.set(pose.curl);

    if (cuffRing) {
      const ct = bareForearm ? 0.50 : 0.89;
      cuffRing.position.copy(curve.getPointAt(ct));
      const cTan = curve.getTangentAt(ct).normalize();
      cuffRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cTan);
    }
  }

  return { poseArm, wrG, hand: kitHandObj, state };
}

// ONE CONTINUOUS SCULPTED GARMENT + SEAMLESS SMIN-BLENDED SLEEVES (kit/sculpt.js)
// Zero line where the sleeve meets the body! Rebuilds cleanly when arm poses change (with caching).
function buildUnifiedSculptedRobe(THREE, M, parent, spec) {
  const {
    mat, profileR, centerZFn, scaleX, scaleZ,
    hemY, topY, beltY, foldCount, foldAmp,
    armL, armR, armCfg, bareForearm,
    boxMin, boxMax, cell, blendK,
  } = spec;

  const mesh = M(new THREE.BufferGeometry(), mat, parent);
  let lastKey = '';
  const geoCache = new Map();

  function rebuild() {
    const pL = armL.state.pts, pR = armR.state.pts;
    if (!pL || !pR) return;
    const key = [pL.p2, pL.p3, pR.p2, pR.p3]
      .map(v => `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`)
      .join('|');
    if (key === lastKey) return;
    lastKey = key;

    if (geoCache.has(key)) {
      mesh.geometry = geoCache.get(key);
      return;
    }

    const { rSh, rEl, rWr } = armCfg;
    const sleeves = [];
    for (const { p0, p1, p2, p3 } of [pL, pR]) {
      // Smooth upper-arm cone from inside torso -> shoulder -> elbow
      const midSh = p0.clone().lerp(p1, 0.55);
      sleeves.push(cone([midSh.x, midSh.y, midSh.z], [p1.x, p1.y, p1.z], rSh * 1.18, rSh * 1.05));
      if (bareForearm) {
        // Short sleeve ends cleanly at mid-upper-arm (t = 0.52 of shoulder->elbow)
        const sEnd = p1.clone().lerp(p2, 0.52);
        sleeves.push(cone([p1.x, p1.y, p1.z], [sEnd.x, sEnd.y, sEnd.z], rSh * 1.04, rEl * 1.08));
      } else {
        // Full sleeve ends cleanly inside the wrist cuff (0.86 of elbow->wrist)
        const wrBack = p2.clone().lerp(p3, 0.86);
        sleeves.push(cone([p1.x, p1.y, p1.z], [p2.x, p2.y, p2.z], rSh * 1.04, rEl * 1.02));
        sleeves.push(cone([p2.x, p2.y, p2.z], [wrBack.x, wrBack.y, wrBack.z], rEl * 1.02, rWr * 1.04));
      }
    }

    const torsoSDF = (x, y, z) => {
      const yc = Math.max(hemY, Math.min(topY, y));
      const cz = centerZFn(yc);
      const R0 = profileR(yc);
      const dx = x / scaleX;
      const dz = (z - cz) / scaleZ;
      const r = Math.hypot(dx, dz);
      // Vertical wool folds below the waist belt, soft gentle drape above
      let fold = 0;
      if (r > 0.015) {
        const an = Math.atan2(dx, dz);
        const belowBelt = clamp01((beltY - yc) / Math.max(0.05, beltY - hemY));
        const ridge = 1 - Math.pow(Math.abs(Math.sin(an * (foldCount * 0.5) + 0.35 * Math.sin(an * 2))), 0.65);
        fold = -foldAmp * Math.pow(belowBelt, 1.2) * (ridge - 0.35);
      }
      const dRad = (r - (R0 + fold)) * Math.min(scaleX, scaleZ);
      const dBot = hemY - y;
      const dTop = y - topY;
      return smax(smax(dRad, dBot, 0.014), dTop, 0.016);
    };

    const f = (x, y, z) => {
      let d = torsoSDF(x, y, z);
      for (const s of sleeves) d = smin(d, s(x, y, z), blendK);
      if (Math.abs(d) < 0.025) d += dents(x, y, z, 0.0012, 1.3);
      return d;
    };

    const uvf = (x, y, z) => [Math.atan2(x, z) * 0.45, y * 1.6];
    const geo = sculpt(f, boxMin, boxMax, cell, uvf);
    geo.userData.base = geo.attributes.position.array.slice();
    geoCache.set(key, geo);
    mesh.geometry = geo;
  }

  return { mesh, rebuild };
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
      new THREE.Vector3(s * hw, -0.002, -0.014),
    ]);
    const bGeo = new THREE.TubeGeometry(bCurve, 28, browThick, 14, false);
    if (carvedBrows) {
      const bp = bGeo.attributes.position;
      for (let i = 0; i < bp.count; i++) {
        const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
        const g = 0.0026 * Math.sin(x * 165 + y * 55);
        bp.setXYZ(i, x, y + g * 0.6, z + g);
      }
      bGeo.computeVertexNormals();
    }
    M(bGeo, browM, p);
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

function attachControls(root, body, head, armL, armR, footL, footR, faceRig, unifiedRobe, defaults = {}) {
  const baseBodyY = body.position.y;
  const baseLean = defaults.lean || 0;
  const baseL = defaults.armL || { fwd: 0.12, out: 0.14, bend: 0.34 };
  const baseR = defaults.armR || { fwd: 0.12, out: 0.14, bend: 0.34 };
  const onPose = defaults.onPose || null;

  function updateRobe() {
    if (unifiedRobe) unifiedRobe.rebuild();
    if (onPose) onPose();
  }

  function setArm(side, pose = {}) {
    const a = side === 'L' ? armL : armR;
    const d = side === 'L' ? baseL : baseR;
    if (a) a.poseArm({ fwd: pose.fwd ?? d.fwd, out: pose.out ?? d.out, bend: pose.bend ?? d.bend, curl: pose.curl ?? d.curl ?? null });
    updateRobe();
  }
  armL.poseArm(baseL);
  armR.poseArm(baseR);
  updateRobe();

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
        const smk = k * k * (3 - 2 * k);
        f.position.z = (-A + 2 * A * smk) * amt;
        f.position.y = 0.040 * Math.sin(Math.PI * k) * amt;
        f.rotation.x = (0.20 * (1 - smk) - 0.16 * smk) * amt;
      }
    };
    moveFoot(footL, ph);
    moveFoot(footR, (ph + 0.5) % 1);

    const garment = unifiedRobe ? unifiedRobe.mesh : null;
    if (garment && garment.geometry && garment.geometry.userData.base) {
      const pos = garment.geometry.attributes.position;
      const B = garment.geometry.userData.base;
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

  return { root, head, body, setFace: faceRig.setFace, setArm, setHead, setBody, stride, updateRobe };
}

// =========================================================================
// 1. BOAZ_OLD — The Very Old Man ("bent like a question mark", 1.62 m)
// =========================================================================
function buildBoazOld({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#b67a56', beardHex = '#ddd6c8', robeHex = '#75634e', trimHex = '#483b2e';
  const skM = clay(skinHex);
  // ONE unified white hair material across beard, moustache, brows, and head hair (KEPT UNTOUCHED!)
  const hairWhiteM = clay(beardHex, { bumpScale: 0.16 });
  const robeM = clay(robeHex);

  // ONE CONTINUOUS GATHERED WOOL ROBE (hem y = 0.08 -> pinched waist y = 0.65 -> stooped shoulders -> collar y = 1.03)
  // Zero horizontal cut between upper and lower robe! Belt sits snugly IN the waist gather with zero gap.
  const robeProfilePts = [
    [0.246, 0.08], [0.254, 0.16], [0.244, 0.32], [0.218, 0.50],
    [0.186, 0.65], // waist gathered snugly by the tied belt!
    [0.208, 0.78], [0.222, 0.90], [0.202, 0.985], [0.132, 1.025], [0.072, 1.040]
  ];
  const robeR = makeProfileSampler(THREE, robeProfilePts);
  // Gentle continuous forward stoop of upper spine above the waist (no separate tilted upper block!)
  const boazCenterZ = y => 0.055 * sm(y, 0.65, 1.03) - 0.018 * Math.sin(clamp01((y - 0.65) / 0.38) * Math.PI);

  const hemRim = M(new THREE.TorusGeometry(0.245, 0.013, 14, 52), robeM, body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.0, 0.92, 1.0); hemRim.position.y = 0.084;

  // Clean tied clay waist belt hugging the gathered waist at y = 0.65 (zero gap front, side, or back!)
  addTiedBelt(THREE, M, clay, body, {
    y: 0.65, rx: 0.188, rz: 0.173, thick: 0.021, hex: trimHex, tailLen: 0.16, knotX: 0.062, centerZ: boazCenterZ(0.65),
  });

  // Lowered, slimmer wool collar (y = 1.025) so 4 cm of real sculpted neck shows coming forward out of the bent back!
  const collar = M(new THREE.TorusGeometry(0.106, 0.021, 16, 44), robeM, body);
  collar.rotation.x = Math.PI / 2 + 0.34;
  collar.position.set(0, 1.025, 0.052);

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

  // REAL SCULPTED 3D CLAY EARS (inward-rolling helix rim, concave inner hollow, rounded lobe, anchored front root!)
  for (const s of [-1, 1]) {
    buildClayEar(THREE, skM, head, {
      side: s,
      h: 0.098, w: 0.068, d: 0.034,
      pos: [s * 0.142, 0.192, -0.012],
      rotY: -s * 0.16,
      rotZ: -s * 0.08,
    });
  }

  // HEAD HAIR (Kerry-approved — KEPT EXACTLY AS-IS!)
  const backHairGeo = new THREE.SphereGeometry(1, 72, 56);
  const bhPos = backHairGeo.attributes.position;
  const bv = new THREE.Vector3();
  for (let i = 0; i < bhPos.count; i++) {
    bv.fromBufferAttribute(bhPos, i);
    const dir = bv.clone().normalize();
    const y = 0.06 + (dir.y * 0.5 + 0.5) * 0.26; // spans y = 0.06 .. 0.32
    const sr = skullR(y);
    const a = Math.atan2(dir.x, dir.z);
    const backMask = sm(-dir.z, -0.08, 0.28);
    const topTaper = 1 - sm(y, 0.225, 0.285);
    const lowMask = sm(y, 0.075, 0.125);
    const mask = backMask * topTaper * lowMask;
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

  // ORGANIC CHEEK-TO-CHIN CARVED BEARD (Kerry-approved — KEPT EXACTLY AS-IS!)
  const beardGeo = new THREE.SphereGeometry(1, 76, 60);
  const bPos = beardGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    bv.fromBufferAttribute(bPos, i);
    const dir = bv.clone().normalize();
    const uY = dir.y * 0.5 + 0.5;
    const y = -0.115 + uY * 0.350;
    const a = Math.atan2(dir.x, dir.z);
    const absX = Math.abs(Math.sin(a));

    const sideburnH = 0.095 + 0.125 * Math.pow(absX, 1.55) + 0.009 * Math.sin(a * 9 + 0.7);
    const upperFade = 1 - sm(y, sideburnH - 0.032, sideburnH + 0.008);
    const frontMask = sm(Math.cos(a), -0.35, 0.20);
    const mouthDist = Math.hypot((Math.sin(a) * 0.145) / 0.058, (y - 0.116) / 0.034);
    const mouthClear = sm(mouthDist, 0.72, 1.15);

    const mask = upperFade * frontMask * mouthClear;

    const jawR = skullR(0.085);
    const baseR = y >= 0.085 ? skullR(y) : jawR * Math.pow(Math.max(0.001, (y + 0.115) / 0.200), 0.56);
    const chinThick = 0.009 + 0.026 * sm(0.11 - y, 0, 0.14);
    const strand = (0.0044 * Math.sin(a * 26 + y * 10 + Math.sin(y * 18) * 0.5) + 0.0085 * Math.pow(0.5 + 0.5 * Math.sin(a * 8 + 1.1 + y * 4), 2)) * sm(sideburnH - y, 0.01, 0.06);

    const offset = -0.014 + mask * (0.014 + chinThick + strand);
    const rx = Math.max(0.001, baseR * 0.96 + offset);
    const rz = Math.max(0.001, baseR * 1.06 + offset);
    const forwardSweep = Math.max(0, (0.08 - y) / 0.195) * 0.036 * frontMask;
    bPos.setXYZ(i, Math.sin(a) * rx, y, Math.cos(a) * rz + forwardSweep);
  }
  beardGeo.computeVertexNormals();
  smoothSeams(beardGeo);
  M(beardGeo, hairWhiteM, head);

  // MOUSTACHE (Kerry-approved — KEPT EXACTLY AS-IS!)
  const beardSide = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.position.set(s * 0.016, 0.146, 0.148);
    head.add(g);
    const mCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.002, 0.004),
      new THREE.Vector3(s * 0.036, 0.000, -0.002),
      new THREE.Vector3(s * 0.064, -0.022, -0.018),
      new THREE.Vector3(s * 0.072, -0.048, -0.030),
    ]);
    const mGeo = new THREE.TubeGeometry(mCurve, 28, 0.0155, 14, false);
    const mp = mGeo.attributes.position;
    for (let i = 0; i < mp.count; i++) {
      const x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i);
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

  // Seamless smin-blended arms emerging smoothly out of the continuous wool robe shoulders!
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.125, p0y: 0.945, p0z: boazCenterZ(0.945),
    sx: 0.225, sy: 0.930, sz: boazCenterZ(0.930),
    upperLen: 0.25, foreLen: 0.24,
    rSh: 0.052, rEl: 0.043, rWr: 0.035,
    skinMat: skM, bareForearm: false, cuffHex: trimHex, handScale: 0.96, clay,
  };
  const armL = buildSculptedArmEnd(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildSculptedArmEnd(THREE, M, { ...armCfg, uprightPole: true }, body, -1, kh.R);

  const unifiedRobe = buildUnifiedSculptedRobe(THREE, M, body, {
    mat: robeM,
    profileR: robeR,
    centerZFn: boazCenterZ,
    scaleX: 1.0,
    scaleZ: 0.92,
    hemY: 0.08,
    topY: 1.035,
    beltY: 0.65,
    foldCount: 8,
    foldAmp: 0.014,
    armL, armR, armCfg,
    bareForearm: false,
    boxMin: [-0.42, 0.06, -0.32],
    boxMax: [ 0.42, 1.06,  0.44],
    cell: 0.0105,
    blendK: 0.048,
  });

  // HAND-CARVED WOODEN WALKING STICK (HELD via kit poleAt(0.0128) + curl:'pole'):
  // Fitted radius at grip height = 0.0128 * hand.g.scale.x = 0.0150 m -> ZERO wood-through-hand penetration!
  const gripR = 0.0128 * (1.22 * armCfg.handScale); // exact kit pole radius = 0.01499 m
  const staffGeo = stick([
    [0, gripR * 0.90],
    [0.45, gripR * 0.96],
    [0.95, gripR],       // exact fitted grip zone
    [1.14, gripR * 1.04],
    [1.22, gripR * 1.18], // carved wooden knob just above the closed thumb
  ], { seed: 9, seg: 28, cell: 0.010 });
  const staffMesh = M(staffGeo, WOOD('#6e4b2e'), root);

  const updateStaff = () => {
    root.updateMatrixWorld(true);
    const [px, py] = poleAt(0.0128);
    // Right hand is s = -1 -> hole sits at (-s * px, py, 0) = (+px, py, 0) in hand.g local space!
    const holeWorld = new THREE.Vector3(px, py, 0).applyMatrix4(armR.hand.g.matrixWorld);
    const zTipWorld = new THREE.Vector3(px, py, 1).applyMatrix4(armR.hand.g.matrixWorld);
    const holeRoot = root.worldToLocal(holeWorld.clone());
    const poleDir = root.worldToLocal(zTipWorld.clone()).sub(holeRoot).normalize();
    if (poleDir.y < 0) poleDir.negate();

    // Intersect the exact fist-hole axis with the floor plane y = 0 so the stick rests squarely on the ground!
    const tFloor = -holeRoot.y / Math.max(0.2, poleDir.y);
    const groundPt = holeRoot.clone().addScaledVector(poleDir, tFloor);
    staffMesh.position.copy(groundPt);
    staffMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), poleDir);
  };

  // Genuine kit sandal feet on y = 0
  const footL = sandalFoot(skinHex, { side: 1, leg: 0.24, sole: '#4a3626', strap: '#5c4430', sandal: true });
  footL.scale.setScalar(0.94); footL.position.set(0.095, 0, 0.02); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.24, sole: '#4a3626', strap: '#5c4430', sandal: true });
  footR.scale.setScalar(0.94); footR.position.set(-0.095, 0, 0.02); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, unifiedRobe, {
    lean: 0.04,
    stepLen: 0.62,
    armSwing: 0.22,
    hemKickY: 0.46,
    hasStick: true,
    onPose: updateStaff,
    armL: { fwd: 0.14, out: 0.14, bend: 0.42 },
    armR: { fwd: 0.46, out: 0.13, bend: 0.68, curl: 'pole' },
  });
}

// =========================================================================
// 2. NAOMI_CHILD — Small Street Child (1.18 m, visible sculpted ears, flush front curls, seamless dress)
// =========================================================================
function buildNaomiChild({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#cc8e62', hairHex = '#382214', tunicHex = '#c9a65b', sashHex = '#7c4c3a', trimHex = '#9c6e38';
  const skM = clay(skinHex), hairM = clay(hairHex, { bumpScale: 0.20 }), tunicM = clay(tunicHex);

  const tunicProfilePts = [
    [0.195, 0.22], [0.204, 0.27], [0.188, 0.38], [0.150, 0.52],
    [0.152, 0.62], [0.156, 0.70], [0.140, 0.748], [0.095, 0.770], [0.056, 0.780]
  ];
  const tunicR = makeProfileSampler(THREE, tunicProfilePts);

  const hemRim = M(new THREE.TorusGeometry(0.194, 0.011, 14, 48), clay(trimHex), body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.02, 0.90, 1.0); hemRim.position.y = 0.228;

  const collar = M(new THREE.TorusGeometry(0.066, 0.013, 14, 32), clay(trimHex), body);
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.774;

  addTiedBelt(THREE, M, clay, body, { y: 0.52, rx: 0.150, rz: 0.136, thick: 0.016, hex: sashHex, tailLen: 0.12, knotX: 0.045 });

  const neck = M(new THREE.CylinderGeometry(0.048, 0.056, 0.08, 22), skM, body);
  neck.position.y = 0.800;

  head.position.y = 0.820;

  // Smooth 64x64 spline round-cheeked child skull
  const naomiSkullPts = [
    [0.001, 0.00], [0.095, 0.022], [0.158, 0.082], [0.184, 0.16],
    [0.182, 0.245], [0.158, 0.32], [0.105, 0.368], [0.001, 0.382]
  ];
  const naomiSkullR = makeProfileSampler(THREE, naomiSkullPts);
  const skull = M(smoothLathe(THREE, naomiSkullPts, 64, 64), skM, head);
  skull.scale.set(1.02, 1.0, 0.98);

  const nose = M(new THREE.SphereGeometry(0.021, 20, 16), skM, head);
  nose.scale.set(1.12, 0.88, 1.0);
  nose.position.set(0, 0.168, 0.182);

  // REAL SCULPTED 3D CLAY EARS (inward-rolling helix rim, concave hollow, rounded lobe, anchored front root!)
  for (const s of [-1, 1]) {
    buildClayEar(THREE, skM, head, {
      side: s,
      h: 0.078, w: 0.056, d: 0.032,
      pos: [s * 0.184, 0.178, -0.004],
      rotY: -s * 0.18,
      rotZ: -s * 0.06,
    });
  }

  // ONE CONTINUOUS HEAD OF CARVED CURLY HAIR:
  // - Smoothly parted BEHIND & ABOVE both ears so her sculpted 3D ears are clearly visible from 3/4 and side!
  // - Clean smooth scalloped front hairline hugging the forehead (ZERO disconnected dots, ZERO stand-off!)
  const hairGeo = new THREE.SphereGeometry(0.200, 84, 68);
  hairGeo.rotateY(Math.PI);
  const hPos = hairGeo.attributes.position;
  const v = new THREE.Vector3();
  const hCenter = new THREE.Vector3(0, 0.238, -0.030);
  for (let i = 0; i < hPos.count; i++) {
    v.fromBufferAttribute(hPos, i);
    const dir = v.clone().normalize();
    const c1 = Math.abs(Math.sin(dir.x * 9.8 + dir.z * 4.4) * Math.cos(dir.y * 9.2 - dir.z * 3.8));
    const c2 = 0.5 + 0.5 * Math.sin(dir.x * 17.5 - dir.y * 13.5 + dir.z * 7.5);

    // Smoothly fade high-freq noise near the front forehead border so hairline edge is clean and rounded up close!
    const frontEdgeFade = 1 - 0.88 * sm(dir.z, 0.15, 0.55) * sm(0.65 - dir.y, 0.0, 0.35);
    const ridge = (0.016 * Math.pow(c1, 0.85) + 0.0038 * c2) * frontEdgeFade;
    const crownBoost = 0.017 * sm(dir.y, 0.05, 0.75);
    const backFull = 0.020 * sm(-dir.z, 0.0, 0.75);
    // Gentle forehead clearing so the hairline curves naturally above the eyebrows with scalloped soft curl lobes
    const scallop = 0.0075 * Math.pow(0.5 + 0.5 * Math.cos(dir.x * 13.5 + 0.4), 1.4) * sm(dir.z, 0.25, 0.65) * sm(dir.y, 0.12, 0.48) * (1 - sm(dir.y, 0.48, 0.72));
    const frontClear = -0.030 * sm(dir.z, 0.18, 0.66) * sm(0.54 - dir.y, 0.0, 0.40);

    // Smooth ear-clearing recess around both ears (head coords: |x| ~ 0.184, y ~ 0.178, z ~ -0.004)
    let rad = 0.192 + ridge + crownBoost + backFull + frontClear + scallop;
    const wx = dir.x * rad * 1.03;
    const wy = hCenter.y + dir.y * rad * 1.02;
    const wz = hCenter.z + dir.z * rad * 1.03;
    const earDist = Math.hypot((Math.abs(wx) - 0.182) / 0.056, (wy - 0.178) / 0.060, (wz - 0.002) / 0.058);
    const earRecess = -0.042 * (1 - sm(earDist, 0.62, 1.42));
    rad += earRecess;

    hPos.setXYZ(i, dir.x * rad * 1.03, dir.y * rad * 1.02, dir.z * rad * 1.03);
  }
  hairGeo.computeVertexNormals();
  smoothSeams(hairGeo);
  const hairMesh = M(hairGeo, hairM, head);
  hairMesh.position.copy(hCenter);

  // SMOOTH ROUNDED FRONT CURLS MERGED SOLIDLY INTO THE HAIRLINE AND LYING FLUSH ON THE FOREHEAD
  // Overlapping the main hair mass along the exact brow hairline (zero isolated dots on forehead or temples!)
  const frontCurls = [
    // [azimuthRad, y, rx, ry, rz, sink]
    [-0.54, 0.318, 0.038, 0.025, 0.024, -0.015], // left temple-brow curl merged into hairline
    [-0.28, 0.330, 0.038, 0.026, 0.023, -0.015], // left-center curl merged into hairline
    [ 0.02, 0.334, 0.035, 0.025, 0.022, -0.015], // center curl merged into hairline
    [ 0.30, 0.328, 0.037, 0.025, 0.023, -0.015], // right-center curl merged into hairline
    [ 0.54, 0.316, 0.037, 0.025, 0.024, -0.015], // right temple-brow curl merged into hairline
    [-0.86, 0.292, 0.035, 0.027, 0.026, -0.014], // left side curl merged solidly into hair above ear
    [ 0.86, 0.292, 0.035, 0.027, 0.026, -0.014], // right side curl merged solidly into hair above ear
  ];
  for (const [az, cy, rx, ry, rz, sink] of frontCurls) {
    const sr = naomiSkullR(cy);
    const cx = Math.sin(az) * (sr * 1.02 + sink);
    const cz = Math.cos(az) * (sr * 0.98 + sink);
    const cg = new THREE.SphereGeometry(1, 24, 18);
    cg.scale(rx, ry, rz);
    const cm = M(cg, hairM, head);
    cm.position.set(cx, cy, cz);
    cm.rotation.y = az;
    cm.rotation.x = -0.28;
  }

  // Natural warm clay lips (just slightly darker than skin #cc8e62 -> #ad704c, ZERO lipstick red!)
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#ad704c',
    eyeX: 0.064, eyeY: 0.204, eyeZ: 0.154, eyeR: 0.046, eyeSquashY: 1.02,
    browY: 0.266, browZ: 0.156, browW: 0.046, browThick: 0.0095,
    mouthY: 0.098, mouthZ: 0.158, mouthW: 0.054,
  });

  // Seamless smin-blended short sleeves + bare forearms emerging cleanly from cuffs!
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.085, p0y: 0.706, p0z: 0.0,
    sx: 0.158, sy: 0.688, sz: 0.0,
    upperLen: 0.16, foreLen: 0.15,
    rSh: 0.040, rEl: 0.031, rWr: 0.025,
    skinMat: skM, bareForearm: true, cuffHex: trimHex, handScale: 0.78, clay,
  };
  const armL = buildSculptedArmEnd(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildSculptedArmEnd(THREE, M, armCfg, body, -1, kh.R);

  const unifiedDress = buildUnifiedSculptedRobe(THREE, M, body, {
    mat: tunicM,
    profileR: tunicR,
    centerZFn: () => 0,
    scaleX: 1.02,
    scaleZ: 0.90,
    hemY: 0.22,
    topY: 0.778,
    beltY: 0.52,
    foldCount: 7,
    foldAmp: 0.012,
    armL, armR, armCfg,
    bareForearm: true,
    boxMin: [-0.28, 0.20, -0.22],
    boxMax: [ 0.28, 0.80,  0.22],
    cell: 0.0085,
    blendK: 0.038,
  });

  // Genuine kit sandal feet on y = 0
  const footL = sandalFoot(skinHex, { side: 1, leg: 0.30, sole: '#6a4a32', strap: '#7a563a', sandal: true });
  footL.scale.setScalar(0.78); footL.position.set(0.078, 0, 0); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.30, sole: '#6a4a32', strap: '#7a563a', sandal: true });
  footR.scale.setScalar(0.78); footR.position.set(-0.078, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, unifiedDress, {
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
