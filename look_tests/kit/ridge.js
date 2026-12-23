// RIDGE (L66): the only way to make a raised line on a surface: wrinkle, brow, lid edge, mouth line, seam, crease, piping.
// Boundaries that hold by construction:
//   1. it is drawn ON a named surface: every point is projected onto it, so it follows the curve and cannot lift off or cut through
//   2. it is sunk into that surface by a fixed share of its thickness (sink 0.2 to 0.7), so there is never a gap under it
//   3. both ends are closed and rounded (or it is a full loop): no cut-off tube end can show
//   4. its thickness changes smoothly; no part is thinner than the taper asks for
// ridge(points, { on, r, sink, flat, taper, loop }) -> BufferGeometry.   on(P, N): moves P onto the surface and writes the outward normal into N.
import * as THREE from 'three';
const V = () => new THREE.Vector3();
export function ridge(points, { on, r, sink = 0.4, flat = 1, taper = 0, loop = false, N = 64, S = 16 } = {}) {
  if (!on) throw new Error('ridge: needs the surface it lies on (on)'); if (!(sink >= 0.2 && sink <= 0.7)) throw new Error('ridge: sink must be 0.2 to 0.7, or it floats / vanishes');
  const cv = new THREE.CatmullRomCurve3(points, loop), P = [], Nn = []; for (let i = 0; i <= N; i++) { const p = cv.getPointAt(loop && i === N ? 0 : i / N), n = V(); on(p, n); n.normalize(); P.push(p); Nn.push(n); }
  let L = 0; const at = [0]; for (let i = 1; i <= N; i++) { L += P[i].distanceTo(P[i - 1]); at.push(L); }
  const pos = [], idx = [], T = V(), B = V();
  for (let i = 0; i <= N; i++) { const s = at[i], e = Math.min(s, L - s); let k = 1; if (!loop) { const c = Math.min(1, e / r); k = Math.sqrt(Math.max(0, 1 - (1 - c) ** 2)); /* a round cap */ const tp = Array.isArray(taper) ? taper[s < L / 2 ? 0 : 1] : taper; /* one value, or [start, end] */ if (tp) k *= 1 - tp * (1 - Math.min(1, e / (L * 0.5))) ** 1.5; }
    T.copy(P[loop ? (i + 1) % N : Math.min(N, i + 1)]).sub(P[loop ? (i - 1 + N) % N : Math.max(0, i - 1)]).normalize(); B.crossVectors(T, Nn[i]).normalize(); const rr = Math.max(1e-5, r * k), h = rr * flat, up = h * (1 - 2 * sink);
    for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, w = Math.cos(a) * rr, y = Math.sin(a) * h + up; pos.push(P[i].x + B.x * w + Nn[i].x * y, P[i].y + B.y * w + Nn[i].y * y, P[i].z + B.z * w + Nn[i].z * y); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = a + S, a1 = i * S + (j + 1) % S, b1 = a1 + S; idx.push(a, b, a1, b, b1, a1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  { const p = g.attributes.position, n = g.attributes.normal, i = Math.floor(N / 2), k = i * S + Math.floor(S / 4), c = V().copy(P[i]).addScaledVector(Nn[i], r * flat * (1 - 2 * sink)); if ((p.getX(k) - c.x) * n.getX(k) + (p.getY(k) - c.y) * n.getY(k) + (p.getZ(k) - c.z) * n.getZ(k) < 0) { for (let q = 0; q < idx.length; q += 3) [idx[q + 1], idx[q + 2]] = [idx[q + 2], idx[q + 1]]; g.setIndex(idx); g.computeVertexNormals(); } }
  g.userData.ridge = { r, sink, length: L }; return g; }
/* surfaces: an ellipsoid (centre c, radii a b d) and a height field z = f(x, y) */
export const onEllipsoid = (c, a, b, d) => (P, N) => { const x = (P.x - c.x) / a, y = (P.y - c.y) / b, z = (P.z - c.z) / d, m = Math.hypot(x, y, z) || 1; P.set(c.x + a * x / m, c.y + b * y / m, c.z + d * z / m); N.set(x / m / a, y / m / b, z / m / d); };
export const onHeight = (f, e = 0.004) => (P, N) => { P.z = f(P.x, P.y); N.set(-(f(P.x + e, P.y) - f(P.x - e, P.y)) / (2 * e), -(f(P.x, P.y + e) - f(P.x, P.y - e)) / (2 * e), 1); };

/* EYELIDS for the robed cast: two skins that lie on the eyeball and meet, never two caps that tip over. At rest the edge is exactly the edge of the old tilted cap (the approved look). From close = 0.3 on
   the edge itself comes DOWN over the whole front and side of the eye, hinged at the back, so no white is left standing beside it, and its thick rim is one closed loop: it has no ends. */
export function wrapLids(M, e, eR, sk, { coverTop, coverLow, tubeTop, tubeLow }) {
  const LR = eR * 1.06, NA = 96, NT = 12, RS = 18, D = Math.PI / 180, mesh = {};
  const grid = (cols, rows, wrap) => { const g = new THREE.BufferGeometry(), n = (rows + 1) * cols, ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); for (let i = 0; i < rows; i++) for (let j = 0; j < cols - (wrap ? 0 : 1); j++) { const a = i * cols + j, b = a + cols, a1 = i * cols + (j + 1) % cols, b1 = a1 + cols; ix.push(a, b, a1, b, b1, a1); } g.setIndex(ix); return g; };
  const flip = g => { const x = g.index.array; for (let q = 0; q < x.length; q += 3) { const t = x[q + 1]; x[q + 1] = x[q + 2]; x[q + 2] = t; } return g; };
  mesh.up = M(grid(NT + 1, NA), sk, e); mesh.low = M(flip(grid(NT + 1, NA)), sk, e); mesh.upRim = M(grid(RS, NA, true), sk, e); mesh.lowRim = M(grid(RS, NA, true), sk, e);
  for (const m of Object.values(mesh)) { m.frustumCulled = false; m.userData.lid = true; }
  const skin = (g, edge, top) => { const p = g.attributes.position.array, n = g.attributes.normal.array; let k = 0; for (let i = 0; i <= NA; i++) { const az = (-180 + 360 * i / NA) * D, e0 = edge(az), e1 = (top ? 90 : -90) * D, sk = Math.min(1, Math.max(0, (Math.abs(az) / D - 45) / 13)), Rs = top ? LR : LR + (0.94 * eR - LR) * sk * sk * (3 - 2 * sk); /* the lower skin slips inside the eyeball where its rim ends: no corner beside the pill */ for (let j = 0; j <= NT; j++) { const el = e0 + (e1 - e0) * (j / NT) ** 0.9, c = Math.cos(el); n[k] = c * Math.sin(az); n[k + 1] = Math.sin(el); n[k + 2] = c * Math.cos(az); for (let q = 0; q < 3; q++) p[k + q] = n[k + q] * Rs; k += 3; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); g.boundingBox = null; };
  const rim = (g, edge, r, A = 180) => { const p = g.attributes.position.array, n = g.attributes.normal.array, C = [], b = V(), t = V(); let k = 0; for (let i = 0; i <= NA; i++) { const az = (-A + 2 * A * i / NA) * D, el = edge(az), c = Math.cos(el); C.push(new THREE.Vector3(c * Math.sin(az), Math.sin(el), c * Math.cos(az))); }
    for (let i = 0; i <= NA; i++) { t.copy(C[i === NA ? (A < 180 ? NA : 1) : i + 1]).sub(C[i === 0 ? (A < 180 ? 0 : NA - 1) : i - 1]).normalize(); b.crossVectors(C[i], t).normalize(); for (let j = 0; j < RS; j++) { const a = j / RS * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), rr = r(-A + 2 * A * i / NA); for (const [q, ax] of [[0, 'x'], [1, 'y'], [2, 'z']]) { n[k + q] = C[i][ax] * x + b[ax] * y; p[k + q] = C[i][ax] * LR + n[k + q] * rr; } k += 3; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); g.boundingBox = null; };
  const capEdge = (rx, rz, cover, low) => { const s = low ? -1 : 1, px = -Math.sin(rz), py = Math.cos(rz) * Math.cos(rx), pz = Math.cos(rz) * Math.sin(rx), C = Math.cos(Math.PI * cover); return az => { const B = px * Math.sin(az) + pz * Math.cos(az), A = s * py, m = Math.hypot(A, B); return s * (Math.asin(Math.max(-1, Math.min(1, C / m))) - Math.atan2(B, A)); }; };
  const hinge = az => { const a = Math.min(1, Math.max(0, (Math.abs(az) / D - 60) / 90)); return 1 - a * a * (3 - 2 * a); };
  let last = ''; const F = { mesh, state: null, set({ topX, topZ, lowX, lowZ, drop, shut, thin = 0 }) { const key = [topX, topZ, lowX, lowZ, drop, shut, thin].join(); mesh.upRim.visible = mesh.lowRim.visible = !shut; if (key === last) return; last = key;
    const u0 = capEdge(topX, topZ, coverTop, false), l0 = capEdge(lowX, lowZ, coverLow, true), low = az => l0(az), up = az => Math.max(low(az) + 2 * D, u0(az) - drop * hinge(az));
    skin(mesh.up.geometry, up, true); skin(mesh.low.geometry, low, false); const thinAt = (a0, a1) => az => { const t = Math.min(1, Math.max(0, (Math.abs(az) - a0) / (a1 - a0))); return 1 - 0.97 * t * t * (3 - 2 * t); }, tu = thinAt(100, 150); /* the upper rim thins out into the lid skin before it passes behind the eye */
    const AL = 60, half = Math.cos(low(0)) * AL * D * LR, cap = az => { const d = Math.max(0, 1 - Math.abs(az) / AL) * half, c = Math.min(1, d / tubeLow); return Math.max(1e-3, Math.sqrt(1 - (1 - c) ** 2)); }; /* the lower rim is a pill lying on the eye: it stops before the corner with two round, closed ends */
    rim(mesh.upRim.geometry, up, az => tubeTop * (1 - 0.3 * thin) * tu(az)); rim(mesh.lowRim.geometry, low, az => tubeLow * cap(az), AL); F.state = { up: up(0) / D, low: low(0) / D }; } };
  return F; }
