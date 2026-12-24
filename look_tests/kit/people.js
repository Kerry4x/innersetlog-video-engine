// kit/people.js: many different people from one kit. buildPerson(o) = buildCharacter(o) + build of the body, height, headcloth, veil, short tunic, staff.
//   belly 0..0.14 (round front), broad -0.05..0.08 (shoulders), tall 0.86..1.1, stoop 0..0.3, hem 0.1 (long) .. 0.5 (knee), headwear, staff, stripes
// Kept apart from claychar.js so the approved David and Nathan do not change.
import * as THREE from 'three';
import { buildCharacter, clay, M, lathe } from './claychar.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), sm = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* push every body mesh (robe, belt, knot, cloak, collar) by one field, so clothes stay on the body whatever its build */
function shape(R, { belly = 0, broad = 0 }) { if (!belly && !broad) return; const v = V(), inv = new THREE.Matrix4(), m4 = new THREE.Matrix4(), skip = new Set([R.head, ...R.arms.map(a => a.sh)]);
  const f = p => { const y = p.y, r = Math.hypot(p.x, p.z); if (r < 1e-4) return; const c = p.z / r, bump = Math.exp(-(((y - 0.78) / 0.24) ** 2)), front = 0.42 + 0.58 * sm(c, -0.3, 0.8), sh = sm(y, 0.85, 1.12) * (1 - sm(y, 1.2, 1.3));
    const k = Math.min(1, r / 0.18), dr = belly * bump * front * k, dx = broad * sh * (p.x / r) * k + broad * 0.35 * (1 - sh) * (p.x / r) * k * sm(y, 0.2, 0.6); p.x += p.x / r * dr + dx; p.z += p.z / r * dr; };
  for (const o of R.body.children) { if (skip.has(o) || !o.isMesh) continue; o.updateMatrix(); m4.copy(o.matrix); inv.copy(m4).invert(); const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m4); f(v); v.applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); } P.needsUpdate = true; o.geometry.computeVertexNormals(); }
  for (const a of R.arms) a.sh.position.x += broad * a.s; }
/* a cloth that lies over the skull and falls: rays from inside the head find the head and hair, the cloth stays a set distance outside them */
function headcloth(R, { color, band, len = 0.36, veil = false, face = 0.62, puff = 0.026 }) { const head = R.head, g = new THREE.Group(); head.add(g); head.updateWorldMatrix(true, true); const inv = head.matrixWorld.clone().invert(), T = []; head.traverse(o => { if (o.isMesh && o.visible && !o.userData.eyeball && !o.userData.lid && !(R.beardMeshes || []).includes(o)) T.push(o); });
  const rc = new THREE.Raycaster(), O = V(0, 0.33, 0), NA = 96, NU = 34, mat = clay(color, { side: THREE.DoubleSide, roughness: 0.85, bumpScale: 0.25 }), P = [], I = [], w0 = O.clone().applyMatrix4(head.matrixWorld), n3 = new THREE.Matrix3().setFromMatrix4(head.matrixWorld);
  const reach = d => { T.forEach(o => { for (const m of [].concat(o.material)) m.side = THREE.DoubleSide; }); rc.set(w0, d.clone().applyMatrix3(n3).normalize()); const h = rc.intersectObjects(T, false); let m = 0; for (const q of h) { const L = q.point.clone().applyMatrix4(inv).sub(O).length(); if (L < 0.44 && L > m && (d.y > -0.15 || L < 0.3)) m = L; } return m; };
  const R0 = []; for (let j = 0; j <= NU; j++) { const el = Math.PI / 2 * (1 - j / NU); R0.push([]); for (let i = 0; i < NA; i++) { const a = i / NA * Math.PI * 2, d = V(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)); R0[j].push(Math.max(reach(d), 0.2) + puff); } }
  for (let q = 0; q < 6; q++) for (let j = 1; j < NU; j++) for (let i = 0; i < NA; i++) { const a = (R0[j][(i + 1) % NA] + R0[j][(i + NA - 1) % NA] + R0[j - 1][i] + R0[j + 1][i]) / 4; R0[j][i] = Math.max(R0[j][i], a); } /* smooth outward only: never cuts in */
  const NF = 22, rowsN = NU + NF; for (let j = 0; j <= rowsN; j++) for (let i = 0; i <= NA; i++) { const ii = i % NA, a = ii / NA * Math.PI * 2, c = Math.cos(a); let x, y, z;
      if (j <= NU) { const el = Math.PI / 2 * (1 - j / NU), r = R0[j][ii]; x = Math.sin(a) * Math.cos(el) * r; y = O.y + Math.sin(el) * r; z = Math.cos(a) * Math.cos(el) * r; }
      else { const t = (j - NU) / NF, r = R0[NU][ii], fold = 1 + 0.05 * t * Math.sin(a * 11), out = 1 + 0.16 * sm(t, 0.35, 1) * (veil ? 1.25 : 1); x = Math.sin(a) * r * out * fold; z = Math.cos(a) * r * (c > 0 ? 1 : 1.04) * out * fold; y = O.y - len * 1.5 * t; }
      /* the face stays open: at the front the cloth stops at the forehead */
      const open = sm(c, face - 0.14, face), top = veil ? 0.5 : 0.475; if (open > 0 && y < top) { const k = open; y = y + (top - y) * k; const ay = Math.asin(Math.min(1, Math.max(0, (top - O.y) / 0.3))), jj = Math.round((1 - ay / (Math.PI / 2)) * NU), r = R0[Math.min(NU, jj)][ii]; const X = Math.sin(a) * Math.cos(ay) * r, Z = Math.cos(a) * Math.cos(ay) * r; x += (X - x) * k; z += (Z - z) * k; }
      P.push(x, y, z); }
  for (let j = 0; j < rowsN; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); const m = M(G, mat, g); m.userData.part = 'headcloth';
  /* a rolled edge round the opening: the cloth has thickness where we see its edge */
  if (band) { const y = 0.485, pts = []; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, el = Math.asin((y - O.y) / 0.27), jj = Math.round((1 - el / (Math.PI / 2)) * NU), r = R0[jj][Math.round(i / 72 * NA) % NA] + 0.004; pts.push(V(Math.sin(a) * Math.cos(el) * r, y + 0.012 * Math.cos(a), Math.cos(a) * Math.cos(el) * r)); } M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 144, 0.019, 14, true), clay(band, { bumpScale: 0.3 }), g).userData.part = 'headband'; }
  return g; }
/* a wound cloth hat: three soft rolls that sit on the head */
function wrapHat(R, { color, accent }) { const g = new THREE.Group(); R.head.add(g); const m = clay(color, { roughness: 0.85 }), m2 = accent ? clay(accent, { roughness: 0.85 }) : m; [[0.47, 0.236, 0.05, 0.06], [0.535, 0.222, 0.052, -0.08], [0.595, 0.17, 0.056, 0.05]].forEach(([y, r, t, rz], i) => { const q = M(new THREE.TorusGeometry(r, t, 20, 80), i === 1 ? m2 : m, g); q.rotation.set(Math.PI / 2 - 0.07, rz, 0); q.position.y = y; }); const c = M(new THREE.SphereGeometry(0.17, 40, 24), m, g); c.scale.y = 0.42; c.position.y = 0.61; return g; }
function shorten(R, hem, skin) { /* knee tunic: the robe ends at hem, legs and sandals below it */
  const G = R.robe.geometry, P = G.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0.7) P.setY(i, 0.7 - (0.7 - y) * (0.7 - hem) / 0.6); } P.needsUpdate = true; G.computeVertexNormals();
  for (const f of R.feet) f.removeFromParent(); const sk = clay(skin), so = clay('#5a3a22'); R.feet = [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(0.105 * s, 0, 0); R.root.add(L); M(lathe([[0, 0.05], [0.04, 0.055], [0.043, 0.1], [0.052, 0.2], [0.066, 0.31], [0.058, 0.4], [0.07, 0.5], [0.08, hem + 0.16], [0, hem + 0.17]], 32), sk, L);
    const ft = M(new THREE.SphereGeometry(0.068, 28, 18), sk, L); ft.scale.set(0.85, 0.5, 1.55); ft.position.set(0, 0.052, 0.05); const sole = M(new THREE.CylinderGeometry(0.066, 0.07, 0.022, 32), so, L); sole.scale.set(0.95, 1, 1.62); sole.position.set(0, 0.011, 0.05);
    for (const [y, z, r, rx] of [[0.066, 0.085, 0.056, 0.35], [0.1, 0, 0.046, Math.PI / 2]]) { const t = M(new THREE.TorusGeometry(r, 0.008, 8, 32), so, L); t.position.set(0, y - (rx < 1 ? 0.014 : 0), z); t.rotation.x = rx; if (rx < 1) t.scale.set(1, 0.72, 1); } return L; }); }
export function buildPerson(o) { const { belly, broad, tall = 1, stoop = 0, hem = 0.1, headwear, staff, headBig = 1, ...c } = o, R = buildCharacter(c); R.opts = o;
  if (hem > 0.12 && !c.seated) shorten(R, hem, c.skin || '#c8784e'); shape(R, { belly, broad }); if (headBig !== 1) R.head.scale.multiplyScalar(headBig); R.root.updateMatrixWorld(true);
  if (headwear) R.headwear = headwear.type === 'wrap' ? wrapHat(R, headwear) : headcloth(R, headwear);
  R.root.scale.setScalar(tall); if (stoop) { R.setBody && R.setBody({ lean: stoop }); }
  if (staff) { const W = new THREE.Group(); R.root.add(W); M(lathe([[0, 0], [0.017, 0], [0.018, 0.5], [0.0165, 1.2], [0.02, staff.h || 1.5], [0, (staff.h || 1.5) + 0.018]], 20), clay('#6b4a2c', { bumpScale: 1.2 }), W); R.staff = W; }
  return R; }
