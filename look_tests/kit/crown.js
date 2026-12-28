// The one crown of the kit (L148): band and points are ONE piece of gold. The points used to be cones set on the band: they stood out over its edge inside and outside.
//   crownPiece({ top, bottom, h, point }) -> Group, y = 0 at the middle of the band. Every crown (on a head, on a cushion) is made here.
import * as THREE from 'three'; import { clay, M } from './claychar.js';
export function crownPiece({ top = 0.222, bottom = 0.245, h = 0.085, point = 0.085, n = 8, wide = 0.135 /* half the foot of a point, radians */, thick = 0.0085, turn = 0, gem = 0.014 } = {}) {
  const q = new THREE.Group(), gold = clay('#d6a640', { roughness: 0.38 }), C = n * 48, ROW = 26, CAP = 8, P = [], I = [], per = 6.28318530718 / n;
  const up = a => { let d = ((a - turn) % per + per) % per; d = Math.min(d, per - d) / wide; if (d >= 1) return 0; const t = 1 - d; return Math.min(1, 1.03 * t * (0.62 + 0.38 * t) + 0.03 * Math.min(1, t * 8)); }; /* slightly hollow sides, a blunt tip */
  /* one closed ring of points per column: up the outside, over the top, down the inside */
  const half = i => { const L = []; for (let j = 0; j <= ROW; j++) L.push([j / ROW, 1]); for (let j = 1; j < CAP; j++) L.push([1, Math.cos(j / CAP * Math.PI), Math.sin(j / CAP * Math.PI)]); for (let j = ROW; j >= 0; j--) L.push([j / ROW, -1]); return L; }, S = half(), K = S.length;
  for (let i = 0; i < C; i++) { const a = i / C * 6.28318530718, e = up(a), H = h + point * e; for (const [v, side, cap = 0] of S) { const y = v * H, k = Math.max(0, (y - h) / point), th = thick * (1 - 0.62 * k), r = (y < h ? bottom + (top - bottom) * y / h : top) + side * th; P.push(Math.cos(a) * r, y - h / 2 + cap * th * 0.9, Math.sin(a) * r); } }
  for (let i = 0; i < C; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = ((i + 1) % C) * K + j, c = i * K + (j + 1) % K, d = ((i + 1) % C) * K + (j + 1) % K; I.push(a, c, b, b, c, d); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(P.map((_, i) => 0).slice(0, P.length / 3 * 2), 2)); G.setIndex(I); G.computeVertexNormals(); M(G, gold, q).name = 'crown band';
  /* the two raised rims lie round the band; the points rise out of the upper one */
  for (const [y, r] of [[h / 2 - 0.004, top], [-h / 2 + 0.004, bottom]]) { const t = M(new THREE.TorusGeometry(r, thick * 1.42, 16, 144), gold, q); t.rotation.x = Math.PI / 2; t.position.y = y; }
  const red = clay('#8a1c2a', { roughness: 0.25, bumpScale: 0 }), mid = (top + bottom) / 2; for (let i = 0; i < n; i++) { const a = turn + i * per, j = M(new THREE.SphereGeometry(gem, 22, 16), red, q); j.position.set(Math.cos(a) * (mid + thick * 1.05), 0, Math.sin(a) * (mid + thick * 1.05)); }
  q.name = 'crown'; return q; }
