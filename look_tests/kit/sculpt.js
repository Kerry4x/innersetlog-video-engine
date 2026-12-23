// One-piece sculpted forms (L46). Shapes are described as distance fields, blended like clay (smooth union), and meshed as ONE surface:
// no visible joins between hip, thigh, knee and calf. Vertices are snapped to the exact surface and take their normals from the field, so shading is smooth.
import * as THREE from 'three';
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; };
const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const smax = (a, b, k) => -smin(-a, -b, k);
/* capsule from a to b with radius ra -> rb */
export const cone = (a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], bb = bx * bx + by * by + bz * bz; return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / bb)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t); }; };
export const ell = (c, r) => (x, y, z) => { const px = x - c[0], py = y - c[1], pz = z - c[2], k0 = Math.hypot(px / r[0], py / r[1], pz / r[2]), k1 = Math.hypot(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2])); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
/* surface nets: f(x,y,z) <= 0 is inside; box [min, max]; h = cell size; uvf(x,y,z) -> [u, v] */
export function sculpt(f, mn, mx, h, uvf) {
  const n = [0, 1, 2].map(i => Math.ceil((mx[i] - mn[i]) / h) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[id(i, j, k)] = f(mn[0] + i * h, mn[1] + j * h, mn[2] + k * h);
  const vi = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], uv = [], idx = [], C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], e = 0.0012;
  const grad = (x, y, z) => { const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...g) || 1; return g.map(v => v / l); };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const d = C.map(c => D[id(i + c[0], j + c[1], k + c[2])]); let s = 0; for (const v of d) if (v < 0) s++; if (!s || s === 8) continue;
    let x = 0, y = 0, z = 0, m = 0; for (const [a, b] of E) if ((d[a] < 0) !== (d[b] < 0)) { const t = d[a] / (d[a] - d[b]); x += C[a][0] + (C[b][0] - C[a][0]) * t; y += C[a][1] + (C[b][1] - C[a][1]) * t; z += C[a][2] + (C[b][2] - C[a][2]) * t; m++; }
    x = mn[0] + (i + x / m) * h; y = mn[1] + (j + y / m) * h; z = mn[2] + (k + z / m) * h; let g; for (let r = 0; r < 2; r++) { g = grad(x, y, z); const q = Math.max(-h * 0.5, Math.min(h * 0.5, f(x, y, z))); x -= g[0] * q; y -= g[1] * q; z -= g[2] * q; } g = grad(x, y, z);
    vi[id(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(...g); uv.push(...uvf(x, y, z)); }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = D[id(i, j, k)] < 0;
    if (a !== (D[id(i + 1, j, k)] < 0)) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !a);
    if (a !== (D[id(i, j + 1, k)] < 0)) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !a);
    if (a !== (D[id(i, j, k + 1)] < 0)) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !a); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(idx); return G; }

/* the seated lower body, in root space. S seat top, hy hip/knee height, tl thigh length, X half the leg spacing */
export function seatedLegs({ S, hy, tl, X = 0.097, skirt = false }) {
  const hips = (() => { const b = [-1, 1].map(s => ell([0.088 * s, S + 0.102, -0.055], [0.1, 0.1, 0.102])), w = ell([0, S + 0.19, -0.012], [0.168, 0.115, 0.13]); return (x, y, z) => smin(smin(b[0](x, y, z), b[1](x, y, z), 0.05), w(x, y, z), 0.09); })();
  const seat = (d, y, z) => smax(d, S + 0.002 - Math.max(0, z - 0.17) * 3 - y, 0.012); /* flattened where it rests on the chair */
  const uvLeg = (x, y, z) => [Math.atan2(Math.abs(Math.abs(x) - X), Math.max(y - hy, z - tl)) * 0.38, (z - y) * 2.2];
  if (!skirt) { /* trousers: one piece from the waist to the ankles, tapering, with a soft knee and a little calf */
    const L = [-1, 1].map(s => { const t = cone([0.092 * s, hy, 0.0], [X * s, hy - 0.004, tl - 0.012], 0.0875, 0.073), c = cone([X * s, hy - 0.012, tl - 0.006], [X * s, 0.09, tl + 0.004], 0.069, 0.056), m = ell([X * s, 0.245, tl - 0.018], [0.063, 0.095, 0.066]); return (x, y, z) => smin(smin(t(x, y, z), c(x, y, z), 0.07), m(x, y, z), 0.05); });
    const f = (x, y, z) => seat(smin(smin(L[0](x, y, z), L[1](x, y, z), 0.016), hips(x, y, z), 0.075), y, z);
    return { body: sculpt(f, [-0.23, 0.02, -0.19], [0.23, S + 0.34, tl + 0.12], 0.0068, uvLeg) }; }
  /* skirt: cloth over hips and both thighs, sagging a little between them, open at the hem just above the knees; bare legs in one piece come out of the opening */
  const lap = (x, y, z) => { const t = Math.max(0, Math.min(1, z / tl)), R = 0.098 - 0.009 * t, w = 0.092, q = Math.min(1, Math.abs(x) / w), sag = 0.016 * (1 - q * q) * sm(z / 0.2), dx = Math.max(0, Math.abs(x) - w), dz = Math.max(0, -z, z - (tl + 0.02)); return Math.hypot(dx, y - hy, dz) - (R - sag); }; /* cloth stretched across BOTH thighs: one skirt with one opening (two openings read as shorts) */
  const out = (x, y, z) => smin(lap(x, y, z), hips(x, y, z), 0.085);
  const hem = (y, z) => (z - 0.16 * (hy - y) - (tl - 0.022)) * 0.985;
  const f = (x, y, z) => { const o = out(x, y, z); let d = smax(seat(o, y, z), hem(y, z), 0.012); d = smax(d, -smax(o + 0.015, tl - 0.1 - z, 0.01), 0.012); return d; };
  const uvS = (x, y, z) => { const r = Math.hypot(x, (y - hy) * 1.6); return [Math.abs(Math.atan2(x, y - hy)) / (Math.PI * 2) * 2.4, (z - (z < 0 ? Math.max(0, 0.15 - r) : 0)) * 2.2]; };
  const G = [-1, 1].map(s => { const t = cone([X * s, hy - 0.012, tl - 0.13], [X * s, hy - 0.014, tl - 0.006], 0.068, 0.061), c = cone([X * s, hy - 0.02, tl + 0.002], [X * s, 0.075, tl + 0.006], 0.057, 0.037), m = ell([X * s, 0.262, tl - 0.014], [0.052, 0.088, 0.055]), k = ell([X * s, hy + 0.004, tl + 0.012], [0.05, 0.05, 0.05]); return (x, y, z) => smin(smin(smin(t(x, y, z), c(x, y, z), 0.06), m(x, y, z), 0.05), k(x, y, z), 0.03); });
  return { skirt: sculpt(f, [-0.24, S - 0.09, -0.19], [0.24, S + 0.34, tl + 0.05], 0.005, uvS), legs: sculpt((x, y, z) => Math.min(G[0](x, y, z), G[1](x, y, z)), [-0.19, 0.02, tl - 0.21], [0.19, hy + 0.1, tl + 0.1], 0.006, uvLeg) }; }
