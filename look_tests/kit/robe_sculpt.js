// L86: a seated robe as sculpted clay. Chest, shoulders and both sleeves are ONE surface, computed from the joints, so it follows every pose (update() after posing).
// The lap is one cloth over both knees. The two meet under the belt. The old parts stay in the scene, hidden: posing and gaze code keep working.
import * as THREE from 'three';
import { smin, smax, cone, ell, sculpt, dents } from './sculpt.js';
import { M, clay, hr } from './claychar.js';
const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, win = (v, a, b, c, d) => sm((v - a) / (b - a)) * (1 - sm((v - c) / (d - c)));
const valley = (u) => Math.pow(0.5 + 0.5 * Math.cos(u), 3), lerp = (a, b, t) => a + (b - a) * t;
const prof = (P) => (y) => { if (y <= P[0][0]) return P[0]; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const t = sm((y - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[i].map((v, k) => lerp(P[i - 1][k], v, t)); } return P[P.length - 1]; };
const oval = (x, z, a, b) => { const k0 = Math.hypot(x / a, z / b), k1 = Math.hypot(x / (a * a), z / (b * b)); return k1 < 1e-6 ? -Math.min(a, b) : k0 * (k0 - 1) / k1; };
const BELT = 0.72, W = prof([[0.5, 0.262, 0.2, 0], [0.62, 0.24, 0.19, 0], [BELT, 0.214, 0.17, 0], [0.8, 0.226, 0.18, 0.004], [0.98, 0.24, 0.186, 0.006], [1.1, 0.224, 0.17, 0], [1.2, 0.165, 0.135, -0.004], [1.29, 0.108, 0.104, 0], [1.34, 0.104, 0.1, 0]]); /* height, half width, half depth, forward shift */

export function sculptRobe(R, { tunic, sash, h = 0.0068, press = [] /* box meshes the sleeves rest on: the cloth flattens against them instead of sinking in */ }) {
  const mat = clay(tunic), hex = new THREE.Color(tunic).getHexString(), hide = (o) => { o.visible = false; o.userData.noQC = true; };
  for (const o of R.body.children) if (o.isMesh && o.material.color && (o.material.color.getHexString() === hex || (o.geometry.type === 'TorusGeometry' && Math.abs(o.position.y - 0.72) < 0.01))) hide(o);
  for (const a of R.arms) { a.sh.children.filter(o => o.isMesh).forEach(hide); hide(a.el.children[0]); const fa = a.el.children[1]; fa.geometry = new THREE.CapsuleGeometry(0.044, 0.02, 10, 28); fa.position.set(0, -0.222, 0); fa.quaternion.identity(); /* only the wrist is skin: nothing hidden runs through the sleeve */ }
  /* ---- the lap: static, both thighs and the fall of the cloth in one ---- */
  const TH = [-1, 1].map(s => cone([0.1 * s, 0.605, 0.0], [0.112 * s, 0.598, 0.425], 0.12, 0.108)), SH = [-1, 1].map(s => cone([0.112 * s, 0.585, 0.43], [0.128 * s, 0.06, 0.462], 0.108, 0.13));
  const mid = (x, y, z) => { const dx = Math.max(0, Math.abs(x) - 0.1), dy = Math.max(0, 0.05 - y, y - 0.52), dz = z - (0.448 + 0.02 * sm((0.5 - y) / 0.4)); return Math.hypot(dx, dy, dz) - 0.098; }; /* the cloth hanging between the shins */
  const lap = (x, y, z) => { const w = W(y); let hip = smax(oval(x, z - w[3], w[1], w[2]), y - (BELT + 0.02), 0.01);
    const th = smin(TH[0](x, y, z), TH[1](x, y, z), 0.07), sh = smin(smin(SH[0](x, y, z), SH[1](x, y, z), 0.05), mid(x, y, z), 0.05); let d = smin(smin(th, sh, 0.05), hip, 0.075);
    if (d < 0.04 && d > -0.05) { const an = Math.atan2(x, z);
      d += 0.0075 * win(y, 0.62, 0.66, 0.69, 0.71) * valley(an * 9 + 0.8 * Math.sin(an * 3)) /* gathers under the belt */
        + (0.004 + 0.011 * sm((0.5 - y) / 0.42)) * sm((0.56 - y) / 0.1) * sm((z - 0.4) / 0.06) * valley(x * 44 + 0.9 * Math.sin(x * 13 + 1) + 0.6 * y) /* the fall: folds deepen toward the hem */
        + 0.008 * win(z, 0.06, 0.14, 0.32, 0.42) * sm((y - 0.62) / 0.05) * valley((x * 0.8 + 0.34 * z - 0.09) * 40) /* pulled from hip to knee */
        + 0.006 * sm((0.4 - z) / 0.08) * sm((Math.abs(x) - 0.14) / 0.05) * valley((z + 0.6 * y) * 62) + dents(x, y, z, 0.0016, 4) - 0.004 * (1 - sm((y - 0.075) / 0.008)); }
    d = smax(d, 0.034 - y, 0.01); return smax(d, z < 0.3 ? 0.5 - y : -1, 0.012); };
  const uv = (x, y, z) => [Math.atan2(x, z) * 0.6, y * 2.2 + z], lapM = M(sculpt(lap, [-0.34, 0.02, -0.24], [0.34, 0.76, 0.64], h, uv), mat, R.body); lapM.userData.part = 'upper';
  /* ---- the belt lies on the waist (an oval), sagging a little in front ---- */
  { const P = []; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.2832; P.push(new THREE.Vector3(Math.sin(a) * 0.222, BELT - 0.012 * sm(Math.cos(a)), Math.cos(a) * 0.179)); } const b = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), 120, 0.026, 14, true), clay(sash), R.body); b.userData.part = 'belt';
    for (const o of R.body.children) if (o.isMesh && o.visible && o !== b && o.position.z > 0.21 && o.position.z < 0.24 && o.material === b.material) o.position.z -= 0.022; }
  /* ---- chest, shoulders, sleeves: one surface from the joints ---- */
  const up = M(new THREE.BufferGeometry(), mat, R.body); up.userData.part = 'upper'; let key = '';
  const v = new THREE.Vector3(), inv = new THREE.Matrix4(), at = (o, y = 0) => { o.updateWorldMatrix(true, false); return v.set(0, y, 0).applyMatrix4(o.matrixWorld).applyMatrix4(inv).toArray(); };
  R.updateRobe = () => { R.body.updateWorldMatrix(true, false); inv.copy(R.body.matrixWorld).invert();
    const A = R.arms.map(a => ({ s: a.s, e: at(a.el), c: at(a.el, -0.213) })), PR = press.map(m => { m.updateWorldMatrix(true, false); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const e = new THREE.Matrix4().copy(m.matrixWorld).invert().multiply(R.body.matrixWorld).elements.slice(), b = m.geometry.boundingBox; return { e, c: b.getCenter(new THREE.Vector3()).toArray(), H: b.getSize(new THREE.Vector3()).toArray().map(q => q / 2) }; }), k = [...A.map(a => [...a.e, ...a.c]), ...PR.map(b => b.e)].flat().map(q => q.toFixed(4)).join(); if (k === key) return up; key = k;
    const L = A.map(({ s, e, c }) => { const S0 = [0.262 * s, 1.128, -0.002], U = cone(S0, e, 0.086, 0.07), F = cone(e, c, 0.07, 0.079), T = cone([0.06 * s, 1.235, -0.008], [0.235 * s, 1.15, -0.004], 0.066, 0.08), I = cone(e, c, 0.05, 0.064);
      const ax = c.map((q, i) => (q - e[i])), ln = Math.hypot(...ax), n = ax.map(q => q / ln), b = [0, 1, 2].map(i => (S0[i] - e[i]) * 0.9 + ax[i]), bl = Math.hypot(...b) || 1, inn = b.map(q => q / bl), ua = [0, 1, 2].map(i => e[i] - S0[i]), ul = Math.hypot(...ua), un = ua.map(q => q / ul);
      return (x, y, z) => { const p = [x - e[0], y - e[1], z - e[2]], f = p[0] * n[0] + p[1] * n[1] + p[2] * n[2], r = Math.hypot(...p), side = (p[0] * inn[0] + p[1] * inn[1] + p[2] * inn[2]) / (r + 1e-5), su = (x - S0[0]) * un[0] + (y - S0[1]) * un[1] + (z - S0[2]) * un[2];
        let arm = smin(U(x, y, z), F(x, y, z), 0.045); if (Math.abs(arm) < 0.03) { const q = f > -su + ul ? f : 0;
          arm += 0.009 * win(r, 0.02, 0.045, 0.085, 0.15) * sm(side * 1.4 + 0.15) * valley((f - (ul - su)) * 62 + 0.6) /* creases fanning out of the bent elbow */
            + 0.005 * win(f, 0.05, 0.08, 0.13, 0.17) * valley(f * 120 + side * 2.4) + 0.0055 * win(su, 0.03, 0.07, 0.12, 0.2) * valley(su * 74 + 2.2 * (x * s * 8)) + dents(x, y, z, 0.0015, s + 2) - 0.0045 * sm((f - ln + 0.04) / 0.016); /* hem band: a soft step, wider than the grid (a sharp one came out jagged) */ }
        arm = smax(arm, f - ln, 0.008); arm = smax(arm, -smax(I(x, y, z), ln - 0.05 - f, 0.006), 0.006); /* the sleeve is open: the wrist goes up inside it */
        return [arm, T(x, y, z), 0.012 + 0.07 * (1 - sm((su - 0.02) / 0.13)) * (1 - sm(f / 0.05))]; }; });
    const f = (x, y, z) => { const w = W(y); let t = oval(x, z - w[3], w[1], w[2]); const l = L[0](x, y, z), r = L[1](x, y, z); t = smin(smin(t, l[1], 0.06), r[1], 0.06);
      if (Math.abs(t) < 0.03) { const an = Math.atan2(x, z), fr = sm((z - 0.02) / 0.08), ax = Math.abs(x);
        t += 0.0085 * win(y, 0.735, 0.76, 0.8, 0.95) * valley(an * 8 + 1.1 * Math.sin(an * 2.3 + 0.6)) /* gathered into the belt */
          + 0.0062 * fr * win(y, 0.76, 0.86, 1.12, 1.24) * valley((x - 0.5 * (1.24 - y) * lerp(-0.3, 0.22, sm((x + 0.09) / 0.2)) - 0.012) * 58 + 0.5 * Math.sin(y * 11)) /* long falls of cloth from the shoulders to the belt, not mirrored (mirrored folds read as muscles) */
          + 0.0022 * fr * win(y, 1.12, 1.16, 1.2, 1.25) * valley((y + 1.6 * x * x) * 90) + dents(x, y, z, 0.0015, 1); }
      t = smax(smax(t, BELT - 0.02 - y, 0.008), y - 1.315, 0.01); let d = smin(smin(t, l[0], l[2]), r[0], r[2]); if (d < 0.02) for (const { e, c, H } of PR) { let o = 0, m = -1; for (let i = 0; i < 3; i++) { const q = Math.abs(e[i] * x + e[4 + i] * y + e[8 + i] * z + e[12 + i] - c[i]) - H[i]; o += Math.max(0, q) ** 2; m = i ? Math.max(m, q) : q; } d = smax(d, 0.0015 - (o ? Math.sqrt(o) : m), 0.01); } return d; };
    const P = A.flatMap(a => [a.e, a.c]), lo = [-0.36, BELT - 0.03, -0.24], hi = [0.36, 1.34, 0.24]; for (const p of P) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i] - 0.11); hi[i] = Math.max(hi[i], p[i] + 0.11); }
    up.geometry.dispose(); up.geometry = sculpt(f, lo, hi, h, uv);
    { const Q = up.geometry.attributes.position; for (const { e, c, H } of PR) for (let j = 0; j < Q.count; j++) { const x = Q.getX(j), y = Q.getY(j), z = Q.getZ(j); let ax = -1, q = -1e9, sg = 1; for (let i = 0; i < 3; i++) { const w = e[i] * x + e[4 + i] * y + e[8 + i] * z + e[12 + i] - c[i], g = Math.abs(w) - H[i]; if (g > q) { q = g; ax = i; sg = Math.sign(w) || 1; } }
        if (q < 0) { const m = (0.001 - q) * sg; Q.setXYZ(j, x + e[ax] * m, y + e[4 + ax] * m, z + e[8 + ax] * m); } } } /* thin cuff edges the grid cannot resolve: pushed out of the wood */
    return up; };
  R.updateRobe(); R.robeParts = { up, lap: lapM }; return R; }

/* hair down to the nape in one sculpted piece of locks (the cap ended like a helmet above a bare neck), and a real ear bowl inside the ring of the ear */
export function sculptNape(R, { hair, skin, h = 0.0062 }) {
  const SZ = 0.94, g = R.head.children.find(o => { let f = false; o.traverse(q => { if (q.userData.skull) f = true; }); return f; }), host = g && !g.isMesh ? g : R.head;
  const f = (x, y, z) => { const an = Math.atan2(x, -z), rs = Math.max(hr(Math.max(0.02, y)), 0.905 * hr(0.17) - 0.35 * Math.max(0, 0.1 - y)), lk = an * 13 + 0.9 * Math.sin(y * 17 + an * 2) + 0.4 * Math.sin(an * 5);
    let d = oval(x, z / SZ, rs, rs) - (0.036 - 0.014 * sm((y - 0.3) / 0.13)); d += 0.012 * valley(lk) * sm((0.42 - y) / 0.1) + 0.003 * Math.sin(lk * 2.7 + 1) + dents(x, y, z, 0.0012, 6);
    const low = 0.012 + 0.022 * Math.pow(Math.abs(Math.sin(lk / 2)), 0.7) * -1 + 0.05 * Math.pow(Math.abs(an) / 1.3, 3); /* lock tips of different length, shorter toward the ears */
    d = smax(d, low - y, 0.018); d = smax(d, y - 0.43, 0.02); return smax(d, z + 0.062 + 0.05 * sm((0.16 - y) / 0.16), 0.022); };
  const m = M(sculpt(f, [-0.34, -0.05, -0.36], [0.34, 0.46, 0.0], h, (x, y, z) => [Math.atan2(x, -z), y]), clay(hair, { roughness: 0.62 }), host); m.userData.hair = true; m.userData.part = 'hair';
  R.head.traverse(o => { if (o.isMesh && o.geometry.type !== 'SphereGeometry' && Math.abs(Math.abs(o.position.x) - 0.012) < 1e-6 && Math.abs(o.rotation.y - Math.PI / 2) < 1e-6 && !o.userData.bowl) { const b = M(new THREE.SphereGeometry(0.05, 28, 20), clay(new THREE.Color(skin).multiplyScalar(0.86).getStyle()), o.parent); b.scale.set(0.22, 1.02, 0.9); b.position.x = o.position.x * 0.2; b.userData.bowl = true; o.userData.bowl = true; } });
  return m; }
