// look_tests/cast_new/antigravity_trader.js — Antigravity's build of "The market trader" (trader / Talia)
// Keeps the exact face & half-lidded appraising look from antigravity_mender.js (skull, eyes, low lids, nose,
// curved lips, round sculpted ears) and the clean smin-blended shoulders/sleeves & rolled collar, while giving
// her a completely new hairdo (broad volumetric SDF-sculpted dark-chestnut locks swept into a full high chignon,
// zero fine grooves, zero flat ring), a new tall upright body & palette (1.68 m, deep slate-indigo dress,
// warm sand-ochre trim, leather belt with coin pouch, NO baskets), and an angry expression whose eyes stay OPEN.
//
// Format: export const WHO, export const DESIGNS, export function build(who, { THREE, clay, M, lathe })

import { buildCharacter, smoothSeams } from '../kit/claychar.js';
import { sculpt, smin, smax, cone, ell } from '../kit/sculpt.js';
import { sandalFoot } from '../kit/feet.js';

export const WHO = ['trader'];

export const DESIGNS = {
  trader: {
    title: 'The market trader',
    story: 'A sharp-eyed woman in her late forties who counts every coin twice — no villain and no joke, a tall upright person from the crowd.',
    height: 1.68,
    skin: '#985f46',
    garment: '#3d5a6c',
    trim: '#cbb38a',
    belt: '#4e3424',
    hair: '#3c261b',
  },
};

const clamp01 = x => Math.max(0, Math.min(1, x));
const sm = (x, a, b) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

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

// Broad, fleshy, simple rounded clay ear (verbatim from antigravity_mender.js)
const EAR_CACHE = {};
function buildClayEar(THREE, skM, parent, { side = 1, h = 0.088, w = 0.064, d = 0.032, pos = [0, 0, 0], rotY = 0, rotZ = 0 }) {
  const key = `${side}_${h.toFixed(4)}_${w.toFixed(4)}_${d.toFixed(4)}`;
  if (!EAR_CACHE[key]) {
    const rimPts = [
      [-0.08, 0.34,  0.22],
      [0.24,  0.40,  0.04],
      [0.36,  0.18, -0.26],
      [0.34, -0.10, -0.30],
      [0.24, -0.32, -0.14],
    ];
    const rimSegs = [];
    for (let i = 0; i < rimPts.length - 1; i++) {
      rimSegs.push(cone(rimPts[i], rimPts[i + 1], 0.19, 0.185));
    }
    const backCup = ell([0.08, 0.02, -0.04], [0.24, 0.44, 0.35]);
    const lobe = ell([0.16, -0.34, 0.02], [0.21, 0.20, 0.24]);
    const rootAnchor = ell([-0.14, 0.02, 0.16], [0.30, 0.38, 0.24]);
    const hollow = ell([0.40, 0.02, -0.02], [0.23, 0.24, 0.19]);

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

function addTiedBeltWithPouch(THREE, M, clay, parent, { y, rx, rz, thick, hex, trimHex }) {
  const bMat = clay(hex, { roughness: 0.78 });
  const tMat = clay(trimHex);
  const belt = M(new THREE.TorusGeometry(rx, thick, 18, 56), bMat, parent);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.0, rz / rx, 1.0);
  belt.position.set(0, y, 0);

  // Clean small leather knot slightly off-center on left front
  const knotX = 0.055;
  const zFront = rz + thick * 0.55;
  const knot = M(new THREE.SphereGeometry(thick * 1.38, 18, 14), bMat, parent);
  knot.scale.set(1.12, 0.90, 0.85);
  knot.position.set(knotX, y - 0.003, zFront);

  for (const s of [-1, 1]) {
    const tail = M(new THREE.CapsuleGeometry(thick * 0.65, 0.14, 8, 14), bMat, parent);
    tail.position.set(knotX + s * thick * 0.80, y - 0.095, zFront + 0.005);
    tail.rotation.z = s * 0.09;
    tail.rotation.x = -0.04;
  }

  // Small worn leather coin pouch hanging from her right hip (clear of skirt, grounded character detail)
  const pouchG = new THREE.Group();
  pouchG.position.set(-rx * 0.96, y - 0.015, rz * 0.34);
  pouchG.rotation.set(0.05, -0.35, -0.14);
  parent.add(pouchG);

  // Hanging loop around belt
  const loop = M(new THREE.TorusGeometry(0.018, 0.005, 10, 20), bMat, pouchG);
  loop.rotation.y = Math.PI / 2;
  loop.position.set(0, 0.004, 0);

  // Soft plump leather drawstring pouch body
  const pouchPts = [
    [0.001, -0.108], [0.030, -0.104], [0.046, -0.084], [0.045, -0.056],
    [0.024, -0.032], [0.018, -0.022], [0.025, -0.012], [0.001, -0.010],
  ];
  const pouchBody = M(smoothLathe(THREE, pouchPts, 28, 24), bMat, pouchG);
  pouchBody.scale.set(0.76, 1.0, 1.04);

  // Sand-ochre drawstring tie at pouch neck
  const cord = M(new THREE.TorusGeometry(0.020, 0.0045, 10, 24), tMat, pouchG);
  cord.rotation.x = Math.PI / 2;
  cord.scale.set(0.80, 1.05, 1.0);
  cord.position.set(0, -0.024, 0);

  return belt;
}

function computeArmPoints(THREE, cfg, sideSign, { fwd = 0.08, out = 0.22, bend = 0.28, inward = 0 } = {}) {
  const { p0x, p0y, p0z, sx, sy, sz, upperLen, foreLen } = cfg;
  const p0 = new THREE.Vector3(sideSign * p0x, p0y, p0z);
  const p1 = new THREE.Vector3(sideSign * sx, sy, sz);

  const shEuler = new THREE.Euler(-fwd, 0, sideSign * out, 'XYZ');
  const uVec = new THREE.Vector3(0, -upperLen, 0).applyEuler(shEuler);
  const p2 = p1.clone().add(uVec);

  const elEuler = new THREE.Euler(-(fwd + bend), 0, sideSign * (out * 0.45 - inward), 'XYZ');
  const fVec = new THREE.Vector3(0, -foreLen, 0).applyEuler(elEuler);
  const p3 = p2.clone().add(fVec);
  return { p0, p1, p2, p3 };
}

function buildSculptedArmEnd(THREE, M, cfg, parent, sideSign, kitHandObj) {
  const { rWr, skinMat, cuffHex, handScale = 0.94, clay } = cfg;

  const rootG = new THREE.Group();
  parent.add(rootG);

  const cuffR = rWr * 1.14;
  const cuffRing = M(new THREE.TorusGeometry(cuffR, cuffR * 0.30, 16, 32), clay(cuffHex), rootG);

  const wrG = new THREE.Group();
  rootG.add(wrG);
  M(new THREE.SphereGeometry(rWr * 0.85, 16, 12), skinMat, wrG);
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
    const yAxis = down.clone().negate();
    const fwdHint = new THREE.Vector3(0, 0, 1);
    const xAxis = new THREE.Vector3().crossVectors(yAxis, fwdHint).normalize();
    const zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis).normalize();
    const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);

    wrG.position.copy(p3);
    wrG.quaternion.setFromRotationMatrix(basis);

    if (pose.curl !== undefined && pose.curl !== null) kitHandObj.set(pose.curl);

    // Physical-metre cuff alignment so sleeve ALWAYS ends cleanly inside cuff (zero bracelet gap)
    const fDir = p3.clone().sub(p2).normalize();
    cuffRing.position.copy(p3).addScaledVector(fDir, -rWr * 1.45);
    cuffRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fDir);
  }

  return { poseArm, wrG, hand: kitHandObj, state };
}

// ONE CONTINUOUS CALM SCULPTED DRESS + SEAMLESS SMIN-BLENDED SLEEVES
function buildUnifiedDress(THREE, M, parent, spec) {
  const {
    mat, profileR, scaleX, scaleZ,
    hemY, topY, beltY, foldCount, foldAmp,
    armL, armR, armCfg,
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
      const midSh = p0.clone().lerp(p1, 0.50);
      const fDir = p3.clone().sub(p2).normalize();
      // Sleeve stops cleanly inside the cuff ring (rWr * 1.95 back from wrist joint)
      const wrBack = p3.clone().addScaledVector(fDir, -rWr * 1.95);
      sleeves.push(cone([midSh.x, midSh.y, midSh.z], [p1.x, p1.y, p1.z], rSh * 1.14, rSh * 1.02));
      sleeves.push(cone([p1.x, p1.y, p1.z], [p2.x, p2.y, p2.z], rSh * 1.02, rEl * 1.02));
      sleeves.push(cone([p2.x, p2.y, p2.z], [wrBack.x, wrBack.y, wrBack.z], rEl * 1.02, rWr * 1.04));
    }

    const torsoSDF = (x, y, z) => {
      const yc = Math.max(hemY, Math.min(topY, y));
      const R0 = profileR(yc);
      const dx = x / scaleX;
      const dz = z / scaleZ;
      const r = Math.hypot(dx, dz);
      let fold = 0;
      if (r > 0.015) {
        const an = Math.atan2(dx, dz);
        const belowBelt = clamp01((beltY - yc) / Math.max(0.05, beltY - hemY));
        const ridge = 1 - Math.pow(Math.abs(Math.sin(an * (foldCount * 0.5) + 0.25 * Math.sin(an * 2))), 0.65);
        fold = -foldAmp * Math.pow(belowBelt, 1.25) * (ridge - 0.35);
      }
      const dRad = (r - (R0 + fold)) * Math.min(scaleX, scaleZ);
      const dBot = hemY - y;
      const dTop = y - topY;
      return smax(smax(dRad, dBot, 0.015), dTop, 0.018);
    };

    const f = (x, y, z) => {
      let d = torsoSDF(x, y, z);
      for (const s of sleeves) d = smin(d, s(x, y, z), blendK);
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

// EXACT FACE RIG FROM antigravity_mender.js — with ANGRY fixed so her eyes stay OPEN & glaring!
function buildFaceRig(THREE, clay, M, head, spec) {
  const {
    skinHex, browHex, lipHex,
    eyeX, eyeY, eyeZ, eyeR, eyeSquashY = 0.96,
    browY, browZ, browW, browThick,
    mouthY, mouthZ, mouthW,
    baseLid = 0.17,
  } = spec;

  const skM = clay(skinHex);
  const whiteM = clay('#f5efe3', { roughness: 0.42, bumpScale: 0 });
  const pupilM = clay('#141210', { roughness: 0.25, bumpScale: 0 });
  const browM = clay(browHex, { bumpScale: 0.20 });
  const lipM = clay(lipHex, { roughness: 0.58, bumpScale: 0.2 });
  const darkM = clay('#2b1512', { roughness: 0.95, bumpScale: 0 });

  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.position.set(s * eyeX, eyeY, eyeZ);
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
      new THREE.SphereGeometry(eyeR * 1.12, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
      skM,
      topPivot
    );
    topLid.scale.set(1.04, eyeSquashY * 1.04, 0.96);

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
    const hw = browW * 0.54;
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-s * hw, -0.002, -0.004),
      new THREE.Vector3(0, 0.004, 0.003),
      new THREE.Vector3(s * hw, -0.004, -0.016),
    ]);
    M(new THREE.TubeGeometry(bCurve, 24, browThick, 14, false), browM, p);
    for (const endPt of [bCurve.getPoint(0), bCurve.getPoint(1)]) {
      M(new THREE.SphereGeometry(browThick * 0.92, 12, 10), browM, p).position.copy(endPt);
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
    const cornerY = joy * 0.018 - sad * 0.016 - angry * 0.012;
    const midUpY = 0.004 + open * 0.015 - angry * 0.004;
    const midLoY = -0.006 - open * 0.025 - sad * 0.004;
    const zBack = -hw * hw * 2.2;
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
    upLipMesh.geometry = new THREE.TubeGeometry(upCurve, 20, 0.0082, 10, false);
    loLipMesh.geometry = new THREE.TubeGeometry(loCurve, 20, 0.0096, 10, false);
  }

  function setFace({ look = [0, 0], lid = 0, raise = 0, sad = 0, angry = 0, joy = 0, open = 0 } = {}) {
    const lx = Math.max(-1, Math.min(1, look[0] || 0));
    const ly = Math.max(-1, Math.min(1, look[1] || 0));

    eyes.forEach(({ aim, topPivot, botPivot, s }) => {
      aim.rotation.y = lx * 0.38;
      aim.rotation.x = -ly * 0.26;
      // Signature half-lidded appraising neutral look, while ANGRY opens/holds lids clear of pupils!
      let topClose = -0.34 + (baseLid + lid) * 0.80 - raise * 0.28 + sad * 0.16 - angry * 0.10 + joy * 0.12;
      if (angry > 0.15 && lid < 0.25) topClose = Math.min(topClose, -0.18);
      topPivot.rotation.x = Math.max(-0.88, Math.min(0.42, topClose));
      topPivot.rotation.z = s * (sad * 0.28 - angry * 0.22);
      botPivot.rotation.x = -(joy * 0.14 + angry * 0.06);
    });

    brows.forEach(({ p, s, y0 }) => {
      const lift = raise * 0.024 + sad * 0.012 - angry * 0.015;
      p.position.y = y0 + lift;
      p.position.z = browZ - Math.max(0, lift) * 0.22 + angry * 0.004;
      p.rotation.z = s * (-sad * 0.34 + angry * 0.38 - joy * 0.05);
    });

    const o = Math.max(0, Math.min(1, open));
    rebuildCurvedLips(joy, sad, angry, o);
    cavity.scale.y = 0.08 + o * 1.15;
    cavity.scale.x = 0.95 - o * 0.18 + joy * 0.22;
    cavity.position.y = -o * 0.006 + joy * 0.005 - sad * 0.005;
    cavity.position.z = -0.003 + o * 0.008;
  }

  setFace({});
  return { setFace, eyes, brows, mouthG };
}

// NEW SCULPTED HAIR FOR TRADER: ONE unified SDF mass with broad volumetric waves & full high folded chignon!
// Clean forehead hairline growing naturally out of the skull, zero fine grooves, zero flat ring, ears 100% clear!
let TRADER_HAIR_GEO = null;
function buildTraderHair(THREE, M, hairM, trimM, head, skullR) {
  if (!TRADER_HAIR_GEO) {
    // Broad sweeping crown & temple locks (asymmetric subtle side part at x = +0.028)
    const crownDome = ell([0.00, 0.305, -0.028], [0.214, 0.156, 0.204]);
    const backMass  = ell([0.00, 0.215, -0.064], [0.204, 0.150, 0.172]);

    // Left & right broad sculptural waves sweeping cleanly from forehead part over temples & behind ears
    const waveL1 = cone([ 0.026, 0.376,  0.118], [ 0.148, 0.330,  0.072], 0.058, 0.062);
    const waveL2 = cone([ 0.148, 0.330,  0.072], [ 0.178, 0.278, -0.054], 0.060, 0.064);
    const waveL3 = cone([ 0.178, 0.278, -0.054], [ 0.076, 0.242, -0.156], 0.062, 0.058);

    const waveR1 = cone([ 0.018, 0.378,  0.118], [-0.118, 0.344,  0.088], 0.062, 0.066);
    const waveR2 = cone([-0.118, 0.344,  0.088], [-0.180, 0.284, -0.044], 0.064, 0.066);
    const waveR3 = cone([-0.180, 0.284, -0.044], [-0.078, 0.244, -0.156], 0.062, 0.058);

    // Lower back nape sweep (tapers softly into back of skull above collar)
    const napeL = cone([ 0.125, 0.195, -0.105], [ 0.048, 0.118, -0.158], 0.052, 0.036);
    const napeR = cone([-0.125, 0.195, -0.105], [-0.048, 0.118, -0.158], 0.052, 0.036);
    const napeMid = ell([0.00, 0.125, -0.146], [0.104, 0.062, 0.052]);

    // FULL HIGH FOLDED CHIGNON AT BACK CROWN (solid, rich sculptural volume — NOT a flat ring!)
    const chignonCore = ell([0.00, 0.276, -0.205], [0.092, 0.086, 0.078]);
    const chignonTop  = cone([-0.045, 0.328, -0.186], [0.056, 0.312, -0.218], 0.046, 0.048);
    const chignonLow  = cone([ 0.052, 0.228, -0.214], [-0.048, 0.238, -0.210], 0.046, 0.044);

    // Soft forehead cutout (ONLY front face: z > frontPlane AND y < archY -> intersection uses smin!)
    const faceCut = (x, y, z) => {
      // Smooth arched forehead hairline: highest near subtle part (y ~ 0.304), sweeping cleanly over temples
      const partDip = 0.012 * Math.exp(-Math.pow((x - 0.025) / 0.065, 2));
      const archY = 0.300 - 0.024 * Math.pow(Math.min(1, Math.abs(x) / 0.16), 1.5) + partDip;
      const frontCut = z - (0.042 + Math.max(0, y - 0.22) * 0.65);
      const lowFaceCut = archY - y;
      // Intersection of front hemisphere AND below forehead hairline -> NEVER cuts back of head or chignon!
      return smin(frontCut, lowFaceCut, 0.028);
    };

    const earCutL = ell([ 0.200, 0.172, -0.006], [0.062, 0.076, 0.070]);
    const earCutR = ell([-0.200, 0.172, -0.006], [0.062, 0.076, 0.070]);

    const f = (x, y, z) => {
      let d = smin(crownDome(x, y, z), backMass(x, y, z), 0.040);
      d = smin(d, waveL1(x, y, z), 0.032);
      d = smin(d, waveL2(x, y, z), 0.030);
      d = smin(d, waveL3(x, y, z), 0.030);
      d = smin(d, waveR1(x, y, z), 0.032);
      d = smin(d, waveR2(x, y, z), 0.030);
      d = smin(d, waveR3(x, y, z), 0.030);
      d = smin(d, napeL(x, y, z), 0.032);
      d = smin(d, napeR(x, y, z), 0.032);
      d = smin(d, napeMid(x, y, z), 0.030);
      d = smin(d, chignonCore(x, y, z), 0.026);
      d = smin(d, chignonTop(x, y, z), 0.022);
      d = smin(d, chignonLow(x, y, z), 0.022);

      // Subtle broad sculptural part indentation (just 1 soft line, NOT fine grooves!)
      const partDist = Math.abs(x - 0.026) + Math.max(0, 0.295 - y) * 1.2 + Math.max(0, -0.04 - z) * 1.2;
      if (partDist < 0.04) {
        d += 0.0065 * Math.pow(1 - partDist / 0.04, 2);
      }

      // Clean arched forehead hairline cutout (front only!)
      d = smax(d, faceCut(x, y, z), 0.022);
      // Clean ear clearance
      d = smax(d, -earCutL(x, y, z), 0.020);
      d = smax(d, -earCutR(x, y, z), 0.020);
      // Clean bottom nape stop above collar
      d = smax(d, 0.072 - y, 0.022);
      return d;
    };

    const mn = [-0.26, 0.055, -0.32];
    const mx = [ 0.26, 0.485,  0.22];
    TRADER_HAIR_GEO = sculpt(f, mn, mx, 0.0065, (x, y, z) => [Math.atan2(x, z) * 0.6, y * 2.2]);
  }
  M(TRADER_HAIR_GEO, hairM, head);

  // Neat warm sand-ochre cloth ribbon wrapping snugly around the base of the sculpted high chignon
  const ribbon = M(new THREE.TorusGeometry(0.084, 0.011, 14, 40), trimM, head);
  ribbon.position.set(0, 0.275, -0.184);
  ribbon.rotation.x = 0.22;
}

function buildTrader({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#985f46';     // EXACT face/skin tone from antigravity_mender.js
  const dressHex = '#3d5a6c';    // Calm deep slate-indigo wool
  const trimHex = '#cbb38a';     // Warm sand-ochre collar, cuffs, hem & hair ribbon
  const beltHex = '#4e3424';     // Dark oiled leather belt & coin pouch
  const hairHex = '#3c261b';     // Rich matte dark-chestnut hair

  const skM = clay(skinHex);
  const dressM = clay(dressHex);
  const trimM = clay(trimHex);
  const hairM = clay(hairHex, { roughness: 0.92, bumpScale: 0.16 });

  // 1. TALL, UPRIGHT, POISED SLATE-INDIGO DRESS (1.68 m total height — completely distinct from 1.56 m stooped mender!)
  const dressProfilePts = [
    [0.226, 0.195], [0.228, 0.28], [0.214, 0.48], [0.194, 0.66],
    [0.174, 0.78], // clean narrow upright waist
    [0.192, 0.91], [0.196, 1.03], [0.178, 1.125], [0.122, 1.168], [0.072, 1.182],
  ];
  const dressR = makeProfileSampler(THREE, dressProfilePts);

  // Crisp rolled sand-ochre hem trim
  const hemRim = M(new THREE.TorusGeometry(0.225, 0.012, 16, 56), trimM, body);
  hemRim.rotation.x = Math.PI / 2;
  hemRim.scale.set(1.0, 0.90, 1.0);
  hemRim.position.y = 0.198;

  // Leather belt with coin pouch at her upright waist (y = 0.78)
  addTiedBeltWithPouch(THREE, M, clay, body, {
    y: 0.78, rx: 0.176, rz: 0.159, thick: 0.018, hex: beltHex, trimHex,
  });

  // Real sculpted sand-ochre rolled collar seated cleanly on the upright neckline
  const collar = M(new THREE.TorusGeometry(0.088, 0.020, 18, 48), trimM, body);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.174, 0.002);

  // Upright graceful neck (~4.5 cm visible)
  const neck = M(new THREE.CylinderGeometry(0.068, 0.078, 0.12, 24), skM, body);
  neck.position.set(0, 1.212, 0.006);

  // 2. HEAD — EXACT FACE & SKULL FROM antigravity_mender.js (poised upright at y = 1.236 -> total height ~1.68 m)
  head.position.set(0, 1.236, 0.010);
  head.rotation.set(0.0, 0, 0.0);

  const skullPts = [
    [0.001, 0.00], [0.112, 0.022], [0.168, 0.080], [0.186, 0.165],
    [0.182, 0.255], [0.162, 0.330], [0.118, 0.382], [0.062, 0.408], [0.001, 0.416],
  ];
  const skullR = makeProfileSampler(THREE, skullPts);
  const skull = M(smoothLathe(THREE, skullPts, 64, 64), skM, head);
  skull.scale.set(1.04, 1.0, 0.94);

  // Exact generous rounded nose from antigravity_mender.js
  const noseBridge = M(new THREE.CapsuleGeometry(0.020, 0.044, 12, 20), skM, head);
  noseBridge.position.set(0, 0.194, 0.166);
  noseBridge.rotation.x = -0.26;
  const noseTip = M(new THREE.SphereGeometry(0.036, 24, 20), skM, head);
  noseTip.scale.set(1.02, 1.04, 1.18);
  noseTip.position.set(0, 0.158, 0.184);

  // Exact round sculpted clay ears from antigravity_mender.js
  for (const s of [-1, 1]) {
    buildClayEar(THREE, skM, head, {
      side: s,
      h: 0.096, w: 0.068, d: 0.035,
      pos: [s * 0.192, 0.172, -0.006],
      rotY: -s * 0.16,
      rotZ: -s * 0.06,
    });
  }

  // NEW SCULPTED HAIR (broad volumetric waves + high folded chignon, zero fine grooves, zero flat ring)
  buildTraderHair(THREE, M, hairM, trimM, head, skullR);

  // EXACT FACE RIG (half-lidded appraising look, dark-chestnut brows matching new hair, ANGRY eyes OPEN!)
  const mouthY = 0.100;
  const mouthZ = skullR(mouthY) * 0.94 + 0.003;
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#7c4835',
    eyeX: 0.062, eyeY: 0.218, eyeZ: 0.150, eyeR: 0.042, eyeSquashY: 0.96,
    browY: 0.270, browZ: 0.154, browW: 0.052, browThick: 0.0115,
    mouthY, mouthZ, mouthW: 0.056,
    baseLid: 0.17,
  });

  // 3. SEAMLESS ARMS (upright shoulders, clean cuffs, kit hands hanging calmly at sides clear of skirt & pouch)
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.118, p0y: 1.095, p0z: 0,
    sx: 0.196, sy: 1.078, sz: 0,
    upperLen: 0.245, foreLen: 0.225,
    rSh: 0.049, rEl: 0.041, rWr: 0.033,
    skinMat: skM, cuffHex: trimHex, handScale: 0.92, clay,
  };
  const armL = buildSculptedArmEnd(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildSculptedArmEnd(THREE, M, armCfg, body, -1, kh.R);

  const unifiedDress = buildUnifiedDress(THREE, M, body, {
    mat: dressM,
    profileR: dressR,
    scaleX: 1.0,
    scaleZ: 0.90,
    hemY: 0.195,
    topY: 1.178,
    beltY: 0.78,
    foldCount: 6,
    foldAmp: 0.011,
    armL, armR, armCfg,
    boxMin: [-0.42, 0.18, -0.30],
    boxMax: [ 0.42, 1.20,  0.32],
    cell: 0.010,
    blendK: 0.044,
  });

  const baseL = { fwd: 0.06, out: 0.22, bend: 0.24, inward: 0, curl: 0.28 };
  const baseR = { fwd: 0.08, out: 0.25, bend: 0.26, inward: 0, curl: 0.28 };
  armL.poseArm(baseL);
  armR.poseArm(baseR);
  unifiedDress.rebuild();

  // 4. GENUINE KIT SANDAL FEET ON y = 0
  const footL = sandalFoot(skinHex, { side: 1, leg: 0.28, sole: '#4a3222', strap: '#5e402c', sandal: true });
  footL.scale.setScalar(0.92); footL.position.set(0.092, 0, 0.012); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.28, sole: '#4a3222', strap: '#5e402c', sandal: true });
  footR.scale.setScalar(0.92); footR.position.set(-0.092, 0, -0.010); root.add(footR);

  function updateRobe() {
    unifiedDress.rebuild();
  }

  function setArm(side, pose = {}) {
    const a = side === 'L' ? armL : armR;
    const d = side === 'L' ? baseL : baseR;
    a.poseArm({
      fwd: pose.fwd ?? d.fwd,
      out: pose.out ?? d.out,
      bend: pose.bend ?? d.bend,
      inward: pose.inward ?? d.inward,
      curl: pose.curl ?? d.curl,
    });
    updateRobe();
  }

  function setHead({ nod = 0, turn = 0, tilt = 0 } = {}) {
    head.rotation.set(nod, turn, tilt);
  }

  function setBody({ lean = 0, sway = 0, twist = 0, bob = 0, shift = 0 } = {}) {
    body.rotation.set(lean, twist, sway);
    body.position.set(shift, bob, 0);
  }

  function stride(dist, amt = 1, S = 0.66) {
    const ph = ((dist / S) % 1 + 1) % 1;
    const w = ph * Math.PI * 2;
    const A = S * 0.22;
    const moveFoot = (f, p) => {
      if (p < 0.5) {
        const s = p * 2;
        f.position.z = A * (1 - 2 * s) * amt;
        f.position.y = 0;
        f.rotation.x = s < 0.18 ? -0.15 * (1 - s / 0.18) * amt : s > 0.78 ? 0.18 * ((s - 0.78) / 0.22) * amt : 0;
      } else {
        const k = (p - 0.5) * 2;
        const smk = k * k * (3 - 2 * k);
        f.position.z = (-A + 2 * A * smk) * amt;
        f.position.y = 0.036 * Math.sin(Math.PI * k) * amt;
        f.rotation.x = (0.18 * (1 - smk) - 0.15 * smk) * amt;
      }
    };
    moveFoot(footL, ph);
    moveFoot(footR, (ph + 0.5) % 1);
    const half = (ph * 2) % 1;
    const bob = (half < 0.25 ? -0.016 * (half / 0.25) : -0.016 + 0.026 * Math.sin(((half - 0.25) / 0.75) * Math.PI)) * amt;
    const sw = Math.cos(w) * 0.24 * amt;
    return {
      bob, sway: 0, shift: Math.sin(w) * 0.016 * amt, twist: Math.cos(w) * 0.05 * amt, swing: sw,
      armL: { fwd: baseL.fwd - sw, out: baseL.out, bend: baseL.bend + Math.max(0, -sw) * 0.2 },
      armR: { fwd: baseR.fwd + sw, out: baseR.out, bend: baseR.bend + Math.max(0, sw) * 0.2 },
    };
  }

  return { root, head, body, setFace: faceRig.setFace, setArm, setHead, setBody, stride, updateRobe };
}

export function build(who, env) {
  if (who !== 'trader') throw new Error(`Unknown antigravity_trader character: ${who}`);
  return buildTrader(env);
}
