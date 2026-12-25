// L89 for the set: throne, floor and rug built like David's face: few thick, clean shapes, real thickness, rolled edges. For approval behind ?set2.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { M, clay, lathe } from './claychar.js';
const rb = (w, h, d, r, m, p) => M(new RoundedBoxGeometry(w, h, d, 6, r), m, p);
const arch = (w, y0, yS) => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, y0); s.lineTo(r, y0); s.lineTo(r, yS); s.absarc(0, yS, r, 0, Math.PI, false); s.lineTo(-r, y0); return s; };
const slab = (sh, depth, bevel, m, p) => M(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 8, curveSegments: 64 }), m, p);

/* the throne: origin and seat as in throne.html (seat top 0.5, back at z -0.38). old = parts it replaces */
export function throneChair(throne, { wood, red, gold, seatTop = 0.5 }) {
  for (const o of throne.children) if (o.isMesh) { const g = o.geometry.parameters || {}, t = o.geometry.type; const back = Math.abs(o.position.z + 0.38) < 0.001 || Math.abs(o.position.z + 0.28) < 0.001, post = Math.abs(o.position.z - 0.28) < 0.001 && Math.abs(Math.abs(o.position.x) - 0.41) < 0.001, stool = Math.abs(o.position.z - 0.81) < 0.001; if (back || post || stool) { o.visible = false; o.userData.noQC = true; } }
  const W = clay(wood, { roughness: 0.5 }), WD = clay(new THREE.Color(wood).multiplyScalar(0.78).getStyle(), { roughness: 0.55 }), R = clay(red, { roughness: 0.62 }), G = clay(gold, { roughness: 0.36 });
  const b = slab(arch(0.98, 0.06, 1.62), 0.07, 0.035, W, throne); b.position.z = -0.47;
  /* a thick rolled gold rim around the arch, like the rim of the crown */
  { const P = [], r = 0.445; for (let y = 0.22; y < 1.62; y += 0.1) P.push([r, y]); for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI; P.push([Math.cos(a) * r, 1.62 + Math.sin(a) * r]); } for (let y = 1.52; y > 0.2; y -= 0.1) P.push([-r, y]);
    M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, -0.345))), 240, 0.03, 18, false), G, throne); for (const q of [P[0], P[P.length - 1]]) M(new THREE.SphereGeometry(0.042, 28, 20), G, throne).position.set(q[0], q[1], -0.345); /* the rim ends in a ball, never in a cut */ }
  /* one deep cushion */
  const pad = slab(arch(0.76, 0.5, 1.6), 0.02, 0.055, R, throne); pad.position.z = -0.364; /* clear of the cloak */
  /* turned posts with ball tops: the back stands between them; the same turning for the front legs */
  const turn = (H, r) => [[0, 0], [r * 1.35, 0], [r * 1.5, 0.02], [r * 1.5, 0.05], [r * 1.2, 0.075], [r * 0.9, 0.11], [r, H * 0.3], [r * 1.12, H * 0.5], [r, H * 0.72], [r * 0.86, H - 0.13], [r * 1.3, H - 0.1], [r * 1.36, H - 0.075], [r * 1.3, H - 0.05], [r * 0.95, H - 0.03], [r * 0.95, H], [0, H]];
  for (const s of [-1, 1]) { const p = M(lathe(turn(1.62, 0.052), 56), W, throne); p.position.set(0.52 * s, 0, -0.42); const f = M(new THREE.SphereGeometry(0.082, 40, 28), G, throne); f.position.set(0.52 * s, 1.69, -0.42);
    const l = M(lathe(turn(seatTop + 0.255, 0.043), 56), W, throne); l.position.set(0.41 * s, 0, 0.27); }
  /* a carved front board under the seat with a gold line */
  const br = rb(0.72, 0.09, 0.05, 0.022, WD, throne); br.position.set(0, seatTop - 0.12, 0.2); const gl = M(new THREE.CapsuleGeometry(0.0135, 0.6, 8, 20), G, throne); gl.rotation.z = Math.PI / 2; gl.position.set(0, seatTop - 0.12, 0.228); }

/* a floor of real stone slabs: pillowed edges, narrow joints, each a little different. area [x0, x1, z0, z1] */
export function stoneFloor(scene, floor, { area, tone = '#c9a878', joint = '#7d5c3e', seed = 5 }) { floor.position.y = -0.03; floor.material = clay(joint, { roughness: 0.9 }); let q = seed; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, [x0, x1, z0, z1] = area, g = new THREE.Group(); g.name = 'floor'; scene.add(g);
  const cols = [0, 1, 2, 3, 4].map(k => clay(new THREE.Color(tone).offsetHSL((k - 2) * 0.004, (k - 2) * 0.02, (k - 2) * 0.018).getStyle(), { roughness: 0.62 })); let z = z0, row = 0;
  while (z < z1) { const d = 0.52 + 0.2 * rnd(); let x = x0 - (row % 2 ? 0.45 : 0.1) - rnd() * 0.2; while (x < x1) { const w = 0.62 + 0.5 * rnd(), s = rb(w - 0.016, 0.07, d - 0.016, 0.022, cols[Math.floor(rnd() * 5)], g); s.position.set(x + w / 2, -0.035 - 0.004 * rnd(), z + d / 2); s.castShadow = false; x += w; } z += d; row++; } return g; }

/* the rug: thick, with a rolled border and tassels; keeps its woven picture */
export function thickRug(rug, { gold }) { rug.geometry.computeBoundingBox(); const bb = rug.geometry.boundingBox, w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z, G = clay(gold, { roughness: 0.6 }); rug.scale.y = 1.5;
  for (const s of [-1, 1]) { const e = M(new THREE.CapsuleGeometry(0.02, d - 0.04, 8, 18), G, rug.parent); e.rotation.set(Math.PI / 2, 0, 0); const h = new THREE.Group(); h.position.copy(rug.position); h.rotation.copy(rug.rotation); rug.parent.add(h); h.add(e); e.position.set(s * (w / 2 - 0.004), 0.007, 0);
    const e2 = M(new THREE.CapsuleGeometry(0.02, w - 0.04, 8, 18), G, h); e2.rotation.z = Math.PI / 2; e2.position.set(0, 0.007, s * (d / 2 - 0.004)); for (let x = -w / 2 + 0.05; x < w / 2 - 0.02; x += 0.0583) { const t = M(new THREE.CapsuleGeometry(0.0125, 0.06, 6, 14), G, h); t.rotation.set(Math.PI / 2, 0, 0.12 * Math.sin(x * 90)); t.position.set(x, 0.001, s * (d / 2 + 0.05)); } } }

/* the step under the throne: one thick rounded tread, carried by separate blocks set back under it, in the floor's own family of stone. Codex's idea, warmer and bolder. Top stays at 0.2 (David sits on it) */
export function warmStep(scene, dais, { tone = '#d3b485', under = '#b8935f' }) { dais.visible = false; const g = new THREE.Group(); g.name = 'step'; g.position.set(dais.position.x, 0, dais.position.z); scene.add(g); const w = 2.4, d = 1.7;
  const tread = rb(w, 0.112, d, 0.05, clay(tone, { roughness: 0.62 }), g); tread.position.y = 0.144; tread.name = 'tread';
  const c = ['', 1, 2].map((_, k) => clay(new THREE.Color(under).offsetHSL((k - 1) * 0.004, 0, (k - 1) * 0.022).getStyle(), { roughness: 0.7 })), W = [0.52, 0.66, 0.5, 0.58], s0 = 0.012, tot = W.reduce((a, b) => a + b, 0) + s0 * 3; let x = -tot / 2;
  W.forEach((bw, k) => { const b = rb(bw, 0.13, 0.3, 0.03, c[k % 3], g); b.position.set(x + bw / 2, 0.065, d / 2 - 0.19); x += bw + s0; });
  for (const s of [-1, 1]) { let z = d / 2 - 0.35; [0.56, 0.62].forEach((bd, k) => { const b = rb(0.3, 0.13, bd, 0.03, c[(k + 1) % 3], g); b.position.set(s * (tot / 2 - 0.15), 0.065, z - bd / 2 - s0); z -= bd + s0; }); }
  return g; }

/* Codex's runner with its lozenges as forms: each a thick, rounded piece of wool with a gold-ochre one inside, set into the pile (colour per vertex left coarse, blurred edges) */
export function clearLozenges(runner, { blue = '#3c4f7a', inner = '#c99a4a' } = {}) { const pile = runner.getObjectByName('Raised wool pile'), g = pile.geometry, P = g.attributes.position, C = g.attributes.color; pile.material = pile.material.clone(); pile.material.vertexColors = false; g.deleteAttribute('color');
  for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) P.setY(i, 0.014); P.needsUpdate = true; g.computeVertexNormals();
  const loz = (a, b, r) => { const s = new THREE.Shape(), q = [[a, 0], [0, b], [-a, 0], [0, -b]], L = Math.hypot(a, b), k = r / L; q.forEach((p, i) => { const n = q[(i + 1) % 4], m = q[(i + 3) % 4], u = [p[0] + (m[0] - p[0]) * k, p[1] + (m[1] - p[1]) * k], v = [p[0] + (n[0] - p[0]) * k, p[1] + (n[1] - p[1]) * k]; i ? s.lineTo(...u) : s.moveTo(...u); s.quadraticCurveTo(p[0], p[1], v[0], v[1]); }); s.closePath(); return s; };
  for (const z of [-0.675, 0, 0.675]) for (const [a, b, c, h] of [[0.2, 0.325, blue, 0], [0.082, 0.135, inner, 0.008]]) { const m = M(new THREE.ExtrudeGeometry(loz(a, b, a * 0.2), { depth: 0.004, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.014, bevelOffset: -0.014, bevelSegments: 6, curveSegments: 14 }), clay(c, { roughness: 0.85 }), runner); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.046 + h, z); m.name = 'lozenge'; } }
