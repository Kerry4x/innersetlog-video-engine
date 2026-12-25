// L86: a seated robe as sculpted clay. Chest, shoulders and both sleeves are ONE surface, computed from the joints, so it follows every pose (update() after posing).
// The lap is one cloth over both knees. The two meet under the belt. The old parts stay in the scene, hidden: posing and gaze code keep working.
import * as THREE from 'three';
import { smin, smax, cone, ell, sculpt, dents } from './sculpt.js';
import { M, clay, hr } from './claychar.js'; import { sandalFoot } from './feet.js';
const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, win = (v, a, b, c, d) => sm((v - a) / (b - a)) * (1 - sm((v - c) / (d - c)));
const valley = (u) => Math.pow(0.5 + 0.5 * Math.cos(u), 3), lerp = (a, b, t) => a + (b - a) * t;
const prof = (P) => (y) => { if (y <= P[0][0]) return P[0]; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const t = sm((y - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[i].map((v, k) => lerp(P[i - 1][k], v, t)); } return P[P.length - 1]; };
/* a body outline: one flowing curve through the points (prof eases in and out at EVERY point, which left a flat band there: the stripes across chest and robe) */
const flow = (P) => { const n = P.length, m = P.map((p, i) => p.map((v, k) => { if (!k) return 0; const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], d0 = i ? (v - a[k]) / (p[0] - a[0]) : 0, d1 = i < n - 1 ? (b[k] - v) / (b[0] - p[0]) : 0; return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); })); return (y) => { if (y <= P[0][0]) return P[0]; for (let i = 1; i < n; i++) if (y <= P[i][0]) { const h = P[i][0] - P[i - 1][0], t = (y - P[i - 1][0]) / h, t2 = t * t, t3 = t2 * t; return P[i].map((v, k) => k ? (2 * t3 - 3 * t2 + 1) * P[i - 1][k] + (t3 - 2 * t2 + t) * h * m[i - 1][k] + (3 * t2 - 2 * t3) * v + (t3 - t2) * h * m[i][k] : y); } return P[n - 1]; }; };
const oval = (x, z, a, b) => { const k0 = Math.hypot(x / a, z / b), k1 = Math.hypot(x / (a * a), z / (b * b)); return k1 < 1e-6 ? -Math.min(a, b) : k0 * (k0 - 1) / k1; };
const BELT = 0.72, W = flow([[0.5, 0.262, 0.2, 0], [0.62, 0.24, 0.19, 0], [BELT, 0.217, 0.1735, 0], [0.82, 0.226, 0.182, 0.004], [1.0, 0.226, 0.176, 0.004], [1.12, 0.212, 0.168, 0.002], [1.21, 0.165, 0.142, 0], [1.29, 0.108, 0.104, 0], [1.34, 0.104, 0.1, 0]]); /* height, half width, half depth, forward shift */

export function sculptRobe(R, { tunic, sash, skin, h = 0.0068, trim = null, standing = false, press = [] /* box meshes the sleeves rest on: the cloth flattens against them instead of sinking in */ }) {
  const mat = clay(tunic), hex = new THREE.Color(tunic).getHexString(), hide = (o) => { o.visible = false; o.userData.noQC = true; };
  for (const o of R.body.children) if (o.isMesh && o.material.color && (o.material.color.getHexString() === hex || (o.geometry.type === 'TorusGeometry' && Math.abs(o.position.y - 0.72) < 0.01))) hide(o);
  for (const a of R.arms) { a.sh.children.filter(o => o.isMesh).forEach(hide); hide(a.el.children[0]); const fa = a.el.children[1]; hide(fa); /* the wrist below replaces it */ }
  /* ---- the lap: static, both thighs and the fall of the cloth in one ---- */
  const TH = [-1, 1].map(s => cone([0.1 * s, 0.605, 0.0], [0.112 * s, 0.598, 0.425], 0.12, 0.108)), SH = [-1, 1].map(s => cone([0.112 * s, 0.585, 0.43], [0.128 * s, 0.06, 0.462], 0.108, 0.13));
  const mid = (x, y, z) => { const dx = Math.max(0, Math.abs(x) - 0.1), dy = Math.max(0, 0.05 - y, y - 0.52), dz = z - (0.448 + 0.02 * sm((0.5 - y) / 0.4)); return Math.hypot(dx, dy, dz) - 0.098; }; /* the cloth hanging between the shins */
  const lap = (x, y, z) => { const w = W(y); let hip = smax(oval(x, z - w[3], w[1], w[2]), y - (BELT + 0.02), 0.01);
    const th = smin(TH[0](x, y, z), TH[1](x, y, z), 0.07), sh = smin(smin(SH[0](x, y, z), SH[1](x, y, z), 0.05), mid(x, y, z), 0.05); let d = smin(smin(th, sh, 0.05), hip, 0.075);
    if (d < 0.04 && d > -0.05) { const an = Math.atan2(x, z);
      d += 0
        + 0.013 * sm((0.52 - y) / 0.4) * sm((z - 0.42) / 0.07) * (0.5 + 0.5 * Math.cos(x * 40 + 0.5)) /* three broad pleats, as clear as an eyelid: no small wrinkles (Kerry: the wrinkled cloth does not fit the clean face) */
        
         ; }
    { const o = oval(x, z, 0.218, 0.175), rm = Math.max(-o, 0.7 - y); d = smax(d, -rm, 0.02); } /* in front of the waist the thighs stay below the belt: cloth is tied IN by it, never over it */ const hemY = 0.036 + 0.094 * sm((z - 0.36) / 0.17); const inn = smax(d + 0.02, y - 0.22, 0.01); d = smax(d, (hemY - y) * 0.88, 0.02); d = smax(d, -inn, 0.012); /* the robe is a hollow bell at the hem: the feet stand in it and step out under it */ return smax(d, z < 0.3 ? 0.5 - y : -1, 0.012); };
  /* standing: one long bell from the belt to just above the feet, a few broad falls, hollow at the hem */
  const SW = flow([[0.04, 0.3, 0.25, 0.012], [0.35, 0.272, 0.222, 0.008], [0.58, 0.236, 0.188, 0.004], [BELT, 0.217, 0.1735, 0], [0.8, 0.224, 0.179, 0]]);
  const bell = (x, y, z) => { const w = SW(y), an = Math.atan2(x, z); let d = oval(x, z - w[3], w[1], w[2]); if (Math.abs(d) < 0.05) d += 0.017 * sm((0.66 - y) / 0.5) * (0.5 + 0.5 * Math.cos(an * 7 + 0.6 * Math.sin(an * 2 + 1))); const inn = smax(d + 0.02, y - 0.24, 0.01); d = smax(d, (0.075 - 0.02 * Math.cos(an) - y) * 0.95, 0.02); d = smax(d, y - (BELT + 0.02), 0.01); return smax(d, -inn, 0.012); };
  const uv = (x, y, z) => [Math.atan2(x, z) * 0.6, y * 2.2 + z], lapM = standing ? M(sculpt(bell, [-0.36, 0.02, -0.32], [0.36, 0.76, 0.34], h, uv), mat, R.body) : M(sculpt(lap, [-0.34, 0.02, -0.24], [0.34, 0.76, 0.64], h, uv), mat, R.body); lapM.userData.part = 'upper';
  for (const f of R.feet) f.removeFromParent(); R.feet = [-1, 1].map(s => { const L = sandalFoot(skin, { side: s, leg: 0.17 }); L.scale.setScalar(1.28); L.rotation.y = 0.1 * s; if (standing) { /* the walk and the scenes move the old foot, a ball at (0.1, 0.035, 0.2): the sandal hangs in a carrier at that place, so every old number still fits */ const c = new THREE.Group(); c.position.set(0.1 * s, 0.035, 0.2); L.position.set(0.005 * s, -0.035, -0.145); c.add(L); R.root.add(c); return c; } L.position.set(0.108 * s, 0.02, 0.456); R.root.add(L); return L; });
  /* wrist and back of the hand are ONE skin (two loose balls left a notch and a gap in the cuff): from inside the sleeve into the palm, following the bend of the wrist */
  const wrists = R.arms.map(a => { const palm = a.hand.g.children.find(o => o.isMesh && o.geometry.type === 'SphereGeometry'); hide(palm); const m = M(new THREE.BufferGeometry(), palm.material, a.hand.g); m.userData.part = 'hand'; return { a, m, key: '' }; });
  const fitWrist = (w) => { const q = w.a.wr.rotation.x.toFixed(3); if (q === w.key) return; w.key = q; const inv = new THREE.Matrix4().compose(w.a.wr.position, w.a.wr.quaternion, new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().compose(w.a.hand.g.position, w.a.hand.g.quaternion, w.a.hand.g.scale)).invert();
    const P = (y) => new THREE.Vector3(0, y, 0).applyMatrix4(inv).toArray(), A = P(-0.186), B = P(-0.23), C = [0, 0.012, 0], c1 = cone(A, B, 0.036, 0.0325), c2 = cone(B, C, 0.0325, 0.029), pl = ell([0, 0, 0], [0.0318, 0.0525, 0.0498]);
    w.m.geometry.dispose(); w.m.geometry = sculpt((x, y, z) => smin(smin(c1(x, y, z), c2(x, y, z), 0.02), pl(x, y, z), 0.034), [-0.07, -0.07, Math.min(A[2], 0) - 0.075], [0.07, A[1] + 0.05, Math.max(A[2], 0) + 0.075], 0.0036, (x, y, z) => [Math.atan2(x, z) * 0.1, y]); };
  /* ---- the belt lies on the waist (an oval), sagging a little in front ---- */
  { const P = []; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.2832; P.push(new THREE.Vector3(Math.sin(a) * 0.217, BELT + 0.002, Math.cos(a) * 0.1735)); } const b = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), 120, 0.0245, 16, true), clay(sash), R.body); b.userData.part = 'belt'; b.name = 'belt';
    for (const o of R.body.children) if (o.isMesh && o.visible && o !== b && o.position.z > 0.21 && o.position.z < 0.24 && o.material === b.material) o.position.z -= 0.022; }
  const cuffs = trim ? R.arms.map(() => { const c = M(new THREE.TorusGeometry(0.071, 0.0145, 20, 64), clay(trim, { roughness: 0.38 }), R.body); c.scale.z = 1.55; c.userData.part = 'upper'; return c; }) : []; /* the gold edge is part of the sleeve: a broad band around its end, placed with it in updateRobe */
  /* ---- chest, shoulders, sleeves: one surface from the joints ---- */
  const up = M(new THREE.BufferGeometry(), mat, R.body); up.userData.part = 'upper'; let key = '';
  const v = new THREE.Vector3(), inv = new THREE.Matrix4(), at = (o, y = 0) => { o.updateWorldMatrix(true, false); return v.set(0, y, 0).applyMatrix4(o.matrixWorld).applyMatrix4(inv).toArray(); };
  R.updateRobe = () => { wrists.forEach(fitWrist); R.body.updateWorldMatrix(true, false); inv.copy(R.body.matrixWorld).invert();
    const A = R.arms.map(a => ({ s: a.s, e: at(a.el), c: at(a.el, -0.213) })), PR = press.map(m => { m.updateWorldMatrix(true, false); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const e = new THREE.Matrix4().copy(m.matrixWorld).invert().multiply(R.body.matrixWorld).elements.slice(), b = m.geometry.boundingBox; return { e, c: b.getCenter(new THREE.Vector3()).toArray(), H: b.getSize(new THREE.Vector3()).toArray().map(q => q / 2) }; }), k = [...A.map(a => [...a.e, ...a.c]), ...PR.map(b => b.e)].flat().map(q => q.toFixed(4)).join(); if (k === key) return up; key = k;
    cuffs.forEach((q, i) => { const E = new THREE.Vector3(...A[i].e), C = new THREE.Vector3(...A[i].c), n = C.clone().sub(E).normalize(); q.position.copy(C).addScaledVector(n, -0.013); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); });
    const L = A.map(({ s, e, c }) => { const S0 = [0.262 * s, 1.128, -0.002], U = cone(S0, e, 0.079, 0.07), F = cone(e, c, 0.07, 0.079), T = cone([0.06 * s, 1.235, -0.008], [0.235 * s, 1.15, -0.004], 0.066, 0.074), I = cone(e, c, 0.055, 0.064);
      const ax = c.map((q, i) => (q - e[i])), ln = Math.hypot(...ax), n = ax.map(q => q / ln), b = [0, 1, 2].map(i => (S0[i] - e[i]) * 0.9 + ax[i]), bl = Math.hypot(...b) || 1, inn = b.map(q => q / bl), ua = [0, 1, 2].map(i => e[i] - S0[i]), ul = Math.hypot(...ua), un = ua.map(q => q / ul);
      return (x, y, z) => { const p = [x - e[0], y - e[1], z - e[2]], f = p[0] * n[0] + p[1] * n[1] + p[2] * n[2], r = Math.hypot(...p), side = (p[0] * inn[0] + p[1] * inn[1] + p[2] * inn[2]) / (r + 1e-5), su = (x - S0[0]) * un[0] + (y - S0[1]) * un[1] + (z - S0[2]) * un[2];
        let arm = smin(U(x, y, z), F(x, y, z), 0.045); if (Math.abs(arm) < 0.03) { const q = f > -su + ul ? f : 0;
          arm += 0.008 * win(r, 0.02, 0.045, 0.07, 0.12) * sm(side * 1.6 - 0.1) * (0.5 + 0.5 * Math.cos((f - (ul - su)) * 48)) /* one clear fold inside a bent elbow */ + (trim ? 0.003 : -0.0045) * sm((f - ln + 0.04) / 0.016); /* hem band: a soft step, wider than the grid (a sharp one came out jagged) */ }
        arm = smax(arm, f - ln, 0.008); arm = smax(arm, -smax(I(x, y, z), ln - 0.09 - f, 0.006), 0.006); /* the sleeve is open: the wrist goes up inside it */
        return [arm, T(x, y, z), 0.012 + 0.07 * (1 - sm((su - 0.02) / 0.13)) * (1 - sm(f / 0.05))]; }; });
    const f = (x, y, z) => { const w = W(y); let t = oval(x, z - w[3], w[1], w[2]); const l = L[0](x, y, z), r = L[1](x, y, z); t = smin(smin(t, l[1], 0.17), r[1], 0.17); /* wide blend: the shoulders melt into the chest without a band */
      if (Math.abs(t) < 0.03) { const an = Math.atan2(x, z), fr = sm((z - 0.02) / 0.08), ax = Math.abs(x);
        t += 0; }
      t = smax(smax(t, BELT - 0.02 - y, 0.008), y - 1.315, 0.01); let d = smin(smin(t, l[0], l[2]), r[0], r[2]); if (d < 0.02) for (const { e, c, H } of PR) { let o = 0, m = -1; for (let i = 0; i < 3; i++) { const q = Math.abs(e[i] * x + e[4 + i] * y + e[8 + i] * z + e[12 + i] - c[i]) - H[i]; o += Math.max(0, q) ** 2; m = i ? Math.max(m, q) : q; } d = smax(d, 0.0015 - (o ? Math.sqrt(o) : m), 0.01); } return d; };
    const P = A.flatMap(a => [a.e, a.c]), lo = [-0.36, BELT - 0.03, -0.24], hi = [0.36, 1.34, 0.24]; for (const p of P) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i] - 0.11); hi[i] = Math.max(hi[i], p[i] + 0.11); }
    up.geometry.dispose(); up.geometry = sculpt(f, lo, hi, h, uv);
    { const Q = up.geometry.attributes.position; for (const { e, c, H } of PR) for (let j = 0; j < Q.count; j++) { const x = Q.getX(j), y = Q.getY(j), z = Q.getZ(j); let ax = -1, q = -1e9, sg = 1; for (let i = 0; i < 3; i++) { const w = e[i] * x + e[4 + i] * y + e[8 + i] * z + e[12 + i] - c[i], g = Math.abs(w) - H[i]; if (g > q) { q = g; ax = i; sg = Math.sign(w) || 1; } }
        if (q < 0) { const m = (0.001 - q) * sg; Q.setXYZ(j, x + e[ax] * m, y + e[4 + ax] * m, z + e[8 + ax] * m); } } } /* thin cuff edges the grid cannot resolve: pushed out of the wood */
    return up; };
  const solve0 = R.solve; R.solve = (o) => { const r = solve0(o); R.updateRobe(); return r; }; /* posing always ends in solve(): the cloth follows there, so checks, viewer and render see the same sleeve */
  R.updateRobe(); R.robeParts = { up, lap: lapM }; return R; }

/* All the hair as ONE piece: under the crown, sideburns, around the ear, down to the nape. (Cap + back + strips laid on each other showed seams, knobs and ragged edges.)
   dist: signed distance to the skull seen as a turned profile, looked up from a table. low(th): the lower edge of the hair around the head, th = 0 at the face, PI at the back. */
export function sculptHair(R, { hair, h = 0.0062 }) {
  const SZ = 0.94; let skull = null; R.head.traverse(o => { if (o.userData.skull) skull = o; }); const host = skull.parent;
  for (const o of host.children) if (o.isMesh && (o.userData.hair || (o.geometry.type === 'CapsuleGeometry' && Math.abs(o.position.y - 0.31) < 1e-6 && Math.abs(o.position.z - 0.05) < 1e-6))) { o.visible = false; o.userData.noQC = true; }
  const table = (r) => { const P = []; for (let y = -0.12; y <= 0.63; y += 0.01) P.push([r(y), y]); P.push([0, 0.632]); const NR = 110, NY = 220, st = 0.004, T = new Float32Array(NR * NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NR; i++) { const x = i * st, y = -0.14 + j * st; let m = 9; for (let k = 1; k < P.length; k++) { const [ax, ay] = P[k - 1], bx = P[k][0] - ax, by = P[k][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1))); m = Math.min(m, Math.hypot(x - ax - bx * t, y - ay - by * t)); } T[i + NR * j] = (y < 0.632 && x < r(y) ? -m : m); }
    return (x, y) => { const u = Math.max(0, Math.min(NR - 1.001, x / st)), v = Math.max(0, Math.min(NY - 1.001, (y + 0.14) / st)), i = u | 0, j = v | 0, a = u - i, b = v - j, q = i + NR * j; return (T[q] * (1 - a) + T[q + 1] * a) * (1 - b) + (T[q + NR] * (1 - a) + T[q + NR + 1] * a) * b; }; };
  const r0 = hr(0.17), D1 = table(y => hr(Math.max(0.02, Math.min(0.629, y)))), D2 = table(y => y < 0.17 ? r0 * (0.93 + 0.07 * sm((y - 0.02) / 0.15)) - 0.3 * Math.max(0, 0.05 - y) : hr(Math.min(0.629, y))); /* behind: the hair hangs on past the narrowing skull */
  const LOW = prof([[0, 0.455], [0.8, 0.452], [0.98, 0.4], [1.08, 0.07], [1.24, 0.06], [1.36, 0.33], [1.52, 0.352], [1.78, 0.335], [2.0, 0.05], [2.35, 0.012], [Math.PI, 0]].map(([a, y]) => [a, y])), lowA = (th) => LOW(th)[1];
  const f = (x, y, z) => { const rr = Math.hypot(x, z / SZ), th = Math.abs(Math.atan2(x, z / SZ)), bk = sm((th - 1.75) / 0.35), lk = th * 11 + 0.45 * Math.sin(y * 9 + th * 2);
    let d = lerp(D1(rr, y), D2(rr, y), bk) - lerp(0.024, 0.034, bk * sm((0.42 - y) / 0.12)) ; if (d > 0.05) return d;
    d += lerp(0.009, 0.015, bk) * Math.pow(0.5 + 0.5 * Math.cos(lk), 4) * sm(rr / 0.09); /* broad rounded locks with one clear line between them, meeting at the crown of the head */
    const e = 0.02, g = (lowA(th + e) - lowA(Math.max(0, th - e))) / (2 * e) / Math.max(0.08, rr), lo = lowA(th) - 0.02 * bk * (0.5 - 0.5 * Math.cos(lk)); return smax(d, (lo - y) / Math.sqrt(1 + g * g), 0.026); };
  const m = M(sculpt(f, [-0.36, -0.06, -0.36], [0.36, 0.68, 0.36], h, (x, y, z) => [Math.atan2(x, z), y]), clay(hair, { roughness: 0.6, bumpScale: 0 /* the print texture has a seam where the angle jumps */ }), host); m.userData.hair = true; m.userData.part = 'hair'; return m; }

/* sideburns for a beard on a bald or short-haired head: a wisp in front of the ear that widens and thickens down into the beard, one skin */
export function sculptSideburns(R, { hair, h = 0.005 }) { const SZ = 0.94; let skull = null; R.head.traverse(o => { if (o.userData.skull) skull = o; }); const mat = clay(hair, { roughness: 0.62, bumpScale: 0 });
  for (const sd of [-1, 1]) { const f = (x, y, z) => { const X = x * sd, th = Math.atan2(X, z / SZ), t = Math.max(0, Math.min(1, (0.27 - y) / 0.30)), k = sm(t), rr = Math.max(hr(Math.max(0.03, y)), hr(0.1) * 0.97); let d = oval(x, z / SZ, rr, rr) - (0.014 + 0.016 * Math.sin(Math.PI * Math.min(1, t * 1.02)) - 0.012 * sm((t - 0.6) / 0.4)); /* fullest at the jaw, then it dives under the beard */ const c = lerp(1.24, 0.98, k), w = lerp(0.027, 0.075, k); /* a rounded lobe, as his other hair: a thin point read as a horn */
      d += 0.003 * k * (0.5 + 0.5 * Math.cos((th - c) * 34)); d = smax(d, Math.abs(th - c) * rr - w, lerp(0.022, 0.03, k)); return smax(d, Math.max(y - 0.275, -0.05 - y), 0.02); };
    const m = M(sculpt(f, [sd > 0 ? 0.06 : -0.38, -0.08, -0.1], [sd > 0 ? 0.38 : -0.06, 0.36, 0.34], h, (x, y, z) => [Math.atan2(x, z), y]), mat, skull.parent); m.userData.hair = true; m.userData.part = 'hair'; } }
