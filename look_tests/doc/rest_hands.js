// Think Together: Hands at Rest — Proud, Tired, and Ashamed King on the Throne Armrests
// Every hand is sculpted as ONE continuous clay skin from inside the sleeve cuff -> wrist -> palm -> thumb -> 4 fingers
// using kit/sculpt.js (smin, smax, cone, ell, sculpt), matching exact buildHand proportions (L90, L91).
import * as THREE from 'three';
import { smin, smax, cone, ell, sculpt } from '../kit/sculpt.js';

export const SPEC = {
  name: 'King resting hands (proud, tired, ashamed) — one-skin clay wrist & hand',
  source: 'Original study in look_tests/doc/ using kit/sculpt.js SDF marching cubes and kit/claychar.js buildHand proportions.',
  by: 'antigravity',
};

/**
 * Replaces the character's loose-capsule hand + separate wrist with ONE continuous sculpted SDF clay skin
 * extending from inside the sleeve cuff through the wrist, palm, thumb, and all 4 cascaded fingers.
 */
export function sculptOneSkinHand(arm, {
  curl = [0.45, 0.55, 0.65, 0.72],
  splay = 0.25,
  droop = 0.0,
  thumbSpread = 0.45,
  thumbCurl = 0.42,
  flattenPalm = 0.0,
  h = 0.0034,
} = {}) {
  const s = arm.s; // -1 left (viewer left), +1 right (viewer right)
  const hg = arm.hand.g;

  // Hide ALL previous loose capsules/spheres/wrists inside arm.hand.g (preserve skin material!)
  let skinMat = null;
  hg.traverse(o => {
    if (o.isMesh) {
      if (!skinMat && o.material) skinMat = o.material;
      if (o.userData.agRestHand) return;
      o.visible = false;
    }
  });
  for (let i = hg.children.length - 1; i >= 0; i--) {
    if (hg.children[i].userData && hg.children[i].userData.agRestHand) {
      hg.children[i].geometry.dispose();
      hg.remove(hg.children[i]);
    }
  }

  // Compute wrist path from deep inside the hollow sleeve (y = -0.175 in forearm space) into palm center
  const inv = new THREE.Matrix4()
    .compose(arm.wr.position, arm.wr.quaternion, new THREE.Vector3(1, 1, 1))
    .multiply(new THREE.Matrix4().compose(hg.position, hg.quaternion, hg.scale))
    .invert();
  const P = (y) => new THREE.Vector3(0, y, 0).applyMatrix4(inv).toArray();
  const A = P(-0.174); // deep inside sleeve cuff (zero gap!)
  const B = P(-0.228); // wrist crease
  const C = [0, 0.014, 0]; // palm heel

  const cWrist1 = cone(A, B, 0.037, 0.032);
  const cWrist2 = cone(B, C, 0.032, 0.029);
  const palm = ell([0, -0.004, 0], [0.0305, 0.050, 0.0485]);

  // 4 exact buildHand-proportioned stubby clay fingers (r = 0.0142 -> 0.0132, total length ~0.062)
  const pts = [A, B, C, [0, -0.05, 0.05], [0, -0.05, -0.05]];
  const fingerCones = [];
  const zBase = [0.030, 0.010, -0.010, -0.030];
  const lenK = [0.95, 1.02, 0.98, 0.86];
  for (let i = 0; i < 4; i++) {
    const c1 = curl[i] ?? 0.5;
    const c2 = c1 * 1.12 + 0.10;
    const z0 = zBase[i];
    const zSp = (1.5 - i) * 0.0055 * splay;
    const L1 = 0.032 * lenK[i];
    const L2 = 0.023 * lenK[i];
    const k0 = [0.002 * s, -0.038, z0];
    const dx1 = -s * Math.sin(c1) * L1;
    const dy1 = -Math.cos(c1) * L1 - droop * 0.007;
    const k1 = [k0[0] + dx1, k0[1] + dy1, z0 + zSp * 0.5];
    const tot = c1 + c2 * 0.65;
    const dx2 = -s * Math.sin(tot) * L2;
    const dy2 = -Math.cos(tot) * L2 - droop * 0.009;
    const k2 = [k1[0] + dx2, k1[1] + dy2, z0 + zSp];
    pts.push(k0, k1, k2);
    const r0 = i === 3 ? 0.0128 : 0.0142;
    const r1 = i === 3 ? 0.0120 : 0.0132;
    fingerCones.push(cone(k0, k1, r0, r0 * 0.96), cone(k1, k2, r0 * 0.96, r1));
  }

  // Exact buildHand chubby clay thumb seamlessly blended into palm heel
  const t0 = [-0.012 * s, -0.002, 0.036];
  const t1 = [-s * (0.020 + 0.012 * thumbCurl), -0.022 - 0.005 * droop, 0.050 + 0.011 * thumbSpread];
  const t2 = [-s * (0.026 + 0.022 * thumbCurl), -0.042 - 0.008 * droop, 0.056 + 0.016 * thumbSpread];
  pts.push(t0, t1, t2);
  const th1 = cone(t0, t1, 0.0168, 0.0154);
  const th2 = cone(t1, t2, 0.0154, 0.0142);

  // Unified ONE-SKIN SDF: wrist + palm + 4 countable fingers + thumb
  const sdf = (x, y, z) => {
    let q = smin(smin(cWrist1(x, y, z), cWrist2(x, y, z), 0.018), palm(x, y, z), 0.030);
    let fg = 9;
    for (let i = 0; i < fingerCones.length; i += 2) {
      const oneF = smin(fingerCones[i](x, y, z), fingerCones[i + 1](x, y, z), 0.006);
      fg = smin(fg, oneF, 0.0026);
    }
    q = smin(q, fg, 0.013);
    const th = smin(th1(x, y, z), th2(x, y, z), 0.008);
    q = smin(q, th, 0.016);
    if (flattenPalm > 0) {
      const palmSide = -x * s;
      q = smax(q, palmSide - (0.026 - flattenPalm * 0.005), 0.010);
    }
    return q;
  };

  // Dynamic tight bounding box with generous margin so fingertips & wrist are NEVER clipped
  const lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const p of pts) {
    for (let k = 0; k < 3; k++) {
      if (p[k] < lo[k]) lo[k] = p[k];
      if (p[k] > hi[k]) hi[k] = p[k];
    }
  }
  const pad = 0.048;
  for (let k = 0; k < 3; k++) { lo[k] -= pad; hi[k] += pad; }

  const geo = sculpt(sdf, lo, hi, h, (x, y, z) => [Math.atan2(x, z) * 0.12, y]);
  const mesh = new THREE.Mesh(geo, skinMat);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.part = 'hand';
  mesh.userData.agRestHand = true;
  hg.add(mesh);
  return mesh;
}

/**
 * Applies one of 3 distinct emotional resting postures to David on his throne:
 *   - 'proud':   upright royal carriage; viewer-left hand pronated palm-down gripping the wooden armrest behind the lion; viewer-right planted asymmetrically further back
 *   - 'tired':   slumped shoulders & heavy lids; viewer-left wrist resting heavily on wood with limp splayed fingers drooping over the edge; viewer-right slumped off the armrest onto his lap
 *   - 'ashamed': bowed forward & eyes downcast; BOTH elbows tucked close to ribs, hands pulled BACK off the golden lions, palms turned softly open/upward and unclenched
 */
export function applyKingRestPose(david, mood = 'proud') {
  const [L, R] = david.arms; // L: s=-1 (viewer left), R: s=+1 (viewer right)

  if (mood === 'proud') {
    david.setBody({ lean: -0.04, twist: -0.10, bob: 0.004 });
    david.setHead({ nod: -0.05, turn: -0.15, tilt: 0.02 });
    david.setFace({ lid: -0.04, raise: 0.22, soft: 0.15, look: [-0.15, 0.05] });

    // L (viewer left): pronated palm-down firmly ON the wooden armrest behind the lion
    david.setArm('L', { fwd: -0.14, out: 0.40, twist: 0.0, bend: 1.66, wrist: -0.16 });
    L.wr.rotation.y = +Math.PI * 0.46; // palm flat DOWN onto wood, thumb inward

    // R (viewer right, asymmetric): planted further back along the right wooden armrest
    david.setArm('R', { fwd: -0.36, out: 0.50, twist: 0.0, bend: 1.82, wrist: -0.24 });
    R.wr.rotation.y = -Math.PI * 0.46; // palm flat DOWN onto wood

    david.root.updateMatrixWorld(true);
    if (david.updateRobe) david.updateRobe();
    sculptOneSkinHand(L, { curl: [0.58, 0.66, 0.74, 0.80], splay: 0.20, thumbSpread: 0.44, thumbCurl: 0.34, flattenPalm: 0.95 });
    sculptOneSkinHand(R, { curl: [0.42, 0.50, 0.58, 0.66], splay: 0.28, thumbSpread: 0.48, thumbCurl: 0.26, flattenPalm: 0.85 });

  } else if (mood === 'tired') {
    david.setBody({ lean: 0.04, twist: -0.04, bob: -0.008 });
    david.setHead({ nod: 0.14, turn: -0.06, tilt: -0.05 });
    david.setFace({ lid: 0.42, sad: 0.35, soft: 0.65, look: [-0.05, -0.22] });

    // L (viewer left): wrist rests heavy on the flat wood BEHIND the lion; limp parted fingers droop over the outer edge CLEAR of the mane!
    david.setArm('L', { fwd: -0.22, out: 0.48, twist: 0.08, bend: 1.66, wrist: -0.48 });
    L.wr.rotation.y = +Math.PI * 0.44; // palm down, limp fingers hanging over outer wood edge

    // R (viewer right): slumped completely OFF the armrest onto his purple lap/thigh (x ~ 1.18)!
    david.setArm('R', { fwd: 0.06, out: 0.06, twist: -0.45, bend: 1.52, wrist: -0.20 });
    R.wr.rotation.y = -Math.PI * 0.40; // heavy palm down on lap

    david.root.updateMatrixWorld(true);
    if (david.updateRobe) david.updateRobe();
    sculptOneSkinHand(L, { curl: [0.16, 0.22, 0.30, 0.38], splay: 0.52, droop: 0.75, thumbSpread: 0.52, thumbCurl: 0.14, flattenPalm: 0.50 });
    sculptOneSkinHand(R, { curl: [0.24, 0.30, 0.38, 0.46], splay: 0.40, droop: 0.35, thumbSpread: 0.44, thumbCurl: 0.20, flattenPalm: 0.65 });

  } else if (mood === 'ashamed') {
    david.setBody({ lean: 0.09, twist: 0.0, bob: -0.012 });
    david.setHead({ nod: 0.26, turn: 0.0, tilt: 0.02 });
    david.setFace({ lid: 0.52, sad: 0.68, soft: 0.75, look: [0.0, -0.45] });

    // BOTH hands pulled BACK off the golden lions & lifted cleanly clear of the mane, palms turned softly OPEN/UPWARD!
    david.setArm('L', { fwd: -0.40, out: 0.24, twist: -0.18, bend: 1.86, wrist: 0.10 });
    L.wr.rotation.y = -Math.PI * 0.28; // supinated: palm turned softly open/upward

    david.setArm('R', { fwd: -0.42, out: 0.26, twist: -0.18, bend: 1.88, wrist: 0.08 });
    R.wr.rotation.y = +Math.PI * 0.28; // supinated: palm turned softly open/upward

    david.root.updateMatrixWorld(true);
    if (david.updateRobe) david.updateRobe();
    sculptOneSkinHand(L, { curl: [0.28, 0.34, 0.42, 0.48], splay: 0.30, droop: 0.12, thumbSpread: 0.36, thumbCurl: 0.18, flattenPalm: 0.0 });
    sculptOneSkinHand(R, { curl: [0.30, 0.36, 0.44, 0.50], splay: 0.28, droop: 0.12, thumbSpread: 0.36, thumbCurl: 0.18, flattenPalm: 0.0 });
  }
}
