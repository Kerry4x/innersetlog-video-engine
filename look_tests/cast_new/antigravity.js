// look_tests/cast_new/antigravity.js — Six original clay characters built from an empty page (zero buildCharacter calls)
// Top 3 finished all the way (full 360° sculpt, 5 acting faces, articulated arms, walking stride):
//   1. miriam    — First mother before Solomon (1 Kings 3): tall, slender teardrop silhouette (1.76 m), oval/diamond
//                  skull, straight delicate nose, almond-set eyes, side-parted hair + draped linen shawl.
//   2. tamar     — Second mother before Solomon (same street, same age, unmistakably different person): shorter,
//                  warm sturdy pear silhouette (1.58 m), wide round-cheeked skull, short button nose, coiled low bun.
//   3. boaz_old  — The very old man: stooped question-mark posture (1.60 m), rectangular weathered skull,
//                  prominent hooked nose, low-set ears, massive integrated drop-beard, hooded wool mantle.
// Additional 3 proposals (distinct silhouettes & proportions):
//   4. gideon_wide — Door-wide blacksmith/porter (1.84 m): broad trapezoid torso, lantern jaw, snub nose, thick legs.
//   5. naomi_child — Small street child (1.18 m): oversized round head, tufted curls, huge curious eyes.
//   6. ezra_reed   — Tall reed-thin scribe (1.92 m): small narrow skull, aquiline nose, twin side-tufts.
//
// Format: export const WHO, export function build(who, { THREE, clay, M, lathe })

export const WHO = ['miriam', 'tamar', 'boaz_old', 'gideon_wide', 'naomi_child', 'ezra_reed'];

function mat(clay, hex, extra = {}) {
  return clay(hex, { roughness: 0.88, clearcoat: 0, sheen: 0, bumpScale: 0.45, ...extra });
}

function makeClayTube(THREE, M, rTop, rBot, len, material, parent, segs = 22) {
  const g = new THREE.Group();
  parent.add(g);
  const cyl = M(new THREE.CylinderGeometry(rTop, rBot, len, segs, 1), material, g);
  cyl.position.y = -len / 2;
  M(new THREE.SphereGeometry(rTop * 1.02, segs, 14), material, g);
  const botCap = M(new THREE.SphereGeometry(rBot * 1.02, segs, 14), material, g);
  botCap.position.y = -len;
  return g;
}

function makeClayHand(THREE, M, scale, skinMat, parent, sideSign) {
  const g = new THREE.Group();
  parent.add(g);
  const palm = M(new THREE.SphereGeometry(0.044 * scale, 18, 14), skinMat, g);
  palm.scale.set(0.88, 1.18, 0.56);
  palm.position.set(0, -0.042 * scale, 0.008 * scale);
  const thumb = M(new THREE.CapsuleGeometry(0.015 * scale, 0.026 * scale, 8, 12), skinMat, g);
  thumb.position.set(-sideSign * 0.030 * scale, -0.032 * scale, 0.018 * scale);
  thumb.rotation.set(0.32, 0, sideSign * 0.48);
  return g;
}

function makeArticulatedArm(THREE, M, cfg, parent, sideSign) {
  const { sx, sy, sz, upperLen, foreLen, rSh, rEl, rWr, sleeveMat, skinMat, cuffHex, handScale = 1.0, clay } = cfg;
  const sh = new THREE.Group();
  sh.position.set(sideSign * sx, sy, sz);
  parent.add(sh);

  // Soft shoulder cap blending cleanly into torso (no pinned-on step!)
  const cap = M(new THREE.SphereGeometry(rSh * 1.24, 18, 14), sleeveMat, sh);
  cap.scale.set(1.05, 0.92, 0.98);
  cap.position.set(-sideSign * rSh * 0.35, 0.004, 0);

  makeClayTube(THREE, M, rSh, rEl, upperLen, sleeveMat, sh, 20);

  const el = new THREE.Group();
  el.position.set(0, -upperLen, 0);
  sh.add(el);

  const foreMat = cfg.bareForearm ? skinMat : sleeveMat;
  makeClayTube(THREE, M, rEl * 0.96, rWr, foreLen, foreMat, el, 20);

  if (cuffHex) {
    const cuff = M(new THREE.TorusGeometry(rWr * 1.02, rWr * 0.24, 12, 22), mat(clay, cuffHex), el);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -foreLen * 0.88;
  }

  const wr = new THREE.Group();
  wr.position.set(0, -foreLen, 0);
  el.add(wr);
  M(new THREE.SphereGeometry(rWr * 0.90, 14, 12), skinMat, wr);
  makeClayHand(THREE, M, handScale, skinMat, wr, sideSign);

  return { sh, el, wr, sideSign };
}

function makeClayFoot(THREE, M, clay, skinHex, sandalHex, scale = 1.0, legHeight = 0.16) {
  const g = new THREE.Group();
  const sole = M(new THREE.BoxGeometry(0.088 * scale, 0.022 * scale, 0.19 * scale), mat(clay, sandalHex), g);
  sole.position.set(0, 0.011 * scale, 0.03 * scale);
  const instep = M(new THREE.SphereGeometry(0.044 * scale, 18, 14), mat(clay, skinHex), g);
  instep.scale.set(0.95, 0.72, 1.85);
  instep.position.set(0, 0.038 * scale, 0.032 * scale);
  const ankle = M(new THREE.CylinderGeometry(0.036 * scale, 0.033 * scale, legHeight * scale, 16), mat(clay, skinHex), g);
  ankle.position.set(0, (0.03 + legHeight * 0.5) * scale, -0.01 * scale);
  const strap = M(new THREE.TorusGeometry(0.043 * scale, 0.008 * scale, 10, 18, Math.PI), mat(clay, sandalHex), g);
  strap.position.set(0, 0.032 * scale, 0.052 * scale);
  return g;
}

// Expressive clay face rig: embedded eyeballs, smooth curved lids, flush brow capsules,
// and 3-segment curved clay lips (so smiles, sadness, and fear read cleanly from front & 3/4!).
function buildFaceRig(THREE, clay, M, head, spec) {
  const {
    skinHex, browHex, lipHex,
    eyeX, eyeY, eyeZ, eyeR, eyeSquashY = 1.0, eyeTiltZ = 0,
    browY, browZ, browW, browThick,
    mouthY, mouthZ, mouthW,
    beardSide = null,
  } = spec;

  const skinM = mat(clay, skinHex);
  const whiteM = clay('#f5efe3', { roughness: 0.42, clearcoat: 0, sheen: 0, bumpScale: 0 });
  const pupilM = clay('#141210', { roughness: 0.25, clearcoat: 0, sheen: 0, bumpScale: 0 });
  const browM = mat(clay, browHex);
  const lipM = mat(clay, lipHex || skinHex);
  const darkM = clay('#2c1614', { roughness: 0.95, bumpScale: 0 });

  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.position.set(s * eyeX, eyeY, eyeZ);
    g.rotation.z = s * eyeTiltZ;
    head.add(g);

    const ball = M(new THREE.SphereGeometry(eyeR, 24, 18), whiteM, g);
    ball.scale.set(1.0, eyeSquashY, 0.88);

    const aim = new THREE.Group();
    g.add(aim);
    const pupil = M(new THREE.SphereGeometry(eyeR * 0.36, 18, 14), pupilM, aim);
    pupil.scale.set(1.0, 1.0, 0.45);
    pupil.position.z = eyeR * 0.84;

    const topPivot = new THREE.Group();
    g.add(topPivot);
    const topLid = M(
      new THREE.SphereGeometry(eyeR * 1.11, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      skinM,
      topPivot
    );
    topLid.scale.set(1.04, eyeSquashY * 1.03, 0.96);

    const botPivot = new THREE.Group();
    g.add(botPivot);
    const botLid = M(
      new THREE.SphereGeometry(eyeR * 1.09, 24, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38),
      skinM,
      botPivot
    );
    botLid.scale.set(1.04, eyeSquashY * 1.02, 0.95);

    return { g, aim, topPivot, botPivot, s };
  });

  const brows = [-1, 1].map(s => {
    const p = new THREE.Group();
    p.position.set(s * eyeX * 1.02, browY, browZ);
    head.add(p);
    const bar = M(new THREE.CapsuleGeometry(browThick, browW, 8, 16), browM, p);
    bar.rotation.z = Math.PI / 2;
    bar.scale.set(1.0, 1.0, 0.72);
    return { p, s, y0: browY };
  });

  // Mouth with articulated center + left/right lip corners for clear sad/smug/afraid expressions
  const mouthG = new THREE.Group();
  mouthG.position.set(0, mouthY, mouthZ);
  head.add(mouthG);

  const cavity = M(new THREE.SphereGeometry(mouthW * 0.46, 18, 14), darkM, mouthG);
  cavity.scale.set(1.15, 0.16, 0.45);
  cavity.position.z = -0.004;

  const lipCenter = M(new THREE.CapsuleGeometry(0.011, mouthW * 0.42, 8, 14), lipM, mouthG);
  lipCenter.rotation.z = Math.PI / 2;
  lipCenter.position.set(0, 0.004, 0.005);

  const lipLower = M(new THREE.CapsuleGeometry(0.012, mouthW * 0.48, 8, 14), lipM, mouthG);
  lipLower.rotation.z = Math.PI / 2;
  lipLower.position.set(0, -0.008, 0.003);

  const corners = [-1, 1].map(s => {
    const c = M(new THREE.CapsuleGeometry(0.0095, mouthW * 0.28, 8, 12), lipM, mouthG);
    c.rotation.z = Math.PI / 2;
    c.position.set(s * mouthW * 0.34, 0.0, 0.001);
    return { c, s };
  });

  function setFace({ look = [0, 0], lid = 0, raise = 0, sad = 0, angry = 0, joy = 0, open = 0 } = {}) {
    const lx = Math.max(-1, Math.min(1, look[0] || 0));
    const ly = Math.max(-1, Math.min(1, look[1] || 0));

    eyes.forEach(({ aim, topPivot, botPivot, s }) => {
      aim.rotation.y = lx * 0.40;
      aim.rotation.x = -ly * 0.28;
      const topClose = -0.52 + lid * 0.82 - raise * 0.18 + sad * 0.16 + angry * 0.24;
      topPivot.rotation.x = Math.max(-0.88, Math.min(0.45, topClose));
      topPivot.rotation.z = s * (sad * 0.28 - angry * 0.30);
      botPivot.rotation.x = -(joy * 0.10 + angry * 0.08);
    });

    brows.forEach(({ p, s, y0 }) => {
      const lift = raise * 0.024 + sad * 0.012 - angry * 0.016 + joy * 0.008;
      p.position.y = y0 + lift;
      p.position.z = browZ - Math.abs(lift) * 0.35;
      p.rotation.z = s * (-sad * 0.36 + angry * 0.38 - joy * 0.06);
    });

    const o = Math.max(0, Math.min(1, open));
    if (!beardSide) {
      cavity.scale.y = 0.12 + o * 0.95;
      cavity.scale.x = 1.05 - o * 0.20 + joy * 0.20;
      cavity.position.z = -0.004 + o * 0.008;
      lipCenter.position.y = 0.005 + o * 0.014;
      lipLower.position.y = -0.008 - o * 0.024 - sad * 0.005;
      const curve = joy * 0.016 - sad * 0.014 - angry * 0.008;
      corners.forEach(({ c, s }) => {
        c.position.y = curve * (1 - o * 0.5);
        c.rotation.z = Math.PI / 2 + s * (joy * 0.48 - sad * 0.45 - angry * 0.28);
      });
    } else {
      cavity.scale.y = 0.12 + o * 1.15;
      cavity.scale.x = 0.95 + o * 0.25;
      cavity.position.z = 0.016 + o * 0.014;
      lipCenter.visible = false;
      lipLower.visible = false;
      corners.forEach(({ c }) => { c.visible = false; });
      beardSide.forEach(({ g, s, y0 }) => {
        g.rotation.z = s * (0.30 * joy - 0.16 * sad - 0.14 * angry);
        g.position.y = y0 + 0.007 * joy + 0.010 * o;
      });
    }
  }

  setFace({});
  return { setFace, eyes, brows, mouthG };
}

function attachControls(root, body, head, armL, armR, footL, footR, faceRig, defaults = {}) {
  const baseBodyY = body.position.y;
  const baseLean = defaults.lean || 0;
  const baseL = defaults.armL || { fwd: 0.10, out: 0.14, bend: 0.32 };
  const baseR = defaults.armR || { fwd: 0.10, out: 0.14, bend: 0.32 };

  function setArm(side, pose = {}) {
    const a = side === 'L' ? armL : armR;
    if (!a) return;
    const d = side === 'L' ? baseL : baseR;
    a.sh.rotation.set(-(pose.fwd ?? d.fwd), 0, a.sideSign * (pose.out ?? d.out));
    a.el.rotation.set(-(pose.bend ?? d.bend), 0, 0);
  }
  setArm('L', baseL);
  setArm('R', baseR);

  function setHead({ nod = 0, turn = 0, tilt = 0 } = {}) { head.rotation.set(nod, turn, tilt); }
  function setBody({ lean = baseLean, sway = 0, twist = 0, bob = 0 } = {}) {
    body.rotation.set(lean, twist, sway);
    body.position.y = baseBodyY + bob;
  }

  function stride(dist, amt = 1, S = 0.72) {
    const ph = ((dist / S) % 1 + 1) % 1;
    const w = ph * Math.PI * 2;
    const A = S * 0.22;
    const moveFoot = (f, p) => {
      if (!f) return;
      if (p < 0.5) {
        const s = p * 2;
        f.position.z = A * (1 - 2 * s) * amt;
        f.position.y = 0;
        f.rotation.x = s < 0.18 ? -0.18 * (1 - s / 0.18) * amt : s > 0.78 ? 0.22 * ((s - 0.78) / 0.22) * amt : 0;
      } else {
        const k = (p - 0.5) * 2;
        const sm = k * k * (3 - 2 * k);
        f.position.z = (-A + 2 * A * sm) * amt;
        f.position.y = 0.042 * Math.sin(Math.PI * k) * amt;
        f.rotation.x = (0.22 * (1 - sm) - 0.18 * sm) * amt;
      }
    };
    moveFoot(footL, ph);
    moveFoot(footR, (ph + 0.5) % 1);
    const half = (ph * 2) % 1;
    const bob = (half < 0.25 ? -0.020 * (half / 0.25) : -0.020 + 0.032 * Math.sin(((half - 0.25) / 0.75) * Math.PI)) * amt;
    return { bob, sway: 0, twist: Math.cos(w) * 0.06 * amt, swing: Math.cos(w) * 0.34 * amt };
  }

  return { root, head, body, setFace: faceRig.setFace, setArm, setHead, setBody, stride };
}

// =========================================================================
// 1. MIRIAM — First mother before Solomon (TOP 3 FINISHED)
// =========================================================================
function buildMiriam({ THREE, clay, M, lathe }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#c58760', hairHex = '#231712', robeHex = '#6c7c68', shawlHex = '#cfc2a6', trimHex = '#8d6448';
  const skinM = mat(clay, skinHex), robeM = mat(clay, robeHex), shawlM = mat(clay, shawlHex), hairM = mat(clay, hairHex);

  const gown = M(lathe([
    [0.215, 0.08], [0.225, 0.24], [0.20, 0.48], [0.165, 0.74],
    [0.148, 0.89], [0.168, 1.04], [0.155, 1.15], [0.068, 1.20]
  ], 36), robeM, body);
  gown.scale.set(1.0, 1.0, 0.84);

  const sash = M(new THREE.TorusGeometry(0.150, 0.024, 14, 32), mat(clay, trimHex), body);
  sash.rotation.x = Math.PI / 2; sash.scale.set(1.0, 0.86, 1.0); sash.position.y = 0.88;

  // Continuous draped shawl wrapping shoulders & flowing flush down upper back (no separate backpack lump!)
  const shawl = M(lathe([
    [0.172, 0.86], [0.185, 0.98], [0.194, 1.06], [0.172, 1.15], [0.078, 1.21]
  ], 36), shawlM, body);
  shawl.scale.set(1.03, 1.0, 0.90);
  shawl.position.z = -0.012;

  const neck = M(new THREE.CylinderGeometry(0.058, 0.068, 0.12, 20), skinM, body);
  neck.position.y = 1.22;

  head.position.y = 1.24;
  head.scale.setScalar(1.16); // matches show clay head proportion while keeping slender diamond skull!

  const skull = M(lathe([
    [0.001, 0.00], [0.074, 0.03], [0.125, 0.11], [0.150, 0.21],
    [0.154, 0.30], [0.140, 0.39], [0.102, 0.45], [0.001, 0.475]
  ], 36), skinM, head);
  skull.scale.set(0.95, 1.0, 1.02);

  // Delicate straight-bridged clay nose
  const noseBridge = M(new THREE.CapsuleGeometry(0.016, 0.054, 8, 14), skinM, head);
  noseBridge.position.set(0, 0.205, 0.155);
  noseBridge.rotation.x = -0.20;
  const noseTip = M(new THREE.SphereGeometry(0.019, 16, 14), skinM, head);
  noseTip.scale.set(1.05, 0.82, 0.92);
  noseTip.position.set(0, 0.178, 0.166);

  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.026, 16, 14), skinM, head);
    ear.scale.set(0.55, 1.15, 0.80);
    ear.position.set(s * 0.144, 0.212, -0.006);
  }

  // Full smooth clay hair dome shifted slightly back & up: 100% crown coverage, ZERO bald spot, ZERO eye overlap!
  const hairDome = M(new THREE.SphereGeometry(0.168, 32, 24), hairM, head);
  hairDome.scale.set(1.02, 1.12, 1.07);
  hairDome.position.set(0, 0.322, -0.026);

  // Soft side-parted hair curtain framing cheeks smoothly from temples down to nape
  for (const s of [-1, 1]) {
    const sideLock = M(new THREE.SphereGeometry(0.072, 20, 16), hairM, head);
    sideLock.scale.set(0.72, 1.85, 1.15);
    sideLock.position.set(s * 0.125, 0.22, -0.048);
  }
  const hairFall = M(new THREE.SphereGeometry(0.132, 24, 18), hairM, head);
  hairFall.scale.set(0.98, 1.38, 0.72);
  hairFall.position.set(0, 0.145, -0.115);

  // Soft linen scarf band seated cleanly over the hair crown
  const scarfBand = M(new THREE.TorusGeometry(0.152, 0.024, 14, 30), shawlM, head);
  scarfBand.position.set(0, 0.345, -0.036);
  scarfBand.rotation.x = Math.PI / 2 - 0.42;
  scarfBand.scale.set(1.02, 1.05, 1.0);

  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#9d5748',
    eyeX: 0.056, eyeY: 0.244, eyeZ: 0.134, eyeR: 0.035, eyeSquashY: 0.88, eyeTiltZ: 0.09,
    browY: 0.292, browZ: 0.144, browW: 0.046, browThick: 0.0085,
    mouthY: 0.110, mouthZ: 0.136, mouthW: 0.048,
  });

  const armCfg = { sx: 0.162, sy: 1.09, sz: 0.005, upperLen: 0.26, foreLen: 0.24, rSh: 0.045, rEl: 0.037, rWr: 0.030, sleeveMat: robeM, skinMat: skinM, cuffHex: shawlHex, handScale: 0.92, clay };
  const armL = makeArticulatedArm(THREE, M, armCfg, body, 1);
  const armR = makeArticulatedArm(THREE, M, armCfg, body, -1);

  const footL = makeClayFoot(THREE, M, clay, skinHex, '#6a4b34', 0.92); footL.position.set(0.082, 0, 0); root.add(footL);
  const footR = makeClayFoot(THREE, M, clay, skinHex, '#6a4b34', 0.92); footR.position.set(-0.082, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, {
    armL: { fwd: 0.14, out: 0.12, bend: 0.36 },
    armR: { fwd: 0.14, out: 0.12, bend: 0.36 },
  });
}

// =========================================================================
// 2. TAMAR — Second mother before Solomon (TOP 3 FINISHED)
// =========================================================================
function buildTamar({ THREE, clay, M, lathe }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#9a5d3b', hairHex = '#1b130f', dressHex = '#9d5a42', apronHex = '#c89b62', bandHex = '#53686c';
  const skinM = mat(clay, skinHex), dressM = mat(clay, dressHex), apronM = mat(clay, apronHex), hairM = mat(clay, hairHex);

  const dress = M(lathe([
    [0.25, 0.08], [0.27, 0.24], [0.24, 0.48], [0.195, 0.70],
    [0.185, 0.84], [0.192, 0.96], [0.150, 1.03], [0.068, 1.06]
  ], 36), dressM, body);
  dress.scale.set(1.04, 1.0, 0.92);

  const bodice = M(lathe([
    [0.20, 0.72], [0.195, 0.85], [0.198, 0.96], [0.154, 1.03], [0.072, 1.06]
  ], 32), apronM, body);
  bodice.scale.set(1.06, 1.0, 0.94);

  const belt = M(new THREE.TorusGeometry(0.194, 0.025, 14, 32), mat(clay, bandHex), body);
  belt.rotation.x = Math.PI / 2; belt.scale.set(1.04, 0.93, 1.0); belt.position.y = 0.74;

  const neck = M(new THREE.CylinderGeometry(0.062, 0.074, 0.10, 20), skinM, body);
  neck.position.y = 1.07;

  head.position.y = 1.09;
  head.scale.setScalar(1.16);

  // Full warm round-cheeked skull (natural fullness built right into the lathe, ZERO stuck-on cheek balls!)
  const skull = M(lathe([
    [0.001, 0.00], [0.102, 0.03], [0.164, 0.11], [0.178, 0.19],
    [0.166, 0.29], [0.146, 0.37], [0.105, 0.43], [0.001, 0.45]
  ], 36), skinM, head);
  skull.scale.set(1.04, 1.0, 0.98);

  const nose = M(new THREE.SphereGeometry(0.026, 18, 14), skinM, head);
  nose.scale.set(1.18, 0.88, 1.02);
  nose.position.set(0, 0.184, 0.168);

  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.028, 16, 14), skinM, head);
    ear.scale.set(0.58, 1.05, 0.82);
    ear.position.set(s * 0.172, 0.196, -0.008);
  }

  // Full curly clay hair dome covering 100% of crown & back (ZERO bald patch, ZERO eye mask!)
  const hairDome = M(new THREE.SphereGeometry(0.180, 32, 24), hairM, head);
  hairDome.scale.set(1.06, 1.05, 1.06);
  hairDome.position.set(0, 0.298, -0.030);

  // Soft rounded forehead curls sitting cleanly ABOVE brows
  for (const [x, y, z, r] of [[-0.088, 0.345, 0.095, 0.050], [0, 0.362, 0.105, 0.052], [0.088, 0.345, 0.095, 0.050]]) {
    const puff = M(new THREE.SphereGeometry(r, 16, 14), hairM, head);
    puff.scale.set(1.15, 0.82, 0.82);
    puff.position.set(x, y, z);
  }
  // Big low coiled bun firmly embedded at back of head
  const bun = M(new THREE.SphereGeometry(0.118, 24, 18), hairM, head);
  bun.scale.set(1.12, 0.96, 0.95);
  bun.position.set(0, 0.175, -0.185);

  // Thick teal-slate headband hugging hair dome cleanly
  const headband = M(new THREE.TorusGeometry(0.174, 0.024, 14, 30), mat(clay, bandHex), head);
  headband.position.set(0, 0.302, -0.036);
  headband.rotation.x = Math.PI / 2 - 0.56;
  headband.scale.set(1.05, 1.02, 1.0);

  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#7d4034',
    eyeX: 0.054, eyeY: 0.232, eyeZ: 0.142, eyeR: 0.040, eyeSquashY: 1.0, eyeTiltZ: -0.02,
    browY: 0.286, browZ: 0.150, browW: 0.046, browThick: 0.0095,
    mouthY: 0.104, mouthZ: 0.150, mouthW: 0.054,
  });

  const armCfg = { sx: 0.188, sy: 0.96, sz: 0.01, upperLen: 0.23, foreLen: 0.21, rSh: 0.052, rEl: 0.042, rWr: 0.034, sleeveMat: dressM, skinMat: skinM, cuffHex: apronHex, handScale: 0.94, clay };
  const armL = makeArticulatedArm(THREE, M, armCfg, body, 1);
  const armR = makeArticulatedArm(THREE, M, armCfg, body, -1);

  const footL = makeClayFoot(THREE, M, clay, skinHex, '#5c3c28', 0.92); footL.position.set(0.092, 0, 0); root.add(footL);
  const footR = makeClayFoot(THREE, M, clay, skinHex, '#5c3c28', 0.92); footR.position.set(-0.092, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, {
    armL: { fwd: 0.12, out: 0.15, bend: 0.34 },
    armR: { fwd: 0.12, out: 0.15, bend: 0.34 },
  });
}

// =========================================================================
// 3. BOAZ_OLD — The Very Old Man ("bent like a question mark" — TOP 3 FINISHED)
// =========================================================================
function buildBoazOld({ THREE, clay, M, lathe }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#b67a56', beardHex = '#ddd6c8', robeHex = '#6c5c4a', cloakHex = '#8d7a5f', trimHex = '#483b2e';
  const skinM = mat(clay, skinHex), robeM = mat(clay, robeHex), cloakM = mat(clay, cloakHex), beardM = mat(clay, beardHex);

  const lowerRobe = M(lathe([
    [0.24, 0.08], [0.25, 0.24], [0.22, 0.48], [0.195, 0.70], [0.185, 0.86]
  ], 32), robeM, body);
  lowerRobe.scale.set(1.0, 1.0, 0.92);

  // Smooth hunched upper mantle flowing naturally out of the lower robe (no separate ball lump!)
  const upperTorso = M(lathe([
    [0.195, 0.68], [0.215, 0.84], [0.218, 0.98], [0.185, 1.08], [0.105, 1.13]
  ], 32), cloakM, body);
  upperTorso.scale.set(1.04, 1.0, 1.08);
  upperTorso.rotation.x = 0.24;
  upperTorso.position.set(0, 0.02, -0.18);

  const collar = M(new THREE.TorusGeometry(0.152, 0.044, 14, 28), cloakM, body);
  collar.rotation.x = Math.PI / 2 + 0.28;
  collar.position.set(0, 1.05, 0.06);

  const belt = M(new THREE.TorusGeometry(0.196, 0.022, 12, 28), mat(clay, trimHex), body);
  belt.rotation.x = Math.PI / 2; belt.scale.set(1.0, 0.92, 1.0); belt.position.y = 0.68;

  const neck = M(new THREE.CylinderGeometry(0.068, 0.078, 0.11, 18), skinM, body);
  neck.position.set(0, 1.09, 0.105);
  neck.rotation.x = 0.34;

  head.position.set(0, 1.11, 0.14);
  head.scale.setScalar(1.12);

  // Tall blocky rectangular weathered clay skull
  const skull = M(lathe([
    [0.001, 0.00], [0.115, 0.04], [0.145, 0.12], [0.148, 0.24],
    [0.152, 0.34], [0.142, 0.41], [0.108, 0.45], [0.001, 0.47]
  ], 32), skinM, head);
  skull.scale.set(0.96, 1.0, 1.06);

  // Prominent curved/hooked clay nose
  const noseUpper = M(new THREE.CapsuleGeometry(0.024, 0.062, 10, 16), skinM, head);
  noseUpper.position.set(0, 0.222, 0.174);
  noseUpper.rotation.x = -0.34;
  const noseHook = M(new THREE.SphereGeometry(0.034, 18, 16), skinM, head);
  noseHook.scale.set(0.92, 1.05, 1.24);
  noseHook.position.set(0, 0.178, 0.196);

  // Large low-set rounded clay ears
  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.042, 18, 14), skinM, head);
    ear.scale.set(0.55, 1.26, 0.85);
    ear.position.set(s * 0.152, 0.188, -0.012);
    ear.rotation.z = -s * 0.12;
  }

  // Organic sculpted clay hair tufts around sides & occiput (replaces rigid donut ring!)
  for (const [x, y, z, rx, ry, rz] of [
    [-0.142, 0.265, -0.025, 0.038, 0.048, 0.056],
    [ 0.142, 0.265, -0.025, 0.038, 0.048, 0.056],
    [-0.115, 0.255, -0.105, 0.052, 0.054, 0.052],
    [ 0.115, 0.255, -0.105, 0.052, 0.054, 0.052],
    [ 0.000, 0.248, -0.145, 0.088, 0.058, 0.052],
  ]) {
    const t = M(new THREE.SphereGeometry(1, 16, 14), beardM, head);
    t.scale.set(rx, ry, rz);
    t.position.set(x, y, z);
  }

  // Massive integrated drop-beard merged directly into lower jaw
  const beardMain = M(lathe([
    [0.001, -0.22], [0.065, -0.17], [0.115, -0.08], [0.146, 0.02],
    [0.154, 0.11], [0.140, 0.16], [0.001, 0.16]
  ], 32), beardM, head);
  beardMain.scale.set(0.98, 1.0, 0.96);
  beardMain.position.set(0, 0.01, 0.035);

  const beardSide = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.position.set(s * 0.044, 0.132, 0.156);
    head.add(g);
    const st = M(new THREE.CapsuleGeometry(0.021, 0.054, 8, 14), beardM, g);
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

  const armCfg = { sx: 0.195, sy: 0.94, sz: 0.055, upperLen: 0.26, foreLen: 0.24, rSh: 0.052, rEl: 0.042, rWr: 0.034, sleeveMat: cloakM, skinMat: skinM, cuffHex: trimHex, handScale: 0.96, clay };
  const armL = makeArticulatedArm(THREE, M, armCfg, body, 1);
  const armR = makeArticulatedArm(THREE, M, armCfg, body, -1);

  const footL = makeClayFoot(THREE, M, clay, skinHex, '#4a3626', 0.96); footL.position.set(0.095, 0, 0.02); root.add(footL);
  const footR = makeClayFoot(THREE, M, clay, skinHex, '#4a3626', 0.96); footR.position.set(-0.095, 0, 0.02); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, {
    lean: 0.05,
    armL: { fwd: 0.20, out: 0.12, bend: 0.52 },
    armR: { fwd: 0.26, out: 0.12, bend: 0.62 },
  });
}

// =========================================================================
// 4. GIDEON_WIDE — Door-Wide Blacksmith / Porter (Proposal 4)
// =========================================================================
function buildGideonWide({ THREE, clay, M, lathe }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#9e5d38', hairHex = '#241811', tunicHex = '#8c7d65', apronHex = '#5d3e28';
  const skinM = mat(clay, skinHex), tunicM = mat(clay, tunicHex), apronM = mat(clay, apronHex), hairM = mat(clay, hairHex);

  const torso = M(lathe([
    [0.24, 0.34], [0.25, 0.56], [0.27, 0.78], [0.33, 1.04], [0.34, 1.24], [0.28, 1.34], [0.11, 1.38]
  ], 32), tunicM, body);
  torso.scale.set(1.08, 1.0, 0.76);

  const apron = M(new THREE.BoxGeometry(0.42, 0.86, 0.06), apronM, body);
  apron.position.set(0, 0.78, 0.21);

  const neck = M(new THREE.CylinderGeometry(0.105, 0.12, 0.10, 20), skinM, body);
  neck.position.y = 1.40;

  head.position.y = 1.42;

  const skull = M(lathe([
    [0.001, 0.00], [0.145, 0.03], [0.175, 0.11], [0.172, 0.24],
    [0.165, 0.34], [0.142, 0.40], [0.001, 0.42]
  ], 32), skinM, head);
  skull.scale.set(1.04, 1.0, 0.96);

  const nose = M(new THREE.SphereGeometry(0.030, 16, 14), skinM, head);
  nose.scale.set(1.32, 0.80, 1.08);
  nose.position.set(0, 0.195, 0.172);

  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.024, 14, 12), skinM, head);
    ear.scale.set(0.55, 1.0, 0.8);
    ear.position.set(s * 0.176, 0.235, -0.01);
  }

  const hair = M(new THREE.CylinderGeometry(0.168, 0.176, 0.14, 24), hairM, head);
  hair.position.set(0, 0.36, -0.012);
  const hairTop = M(new THREE.SphereGeometry(0.168, 22, 14), hairM, head);
  hairTop.scale.set(1.0, 0.38, 0.96);
  hairTop.position.set(0, 0.42, -0.012);

  const jaw = M(new THREE.SphereGeometry(0.155, 22, 16), mat(clay, '#3a281e'), head);
  jaw.scale.set(1.06, 0.62, 0.88);
  jaw.position.set(0, 0.078, 0.032);

  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#733e2c',
    eyeX: 0.056, eyeY: 0.252, eyeZ: 0.145, eyeR: 0.034, eyeSquashY: 0.90,
    browY: 0.296, browZ: 0.158, browW: 0.062, browThick: 0.016,
    mouthY: 0.112, mouthZ: 0.156, mouthW: 0.062,
  });

  const armCfg = { sx: 0.34, sy: 1.24, sz: 0.0, upperLen: 0.30, foreLen: 0.28, rSh: 0.088, rEl: 0.072, rWr: 0.052, sleeveMat: tunicM, skinMat: skinM, bareForearm: true, cuffHex: apronHex, handScale: 1.25, clay };
  const armL = makeArticulatedArm(THREE, M, armCfg, body, 1);
  const armR = makeArticulatedArm(THREE, M, armCfg, body, -1);

  // Full legHeight = 0.36 so calves connect solidly into his tunic with ZERO air gap!
  const footL = makeClayFoot(THREE, M, clay, skinHex, '#4a301e', 1.15, 0.36); footL.position.set(0.145, 0, 0); root.add(footL);
  const footR = makeClayFoot(THREE, M, clay, skinHex, '#4a301e', 1.15, 0.36); footR.position.set(-0.145, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, {
    armL: { fwd: 0.08, out: 0.16, bend: 0.35 },
    armR: { fwd: 0.08, out: 0.16, bend: 0.35 },
  });
}

// =========================================================================
// 5. NAOMI_CHILD — Small Street Child (Proposal 5)
// =========================================================================
function buildNaomiChild({ THREE, clay, M, lathe }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#cc8e62', hairHex = '#382214', tunicHex = '#c9a65b', sashHex = '#7c4c3a';
  const skinM = mat(clay, skinHex), tunicM = mat(clay, tunicHex), hairM = mat(clay, hairHex);

  const tunic = M(lathe([
    [0.19, 0.22], [0.20, 0.34], [0.16, 0.54], [0.145, 0.68], [0.12, 0.74], [0.055, 0.77]
  ], 30), tunicM, body);
  tunic.scale.set(1.0, 1.0, 0.90);

  const sash = M(new THREE.TorusGeometry(0.156, 0.018, 12, 26), mat(clay, sashHex), body);
  sash.rotation.x = Math.PI / 2; sash.position.y = 0.52;

  const neck = M(new THREE.CylinderGeometry(0.048, 0.054, 0.07, 16), skinM, body);
  neck.position.y = 0.79;

  head.position.y = 0.81;

  const skull = M(new THREE.SphereGeometry(0.185, 30, 24), skinM, head);
  skull.scale.set(1.02, 1.04, 0.98);
  skull.position.y = 0.19;

  const nose = M(new THREE.SphereGeometry(0.020, 16, 14), skinM, head);
  nose.position.set(0, 0.168, 0.182);

  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.026, 14, 12), skinM, head);
    ear.scale.set(0.6, 1.05, 0.8);
    ear.position.set(s * 0.184, 0.18, -0.005);
  }

  const curlCap = M(new THREE.SphereGeometry(0.192, 24, 18), hairM, head);
  curlCap.position.set(0, 0.225, -0.045);
  for (const [x, y, z, r] of [
    [-0.11, 0.34, 0.06, 0.068], [0.0, 0.38, 0.04, 0.076], [0.11, 0.34, 0.06, 0.066],
    [-0.15, 0.27, -0.04, 0.068], [0.15, 0.27, -0.04, 0.068], [0.0, 0.32, -0.14, 0.088],
    [-0.09, 0.22, -0.15, 0.072], [0.09, 0.22, -0.15, 0.072]
  ]) {
    const c = M(new THREE.SphereGeometry(r, 16, 14), hairM, head);
    c.position.set(x, y, z);
  }

  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#a35648',
    eyeX: 0.064, eyeY: 0.202, eyeZ: 0.154, eyeR: 0.046, eyeSquashY: 1.02,
    browY: 0.264, browZ: 0.160, browW: 0.044, browThick: 0.0085,
    mouthY: 0.096, mouthZ: 0.158, mouthW: 0.046,
  });

  const armCfg = { sx: 0.145, sy: 0.68, sz: 0.0, upperLen: 0.16, foreLen: 0.15, rSh: 0.036, rEl: 0.030, rWr: 0.025, sleeveMat: tunicM, skinMat: skinM, bareForearm: true, handScale: 0.78, clay };
  const armL = makeArticulatedArm(THREE, M, armCfg, body, 1);
  const armR = makeArticulatedArm(THREE, M, armCfg, body, -1);

  const footL = makeClayFoot(THREE, M, clay, skinHex, '#6a4a32', 0.86, 0.24); footL.position.set(0.078, 0, 0); root.add(footL);
  const footR = makeClayFoot(THREE, M, clay, skinHex, '#6a4a32', 0.86, 0.24); footR.position.set(-0.078, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, {
    armL: { fwd: 0.14, out: 0.18, bend: 0.30 },
    armR: { fwd: 0.14, out: 0.18, bend: 0.30 },
  });
}

// =========================================================================
// 6. EZRA_REED — Tall Thin Scribe (Proposal 6)
// =========================================================================
function buildEzraReed({ THREE, clay, M, lathe }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);

  const skinHex = '#d19b72', hairHex = '#6e655c', robeHex = '#4b5563', sashHex = '#b59d78';
  const skinM = mat(clay, skinHex), robeM = mat(clay, robeHex), hairM = mat(clay, hairHex);

  const robe = M(lathe([
    [0.165, 0.09], [0.165, 0.35], [0.145, 0.75], [0.13, 1.10], [0.148, 1.32], [0.125, 1.42], [0.052, 1.46]
  ], 30), robeM, body);
  robe.scale.set(0.95, 1.0, 0.82);

  const sash = M(new THREE.TorusGeometry(0.132, 0.020, 12, 28), mat(clay, sashHex), body);
  sash.rotation.x = Math.PI / 2; sash.position.y = 1.05;

  const neck = M(new THREE.CylinderGeometry(0.044, 0.052, 0.15, 18), skinM, body);
  neck.position.y = 1.50;

  head.position.y = 1.53;

  const skull = M(lathe([
    [0.001, 0.00], [0.062, 0.03], [0.096, 0.11], [0.108, 0.22],
    [0.112, 0.31], [0.096, 0.37], [0.001, 0.395]
  ], 30), skinM, head);
  skull.scale.set(0.92, 1.0, 1.04);

  const nose = M(new THREE.CapsuleGeometry(0.015, 0.068, 8, 14), skinM, head);
  nose.position.set(0, 0.185, 0.124);
  nose.rotation.x = -0.32;

  for (const s of [-1, 1]) {
    const ear = M(new THREE.SphereGeometry(0.026, 14, 12), skinM, head);
    ear.scale.set(0.5, 1.25, 0.8);
    ear.position.set(s * 0.104, 0.195, -0.005);
    const tuft = M(new THREE.SphereGeometry(0.042, 16, 14), hairM, head);
    tuft.scale.set(0.85, 0.95, 1.35);
    tuft.position.set(s * 0.102, 0.255, -0.022);
  }
  const backHair = M(new THREE.SphereGeometry(0.095, 18, 14), hairM, head);
  backHair.scale.set(1.0, 0.9, 0.65);
  backHair.position.set(0, 0.22, -0.075);

  const faceRig = buildFaceRig(THREE, clay, M, head, {
    skinHex, browHex: hairHex, lipHex: '#9e6250',
    eyeX: 0.038, eyeY: 0.232, eyeZ: 0.098, eyeR: 0.030, eyeSquashY: 0.95,
    browY: 0.275, browZ: 0.108, browW: 0.038, browThick: 0.008,
    mouthY: 0.092, mouthZ: 0.104, mouthW: 0.040,
  });

  const armCfg = { sx: 0.142, sy: 1.35, sz: 0.0, upperLen: 0.34, foreLen: 0.32, rSh: 0.036, rEl: 0.030, rWr: 0.024, sleeveMat: robeM, skinMat: skinM, cuffHex: sashHex, handScale: 0.86, clay };
  const armL = makeArticulatedArm(THREE, M, armCfg, body, 1);
  const armR = makeArticulatedArm(THREE, M, armCfg, body, -1);

  const footL = makeClayFoot(THREE, M, clay, skinHex, '#3e322a', 0.90); footL.position.set(0.068, 0, 0); root.add(footL);
  const footR = makeClayFoot(THREE, M, clay, skinHex, '#3e322a', 0.90); footR.position.set(-0.068, 0, 0); root.add(footR);

  return attachControls(root, body, head, armL, armR, footL, footR, faceRig, {
    armL: { fwd: 0.18, out: 0.09, bend: 0.45 },
    armR: { fwd: 0.18, out: 0.09, bend: 0.45 },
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
