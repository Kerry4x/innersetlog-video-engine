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

export const WHO = ['miriam', 'tamar', 'boaz_old', 'gideon_wide', 'naomi_child', 'ezra_reed'];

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
    // Simple, thick, smooth clay roll (no sharp ridges or nibbled top edge!)
    const rimPts = [
      [-0.08, 0.34,  0.22], // smooth front root growing out of skull
      [0.24,  0.40,  0.04], // thick smooth top arch
      [0.36,  0.18, -0.26], // smooth upper-back roll
      [0.34, -0.10, -0.30], // smooth mid-back roll
      [0.24, -0.32, -0.14], // smooth transition into lobe
    ];
    const rimSegs = [];
    for (let i = 0; i < rimPts.length - 1; i++) {
      rimSegs.push(cone(rimPts[i], rimPts[i + 1], 0.185, 0.180));
    }
    const backCup = ell([0.08, 0.02, -0.04], [0.24, 0.44, 0.35]);
    const lobe = ell([0.15, -0.34, 0.02], [0.20, 0.19, 0.23]);
    const rootAnchor = ell([-0.14, 0.02, 0.16], [0.30, 0.38, 0.24]);
    // Single clean, soft oval hollow inside the thick roll
    const hollow = ell([0.40, 0.02, -0.02], [0.24, 0.25, 0.19]);

    const fUnit = (x0, y, z) => {
      const x = x0 * side;
      let q = smin(backCup(x, y, z), lobe(x, y, z), 0.16);
      q = smin(q, rootAnchor(x, y, z), 0.16);
      for (const r of rimSegs) q = smin(q, r(x, y, z), 0.15);
      q = smax(q, -hollow(x, y, z), 0.11);
      return q;
    };

    const f = (x, y, z) => fUnit(x / d, y / h, z / w) * Math.min(d, h, w);
    const pad = 0.008;
    const mn = [side > 0 ? -0.45 * d - pad : -0.68 * d - pad, -0.62 * h - pad, -0.58 * w - pad];
    const mx = [side > 0 ?  0.68 * d + pad :  0.45 * d + pad,  0.64 * h + pad,  0.46 * w + pad];
    const cell = Math.max(0.0018, Math.min(d, h, w) * 0.072);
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
  const { rEl, rWr, skinMat, bareForearm = false, cuffHex = null, handScale = 1.0, clay, uprightPole = false, cleanWrist = false } = cfg;

  const rootG = new THREE.Group();
  parent.add(rootG);

  let foreMesh = null;
  if (bareForearm) {
    // Smooth tapered bare forearm emerging from inside the short sleeve cuff down to the wrist
    const segsU = 18, segsV = 24;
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
    const cuffR = bareForearm ? rEl * (cleanWrist ? 1.22 : 1.12) : rWr * (cleanWrist ? 1.25 : 1.16);
    cuffRing = M(new THREE.TorusGeometry(cuffR, cuffR * (cleanWrist ? 0.34 : 0.25), 16, 32), clay(cuffHex), rootG);
  }

  const wrG = new THREE.Group();
  rootG.add(wrG);
  if (cleanWrist && !bareForearm) {
    // Slim tapered skin wrist emerging cleanly out of the wide cuff opening into the hand root (no cloth below cuff!)
    const sc = 1.22 * handScale;
    const wristCyl = M(new THREE.CylinderGeometry(rWr * 0.72, 0.035 * sc, 0.095, 22), skinMat, wrG);
    wristCyl.scale.set(0.72, 1.0, 1.0);
    wristCyl.position.y = 0.044;
  } else if (!cleanWrist) {
    M(new THREE.SphereGeometry(rWr * 0.88, 16, 12), skinMat, wrG);
  }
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

    const down = curve.getTangentAt(1.0).normalize();
    let basis;
    let xAxis, yAxis, zAxis;
    if (uprightPole && pose.curl === 'pole') {
      zAxis = new THREE.Vector3(0.015 * sideSign, 1.0, 0.035).normalize();
      yAxis = down.clone().negate();
      yAxis.addScaledVector(zAxis, -yAxis.dot(zAxis)).normalize();
      xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
      basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
    } else {
      yAxis = down.clone().negate();
      const fwdHint = new THREE.Vector3(0, 0, 1);
      xAxis = new THREE.Vector3().crossVectors(yAxis, fwdHint).normalize();
      zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis).normalize();
      basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
    }

    if (foreMesh) {
      const geo = foreMesh.geometry;
      const pos = geo.attributes.position;
      const segsU = 18, segsV = 24;
      const tStart = 0.44, tEnd = 1.0;
      const p = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3();
      const sc = 1.22 * handScale;
      // Slightly tucked inside kit palm upper dome so zero faint rim seam appears in side light!
      const palmRx = 0.0280 * sc;
      const palmRz = 0.0428 * sc;
      for (let i = 0; i <= segsU; i++) {
        const u = i / segsU;
        const t = tStart + (tEnd - tStart) * u;
        curve.getPointAt(t, p);
        const tang = curve.getTangentAt(t).normalize();
        if (cleanWrist) {
          n.copy(xAxis);
          b.copy(zAxis);
          if (u > 0.85) p.addScaledVector(down, ((u - 0.85) / 0.15) * 0.006);
          const wristDip = Math.exp(-Math.pow((u - 0.78) / 0.16, 2));
          const flare = sm(u, 0.78, 1.0);
          const baseRad = rEl * 0.90 + (rWr * 0.78 - rEl * 0.90) * u;
          const rx = baseRad * (1 - 0.12 * wristDip) * (1 - flare) + palmRx * flare;
          const rz = baseRad * (1 - 0.04 * wristDip) * (1 - flare) + palmRz * flare;
          for (let j = 0; j <= segsV; j++) {
            const ang = (j / segsV) * Math.PI * 2;
            const ca = Math.cos(ang) * rx, sa = Math.sin(ang) * rz;
            const k = i * (segsV + 1) + j;
            pos.setXYZ(k, p.x + n.x * ca + b.x * sa, p.y + n.y * ca + b.y * sa, p.z + n.z * ca + b.z * sa);
          }
        } else {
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
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }

    wrG.position.copy(p3);
    wrG.quaternion.setFromRotationMatrix(basis);

    if (pose.curl !== undefined && pose.curl !== null) kitHandObj.set(pose.curl);

    if (cuffRing) {
      if (cleanWrist && !bareForearm) {
        // Physical-metre cuff position just above hand root so sleeve ALWAYS terminates cleanly INSIDE cuff on any arm length!
        const cTan = p3.clone().sub(p2).normalize();
        cuffRing.position.copy(p3).addScaledVector(cTan, -rWr * 1.45);
        cuffRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cTan);
      } else {
        const ct = bareForearm ? (cleanWrist ? 0.48 : 0.50) : 0.89;
        cuffRing.position.copy(curve.getPointAt(ct));
        const cTan = curve.getTangentAt(ct).normalize();
        cuffRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cTan);
      }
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

    const { rSh, rEl, rWr, cleanWrist = false } = armCfg;
    const sleeves = [];
    for (const { p0, p1, p2, p3 } of [pL, pR]) {
      const midSh = p0.clone().lerp(p1, 0.55);
      sleeves.push(cone([midSh.x, midSh.y, midSh.z], [p1.x, p1.y, p1.z], rSh * 1.18, rSh * 1.05));
      if (bareForearm) {
        const sEnd = p1.clone().lerp(p2, cleanWrist ? 0.42 : 0.52);
        sleeves.push(cone([p1.x, p1.y, p1.z], [sEnd.x, sEnd.y, sEnd.z], rSh * 1.04, rEl * 1.08));
      } else {
        // Physical-metre stop: sleeve cone ends strictly INSIDE the cuff at p3 - dir * 1.45 * rWr (zero gap, zero overhang!)
        const fDir = p3.clone().sub(p2).normalize();
        const wrBack = cleanWrist ? p3.clone().addScaledVector(fDir, -rWr * 1.95) : p2.clone().lerp(p3, 0.86);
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

    const sleeveMinSDF = (x, y, z) => {
      let m = 1e9;
      for (const s of sleeves) m = Math.min(m, s(x, y, z));
      return m;
    };

    const f = (x, y, z) => {
      let d = torsoSDF(x, y, z);
      for (const s of sleeves) d = smin(d, s(x, y, z), blendK);
      return d;
    };

    const uvf = (x, y, z) => [Math.atan2(x, z) * 0.45, y * 1.6];
    const geo = sculpt(f, boxMin, boxMax, cell, uvf);
    if (spec.twoTone) {
      const { splitY, topHex, botHex } = spec.twoTone;
      const cTop = new THREE.Color(topHex);
      const cBot = new THREE.Color(botHex);
      const P = geo.attributes.position;
      const cols = new Float32Array(P.count * 3);
      for (let i = 0; i < P.count; i++) {
        const vx = P.getX(i), vy = P.getY(i), vz = P.getZ(i);
        // Decide by WHICH FORM the vertex belongs to (sleeve SDF vs torso SDF), never a crude x cutoff!
        const isSleeve = sleeveMinSDF(vx, vy, vz) < torsoSDF(vx, vy, vz);
        const isTop = vy >= splitY || isSleeve;
        const c = isTop ? cTop : cBot;
        cols[i * 3] = c.r;
        cols[i * 3 + 1] = c.g;
        cols[i * 3 + 2] = c.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    }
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

  // Lowered wool collar seated solidly ON the robe neckline all the way round (zero gap behind neck from side!)
  const collar = M(new THREE.TorusGeometry(0.094, 0.026, 18, 44), robeM, body);
  collar.rotation.x = Math.PI / 2 + 0.12;
  collar.position.set(0, 1.012, 0.056);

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
  // - Isotropic 3D curls EVERYWHERE (crown, sides, AND back — no smooth waves on the sides!)
  // - Smoothly parted behind & above both sculpted ears so ears stay clearly visible
  const hairGeo = new THREE.SphereGeometry(0.200, 88, 72);
  hairGeo.rotateY(Math.PI);
  const hPos = hairGeo.attributes.position;
  const v = new THREE.Vector3();
  const hCenter = new THREE.Vector3(0, 0.236, -0.036);
  for (let i = 0; i < hPos.count; i++) {
    v.fromBufferAttribute(hPos, i);
    const dir = v.clone().normalize();
    // Isotropic 3D curl bumps (equal curl size on front, sides, crown, and back — never stretched waves!)
    const k1 = 12.2, k2 = 18.5;
    const g1 = Math.sin(dir.x * k1) * Math.cos(dir.y * k1)
             + Math.sin(dir.y * k1) * Math.cos(dir.z * k1)
             + Math.sin(dir.z * k1) * Math.cos(dir.x * k1);
    const g2 = Math.sin(dir.x * k2 + 1.1) * Math.sin(dir.y * k2 - 0.7) * Math.sin(dir.z * k2 + 0.5);
    const curlBump = 0.0145 * Math.pow(clamp01(0.5 + 0.34 * g1), 0.9) + 0.0045 * (0.5 + 0.5 * g2);

    // Keep curls full on sides AND back; only soften right at the very front brow edge
    const browFade = 1 - 0.55 * sm(dir.z, 0.45, 0.78) * sm(0.52 - dir.y, 0.0, 0.30);
    const crownBoost = 0.017 * sm(dir.y, 0.05, 0.75);
    const backFull = 0.018 * sm(-dir.z, 0.0, 0.75);
    const frontClear = -0.030 * sm(dir.z, 0.22, 0.68) * sm(0.54 - dir.y, 0.0, 0.40);

    let rad = 0.192 + curlBump * browFade + crownBoost + backFull + frontClear;
    const wx = dir.x * rad * 1.03;
    const wy = hCenter.y + dir.y * rad * 1.02;
    const wz = hCenter.z + dir.z * rad * 1.03;
    // Smooth ear-clearing recess around both ears (|x| ~ 0.184, y ~ 0.178, z ~ -0.004)
    const earDist = Math.hypot((Math.abs(wx) - 0.182) / 0.054, (wy - 0.178) / 0.058, (wz - 0.002) / 0.056);
    const earRecess = -0.042 * (1 - sm(earDist, 0.62, 1.40));
    rad += earRecess;

    hPos.setXYZ(i, dir.x * rad * 1.03, dir.y * rad * 1.02, dir.z * rad * 1.03);
  }
  hairGeo.computeVertexNormals();
  smoothSeams(hairGeo);
  const hairMesh = M(hairGeo, hairM, head);
  hairMesh.position.copy(hCenter);

  // ROW OF 6 VARIED-SIZE ROUNDED FRONT CURLS (Kerry-liked design):
  // Each curl is partly sunk into the forehead (flush, zero stand-off) with natural gaps between them,
  // and grows cleanly OUT of the curly hair mass behind it via a smooth root bridge!
  const frontCurls = [
    // [azimuthRad, y, rx, ry, rz]
    [-0.70, 0.296, 0.028, 0.025, 0.024], // far-left temple curl (smaller)
    [-0.44, 0.314, 0.032, 0.027, 0.025], // left curl (medium-large)
    [-0.16, 0.324, 0.034, 0.028, 0.025], // left-center curl (largest)
    [ 0.12, 0.326, 0.026, 0.023, 0.022], // right-center curl (small, asymmetric gap!)
    [ 0.38, 0.316, 0.033, 0.027, 0.025], // right curl (medium-large)
    [ 0.66, 0.298, 0.029, 0.025, 0.024], // far-right temple curl (medium-small)
  ];
  for (const [az, cy, rx, ry, rz] of frontCurls) {
    const sr = naomiSkullR(cy);
    // Elongated rounded curl puff curving smoothly back UP into the main hair cap (zero disconnected dot!)
    const curlCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.sin(az) * (sr * 0.96), cy + 0.026, Math.cos(az) * (sr * 0.84) - 0.020), // rooted inside hair cap!
      new THREE.Vector3(Math.sin(az) * (sr * 1.00), cy + 0.012, Math.cos(az) * (sr * 0.94) - 0.004), // arch over hairline
      new THREE.Vector3(Math.sin(az) * (sr * 0.99), cy - 0.004, Math.cos(az) * (sr * 0.96)),          // rounded tip partly sunk into forehead!
    ]);
    const tubeGeo = new THREE.TubeGeometry(curlCurve, 14, ry * 0.86, 16, false);
    M(tubeGeo, hairM, head);
    // Clean rounded front end-cap partly sunk into forehead
    const tipPt = curlCurve.getPoint(1);
    const tipGeo = new THREE.SphereGeometry(1, 20, 16);
    tipGeo.scale(rx * 0.88, ry * 0.88, rz * 0.82);
    const tipM = M(tipGeo, hairM, head);
    tipM.position.copy(tipPt);
    tipM.rotation.y = az;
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

// =========================================================================
// 3. MIRIAM — Tall Slender Woman (long narrow face, ivory top over sage green, headband, hair to nape)
// =========================================================================
function buildMiriam({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#c58760', hairHex = '#31221a', robeHex = '#6c7c68', ivoryHex = '#cfc2a6', trimHex = '#8d6448';
  const skM = clay(skinHex), hairM = clay(hairHex, { roughness: 0.92, bumpScale: 0.14 }), ivoryM = clay(ivoryHex), robeM = clay(robeHex);
  const twoToneMat = clay('#ffffff');
  twoToneMat.vertexColors = true;

  const profilePts = [
    [0.214, 0.08], [0.224, 0.24], [0.202, 0.48], [0.168, 0.72],
    [0.146, 0.88], // pinched waist inside tied belt (split hidden cleanly inside belt!)
    [0.168, 1.02], [0.162, 1.13], [0.125, 1.185], [0.068, 1.205]
  ];
  const robeR = makeProfileSampler(THREE, profilePts);

  // Rounded sage-green hem trim
  const hemRim = M(new THREE.TorusGeometry(0.214, 0.012, 16, 52), robeM, body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.0, 0.86, 1.0); hemRim.position.y = 0.084;

  // Clean tied waist belt sitting squarely over the ivory/sage waist join (y = 0.88)
  addTiedBelt(THREE, M, clay, body, { y: 0.88, rx: 0.148, rz: 0.128, thick: 0.020, hex: trimHex, tailLen: 0.16, knotX: 0.052 });

  // Sculpted ivory collar roll seated flush on neckline
  const collar = M(new THREE.TorusGeometry(0.080, 0.018, 16, 44), ivoryM, body);
  collar.rotation.x = Math.PI / 2 + 0.06; collar.position.set(0, 1.196, 0.004);

  const neck = M(new THREE.CylinderGeometry(0.054, 0.064, 0.11, 24), skM, body);
  neck.position.set(0, 1.235, 0.004);

  head.position.set(0, 1.258, 0.006);
  head.scale.setScalar(1.14);

  // Long narrow smooth 64x64 spline skull
  const skullPts = [
    [0.001, 0.00], [0.074, 0.028], [0.124, 0.105], [0.148, 0.21],
    [0.152, 0.30], [0.138, 0.39], [0.100, 0.45], [0.052, 0.472], [0.001, 0.480]
  ];
  const skullR = makeProfileSampler(THREE, skullPts);
  const skull = M(smoothLathe(THREE, skullPts, 64, 64), skM, head);
  skull.scale.set(0.94, 1.0, 1.02);

  // Delicate straight-bridged clay nose
  const noseBridge = M(new THREE.CapsuleGeometry(0.015, 0.052, 12, 18), skM, head);
  noseBridge.position.set(0, 0.206, 0.152); noseBridge.rotation.x = -0.20;
  const noseTip = M(new THREE.SphereGeometry(0.019, 20, 16), skM, head);
  noseTip.scale.set(1.04, 0.84, 0.94); noseTip.position.set(0, 0.178, 0.164);

  // Smooth rounded sculpted ears (tucked cleanly under her nape-length hair)
  for (const s of [-1, 1]) {
    buildClayEar(THREE, skM, head, {
      side: s, h: 0.074, w: 0.052, d: 0.026,
      pos: [s * 0.140, 0.205, -0.006], rotY: -s * 0.16, rotZ: -s * 0.06,
    });
  }

  // HAIR PARTED IN THE MIDDLE FROM CROWN TOP, FALLING IN BROAD LOCKS UNDER BAND & SWELLING BELOW IT!
  const bandYAt = a => 0.285 + 0.085 * Math.cos(a);
  const hairGeo = new THREE.SphereGeometry(1, 96, 76);
  hairGeo.rotateY(Math.PI);
  const hPos = hairGeo.attributes.position;
  const bv = new THREE.Vector3();
  for (let i = 0; i < hPos.count; i++) {
    bv.fromBufferAttribute(hPos, i);
    const dir = bv.clone().normalize();
    const uY = dir.y * 0.5 + 0.5;
    const y = 0.04 + uY * 0.448;
    const sr = skullR(Math.min(0.478, Math.max(0.05, y)));
    const a = Math.atan2(dir.x, dir.z);
    const front = Math.max(0, Math.cos(a));
    // Smooth clean hairline (zero frayed/torn lower edge at sides!)
    const partDip = 0.020 * Math.exp(-Math.pow(a / 0.24, 2));
    const hairlineY = 0.055 + 0.295 * Math.pow(front, 0.82) - partDip;
    const hairMask = sm(y, hairlineY - 0.010, hairlineY + 0.022);
    const poleSin = Math.sqrt(Math.max(0, 1 - dir.y * dir.y));

    // Deep visible center-part groove running over the crown + broad locks starting right at the top (fade cleanly at pole!)
    const poleFade = 1 - sm(dir.y, 0.84, 0.98);
    const partGroove = -0.014 * Math.exp(-Math.pow((Math.sin(a) * sr) / 0.022, 2)) * sm(y, 0.30, 0.44) * poleFade;
    const broadCrownLocks = 0.011 * Math.pow(0.5 + 0.5 * Math.cos((Math.abs(a) * 4.2 + (0.46 - y) * 2.5) * 2.0), 1.15) * sm(y, 0.10, 0.22) * poleFade;
    // Pressed in visibly UNDER the headband and swelling out softly BELOW it!
    const bY = bandYAt(a);
    const bandPress = -0.014 * Math.exp(-Math.pow((y - bY) / 0.028, 2));
    const belowSwell = 0.026 * sm(bY - 0.015, y, bY - 0.095) * sm(y, 0.06, 0.14);

    const vol = 0.024 + partGroove + broadCrownLocks + bandPress + belowSwell;
    const offset = -0.014 + hairMask * (0.014 + vol);
    const hScale = Math.min(1, poleSin * 2.5);
    const rx = Math.max(0.0004, (sr * 0.94 + offset) * hScale);
    const rz = Math.max(0.0004, (sr * 1.02 + offset) * hScale);
    const crownLift = 0.016 * sm(dir.y, 0.72, 1.0);
    hPos.setXYZ(i, Math.sin(a) * rx, y + crownLift, Math.cos(a) * rz);
  }
  hairGeo.computeVertexNormals();
  smoothSeams(hairGeo);
  M(hairGeo, hairM, head);

  // Broad overlapping sculpted waves nested into the hair shell: tucked cleanly UNDER band & swelling softly BELOW!
  for (const s of [-1, 1]) {
    for (const [z0, zMid, rLock, outX] of [
      [ 0.042,  0.032, 0.029, 0.136],
      [-0.008, -0.015, 0.032, 0.138],
      [-0.058, -0.065, 0.030, 0.134],
    ]) {
      const lock = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.024, 0.456, z0),                    // begins smoothly off the crown part
        new THREE.Vector3(s * 0.092, 0.408, zMid + 0.028),          // broad swell on crown above band
        new THREE.Vector3(s * (outX - 0.020), 0.300, zMid),         // tucked well UNDER headband (zero poke-through!)
        new THREE.Vector3(s * (outX + 0.016), 0.192, zMid - 0.012), // swells softly BELOW band
        new THREE.Vector3(s * 0.132, 0.092, zMid - 0.026),          // clean rounded nape end
      ]);
      const lg = new THREE.TubeGeometry(lock, 28, rLock, 16, false);
      M(lg, hairM, head);
      M(new THREE.SphereGeometry(rLock * 0.92, 12, 10), hairM, head).position.copy(lock.getPoint(1));
    }
  }

  // Solid ivory headband: seam placed at the BACK (a = Math.PI) with i < 56 -> ZERO forehead slit & ZERO side pinch!
  const bandPts = [];
  for (let i = 0; i < 56; i++) {
    const a = Math.PI + (i / 56) * Math.PI * 2;
    const by = bandYAt(a);
    const sr = skullR(Math.min(0.46, Math.max(0.06, by)));
    const brx = sr * 0.94 + 0.035;
    const brz = sr * 1.02 + 0.033;
    bandPts.push(new THREE.Vector3(Math.sin(a) * brx, by, Math.cos(a) * brz));
  }
  const bandCurve = new THREE.CatmullRomCurve3(bandPts, true);
  M(new THREE.TubeGeometry(bandCurve, 64, 0.017, 14, true), ivoryM, head);

  // Natural warm clay lips seated INTO/ON face (zero standing off from side!)
  const mouthY = 0.110;
  const mouthZ = skullR(mouthY) * 1.02 - 0.007;
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#a6694a',
    eyeX: 0.054, eyeY: 0.244, eyeZ: 0.138, eyeR: 0.035, eyeSquashY: 0.90, eyeTiltZ: 0.07,
    browY: 0.292, browZ: 0.146, browW: 0.046, browThick: 0.0085,
    mouthY, mouthZ, mouthW: 0.046,
  });

  // Seamless smin-blended sleeves + clean wide cuffs + relaxed kit hands (palms toward thighs!)
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.105, p0y: 1.125, p0z: 0.0,
    sx: 0.172, sy: 1.110, sz: 0.0,
    upperLen: 0.26, foreLen: 0.24,
    rSh: 0.044, rEl: 0.036, rWr: 0.029,
    skinMat: skM, bareForearm: false, cuffHex: robeHex, handScale: 0.90, clay, cleanWrist: true,
  };
  const armL = buildSculptedArmEnd(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildSculptedArmEnd(THREE, M, armCfg, body, -1, kh.R);

  const unifiedRobe = buildUnifiedSculptedRobe(THREE, M, body, {
    mat: twoToneMat,
    twoTone: { splitY: 0.88, topHex: ivoryHex, botHex: robeHex, sleeveX: 0.178 },
    profileR: robeR,
    centerZFn: () => 0,
    scaleX: 1.0, scaleZ: 0.86,
    hemY: 0.08, topY: 1.202, beltY: 0.88,
    foldCount: 8, foldAmp: 0.012,
    armL, armR, armCfg, bareForearm: false,
    boxMin: [-0.36, 0.06, -0.26], boxMax: [0.36, 1.22, 0.28],
    cell: 0.010, blendK: 0.042,
  });

  const footL = sandalFoot(skinHex, { side: 1, leg: 0.24, sole: '#5c402c', strap: '#6a4b34', sandal: true });
  footL.scale.setScalar(0.90); footL.position.set(0.082, 0, 0); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.24, sole: '#5c402c', strap: '#6a4b34', sandal: true });
  footR.scale.setScalar(0.90); footR.position.set(-0.082, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, unifiedRobe, {
    stepLen: 0.70, armSwing: 0.30, hemKickY: 0.46,
    armL: { fwd: 0.08, out: 0.14, bend: 0.24, curl: 0.25 },
    armR: { fwd: 0.08, out: 0.14, bend: 0.24, curl: 0.25 },
  });
}

// =========================================================================
// 4. TAMAR — Warm Round Woman (round head, big sculpted bun, teal headband, yellow top over rust)
// =========================================================================
function buildTamar({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#9a5d3b', hairHex = '#2f2018', dressHex = '#9d5a42', ochreHex = '#c89b62', bandHex = '#53686c';
  const skM = clay(skinHex), hairM = clay(hairHex, { roughness: 0.92, bumpScale: 0.14 }), dressM = clay(dressHex), ochreM = clay(ochreHex), bandM = clay(bandHex);
  const twoToneMat = clay('#ffffff');
  twoToneMat.vertexColors = true;

  const profilePts = [
    [0.248, 0.08], [0.264, 0.24], [0.238, 0.48],
    [0.190, 0.74], // pinched waist inside tied teal-slate belt!
    [0.194, 0.86], [0.192, 0.96], [0.150, 1.03], [0.072, 1.058]
  ];
  const robeR = makeProfileSampler(THREE, profilePts);

  const hemRim = M(new THREE.TorusGeometry(0.248, 0.013, 16, 52), dressM, body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.04, 0.92, 1.0); hemRim.position.y = 0.084;

  addTiedBelt(THREE, M, clay, body, { y: 0.74, rx: 0.198, rz: 0.178, thick: 0.022, hex: bandHex, tailLen: 0.15, knotX: 0.058 });

  const collar = M(new THREE.TorusGeometry(0.084, 0.020, 16, 44), ochreM, body);
  collar.rotation.x = Math.PI / 2 + 0.06; collar.position.set(0, 1.048, 0.004);

  const neck = M(new THREE.CylinderGeometry(0.060, 0.072, 0.10, 24), skM, body);
  neck.position.y = 1.080;

  head.position.y = 1.100;
  head.scale.setScalar(1.15);

  // Full warm round-cheeked 64x64 spline skull
  const skullPts = [
    [0.001, 0.00], [0.102, 0.028], [0.164, 0.105], [0.178, 0.19],
    [0.166, 0.29], [0.146, 0.37], [0.105, 0.43], [0.055, 0.448], [0.001, 0.456]
  ];
  const skullR = makeProfileSampler(THREE, skullPts);
  const skull = M(smoothLathe(THREE, skullPts, 64, 64), skM, head);
  skull.scale.set(1.04, 1.0, 0.98);

  const nose = M(new THREE.SphereGeometry(0.026, 22, 18), skM, head);
  nose.scale.set(1.18, 0.88, 1.02); nose.position.set(0, 0.184, 0.170);

  // Smooth rounded sculpted ears (clearly visible!)
  for (const s of [-1, 1]) {
    buildClayEar(THREE, skM, head, {
      side: s, h: 0.082, w: 0.058, d: 0.030,
      pos: [s * 0.176, 0.192, -0.008], rotY: -s * 0.16, rotZ: -s * 0.06,
    });
  }

  // THICK CURLY HAIR PULLED BACK FROM FOREHEAD OVER CROWN INTO THE BUN (no smooth cap, no tongue below ear!)
  const hairGeo = new THREE.SphereGeometry(1, 88, 72);
  hairGeo.rotateY(Math.PI);
  const hPos = hairGeo.attributes.position;
  const bv = new THREE.Vector3();
  for (let i = 0; i < hPos.count; i++) {
    bv.fromBufferAttribute(hPos, i);
    const dir = bv.clone().normalize();
    const uY = dir.y * 0.5 + 0.5;
    const y = 0.12 + uY * 0.352;
    const sr = skullR(Math.min(0.454, Math.max(0.08, y)));
    const a = Math.atan2(dir.x, dir.z);
    const front = Math.max(0, Math.cos(a));
    // Clean high hairline behind ears (y >= 0.165 at nape/sides -> ZERO thin black tongue below ear!)
    const hairlineY = 0.165 + 0.155 * Math.pow(front, 0.78);
    let hairMask = sm(y, hairlineY - 0.014, hairlineY + 0.020);
    // Keep ears cleanly uncovered!
    const ex = Math.abs(Math.sin(a) * sr * 1.04);
    const ez = Math.cos(a) * sr * 0.98;
    const earClear = Math.hypot((ex - 0.176) / 0.062, (y - 0.192) / 0.068, (ez + 0.006) / 0.064);
    hairMask *= sm(earClear, 0.72, 1.32);

    const poleSin = Math.sqrt(Math.max(0, 1 - dir.y * dir.y));
    // Broad pulled-back curly ridges sweeping from forehead OVER THE CROWN straight toward the bun!
    const pullCoord = Math.atan2(dir.x, dir.y - 0.05);
    const pullRidges = 0.013 * Math.pow(0.5 + 0.5 * Math.cos(pullCoord * 9.5 + dir.z * 3.5), 1.15);
    const curlTex = 0.0055 * Math.sin(dir.x * 16 + dir.z * 11) * Math.cos(dir.y * 15 - dir.z * 9);
    const vol = 0.026 + 0.012 * sm(y, 0.25, 0.42);
    const offset = -0.014 + hairMask * (0.014 + vol + (pullRidges + curlTex) * (0.35 + 0.65 * poleSin));
    const hScale = Math.min(1, poleSin * 2.5);
    const rx = Math.max(0.0004, (sr * 1.04 + offset) * hScale);
    const rz = Math.max(0.0004, (sr * 0.98 + offset) * hScale);
    const crownLift = 0.024 * sm(dir.y, 0.72, 1.0);
    hPos.setXYZ(i, Math.sin(a) * rx, y + crownLift, Math.cos(a) * rz);
  }
  hairGeo.computeVertexNormals();
  smoothSeams(hairGeo);
  M(hairGeo, hairM, head);

  // Broad pulled-back curly ridges running visibly from forehead OVER crown straight into the bun!
  for (const [x0, y0, z0, xTop, yTop, r] of [
    [-0.086, 0.338, 0.110, -0.092, 0.432, 0.028],
    [-0.029, 0.352, 0.118, -0.032, 0.452, 0.030],
    [ 0.029, 0.352, 0.118,  0.032, 0.452, 0.030],
    [ 0.086, 0.338, 0.110,  0.092, 0.432, 0.028],
  ]) {
    const pullLock = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0, y0, z0),
      new THREE.Vector3(xTop, yTop, 0.010),
      new THREE.Vector3(xTop * 0.82, 0.372, -0.122),
      new THREE.Vector3(xTop * 0.42, 0.220, -0.175),
    ]);
    M(new THREE.TubeGeometry(pullLock, 26, r, 14, false), hairM, head);
  }

  // Big sculpted low bun (broad coiled twists rooted solidly into back of head!)
  const bunG = new THREE.Group();
  bunG.position.set(0, 0.195, -0.188);
  head.add(bunG);
  const bunBase = M(new THREE.SphereGeometry(0.092, 28, 22), hairM, bunG);
  bunBase.scale.set(1.12, 0.96, 0.88);
  for (const phase of [0, Math.PI * 0.67, Math.PI * 1.33]) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20, ang = phase + t * Math.PI * 1.35, r = 0.084 * (1 - 0.28 * t);
      pts.push(new THREE.Vector3(Math.cos(ang) * r * 1.08, Math.sin(ang) * r * 0.94, -0.015 - 0.044 * Math.sin(t * Math.PI)));
    }
    M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.032, 14, false), hairM, bunG);
  }

  // Teal-slate headband: seam placed at BACK (a = Math.PI) with i < 56 -> ZERO forehead slit!
  const bandPts = [];
  for (let i = 0; i < 56; i++) {
    const a = Math.PI + (i / 56) * Math.PI * 2;
    const front = Math.cos(a);
    const by = 0.305 + 0.082 * front;
    const sr = skullR(Math.min(0.45, Math.max(0.10, by)));
    const frontPad = 0.012 * Math.max(0, front);
    bandPts.push(new THREE.Vector3(Math.sin(a) * (sr * 1.04 + 0.032 + frontPad), by, Math.cos(a) * (sr * 0.98 + 0.032 + frontPad)));
  }
  M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bandPts, true), 64, 0.018, 14, true), bandM, head);

  const mouthY = 0.104;
  const mouthZ = skullR(mouthY) * 0.98 - 0.007;
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#7e462c',
    eyeX: 0.054, eyeY: 0.232, eyeZ: 0.146, eyeR: 0.040, eyeSquashY: 1.0, eyeTiltZ: -0.02,
    browY: 0.286, browZ: 0.154, browW: 0.046, browThick: 0.0095,
    mouthY, mouthZ, mouthW: 0.052,
  });

  // Teal cuffs matching her headband & belt (NOT skin-toned!), and arms held cleanly CLEAR of her wide skirt!
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.125, p0y: 0.975, p0z: 0.0,
    sx: 0.214, sy: 0.958, sz: 0.0,
    upperLen: 0.23, foreLen: 0.21,
    rSh: 0.048, rEl: 0.040, rWr: 0.032,
    skinMat: skM, bareForearm: false, cuffHex: bandHex, handScale: 0.92, clay, cleanWrist: true,
  };
  const armL = buildSculptedArmEnd(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildSculptedArmEnd(THREE, M, armCfg, body, -1, kh.R);

  const unifiedRobe = buildUnifiedSculptedRobe(THREE, M, body, {
    mat: twoToneMat,
    twoTone: { splitY: 0.74, topHex: ochreHex, botHex: dressHex },
    profileR: robeR,
    centerZFn: () => 0,
    scaleX: 1.04, scaleZ: 0.92,
    hemY: 0.08, topY: 1.056, beltY: 0.74,
    foldCount: 8, foldAmp: 0.013,
    armL, armR, armCfg, bareForearm: false,
    boxMin: [-0.44, 0.06, -0.30], boxMax: [0.44, 1.08, 0.30],
    cell: 0.010, blendK: 0.044,
  });

  const footL = sandalFoot(skinHex, { side: 1, leg: 0.24, sole: '#4d3220', strap: '#5c3c28', sandal: true });
  footL.scale.setScalar(0.90); footL.position.set(0.092, 0, 0); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.24, sole: '#4d3220', strap: '#5c3c28', sandal: true });
  footR.scale.setScalar(0.90); footR.position.set(-0.092, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, unifiedRobe, {
    stepLen: 0.66, armSwing: 0.32, hemKickY: 0.44,
    armL: { fwd: 0.08, out: 0.28, bend: 0.24, curl: 0.25 },
    armR: { fwd: 0.08, out: 0.28, bend: 0.24, curl: 0.25 },
  });
}

// =========================================================================
// 5. GIDEON_WIDE — Broad Strong Smith (square head & beard, huge shoulders, short sleeves, fitted leather apron)
// =========================================================================
function buildGideonWide({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#9e5d38', hairHex = '#32231a', tunicHex = '#8c7d65', apronHex = '#5d3e28';
  const skM = clay(skinHex), tunicM = clay(tunicHex), apronM = clay(apronHex, { roughness: 0.78 }), hairM = clay(hairHex, { roughness: 0.92, bumpScale: 0.14 });

  const profilePts = [
    [0.242, 0.34], [0.250, 0.54], [0.264, 0.78], [0.318, 1.04],
    [0.328, 1.24], [0.265, 1.33], [0.125, 1.375]
  ];
  const torsoR = makeProfileSampler(THREE, profilePts);

  // Rounded hem trim at y = 0.344
  const hemRim = M(new THREE.TorusGeometry(0.242, 0.013, 16, 52), tunicM, body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(1.06, 0.78, 1.0); hemRim.position.y = 0.344;

  // Sculpted wool collar roll seated flush on neckline
  const collar = M(new THREE.TorusGeometry(0.118, 0.022, 16, 44), tunicM, body);
  collar.rotation.x = Math.PI / 2 + 0.06; collar.position.set(0, 1.366, 0.004);

  // FITTED LEATHER SMITH'S APRON (WORN — lies flush ON measured torso + leather neck strap + tied at back!)
  const apronSegsU = 36, apronSegsV = 28;
  const apronGeo = new THREE.BufferGeometry();
  const aVerts = [], aIdx = [];
  const y0 = 0.345, y1 = 1.19;
  for (let j = 0; j <= apronSegsV; j++) {
    const v = j / apronSegsV;
    const y = y0 + (y1 - y0) * v;
    const r = torsoR(y);
    // Wider at waist/hem, narrowing gracefully into a bib over his chest!
    const halfAng = (0.36 - 0.14 * sm(v, 0.55, 1.0)) * Math.PI;
    for (let i = 0; i <= apronSegsU; i++) {
      const u = i / apronSegsU;
      const ang = -halfAng + u * halfAng * 2;
      // Outer sheet + subtle thickness flush on torso surface (r + 0.010)
      const rx = (r + 0.010) * 1.06;
      const rz = (r + 0.010) * 0.78;
      aVerts.push(Math.sin(ang) * rx, y, Math.cos(ang) * rz);
    }
  }
  for (let j = 0; j < apronSegsV; j++) {
    for (let i = 0; i < apronSegsU; i++) {
      const a = j * (apronSegsU + 1) + i, b = a + 1, c = a + (apronSegsU + 1), d = c + 1;
      aIdx.push(a, b, c, b, d, c);
    }
  }
  apronGeo.setAttribute('position', new THREE.Float32BufferAttribute(aVerts, 3));
  apronGeo.setIndex(aIdx);
  apronGeo.computeVertexNormals();
  const apronMat = clay(apronHex, { roughness: 0.78, side: THREE.DoubleSide });
  M(apronGeo, apronMat, body);

  // Leather neck strap looping from top corners of apron bib up over shoulders & around back of neck!
  const bibR = torsoR(1.19) + 0.010;
  const bibA = 0.22 * Math.PI;
  const neckStrap = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-Math.sin(bibA) * bibR * 1.06, 1.185, Math.cos(bibA) * bibR * 0.78),
    new THREE.Vector3(-0.145, 1.355, 0.095),
    new THREE.Vector3(-0.118, 1.385, -0.025),
    new THREE.Vector3(0.0,    1.382, -0.108),
    new THREE.Vector3( 0.118, 1.385, -0.025),
    new THREE.Vector3( 0.145, 1.355, 0.095),
    new THREE.Vector3( Math.sin(bibA) * bibR * 1.06, 1.185, Math.cos(bibA) * bibR * 0.78),
  ]);
  M(new THREE.TubeGeometry(neckStrap, 44, 0.014, 12, false), apronM, body);

  // Apron waist tie wrapping cleanly around his back and tied in a knot at the back (y = 0.78)!
  const waistR = torsoR(0.78) + 0.010;
  const waistTie = M(new THREE.TorusGeometry(waistR * 1.06, 0.016, 14, 48), apronM, body);
  waistTie.rotation.x = Math.PI / 2;
  waistTie.scale.set(1.0, 0.78 / 1.06, 1.0);
  waistTie.position.y = 0.78;
  const backZ = -(waistR * 0.78 + 0.012);
  const backKnot = M(new THREE.SphereGeometry(0.026, 16, 12), apronM, body);
  backKnot.scale.set(1.2, 0.9, 0.85); backKnot.position.set(0, 0.78, backZ);
  for (const s of [-1, 1]) {
    const tail = M(new THREE.CapsuleGeometry(0.012, 0.15, 8, 12), apronM, body);
    tail.position.set(s * 0.022, 0.68, backZ - 0.008);
    tail.rotation.z = -s * 0.14;
  }

  const neck = M(new THREE.CylinderGeometry(0.095, 0.112, 0.11, 24), skM, body);
  neck.position.y = 1.40;

  head.position.y = 1.42;

  // Square strong 64x64 spline skull
  const skullPts = [
    [0.001, 0.00], [0.142, 0.026], [0.174, 0.105], [0.172, 0.24],
    [0.166, 0.34], [0.142, 0.398], [0.085, 0.418], [0.001, 0.424]
  ];
  const skullR = makeProfileSampler(THREE, skullPts);
  const skull = M(smoothLathe(THREE, skullPts, 64, 64), skM, head);
  skull.scale.set(1.04, 1.0, 0.96);

  const nose = M(new THREE.SphereGeometry(0.030, 22, 18), skM, head);
  nose.scale.set(1.30, 0.82, 1.08); nose.position.set(0, 0.195, 0.172);

  // Smooth rounded sculpted ears
  for (const s of [-1, 1]) {
    buildClayEar(THREE, skM, head, {
      side: s, h: 0.084, w: 0.058, d: 0.030,
      pos: [s * 0.178, 0.228, -0.010], rotY: -s * 0.16, rotZ: -s * 0.06,
    });
  }

  // ONE UNIFIED CONTINUOUS GROWTH: HAIR + SIDEBURNS + SQUARE BEARD + MOUSTACHE (kit/sculpt.js smin!)
  // Zero flaps, zero separate blocks, zero sausage tubes; clear full brow-width of skin at temples; smooth nape taper!
  const gideonHairSDF = (() => {
    const earL = ell([ 0.178, 0.228, -0.010], [0.048, 0.062, 0.052]);
    const earR = ell([-0.178, 0.228, -0.010], [0.048, 0.062, 0.052]);
    const mouthCut = ell([0, 0.114, 0.162], [0.052, 0.024, 0.055]);
    // Moustache arches flowing from under nose outward & down INTO the beard at mouth corners (smin-blended!)
    const mSegs = [];
    for (const s of [-1, 1]) {
      const pA = [s * 0.008, 0.148, 0.162];
      const pB = [s * 0.046, 0.144, 0.156];
      const pC = [s * 0.080, 0.118, 0.136];
      const pD = [s * 0.095, 0.088, 0.118];
      mSegs.push(cone(pA, pB, 0.015, 0.016), cone(pB, pC, 0.016, 0.015), cone(pC, pD, 0.015, 0.014));
    }
    // Sideburn bridges coming continuously down from temple hair IN FRONT OF BOTH EARS into cheek beard!
    const sbSegs = [];
    for (const s of [-1, 1]) {
      sbSegs.push(
        cone([s * 0.156, 0.300, 0.036], [s * 0.166, 0.225, 0.052], 0.028, 0.022), // narrower at sideburn in front of ear
        cone([s * 0.166, 0.225, 0.052], [s * 0.160, 0.125, 0.072], 0.024, 0.038)  // widens smoothly onto cheek & jaw!
      );
    }

    const crownDome = ell([0, 0.285, 0.002], [0.214, 0.184, 0.206]);

    return (x, y, z) => {
      const a = Math.atan2(x, z);
      const r = Math.hypot(x / 1.04, z / 0.96);
      const yc = Math.max(0.02, Math.min(0.415, y));
      const sr = skullR(yc);
      const front = Math.max(0, Math.cos(a));

      // 1. Hair crown + nape (smooth dome top, hairline pushed HIGH/BACK at temples so >=1 full brow-width of skin!)
      const templePull = 0.042 * Math.exp(-Math.pow((Math.abs(a) - 0.65) / 0.42, 2));
      const crownHL = 0.035 + 0.295 * Math.pow(front, 0.85) + templePull;
      // Smoothly taper thickness to 0 down the back of the neck (y = 0.04..0.18 -> ZERO straight cut!)
      const napeFade = sm(y, 0.04, 0.18);
      const hairThick = 0.004 + 0.022 * napeFade;
      const dSideHair = smax(r - (sr + hairThick), y - 0.382, 0.035);
      const dSkullHair = smin(dSideHair, crownDome(x, y, z), 0.040);
      const dHairCut = crownHL - y;
      let dHair = smax(dSkullHair, dHairCut, 0.026);
      // Carve ears cleanly out of hair!
      dHair = smax(dHair, -Math.min(earL(x, y, z), earR(x, y, z)), 0.016);

      // 2. Square jaw beard (sits thick & short on jaw/chin, swooping smoothly up into sideburns)
      const jawR = y >= 0.03 ? sr : sr * Math.pow(Math.max(0.001, (y + 0.024) / 0.054), 0.50);
      const beardThick = 0.016 + 0.010 * sm(0.14 - y, 0, 0.10);
      const dSkullBeard = Math.max(r - (jawR + beardThick), -0.024 - y);
      const cheekTop = 0.106 + 0.072 * Math.pow(Math.abs(Math.sin(a)), 1.5);
      let dBeard = smax(dSkullBeard, y - cheekTop, 0.022);
      dBeard = smax(dBeard, -0.035 - z, 0.026); // stops cleanly in front of back of jaw/neck

      // 3. ONE unified smooth union (smin): hair + sideburns + beard + moustache!
      let d = smin(dHair, dBeard, 0.024);
      for (const seg of sbSegs) d = smin(d, seg(x, y, z), 0.022);
      for (const seg of mSegs) d = smin(d, seg(x, y, z), 0.014);

      // Keep mouth opening cleanly free of hair/beard!
      d = smax(d, -mouthCut(x, y, z), 0.010);

      // Broad rough clay tufts across hair + beard + moustache, fading smoothly to 0 at top crown pole!
      const crownSmooth = sm(r, 0.045, 0.115);
      if (Math.abs(d) < 0.025) {
        const tuft = 0.0042 * Math.cos(a * 11 + y * 16) + 0.0024 * Math.sin(a * 21 - y * 12);
        d += tuft * (0.35 + 0.65 * napeFade) * crownSmooth;
      }
      return d;
    };
  })();

  const unifiedHairGeo = sculpt(gideonHairSDF, [-0.23, -0.04, -0.22], [0.23, 0.50, 0.22], 0.0068, (x, y, z) => [Math.atan2(x, z) * 0.5, y * 2.5]);
  M(unifiedHairGeo, hairM, head);

  const mouthY = 0.114;
  const mouthZ = skullR(mouthY) * 0.96 - 0.006;
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#80482b',
    eyeX: 0.056, eyeY: 0.252, eyeZ: 0.150, eyeR: 0.035, eyeSquashY: 0.90,
    browY: 0.292, browZ: 0.158, browW: 0.056, browThick: 0.0145,
    mouthY, mouthZ, mouthW: 0.052,
  });

  // Huge broad shoulders + seamless short sleeves + bare forearms flowing smoothly into kit palm root!
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.205, p0y: 1.245, p0z: 0.0,
    sx: 0.325, sy: 1.225, sz: 0.0,
    upperLen: 0.30, foreLen: 0.28,
    rSh: 0.082, rEl: 0.066, rWr: 0.048,
    skinMat: skM, bareForearm: true, cuffHex: apronHex, handScale: 1.18, clay, cleanWrist: true,
  };
  const armL = buildSculptedArmEnd(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildSculptedArmEnd(THREE, M, armCfg, body, -1, kh.R);

  const unifiedTunic = buildUnifiedSculptedRobe(THREE, M, body, {
    mat: tunicM,
    profileR: torsoR,
    centerZFn: () => 0,
    scaleX: 1.06, scaleZ: 0.78,
    hemY: 0.34, topY: 1.372, beltY: 0.78,
    foldCount: 6, foldAmp: 0.008,
    armL, armR, armCfg, bareForearm: true,
    boxMin: [-0.48, 0.32, -0.32], boxMax: [0.48, 1.40, 0.32],
    cell: 0.012, blendK: 0.056,
  });

  const footL = sandalFoot(skinHex, { side: 1, leg: 0.42, sole: '#3e2818', strap: '#4a301e', sandal: true });
  footL.scale.setScalar(1.06); footL.position.set(0.145, 0, 0); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.42, sole: '#3e2818', strap: '#4a301e', sandal: true });
  footR.scale.setScalar(1.06); footR.position.set(-0.145, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, unifiedTunic, {
    stepLen: 0.76, armSwing: 0.30, hemKickY: 0.56,
    armL: { fwd: 0.06, out: 0.18, bend: 0.28, curl: 0.28 },
    armR: { fwd: 0.06, out: 0.18, bend: 0.28, curl: 0.28 },
  });
}

// =========================================================================
// 6. EZRA_REED — Tall Thin Scribe (thin as a reed, long neck, bald crown with crescent hair tufts)
// =========================================================================
function buildEzraReed({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#d19b72', hairHex = '#6e655c', robeHex = '#4b5563', sashHex = '#b59d78';
  const skM = clay(skinHex), robeM = clay(robeHex), hairM = clay(hairHex, { bumpScale: 0.16 }), sashM = clay(sashHex);

  const profilePts = [
    [0.168, 0.09], [0.168, 0.35], [0.150, 0.72],
    [0.128, 1.05], // narrow reed waist gathered by tied sash!
    [0.148, 1.28], [0.132, 1.40], [0.095, 1.445], [0.052, 1.465]
  ];
  const robeR = makeProfileSampler(THREE, profilePts);

  const hemRim = M(new THREE.TorusGeometry(0.168, 0.011, 14, 48), robeM, body);
  hemRim.rotation.x = Math.PI / 2; hemRim.scale.set(0.95, 0.84, 1.0); hemRim.position.y = 0.094;

  addTiedBelt(THREE, M, clay, body, { y: 1.05, rx: 0.124, rz: 0.110, thick: 0.018, hex: sashHex, tailLen: 0.18, knotX: 0.044 });

  const collar = M(new THREE.TorusGeometry(0.064, 0.016, 16, 40), sashM, body);
  collar.rotation.x = Math.PI / 2 + 0.06; collar.position.set(0, 1.456, 0.002);

  // Characteristic long slender neck
  const neck = M(new THREE.CylinderGeometry(0.044, 0.052, 0.15, 22), skM, body);
  neck.position.y = 1.505;

  head.position.y = 1.535;

  // Narrow tall 64x64 spline skull
  const skullPts = [
    [0.001, 0.00], [0.062, 0.028], [0.098, 0.11], [0.110, 0.22],
    [0.114, 0.31], [0.098, 0.37], [0.055, 0.394], [0.001, 0.402]
  ];
  const skullR = makeProfileSampler(THREE, skullPts);
  const skull = M(smoothLathe(THREE, skullPts, 64, 64), skM, head);
  skull.scale.set(0.92, 1.0, 1.04);

  // Long thin angled nose
  const nose = M(new THREE.CapsuleGeometry(0.015, 0.066, 12, 18), skM, head);
  nose.position.set(0, 0.185, 0.126); nose.rotation.x = -0.32;

  // Smooth rounded sculpted ears
  for (const s of [-1, 1]) {
    buildClayEar(THREE, skM, head, {
      side: s, h: 0.076, w: 0.054, d: 0.026,
      pos: [s * 0.104, 0.194, -0.006], rotY: -s * 0.18, rotZ: -s * 0.06,
    });
  }

  // THIN OLD HAIR: thins out in volume AND fades gently in color toward skull skin at top, sides & neck!
  const fringeGeo = new THREE.SphereGeometry(1, 84, 68);
  const fPos = fringeGeo.attributes.position;
  const fCols = new Float32Array(fPos.count * 3);
  const cHair = new THREE.Color(hairHex);
  const cSkin = new THREE.Color(skinHex);
  const cMix = new THREE.Color();
  const bv = new THREE.Vector3();
  for (let i = 0; i < fPos.count; i++) {
    bv.fromBufferAttribute(fPos, i);
    const dir = bv.clone().normalize();
    const y = 0.06 + (dir.y * 0.5 + 0.5) * 0.26;
    const sr = skullR(Math.min(0.40, Math.max(0.04, y)));
    const a = Math.atan2(dir.x, dir.z);
    const backAmt = Math.max(0, -Math.cos(a));
    const backMask = sm(-Math.cos(a), -0.25, 0.35);
    // Arched crescent top edge (higher at center back, sloping gently down behind ears — zero boxy rectangle!)
    const topArch = 0.175 + 0.052 * Math.pow(backAmt, 1.3);
    const botArch = 0.095 + 0.035 * (1 - backAmt);
    const topFade = 1 - sm(y, topArch - 0.028, topArch + 0.024);
    const lowFade = sm(y, botArch - 0.022, botArch + 0.032);
    let mask = backMask * topFade * lowFade;
    const ex = Math.abs(Math.sin(a) * sr * 0.92);
    const ez = Math.cos(a) * sr * 1.04;
    const earClear = Math.hypot((ex - 0.104) / 0.048, (y - 0.194) / 0.056, (ez + 0.006) / 0.048);
    mask *= sm(earClear, 0.72, 1.36);

    const softTuft = 0.0022 * Math.pow(0.5 + 0.5 * Math.cos(a * 11 + y * 14), 1.2);
    // Smoothly thins all the way to 0 (flush IN skin!) at every border — genuinely thin old hair!
    const offset = -0.006 + mask * (0.006 + 0.0042 + softTuft);
    const rx = Math.max(0.001, sr * 0.92 + offset);
    const rz = Math.max(0.001, sr * 1.04 + offset);
    fPos.setXYZ(i, Math.sin(a) * rx, y, Math.cos(a) * rz);

    // Wide soft color feathering into scalp skin at top, sides, and nape!
    const colorWeight = Math.pow(sm(mask, 0.08, 0.90), 1.35);
    cMix.copy(cSkin).lerp(cHair, colorWeight);
    fCols[i * 3] = cMix.r;
    fCols[i * 3 + 1] = cMix.g;
    fCols[i * 3 + 2] = cMix.b;
  }
  fringeGeo.setAttribute('color', new THREE.BufferAttribute(fCols, 3));
  fringeGeo.computeVertexNormals();
  smoothSeams(fringeGeo);
  const fringeMat = clay('#ffffff', { roughness: 0.92, bumpScale: 0.12 });
  fringeMat.vertexColors = true;
  M(fringeGeo, fringeMat, head);

  const mouthY = 0.094;
  const mouthZ = skullR(mouthY) * 1.04 - 0.006;
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#b27b56',
    eyeX: 0.038, eyeY: 0.232, eyeZ: 0.104, eyeR: 0.030, eyeSquashY: 0.95,
    browY: 0.275, browZ: 0.110, browW: 0.038, browThick: 0.008,
    mouthY, mouthZ, mouthW: 0.038,
  });

  // Seamless smin-blended long slender sleeves + clean wide cuffs + relaxed kit hands (palms toward thighs!)
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.088, p0y: 1.375, p0z: 0.0,
    sx: 0.148, sy: 1.360, sz: 0.0,
    upperLen: 0.34, foreLen: 0.32,
    rSh: 0.037, rEl: 0.031, rWr: 0.025,
    skinMat: skM, bareForearm: false, cuffHex: sashHex, handScale: 0.86, clay, cleanWrist: true,
  };
  const armL = buildSculptedArmEnd(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildSculptedArmEnd(THREE, M, armCfg, body, -1, kh.R);

  const unifiedRobe = buildUnifiedSculptedRobe(THREE, M, body, {
    mat: robeM,
    profileR: robeR,
    centerZFn: () => 0,
    scaleX: 0.95, scaleZ: 0.84,
    hemY: 0.09, topY: 1.460, beltY: 1.05,
    foldCount: 6, foldAmp: 0.009,
    armL, armR, armCfg, bareForearm: false,
    boxMin: [-0.32, 0.07, -0.24], boxMax: [0.32, 1.48, 0.26],
    cell: 0.010, blendK: 0.036,
  });

  const footL = sandalFoot(skinHex, { side: 1, leg: 0.24, sole: '#342a24', strap: '#3e322a', sandal: true });
  footL.scale.setScalar(0.88); footL.position.set(0.068, 0, 0); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.24, sole: '#342a24', strap: '#3e322a', sandal: true });
  footR.scale.setScalar(0.88); footR.position.set(-0.068, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, unifiedRobe, {
    stepLen: 0.78, armSwing: 0.28, hemKickY: 0.50,
    armL: { fwd: 0.08, out: 0.12, bend: 0.24, curl: 0.24 },
    armR: { fwd: 0.08, out: 0.12, bend: 0.24, curl: 0.24 },
  });
}

const BUILDERS = {
  miriam: buildMiriam,
  tamar: buildTamar,
  boaz_old: buildBoazOld,
  gideon_wide: buildGideonWide,
  naomi_child: buildNaomiChild,
  ezra_reed: buildEzraReed,
};

export function build(who, env) {
  const fn = BUILDERS[who];
  if (!fn) throw new Error(`Unknown antigravity character: ${who}`);
  return fn(env);
}
