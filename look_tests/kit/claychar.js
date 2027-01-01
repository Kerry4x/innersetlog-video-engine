// Approved character design (Study 2, built from the clay character system) as a RIGGED character.
// Geometry matches look_tests/clayref.html; every moving part sits on its own pivot so it can act.
// Rig: body (lean/sway/bob), head (nod/turn/tilt), eyes (look), upper+lower lids (blink/squint/widen),
// brows (raise/angry/sad), jaw (talk; carries the beard), arms (shoulder/elbow/wrist), fingers (curl/point), feet (walk).
import * as THREE from 'three'; import { crownPiece } from './crown.js'; import { carriage } from './walk.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ridge, onHeight, wrapLids } from './ridge.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 5; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const print = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 30; i++) { const x = rand() * 512, y = rand() * 512, R = 14 + rand() * 18, rot = rand() * 3; for (let k = 1; k < 8; k++) { g.strokeStyle = k % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, R * k / 7, R * k / 7 * 0.7, rot, 0.4, 5.8); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
const cache = {};
/* knit: rows of little V stitches in the bump map (sweaters read as wool, not plastic) */
const knitTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#606060'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) for (const sd of [-1, 1]) { const gr = g.createLinearGradient(x + 8, y, x + 8 + sd * 8, y + 16); gr.addColorStop(0, '#d8d8d8'); gr.addColorStop(1, '#505050');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x + 8 + sd * 3.6, y + 9, 3.4, 7.2, -sd * 0.55, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const knitCache = {};
export const knit = (c, rep = [18, 10]) => { const k = c + rep; if (knitCache[k]) return knitCache[k]; const t = knitTex.clone(); t.repeat.set(...rep); t.needsUpdate = true;
  return (knitCache[k] = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.85, bumpMap: t, bumpScale: 2.2, sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color(c).multiplyScalar(1.2) })); };
export const clay = (c, o = {}) => { const k = c + JSON.stringify(o); return cache[k] || (cache[k] = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.58, bumpMap: print, bumpScale: 0.8, sheen: 0.06, ...o })); };
export const M = (geo, mat, parent) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m; };
/* a tube bent along an arc with rounded, closed ends (an open TorusGeometry end shows a hollow) */
function arcTube(R, r, rs, ts, arc) { const parts = [new THREE.TorusGeometry(R, r, rs, ts, arc)];
  for (const a of [0, arc]) { const c = new THREE.SphereGeometry(r, rs + 4, Math.max(8, rs)); c.translate(R * Math.cos(a), R * Math.sin(a), 0); parts.push(c); }
  const g = mergeGeometries(parts); g.computeVertexNormals(); return g; }
/* average normals of vertices that share a position (lathe seams, capsule poles): no hard line where a surface wraps around */
export function smoothSeams(geo) { const p = geo.attributes.position, n = geo.attributes.normal; if (!n) return geo; const m = new Map(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; (m.get(k) || m.set(k, []).get(k)).push(i); }
  const v = new THREE.Vector3(); for (const ids of m.values()) { if (ids.length < 2) continue; v.set(0, 0, 0); for (const i of ids) v.x += n.getX(i), v.y += n.getY(i), v.z += n.getZ(i); v.normalize(); for (const i of ids) n.setXYZ(i, v.x, v.y, v.z); } n.needsUpdate = true; return geo; }
export const lathe = (pts, seg = 64, p0 = 0, pl = Math.PI * 2) => { const full = pl >= Math.PI * 2 - 1e-6; const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg, full ? Math.PI : p0, pl); /* full turns start at the back: the texture seam never faces the camera */ return pl >= Math.PI * 2 - 1e-6 ? smoothSeams(g) : g; };
function folds(geo, amp, n, y0, y1) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 1e-5) continue; const t = Math.max(0, Math.min(1, (y1 - y) / (y1 - y0))); const k = amp * t * Math.sin(Math.atan2(x, z) * n + Math.sin(y * 7) * 0.6); p.setX(i, x * (r + k) / r); p.setZ(i, z * (r + k) / r); } geo.computeVertexNormals(); return smoothSeams(geo); }
function grooves(geo, amp, n) { const p = geo.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const L = v.length(); if (L < 1e-5) continue; v.multiplyScalar((L + amp * Math.sin(Math.atan2(v.x, v.z) * n + v.y * 6)) / L); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return smoothSeams(geo); }
function sausage(a, b, r, mat, parent) { const d = b.clone().sub(a), m = M(new THREE.CapsuleGeometry(r, d.length(), 10, 20), mat, parent); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }

const HP_RAW = [[0, 0], [0.11, 0.008], [0.19, 0.05], [0.228, 0.13], [0.238, 0.24], [0.232, 0.36], [0.218, 0.45], [0.2, 0.51], [0.168, 0.565], [0.12, 0.605], [0.062, 0.624], [0, 0.629]];
/* 'egg' (the reference heads): widest at the eyes, the jaw tapering to a small chin */
const smoothProfile = pts => { const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0)), false, 'centripetal'); return c.getSpacedPoints(64).map(v => [Math.max(0, v.x), v.y]); }; /* a smooth curve, not a dozen straight segments (they showed as facets) */
const HP_BASE = smoothProfile(HP_RAW); /* L66: a dozen straight segments gave the bald head a polygon outline */
const HP_EGG = smoothProfile([[0, 0], [0.1, 0.006], [0.168, 0.04], [0.203, 0.11], [0.221, 0.2], [0.23, 0.3], [0.229, 0.4], [0.213, 0.5], [0.178, 0.565], [0.125, 0.605], [0.064, 0.624], [0, 0.629]]); /* fuller, rounder jaw than the first egg */
/* more head shapes (2026-12-24, crowd casting): same height and same crown line (y 0.47 and up), so hats, hair and eyes still fit */
const HP_MORE = { round: [[0, 0], [0.115, 0.004], [0.19, 0.035], [0.228, 0.1], [0.243, 0.18], [0.244, 0.28], [0.236, 0.39], [0.217, 0.49], [0.18, 0.56], [0.126, 0.603], [0.064, 0.624], [0, 0.629]],
  pear: [[0, 0], [0.13, 0.004], [0.212, 0.036], [0.25, 0.1], [0.255, 0.17], [0.24, 0.27], [0.218, 0.38], [0.203, 0.49], [0.17, 0.56], [0.12, 0.603], [0.062, 0.624], [0, 0.629]],
  narrow: [[0, 0], [0.07, 0.005], [0.122, 0.036], [0.158, 0.1], [0.182, 0.19], [0.2, 0.3], [0.209, 0.4], [0.204, 0.49], [0.172, 0.56], [0.122, 0.603], [0.062, 0.624], [0, 0.629]],
  square: [[0, 0], [0.15, 0.002], [0.208, 0.022], [0.226, 0.07], [0.23, 0.17], [0.23, 0.3], [0.228, 0.41], [0.216, 0.5], [0.185, 0.565], [0.13, 0.605], [0.066, 0.625], [0, 0.629]] };
for (const k in HP_MORE) HP_MORE[k] = smoothProfile(HP_MORE[k]);
let HP = HP_BASE;
/* buildHead puts HP back to the base head when it is done: whoever sculpts onto a finished head (hair, sideburns) asks for that head's shape first, and calls it empty afterwards */
export const useHead = (shape) => { HP = shape === 'egg' ? HP_EGG : HP_MORE[shape] || HP_BASE; };
export const hr = y => { for (let i = 1; i < HP.length; i++) if (y <= HP[i][1]) { const [r0, y0] = HP[i - 1], [r1, y1] = HP[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };
const lerp1 = (a, b, k) => a + (b - a) * k;
/* face sculpt: a muzzle (the lower face comes forward, like a real jaw) and a chin, added to the skull's front.
   surf() includes it, so eyes, nose, mouth and beard sit on the sculpted surface. */
let FACE = { muzzle: 0, chin: 0 };
const sm01 = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const faceOff = (x, y, c) => { if (!FACE.muzzle && !FACE.chin) return 0; const w = sm01((c - 0.35) / 0.45);
  return w * (FACE.muzzle * 0.06 * Math.exp(-(((y - 0.11) / 0.11) ** 2)) * Math.exp(-((x / 0.24) ** 2)) + FACE.chin * 0.03 * Math.exp(-(((y - 0.03) / 0.055) ** 2)) * Math.exp(-((x / 0.16) ** 2)) /* a broad rounded chin, not a point */); }; /* broad and soft: a full lower face and a rounded chin, not a ridge or a point */
/* face structure (radial, pre-squash units): cheekbones, jaw corners, brow ridge, soft eye sockets, temples, a lip mound.
   Each term is a soft bump or dent, so the face reads as bone under clay from every angle instead of one smooth egg. */
const G2 = (x, y, x0, y0, sx, sy) => Math.exp(-(((x - x0) / sx) ** 2) - (((y - y0) / sy) ** 2));
const sideOff = (x, y, c) => { const F = FACE.s; if (!F) return 0; const s = sm01(c / 0.35), w = sm01((c - 0.35) / 0.45); let d = 0;
  for (const k of [-1, 1]) d += (F.cheek || 0) * 0.03 * G2(x, y, 0.1 * k, F.cheekY ?? 0.17, 0.115, 0.11) /* full round cheeks: volume across the face, not a ridge */ + (F.jaw || 0) * 0.01 * G2(x, y, 0.14 * k, 0.08, 0.08, 0.07) /* broad and gentle: small bumps made the outline wiggle */
                              - (F.temple || 0) * 0.012 * G2(x, y, 0.2 * k, 0.4, 0.04, 0.06) - (F.socket || 0) * 0.01 * G2(x, y, 0.09 * k, 0.32, 0.05, 0.04);
  d *= s; d -= (F.nape || 0) * 0.04 * sm01((0.22 - y) / 0.24) * sm01((0.5 - c) / 1.4); /* wide, soft transitions: a narrow one made a sharp jawline crease */ /* the lower back of the head narrows into the neck: a jaw angle under the ear, not a flat disc */
  d += w * ((F.brow || 0) * 0.012 * Math.exp(-(((y - 0.43) / 0.028) ** 2)) * Math.exp(-((x / 0.17) ** 2)) + (F.lips || 0) * 0.008 * G2(x, y, 0, 0.072, 0.05, 0.022));
  return d; };
const SZ = 0.94, surf = (x, y) => { const r = hr(y), z = Math.sqrt(Math.max(0.0001, r ** 2 - x * x)), c = r > 1e-4 ? z / r : 0; return (z + sideOff(x, y, c) * c) * SZ + faceOff(x, y, c); };


/* L35 (modern only, option lidStyle:'flat'): lids that are cut by an ELEVATION line on the eyeball, so a half-shut or downward-looking eye reads as a slit following the pupil, not as a
   domed cap with a rolled ring (the kit lid rotates a spherical cap; seen from the front its tilted edge is a U, the sclera shows in the corners and the pupil peeks out under the lower lid).
   upper skin patch: everything of the (slightly larger) eyeball sphere ABOVE the upper edge; lower patch: everything BELOW the lower edge. Edges are arcs in elevation over azimuth.
   Looking down by phi: the opening window moves down with the pupil: upper edge 9 deg above the pupil centre, lower edge 17 deg below it (just under the 15 deg pupil), so no white ring. */
function flatLids(e, eR, sk, s, top, bot, shutG, crease) {
  top.visible = bot.visible = false; shutG.visible = crease.visible = false; shutG.userData.off = crease.userData.off = true;
  const LR = eR * 1.05, NA = 72, NT = 10, RS = 10, D = Math.PI / 180, AZ = 180 * D, dark = sk.clone(); dark.color.multiplyScalar(0.55);
  const mkCap = (flip) => { const pos = new Float32Array((NA + 1) * (NT + 1) * 3), nrm = new Float32Array(pos.length), idx = []; for (let i = 0; i < NA; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; if (flip) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setIndex(idx); return g; };
  const mkRim = () => { const N = NA + 1, pos = new Float32Array(N * RS * 3), nrm = new Float32Array(pos.length), idx = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < RS; j++) { const a = i * RS + j, b = a + RS, a1 = i * RS + (j + 1) % RS, b1 = a1 + RS; idx.push(a, b, a1, b, b1, a1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setIndex(idx); return g; };
  const meshes = { up: M(mkCap(), sk, e), low: M(mkCap(true), sk, e), upRim: M(mkRim(), sk, e), lowRim: M(mkRim(), sk, e) };
  for (const m of Object.values(meshes)) { m.frustumCulled = false; m.userData.lid = true; }
  const fill = (g, edge, upper) => { const p = g.attributes.position.array, n = g.attributes.normal.array; let k = 0;
    for (let i = 0; i <= NA; i++) { const az = -AZ + 2 * AZ * i / NA, e0 = edge(az) * D, e1 = (upper ? 90 : -90) * D;
      for (let j = 0; j <= NT; j++) { const t = j / NT, el = e0 + (e1 - e0) * Math.pow(t, 0.9), c = Math.cos(el), x = c * Math.sin(az), y = Math.sin(el), z = c * Math.cos(az); p[k] = x * LR; p[k + 1] = y * LR; p[k + 2] = z * LR; n[k] = x; n[k + 1] = y; n[k + 2] = z; k += 3; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); g.boundingBox = null; /* a box left over from an open-lid pose made rays (and the G13 check) skip the closed lid */ };
  const fillRim = (g, edge, rr) => { const p = g.attributes.position.array, n = g.attributes.normal.array, P = [], Nn = []; let k = 0;
    for (let i = 0; i <= NA; i++) { const az = -AZ + 2 * AZ * i / NA, el = edge(az) * D, c = Math.cos(el); P.push(new THREE.Vector3(c * Math.sin(az), Math.sin(el), c * Math.cos(az))); }
    for (let i = 0; i <= NA; i++) { const nm = P[i], t = P[Math.min(NA, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), b = nm.clone().cross(t).normalize(), rw = rr(-AZ + 2 * AZ * i / NA);
      for (let j = 0; j < RS; j++) { const a = j / RS * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); const nx = nm.x * dx + b.x * dy, ny = nm.y * dx + b.y * dy, nz = nm.z * dx + b.z * dy;
        p[k] = nm.x * LR + nx * rw; p[k + 1] = nm.y * LR + ny * rw; p[k + 2] = nm.z * LR + nz * rw; n[k] = nx; n[k + 1] = ny; n[k + 2] = nz; k += 3; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); g.boundingBox = null; /* a box left over from an open-lid pose made rays (and the G13 check) skip the closed lid */ };
  const sm01 = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const F = { meshes, lowered: 0, state: null, set({ close, blink, lid, squint, angry, sad, phi, look }) {
    const ph = phi / D; /* eye pitch, degrees, + = down */ let up = 40 - 62 * close, low = -38 + 20 * Math.min(1, squint);
    const w = sm01(ph / 9); up = Math.min(up, up + (-ph + 17 - up) * w); low = low + (-ph - 19 - low) * w; /* the window follows the pupil */
    if (low > up - 6) { const m = (low + up) / 2; low = m - 3; up = m + 3; } /* never inverted: a thin slit at most */
    const bk = Math.min(1, blink * 1.15); up += (-5 - up) * bk; low += (-9 - low) * bk;
    F.lowered = (40 - up) * D; F.state = { up, low, ph, blink };
    const inner = (az) => -s * az / (70 * D), sl = (7 * sad - 5 * angry) * (1 - bk); /* sad: the inner end of the upper lid rises, angry: it drops */
    const eu = (az) => up - 16 * Math.pow(Math.min(1.4, Math.abs(az) / (70 * D)), 2) * (1 - bk) + sl * inner(az), el = (az) => low + 14 * Math.pow(Math.min(1.4, Math.abs(az) / (70 * D)), 2) * (1 - bk) * (low < -14 ? 1 : 0.3);
    /* L205 (Kerry circled it): in the corner the two rims ran on and crossed like an X. Where they meet both take the line between them, and just behind it they thin out into the skin */ const gap = az => eu(az) - el(az), eu2 = az => gap(az) < 0 ? (eu(az) + el(az)) / 2 : eu(az), el2 = az => gap(az) < 0 ? (eu(az) + el(az)) / 2 : el(az), thin = az => 0.02 + 0.98 * sm01((gap(az) + 5) / 6);
    fill(meshes.up.geometry, eu2, true); fill(meshes.low.geometry, el2, false); const rr = eR * 0.06; fillRim(meshes.upRim.geometry, eu2, az => rr * thin(az)); fillRim(meshes.lowRim.geometry, el2, az => rr * 0.8 * thin(az));
    meshes.upRim.material = bk > 0.5 ? dark : sk; /* the lash line of a shut eye */ } };
  return F; }

const shutCoverK = 0.7;
function buildHead({ skin, hair, browC, bald, beard, beardLen = 0.1, beardDepth = 0.85, beardLocks = 0, crown, lidTop = 0.36, hairStyle = 'short', glasses = null, nose = 1, lashes = false, lips = null, hairline = 0, browW = 1, noseStyle = 'ball', noseUp = 0, hairFlip = false, sideburnZ = 0, lidTube = 0.25, lidTilt = 0, browY = 0.06, lidWrap = 1, headShape = 'base', chin = 0, muzzle = 0, sculpt = null, earArc = 1.55, earScale = 1, earZ = 0, beardArc = 3.5, beardClean = false, beardSoft = false, mouthY = 0.062, eyeR = 0.076, eyeX = 0.09, eyeSink = 0.12, noseRoot = 0, noseFade = 0, lidStyle = 'kit', hairSoft = null, browArc = 0.62, noseTip = 1, noseBridge = 1, noseDrop = 0, noseWide = 1 }, R) {
  HP = headShape === 'egg' ? HP_EGG : HP_MORE[headShape] || HP_BASE; /* every feature is placed on hr(): they all follow the shape */
  const g = new THREE.Group(), sk = lidStyle === 'flat' ? clay(skin, { bumpScale: 0.3 }) /* fingerprints this strong read as ripples beside the mouth in close-ups */ : clay(skin), hm = clay(hair), ink = clay('#120b08', { roughness: 0.25, bumpScale: 0 }), white = clay('#f4efe2', { roughness: 0.32, bumpScale: 0.15 });
  const skullG = lathe(HP, 128);
  FACE = { muzzle, chin, s: sculpt };
  if (muzzle || chin || sculpt) { const p = skullG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 1e-5 || y < 0.004) continue; /* keep the bottom pole closed */
      const q = sideOff(x, y, z / r), d = z > 0 ? faceOff(x, y, z / r) / SZ : 0; p.setX(i, x * (r + q) / r); p.setZ(i, z * (r + q) / r + d); if (chin && y < 0.03) p.setY(i, y - 0.03 * chin * Math.exp(-((x / 0.08) ** 2)) * sm01((z / r - 0.35) / 0.45) * (0.03 - y) / 0.03); }
    skullG.computeVertexNormals(); smoothSeams(skullG); }
  const skull = M(skullG, sk, g); skull.scale.z = SZ; skull.userData.skull = true;
  const eY = 0.33, eX = eyeX, eR = eyeR;
  R.eyes = []; R.brows = []; R.flatFace = lidStyle === 'flat'; /* modern faces: a closed mouth is the lip line only (no dark slit that reads as stubble) */
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(eX * s, eY, surf(eX, eY) - eR * eyeSink); /* eyeSink: how deep the eyeball sits in the face */ g.add(e);
    M(new THREE.SphereGeometry(eR, 40, 30), white, e).userData.eyeball = true; /* G13 looks for these */
    const aim = new THREE.Group(); e.add(aim); const p = M(new THREE.SphereGeometry(eR * 0.27, 20, 16), ink, aim); p.userData.eyeball = true; p.scale.z = 0.45; p.position.z = eR * 0.98;
    const lid = (cover, tube, flip) => { const LR = eR * 1.06, lg = new THREE.Group();
      M(new THREE.SphereGeometry(LR, 40, 18, 0, Math.PI * 2, 0, Math.PI * cover), sk, lg);
      /* the rim of the old kit was a full ring (56 segments); here the same tessellation is cut into the front arc (the lid EDGE, always shown) and two side arcs
         that slide in under the cap as the lid closes, so a half-shut lid reads as an edge across the eye and not as a ring round it (L24). Open ends hide in the head. */
      const SEG = Math.PI * 2 / 56, piece = (a0, n) => { const r = M(new THREE.TorusGeometry(LR * Math.sin(Math.PI * cover), tube, 16, n, n * SEG), sk, lg); r.rotation.set(Math.PI / 2, 0, a0 * SEG + (flip ? Math.PI : 0)); r.position.y = LR * Math.cos(Math.PI * cover); return r; };
      piece(3, 22); lg.userData.sides = [piece(-4, 7), piece(25, 7)];
      e.add(lg); return lg; };
    const top = lid(lidTop, eR * lidTube, false), bot = lid(0.15, eR * (lidTube > 0.25 ? Math.min(lidTube * 0.84, 0.19) : lidTube * 0.84), true); /* the lower lid stays slim: a thick one reads as tired bags */ if (lidWrap < 1) for (const L of [top, bot]) L.scale.set(lidWrap, 1, 1); /* lidWrap < 1: the lids stay inside the eyeball's outline (no visor wings) */
    /* shut: the closed-lid skin. The lid cap alone leaves the sclera and the pupil showing round its rim once it swings shut (L24), so a wider skin shell
       follows the top lid, appears only when it is (almost) closed, and carries the lash crease. Rest and normal expressions never show it. */
    const shutG = new THREE.Group(), shutR = eR * 1.075, shutCover = shutCoverK;
    M(new THREE.SphereGeometry(shutR, 40, 24, 0, Math.PI * 2, 0, Math.PI * shutCover), sk, shutG);
    const cm = sk.clone(); cm.color.multiplyScalar(0.62);
    const cpts = []; for (let k = -10; k <= 10; k++) { const t = k / 10, x = eR * 0.66 * t, y = eR * (0.0 - 0.16 * (1 - t * t)); cpts.push(new THREE.Vector3(x, y, Math.sqrt(shutR * shutR - x * x - y * y) + eR * 0.012)); }
    const crease = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cpts), 24, eR * 0.032, 6), cm, e); /* the lash line of a shut eye */
    e.add(shutG); shutG.visible = crease.visible = false;
    const eyeRec = { aim, top, bot, s, tilt: lidTilt, shutG, crease, pupil: p, pz: p.position.z, eR, lidTop };
    if (lidStyle === 'flat') eyeRec.flat = flatLids(e, eR, sk, s, top, bot, shutG, crease); /* modern-only lids (L35): see flatLids */
    else { top.visible = bot.visible = false; eyeRec.wrap = wrapLids(M, e, eR, sk, { coverTop: lidTop, coverLow: 0.15, tubeTop: eR * lidTube, tubeLow: eR * (lidTube > 0.25 ? Math.min(lidTube * 0.84, 0.19) : lidTube * 0.84) }); } /* L66: the old groups stay as hidden rotation carriers for the gaze checks */
    R.eyes.push(eyeRec);
    const bg = new THREE.Group(); bg.position.set(eX * s + 0.004 * s, eY + browY, surf(eX, eY + browY + 0.03) + 0.002); g.add(bg);
    if (lidStyle === 'flat') { /* L35: the kit brow is an arc tube that ends up half inside the curved forehead (a thin stalk and a loose blob by the nose, dark fragments poking out). This one is swept along the SKULL SURFACE: every point sits 6 mm proud of the skin, tapered, closed at both ends. */
      const x0 = eX * s + 0.004 * s, y0 = eY + browY, z0 = surf(x0, y0 + 0.03) + 0.002, pts = [], NN = 14;
      for (let k = 0; k <= NN; k++) { const u = k / NN, dx = s * (-0.056 + 0.122 * u), y = 0.024 * (1 - Math.pow((u - 0.6) / 0.62, 2)) - 0.012 + 0.0, wy = y0 + y; pts.push(V(dx, y, surf(x0 + dx, wy + 0.03) + 0.003 - z0 + 0.007)); }
      const cv2 = new THREE.CatmullRomCurve3(pts), seg = 40, rad = 14, pos = [], idx = []; const Tn = new THREE.Vector3(), Nz = new THREE.Vector3(), Bn = new THREE.Vector3(), Pp = new THREE.Vector3();
      for (let i = 0; i <= seg; i++) { const u = i / seg; cv2.getPointAt(u, Pp); cv2.getTangentAt(u, Tn); Nz.set(0, 0, 1).addScaledVector(Tn, -Tn.z).normalize(); Bn.crossVectors(Tn, Nz).normalize();
        const taper = 0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * u)), cap = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(u - 0.5) - 0.44) / 0.06, 2))), r = 0.0165 * browW * taper * cap + 0.0002;
        for (let j = 0; j <= rad; j++) { const a = j / rad * Math.PI * 2; pos.push(Pp.x + Bn.x * Math.cos(a) * r + Nz.x * Math.sin(a) * r * 0.7, Pp.y + Bn.y * Math.cos(a) * r + Nz.y * Math.sin(a) * r * 0.7, Pp.z + Bn.z * Math.cos(a) * r + Nz.z * Math.sin(a) * r * 0.7); } }
      for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const bgm = new THREE.BufferGeometry(); bgm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bgm.setIndex(idx); bgm.computeVertexNormals();
      { const n = bgm.attributes.normal, p = bgm.attributes.position, m = Math.floor(seg / 2) * (rad + 1); cv2.getPointAt(0.5, Pp); if ((p.getX(m) - Pp.x) * n.getX(m) + (p.getY(m) - Pp.y) * n.getY(m) + (p.getZ(m) - Pp.z) * n.getZ(m) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } bgm.setIndex(idx); bgm.computeVertexNormals(); } }
      smoothSeams(bgm); M(bgm, clay(browC, { roughness: 0.7, bumpScale: 0.3 }), bg).userData.brow = true;
    } else {
    { /* L66: the brow is a ridge lying on the forehead (it was a bent tube, half sunk, with a notch at the far end). L67: it is laid on the forehead again for EVERY expression: the group bg only carries the
         height and the tilt; sliding a finished brow over a curved forehead lifted one end off the skin and ran the other into the wrinkle */
      const a0 = Math.PI * 0.19 + (s > 0 ? -0.08 : 0.08), arc = []; for (let k = 0; k <= 12; k++) { const a = a0 + Math.PI * browArc * k / 12; arc.push([0.06 * Math.cos(a), 0.068 * Math.sin(a) - 0.0125]); }
      const m = M(new THREE.BufferGeometry(), clay(browC), g), r = 0.0172 * browW; m.userData.brow = true; let last = '';
      bg.userData.lay = () => { const c = Math.cos(bg.rotation.z), sn = Math.sin(bg.rotation.z), key = bg.position.y.toFixed(4) + bg.rotation.z.toFixed(4); if (key !== last) { last = key; const pts = arc.map(([x, y]) => V(bg.position.x + x * c - y * sn, bg.position.y + x * sn + y * c, 0)); if (!bald) { const over = Math.max(...pts.map(q => q.y)) + r - 0.456; if (over > 0) for (const q of pts) q.y -= over; } /* never up into the hair, a crown or a helmet */
        m.geometry.dispose(); m.geometry = ridge(pts, { on: onHeight(surf), r, sink: 0.3, flat: 1.25, taper: s > 0 ? [0.05, 0.6] : [0.6, 0.05], S: 24 }); m.geometry.computeBoundingSphere(); bg.userData.top = Math.max(...pts.map(q => q.y)) + r; } return bg.userData.top; }; bg.userData.lay(); } }
    R.brows.push({ g: bg, s, y0: bg.position.y });
    const ear = new THREE.Group(); ear.position.set(hr(0.25) * 0.97 * s, 0.25 - (earScale - 1) * 0.03, -0.01 + earZ); ear.scale.setScalar(earScale); ear.rotation.y = 0.25 * s; g.add(ear);
    ear.name = 'ear'; const lobe = M(new THREE.SphereGeometry(0.06, 24, 18), sk, ear); lobe.scale.set(0.35, 1, 0.75);
    const rim = M(arcTube(0.052, 0.017, 12, 32, Math.PI * earArc), sk, ear); rim.rotation.set(0, Math.PI / 2, Math.PI * 0.72); rim.position.x = 0.012 * s;
  }
  const n0 = V(0, eY + 0.03, surf(0, eY + 0.03) - 0.015), n1 = V(0, 0.185 + 0.03 * (1 - nose), surf(0, 0.185) + (noseStyle === 'wedge' ? 0.1 : 0.046) * nose); /* L67 (Kerry's fix): the round nose is pushed straight back until the ball sits IN the face: only its depth changed, so the front view is the same and there is no gap from the side */ /* nose < 1: smaller, less protruding */
  if (noseStyle === 'wedge') { /* the reference nose (every Clayrified profile): ONE solid wedge that grows out from between the eyes,
       continues the forehead line, widens to a rounded bulb with wings and slopes back under itself to the upper lip.
       Built from horizontal slices that each reach from inside the face out to the silhouette, so from the side there is never a gap. */
    const yR = eY + 0.075 - noseRoot, yT = 0.2 + 0.02 * (1 - nose) + noseUp, yB = yT - 0.07 * Math.pow(nose, 0.6), PR = 0.175 * nose, sm = t => t * t * (3 - 2 * t);
    const pr = y => y >= yT ? 0.035 + (PR - 0.035) * Math.pow((yR - y) / (yR - yT), 1.05) : PR * Math.sqrt(Math.max(0, 1 - ((yT - y) / (yT - yB)) ** 2));
    const wd = y => { const k = Math.max(0, Math.min(1, (yR - y) / (yR - yB))); const base = 0.022 + 0.016 * k + 0.03 * Math.pow(nose, 0.8) * sm(Math.max(0, Math.min(1, (k - 0.55) / 0.35))); return y < yT ? base * Math.pow(Math.max(0, 1 - ((yT - y) / (yT - yB)) ** 2), 0.3) : base; };
    const rows = 44, cols = 40, pos = [], idx = [];
    for (let r = 0; r <= rows; r++) { const u = r / rows; let y, P, Wd;
      if (u < 0.12) { const k = sm(u / 0.12); y = yR + 0.03 * (1 - k); P = pr(yR) * k - 0.012 * (1 - k); Wd = wd(yR) * Math.sqrt(k); } /* the root: tucks in under the brow */
      else { y = yR - (yR - yB) * (u - 0.12) / 0.88; P = pr(y); Wd = wd(y); }
      if (noseFade) P = -0.014 + (P + 0.014) * sm(Math.max(0, Math.min(1, (yR + 0.03 - y) / noseFade))); /* L58: the bridge rises out of the face instead of starting as a knob */
      const back = surf(0, y) - 0.03, front = surf(0, y) + Math.max(P, -0.01), zc = (back + front) / 2, D = Math.max(0.0005, (front - back) / 2);
      for (let c = 0; c <= cols; c++) { const a = c / cols * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); const x = Wd * sa * (1 - 0.3 * Math.max(0, ca) ** 2); /* rounded-triangle section: narrower at the bridge */ pos.push(x, y, zc + D * ca); } }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = r * (cols + 1) + c, b = a + cols + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ng.setIndex(idx); ng.computeVertexNormals(); smoothSeams(ng);
    const nm = M(ng, clay(skin, { side: THREE.DoubleSide }), g); R.nose = nm;
    n1.set(0, yT, surf(0, yT) + PR);
    { const tp = M(new THREE.SphereGeometry(0.042 * nose, 28, 20), sk, g); tp.position.set(0, yT - 0.012 * nose, surf(0, yT) + PR - 0.034 * nose); tp.scale.set(1.1, 1, 1); } /* a rounded bulb over the wedge's point */
    for (const s of [-1, 1]) { const w = M(new THREE.SphereGeometry(0.03 * nose, 20, 14), sk, g); w.scale.set(0.8, 0.85, 1); w.position.set(wd(yT - 0.02) * 0.8 * s, yT - 0.03 * nose, surf(0, yT) + PR * 0.22); } /* nostril wings, half sunk into the bulb */
  } else {
  n1.y -= noseDrop; /* nose shapes for a bigger cast: size of the tip, thickness of the bridge, how far it hangs, how broad it is. All 1 / 0 = the approved nose */
  sausage(n0, n1, 0.05 * nose * noseBridge, sk, g);
  const tip = M(new THREE.SphereGeometry(0.07 * nose * noseTip, 32, 24), sk, g); tip.position.copy(n1); tip.scale.set(noseWide, 0.92, 1);
  for (const s of [-1, 1]) { const w = M(new THREE.SphereGeometry(0.03 * nose, 16, 12), sk, g); w.position.set(0.04 * nose * s * noseWide * noseTip, n1.y - 0.015 * nose, n1.z - 0.035 * nose); }
  }
  if (lashes) for (const e of R.eyes) for (let k = 0; k < 3; k++) { const ls = M(new THREE.CapsuleGeometry(0.006, 0.03, 4, 8), clay('#1a120c', { bumpScale: 0 }), e.top); const a = (0.35 + k * 0.13) * e.s; ls.position.set(Math.sin(a) * 0.08, 0.035, 0.055); ls.rotation.set(-0.6, 0, -a * 1.3); } /* lashes ride on the top lid */
  if (lidTop > 0.33) { /* L66 wrinkles: on the skin, thinning out to nothing. L67: they keep 9 mm clear of the brows: when the brows go up, the wrinkles are pushed up and closer together, as skin does */
    const ws = [0.47, 0.505].map(() => M(new THREE.BufferGeometry(), sk, g)); let last = ''; R.wrinkles = (top) => { const y0 = Math.max(0.47, top + 0.0155), y1 = Math.max(0.505, y0 + 0.024), key = y0.toFixed(4); if (key === last) return; last = key;
      [y0, y1].forEach((y, i) => { const half = hr(y) * 0.48, pts = []; for (let k = -4; k <= 4; k++) pts.push(V(k / 4 * half, y + 0.004 * Math.cos(k / 4 * 1.5), 0)); ws[i].geometry.dispose(); ws[i].geometry = ridge(pts, { on: onHeight(surf), r: 0.0068, sink: 0.45, taper: 0.55 }); }); }; R.wrinkles(0); }
  // mouth: a dark opening behind the lips; the jaw (with the beard) swings down to show it
  const mY = mouthY; R.mY = mY;
  R.mouth = M(new THREE.SphereGeometry(0.05, 24, 16), clay('#2a0d08', { bumpScale: 0 }), g); R.mouth.scale.set(1, 0.15, 0.5); R.mouth.position.set(0, mY, surf(0, mY) - 0.02);
  const lip = M(arcTube(0.042, lips ? 0.0085 : 0.0075, 10, 32, Math.PI * 0.62), clay(lips || '#4a1e14', { bumpScale: 0 }), g); lip.rotation.z = Math.PI * 0.19; lip.position.set(0, mY - 0.03, surf(0, mY) + (lidStyle === 'flat' ? 0.004 : -0.004)); R.lip = lip; if (lidStyle === 'flat') { lip.geometry = lip.geometry.clone(); R.lipBase = lip.geometry.attributes.position.array.slice(); } if (beard) lip.visible = false; /* a beard covers the lower lip: a half-hidden lip reads as a dark blob with legs */
  const ancient = lidStyle !== 'flat'; if (!ancient || !beard) { /* L78: the beardless people of the Bible get the same mouth; theirs was an old bent tube with two ends like fangs */ /* L42 (modern faces): ONE mouth. Upper lip, lower lip and the dark opening are all built from the same two curves on the skin, so they cannot drift apart when he or she talks. */
    g.remove(R.mouth, R.lip); const NM = 28, RS = 10, r0 = lips ? 0.0085 : 0.0075, X0 = -0.075, Y0 = mY - 0.1, DX = 0.15 / 40, DY = 0.16 / 40, zg = []; for (let j = 0; j <= 40; j++) for (let i = 0; i <= 40; i++) zg.push(surf(X0 + i * DX, Y0 + j * DY)); /* the face surface, sampled now (FACE is shared by all heads) */
    const zAt = (x, y) => { const u = Math.max(0, Math.min(39.999, (x - X0) / DX)), v = Math.max(0, Math.min(39.999, (y - Y0) / DY)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * 41 + i; return (zg[q] * (1 - a) + zg[q + 1] * a) * (1 - b) + (zg[q + 41] * (1 - a) + zg[q + 42] * a) * b; };
    const nAt = (x, y) => new THREE.Vector3(-(zAt(x + 0.004, y) - zAt(x - 0.004, y)) / 0.008, -(zAt(x, y + 0.004) - zAt(x, y - 0.004)) / 0.008, 1).normalize();
    const grid = (nu, nv, mat) => { const G = new THREE.BufferGeometry(), ix = []; G.setAttribute('position', new THREE.BufferAttribute(new Float32Array((nu + 1) * (nv + 1) * 3), 3)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } G.setIndex(ix); const m = M(G, mat, g); m.frustumCulled = false; return m; };
    const lm = clay(lips || '#4a1e14', { bumpScale: 0, side: THREE.DoubleSide }), hole = grid(NM, 4, clay('#2a0d08', { bumpScale: 0, side: THREE.DoubleSide })), up = grid(NM, RS, lm), lo = grid(NM, RS, lm), ends = [-1, 1].map(() => { const e = M(new THREE.SphereGeometry(1, 14, 10), lm, g); e.scale.setScalar(r0); return e; }); hole.castShadow = false;
    R.mouth = hole; R.lip = up; R.lipLo = lo; R.lipEnds = ends;
    R.setMouth = (open, smile) => { const o = Math.min(1, Math.max(0, open)), kc = -1 + 2 * Math.min(1, Math.max(0, smile)), hw = (ancient ? 0.036 : 0.0265) * (1 + (ancient ? 0.55 : 0.12) * o), /* a shout is wide, not a whistle (Antigravity) */ bow = (ancient ? 0.007 + 0.013 * Math.max(0, kc) : 0.0165) * kc * (1 - 0.65 * Math.min(1, o * 2)), yc = mY + (ancient ? 0.02 : 0.001);
      const at = (k, w) => { /* k: -1..1 along the mouth, w: +1 upper lip, -1 lower lip */ const e = Math.sqrt(Math.max(0, 1 - k * k)), x = hw * k, y = yc + bow * (k * k - 0.45) + (w > 0 ? 0.012 : -0.05) * o * e; return new THREE.Vector3(x, y, zAt(x, y)); };
      const tube = (m, w) => { const P = m.geometry.attributes.position; for (let i = 0; i <= NM; i++) { const k = -Math.cos(i / NM * Math.PI), p = at(k, w), a = at(Math.max(-1, k - 0.03), w), b = at(Math.min(1, k + 0.03), w), t = b.sub(a).normalize(), n = nAt(p.x, p.y), s = t.clone().cross(n).normalize(); n.copy(s).cross(t); const r = r0 * (1 - 0.18 * o); for (let j = 0; j <= RS; j++) { const q = j / RS * Math.PI * 2; P.setXYZ(i * (RS + 1) + j, p.x + r * (Math.cos(q) * n.x + Math.sin(q) * s.x), p.y + r * (Math.cos(q) * n.y + Math.sin(q) * s.y), p.z + 0.002 + r * (Math.cos(q) * n.z + Math.sin(q) * s.z)); } } P.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); };
      tube(up, 1); tube(lo, -1); ends.forEach((e, i) => { const p = at(i ? 1 : -1, 1); e.position.set(p.x, p.y, p.z + 0.002); e.scale.setScalar(r0 * (1 - 0.18 * o)); });
      const H = hole.geometry.attributes.position; for (let i = 0; i <= NM; i++) { const k = -Math.cos(i / NM * Math.PI), a = at(k, 1), b = at(k, -1); for (let j = 0; j <= 4; j++) { const y = a.y + (b.y - a.y) * j / 4; H.setXYZ(i * 5 + j, a.x, y, zAt(a.x, y) + 0.003); } } H.needsUpdate = true; hole.geometry.computeVertexNormals(); hole.geometry.computeBoundingSphere(); hole.geometry.computeBoundingBox(); hole.visible = o > 0.01; lo.visible = o > 0.01; };
    R.setMouth(0, 0); }
  R.jaw = new THREE.Group(); R.jaw.position.set(0, 0.2, 0); g.add(R.jaw); // pivot near the ears

  if (bald === 'fringe') { /* a wreath of hair round the back, one piece lying on the skull from temple to temple: thick in the middle, thinning out to nothing at every edge (the two bald men had a roll like a sausage behind the head) */
    const NA = 120, NY = 26, P = [], I = [], A0 = 1.18, y0 = 0.17, y1 = 0.475; for (let i = 0; i <= NA; i++) { const u = i / NA, a = A0 + (2 * Math.PI - 2 * A0) * u, ed = Math.min(u, 1 - u), rise = Math.sqrt(sm01(ed / 0.17)), side = sm01(ed / 0.13) ** 0.7, top = 0.335 + (y1 - 0.335) * rise; /* the front edge climbs from the sideburn over the ear in a curve (it ended in a square wall at the temple) */ for (let j = 0; j <= NY; j++) { const v = j / NY, lo = 0.265 - (0.265 - y0) * sm01((Math.abs(u - 0.5) < 0.5 ? 1 - Math.abs(u - 0.5) * 2 : 0) / 0.45), y = lo + (top - lo) * v, t = Math.sin(Math.PI * v) ** 0.55 * side, wave = 0.0055 * Math.sin(a * 21 + v * 5 + 1.6 * Math.sin(a * 6)) + 0.004 * Math.sin(a * 9 - v * 3), r = hr(y) - 0.008 + t * (0.04 + wave); P.push(Math.sin(a) * r, y, Math.cos(a) * r * SZ); } }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NY; j++) { const q = i * (NY + 1) + j, w = q + NY + 1; I.push(q, w, q + 1, w, w + 1, q + 1); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); const f = M(G, clay(hair, { side: THREE.DoubleSide }), g); f.userData.hair = true;
  } else if (bald === 'shaved') { /* no hair at all */
  } else if (bald) {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const t = M(grooves(new THREE.SphereGeometry(0.06, 28, 20), 0.004, 10), hm, g); t.scale.set(0.55, 0.75, 1.3); const y = 0.43 - i * 0.045; t.position.set(hr(y) * 0.98 * s, y, -0.04 - i * 0.03); t.rotation.set(0.2, 0.5 * s, 0.25 * s); }
    const back = M(arcTube(0.215, 0.05, 16, 48, Math.PI * 0.9), hm, g); back.rotation.set(Math.PI / 2, 0, Math.PI * 1.05); back.position.y = 0.37; back.scale.z = 1.5;
  } else {
    /* the hair is a thick clay slab that follows the skull (2.4 cm proud of it, so the grooves never let skin through).
       At the hairline and the nape it slopes down under the skin: one closed surface, no thin cut edge. */
    const SOFT = hairStyle === 'soft', LOCKS = hairStyle === 'wavy' || hairStyle === 'swept', LONG = hairStyle === 'long' || hairStyle === 'wavy', T = LOCKS ? 0.01 : 0.024, hp = []; for (let y = LONG ? (hairStyle === 'wavy' ? -0.08 : -0.22) : 0.15; y < 0.62; y += LOCKS ? 0.004 : SOFT ? 0.0025 : 0.01) hp.push([y < 0.1 ? hr(0.1) + T + 0.06 * (0.1 - y) : hr(y) + T, y]); /* long: the same shell flows on down to the shoulders, flaring a little */ hp.push([hr(0.625) + T * 0.8, 0.629 + T * 0.55], [0, 0.629 + T]);
    if (SOFT) { /* L45: a round crown. The kit's last ring closes with a flat cone, which showed as a pointed tip in profile and caught the back light as a white triangle */ while (hp.length && hp[hp.length - 1][1] > 0.585) hp.pop(); const [rT, yT] = hp[hp.length - 1], hT = 0.629 + T - yT; for (let q = 1; q <= 22; q++) { const f = q / 22 * Math.PI / 2; hp.push([q === 22 ? 0 : rT * Math.cos(f), yT + hT * Math.sin(f)]); } }
    const hg = lathe(hp, LOCKS ? 240 : SOFT ? 360 : 120) /* fine mesh: the hairline edge is smooth, not stepped */, hpos = hg.attributes.position, sm = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let i = 0; i < hpos.count; i++) { const x = hpos.getX(i), y = hpos.getY(i), z = hpos.getZ(i), r = Math.hypot(x, z); if (r < 1e-5) continue; const c = z / r; /* 1 = front */
      const lim0 = LOCKS && LONG ? lerp1(-0.06, 0.53, sm(c, 0.3, 0.58)) /* the under-shell opens fully before the brows, and its edge stays under the strands */ /* an arched hairline around a round face, not a box */ : LONG ? lerp1(-0.3, 0.47 + hairline * 1.6, sm(c, 0.42, 0.6)) /* long: open only where the face is */ : c >= 0 ? 0.33 + hairline * 0.6 + (0.14 + hairline) * sm(c, 0.25, 0.75) : 0.33 - (LOCKS ? 0.17 : 0.13) * sm(-c, 0.2, 0.8); const lim = SOFT ? (0.33 + hairline * 0.6) + (0.14 + hairline) * sm(c, 0.25, 0.75) - 0.13 * sm(-c, 0.2, 0.8) /* continuous across the ear line (the kit formula steps 2.4 cm there) */ + 0.012 * Math.sin(Math.atan2(x, z) * 6.5 + 0.5) * sm(c, 0.2, 0.7) - 0.03 * sm(x / hr(0.45), 0.1, 0.9) * sm(c, 0.3, 0.8) /* the fringe falls lower on one side */ : lim0; /* swept: the hair comes down to the nape, no bowl-cut */ /* forehead 0.47 (+hairline), sides above the ears, nape 0.2 */
      if (SOFT && y > 0.585) continue; const k = sm(y, lim - 0.03, lim + 0.004), outer = y < 0.1 ? hr(0.1) + T + 0.06 * (0.1 - y) : hr(Math.min(y, 0.628)) + T, inner = y < 0.12 ? 0.06 : hr(Math.min(y, 0.628)) - (LOCKS ? 0.032 : 0.012) /* locks/sculpted heads: deep enough to stay under the sculpted temples */, rn = Math.max(0.001, inner + k * (outer - inner)); hpos.setX(i, x * rn / r); hpos.setZ(i, z * rn / r); }
    if (SOFT) { /* L35: ONE soft clay hair mass (modern men): the skull shell with a low-frequency sweep (planar ridges, so no radial seam / pinwheel at the crown), a lifted front quiff and a scalloped hairline */
      const o = hairSoft || {}, ang = o.dir ?? 0.25, cs = Math.cos(ang), sn = Math.sin(ang), CY = 0.3, ct = new THREE.Vector3();
      for (let i = 0; i < hpos.count; i++) { const x = hpos.getX(i), y = hpos.getY(i), z = hpos.getZ(i), r = Math.hypot(x, z); if (r < 1e-5) continue; const c = z / r, th = Math.atan2(x, z);
        const top = sm(y, 0.36, 0.56), fr = sm(c, -0.1, 0.7);
        const quiff = (o.quiff ?? 0.03) * Math.exp(-(((th + 0.35) / 0.75) ** 2)) * sm(y, 0.46, 0.6) * fr; /* the front-top mass that sweeps over */
        const s2 = (z * cs - x * sn), ridge = (o.ridge ?? 0.0028) * Math.sin(s2 / 0.052 * Math.PI * 2 + 1.4 * Math.sin(x * 8)) * top * (0.35 + 0.65 * fr);
        const roll = (o.roll ?? 0.012) * top * Math.sin(x * 14 + 0.6) * Math.exp(-(((th + 0.1) / 1.2) ** 2)) * fr; /* wide soft clumps at the front, not strands */
        const d = (quiff + ridge + roll) * sm(r, 0.0, 0.13) /* fades out at the pole: no spike */; ct.set(x, y - CY, z); const L = ct.length(); if (L < 1e-5) continue; const k2 = (L + d) / L; hpos.setXYZ(i, x * k2, CY + (y - CY) * k2, z * k2); }
      hg.computeVertexNormals(); smoothSeams(hg); }
    const SWEPT = hairStyle === 'swept'; const cap = M(SOFT ? hg : LOCKS && !SWEPT ? (sweepBack(hg, -0.12, 0.9), hg) : grooves(hg, 0.005, SWEPT ? 40 : 30), SOFT ? clay(hair, { roughness: 1, specularIntensity: 0.12, bumpScale: 0.35, sheen: 0 }) /* matte: a back light on the ridges drew white dashes (L45) */ : LOCKS && !SWEPT ? clay(new THREE.Color(hair).multiplyScalar(0.9).getStyle()) : hm, g); /* swept: the shell shows at the back and nape, so it is grooved hair, not a dark cap */ cap.userData.hair = true; cap.scale.z = SZ; /* under the strands: a darker shell, so gaps read as depth */
    if (hairStyle === 'wavy' || hairStyle === 'swept') { hairLocks(hairStyle, g, hm, T, R); if (hairFlip) R.hairLocks.scale.x = -1; /* part on the other side */ }

    if (R.earrings) for (const sd of [-1, 1]) { const ring = M(new THREE.TorusGeometry(0.022, 0.0055, 8, 24), clay(R.earrings, { roughness: 0.3, bumpScale: 0 }), g); ring.position.set((hr(0.2) + 0.01) * sd, 0.17, 0.0); ring.rotation.y = Math.PI / 2; }
    if (!LOCKS && !SOFT) for (const s of [-1, 1]) { const sb = M(new THREE.CapsuleGeometry(0.03, 0.09, 8, 16), hm, g); sb.position.set(hr(0.3) * 0.95 * s, 0.31, 0.05); }
  }
  if (beard) {
    const t = 0.03, pts = []; for (let y = 0.0; y <= 0.04; y += 0.01) pts.push([hr(y) + t, y]); pts.unshift([hr(0) * 0.6 + t, -0.02]);
    /* one sculpted piece: the jaw band and the mass under the chin are merged, then ONE strand pattern is cut into both */
    const bandG = lathe(pts, 144, -beardArc / 2, beardArc); /* L64: centred on the chin (it was centred on the left ear, so its end stuck out behind the neck) */ bandG.applyMatrix4(new THREE.Matrix4().compose(V(0, -0.2, 0), new THREE.Quaternion(), V(1, 1, SZ * 1.04)));
    if (beardClean) { /* L102: the band sinks into the jaw at both ends (a cut end stuck out like a thorn) */ const p = bandG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z); if (q < 1e-4) continue; const u = Math.max(0, Math.min(1, (beardArc / 2 - Math.abs(Math.atan2(x, z))) / 0.42)), k = 1 - (1 - u * u * (3 - 2 * u)) * 0.055 / q; p.setX(i, x * k); p.setZ(i, z * k); } }
    const massG = new THREE.SphereGeometry(0.15, 96, 64); massG.applyMatrix4(new THREE.Matrix4().compose(V(0, 0.03 - beardLen * 0.9 - 0.2 + (beardSoft ? 0.014 : 0), surf(0, 0.05) - (beardSoft ? 0.09 : 0.08)), new THREE.Quaternion(), V(beardSoft ? 1.4 : 1.25, 0.8 + beardLen * 5, beardDepth + (beardSoft ? 0.12 : 0)))); /* beardDepth: front-to-back volume (seen in profile) */
    const bg = mergeGeometries([bandG, massG]); bg.computeVertexNormals(); const nb = bg.attributes.normal.array.slice(); /* smooth, indexed */
    /* strands are stored separately from the shape, so draping can move the shape and the strands are cut back in afterwards */
    const base = bg.attributes.position.array.slice(), n = base.length / 3, gx = new Float32Array(n), gz = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], r = Math.hypot(x, z); if (r < 1e-4) continue;
      const fade = Math.max(0, Math.min(1, (-0.165 - y) / 0.025)), a = Math.atan2(x, z); const k = fade * ((beardClean ? 0 : 0.006) * Math.sin(a * 26 + y * 9 + Math.sin(y * 23) * 0.8) + beardLocks * 0.022 * Math.pow(0.5 + 0.5 * Math.sin(a * 8 + 1.3 + y * 4), 2) * Math.min(1, (-0.18 - y) / 0.08)); /* + chunky locks: depth in profile, not even grooves */ gx[i] = x / r * k; gz[i] = z / r * k; } /* strands fade out at the top edge: a clean line under the mustache */
    const beardM = M(bg, clay(beard, { side: THREE.DoubleSide, bumpScale: 0.08 }), R.jaw); R.beardMeshes = [beardM]; R.beardStrands = { base, gx, gz, nb }; R.beardSoft = beardSoft;
    { const p = bg.attributes.position; for (let i = 0; i < n; i++) p.setXYZ(i, base[i * 3] + gx[i], base[i * 3 + 1], base[i * 3 + 2] + gz[i]); bg.computeVertexNormals(); smoothSeams(bg); }
    for (const s of [-1, 1]) { if (sideburnZ < 0) { const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, y = 0.36 - 0.32 * t, th = s * (1.32 - 0.3 * t), r = hr(y) + 0.012; pts.push(V(r * Math.sin(th), y, r * Math.cos(th) * SZ)); }
        M(lockGeo(pts, 0.034, 0.45, false, 1), clay(beard), g); } /* a flat sideburn laid on the cheek, in front of the ear, down into the beard */
      else if (!sideburnZ) sausage(V(hr(0.3) * 0.95 * s, 0.29, 0.0), V(hr(0.07) * 0.98 * s, 0.05, 0.06), 0.032, clay(beard), g); /* sideburnZ > 0: none (a short beard on the jaw only) */
      const mo = sausage(V(0.015 * s, n1.y - 0.07, surf(0.015, n1.y - 0.07) + 0.014), V(0.1 * s, mY + 0.03, surf(0.1, mY + 0.03) + 0.004), 0.026, clay(beard), g); /* the moustache lies on the lip along its whole length */
      if (mo && mo.isObject3D) { const pv = new THREE.Group(); pv.position.set(0.015 * s, n1.y - 0.07, surf(0.015, n1.y - 0.07)); g.add(pv); mo.position.sub(pv.position); pv.add(mo); (R.stache = R.stache || []).push([pv, s]); } }
  }
  if (glasses) { const gm = clay(glasses, { roughness: 0.3, bumpScale: 0 }); for (const s of [-1, 1]) { const ring = M(new THREE.TorusGeometry(0.068, 0.009, 10, 32), gm, g); ring.position.set(0.09 * s, 0.33, surf(0.09, 0.33) + 0.045); }
    const br = M(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), gm, g); br.rotation.z = Math.PI / 2; br.position.set(0, 0.35, surf(0, 0.35) + 0.04);
    for (const s of [-1, 1]) { const a0 = V(0.158 * s, 0.335, surf(0.09, 0.33) + 0.04), a1 = V((hr(0.34) + 0.004) * s, 0.34, surf(0.09, 0.33) - 0.06), a2 = V((hr(0.3) * 0.98) * s, 0.3, -0.02); /* L116: one bent arm: from the rim along the skin, over the top of the ear, hooked down behind it */ const on = (y, z, o) => { const q = hr(y) + o; return V(Math.sqrt(Math.max(1e-4, q * q - (z / 0.94) * (z / 0.94))) * s, y, z); }, P = [a0]; { /* laid on the real skin: from outside toward the head's axis, the first hit counts */ let sk0 = null; g.traverse(o => { if (o.userData.skull) sk0 = o; }); sk0.updateMatrixWorld(true); const inv = sk0.matrixWorld.clone().invert(), side = sk0.material.side; sk0.material.side = THREE.DoubleSide; const rc = new THREE.Raycaster(); g.updateMatrixWorld(true);
        const skin = (y, z, o) => { const dir = V(-s, 0, 0), from = V(0.6 * s, y, z); rc.set(from.clone().applyMatrix4(g.matrixWorld), dir.clone().transformDirection(g.matrixWorld)); const h = rc.intersectObject(sk0, false)[0]; return h ? g.worldToLocal(h.point.clone()).add(V(o * s, 0, 0)) : on(y, z, o); };
        const zs = [a0.z - 0.035, a0.z - 0.07, a0.z - 0.105, 0.08, 0.05]; zs.forEach((z, i) => { const u = (i + 1) / zs.length, q = skin(0.336 - 0.008 * u, z, 0.0105); if (Math.abs(q.x) < Math.abs(a0.x) + 0.004 * (i + 1)) q.x = (Math.abs(a0.x) + 0.004 * (i + 1)) * s; if (i < 3) q.x += [0.013, 0.013, 0.005][i] * s; /* clear of the eyelid's corner */ P.push(q); }); P.push(skin(0.327, 0.018, 0.015), skin(0.322, -0.015, 0.016), skin(0.306, -0.038, 0.012), skin(0.28, -0.05, 0.006), skin(0.25, -0.055, 0.002)); sk0.material.side = side; }
      const c = new THREE.CatmullRomCurve3(P, false, 'centripetal'); M(new THREE.TubeGeometry(c, 60, 0.0068, 14), gm, g); for (const e of [0, 1]) M(new THREE.SphereGeometry(0.0068, 14, 10), gm, g).position.copy(c.getPoint(e)); } } /* each arm runs from the rim along the temple to the ear: no floating stub */ /* glasses: rings in front of the eyes, arms back to the ears */
  if (crown) { /* the band sits ON the hair: tapered to the skull at y 0.46-0.54, squashed front-to-back like the head (no floating gap) */
    const cg = new THREE.Group(); cg.position.y = 0.515; cg.scale.z = SZ * 1.03; g.add(cg); cg.add(crownPiece()); /* one piece, shared with the crown on the cushion (kit/crown.js, L148) */ }
  HP = HP_BASE; FACE = { muzzle: 0, chin: 0, s: null }; return g;
}

/* L77 (found by Antigravity): a beard hid the mouth completely, so bearded men spoke without one. The opening and a lower lip lie ON the beard, under the moustache, and move with the jaw.
   The beard's own front surface is measured once (highest z of its points around each spot), so the mouth follows any beard. */
function beardMouth(R, skin) { const B = R.beardMeshes[0], NX = 25, NY = 25, X0 = 0.1, Y0 = -0.32, Y1 = -0.04, Z = new Float32Array(NX * NY); const measure = () => { const P = B.geometry.attributes.position.array, n = P.length / 3; Z.fill(-9); /* the beard as it lies NOW, also after it has settled on the chest */
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z < 0 || Math.abs(x) > X0 + 0.01 || y < Y0 || y > Y1) continue; const a = (x + X0) / (2 * X0) * (NX - 1), b = (y - Y0) / (Y1 - Y0) * (NY - 1); for (let q = Math.max(0, Math.floor(a) - 1); q <= Math.min(NX - 1, Math.ceil(a) + 1); q++) for (let w = Math.max(0, Math.floor(b) - 1); w <= Math.min(NY - 1, Math.ceil(b) + 1); w++) if (z > Z[w * NX + q]) Z[w * NX + q] = z; }
  let last = 0.2; for (let q = 0; q < NX; q++) { for (let w = 0; w < NY; w++) { if (Z[w * NX + q] < 0) Z[w * NX + q] = last; else last = Z[w * NX + q]; } } for (let k = 0; k < 3; k++) { const c = Z.slice(); for (let w = 1; w < NY - 1; w++) for (let q = 1; q < NX - 1; q++) Z[w * NX + q] = (c[w * NX + q] * 2 + c[w * NX + q - 1] + c[w * NX + q + 1] + c[(w - 1) * NX + q] + c[(w + 1) * NX + q]) / 6; } };
  const at = (x, y) => { const a = Math.min(NX - 1.001, Math.max(0, (x + X0) / (2 * X0) * (NX - 1))), b = Math.min(NY - 1.001, Math.max(0, (y - Y0) / (Y1 - Y0) * (NY - 1))), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j; return (Z[j * NX + i] * (1 - u) + Z[j * NX + i + 1] * u) * (1 - v) + (Z[(j + 1) * NX + i] * (1 - u) + Z[(j + 1) * NX + i + 1] * u) * v; };
  const G = new THREE.Group(); R.jaw.add(G); const NU = 28, NV = 8, hp = new Float32Array((NU + 1) * (NV + 1) * 3), ix = []; for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); hg.setIndex(ix); const hole = M(hg, clay('#2a0d0a', { bumpScale: 0, side: THREE.DoubleSide }), G); hole.castShadow = false; hole.frustumCulled = false;
  const lipC = new THREE.Color(skin).lerp(new THREE.Color('#8a2f28'), 0.42).getStyle(), NL = 30, RS = 10, lp = new Float32Array((NL + 1) * (RS + 1) * 3), li = []; for (let i = 0; i < NL; i++) for (let j = 0; j < RS; j++) { const a = i * (RS + 1) + j, b = a + RS + 1; li.push(a, b, a + 1, b, b + 1, a + 1); } const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setIndex(li); const lip = M(lg, clay(lipC, { bumpScale: 0, roughness: 0.5, side: THREE.DoubleSide }), G); lip.frustumCulled = false;
  /* upper teeth: one soft ivory bar with shallow notches; without it an open mouth is lost in a dark beard */
  const TU = 40, TV = 6, tp = new Float32Array((TU + 1) * (TV + 1) * 3), ti = []; for (let i = 0; i < TU; i++) for (let j = 0; j < TV; j++) { const a = i * (TV + 1) + j, b = a + TV + 1; ti.push(a, a + 1, b, b, a + 1, b + 1); } const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setIndex(ti); const teeth = M(tg, clay('#d9cdb0', { bumpScale: 0, roughness: 0.6, side: THREE.DoubleSide }), G); teeth.castShadow = false; teeth.frustumCulled = false;
  const top = R.mY - 0.2 + 0.028; let L = [0, 0, 0]; const draw = (open = L[0], smile = L[1], angry = L[2]) => { L = [open, smile, angry]; G.visible = open > 0.03; if (!G.visible) return; measure(); const o = Math.min(1, open), mad = smile > 0 ? 0 : Math.min(1, angry), hw = 0.05 + 0.014 * o + 0.012 * smile + 0.01 * mad * o, drop = 0.024 + 0.062 * o, sq = smile > 0 ? 0.6 : 0.26, /* speaking: a rounded box, not a U (a U smiles) */
      lift = 0.008 * o /* the jaw sinks, the upper edge stays under the moustache */, low = u => top - drop * Math.pow(Math.max(0, 1 - u * u), sq) - 0.014 * mad * o * u * u, up = u => top + lift + 0.012 * (1 - u * u) - 0.018 * mad * o * Math.pow(Math.abs(u), 1.6) /* anger pulls the corners down */, wide = v => 1 - 0.2 * mad * v /* and the mouth is wider below than above */;
    for (let i = 0; i <= NU; i++) { const u = -Math.cos(i / NU * Math.PI); for (let j = 0; j <= NV; j++) { const x = u * hw * wide(j / NV), y = low(u) + (up(u) - low(u)) * j / NV, k = (i * (NV + 1) + j) * 3; hp[k] = x; hp[k + 1] = y; hp[k + 2] = at(x, y) + 0.004; } } hg.attributes.position.needsUpdate = true; hg.computeVertexNormals();
    teeth.visible = o > 0.18; if (teeth.visible) { const h = 0.015 + 0.007 * o; for (let i = 0; i <= TU; i++) { const u = (i / TU * 2 - 1), x = u * hw * 0.86 * wide(1), notch = Math.pow(Math.abs(Math.sin(i / TU * Math.PI * 6)), 0.35), tall = 0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - u * u)) /* an arch: shorter towards the corners */; for (let j = 0; j <= TV; j++) { const v = j / TV, y = up(u * 0.86) - 0.005 - h * tall * v * (0.9 + 0.1 * notch), k = (i * (TV + 1) + j) * 3; tp[k] = x; tp[k + 1] = y; tp[k + 2] = at(x, y) + 0.0062 + 0.0014 * notch * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)) * (1 - 0.6 * Math.abs(u)); } } tg.attributes.position.needsUpdate = true; tg.computeVertexNormals(); }
    const c = [], t = new THREE.Vector3(), s = new THREE.Vector3(), nr = new THREE.Vector3(); for (let i = 0; i <= NL; i++) { const u = -Math.cos(i / NL * Math.PI) * (smile > 0 ? 0.97 : 0.84), x = u * hw, y = low(u); c.push(V(x, y, at(x, y) + 0.004)); } for (let i = 0; i <= NL; i++) { t.copy(c[Math.min(NL, i + 1)]).sub(c[Math.max(0, i - 1)]).normalize(); nr.set(c[i].x * 0.8, -0.1, 1).normalize(); s.crossVectors(t, nr).normalize(); nr.crossVectors(s, t).normalize(); const r = 0.0125 * Math.sqrt(Math.max(0.02, Math.sin(i / NL * Math.PI))); for (let j = 0; j <= RS; j++) { const a = j / RS * Math.PI * 2, k = (i * (RS + 1) + j) * 3; lp[k] = c[i].x + (s.x * Math.cos(a) + nr.x * Math.sin(a)) * r; lp[k + 1] = c[i].y + (s.y * Math.cos(a) + nr.y * Math.sin(a)) * r; lp[k + 2] = c[i].z + (s.z * Math.cos(a) + nr.z * Math.sin(a)) * r * 0.9; } } lg.attributes.position.needsUpdate = true; lg.computeVertexNormals(); }; return draw; }

/* Hair built like the references: many thick sculpted strands (tapered, flattened clay ropes) laid over a dark under-shell.
   'wavy': a side part, strands sweep down over the skull and hang to the shoulders in waves, open around the face (S06 modern woman).
   'swept': a side part, chunky strands swept across the top to the other side, tips lifting at the forehead (S12/S13 modern men). */
function lockGeo(pts, R0, flat, up, blunt = 0) { const cv = new THREE.CatmullRomCurve3(pts), N = 48, S = 10, pos = [], idx = [], P = new THREE.Vector3(), Tn = new THREE.Vector3(), Nr = new THREE.Vector3(), B = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { const t = i / N; cv.getPointAt(t, P); cv.getTangentAt(t, Tn); Nr.set(P.x, up ? P.y - 0.2 : 0, P.z).normalize(); B.crossVectors(Tn, Nr).normalize(); Nr.crossVectors(B, Tn).normalize();
    const r = R0 * Math.pow(Math.min(1, t / 0.1), 0.6) * (blunt ? Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.93) / 0.07), 2))) : Math.pow(Math.max(0.0, 1 - Math.pow(t, 2.5)), 0.6)) + 0.0006;
    for (let j = 0; j <= S; j++) { const a = j / S * Math.PI * 2; const w = Math.cos(a) * r, h = Math.sin(a) * r * flat; pos.push(P.x + B.x * w + Nr.x * h, P.y + B.y * w + Nr.y * h, P.z + B.z * w + Nr.z * h); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  { const p = g.attributes.position, n = g.attributes.normal; cv.getPointAt(0.5, P); const k = Math.floor(N / 2) * (S + 1); const dx = p.getX(k) - P.x, dy = p.getY(k) - P.y, dz = p.getZ(k) - P.z; if (dx * n.getX(k) + dy * n.getY(k) + dz * n.getZ(k) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); } } /* faces point outward */
  return smoothSeams(g); }
/* L54: below the cheeks long hair is swept back, clear of the jaw: hanging in front of the chin, the far side read as a beard in profile */
function sweepBack(geo, z0 = -0.03, k = 0.66) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); if (y > 0.34 || z < z0) continue; const t = Math.min(1, (0.34 - y) / 0.2); p.setZ(i, z0 + (z - z0) * (1 - k * t * t * (3 - 2 * t))); } p.needsUpdate = true; geo.computeVertexNormals(); smoothSeams(geo); }
function hairLocks(style, g, hm, T, R) {
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const rad = y => y >= 0.3 ? hr(Math.min(y, 0.628)) + (style === 'wavy' ? 0.012 * (0.62 - y) : 0) : hr(0.3) + (style === 'wavy' ? 0.004 + 0.14 * (0.3 - y) : 0.05 * (0.3 - y)); /* wavy: volume, the bob flares out toward the ends */ /* below the cheeks the hair hangs straight down, flaring a little */
  const at = (th, y, off) => { const r = rad(y) + off; return V(r * Math.sin(th), y, r * Math.cos(th) * SZ); };
  const geos = [], wrap = (a, b) => b - a > Math.PI ? a + 2 * Math.PI : a - b > Math.PI ? a - 2 * Math.PI : a; /* start angle on the near side of the end angle: strands never go the long way round, across the face */
  if (style === 'wavy') {
    const xp = 0.05; /* part: a little to her left */
    for (const side of [-1, 1]) { const n = side > 0 ? 19 : 22;
      for (let i = 0; i < n; i++) { const u = (i + 0.5 * rnd()) / n, th1 = side * (0.95 + (Math.PI - 0.95) * Math.pow(u, 0.9)), wph = u * 1.2 + rnd() * 0.5, R0 = 0.034 + 0.006 * rnd();
        /* start on the part line: from the front hairline over the top to the crown */
        const ps = Math.PI * 0.2 + u * Math.PI * 0.55, sy = 0.33 + 0.3 * Math.sin(ps), sz = Math.cos(ps) * 0.3; const th0 = wrap(Math.atan2(xp - side * 0.012, sz), th1); /* both sides start a little past the part: they overlap, no skin shows */
        const pts = []; const yEnd = -0.06 - 0.05 * rnd() + 0.06 * Math.max(0, 1 - Math.abs(th1) / 1.2);
        for (let k = 0; k <= 24; k++) { const t = k / 24, ease = 1 - Math.pow(1 - Math.min(1, t / 0.45), 2), th = th0 + (th1 - th0) * ease, y = t < 0.45 ? sy + (0.4 - sy) * Math.pow(t / 0.45, 1.8) : 0.4 + (yEnd - 0.4) * ((t - 0.45) / 0.55);
          const yF = Math.max(y, 0.535 + (-1.5) * sm01((Math.abs(th) - 0.75) / 0.35)); /* over the forehead the strands stay above y 0.5 (no helmet across the brows); they only fall once they reach the temples */
          const wave = t > 0.3 ? 0.024 * Math.sin(yF * 26 + wph) * Math.min(1, (t - 0.3) / 0.2) : 0; pts.push(at(th + wave * 1.6, yF, T + (1 - u) * 0.016 + R0 * (0.62 * sm01(t / 0.12) - 0.55 * (1 - sm01(t / 0.12))) /* shingled: each strand lies a little above the one behind it, so neighbours never cut through each other */ /* the strand's root dives under the shell: no tabs at the part */ + (t > 0.45 ? 0.006 + 0.01 * (t - 0.45) : 0))); }
        geos.push(lockGeo(pts, R0 * 1.12, 0.7, true, 1)); } }
  } else { /* swept */
    const xp = -0.11;
    for (let i = 0; i < 26; i++) { const u = (i + 0.5 * rnd()) / 26, R0 = 0.036 + 0.008 * rnd();
      const ps = Math.PI * 0.28 + u * Math.PI * 0.5, sy = 0.33 + 0.29 * Math.sin(ps), sz = Math.cos(ps) * 0.3, th0r = Math.atan2(xp - 0.015, sz);
      /* the long side: across the top to the right, front strands ending in tips over the forehead, back ones down to the nape */
      const th1 = 0.15 + u * 2.6 + 0.08 * rnd(), th0 = wrap(th0r, th1), y1 = u < 0.25 ? 0.535 + 0.015 * rnd() : th1 < 1.35 ? 0.52 : 0.45 - 0.22 * (u - 0.25) / 0.75, pts = []; /* nothing in front of the ears comes below the brows */
      for (let k = 0; k <= 16; k++) { const t = k / 16, th = th0 + (th1 - th0) * t, y = sy + (y1 - sy) * Math.pow(t, 1.4); pts.push(at(th, y, T + (1 - u) * 0.014 + R0 * (0.6 * sm01(t / 0.12) - 0.4 * (1 - sm01(t / 0.12))) + (u < 0.25 ? 0.03 * t * t : 0.006 * t))); } /* shingled, roots tucked under */
      geos.push(lockGeo(pts, R0, 0.62, true)); }
    for (let i = 0; i < 11; i++) { const u = (i + 0.5 * rnd()) / 11, R0 = 0.034 + 0.006 * rnd(); /* the short side: down to above the left ear */
      const ps = Math.PI * 0.3 + u * Math.PI * 0.48, sy = 0.33 + 0.29 * Math.sin(ps), sz = Math.cos(ps) * 0.3, th1 = -0.55 - u * 2.3, th0 = wrap(Math.atan2(xp + 0.015, sz), th1), y1 = th1 > -1.35 ? 0.5 : 0.42 - 0.18 * u, pts = [];
      for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(at(th0 + (th1 - th0) * t, sy + (y1 - sy) * Math.pow(t, 1.3), T + (1 - u) * 0.01 + R0 * (0.6 * sm01(t / 0.12) - 0.4 * (1 - sm01(t / 0.12))) + 0.004 * t)); }
      geos.push(lockGeo(pts, R0, 0.62, true)); }
  }
  const mg = mergeGeometries(geos); if (style === 'wavy') sweepBack(mg);
  const lm = M(mg, hm, g); lm.userData.locks = true; lm.userData.hair = true; R.hairLocks = lm; }

/* L142 (Kerry: the farmer's and the lady's hand were not done right): fingers CLOSE UNTIL THEY TOUCH. In the hand's own plane the thing is a circle: centre (cx, cy) on the palm side, radius r (hand units, a hand is scaled by 1.35). First the lower link turns until it touches, then the upper one */
const touch = (cx, cy, r, tip = 0.0265) => { const seg = (ax, ay, bx, by) => { const ex = bx - ax, ey = by - ay, t = Math.max(0, Math.min(1, ((cx - ax) * ex + (cy - ay) * ey) / (ex * ex + ey * ey))); return Math.hypot(ax + ex * t - cx, ay + ey * t - cy); }; let f = 0, k = 0; const end = a => [-0.036 * Math.sin(a), -0.04 - 0.036 * Math.cos(a)]; for (let a = 0; a < 1.75; a += 0.01) { if (seg(0, -0.04, ...end(a)) < r + 0.0143) break; f = a; } const [x, y] = end(f); for (let a = 0; a < 1.9; a += 0.01) { if (seg(x, y, x - tip * Math.sin(f + a), y - tip * Math.cos(f + a)) < r + 0.0136) break; k = a; } return [f, k]; };
/* a handle of radius r in the fist: its axis runs along z through poleAt(r) */
export const poleAt = r => [0.0287 + r, -0.02]; /* a wide round thing between two hands: radius r(z) at the height of each finger */
export const heldHand = k => HELD[k] ||= HOLDS[k]();
const POLE_R = 0.0128, HOLDS = { pole: () => { const [x, y] = poleAt(POLE_R), a = touch(-x, y, POLE_R); return { F: [a, a, a, a], T: { p: [-0.012, 0.018, 0.03], d: [-0.044, -0.004, -0.02], l: 1.12 } }; },
  bowl: () => ({ F: [0.03, 0.01, -0.01, -0.03].map(z => { const h = 0.139 + z * 1.35, r = (0.1075 + 0.052 * Math.sin(Math.min(9, h / 0.0205) / 9 * 1.5)) / 1.35, r0 = (0.1075 + 0.052 * Math.sin(0.139 / 0.0205 / 9 * 1.5)) / 1.35; return touch(-(0.0318 + r0), 0, r); }), T: { p: [-0.008, -0.006, 0.047], d: [-0.04, -0.016, 0.004], l: 1.0 } }) }, HELD = {};
function buildHand(skin, s, fine = false) { const Q1 = fine ? 14 : 8, Q2 = fine ? 32 : 12; /* fine: round fingertips in close-ups */
  const g = new THREE.Group(), sk = clay(skin), H = { g, fingers: [] };
  const palm = M(new THREE.SphereGeometry(0.052, 28, 20), sk, g); palm.scale.set(0.6, 1, 0.95);
  [0.03, 0.01, -0.01, -0.03].forEach((z, i) => { const f = new THREE.Group(); f.position.set(0, -0.04, z); g.add(f);
    const a = M(new THREE.CapsuleGeometry(0.0145, 0.024, Q1, Q2), sk, f); a.position.y = -0.018;
    const k = new THREE.Group(); k.position.y = -0.036; f.add(k); const b = M(new THREE.CapsuleGeometry(0.0138, 0.02 - Math.abs(i - 1.2) * 0.004, Q1, Q2), sk, k); b.position.y = -0.014;
    H.fingers.push({ f, k }); });
  H.thumb = new THREE.Group(); H.thumb.position.set(-0.015 * s, -0.005, 0.042); g.add(H.thumb); M(new THREE.CapsuleGeometry(0.016, 0.035, Q1, Q2), sk, H.thumb).position.y = -0.025;
  H.set = (curl = 0.35, point = false) => { if (curl && (curl.F || HOLDS[curl])) { const q = curl.F ? curl : HELD[curl] ||= HOLDS[curl](); H.fingers.forEach(({ f, k }, i) => { f.rotation.z = -s * q.F[i][0]; k.rotation.z = -s * q.F[i][1]; }); H.thumb.position.set(q.T.p[0] * s, q.T.p[1], q.T.p[2]); H.thumb.scale.set(1, q.T.l, 1); H.thumb.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(q.T.d[0] * s, q.T.d[1], q.T.d[2]).normalize()); return; } if (curl === 'stem') { /* round a slim stem (13 mm radius, L128): the fingers carry it from below, the thumb lies ACROSS it and closes the hand on the open side (the fingers are too short to go all the way round) */ H.fingers.forEach(({ f, k }) => { f.rotation.z = -s * 1.2; k.rotation.z = -s * 0.72; }); H.thumb.position.set(-0.043 * s, 0.0165, 0.036); H.thumb.scale.set(1, 1.16, 1); H.thumb.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(-s * 0.031, -0.0315, -0.022).normalize()); return; } H.thumb.position.set(-0.015 * s, -0.005, 0.042); H.thumb.scale.set(1, 1, 1); if (curl === 'grip') { /* around something round of about 2 cm radius (L109): fingers behind it, thumb across the front. Angles solved for contact with palm and both finger links */ H.fingers.forEach(({ f, k }) => { f.rotation.z = -s * 0.82; k.rotation.z = -s * 0.86; }); H.thumb.rotation.set(0.1, 0, -s * 1.4); return; } H.fingers.forEach(({ f, k }, i) => { const c = point && i === 0 ? 0.05 : (point ? 1 : curl); f.rotation.z = -s * c * 1.2; k.rotation.z = -s * c * 1.3; });
    const tc = point ? 0.9 : curl; H.thumb.rotation.set(0.5 + 0.5 * tc, 0, -s * (0.5 + 0.6 * tc)); };
  H.set(); return H;
}

export function buildCharacter({ skin = '#c8784e', tunic, trim, mantle, sash, seated = false, outfit = 'robe', pants = '#2f3a52', shoes = '#ece6da', earrings = null, legLen = 0, chest = 0, hips = 0, waist = 0, bust = 0, shoulderIn = 0, skirt = null, armLen = 1, ...h }) {
  const root = new THREE.Group(), R = { root, earrings };
  R.body = new THREE.Group(); root.add(R.body); // pivot at the feet: lean, sway, bob
  const modern = outfit === 'modern';
  const tm = modern ? knit(tunic, [1, 1.3]) : clay(tunic);
  const T = modern ? [[0, 0.6], [0.2, 0.6], [0.212, 0.63]].concat(smoothProfile([[0.214, 0.66], [0.208 + hips, 0.7], [0.2 + chest * 0.3 + hips * 0.2 + waist, 0.84], [0.214 + chest * 0.6 + bust, 0.98], [0.222 + chest + bust * 0.8, 1.08], [0.208 + chest * 0.8 - shoulderIn, 1.17], [0.16 - shoulderIn * 0.6, 1.245], [0.1 - shoulderIn * 0.3, 1.295]]), [[0.08, 1.31], [0, 1.31]]) /* modern: a soft waist and sloping shoulders (no box) */ /* shirt/sweater over the hips */
                   : [[0, 0.098], [0.27, 0.096], [0.292, 0.092], [0.302, 0.094], [0.306, 0.102], [0.306, 0.114], [0.303, 0.15], [0.28, 0.35], [0.235, 0.6], [0.222, 0.72], [0.232, 0.86], [0.238, 1.02], [0.238, 1.14], [0.22, 1.23], [0.13, 1.29], [0.08, 1.31], [0, 1.31]]; /* cinched at the belt so arms can hang */
  if (modern && skirt) { /* a knit A-line skirt over the top of the legs, hem at mid-shin; the legs stay inside its radius */
    const sk = M(lathe([[0, 0.24], [0.3, 0.24], [0.29, 0.26], [0.258, 0.37], [0.222, 0.5], [0.206, 0.62], [0.2, 0.66], [0, 0.66]], 72) /* points bottom-up: normals face out */, knit(skirt.color || '#6a4a5a', [2.4, 1.4]), R.body); sk.scale.z = 0.86; R.skirt = sk; sk.userData.part = 'skirt'; }
  if (modern) { /* modern clothes: sweater or shirt, jeans as two legs that swing from the hip, shoes */
    R.robe = M(lathe(T, 96), knit(tunic, [2.2, 1.6]), R.body); R.robe.scale.z = 0.8; R.robe.userData.part = 'upper'; /* gate tag (L25 self-intersection groups) */ /* an oval chest, flatter front to back than a tube */
    { const rib = M(new THREE.TorusGeometry(0.212, 0.022, 14, 72), clay(new THREE.Color(tunic).multiplyScalar(0.9).getStyle()), R.body); rib.userData.part = 'hem'; rib.rotation.x = Math.PI / 2; rib.position.y = 0.625; rib.scale.set(1, 0.8, 0.8); /* torus: scale y is the depth after the rotation */ } /* ribbed sweater hem */
    const pm = clay(pants, { roughness: 0.7 }); { const hp = M(lathe([[0, 0.5], [0.19, 0.5], [0.198, 0.58], [0.2, 0.64], [0, 0.64]], 48), pm, R.body); hp.scale.z = 0.8; hp.userData.part = 'pelvis'; R.pelvis = hp; } /* hips oval like the sweater */
    R.legs = [-1, 1].map(sd => { const L = new THREE.Group(); L.position.set(0.095 * sd, 0.56, 0); R.body.add(L); sausage(V(0, 0, 0), V(0, -0.47, 0.0), 0.088, pm, L);
      const ft = M(new THREE.SphereGeometry(0.075, 32, 20), clay(shoes, { roughness: 0.45 }), L); ft.scale.set(1.0, 0.62, 1.75); ft.position.set(0, -0.52, 0.075);
        return L; });
    R.feet = R.legs.map(L => L.children[1]);
  } else if (!seated) {
    R.robe = M(folds(lathe(T, 72), 0.012, 9, 0.05, 0.7), tm, R.body); R.robe.userData.part = 'upper';
    R.feet = [-1, 1].map(s => { const ft = M(new THREE.SphereGeometry(0.075, 24, 16), clay('#6a4426'), root); ft.scale.set(0.85, 0.5, 1.5); ft.position.set(0.1 * s, 0.035, 0.2); return ft; });
  } else {
    /* seated: the robe's upper body sits on the seat at y = 0.55; the skirt drapes over the thighs and down the shins.
       Place the root so y = 0.55 is the seat top; the feet land 0.5 below it. */
    R.robe = M(folds(lathe([[0, 0.5], [0.27, 0.5], [0.275, 0.56], [0.235, 0.62], ...T.filter(([, y]) => y > 0.62)], 72), 0.008, 9, 0.5, 0.75), tm, R.body); R.robe.userData.part = 'upper';
    for (const sd of [-1, 1]) {
      const th = M(new THREE.CapsuleGeometry(0.12, 0.34, 10, 24), tm, R.body); th.rotation.x = Math.PI / 2; th.position.set(0.12 * sd, 0.6, 0.2);
      const sh = M(lathe([[0, 0], [0.13, 0], [0.12, 0.25], [0.105, 0.48], [0, 0.5]], 40, 0, Math.PI * 2), tm, R.body); sh.position.set(0.12 * sd, 0.05, 0.39);
    }
    { const kb = M(new THREE.CapsuleGeometry(0.115, 0.24, 10, 24), tm, R.body); kb.rotation.z = Math.PI / 2; kb.position.set(0, 0.6, 0.33); } /* cloth bridging the knees: no dark gap between the thighs */
    /* the robe falls from the knees to the ankles as one skirt in front of both shins (no trouser legs) */
    const skirt = M(folds(lathe([[0.3, 0.0], [0.285, 0.2], [0.26, 0.45], [0.24, 0.6], [0.2, 0.66], [0.1, 0.685], [0, 0.69]], 64), 0.014, 9, 0, 0.6), clay(tunic, { side: THREE.DoubleSide }), R.body); skirt.scale.set(1, 1, 0.75); skirt.position.set(0, 0.03, 0.42); /* hangs in front of the calves; its back stays clear of the seat front */
    const lapDrape = M(folds(lathe([[0, 0.0], [0.29, 0.0], [0.28, 0.1], [0.25, 0.14], [0, 0.15]], 56), 0.01, 8, 0, 0.15), tm, R.body); lapDrape.scale.set(1, 1, 1.3); lapDrape.position.set(0, 0.56, 0.12); /* stays behind the skirt top: poking through made a dark notch */
    R.feet = [-1, 1].map(sd => { const ft = M(new THREE.SphereGeometry(0.075, 24, 16), clay('#8a5a34'), root); ft.scale.set(0.85, 0.5, 1.5); ft.position.set(0.12 * sd, 0.058, 0.58); /* toes show past the hem, resting on the floor */ return ft; });
  }
  const neck = M(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 28), clay(skin), R.body); neck.position.y = 1.33; if (modern) { const st = M(new THREE.CylinderGeometry(0.115, 0.152, 0.1, 48, 1, true), tm, R.body); st.position.set(0, 1.288, -0.004); st.rotation.x = -0.12; st.userData.part = 'collar'; } /* L118: the sweater runs up to its collar; from behind a strip of neck showed BELOW it */
  const col = M(new THREE.TorusGeometry(0.12, 0.024, 14, 40), clay(trim), R.body); col.userData.part = 'collar'; col.rotation.x = Math.PI / 2 + 0.25; col.position.set(0, 1.3, 0.015);
  if (!modern) { const belt = M(new THREE.TorusGeometry(0.232, 0.028, 14, 56), clay(sash), R.body); belt.rotation.x = Math.PI / 2; belt.position.y = 0.72;
  const knot = M(new THREE.SphereGeometry(0.038, 16, 12), clay(sash), R.body); knot.position.set(0.07, 0.71, 0.222);
  for (const s of [-1, 1]) { const tail = M(new THREE.CapsuleGeometry(0.02, 0.17, 8, 12), clay(sash), R.body); tail.position.set(0.08 + s * 0.016, 0.59, 0.228); tail.rotation.z = 0.08 * s; } }
  if (mantle) { const mp = seated ? [[0.3, 0.58], [0.275, 0.7], [0.246, 0.95], [0.232, 1.06], [0.229, 1.14], [0.211, 1.236], [0.165, 1.271], [0.128, 1.294], [0.108, 1.29], [0.1, 1.27]] : [[0.31, 0.35], [0.28, 0.65], [0.246, 0.95], [0.232, 1.06], [0.229, 1.14], [0.211, 1.236], [0.165, 1.271], [0.128, 1.294], [0.108, 1.29], [0.1, 1.27]]; /* seated: the cloak ends on the seat, not through it */ /* L57: the neck edge tucks in under the collar (it stopped short and left a dark gap behind the neck) */
    const m = M(folds(lathe(smoothProfile(mp), 64, Math.PI * 0.6, Math.PI * 0.8), 0.01, 7, 0.35, 1.0), clay(mantle, { side: THREE.DoubleSide }), R.body); m.scale.set(1.08, 1, 1.1); } // a cloak hanging behind the arms
  R.arms = [-1, 1].map(s => {
    const sh = new THREE.Group(); sh.position.set(0.3 * s, 1.17, 0); R.body.add(sh); /* shoulder at the edge of the chest: arms hang against the body */
    if (modern) { M(new THREE.SphereGeometry(0.08, 24, 18), tm, sh); sausage(V(0, 0, 0), V(0, -0.24, 0.0), 0.07, tm, sh); }
    else { /* L64: the robe sleeve is one turned shape per half, points bottom-up so normals face out; both halves end in the same 7 cm ball at the elbow, so it bends without a step */
      M(new THREE.SphereGeometry(0.06, 16, 12), tm, sh); M(lathe([[0, -0.31], [0.0268, -0.3047], [0.0495, -0.2895], [0.0647, -0.2668], [0.07, -0.24], [0.0705, -0.17], [0.073, -0.1], [0.0775, -0.04], [0.08, 0], [0.0739, 0.0306], [0.0566, 0.0566], [0.0306, 0.0739], [0, 0.08]], 56), tm, sh); }
    const el = new THREE.Group(); el.position.y = -0.24; sh.add(el);
    M(lathe([[0.047, -0.17], [0.048, -0.2], [0.053, -0.212], [0.064, -0.217], [0.075, -0.211], [0.0805, -0.196], [0.0795, -0.175], [0.0755, -0.1], [0.0725, -0.04], [0.0708, 0], [0.0654, 0.0271], [0.05, 0.05], [0.0271, 0.0654], [0, 0.0708]], 56), /* it was drawn top-down: inside-out, so half of every forearm sat in its own shadow, and its open top let the upper arm poke through */ clay(tunic, { side: THREE.DoubleSide }), el); /* closed rolled cuff hugging the wrist: no open hole */
    sausage(V(0, 0, 0), V(0, -0.22, 0), 0.046, clay(skin), el);
    const wr = new THREE.Group(); wr.position.y = -0.27; el.add(wr);
    const hand = buildHand(skin, s, !modern); hand.g.scale.setScalar(1.35); wr.add(hand.g);
    return { sh, el, wr, hand, s };
  });
  if (!modern) for (const s of [-1, 1]) { const cap = M(new THREE.SphereGeometry(0.095, 40, 28), tm, R.body); cap.scale.set(1.12, 0.92, 0.98); cap.position.set(0.268 * s, 1.2, 0); } /* shoulder cap: robe cloth bridging the sloping torso to the top of each arm, so the arm flows out of the robe instead of a tube butting onto it (body-attached: arm pivots and hand poses untouched) */
  R.head = buildHead({ skin, ...h }, R); R.head.position.y = 1.35; R.body.add(R.head); if (h.headScale) R.head.scale.set(...h.headScale); /* e.g. [0.88, 1.05, 0.95]: a taller, narrower egg */
  R.lidRest = h.lidTop || 0.36;
  if (legLen) { /* adapted build: longer legs lift the whole upper body (a more natural 4-head figure in 3D) */
    for (const c of R.body.children) if (!R.legs || !R.legs.includes(c)) c.position.y += legLen;
    if (R.legs) R.legs.forEach(L => { L.position.y += legLen; L.scale.y = (0.56 + legLen) / 0.56; const ft = L.children[1]; ft.scale.y /= L.scale.y; ft.position.y = -(0.52 + legLen) / L.scale.y; });
  }
  if (chest) R.arms.forEach(a => { a.sh.position.x += chest * 0.4 * a.s; });
  if (shoulderIn) R.arms.forEach(a => { a.sh.position.x -= shoulderIn * 0.6 * a.s; });
  let tmDouble = null;
  if (modern) { R.arms.forEach(a => { a.sh.children[0].scale.setScalar(0.72); a.sh.children[1].scale.set(0.8, 1, 0.8); a.sh.position.x -= 0.065 * a.s; a.sh.position.y -= 0.05; a.sh.children[1].geometry = lathe([[0, -0.245], [0.057, -0.24], [0.058, -0.12], [0.058, 0.0], [0.04, 0.026], [0, 0.03]], 40) /* points bottom-up: normals face out */; a.sh.children[1].position.set(0, 0, 0); a.sh.children[1].quaternion.identity(); a.sh.children[1].scale.set(1, 1, 1); /* lathe sleeve: even knit, no stretched capsule UVs */ a.el.children[0].geometry = lathe([[0.056, 0.0], [0.055, -0.08], [0.051, -0.16], [0.052, -0.19], [0.05, -0.205], [0.043, -0.214], [0.038, -0.2]].reverse() /* bottom-up: normals face out. Top-down the sleeve shadowed itself and looked like a darker cloth (L111) */, 40); /* a straight sleeve the same width as the upper arm, with a soft rolled cuff */ const j = M(new THREE.SphereGeometry(0.056, 24, 16), tm, a.el); j.userData.elbow = true; if (h.lidStyle === 'flat') { if (!tmDouble) { tmDouble = tm.clone(); tmDouble.side = THREE.DoubleSide; } a.el.children[0].material = tmDouble; } /* L35: the forearm sleeve is the same knit as the upper arm (it was plain clay: a visible texture jump at the elbow) */ }); /* one continuous sleeve: matching radii and a rounded elbow, no stacked posts */ /* the arm grows out of the sloping shoulder, half inside the sweater */
    if (armLen !== 1) R.arms.forEach(a => { a.sh.children[1].scale.y *= armLen; a.el.position.y *= armLen; a.el.children[0].scale.y *= armLen; { const sk = a.el.children[1]; if (sk.geometry.type === 'CapsuleGeometry') { const pr = sk.geometry.parameters; sk.geometry = new THREE.CapsuleGeometry(pr.radius, pr.length * armLen, 12, 24); } else sk.scale.y *= armLen; sk.position.y *= armLen; } a.wr.position.y *= armLen; }); /* (a capsule is rebuilt longer, never scaled: scaling stretched its round end out of the elbow joint as a skin patch on the outside of a bent elbow) */ /* L36 (modern only, option armLen): the big-head body has arms too short to hold a phone near the face, so the arm bones (and their sleeves) are lengthened */
    R.head.position.y -= 0.035; } /* slimmer sleeves, shoulders tucked in: not a bodybuilder */ /* smaller shoulder balls tucked into the sweater: no puffed epaulettes */

  // ---------- posing API (all angles in radians) ----------
  R.setBody = ({ lean = 0, sway = 0, twist = 0, bob = 0, breathe = 0, shift = 0 } = {}) => { R.body.rotation.set(lean, twist, sway); R.body.position.y = bob; R.body.position.x = shift; R.robe.scale.set(1 + breathe * 0.008, 1, 1 + breathe * 0.012); }; /* breathing moves the chest only: hands resting on things stay planted */
  R.setHead = ({ nod = 0, turn = 0, tilt = 0 } = {}) => R.head.rotation.set(nod, turn, tilt);
  R.joy = (j) => { (R.stache || []).forEach(([pv, s]) => { pv.rotation.z = s * 0.5 * j; pv.position.y = (pv.userData.y0 ??= pv.position.y) + 0.004 * j; }); /* the area under the eyes is left alone: raised cheeks and lids looked like swollen double bags (Kerry, L117) */ };
  // lid: + closes (1 = shut), - widens; squint raises the lower lid; brows: raise (up/down), angry (inner down), sad (inner up)
  R.setFace = ({ lid = 0, blink = 0, look = [0, 0], squint = 0, raise = 0, angry = 0, sad = 0, open = 0, browL = 0, soft = 0, smile = 0, fury = 0 /* L190: real anger, the INNER ends of the brows go down and together. 'angry' lifts them on the bearded faces and reads tired; it stays as it is because approved faces were made with it */, joy = 0 /* L117: a smile under a beard without a drawn mouth: only the moustache's ends go up. 0 = every face as it was */ } = {}) => {
    if (joy || R.joyOn) { R.joyOn = true; R.joy(joy); }
    R.faceState = { blink, lid }; /* read by the gate (G13 closed-lid integrity) */
    const close = Math.max(lid >= 0 ? lid * 0.75 : lid * 0.6, blink * 1.35); // expression lids stay readable; only a blink fully shuts
    const shut = close > 0.95, pk = Math.min(1, Math.max(0, (close - 0.3) / 0.5)); /* pk: the pupil sinks back into the eyeball as the lid passes over it */
    R.eyes.forEach(({ aim, top, bot, s, tilt = 0, shutG, crease, pupil, pz, eR, lidTop, flat, wrap }) => {
      /* L65: while any slit is open the pupil stays on the surface, only pressed flatter so it slips under the lid (front at 1.035 eR, lids start at 1.05). It used to sink into the eyeball from close = 0.3 on,
         which left blank white eyes in every half-shut frame and whenever a character looked down with heavy lids. It sinks only when the eye is really shut. */
      if (shut || blink >= 0.9) { pupil.position.z = pz - 0.14 * eR; pupil.scale.set(0.7, 0.7, 0.315); }
      else { const fl = Math.min(1, Math.max(0, (close - 0.3) / 0.1)); pupil.position.z = pz - 0.015 * fl * eR; pupil.scale.set(1, 1, 0.45 - 0.19 * fl); }
      if (flat) { aim.rotation.set(-look[1] * 0.4, look[0] * 0.45, 0); flat.set({ close, blink, lid, squint, angry, sad, phi: aim.rotation.x, look }); top.rotation.set(0.1 + flat.lowered, 0, 0); return; } /* the kit lid groups stay hidden; top.rotation.x mirrors the lid so G9b keeps working */
      shutG.visible = crease.visible = shut; for (const m of top.children) if (m.geometry.type === 'TorusGeometry') m.visible = !shut; for (const m of bot.children) if (m.geometry.type === 'TorusGeometry') m.visible = !shut; { const u = Math.min(1, Math.max(0, (close - 0.3) / 0.25)), k = 1 - 0.38 * u * u * (3 - 2 * u); for (const m of top.userData.sides) m.scale.setScalar(k); } shutG.rotation.set(0.1 + tilt + close + angry * 0.1 + sad * 0.12, 0, 0);
      aim.rotation.set(-look[1] * 0.4, look[0] * 0.45, 0);
      top.rotation.set(0.1 + tilt + close + angry * 0.1 + sad * 0.12, 0, 0.12 * s * (1 - Math.min(1, soft)) - sad * 0.2 * s + fury * 0.3 * s /* the lids slant down to the nose */); /* soft also levels the lids: their inward tilt is what reads stern. sad tilts them the OTHER way, outer corners down: with the same sign as stern every sad face looked angry (L130) */
      bot.rotation.set(Math.PI - 0.1 - squint * 0.35 * (1 - joy) - blink * 0.2, 0, -0.12 * s);
      if (wrap) { const st = { topX: 0.1 + tilt + Math.min(close, 0.3) + angry * 0.1 + sad * 0.12, topZ: top.rotation.z, lowX: bot.rotation.x, lowZ: bot.rotation.z, drop: Math.max(0, close - 0.3), shut, thin: Math.min(1, Math.max(0, (close - 0.3) / 0.4)) };
        /* L72: the upper lid follows the gaze, as a real one does. Pupil radius 16 deg; outside a blink at least 60% of its height stays in sight (Nathan looked up under a heavy lid and only two black specks were left) */
        const az = look[0] * 0.45, phi = look[1] * 0.4 * 57.3, seen = () => (wrap.visibleTop(st, az) - (phi - 16)) / 32; if (!blink) { for (let q = 0; q < 24 && seen() < 0.6; q++) { if (st.drop > 0) st.drop = Math.max(0, st.drop - 0.03); else st.topX -= 0.03; } }
        /* and whatever part of the pupil is under the lid lies flatter than the lid (1.06 eR): at full height it is 1.10 eR and came out through the skin */
        const rec = R.eyes.find(q => q.wrap === wrap); if (!shut && blink < 0.9 && wrap.visibleTop(st, az) < phi + 17) { pupil.position.z = pz - 0.015 * eR; pupil.scale.z = 0.26; } rec.seen = seen(); rec.front = (pupil.position.z + 0.27 * eR * pupil.scale.z) / eR; rec.under = wrap.visibleTop(st, az) < phi + 16;
        wrap.set(st); }
    });
    R.brows.forEach(({ g, s, y0 }, i) => { const extra = i === 0 ? browL : 0; g.position.y = y0 + 0.03 * (raise + extra) - 0.018 * angry + 0.008 * sad; g.rotation.z = R.flatFace ? s * (0.35 * angry - 0.38 * sad - 0.1 * soft) : s * (-0.35 * angry + 0.35 * sad + 0.3 * soft); }); if (fury) R.brows.forEach(({ g, s }) => { g.rotation.z += s * 0.78 * fury; g.position.y -= 0.062 * fury; g.position.x = (g.userData.x0 ??= g.position.x) - s * 0.022 * fury; }); else R.brows.forEach(({ g }) => { if (g.userData.x0 !== undefined) g.position.x = g.userData.x0; }); /* soft: relaxed brows (the resting brow reads stern) */
    if (R.brows[0].g.userData.lay) { const top = Math.max(...R.brows.map(({ g }) => g.userData.lay())); if (R.wrinkles) R.wrinkles(top); }
    if (R.beardMeshes && R.opts && R.opts.beardMouth) { /* OFF: Kerry (24 Dec): the drawn-on mouth and teeth look off. The beard moves with the jaw, as in the David video */ if (!R.beardMouth) { R.beardMouth = beardMouth(R, skin); R.mouth.scale.setScalar(0.001); } R.beardMouth(open, smile, angry); (R.stache || []).forEach(([pv, s]) => { pv.rotation.z = -s * 0.2 * angry * Math.min(1, open * 2.5); }); R.jaw.position.y = 0.2 - 0.01 * open; }
    R.jaw.rotation.x = 0.16 * open; if (R.beardMeshes && R.opts && (R.opts.beardLen || 0) > 0.03) { /* L204: a LONG beard turned with the jaw swings into the chest (the collar came through it) and hardly moves. It drops in front of the chest instead, and the moustache lifts against it */ const J = R.jaw; J.userData.p0 ??= J.position.clone(); J.rotation.x = -0.035 * open; J.position.set(J.userData.p0.x, J.userData.p0.y - 0.036 * open, J.userData.p0.z + 0.012 * open); (R.stache || []).forEach(([pv, s]) => { pv.userData.y0 ??= pv.position.y; pv.position.y = pv.userData.y0 + 0.004 * joy + 0.007 * open; pv.rotation.z = s * (0.5 * joy + 0.16 * open); }); } if (R.setMouth) { R.setMouth(open, smile); return; }
    if (typeof R.beardMouth === 'function') { R.mouth.visible = false; return; }
    R.mouth.scale.set(1, 0.15 + 0.85 * open, 0.5); R.lip.position.y = (R.mY ?? 0.062) - 0.03 - 0.03 * open; R.lip.rotation.z = smile > 0 ? Math.PI * 1.19 : Math.PI * 0.19; R.lip.position.y += smile > 0 ? 0.06 : 0; R.mouth.visible = R.flatFace ? open >= 0.05 : !(smile > 0 && open < 0.05);
    if (R.lipBase) { /* the flat lip tube is bent onto the curve of the face (a planar arc floated 1 cm off the cheek in 3/4 view as a hook beyond the silhouette) */ const th = R.lip.rotation.z, c = Math.cos(th), sn = Math.sin(th), P = R.lip.geometry.attributes.position, B = R.lipBase; for (let i = 0; i < P.count; i++) { const x = B[i * 3], y = B[i * 3 + 1], xf = x * c - y * sn; P.setXYZ(i, x * 0.72, y, B[i * 3 + 2] - 12 * xf * xf); } P.needsUpdate = true; R.lip.geometry.computeBoundingSphere(); } /* smile: the curve IS the closed mouth (ends at the slit's corners), not a second line under it */
  };
  // arm: fwd raises forward, out raises sideways, twist rolls, bend folds the elbow; curl 0 open → 1 fist; point
  R.setArm = (side, { fwd = 0.1, out = 0.13, twist = 0, bend = 0.35, wrist = 0, curl = 0.35, point = false } = {}) => {
    const a = R.arms[side === 'L' ? 0 : 1]; a.pose = { fwd, out, twist, bend, wrist, curl, point }; a.sh.rotation.set(-fwd, twist * a.s, out * a.s); a.el.rotation.set(-bend, 0, 0); a.wr.rotation.set(-wrist, 0, 0); a.hand.set(curl, point);
  };
  /* L59: a robed walk driven by the DISTANCE covered, so a planted foot stays where it is while the body passes over it (no sliding). Half the cycle a foot is down and moves back at body speed,
     the other half it lifts under the robe and swings forward, and is flat again before it comes out past the hem (toes never cross the cloth). The front of the robe gives where a toe steps out.
     dist = metres walked, amt 0..1 fades the stride at the end; S = metres per step pair. Returns the body motion for setBody / setArm. */
  R.stride = (dist, amt = 1, S = 0.62, style = R.gait || 'farmer') => {
    const ph = dist / S, A0 = S / 4, sm = t => t * t * (3 - 2 * t), cl = t => Math.max(0, Math.min(1, t));
    R.feet.forEach((f, i) => { const u = (((ph + i / 2) % 1) + 1) % 1; let z, y; if (u < 0.5) { z = A0 * (1 - 4 * u); y = 0; } else { const k = (u - 0.5) * 2; z = -A0 + 2 * A0 * sm(k); y = 0.034 * Math.sin(Math.PI * k) * (1 - sm(cl((k - 0.35) / 0.4))); }
      f.position.z = 0.2 - 0.05 * amt + z * amt; f.position.y = 0.035 + y * amt;
      if (R.swing) { /* bare legs under a short tunic swing from the hip (L143): the foot turns about its ball, so the heel lifts behind and the toes lift in front, and the top of the shin stays under the cloth. Before, the whole leg slid back like a post and came out through the tunic */ const dz = f.position.z - 0.2, th = Math.max(-0.42, Math.min(0.5, -dz / 0.62)); f.rotation.x = th; f.position.y += (th < 0 ? 0.24 : 0.115) * Math.sin(Math.abs(th)) - 0.035 * (1 - Math.cos(th)); /* rolled over heel or toes, never into the ground */ } });
    const g = R.robe.geometry, P = g.attributes.position; if (!R.robe.userData.base) R.robe.userData.base = P.array.slice(); const B = R.robe.userData.base;
    for (let i = 0; i < P.count; i++) { const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2]; let dz = 0; if (y < 0.55 && z > 0) { const t = (0.55 - y) / 0.45, fr = cl(z / 0.2); for (const f of R.feet) { const e = Math.max(0, f.position.z + 0.112 - 0.3); dz = Math.max(dz, e * 0.6 * t * t * fr * Math.exp(-(((x - f.position.x) / 0.13) ** 2))); } } P.setXYZ(i, x, y, z + dz); }
    P.needsUpdate = true; g.computeVertexNormals(); smoothSeams(g); R.robe.rotation.set(0, 0, 0);
    return carriage(ph, style, amt, Math.sign(R.feet[0].position.x) || -1); /* L149: each arm swings AGAINST the leg of its side, the hips shift, the head stays level */
  };
  // walk cycle: phase 0..1 per step pair; feet slide forward/back under the robe, robe swings
  R.walk = (phase, amt = 1) => {
    const w = phase * Math.PI * 2;
    if (R.legs) R.legs.forEach((L, i) => { const p = w + i * Math.PI; L.rotation.x = -Math.sin(p) * 0.32 * amt; L.position.y = 0.56 + Math.max(0, Math.cos(p)) * 0.02 * amt; });
    else R.feet.forEach((f, i) => { const p = w + i * Math.PI; f.position.z = 0.22 + Math.sin(p) * 0.13 * amt; f.position.y = 0.035 + Math.max(0, Math.cos(p)) * 0.035 * amt; });
    if (!R.legs) R.robe.rotation.set(Math.sin(w * 2) * 0.03 * amt, 0, Math.sin(w) * 0.04 * amt);
    return { bob: Math.abs(Math.sin(w)) * 0.025 * amt, sway: Math.sin(w) * 0.035 * amt, swing: Math.sin(w) * 0.35 * amt };
  };
  // ---------- collision: nothing passes through the body ----------
  // The robe is a lathe, so its surface is known exactly at every height: radius(y). The mantle adds ~10% at the sides/back.
  const bodyR = (y) => { if (y <= T[1][1]) return T[1][0]; for (let i = 2; i < T.length; i++) if (y <= T[i][1]) { const [r0, y0] = T[i - 1], [r1, y1] = T[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.12; };
  const surfaceR = (x, y, z) => { let r = bodyR(y) + 0.015; if (y > 1.24 && y < 1.36) r = Math.max(r, 0.15); return r; };
  const inv = new THREE.Matrix4(), P = new THREE.Vector3();
  const armSamples = [[0, -0.17, 0.062], [0, -0.24, 0.06]] /* the top of the arm attaches inside the sleeve: not a collision */, foreSamples = [[0, -0.06, 0.05], [0, -0.14, 0.048], [0, -0.22, 0.046]], handSample = [0, -0.32, 0.05]; /* sized to the real forearm and hand */
  const armPen = (a) => { // deepest point of this arm inside the body (metres)
    let worst = 0; a.front = false; const test = (obj, [x, y, z], rad) => { P.set(x, y, z).applyMatrix4(obj.matrixWorld).applyMatrix4(inv); if (P.y < 0.05 || P.y > 1.36) return;
      const d = surfaceR(P.x, P.y, P.z) + rad - Math.hypot(P.x, P.z); if (d > worst) { worst = d; a.front = Math.abs(Math.atan2(P.x, P.z)) < Math.PI * 0.3; } };
    armSamples.forEach(sm => test(a.sh, sm, sm[2])); foreSamples.forEach(sm => test(a.el, sm, sm[2])); test(a.el, handSample, handSample[2]); return worst; };
    R.solve = ({ on = true } = {}) => {
    R.root.updateMatrixWorld(true); inv.copy(R.body.matrixWorld).invert();
    let report = 0;
    for (const a of R.arms) { // push the arm outward until it clears the body (at most ~0.6 rad)
      let pen = armPen(a), k = 0;
      while (on && pen > 0.008 && k < 15) /* light contact allowed: hands can rest on the robe */ { if (a.front) a.sh.rotation.x -= 0.04; else a.sh.rotation.z += 0.04 * a.s; /* hands in front come forward; arms at the side move out */ a.sh.updateMatrixWorld(true); pen = armPen(a); k++; }
      if (k) { /* the last step back until it just touches: whole steps of 0.04 made an arm jump 2 cm between two frames (L141) */ let lo = 0, hi = 0.04; const turn = d => { if (a.front) a.sh.rotation.x += d; else a.sh.rotation.z -= d * a.s; a.sh.updateMatrixWorld(true); }; for (let n = 0; n < 5; n++) { const mid = (lo + hi) / 2; turn(mid); if (armPen(a) > 0.008) hi = mid; else lo = mid; turn(-mid); } turn(lo); pen = armPen(a); }
      report = Math.max(report, pen);
    }
    (R.beardMeshes || []).forEach((m) => { /* drape the SHAPE onto the chest, then cut the strands back in so the texture is the same everywhere */
      const pos = m.geometry.attributes.position, { base, gx, gz, nb } = R.beardStrands, Nn = new THREE.Vector3();
      const toBody = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), back = new THREE.Matrix4().copy(toBody).invert();
      for (let i = 0; i < pos.count; i++) {
        P.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]); let ks = 1;
        if (on && R.beardSolid && !R.work) { /* L174: a one-piece beard is pushed forward by one smooth rule that never changes the order of front and back, and that fades out at its own limits. Before, points just inside a limit moved and their neighbours did not: light slits in the king's beard */
          P.applyMatrix4(toBody); const s1 = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); }, yy = Math.min(P.y, 1.36), Rb = Math.max(bodyR(yy) + 0.015, 0.15 * s1((yy - 1.19) / 0.05)) + 0.012, w = s1((1.43 - P.y) / 0.08) * s1((Rb - Math.abs(P.x)) / 0.045); if (w > 0) { const zs = Math.sqrt(Math.max(0, Rb * Rb - P.x * P.x)) - 0.002, K = 0.026, t = (P.z - zs) / K; if (t < 5) P.z += (zs + K * Math.log(1 + Math.exp(t)) - P.z) * w; }
          P.applyMatrix4(back); }
        else if (on && R.beardSoft && !R.work) { /* L64: soft drape. The push starts gently (a hard start left a crease across the beard) and the back sheet stays 3 cm behind the front one, without strands (they nicked through the grooves) */
          P.applyMatrix4(toBody); Nn.set(nb[i * 3], nb[i * 3 + 1], nb[i * 3 + 2]).transformDirection(toBody); const f0 = Math.max(0, Math.min(1, (Nn.z + 0.35) / 0.6)), fr = f0 * f0 * (3 - 2 * f0);
          if (P.y < 1.4 && P.z > -0.08) { const Rb = surfaceR(P.x, Math.min(P.y, 1.36), P.z) + 0.012; if (Math.abs(P.x) < Rb) { const zs = Math.sqrt(Rb * Rb - P.x * P.x) - 0.018 + 0.032 * fr, d = zs - P.z, K = 0.04; if (d > K) P.z += d; else if (d > -K) P.z += (d + K) ** 2 / (4 * K); if (d > -K) ks = fr; } }
          P.applyMatrix4(back); }
        else if (on && !R.work) { P.applyMatrix4(toBody);
          if (P.y < 1.36 && P.z > -0.08) { const Rb = surfaceR(P.x, P.y, P.z) + 0.012; if (Math.abs(P.x) < Rb) { const zs = Math.sqrt(Rb * Rb - P.x * P.x); if (P.z < zs) { Nn.set(nb[i * 3], nb[i * 3 + 1], nb[i * 3 + 2]).transformDirection(toBody); P.z = zs + (Nn.z > 0 ? 0.012 : 0); } } } /* front surface stays ahead of the back surface: no flicker */
          P.applyMatrix4(back); }
        pos.setXYZ(i, P.x + gx[i] * ks, P.y, P.z + gz[i] * ks);
      }
      pos.needsUpdate = true; m.geometry.computeVertexNormals(); smoothSeams(m.geometry);
    });
    if (typeof R.beardMouth === 'function') R.beardMouth(); /* the mouth follows the beard as it lies now */ return report; // remaining arm penetration in metres (the clip checker)
  };
  R.setFace(); R.setArm('L'); R.setArm('R');
  return R;
}
