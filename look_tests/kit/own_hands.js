// L92: a phone held in BOTH of the character's OWN hands. No second hand model: every size below is the kit hand (claychar.js buildHand) times the 1.35 it is worn at.
// The grip is chosen so that short clay thumbs reach: thumbs rest on the lower corners of the screen, fingers stay behind the phone. The finger never grows to fit the phone.
import * as THREE from 'three';
import { smin, smax, cone, ell, sculpt } from './sculpt.js';
import { M, clay } from './claychar.js';
const K = 1.35, sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const OWN = { fingerR: 0.0145 * K, tipR: 0.0138 * K, fingerLen: (0.036 + 0.014 + 0.01 + 0.0138 + 0.0145) * K, thumbR: 0.016 * K, thumbLen: (0.035 + 2 * 0.016) * K, palm: [0.0312 * K, 0.052 * K, 0.0494 * K] };
/* C, Q: centre and orientation of the phone in the world (x right on the screen, y up, z out of the screen); size [w, h, d] of the phone in metres */
export function holdOwn(R, scene, { C, Q, size, skin, h = 0.003 }) {
  const G = new THREE.Group(); G.position.copy(C); G.quaternion.copy(Q); scene.add(G); const HG = new THREE.Group(); G.add(HG); G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(), [w, H, d] = size, hw = w / 2, z0 = d / 2;
  const sk = clay(skin), knit = R.robe.material, info = { thumb: [], finger: [] }, out = [];
  R.root.updateMatrixWorld(true); const wp = (o) => o.getWorldPosition(new THREE.Vector3());
  /* which arm is on which side of the screen */
  const arms = [...R.arms].sort((a, b) => wp(a.sh).applyMatrix4(inv).x - wp(b.sh).applyMatrix4(inv).x);
  arms.forEach((a, i) => { const s = i ? 1 : -1, S0 = wp(a.sh), L1 = S0.distanceTo(wp(a.el)), L2 = wp(a.el).distanceTo(wp(a.wr));
    a.sh.traverse(o => { if (o.isMesh) { o.visible = false; o.userData.noQC = true; } });
    /* thumb: base beside the edge, knuckle, tip on the glass; its length is his thumb's length */
    const T0 = [hw + 0.029, -0.37 * H, -0.01], T1 = [hw + 0.017, -0.37 * H + 0.034, z0 + 0.016], dir = [-0.8, 0.6, 0.0], l1 = Math.hypot(T1[0] - T0[0], T1[1] - T0[1], T1[2] - T0[2]), l2 = Math.max(0.02, OWN.thumbLen - 2 * OWN.thumbR + 0.012 - l1), n = Math.hypot(...dir), T2 = [T1[0] + dir[0] / n * l2, T1[1] + dir[1] / n * l2, z0 + OWN.thumbR * 0.94];
    info.thumb.push(+(l1 + l2 + OWN.thumbR).toFixed(4));
    const palm = ell([hw + 0.002, -0.3 * H, -z0 - 0.034], [OWN.palm[2] * 0.86, OWN.palm[1] * 0.94, OWN.palm[0] * 0.95]), W = [hw + 0.03, -0.3 * H - 0.098, -0.058];
    const th = [cone(T0, T1, OWN.thumbR * 1.12, OWN.thumbR), cone(T1, T2, OWN.thumbR, OWN.thumbR * 0.95)], wr = cone([hw + 0.008, -0.3 * H - 0.03, -z0 - 0.036], [W[0], W[1], W[2]], 0.039, 0.032);
    const F = [0, 1, 2, 3].flatMap(q => { const y = -0.3 * H + 0.026 + q * 0.0212 * K, zf = -z0 - 0.023, L = OWN.fingerLen * [0.92, 1, 0.98, 0.9][q] - 2 * OWN.fingerR, A = [hw + 0.0105, y, zf], B = [OWN.tipR + 0.012, y + 0.004, zf], l = A[0] - B[0], C = [OWN.tipR + 0.003, y + 0.004 + (L - l) * 0.98, zf]; info.finger.push(+(L + 2 * OWN.fingerR).toFixed(4)); return [cone(A, B, OWN.fingerR, OWN.fingerR), cone(B, C, OWN.fingerR, OWN.tipR)]; }); /* fingers lie on the back of the phone, tips turned up: the hands meet in the middle and never enter each other */
    const Sg = S0.clone().applyMatrix4(inv), Wv = new THREE.Vector3(W[0] * s, W[1], W[2]), D = Sg.distanceTo(Wv), dv = Wv.clone().sub(Sg).normalize(), x1 = Math.max(-L1, Math.min(L1, (D * D + L1 * L1 - L2 * L2) / (2 * D))), hh = Math.sqrt(Math.max(0.0004, L1 * L1 - x1 * x1)), down = new THREE.Vector3(0, -1, 0).applyQuaternion(Q.clone().invert()), side = new THREE.Vector3(s * 0.35, 0, 0).add(down); side.addScaledVector(dv, -side.dot(dv)).normalize();
    const E = Sg.clone().addScaledVector(dv, x1).addScaledVector(side, hh).toArray(), nE = new THREE.Vector3(...E).sub(Wv).normalize(), wr2 = cone([W[0], W[1], W[2]], [W[0] + nE.x * s * 0.06, W[1] + nE.y * 0.06, W[2] + nE.z * 0.06], 0.032, 0.031);
    const f = (X, y, z) => { const x = X * s; let q = smin(palm(x, y, z), smin(wr(x, y, z), wr2(x, y, z), 0.01), 0.03); let fg = 9; for (let k = 0; k < 8; k += 2) fg = smin(fg, Math.min(F[k](x, y, z), F[k + 1](x, y, z)), 0.0035); q = smin(q, fg, 0.016); /* knuckles melt into the back of the hand */ q = smin(q, smin(th[0](x, y, z), th[1](x, y, z), 0.01), 0.013); /* the thumb stands clear of the hand (it melted into a mitten) */
      const bx = Math.max(Math.abs(x) - hw, Math.abs(y) - H / 2, Math.abs(z) - z0); return smax(q, 0.0004 - bx, 0.009); };
    const lo = [s > 0 ? hw - 0.12 : -hw - 0.1, W[1] - 0.1, -0.16], hi = [s > 0 ? hw + 0.1 : -hw + 0.12, -0.3 * H + 0.23, z0 + 0.06], hand = M(sculpt(f, lo, hi, h, (x, y) => [x * 3, y * 3]), sk, HG); hand.userData.part = 'hand'; out.push(hand);
    /* the arm: his own bone lengths, elbow low and close to the ribs; sleeve in one piece from the shoulder to a rolled cuff */
    const A = Sg.toArray(), B = Wv.toArray(); info['reach' + i] = [+D.toFixed(3), +(L1 + L2).toFixed(3)];
    const ax = B.map((v, k) => v - E[k]), ln = Math.hypot(...ax), nn = ax.map(v => v / ln), end = ln - 0.012, U = cone(A, E, 0.066, 0.057), V = cone(E, B, 0.057, 0.0535), I = cone(E, B, 0.036, 0.0375) /* a wall of 16 mm: thinner than two grid cells came out with holes */, neck = R.body.localToWorld(new THREE.Vector3(0.03 * a.s, 1.2, 0)).applyMatrix4(inv).toArray(), Y = cone(A, neck, 0.064, 0.05);
    const g = (x, y, z) => { const fw = (x - E[0]) * nn[0] + (y - E[1]) * nn[1] + (z - E[2]) * nn[2]; let q = smin(smin(U(x, y, z), V(x, y, z), 0.045), Y(x, y, z), 0.05); q = smax(q, fw - end, 0.01); return smax(q, -smax(I(x, y, z), end - 0.07 - fw, 0.006), 0.006); };
    const P = [A, E, B, neck], mn = [0, 1, 2].map(k => Math.min(...P.map(p => p[k])) - 0.09), mx = [0, 1, 2].map(k => Math.max(...P.map(p => p[k])) + 0.09);
    const ua = new THREE.Vector3(...A), ue = new THREE.Vector3(...E); const uvf = (x, y, z) => { const v = new THREE.Vector3(x, y, z), fw = (x - E[0]) * nn[0] + (y - E[1]) * nn[1] + (z - E[2]) * nn[2], onF = fw > 0, o = onF ? ue : ua, dd = onF ? new THREE.Vector3(...nn) : ue.clone().sub(ua).normalize(), r = v.sub(o), t = r.dot(dd); r.addScaledVector(dd, -t); const ref = new THREE.Vector3(0, 0, 1).addScaledVector(dd, -dd.z).normalize(), rf = dd.clone().cross(ref); return [Math.abs(Math.atan2(r.dot(rf), r.dot(ref))) / 6.283 * 0.62, (onF ? L1 + t : t) * 1.1]; };
    const slv = M(sculpt(g, mn, mx, 0.0062, uvf), knit, G); slv.userData.part = 'sleeve';
    const cf = M(new THREE.TorusGeometry(0.0465, 0.0145, 18, 56), knit, G); cf.scale.z = 1.5; cf.position.set(...E.map((v, k) => v + nn[k] * (end - 0.012))); cf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...nn)); cf.userData.part = 'sleeve'; out.push(slv, cf); });
  info.kitThumb = +OWN.thumbLen.toFixed(4); info.kitFinger = +OWN.fingerLen.toFixed(4); return { G, hands: HG, info, parts: out }; }
