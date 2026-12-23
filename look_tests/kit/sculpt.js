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

/* L48 hand-made surface: thumb dents (soft, uneven, ~5 cm) and pressed creases. Added to a distance field: + sinks, - bulges */
export const dents = (x, y, z, a = 0.0015, p = 0) => a * (Math.sin(x * 61 + 1.3 * Math.sin(y * 37 + p) + p) * Math.sin(y * 53 + 1.7 + p * 2) + Math.sin(z * 57 + 1.1 * Math.sin(x * 41) + p * 3) * Math.sin(y * 31 + z * 29) * 0.8);
const valley = (u) => { const c = Math.cos(u); return Math.pow(0.5 + 0.5 * c, 3); }; /* thin pressed line, broad soft roll between lines */
const win = (v, a, b, c, d) => sm((v - a) / (b - a)) * (1 - sm((v - c) / (d - c)));
/* the seated lower body, in root space. S seat top, hy hip/knee height, tl thigh length, X half the leg spacing */
export function seatedLegs({ S, hy, tl, X = 0.097, skirt = false }) {
  const hips = (() => { const b = [-1, 1].map(s => ell([0.088 * s, S + 0.102, -0.055], [0.1, 0.1, 0.102])), w = ell([0, S + 0.19, -0.012], [0.168, 0.115, 0.13]); return (x, y, z) => smin(smin(b[0](x, y, z), b[1](x, y, z), 0.05), w(x, y, z), 0.09); })();
  const seat = (d, y, z) => smax(d, S + 0.002 - Math.max(0, z - 0.17) * 14 - y, 0.012); /* flattened where it rests on the chair */
  const uvLeg = (x, y, z) => [Math.atan2(Math.abs(Math.abs(x) - X), Math.max(y - hy, z - tl)) * 0.38, (z - y) * 2.2];
  if (!skirt) { /* trousers: one piece from the waist to the ankles, tapering, with a soft knee and a little calf */
    const L = [-1, 1].map(s => { const t = cone([0.092 * s, hy, 0.0], [X * s, hy - 0.004, tl - 0.012], 0.0875, 0.076), c = cone([X * s, hy - 0.012, tl - 0.004], [X * s, 0.05, tl + 0.003], 0.072, 0.08); return (x, y, z) => smin(t(x, y, z), c(x, y, z), 0.06); }); /* a straight, roomy leg */
    const f = (x, y, z) => { const sd = x < 0 ? -1 : 1, lx = (x - X * sd) * sd, dz = z - tl, HEM = 0.05 + 0.385 * Math.max(0, Math.min(0.15, dz + 0.05)); /* L50: the hem drapes down over the heel and rests just above the laces (close, never touching: too high reads as floating) */ let d = seat(smin(smin(L[0](x, y, z), L[1](x, y, z), 0.016), hips(x, y, z), 0.075), y, z); if (d > 0.03) return d; if (d < -0.03) return smax(smax(d, HEM - y, 0.005), -smax(d + 0.0095, y - 0.15, 0.004), 0.005);
      const ph = sd * 0.9, ankle = win(y, HEM + 0.035, HEM + 0.055, 0.17, 0.26), knee = win(y, hy - 0.16, hy - 0.09, hy - 0.03, hy + 0.05) * sm((-dz + 0.02) / 0.06), hip = win(z, -0.02, 0.03, 0.07, 0.15) * sm((y - hy + 0.05) / 0.06);
      d += 0.0062 * ankle * valley((y + 0.30 * lx - 0.22 * Math.abs(dz + 0.01) + 0.006 * Math.sin(lx * 60 + ph)) * 190 + ph) * (0.55 + 0.45 * Math.sin(Math.atan2(lx, dz) * 2 + ph)); /* the cloth stacks above the shoe */
      d += 0.0058 * knee * valley(Math.atan2(y - hy + 0.05, -dz + 0.03) * 8.5 + ph); /* creases fanning out behind the knee */
      d += 0.0048 * hip * valley((z - 0.55 * (y - hy) + 0.25 * lx) * 150 + ph); /* pulled cloth where the leg folds at the hip */
      const q = smax(y - hy, dz, 0.16); if (lx > 0.01 && y > HEM + 0.045) d += 0.0022 * Math.exp(-((q / 0.0042) ** 2)); /* outside seam */
      if (y < HEM + 0.05) d += -0.0042 * (1 - sm((y - HEM - 0.026) / 0.014)); /* turned-up hem */
      d += dents(x, y, z, 0.0016, sd); return smax(smax(d, HEM - y, 0.005), -smax(d + 0.0095, y - 0.15, 0.004), 0.005); }; /* the leg is a hollow tube at the bottom: the shoe goes up inside it */
    return { body: sculpt(f, [-0.23, 0.03, -0.19], [0.23, S + 0.34, tl + 0.12], 0.0048, uvLeg) }; }
  /* skirt: cloth over hips and both thighs, sagging a little between them, open at the hem just above the knees; bare legs in one piece come out of the opening */
  const lap = (x, y, z) => { const t = Math.max(0, Math.min(1, z / tl)), R = 0.098 - 0.009 * t, w = 0.092, q = Math.min(1, Math.abs(x) / w), sag = 0.016 * (1 - q * q) * sm(z / 0.2), dx = Math.max(0, Math.abs(x) - w), dz = Math.max(0, -z, z - (tl + 0.02)); return Math.hypot(dx, y - hy, dz) - (R - sag); }; /* cloth stretched across BOTH thighs: one skirt with one opening (two openings read as shorts) */
  const out = (x, y, z) => smin(lap(x, y, z), hips(x, y, z), 0.085);
  const hem = (y, z) => (z + 0.46 * (hy - y) - (tl - 0.05)) * 0.908; /* L49: the lower edge hangs BEHIND the knee pit, clear of the calf */
  const f = (x, y, z) => { let o = out(x, y, z); if (Math.abs(o) < 0.03) { const e = -hem(y, z), nh = win(z, 0.02, 0.12, tl - 0.05, tl + 0.02), an = Math.atan2(x, y - hy);
      o += 0.0045 * nh * valley(an * 5.2 + z * 9 + 0.7) + 0.004 * win(z, -0.03, 0.02, 0.07, 0.13) * valley((z - 0.4 * Math.abs(x)) * 140) + dents(x, y, z, 0.0014, 2) - 0.003 * (1 - sm((e - 0.02) / 0.006)) + 0.0013 * Math.exp(-(((e - 0.025) / 0.004) ** 2)); } let d = smax(seat(o, y, z), hem(y, z), 0.012); d = smax(d, -smax(o + 0.013, -hem(y, z) - 0.075, 0.01), 0.012); return d; };
  const uvS = (x, y, z) => { const r = Math.hypot(x, (y - hy) * 1.6); return [Math.abs(Math.atan2(x, y - hy)) / (Math.PI * 2) * 2.4, (z - (z < 0 ? Math.max(0, 0.15 - r) : 0)) * 2.2]; };
  const G = [-1, 1].map(s => { const t = cone([X * s, hy - 0.004, tl - 0.13], [X * s, hy - 0.01, tl - 0.006], 0.058, 0.057), c = cone([X * s, hy - 0.02, tl + 0.002], [X * s, 0.075, tl + 0.006], 0.057, 0.036), m = ell([X * s, 0.25, tl - 0.008], [0.05, 0.085, 0.052]), k = ell([X * s, hy + 0.004, tl + 0.012], [0.05, 0.05, 0.05]); const ft = foot(); return (x, y, z) => smin(smin(smin(smin(t(x, y, z), c(x, y, z), 0.06), m(x, y, z), 0.05), k(x, y, z), 0.03), ft(...toShoe(x, y, z, s, X, tl)), 0.045) + dents(x, y, z, 0.0009, s); });
  return { skirt: sculpt(f, [-0.24, S - 0.09, -0.19], [0.24, S + 0.34, tl + 0.05], 0.0046, uvS), legs: sculpt((x, y, z) => Math.min(G[0](x, y, z), G[1](x, y, z)), [-0.2, 0.0, tl - 0.21], [0.2, hy + 0.1, tl + 0.21], 0.0052, uvLeg) }; }

/* ---------------- shoes (L48): a chunky toe, a separate flat sole with a groove, real construction (toe cap, tongue, laces / strap) ----------------
   Shoe space: x across, y up from the floor, z toward the toe, origin under the ankle. */
const TOE = 0.13, CA = Math.cos(TOE), SA = Math.sin(TOE);
export function toShoe(x, y, z, s, X, tl) { const dx = x - X * s, dz = z - tl - 0.004; return [(dx * CA - dz * SA * s) * s, y, dx * SA * s + dz * CA]; } /* x > 0 is the OUTER side of either foot */
/* L49 a left and a right foot: the arch curves in on the inner side only, the outer side is one gentle outward curve, the toe leans to the big toe */
const bend = (z) => 0.0075 * Math.exp(-(((z - 0.05) / 0.042) ** 2)) - 0.015 * sm((z - 0.085) / 0.1); /* feet turned out a little */
const foot = () => { const t = ell([0, 0.04, 0.108], [0.046, 0.033, 0.062]), h = ell([0, 0.05, -0.004], [0.041, 0.047, 0.048]), i = cone([0, 0.066, 0.012], [0, 0.044, 0.09], 0.04, 0.034); return (x0, y, z) => { const x = x0 - bend(z); return smax(smin(smin(t(x, y, z), h(x, y, z), 0.04), i(x, y, z), 0.04), 0.014 - y, 0.006); }; };
const print2 = (x0, z, r0, r1) => { const x = x0 - bend(z), t = Math.max(0, Math.min(1, (z + 0.004) / 0.122)); return Math.hypot(x, z + 0.004 - 0.122 * t) - (r0 + (r1 - r0) * t * t * (3 - 2 * t)) + 0.0025 * Math.exp(-(((t - 0.42) / 0.2) ** 2)); }; /* footprint: round heel, narrow waist, wide ball */
const uvS2 = (x, y, z) => [x * 3.2, (z + y) * 3.2], MN = [-0.09, -0.004, -0.075], MX = [0.09, 0.15, 0.21];
export function shoeParts(kind) {
  if (kind === 'flat') { const ft = foot(), side = (z) => z > 0.075 ? 0.036 + 0.12 * sm((z - 0.078) / 0.02) : z < 0.0 ? 0.036 + 0.034 * sm(-z / 0.04) : 0.036;
    const cut = (y, z) => (y - side(z)) / Math.sqrt(1 + ((side(z + 0.001) - side(z - 0.001)) / 0.002) ** 2);
    const sole = (x, y, z) => { const d = smax(print2(x, z, 0.044, 0.051), Math.abs(y - 0.0095) - 0.0085, 0.005); return z < 0.012 ? smin(d, smax(print2(x, z, 0.042, 0.05), smax(Math.abs(y - 0.009) - 0.008, z - 0.012, 0.004), 0.004), 0.004) : d; };
    const up = (x, y, z) => smax(smax(ft(x, y, z) - 0.0065 + dents(x, y, z, 0.0007, 1), cut(y, z), 0.004), 0.012 - y, 0.004);
    const strap = (x, y, z) => smax(ft(x, y, z) - 0.0098, Math.abs(z - 0.038 - (y - 0.04) * 0.25) - 0.0085, 0.005);
    const rim = (x, y, z) => Math.hypot(ft(x, y, z) - 0.005, cut(y, z)) - 0.0042;
    return { upper: [(x, y, z) => smin(smin(up(x, y, z), smax(strap(x, y, z), 0.014 - y, 0.004), 0.003), smax(rim(x, y, z), 0.014 - y, 0.004), 0.004), 0.0019], sole: [sole, 0.0036], strap }; }
  /* L50 a low canvas sneaker. The rubber (sole wall + toe cap) is ONE piece whose outline is the shoe's own outline a few mm proud, so upper and sole flow together. */
  const toe = ell([0, 0.043, 0.113], [0.0555, 0.039, 0.069]), heel = ell([0, 0.054, 0.002], [0.047, 0.052, 0.054]), ins = cone([0, 0.06, 0.022], [0, 0.044, 0.1], 0.038, 0.037), waist = ell([0.004, 0.036, 0.055], [0.05, 0.034, 0.07]);
  const body = (x0, y, z) => { const x = x0 - bend(z); return smin(smin(smin(toe(x, y, z), heel(x, y, z), 0.05), ins(x, y, z), 0.04), waist(x, y, z), 0.03) + dents(x, y, z, 0.0007, 4); };
  const topY = (x, z) => { let y = 0.13; for (let q = 0; q < 70; q++) { const d = body(x, y, z); if (d < 0.0003) break; y -= Math.max(0.0003, d * 0.8); } return y; };
  const seam = (v) => 0.0017 * Math.exp(-((v / 0.0028) ** 2));
  const upper = (x, y, z) => { let d = body(x, y, z); if (Math.abs(d) < 0.02) { const u = x - bend(z), half = 0.0165 + 0.07 * Math.max(0, 0.1 - z), g = Math.abs(u) - half, on = win(z, 0.02, 0.035, 0.128, 0.14) * sm((y - 0.045) / 0.012); /* lace panels either side of a sunken tongue */
      d += on * (0.0032 * (1 - sm((g + 0.0025) / 0.004)) - 0.0022 * sm((g + 0.001) / 0.003) * (1 - sm((g - 0.0135) / 0.003)));
      d += seam(z + 0.012 + (y - 0.05) * 0.35) + seam((z - 0.075 - (y - 0.03) * 0.9) * 0.74) * (1 - sm((y - 0.066) / 0.008)); } /* heel panel and side seam */ return smax(d, 0.02 - y, 0.004); };
  const slice = (x, z) => body(x, 0.042, z), wall = (z) => 0.031 + 0.005 * sm((z - 0.115) / 0.055) + 0.004 * sm(-(z + 0.01) / 0.04);
  const rubber = (x, y, z) => { const u = x - bend(z), b = body(x, y, z), h = wall(z), d2 = slice(x, z); let w = smax(d2 - 0.0036 - 0.0012 * (1 - sm((y - 0.004) / 0.012)), Math.abs(y - h / 2 - 0.0005) - h / 2 + 0.0005, 0.0065);
    w += 0.0014 * Math.exp(-(((y - 0.0095) / 0.0022) ** 2)); const c = (0.149 - 6.5 * u * u - z) / Math.sqrt(1 + 169 * u * u), cap = smax(smin(smax(b - 0.0026, c, 0.003), Math.hypot(b - 0.0008, c) - 0.0034, 0.004), 0.02 - y, 0.004); return smin(w, cap, 0.022); };
  const stripe = (x, y, z) => smax(rubber(x, y, z) - 0.0011, Math.abs(y - (wall(z) - 0.0105)) - 0.0021, 0.0012); /* a painted line that follows the rubber exactly, all the way round */
  const at = (u, z, up) => { const x = u + bend(z); return [x, topY(x, z) + up, z]; }, R = [0.092, 0.105, 0.118, 0.13], E = 0.0225, laces = [];
  for (let q = 0; q < 3; q++) for (const d of [1, -1]) { const P = []; for (let k = 0; k <= 14; k++) { const t = k / 14, u = d * (-E + 2 * E * t); P.push(at(u, R[q] + (R[q + 1] - R[q]) * t, 0.0012 + (d > 0 ? 0.0034 : 0.0008) * Math.sin(t * Math.PI) - (k === 0 || k === 14 ? 0.004 : 0))); } laces.push(P); }
  { const P = []; for (let k = 0; k <= 12; k++) { const t = k / 12; P.push(at(-E + 2 * E * t, R[3], 0.001 - (k === 0 || k === 12 ? 0.004 : 0))); } laces.push(P); }
  const zb = 0.0975, bow = []; for (const d of [1, -1]) { const P = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2, l = (1 - Math.cos(a)) / 2; P.push(at(d * (0.002 + 0.024 * l), zb + 0.009 * l + 0.0085 * Math.sin(a) * Math.sqrt(l), 0.0062 + 0.0045 * Math.sin(l * Math.PI))); } bow.push(P); const T = []; for (let k = 0; k <= 8; k++) { const t = k / 8; T.push(at(d * (0.002 + 0.017 * t), zb + 0.003 + 0.022 * t, 0.0066 - 0.003 * t)); } bow.push(T); }
  return { upper: [upper, 0.0026], sole: [rubber, 0.0024], stripe: [stripe, 0.0016], laces: laces.concat(bow), knot: at(0, zb, 0.0075) }; }
const cacheS = {};
export function makeShoe(kind, mats, side = 1) { const key = kind + side, c = cacheS[key] || (cacheS[key] = (() => { const P = shoeParts(kind), g = {}; for (const k of ['upper', 'sole', 'stripe']) if (P[k]) g[k] = sculpt((x, y, z) => P[k][0](x * side, y, z), MN, MX, P[k][1], uvS2); if (P.strap) { let x = 0.09; while (x > 0 && P.strap(x, 0.047, 0.04) > 0.0002) x -= Math.max(0.0002, P.strap(x, 0.047, 0.04) * 0.8); g.button = [x * side, 0.047, 0.04]; } if (P.laces) g.laces = P.laces.map(l => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(p => new THREE.Vector3(p[0] * side, p[1], p[2]))), 40, 0.0027, 10)); if (P.knot) g.knot = [P.knot[0] * side, P.knot[1], P.knot[2]]; return g; })());
  const G = new THREE.Group(), add = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); return o; }; add(c.upper, mats.upper); add(c.sole, mats.sole); if (c.stripe) add(c.stripe, mats.upper); if (c.knot) { const k = add(new THREE.SphereGeometry(0.0052, 16, 12), mats.sole); k.position.set(...c.knot); k.scale.set(1.15, 0.8, 0.95); } (c.laces || []).forEach(g => add(g, mats.sole));
  if (c.button) add(new THREE.SphereGeometry(0.0062, 16, 12), mats.buckle).position.set(...c.button); /* one button, on the outer side */
  return G; }
