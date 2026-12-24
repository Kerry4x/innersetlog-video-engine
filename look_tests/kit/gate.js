// The automatic quality GATE (library/PRODUCTION_LOOP.md, checks G1-G14), as a browser module every page plugs into.
//
//   import { installGate, H } from './kit/gate.js';
//   window.seek = (t) => ...;               // deterministic pose + camera + solve at time t (no render)
//   window.SCENE = () => ({ ... });         // the description below (called after seek, so it may close over live objects)
//   installGate();                          // adds window.GATE = { meta, run, lum, acting } used by look_tests/gate.mjs
//
// SCENE() returns (every field optional; a check with no data is reported "n/a", never "pass"):
//   name, kind: '3d' | '2d', W, H, duration (seconds, 0 for stills), camera (THREE.Camera, projection used for NDC)
//   shots:      [{ t0, t1, name, frame: [{ c: 'David', part: 'full'|'head'|'hands' }], notes }]   frame = who must be inside +-0.92 NDC
//   lines:      [[t0, t1, text]]                                       voiceover (G12)
//   characters: [{ name, root, visible(), boxes: { full, head, hands } (each () => Box3|null), faceCentres() => [V3],
//                  face() => number[] (face-rig snapshot), garments() => [{ name, lower, visible }] }]
//   g1:         { chars, world, floorY, floors, walls, allow, tol, own: [{ chars, world, tol, label }], custom() => [{part, into, depth, at?}] }
//   joints:     [{ id, measure() => number|{value, at}|null, max, unit: 'm'|'px', why }]      G2 attachment (null = not active this frame)
//   contacts:   [{ id, measure() => ..., max (m), why }]                                       G3 floating / contact
//   scale:      [{ id, a() => number|null, b() => number|null, ratio: [lo, hi], why }]         G4 (a / b must fall inside ratio)
//   gaze:       [{ id, eyes: [aimGroup], target() => V3, skip() => bool, head() => V3, max }]  G9 (aimGroup.children[0] is the eye's forward marker)
//   aim:        [{ id, from() => V3, to() => V3, target() => V3, max, active() => bool }]      G9 (a pointing arm)
//   characters[].ch (a clay rig) switches on the default-on G1 SELF check (L25): arms / hands vs torso, lower garment and each other, sweater + hem vs trousers / skirt / thighs, thighs and skirt vs shins.
//               optional per character: selfGroups { name: [Object3D] }, selfPairs [{ a, b, zones?, tol? }], selfTol, ch.selfZones [{ c: () => V3, r, why }] (real joints only: knee hinge)
//   g1.holds:   [{ id, a: hand object(s), b: held prop(s), tol, why }]   a hand against the prop it holds, with its declared contact depth
//   selfChecks: [{ id, groups: { name: [Object3D] }, pairs: [{ a, b, tol, why }], tol }]   custom sculpts (e.g. the macro phone hand) that are not clay rigs
//   declare:    { particles: [{ id, why }] }   dust / sparks that are meant to be there (G14 fails on any other THREE.Points / Sprite / tiny bright mesh)
//   allowances: [{ check, id, why }]  (documentation of designed exceptions; every one is printed in the report)
//
//   grips:      [{ id, phone, hand }]   declared one-handed grips (G15, hand anatomy: thumb among the fingers, tips on the phone)
// Geometry helpers for the pages live in `H` (visible boxes, alpha boxes of paper pieces, gap measures, face snapshots).
import * as THREE from 'three';
import { qc, qcSelf, partMeshes, gap, meshes, samples, inside, label } from './qc.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const CTX = { camera: null, W: 1080, H: 1920 };

/* ============================================================ geometry helpers (exported as H) ============================================================ */
const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
/* box of everything visible under the given objects (like Box3.setFromObject, but skipping hidden objects and transparent glow shells) */
function visibleBox(objs, { skipTransparent = true } = {}) {
  const b = new THREE.Box3(); objs = [].concat(objs);
  for (const root of objs) { if (!root) continue; root.updateWorldMatrix(true, true);
    (function walk(o) { if (!o.visible) return;
      if (o.isMesh && o.geometry && !(skipTransparent && o.material && o.material.transparent && o.material.opacity < 0.6)) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); }
      o.children.forEach(walk); })(root); }
  return b.isEmpty() ? null : b;
}
/* tighter box from vertex samples (for sizes and ratios) */
function pointsBox(objs, max = 400) { const b = new THREE.Box3(); for (const root of [].concat(objs)) { if (!root) continue; root.updateWorldMatrix(true, true); for (const m of meshes(root)) { if (!shown(m)) continue; for (const P of samples(m, max)) b.expandByPoint(P); } } return b.isEmpty() ? null : b; }
/* gap in metres between two sets of objects (0 = touching), via qc.gap */
function gapObj(a, b) { let best = Infinity; for (const x of [].concat(a)) for (const y of [].concat(b)) { if (!x || !y) continue; best = Math.min(best, gap(x, y)); } return best; }
/* how far the lowest point of the object is above y (never negative: sinking is G1's job) */
function gapY(obj, y) { const b = pointsBox(obj, 300); return b ? Math.max(0, b.min.y - y) : null; }

/* ---- 2D paper pieces: alpha boxes and rendered-alpha measures at final resolution ---- */
const aCache = new WeakMap();
function texInfo(mesh) { const img = mesh.material.map.image; let c = aCache.get(img); if (c) return c;
  const w = img.width, h = img.height, g = img.getContext ? img.getContext('2d') : null; let a = null;
  if (g) { const d = g.getImageData(0, 0, w, h).data; a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; }
  else { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, w, h).data; a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; }
  let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x] >= 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  c = { w, h, a, x0, x1, y0, y1, img }; aCache.set(img, c); return c; }
/* world box of the OPAQUE part of a visible paper piece (group from piece(): userData.mesh) */
function pieceBox(piece) { if (!piece || !shown(piece)) return null; const m = piece.userData.mesh; m.updateWorldMatrix(true, false); const t = texInfo(m), p = m.geometry.parameters, b = new THREE.Box3();
  if (t.x1 < 0) return null;
  for (const [u, v] of [[t.x0, t.y0], [t.x1 + 1, t.y0], [t.x0, t.y1 + 1], [t.x1 + 1, t.y1 + 1]]) b.expandByPoint(V3((u / t.w - 0.5) * p.width, (0.5 - v / t.h) * p.height, 0).applyMatrix4(m.matrixWorld)); return b; }
const unionBox = (bs) => { const b = new THREE.Box3(); for (const x of bs) if (x) b.union(x); return b.isEmpty() ? null : b; };

function projPx(P) { const cam = CTX.camera; cam.updateMatrixWorld(true); const v = P.clone().applyMatrix4(cam.matrixWorldInverse); const behind = v.z > -cam.near; v.copy(P).project(cam); return { x: (v.x * 0.5 + 0.5) * CTX.W, y: (1 - (v.y * 0.5 + 0.5)) * CTX.H, ndc: [v.x, v.y], behind }; }

/* rasterise a piece's alpha (>= 0.5, like the material's alphaTest) into a (2R x 2R) region of the final-resolution frame centred on px (cx, cy) */
function rasterAlpha(piece, cx, cy, R) { const m = piece.userData.mesh; m.updateWorldMatrix(true, false); const t = texInfo(m), p = m.geometry.parameters;
  const q = (x, y) => { const s = projPx(V3(x, y, 0).applyMatrix4(m.matrixWorld)); return [s.x - cx + R, s.y - cy + R]; };
  const TL = q(-p.width / 2, p.height / 2), TR = q(p.width / 2, p.height / 2), BL = q(-p.width / 2, -p.height / 2);
  const cv = document.createElement('canvas'); cv.width = cv.height = 2 * R; const g = cv.getContext('2d', { willReadFrequently: true });
  g.setTransform((TR[0] - TL[0]) / t.w, (TR[1] - TL[1]) / t.w, (BL[0] - TL[0]) / t.h, (BL[1] - TL[1]) / t.h, TL[0], TL[1]); g.drawImage(t.img, 0, 0);
  const d = g.getImageData(0, 0, 2 * R, 2 * R).data, out = new Uint8Array(4 * R * R); for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3] >= 128 ? 1 : 0;
  const pxm = Math.hypot(TR[0] - TL[0], TR[1] - TL[1]) / p.width; /* pixels per metre of this piece on screen */
  return { mask: out, pxm }; }
/* G2 (paper): is there a continuous run of paper from the head down to the body at the neck? Walks down the pixel columns around the joint anchor
   and returns the shortest transparent run between the head piece and the body piece (0 = joined). In pixels at final resolution. */
function neckGapPx(headPiece, bodyPiece, anchor, { band = 0.02, R = 200 } = {}) { if (!headPiece || !bodyPiece) return null;
  const a = projPx(anchor), A = rasterAlpha(headPiece, a.x, a.y, R), B = rasterAlpha(bodyPiece, a.x, a.y, R), N = 2 * R, bw = Math.max(1, Math.round(band * A.pxm));
  let best = Infinity;
  for (let x = R - bw; x <= R + bw; x++) { let y = R, run = 0; /* transparent pixels since the last head pixel */
    for (; y < N; y++) { if (B.mask[y * N + x]) break; if (A.mask[y * N + x]) run = 0; else run++; }
    best = Math.min(best, y >= N ? R : run); }
  return { value: best, at: anchor }; }
/* G2 (paper, generic): shortest pixel distance between the opaque pixels of two pieces near the joint (0 = they overlap) */
function nearGapPx(pa, pb, anchor, { R = 160 } = {}) { if (!pa || !pb) return null; const a = projPx(anchor), A = rasterAlpha(pa, a.x, a.y, R), B = rasterAlpha(pb, a.x, a.y, R), N = 2 * R;
  const INF = 1e9, D = new Float32Array(N * N); for (let i = 0; i < D.length; i++) D[i] = B.mask[i] ? 0 : INF;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let d = D[y * N + x]; if (d === 0) continue; if (x) d = Math.min(d, D[y * N + x - 1] + 1); if (y) { d = Math.min(d, D[(y - 1) * N + x] + 1); if (x) d = Math.min(d, D[(y - 1) * N + x - 1] + 1.414); if (x < N - 1) d = Math.min(d, D[(y - 1) * N + x + 1] + 1.414); } D[y * N + x] = d; }
  for (let y = N - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) { let d = D[y * N + x]; if (d === 0) continue; if (x < N - 1) d = Math.min(d, D[y * N + x + 1] + 1); if (y < N - 1) { d = Math.min(d, D[(y + 1) * N + x] + 1); if (x < N - 1) d = Math.min(d, D[(y + 1) * N + x + 1] + 1.414); if (x) d = Math.min(d, D[(y + 1) * N + x - 1] + 1.414); } D[y * N + x] = d; }
  let best = INF, any = false; for (let i = 0; i < D.length; i++) if (A.mask[i]) { any = true; best = Math.min(best, D[i]); }
  return any ? { value: best >= INF ? R : +best.toFixed(1), at: anchor } : null; }

/* ---- clay characters (kit/claychar.js): face snapshot and face points ---- */
function claycharFace(ch) { const e = ch.eyes[0], br = ch.brows; return [e.aim.rotation.x, e.aim.rotation.y, e.top.rotation.x, br[0].g.position.y * 20, br[0].g.rotation.z, br[1].g.position.y * 20, br[1].g.rotation.z, ch.jaw.rotation.x * 4, ch.head.rotation.x, ch.head.rotation.y, ch.head.rotation.z]; }
const claycharFaceCentres = (ch) => { ch.root.updateMatrixWorld(true); return [ch.head.localToWorld(V3(0, 0.3, 0.14)), ch.head.localToWorld(V3(0, 0.08, 0.17))]; };
/* the clay character's neck mesh (CylinderGeometry r 0.1 / 0.12, h 0.1) */
const claycharNeck = (ch) => { let n = null; ch.body.children.forEach(o => { const p = o.geometry && o.geometry.parameters; if (o.isMesh && p && p.radiusTop === 0.1 && p.radiusBottom === 0.12 && p.height === 0.1) n = o; }); return n; };

/* ---- L25 self-intersection groups of a clay character (kit/claychar.js): arms (upper arm / forearm / hand), the torso, the upper garment (sweater + ribbed hem), the lower garments
   (trousers, skirt, thighs, shins) ---- Pages may add pieces they build themselves (ch.thighs, ch.feetG, ch.skirt2, ch.selfZones) or override with c.self. */
function claycharSelf(ch, c = {}) {
  const groups = {}, tag = (m) => m.userData && m.userData.part, neck = claycharNeck(ch);
  ch.arms.forEach((a, i) => { const n = i ? 'armR' : 'armL'; groups[n + '.upper'] = a.sh.children.filter(k => k !== a.el); groups[n + '.fore'] = a.el.children.filter(k => k !== a.wr); groups[n + '.hand'] = [a.hand.g]; });
  const upper = [], hem = [], torso = [], lower = [];
  for (const k of ch.body.children) { if (!k.isMesh || k === neck) continue; const t = tag(k); if (t === 'upper') upper.push(k); else if (t === 'hem') hem.push(k); else if (t === 'pelvis' || t === 'skirt') lower.push(k); else if (t === 'collar') continue; else torso.push(k); }
  for (const L of ch.legs || []) lower.push(L); if (ch.thighs) lower.push(ch.thighs); if (ch.feetG) lower.push(ch.feetG); if (ch.skirt2) lower.push(ch.skirt2);
  const modern = upper.length > 0; groups.upper = upper.concat(hem); groups.torso = upper.concat(hem, torso); groups.lower = lower; groups.thighs = ch.thighs ? [ch.thighs] : []; groups.shins = ch.feetG ? [ch.feetG] : [];
  Object.assign(groups, c.selfGroups || {});
  const slim = ch.arms.some(a => a.el.children.some(k => k.userData && k.userData.elbow)); /* modern sleeves are slim (r 5.8 cm); the robe cast has a padded 7 cm sleeve and shoulder cap */
  const shoulder = (i) => ({ c: () => ch.arms[i].sh.getWorldPosition(V3()), r: slim ? 0.12 : 0.16, why: slim ? 'shoulder socket: the sleeve grows out of the armhole (half inside the sweater by design)' : 'shoulder socket: padded robe sleeve and shoulder cap sit in the armhole' });
  const zz = ch.selfZones || [], pairs = [];
  ch.arms.forEach((a, i) => { const n = i ? 'armR' : 'armL', o = i ? 'armL' : 'armR';
    pairs.push({ a: n + '.upper', b: 'torso', zones: [shoulder(i), ...zz] }, { a: n + '.fore', b: 'torso', zones: zz }, { a: n + '.hand', b: 'torso', zones: zz });
    for (const part of ['.upper', '.fore', '.hand']) pairs.push({ a: n + part, b: 'lower', zones: zz });
    if (i === 0) { pairs.push({ a: 'armL.fore', b: 'armR.fore', zones: zz }, { a: 'armL.hand', b: 'armR.fore', zones: zz }, { a: 'armR.hand', b: 'armL.fore', zones: zz }, { a: 'armL.upper', b: 'armR.fore', zones: zz }, { a: 'armR.upper', b: 'armL.fore', zones: zz }); } });
  if (modern) { pairs.push({ a: 'upper', b: 'lower', zones: ch.waistZone ? [...zz, ch.waistZone] : zz, why: 'the sweater and its ribbed hem sit over the lower garment' }); if (ch.thighs && ch.feetG) pairs.push({ a: 'thighs', b: 'shins', zones: [...zz, ...(ch.legZones || [])] }); if (ch.skirt2 && ch.feetG) pairs.push({ a: [ch.skirt2], b: 'shins', zones: [...zz, ...(ch.legZones || [])] }); }
  { const hair = [], brows = []; let skull = null; ch.head.traverse(o => { if (o.userData.skull) skull = o; if (o.isMesh && o.userData.hair) hair.push(o); if (o.isMesh && o.userData.brow) brows.push(o); }); if (hair.length && brows.length) { groups.hair = hair; groups.brows = brows; /* only what can be seen counts: not the back of a brow under the skin, and not a point with nothing of the other thing in front of it (swept hair is an open sheet: counting crossings sideways gave 11 cm of nothing) */
      const rc = new THREE.Raycaster(), fw = V3(), up = V3(), hidden = (P, t) => { if (skull && inside(P, skull) > 0.0005) return true; fw.set(0, 0.02, 1).transformDirection(ch.head.matrixWorld); const m = t.material, sd = m.side; m.side = THREE.DoubleSide; rc.set(up.copy(P), fw); const n = rc.intersectObject(t, false).length; m.side = sd; return n === 0; };
      pairs.push({ a: 'brows', b: 'hair', tol: 0.001, hidden, why: 'L35: eyebrows sit on the skin and never intersect the hair' }); } }
  for (const p of c.selfPairs || []) pairs.push(p);
  return { groups, pairs, tol: c.selfTol }; }
const bodyParts = { claycharSelf, visibleBox, pointsBox, gapObj, gapY, pieceBox, unionBox, neckGapPx, nearGapPx, claycharFace, claycharFaceCentres, claycharNeck, shown, projPx };
export const H = bodyParts; export const g13Rows = (S, camera) => { CTX.camera = camera; return g13(S); }; /* for tests */

/* ============================================================ the checks ============================================================ */
const LIM0 = { G1: 0.006, G2m: 0.02, G2px: 1, G3: 0.01, G5: 0.92, G6: [0.25, 0.85], G6clip: 0.98, G7std: 0.035, G7lo: 0.04, G7hi: 0.97, G8: 0.03, G9: 12, G9b: 1.03, G9c: 0.06, G11: 0.12, G12: 2 };
let LIM = { ...LIM0 };
function row(check, key, value, limit, o = {}) { /* sev > 1 = fail; the worst row of a check is the one with the highest sev */
  let sev; if (o.range) { const [lo, hi] = o.range; sev = value < lo ? lo / Math.max(value, 1e-9) : value > hi ? value / hi : Math.max(lo / Math.max(value, 1e-9), value / hi) * 0.999; }
  else if (o.min) sev = limit / Math.max(value, 1e-9); else sev = limit > 0 ? value / limit : (value > 0 ? 10 : 0);
  return { check, key, value: +(+value).toFixed(4), limit, unit: o.unit || '', sev: +sev.toFixed(3), fail: sev > 1, warn: !!o.warn, px: o.px || null, note: o.note || '' }; }
const pxOf = (at) => { if (!at) return null; if (Array.isArray(at) && at.length === 2 && !at.isVector3) return at; const P = Array.isArray(at) ? V3(...at) : at; const s = projPx(P); return s.behind ? null : [s.x, s.y]; };

/* L25: a character against ITSELF (arm vs torso, hem vs trousers, skirt vs thigh) and a hand against the prop it holds. Default-on for every clay character; c.self === false is not allowed. */
function g1self(S, rows, allowed) { let n = 0;
  const emit = (tag, r, tol) => { for (const h of r.issues) rows.push(row('G1', `${tag}${h.part} -> ${h.into}`, h.depth, tol, { unit: 'm', px: pxOf(h.at), note: `${h.points || ''} pts at ${(h.at || []).map(v => v.toFixed(2)).join(',')} ${h.why || ''}`.trim() })); for (const a of r.allowed) allowed.push({ check: 'G1', key: `${tag}${a.part} -> ${a.into}`, depth: a.depth, why: a.why }); };
  for (const c of S.characters || []) { if (!c.ch || (c.visible && !c.visible())) continue; const sp = c.self || claycharSelf(c.ch, c); n++; const tol = sp.tol ?? LIM.G1;
    emit(`self ${c.name}: `, qcSelf({ groups: sp.groups, pairs: sp.pairs, tol, max: 300 }), tol); }
  for (const h of (S.g1 && S.g1.holds) || []) { n++; const tol = h.tol ?? LIM.G1; emit(`hold ${h.id}: `, qcSelf({ groups: {}, pairs: [{ a: [].concat(h.a), b: [].concat(h.b), tol, zones: h.zones, why: h.why }], tol, max: 400 }), tol); }
  for (const s of (S.selfChecks || [])) { n++; const tol = s.tol ?? LIM.G1; emit(`${s.id}: `, qcSelf({ groups: s.groups, pairs: s.pairs, tol, max: s.max || 300 }), tol); }
  return n; }
function g1(S) { const o = S.g1, rows = [], allowed = []; const nSelf = g1self(S, rows, allowed); if (nSelf) rows.push(row('G1', `self-intersection: ${nSelf} subject(s) checked`, 0, LIM.G1, { unit: 'm' })); if (!o) return { rows, allowed, na: !nSelf };
  const one = (opts, tag) => { const r = qc(opts); for (const h of r.issues) rows.push(row('G1', `${tag}${h.part} -> ${h.into}`, h.depth, opts.tol ?? LIM.G1, { unit: 'm', px: pxOf(h.at), note: `${h.points || ''} pts${h.at ? ' at ' + h.at.map(v => v.toFixed(2)).join(',') : ''}` })); for (const a of r.allowed) allowed.push({ check: 'G1', key: `${a.part} -> ${a.into}`, depth: a.depth, why: a.why }); return r; };
  if (o.chars) one({ chars: o.chars, world: o.world || [], ignore: o.ignore || [], allow: o.allow || [], floorY: o.floorY ?? null, floors: o.floors || [], walls: o.walls || [], tol: o.tol ?? LIM.G1, pairs: o.pairs ?? true }, '');
  for (const s of o.own || []) one({ chars: s.chars, world: s.world, pairs: false, tol: s.tol ?? LIM.G1 }, (s.label || 'own') + ': ');
  for (const h of (o.custom ? o.custom() : [])) rows.push(row('G1', `${h.part} -> ${h.into}`, h.depth, LIM.G1, { unit: 'm', px: pxOf(h.at), note: h.note || '' }));
  if (!rows.length) rows.push(row('G1', 'no intersections', 0, o.tol ?? LIM.G1, { unit: 'm' }));
  return { rows, allowed }; }

function measureRows(check, list, defMax, defUnit) { const rows = []; for (const j of list || []) { let r = j.measure(); if (r == null) continue; const v = typeof r === 'number' ? r : r.value, at = typeof r === 'number' ? j.at && j.at() : r.at;
  if (!isFinite(v)) { rows.push(row(check, j.id, 9, 1, { unit: j.unit || defUnit, note: 'not found / not touching', px: pxOf(at) })); continue; }
  rows.push(row(check, j.id, v, j.max ?? defMax, { unit: j.unit || defUnit, px: pxOf(at), note: j.why || '' })); } return rows; }

function g4(S) { const rows = []; for (const r of S.scale || []) { const a = r.a(), b = r.b(); if (a == null || b == null || !b) continue; rows.push(row('G4', r.id, a / b, 0, { range: r.ratio, unit: 'x', note: `${r.ratio[0]}-${r.ratio[1]} ${r.why || ''}` })); } return rows; }

function ndcBox(b) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = false; const cam = CTX.camera; cam.updateMatrixWorld(true);
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const P = V3(x, y, z), vz = P.clone().applyMatrix4(cam.matrixWorldInverse).z; if (vz > -cam.near) { behind = true; continue; } const v = P.project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
  return { x0, x1, y0, y1, behind }; }
/* projected extents of the actual vertices (tighter than the corners of a world box) */
function ndcPoints(objs) { const cam = CTX.camera; cam.updateMatrixWorld(true); let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = false, n = 0;
  for (const root of [].concat(objs)) { root.updateWorldMatrix(true, true); for (const m of meshes(root)) { if (!shown(m) || (m.material.transparent && m.material.opacity < 0.6)) continue; for (const P of samples(m, 250)) { const vz = P.clone().applyMatrix4(cam.matrixWorldInverse).z; if (vz > -cam.near) { behind = true; continue; } const v = P.project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); n++; } } }
  return n ? { x0, x1, y0, y1, behind } : null; }
function g5(S, shot) { const rows = []; if (!shot || !shot.frame) return { rows, na: true };
  for (const f of shot.frame) { const c = (S.characters || []).find(k => k.name === f.c); if (!c) continue;
    if (f.part === 'face') { /* close-ups: the head may fill the frame, but the eyes and mouth must stay inside it */ const pts = c.faceCentres().map(P => projPx(P)); const over = pts.length ? Math.max(...pts.map(p => p.behind ? 9 : Math.max(Math.abs(p.ndc[0]), Math.abs(p.ndc[1])))) : 9; rows.push(row('G5', `${f.c}.face (eyes + mouth)`, over, LIM.G5, { unit: 'NDC', px: pts[0] ? [pts[0].x, pts[0].y] : null })); continue; }
    const b = c.boxes && c.boxes[f.part || 'full'] && c.boxes[f.part || 'full']();
    if (!b) { rows.push(row('G5', `${f.c}.${f.part || 'full'}`, 9, 1, { unit: 'NDC', note: 'not visible' })); continue; }
    const pp = c.parts && c.parts[f.part || 'full'], n = (pp && ndcPoints(pp)) || ndcBox(b), over = n.behind ? 9 : Math.max(Math.abs(n.x0), Math.abs(n.x1), Math.abs(n.y0), Math.abs(n.y1));
    const ctr = b.getCenter(V3()), edge = [n.x0, n.x1, n.y0, n.y1].map(Math.abs).indexOf(over);
    rows.push(row('G5', `${f.c}.${f.part || 'full'}`, over, LIM.G5, { unit: 'NDC', px: pxOf(ctr), note: `x ${n.x0.toFixed(2)}..${n.x1.toFixed(2)} y ${n.y0.toFixed(2)}..${n.y1.toFixed(2)}${edge >= 0 ? '' : ''}` })); }
  return { rows }; }

function g9(S) { const rows = []; const cam = CTX.camera;
  const onScreen = (P) => { const s = projPx(P); return !s.behind && Math.abs(s.ndc[0]) < 1.05 && Math.abs(s.ndc[1]) < 1.05; };
  for (const g of S.gaze || []) { if (g.skip && g.skip()) continue; if (g.head && !onScreen(g.head())) continue; const T = g.target(); let worst = 0, at = null;
    for (const aim of g.eyes) { const c = aim.getWorldPosition(V3()), p = aim.children[0].getWorldPosition(V3()), d = p.sub(c).normalize(), w = T.clone().sub(c).normalize(), ang = Math.acos(Math.min(1, d.dot(w))) * 57.2958; if (ang > worst) { worst = ang; at = c; } }
    rows.push(row('G9', g.id + ' eyes', worst, g.max ?? LIM.G9, { unit: 'deg', px: pxOf(at) }));
    /* G9b (L22): no rolled eyes. The eye's own rotation must stay in a natural range (pitch <= 0.32 rad, yaw <= 0.3 rad (allows convergence on a near target)) and
       when it looks down the upper lid must follow (no white above the iris). Needs g.rigs = [{ aim, top }] (top = upper lid group; rest tilt = 0.1). */
    if (g.rigs) { let r = 0, lag = -1, atR = null; for (const { aim, top } of g.rigs) { const px = Math.abs(aim.rotation.x) / 0.32, py = Math.abs(aim.rotation.y) / 0.3, m = Math.max(px, py); if (m > r) { r = m; atR = aim.getWorldPosition(V3()); }
        const down = Math.max(0, aim.rotation.x), follow = (top.rotation.x - 0.1) ; lag = Math.max(lag, down * 0.9 - follow); }
      rows.push(row('G9b', g.id + ' eye look range (1 = limit)', r, LIM.G9b, { unit: 'x', px: pxOf(atR) })); rows.push(row('G9b', g.id + ' lid lag behind a downward look', Math.max(0, lag), LIM.G9c, { unit: 'rad', px: pxOf(atR) })); } }
  for (const a of S.aim || []) { if (a.active && !a.active()) continue; const f = a.from(), t = a.to(), T = a.target(), ang = Math.acos(Math.min(1, t.clone().sub(f).normalize().dot(T.clone().sub(t).normalize()))) * 57.2958; rows.push(row('G9', a.id, ang, a.max ?? LIM.G9, { unit: 'deg', px: pxOf(t) })); }
  return { rows }; }

function g10(S) { const rows = []; for (const c of S.characters || []) { if (!c.garments || (c.visible && !c.visible())) continue; const lower = c.garments().filter(g => g.lower && g.visible);
  rows.push(row('G10', `${c.name}: ${lower.map(g => g.name).join(' + ') || 'none'}`, lower.length, 1, { unit: 'lower garments', note: lower.length > 1 ? 'more than one lower garment visible' : '' })); } return { rows }; }


/* G14 (L26): no particle systems or tiny bright specks (dust motes read as glitches to the viewer). Fails on any THREE.Points / Sprite, and on any small (bounding radius <= 2 cm)
   bright or additive mesh that is not part of a character, unless the page declares it: SCENE().declare = { particles: [{ id, why }] }. */
function g14(S) { const rows = [], allowed = []; const roots = new Set();
  const top = (o) => { let p = o; while (p && p.parent) p = p.parent; return p; };
  for (const w of (S.g1 && S.g1.world) || []) roots.add(top(w)); for (const c of S.characters || []) if (c.root) roots.add(top(c.root)); if (S.scene) roots.add(S.scene);
  if (!roots.size) return { rows, allowed, na: true };
  const chars = (S.characters || []).map(c => c.root), isChar = (m) => chars.some(c => { for (let p = m; p; p = p.parent) if (p === c) return true; return false; });
  const finds = [], bs = new THREE.Sphere();
  for (const r of roots) r.traverse(o => { if (!shown(o) || isChar(o)) return; const why = (k) => finds.push({ k, name: label(o) });
    if (o.isPoints) return why('THREE.Points particle system'); if (o.isSprite) return why('Sprite');
    if (o.isMesh && o.geometry && o.material && !Array.isArray(o.material)) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); o.updateWorldMatrix(true, false); const sc = o.matrixWorld.getMaxScaleOnAxis(), rad = o.geometry.boundingSphere.radius * sc * (o.isInstancedMesh ? 1 : 1);
      const m = o.material, add = m.blending === THREE.AdditiveBlending, em = m.isMeshBasicMaterial ? m.color : (m.emissive && m.emissiveIntensity > 0.3 ? m.emissive.clone().multiplyScalar(m.emissiveIntensity) : null), lum = em ? Math.max(em.r, em.g, em.b) : 0;
      if (rad <= 0.02 && (add || lum >= 0.6)) why(`tiny bright mesh (r ${(rad * 1000).toFixed(0)} mm)`); } });
  const decl = (S.declare && S.declare.particles) || [];
  if (finds.length && decl.length) { for (const d of decl) allowed.push({ check: 'G14', key: `declared: ${d.id}`, depth: 0, why: d.why }); rows.push(row('G14', `particles / specks (declared: ${decl.map(d => d.id).join(', ')})`, 0, 0.5, { unit: 'objects', note: `${finds.length} found` })); }
  else rows.push(row('G14', finds.length ? `undeclared: ${[...new Set(finds.map(f => f.k))].join('; ')} e.g. ${finds[0].name}` : 'no particle systems or bright specks', finds.length, 0.5, { unit: 'objects', note: finds.slice(0, 3).map(f => f.name).join('; ') }));
  return { rows, allowed }; }

/* G15 (L34): hand anatomy of a declared one-handed grip. S.grips = [{ id, phone: Object3D (phone units: 0.092 x 0.2 x 0.012, centred), hand: Object3D with userData.grip = { thumb, fingers[4: index..little], r[] } (points in the hand's frame) }].
   Fails if the thumb tip is outside the span of the four fingertip heights +-10% of the phone height (the "fingers high, thumb low" hand), or if any fingertip or the thumb tip is more than 1 cm off the phone surface. */
function gGrips(S) { const rows = []; for (const g of S.grips || []) { const G = g.hand.userData.grip; if (!G) continue; g.phone.updateWorldMatrix(true, false); g.hand.updateWorldMatrix(true, false); const sc = g.phone.matrixWorld.getMaxScaleOnAxis(), H = 0.2, hx = 0.046, hy = 0.1, hz = 0.006;
  const loc = (p) => g.phone.worldToLocal(g.hand.localToWorld(p.clone())), fr = (p) => (loc(p).y + hy) / H, off = (p, r) => { const q = loc(p), d = V3(Math.max(Math.abs(q.x) - hx, 0), Math.max(Math.abs(q.y) - hy, 0), Math.max(Math.abs(q.z) - hz, 0)).length(); return Math.max(0, d * sc - r); };
  const fh = G.fingers.map(fr), lo = Math.min(...fh), hi = Math.max(...fh), th = fr(G.thumb), ex = Math.max(0, lo - 0.1 - th, th - (hi + 0.1));
  rows.push(row('G15', `${g.id}: thumb tip height ${(th * 100).toFixed(0)}% vs finger span ${(lo * 100).toFixed(0)}-${(hi * 100).toFixed(0)}% (+-10%)`, ex, 0.001, { unit: 'of phone height', note: 'L34: the thumb must sit among the fingers, not below them' }));
  const worst = Math.max(...G.fingers.map((p, i) => off(p, G.r[i]))); rows.push(row('G15', `${g.id}: fingertips off the phone`, worst, 0.01, { unit: 'm', note: 'every fingertip touches the phone within 1 cm' }));
  rows.push(row('G15', `${g.id}: thumb tip off the screen`, off(G.thumb, 0.0095), 0.01, { unit: 'm' })); } return { rows }; }

/* camera inside geometry: parity test at the camera point on every world mesh whose box contains it, plus the ray to each framed subject must not hit world geometry */
function g11(S, shot) { const rows = [], o = S.g1; if (!o || !o.world || S.kind === '2d') return { rows, na: true }; const cam = CTX.camera; cam.updateMatrixWorld(true); const P = cam.getWorldPosition(V3());
  const chars = o.chars || []; const isChar = (m) => chars.some(c => { for (let p = m; p; p = p.parent) if (p === c) return true; return false; });
  const world = o.world.flatMap(w => meshes(w, chars)); let inMesh = null;
  for (const m of world) { const bb = new THREE.Box3().setFromObject(m); if (!bb.containsPoint(P)) continue; const d = inside(P, m); if (d > 0) { inMesh = label(m); break; } }
  rows.push(row('G11', inMesh ? `camera inside ${inMesh}` : 'camera not inside any mesh', inMesh ? 1 : 0, 0.5, { unit: inMesh ? 'inside' : '' }));
  const rc = new THREE.Raycaster(); rc.firstHitOnly = false; const pass = (shot && shot.frame) ? shot.frame : [];
  for (const f of pass) { const c = (S.characters || []).find(k => k.name === f.c); const b = c && c.boxes[f.part || 'full'] && c.boxes[f.part || 'full'](); if (!b) continue; const T = b.getCenter(V3()), dir = T.clone().sub(P), dist = dir.length(); dir.normalize(); rc.set(P, dir); rc.far = dist;
    const hits = rc.intersectObjects(world, false).filter(h => !isChar(h.object)); const sides = []; for (const m of new Set(hits.map(h => h.object))) { sides.push(m); }
    const first = hits[0]; if (first && first.distance < dist - 0.25) rows.push(row('G11', `${f.c}.${f.part || 'full'} blocked by ${label(first.object)}`, 1, 0.5, { unit: 'blocked', px: pxOf(first.point), note: `at ${first.distance.toFixed(2)} of ${dist.toFixed(2)} m` }));
    else rows.push(row('G11', `${f.c}.${f.part || 'full'} clear`, 0, 0.5, { unit: '' })); }
  return { rows }; }

/* inside-out lathes (L9): single-sided surfaces of revolution whose normals point at the axis render black */
/* G13b (L35): the eye WINDOW of kit 'flat' lids. When an eye looks down by phi (> 10 deg) the opening must follow the pupil: the lower lid edge may sit at most 6 deg below the pupil's bottom
   (no white ring under the pupil) and must not cover the pupil (>= 0 deg gap), the upper lid may not leave more than 2 deg of white above the pupil's top and may not hide more than 70% of the pupil. Pupil radius = 15 deg. */
function g13b(S) { const rows = [];
  for (const c of S.characters || []) { const ch = c.ch; if (!ch || !ch.eyes || (c.visible && !c.visible())) continue; let wLow = 0, wUp = 0, cover = 0, ph0 = 0, n = 0; /* values are degrees over the allowance */
    for (const e of ch.eyes) { const st = e.flat && e.flat.state; if (!st || st.ph < 10 || st.blink > 0.2) continue; n++; ph0 = Math.max(ph0, st.ph); const pb = -st.ph - 15, pt = -st.ph + 15; wLow = Math.max(wLow, pb - st.low - 6, st.low - pb - 1); wUp = Math.max(wUp, st.up - pt - 2); cover = Math.max(cover, (pt - st.up) - 21); }
    if (n) { rows.push(row('G13', `${c.name}: white under the pupil / lower lid over the pupil, looking down`, wLow, 0.5, { unit: 'deg', note: `looking down ${ph0.toFixed(0)} deg` })); rows.push(row('G13', `${c.name}: white above the pupil when looking down`, wUp, 0.5, { unit: 'deg' })); rows.push(row('G13', `${c.name}: upper lid hides too much of the pupil`, cover, 0.5, { unit: 'deg' })); } }
  return rows; }
/* G13 closed-lid integrity: a character whose blink is >= 0.9 must have the eyeball (sclera + pupil) fully hidden behind skin from the camera.
   Rays from the camera to a fan of points on each eyeball; the first thing hit must not be the eyeball itself. (Old kit: the lid cap left a ring of sclera and the pupil poking through, L24.) */
/* G13w blank eyes (L65): while an eye is open its pupil must be on the surface of the eyeball, not sunk inside it (the white of the eye with no pupil reads as rolled back). */
function g13w(S) { const rows = []; for (const c of S.characters || []) { const ch = c.ch; if (!ch || !ch.eyes || !ch.faceState || ch.faceState.blink >= 0.9 || (c.visible && !c.visible())) continue; let sunk = 0;
    for (const e of ch.eyes) { if (!e.pupil) continue; const st = e.flat && e.flat.state; if (st && st.up - st.low < 7) continue; if (e.shutG.visible) continue; const front = (e.pupil.position.z + e.eR * 0.27 * e.pupil.scale.z) / e.eR; sunk = Math.max(sunk, 1.02 - front); }
    { const E = ch.eyes.filter(e => e.wrap && e.seen != null && !e.shutG.visible); if (E.length) { rows.push(row('G13', `${c.name}: pupil comes out through the upper lid`, Math.max(...E.map(e => e.under ? e.front - 1.045 : 0)), 0.001, { unit: 'eR' })); /* L72 */
      if (!ch.faceState.blink) rows.push(row('G13', `${c.name}: pupil hidden under the upper lid`, Math.max(...E.map(e => 0.5 - e.seen)), 0.001, { unit: 'of pupil' })); } }
    rows.push(row('G13', `${c.name}: blank eye (open, but the pupil is sunk into the eyeball)`, sunk, 0.001, { unit: 'eR' })); } return rows; }
/* G16 mouth (L42): the dark opening must stay inside the lips. Measured in head space: how far the opening's outline reaches past the lips' outline (left, right, top, bottom). */
export function g16(S) { const rows = []; for (const c of S.characters || []) { const ch = c.ch; if (!ch || !ch.mouth || !ch.lip || !ch.lip.visible || !ch.mouth.visible || (c.visible && !c.visible())) continue;
    const box = (ms) => { const b = new THREE.Box3(), v = V3(), inv = ch.head.matrixWorld.clone().invert(); for (const m of ms) { const p = m.geometry.attributes.position; m.updateWorldMatrix(true, false); for (let i = 0; i < p.count; i++) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv)); } return b; };
    ch.head.updateWorldMatrix(true, false); const a = box([ch.mouth]), l = box([ch.lip, ...(ch.lipLo ? [ch.lipLo] : []), ...(ch.lipEnds || [])]); const d = Math.max(0, l.min.x - a.min.x, a.max.x - l.max.x, l.min.y - a.min.y, a.max.y - l.max.y);
    rows.push(row('G16', `${c.name}: mouth opening outside the lips`, d, 0.002, { unit: 'm' })); } return rows; }
function g13(S) { const rows = [], cam = CTX.camera; cam.updateMatrixWorld(true); const C = cam.getWorldPosition(V3()), rc = new THREE.Raycaster();
  for (const c of S.characters || []) { const ch = c.ch; if (!ch || !ch.eyes || !ch.faceState || ch.faceState.blink < 0.9 || (c.visible && !c.visible())) continue;
    ch.root.updateWorldMatrix(true, true); const targets = []; ch.root.traverse(m => { if (m.isMesh && shown(m)) targets.push(m); });
    let tot = 0, bare = 0, px = null;
    for (const e of ch.eyes) { const ball = e.aim.parent, ctr = ball.getWorldPosition(V3()); const eR = e.eR || 0.076, toC = C.clone().sub(ctr).normalize(), up = Math.abs(toC.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0), a = up.clone().cross(toC).normalize(), b = toC.clone().cross(a);
      if (projPx(ctr).behind) continue;
      for (let r = 0; r <= 3; r++) for (let k = 0; k < (r ? 12 : 1); k++) { const ang = k / 12 * Math.PI * 2, rr = r / 3 * 0.92; /* the camera-facing disc of the eyeball */
        const P = ctr.clone().addScaledVector(a, Math.cos(ang) * rr * eR).addScaledVector(b, Math.sin(ang) * rr * eR).addScaledVector(toC, Math.sqrt(1 - rr * rr) * eR * 0.98);
        rc.set(C, P.clone().sub(C).normalize()); const h = rc.intersectObjects(targets, false)[0]; if (!h) continue; tot++; if (h.object.userData.eyeball) { bare++; px = px || (() => { const q = projPx(P); return [q.x, q.y]; })(); } } }
    /* (see g13w for the opposite fault: an open slit with no pupil) */
    rows.push(row('G13', `${c.name}: eyeball showing through a closed lid`, tot ? bare / tot : 0, 0.02, { unit: 'of eye', px, note: `${bare}/${tot} rays hit sclera or pupil at blink ${ch.faceState.blink}` })); }
  return rows; }

function insideOut(S) { const rows = []; for (const c of S.characters || []) { if (!c.root || (c.visible && !c.visible())) continue; let n = 0, bad = [];
  c.root.updateWorldMatrix(true, true); c.root.traverse(m => { if (!m.isMesh || !shown(m) || m.material.side !== THREE.FrontSide || m.geometry.type !== 'LatheGeometry') return; const p = m.geometry.attributes.position, nn = m.geometry.attributes.normal; if (!nn || p.count < 60) return; n++; let neg = 0, tot = 0;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 1e-3) continue; tot++; if ((nn.getX(i) * x + nn.getZ(i) * z) / r < -0.05) neg++; } if (tot && neg / tot > 0.6) bad.push(label(m)); });
  rows.push(row('G7', `${c.name}: inside-out surfaces`, bad.length, 0.5, { unit: 'meshes', note: bad.slice(0, 3).join('; ') || `${n} lathes ok` })); } return rows; }

/* ============================================================ pixels ============================================================ */
let cvFull = null; const lumaOf = (d, i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
async function grab(t) { const url = await window.drawFrame(t); const im = new Image(); im.src = url; await im.decode(); const { W, H: Hh } = CTX; if (!cvFull) { cvFull = document.createElement('canvas'); } cvFull.width = W; cvFull.height = Hh; const g = cvFull.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, W, Hh); return { g, data: g.getImageData(0, 0, W, Hh) }; }
function patch(data, cx, cy, r) { const { W, H: Hh } = CTX, v = []; for (let y = Math.max(0, Math.round(cy - r)); y < Math.min(Hh, Math.round(cy + r)); y++) for (let x = Math.max(0, Math.round(cx - r)); x < Math.min(W, Math.round(cx + r)); x++) v.push(lumaOf(data.data, (y * W + x) * 4)); if (!v.length) return null; v.sort((a, b) => a - b); return { mean: v.reduce((s, q) => s + q, 0) / v.length, p98: v[Math.floor(v.length * 0.98)] }; }
function frameStats(data) { const { W, H: Hh } = CTX; let s = 0, s2 = 0, n = 0; for (let y = 0; y < Hh; y += 4) for (let x = 0; x < W; x += 4) { const l = lumaOf(data.data, (y * W + x) * 4); s += l; s2 += l * l; n++; } const m = s / n; return { mean: m, std: Math.sqrt(Math.max(0, s2 / n - m * m)) }; }
function pixelRows(S, data) { const rows = [], st = frameStats(data);
  rows.push(row('G7', 'frame variance', st.std, LIM.G7std, { min: true, unit: 'std', note: `mean luma ${st.mean.toFixed(2)}` }));
  rows.push(row('G7', 'frame brightness', st.mean, 0, { range: [LIM.G7lo, LIM.G7hi], unit: 'luma' }));
  for (const c of S.characters || []) { if (!c.faceCentres || (c.visible && !c.visible())) continue; const pts = c.faceCentres().map(P => projPx(P)).filter(s => !s.behind && Math.abs(s.ndc[0]) < 0.97 && Math.abs(s.ndc[1]) < 0.97); if (!pts.length) continue;
    const ps = pts.map(s => patch(data, s.x, s.y, 40)).filter(Boolean); if (!ps.length) continue; const mean = ps.reduce((a, p) => a + p.mean, 0) / ps.length, p98 = Math.max(...ps.map(p => p.p98)), at = [pts[0].x, pts[0].y];
    /* G6b (L32): no blown-out hotspot on a face: a light's specular blob (a white-blue patch beside the nose, apartment close-up) must not cover more than 0.8% of the face area (eyeballs excluded; the v4 apartment blob measured 1.5%, the soft rect-light wash 0.2%) around the eyes and mouth */
    { const { W, H: Hh } = CTX, skip = []; /* eyeballs are white by design: leave them out */
      if (c.ch && c.ch.eyes) { const cam = CTX.camera, rt = V3(1, 0, 0).transformDirection(cam.matrixWorld); for (const e of c.ch.eyes) { const b = e.aim.parent.getWorldPosition(V3()), a0 = projPx(b), a1 = projPx(b.clone().addScaledVector(rt, (e.eR || 0.076) * 1.9)); if (!a0.behind) skip.push([a0.x, a0.y, Math.hypot(a1.x - a0.x, a1.y - a0.y)]); } }
      const L = (x, y) => (x < 0 || y < 0 || x >= W || y >= Hh) ? null : lumaOf(data.data, (Math.round(y) * W + Math.round(x)) * 4), Rf = Math.max(70, pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) * 1.5 : 70), rd = Math.max(14, Rf * 0.2);
      /* a hotspot = a bright disc that stands far above the skin right around it (a screen or specular blob), anywhere in the face patch. Measured as disc mean minus surrounding ring mean. */
      let best = 0, bat = at; for (const q of pts) for (let y = q.y - Rf; y <= q.y + Rf; y += rd * 0.7) for (let x = q.x - Rf; x <= q.x + Rf; x += rd * 0.7) { if (skip.some(k => Math.hypot(x - k[0], y - k[1]) < k[2] + rd)) continue;
        let d = 0, nd = 0, r = 0, nr = 0; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, v1 = L(x + Math.cos(a) * rd * 0.5, y + Math.sin(a) * rd * 0.5), v2 = L(x + Math.cos(a) * rd * 2.2, y + Math.sin(a) * rd * 2.2); if (v1 != null) { d += v1; nd++; } if (v2 != null) { r += v2; nr++; } } const c0 = L(x, y); if (c0 == null || !nd || !nr) continue; d = (d + c0) / (nd + 1); r /= nr; if (d > 0.7 && d - r > best) { best = d - r; bat = [x, y]; } }
      rows.push(row('G6', `${c.name} face hotspot (bright disc minus its surround)`, best, 0.4, { unit: 'luma', px: bat, warn: true, note: 'reviewer assist (L32): noisy next to dark backgrounds, so it only warns' })); }
    rows.push(row('G6', `${c.name} face light`, mean, 0, { range: LIM.G6, unit: 'luma', px: at })); rows.push(row('G6', `${c.name} face clip (p98)`, p98, LIM.G6clip, { unit: 'luma', px: at })); }
  return { rows, stats: st }; }

/* ============================================================ the runner ============================================================ */
function shotAt(S, t) { const sh = S.shots || []; return sh.find(s => t >= s.t0 && t < s.t1) || sh[sh.length - 1] || null; }
const jpeg = (cv, q = 0.72) => cv.toDataURL('image/jpeg', q);
function thumb(g0, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(cvFull, 0, 0, w, h); return jpeg(c); }
function crop(px, size = 96, zoom = 4) { const { W, H: Hh } = CTX; const x0 = Math.max(0, Math.min(W - size, Math.round(px[0] - size / 2))), y0 = Math.max(0, Math.min(Hh - size, Math.round(px[1] - size / 2)));
  const c = document.createElement('canvas'); c.width = c.height = size * zoom; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(cvFull, x0, y0, size, size, 0, 0, size * zoom, size * zoom);
  const mx = (px[0] - x0) * zoom, my = (px[1] - y0) * zoom; g.strokeStyle = '#ff2d2d'; g.lineWidth = 3; g.beginPath(); g.arc(mx, my, 26, 0, 7); g.stroke(); return jpeg(c, 0.8); }

export function installGate() {
  const ready = () => { const S = window.SCENE(); LIM = { ...LIM0, ...(S.limits || {}) }; CTX.camera = S.camera; CTX.W = S.W || 1080; CTX.H = S.H || 1920; return S; };
  window.GATE = {
    meta() { const S = window.SCENE(); return { name: S.name, kind: S.kind, W: S.W || 1080, H: S.H || 1920, duration: S.duration || 0, shots: (S.shots || []).map(s => ({ t0: s.t0, t1: s.t1, name: s.name, frame: s.frame || null, notes: s.notes || '' })), lines: S.lines || [], allowances: S.allowances || [] }; },
    async run(t, { crops = true, thumbW = 216, thumbH = 384 } = {}) { const t0 = performance.now(); window.seek(t); const S = ready(), shot = shotAt(S, t), rows = [], allowed = [], na = [];
      const A = g1(S); rows.push(...A.rows); allowed.push(...A.allowed); if (A.na) na.push('G1');
      const j = measureRows('G2', S.joints, S.kind === '2d' ? LIM.G2px : LIM.G2m, S.kind === '2d' ? 'px' : 'm'); rows.push(...j); if (!(S.joints || []).length) na.push('G2');
      const c = measureRows('G3', S.contacts, LIM.G3, 'm'); rows.push(...c); if (!(S.contacts || []).length) na.push('G3');
      const sc = g4(S); rows.push(...sc); if (!sc.length) na.push('G4');
      const f5 = g5(S, shot); rows.push(...f5.rows); if (f5.na || !f5.rows.length) na.push('G5');
      const gz = g9(S); rows.push(...gz.rows); if (!gz.rows.length) na.push('G9');
      const gg = g10(S); rows.push(...gg.rows); if (!gg.rows.length) na.push('G10');
      const cm = g11(S, shot); rows.push(...cm.rows); if (cm.na) na.push('G11');
      rows.push(...insideOut(S)); rows.push(...g13(S)); rows.push(...g13b(S)); rows.push(...g16(S));
      { const p15 = gGrips(S); rows.push(...p15.rows); if (!p15.rows.length) na.push('G15'); }
      { const p14 = g14(S); rows.push(...p14.rows); allowed.push(...p14.allowed); if (p14.na) na.push('G14'); }
      const fr = await grab(t); const pr = pixelRows(S, fr.data); rows.push(...pr.rows);
      const out = { t, shot: shot ? shot.name : null, rows, allowed, na, stats: pr.stats, thumb: thumb(null, thumbW, thumbH), crops: [] };
      if (crops) { const seen = new Set(); for (const r of rows.filter(r => (r.fail || r.warn) && r.px && r.sev > 1).sort((a, b) => b.sev - a.sev)) { const k = r.check + r.key; if (seen.has(k) || out.crops.length >= 4) continue; seen.add(k); out.crops.push({ check: r.check, key: r.key, value: r.value, unit: r.unit, px: r.px, img: crop(r.px) }); } }
      out.ms = Math.round(performance.now() - t0); return out; },
    /* G8: luminance of a frame (for consecutive-frame flicker tests) */
    async lum(t) { window.seek(t); ready(); const fr = await grab(t); const s = frameStats(fr.data); return { t, mean: s.mean, std: s.std }; },
    /* G12: distinct face states of each visible character across a voiceover line (pose only, no render) */
    acting(i, hz = 8) { const S0 = window.SCENE(), L = (S0.lines || [])[i]; if (!L) return null; const [a, b, text] = L; const snaps = new Map(); const sh = (S0.shots || []);
      for (let t = a; t < b - 1e-6; t += 1 / hz) { if (!sh.some(s => t >= s.t0 && t < s.t1)) continue; window.seek(t); const S = ready(); for (const c of S.characters || []) { if (!c.face || (c.visible && !c.visible())) continue; const sp = projPx(c.faceCentres ? c.faceCentres()[0] : c.root.getWorldPosition(V3())); if (sp.behind || Math.abs(sp.ndc[0]) > 1.1 || Math.abs(sp.ndc[1]) > 1.1) continue; const key = c.face().map(v => Math.round(v * 12)).join(','); if (!snaps.has(c.name)) snaps.set(c.name, { keys: new Set(), n: 0 }); const o = snaps.get(c.name); o.keys.add(key); o.n++; } }
      return { line: i, t0: a, t1: b, text, rows: [...snaps].map(([n, o]) => row('G12', `"${text.slice(0, 40)}" ${n}`, o.keys.size, LIM.G12, { min: true, warn: true, unit: 'face states', note: `${o.n} samples` })) }; },
    LIM };
}
