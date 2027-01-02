// look_tests/cast_new/antigravity_mender.js — Antigravity's build of "The basket mender" (basketmender)
// Keeps the exact character design & story from codex/world (63yo stooped basket mender, 1.56 m, low heavy build,
// dark skin #985f46, grey-white hair #c5b8a4 swept into a low off-centre nape knot, purple wool dress #645872 with
// cream collar/cuffs/hem #a79a83 and tan sash #9c775e, 3 stacked woven baskets with leather harness, chest clasp & fist).
// Rebuilds her head (combed hair, full coiled nape knot, smooth rounded ears, expressive eyes/lids/brows/mouth)
// and her dress (calm continuous smin-blended shoulders & sleeves, real sculpted collar, clean belt & hem).
//
// Format: export const WHO, export const DESIGNS, export function build(who, { THREE, clay, M, lathe })

import { buildCharacter, smoothSeams, poleAt } from '../kit/claychar.js';
import { sculpt, smin, smax, cone, ell } from '../kit/sculpt.js';
import { sandalFoot } from '../kit/feet.js';

export const WHO = ['basketmender'];

export const DESIGNS = {
  basketmender: {
    title: 'The basket mender',
    story: 'A stooped older woman of about sixty-three who has carried repaired baskets home to their owners for forty years.',
    height: 1.56,
    skin: '#985f46',
    garment: '#645872',
    trim: '#a79a83',
    sash: '#9c775e',
    hair: '#c5b8a4',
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

// Broad, fleshy, simple rounded clay ear (smooth thick roll, soft oval hollow, full lobe, solid front root)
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
  return belt;
}

function computeArmPoints(THREE, cfg, sideSign, { fwd = 0.08, out = 0.18, bend = 0.30, inward = 0 } = {}) {
  const { p0x, p0y, p0z, sx, sy, sz, upperLen, foreLen } = cfg;
  const p0 = new THREE.Vector3(sideSign * p0x, p0y, p0z);
  const p1 = new THREE.Vector3(sideSign * sx, sy, sz);

  const shEuler = new THREE.Euler(-fwd, 0, sideSign * out, 'XYZ');
  const uVec = new THREE.Vector3(0, -upperLen, 0).applyEuler(shEuler);
  const p2 = p1.clone().add(uVec);

  // Allow forearm to fold across chest toward strap (inward > 0 bends toward centerline!)
  const elEuler = new THREE.Euler(-(fwd + bend), 0, sideSign * (out * 0.45 - inward), 'XYZ');
  const fVec = new THREE.Vector3(0, -foreLen, 0).applyEuler(elEuler);
  const p3 = p2.clone().add(fVec);
  return { p0, p1, p2, p3 };
}

function buildSculptedArmEnd(THREE, M, cfg, parent, sideSign, kitHandObj) {
  const { rWr, skinMat, cuffHex, handScale = 0.94, clay, strapHand = false } = cfg;

  const rootG = new THREE.Group();
  parent.add(rootG);

  const cuffR = rWr * 1.15;
  const cuffRing = M(new THREE.TorusGeometry(cuffR, cuffR * 0.30, 16, 32), clay(cuffHex), rootG);

  const wrG = new THREE.Group();
  rootG.add(wrG);
  M(new THREE.SphereGeometry(rWr * 0.86, 16, 12), skinMat, wrG);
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
    if (strapHand && pose.curl === 'pole') {
      // Align right-side fist's local +Z upright along the leather shoulder strap (thumb up, palm toward chest)
      const zAxis = new THREE.Vector3(-0.18, 0.98, 0.06).normalize();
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

    const ct = 0.88;
    cuffRing.position.copy(curve.getPointAt(ct));
    const cTan = curve.getTangentAt(ct).normalize();
    cuffRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cTan);
  }

  return { poseArm, wrG, hand: kitHandObj, state };
}

// ONE CONTINUOUS CALM SCULPTED DRESS + SEAMLESS SMIN-BLENDED SLEEVES (zero shoulder seam, zero stripes!)
function buildUnifiedDress(THREE, M, parent, spec) {
  const {
    mat, profileR, centerZFn, scaleX, scaleZ,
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
      const wrBack = p2.clone().lerp(p3, 0.86);
      sleeves.push(cone([midSh.x, midSh.y, midSh.z], [p1.x, p1.y, p1.z], rSh * 1.15, rSh * 1.02));
      sleeves.push(cone([p1.x, p1.y, p1.z], [p2.x, p2.y, p2.z], rSh * 1.02, rEl * 1.02));
      sleeves.push(cone([p2.x, p2.y, p2.z], [wrBack.x, wrBack.y, wrBack.z], rEl * 1.02, rWr * 1.05));
    }

    const torsoSDF = (x, y, z) => {
      const yc = Math.max(hemY, Math.min(topY, y));
      const cz = centerZFn(yc);
      const R0 = profileR(yc);
      const dx = x / scaleX;
      const dz = (z - cz) / scaleZ;
      const r = Math.hypot(dx, dz);
      // Calm chest above belt, broad gentle vertical wool falls from belt down
      let fold = 0;
      if (r > 0.015) {
        const an = Math.atan2(dx, dz);
        const belowBelt = clamp01((beltY - yc) / Math.max(0.05, beltY - hemY));
        const ridge = 1 - Math.pow(Math.abs(Math.sin(an * (foldCount * 0.5) + 0.3 * Math.sin(an * 2))), 0.65);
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

function buildFaceRig(THREE, clay, M, head, spec) {
  const {
    skinHex, browHex, lipHex,
    eyeX, eyeY, eyeZ, eyeR, eyeSquashY = 0.96,
    browY, browZ, browW, browThick,
    mouthY, mouthZ, mouthW,
    baseLid = 0.24,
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

  // Soft curved grey-white clay brows hugging the forehead cleanly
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
      // Patient, appraising low upper eyelid by default!
      const topClose = -0.34 + (baseLid + lid) * 0.80 - raise * 0.28 + sad * 0.16 + angry * 0.26 + joy * 0.12;
      topPivot.rotation.x = Math.max(-0.88, Math.min(0.45, topClose));
      topPivot.rotation.z = s * (sad * 0.28 - angry * 0.32);
      botPivot.rotation.x = -(joy * 0.14 + angry * 0.10);
    });

    brows.forEach(({ p, s, y0 }) => {
      const lift = raise * 0.024 + sad * 0.012 - angry * 0.014;
      p.position.y = y0 + lift;
      p.position.z = browZ - Math.max(0, lift) * 0.22 + angry * 0.004;
      p.rotation.z = s * (-sad * 0.34 + angry * 0.36 - joy * 0.05);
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

function buildBasketMender({ THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#985f46';
  const dressHex = '#645872';
  const trimHex = '#a79a83';
  const sashHex = '#9c775e';
  const hairHex = '#c5b8a4';
  const leatherHex = '#7c5339';

  const skM = clay(skinHex);
  const dressM = clay(dressHex);
  const trimM = clay(trimHex);
  const hairM = clay(hairHex, { bumpScale: 0.18 });
  const leatherM = clay(leatherHex, { roughness: 0.78 });

  // 1. CONTINUOUS CALM PURPLE WOOL DRESS (low, heavy, grounded silhouette, 1.56 m total height)
  // Soft sloping shoulders, gentle chest fullness, cleanly gathered waist at y = 0.65, broad calm skirt to y = 0.195
  const dressProfilePts = [
    [0.258, 0.195], [0.264, 0.26], [0.258, 0.42], [0.246, 0.56],
    [0.214, 0.65], // gathered waist where tan sash sits snugly!
    [0.224, 0.76], [0.220, 0.89], [0.192, 0.975], [0.128, 1.015], [0.072, 1.028]
  ];
  const dressR = makeProfileSampler(THREE, dressProfilePts);
  // Subtle stooped upper-back forward shift from forty years of carrying baskets
  const menderCenterZ = y => 0.036 * sm(y, 0.65, 1.02) - 0.012 * Math.sin(clamp01((y - 0.65) / 0.37) * Math.PI);

  // Crisp rolled cream hem trim at y = 0.198 (clean continuous roll, zero ragged edge!)
  const hemRim = M(new THREE.TorusGeometry(0.257, 0.013, 16, 56), trimM, body);
  hemRim.rotation.x = Math.PI / 2;
  hemRim.scale.set(1.0, 0.92, 1.0);
  hemRim.position.y = 0.198;

  // Clean tied tan waist sash at y = 0.65 (zero gap front, side, or back!)
  const sashRing = addTiedBelt(THREE, M, clay, body, {
    y: 0.65, rx: 0.215, rz: 0.198, thick: 0.021, hex: sashHex, tailLen: 0.15, knotX: 0.068, centerZ: menderCenterZ(0.65),
  });

  // REAL SCULPTED CREAM COLLAR ROLL seated solidly on the neckline all the way round (zero vertex-painted smear!)
  const collar = M(new THREE.TorusGeometry(0.094, 0.022, 18, 48), trimM, body);
  collar.rotation.x = Math.PI / 2 + 0.10;
  collar.position.set(0, 1.014, 0.036);

  // Short strong neck emerging cleanly forward out of the collar (~3.5 cm visible, matching her low heavy build!)
  const neck = M(new THREE.CylinderGeometry(0.072, 0.084, 0.11, 24), skM, body);
  neck.position.set(0, 1.048, 0.052);
  neck.rotation.x = 0.24;

  // 2. HEAD (round, low, heavy warm 63yo face; top of head ~1.50 m matching codex silhouette!)
  head.position.set(0, 1.074, 0.068);
  head.rotation.set(0.04, 0, -0.04); // slight patient tilt

  const skullPts = [
    [0.001, 0.00], [0.112, 0.022], [0.168, 0.080], [0.186, 0.165],
    [0.182, 0.255], [0.162, 0.330], [0.118, 0.382], [0.062, 0.408], [0.001, 0.416]
  ];
  const skullR = makeProfileSampler(THREE, skullPts);
  const skull = M(smoothLathe(THREE, skullPts, 64, 64), skM, head);
  skull.scale.set(1.04, 1.0, 0.94);

  // Generous rounded nose (keeping her exact character!)
  const noseBridge = M(new THREE.CapsuleGeometry(0.020, 0.044, 12, 20), skM, head);
  noseBridge.position.set(0, 0.194, 0.166);
  noseBridge.rotation.x = -0.26;
  const noseTip = M(new THREE.SphereGeometry(0.036, 24, 20), skM, head);
  noseTip.scale.set(1.02, 1.04, 1.18);
  noseTip.position.set(0, 0.158, 0.184);

  // Broad, fleshy, simple rounded clay ears — 100% visible with hair swept cleanly behind them!
  for (const s of [-1, 1]) {
    buildClayEar(THREE, skM, head, {
      side: s,
      h: 0.096, w: 0.068, d: 0.035,
      pos: [s * 0.192, 0.172, -0.006],
      rotY: -s * 0.16,
      rotZ: -s * 0.06,
    });
  }

  // SWEPT GREY-WHITE HAIR WITH COMBED STRAND FLOW + REAL FULL LOW OFF-CENTRE NAPE KNOT
  // Sweeps cleanly OVER and BEHIND both ears (ears 100% clear!), smooth closed crown (zero pole dot!)
  const hairGeo = new THREE.SphereGeometry(1, 88, 72);
  hairGeo.rotateY(Math.PI);
  const hPos = hairGeo.attributes.position;
  const bv = new THREE.Vector3();
  for (let i = 0; i < hPos.count; i++) {
    bv.fromBufferAttribute(hPos, i);
    const dir = bv.clone().normalize();
    const uY = dir.y * 0.5 + 0.5;
    const y = 0.065 + uY * 0.362; // spans nape (0.065) cleanly over crown (0.427)
    const sr = skullR(Math.min(0.415, y));
    const a = Math.atan2(dir.x, dir.z); // 0 = front, +/-PI = back

    // Natural hairline: gentle forehead arch (y ~ 0.285), sweeping HIGH over & BEHIND both ears so ears are 100% uncovered!
    const frontFactor = Math.max(0, Math.cos(a));
    const hairlineY = 0.088 + 0.200 * Math.pow(frontFactor, 0.72);
    let hairMask = sm(y, hairlineY - 0.014, hairlineY + 0.020);

    // Explicit smooth ear-clearing cutout around both ears (|x| ~ 0.19, y ~ 0.172, z ~ -0.006)
    const ex = Math.abs(Math.sin(a) * sr * 1.04);
    const ez = Math.cos(a) * sr * 0.94;
    const earClear = Math.hypot((ex - 0.190) / 0.065, (y - 0.175) / 0.072, (ez + 0.004) / 0.068);
    hairMask *= sm(earClear, 0.75, 1.32);

    // Soft combed clay strands sweeping back toward the low nape knot; fade smoothly to 0 at very top crown pole!
    const poleFade = 1 - sm(dir.y, 0.84, 0.98);
    const sweepAngle = Math.atan2(dir.x, dir.y - 0.15);
    const strand = (0.0036 * Math.sin(sweepAngle * 22 + dir.z * 5) + 0.0018 * Math.sin(sweepAngle * 38 - dir.z * 4)) * poleFade;
    const volume = 0.022 + 0.010 * sm(y, 0.24, 0.39) + 0.012 * sm(-dir.z, 0.1, 0.75);

    const offset = -0.014 + hairMask * (0.014 + volume + strand);
    const poleSin = Math.sqrt(Math.max(0, 1 - dir.y * dir.y));
    const horizScale = Math.min(1, poleSin * 2.4);
    const rx = Math.max(0.0004, (sr * 1.04 + offset) * horizScale);
    const rz = Math.max(0.0004, (sr * 0.94 + offset) * horizScale);
    const crownLift = 0.022 * sm(dir.y, 0.72, 1.0);
    hPos.setXYZ(i, Math.sin(a) * rx, y + crownLift, Math.cos(a) * rz);
  }
  hairGeo.computeVertexNormals();
  smoothSeams(hairGeo);
  M(hairGeo, hairM, head);

  // Soft swept side-part brow locks framing the upper forehead smoothly above the ears
  for (const [s, wScale] of [[-1, 1.04], [1, 0.94]]) {
    const lockCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.010, 0.362, 0.112),
      new THREE.Vector3(s * 0.082 * wScale, 0.336, 0.114),
      new THREE.Vector3(s * 0.152, 0.284, 0.056),
      new THREE.Vector3(s * 0.168, 0.242, -0.048), // sweeps cleanly ABOVE ear into nape!
    ]);
    M(new THREE.TubeGeometry(lockCurve, 24, 0.022, 14, false), hairM, head);
  }

  // FULL LOW OFF-CENTRE COILED NAPE KNOT (two thick wrapped clay coils tucked solidly into the swept nape hair!)
  const knotG = new THREE.Group();
  knotG.position.set(0.024, 0.168, -0.174);
  knotG.rotation.set(0.18, -0.14, 0.12);
  head.add(knotG);
  const bunCore = M(new THREE.SphereGeometry(0.062, 28, 22), hairM, knotG);
  bunCore.scale.set(1.12, 0.92, 0.84);
  const coilPts1 = [], coilPts2 = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const ang = t * Math.PI * 2.1;
    const r = 0.058 * (1 - 0.18 * t);
    coilPts1.push(new THREE.Vector3(Math.cos(ang) * r * 1.12, Math.sin(ang) * r * 0.92, -0.012 - 0.026 * t));
    coilPts2.push(new THREE.Vector3(Math.cos(ang + Math.PI) * r * 1.05, Math.sin(ang + Math.PI) * r * 0.88, -0.008 - 0.024 * t));
  }
  M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts1), 32, 0.022, 12, false), hairM, knotG);
  M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts2), 32, 0.020, 12, false), hairM, knotG);
  const hairTie = M(new THREE.TorusGeometry(0.066, 0.007, 10, 32), leatherM, knotG);
  hairTie.position.z = 0.012;

  // Expressive warm clay face rig: fuller eyes matching farmer/old_woman with patient low upper lids,
  // flush grey-white brows, and warm terracotta clay lips seated cleanly ON the face surface!
  const mouthY = 0.100;
  const mouthZ = skullR(mouthY) * 0.94 + 0.003;
  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#7c4835',
    eyeX: 0.062, eyeY: 0.218, eyeZ: 0.150, eyeR: 0.042, eyeSquashY: 0.96,
    browY: 0.270, browZ: 0.154, browW: 0.052, browThick: 0.0115,
    mouthY, mouthZ, mouthW: 0.056,
    baseLid: 0.17,
  });

  // 3. SEAMLESS ARMS (kit hands: right hand s=-1 raised at chest height to steady the leather strap in a closed 'pole' fist; left hand s=+1 hanging at side!)
  const kh = makeKitHands(skinHex);
  const armCfg = {
    p0x: 0.125, p0y: 0.930, p0z: menderCenterZ(0.930),
    sx: 0.214, sy: 0.910, sz: menderCenterZ(0.910),
    upperLen: 0.23, foreLen: 0.21,
    rSh: 0.054, rEl: 0.045, rWr: 0.036,
    skinMat: skM, cuffHex: trimHex, handScale: 0.94, clay,
  };
  const armL = buildSculptedArmEnd(THREE, M, armCfg, body, 1, kh.L);
  const armR = buildSculptedArmEnd(THREE, M, { ...armCfg, strapHand: true }, body, -1, kh.R);

  const unifiedDress = buildUnifiedDress(THREE, M, body, {
    mat: dressM,
    profileR: dressR,
    centerZFn: menderCenterZ,
    scaleX: 1.0,
    scaleZ: 0.92,
    hemY: 0.195,
    topY: 1.022,
    beltY: 0.65,
    foldCount: 7,
    foldAmp: 0.013,
    armL, armR, armCfg,
    boxMin: [-0.42, 0.18, -0.32],
    boxMax: [ 0.42, 1.05,  0.38],
    cell: 0.010,
    blendK: 0.046,
  });

  const baseL = { fwd: 0.06, out: 0.24, bend: 0.28, inward: 0, curl: 0.30 };
  const baseR = { fwd: 0.18, out: 0.25, bend: 1.54, inward: 0.48, curl: 'pole' };
  armL.poseArm(baseL);
  armR.poseArm(baseR);
  unifiedDress.rebuild();

  // 4. NEST OF THREE REPAIRED WOVEN BASKETS (WORN — raycast-fitted 2 mm clear of our continuous purple dress!)
  const reedsM = clay('#b68a56', { roughness: 0.92, bumpScale: 0.45 });
  const bindM = clay('#886441', { roughness: 0.86 });
  const load = new THREE.Group();
  load.name = 'Nest of three repaired baskets';
  load.userData.role = 'worn';
  load.position.set(0.025, 0.44, -0.42);
  load.rotation.set(-0.28, 0.018, -0.055);
  body.add(load);

  for (const [height, radius, offset] of [[0.38, 0.373, 0], [0.37, 0.337, 0.145], [0.32, 0.303, 0.282]]) {
    const profile = [[0, 0], [0.61, 0], [0.68, 0.08], [0.84, 0.43], [1, 0.96],
      [0.98, 1], [0.94, 0.98], [0.78, 0.47], [0.61, 0.10], [0, 0.075]]
      .map(([r, h]) => new THREE.Vector2(r * radius, h * height));
    const bowl = M(new THREE.LatheGeometry(profile, 56), reedsM, load);
    bowl.position.y = offset;
    for (const h of [0.47, 0.64, 0.80, 0.965]) {
      const boundR = radius * (0.84 + (h - 0.43) / (0.96 - 0.43) * 0.16);
      const rim = M(new THREE.TorusGeometry(boundR, h > 0.9 ? 0.016 : 0.009, 10, 56), bindM, load);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = offset + height * h;
    }
  }

  // Fit basket stack snugly against back of our sculpted dress (2 mm clearance, zero clipping!)
  const caster = new THREE.Raycaster();
  unifiedDress.mesh.updateMatrixWorld(true);
  load.updateMatrixWorld(true);
  const pt = new THREE.Vector3(), fwdDir = new THREE.Vector3(0, 0, 1);
  let clearance = Infinity;
  load.traverse(m => {
    if (!m.isMesh) return;
    const P = m.geometry.attributes.position;
    for (let i = 0; i < P.count; i += 3) {
      pt.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
      caster.set(new THREE.Vector3(pt.x, pt.y, -1.2), fwdDir);
      const hit = caster.intersectObject(unifiedDress.mesh, false)[0];
      if (hit) clearance = Math.min(clearance, hit.point.z - pt.z);
    }
  });
  if (Number.isFinite(clearance)) load.position.z += clearance - 0.002;

  // 5. LEATHER SHOULDER HARNESS + FRONT CHEST CLASP (HELD/WORN — taut on chest, smooth through fist into clasp above belt!)
  const straps = [-1, 1].map(() => {
    const m = M(new THREE.BufferGeometry(), leatherM, body);
    m.name = 'Basket harness';
    return m;
  });
  const clasp = M(new THREE.TorusGeometry(0.023, 0.0055, 12, 32), leatherM, body);
  clasp.name = 'Harness front clasp';

  let lastGripKey = '';
  function fitHarness() {
    body.updateWorldMatrix(true, true);
    const [gx, gy] = poleAt(0.0128);
    // Right hand is s = -1 -> pole sits at (+gx, gy, z) in hand.g local space
    const gripPt = z => body.worldToLocal(armR.hand.g.localToWorld(new THREE.Vector3(gx, gy, z)));
    const gripMid = gripPt(0);
    const gripEnds = [gripPt(-0.048), gripPt(0.056)].sort((a, b) => a.y - b.y);
    const gKey = `${gripEnds[0].x.toFixed(3)},${gripEnds[0].y.toFixed(3)},${gripEnds[1].y.toFixed(3)}`;
    if (gKey === lastGripKey) return;
    lastGripKey = gKey;

    const gripAxis = gripEnds[1].clone().sub(gripEnds[0]).normalize();
    const blockers = [unifiedDress.mesh, sashRing, collar, neck];
    const wPos = new THREE.Vector3(), dir = new THREE.Vector3(), from = new THREE.Vector3();

    const keepOutside = (point, margin) => {
      const cz = menderCenterZ(point.y);
      dir.set(point.x, 0, point.z - cz).normalize();
      from.set(0, point.y, cz).addScaledVector(dir, 0.85);
      body.localToWorld(from);
      body.localToWorld(wPos.copy(point));
      caster.set(from, dir.clone().transformDirection(body.matrixWorld).negate());
      const hit = caster.intersectObjects(blockers, false)[0];
      if (hit) {
        const dist = wPos.clone().sub(from).dot(caster.ray.direction);
        wPos.addScaledVector(caster.ray.direction, -Math.max(0, dist - hit.distance + margin));
        point.copy(body.worldToLocal(wPos));
      }
    };

    const claspY = 0.725; // cleanly ABOVE waist sash (y = 0.65)
    const claspZ = menderCenterZ(claspY) + dressR(claspY) * 0.92 + 0.008;

    for (const [idx, s] of [-1, 1].entries()) {
      const sx = s * 0.118;
      const shY = 1.012;
      const cz = menderCenterZ(shY);
      const backAnchor = new THREE.Vector3(s * 0.11, load.position.y + 0.32, load.position.z + 0.21);
      const shoulderRoute = [
        backAnchor,
        new THREE.Vector3(sx, shY - 0.04, cz - 0.13),
        new THREE.Vector3(sx, shY + 0.008, cz - 0.01),
        new THREE.Vector3(sx, shY - 0.06, cz + 0.105),
      ];
      const claspEdge = new THREE.Vector3(s * 0.020, claspY, claspZ);
      let route;
      if (idx === 0) {
        // Right-side (-x) strap flows cleanly from shoulder -> through closed right fist -> directly into clasp (ZERO V-kink!)
        route = new THREE.CurvePath();
        route.add(new THREE.CatmullRomCurve3([...shoulderRoute, gripEnds[1].clone().addScaledVector(gripAxis, 0.014), gripEnds[1]]));
        route.add(new THREE.LineCurve3(gripEnds[1], gripEnds[0]));
        route.add(new THREE.CatmullRomCurve3([gripEnds[0], claspEdge]));
      } else {
        // Left-side (+x) strap hugs the calm purple chest cleanly down to the clasp
        const midChestY = 0.85;
        const midChest = new THREE.Vector3(0.072, midChestY, menderCenterZ(midChestY) + dressR(midChestY) * 0.92 + 0.004);
        route = new THREE.CatmullRomCurve3([...shoulderRoute, midChest, claspEdge]);
      }

      const pts = route.getSpacedPoints(88);
      for (const p of pts) keepOutside(p, 0.004);
      if (idx === 1) {
        clasp.position.copy(pts.at(-1));
        clasp.position.x = 0;
        keepOutside(clasp.position, 0.009);
      }

      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 88, 0.016, 12, false);
      const vAttr = geo.attributes.position;
      const ax = new THREE.Vector3(), p = new THREE.Vector3(), outv = new THREE.Vector3(), tan = new THREE.Vector3();
      for (let r = 0; r <= 88; r++) {
        const u = r / 88;
        curve.getPointAt(u, ax);
        curve.getTangentAt(u, tan);
        const over = sm(ax.y, 0.92, 1.02);
        outv.set(ax.x, over * 0.35, (ax.z - menderCenterZ(ax.y)) * (1 - 0.72 * over));
        outv.addScaledVector(tan, -outv.dot(tan)).normalize();
        const rad = idx === 0
          ? 0.0085 + 0.0075 * sm(ax.distanceTo(gripMid), 0.042, 0.095)
          : 0.0155;
        for (let c = 0; c <= 12; c++) {
          const vi = r * 13 + c;
          p.fromBufferAttribute(vAttr, vi).sub(ax).multiplyScalar(rad / 0.016);
          if (rad > 0.010) p.addScaledVector(outv, -p.dot(outv) * (1 - 0.0038 / rad));
          p.add(ax);
          keepOutside(p, 0.002);
          vAttr.setXYZ(vi, p.x, p.y, p.z);
        }
      }
      geo.computeVertexNormals();
      if (straps[idx].geometry) straps[idx].geometry.dispose();
      straps[idx].geometry = geo;
    }
  }
  fitHarness();

  // 6. GENUINE KIT SANDAL FEET ON y = 0
  const footL = sandalFoot(skinHex, { side: 1, leg: 0.28, sole: '#543a28', strap: '#6a4a34', sandal: true });
  footL.scale.setScalar(0.92); footL.position.set(0.102, 0, 0.018); root.add(footL);
  const footR = sandalFoot(skinHex, { side: -1, leg: 0.28, sole: '#543a28', strap: '#6a4a34', sandal: true });
  footR.scale.setScalar(0.92); footR.position.set(-0.102, 0, -0.012); root.add(footR);

  function updateRobe() {
    unifiedDress.rebuild();
    fitHarness();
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
    head.rotation.set(0.05 + nod, turn, -0.04 + tilt);
  }

  function setBody({ lean = 0.02, sway = 0, twist = 0, bob = 0, shift = 0 } = {}) {
    body.rotation.set(lean, twist, sway);
    body.position.set(shift, bob, 0);
  }

  function stride(dist, amt = 1, S = 0.62) {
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
    const sw = Math.cos(w) * 0.22 * amt;
    return {
      bob, sway: 0, shift: Math.sin(w) * 0.018 * amt, twist: Math.cos(w) * 0.05 * amt, swing: sw,
      armL: { fwd: baseL.fwd - sw, out: baseL.out, bend: baseL.bend + Math.max(0, -sw) * 0.2 },
      armR: { ...baseR },
    };
  }

  return { root, head, body, setFace: faceRig.setFace, setArm, setHead, setBody, stride, updateRobe };
}

export function build(who, env) {
  if (who !== 'basketmender') throw new Error(`Unknown antigravity_mender character: ${who}`);
  return buildBasketMender(env);
}
