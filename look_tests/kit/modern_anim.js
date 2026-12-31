// Keyframe machinery for the MODERN section (look_tests/modern.html).
// A key captures the WHOLE pose of a clay rig (every node's position / rotation / scale) after a pose function has solved arms, lean, head, gaze at build time.
// At render time poses are blended between keys (no solving per frame), faces swap quickly, and blinks / talking / breathing are deterministic layers on top.
//   const A = new Actor(ch, 'Him'); A.key({ t, mv, ease, pose: (ch) => {...}, head: {nod,turn,tilt}, face: {...}, fmv, hmv }); ... A.apply(t, tq)
// t = ARRIVAL time of the key (absolute voiceover seconds), mv = seconds the move takes (it starts at t - mv, holds the previous pose before that).
import * as THREE from 'three';
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const sm = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
const back = (x, s = 1.2) => { x = clamp01(x); const c3 = s + 1; return 1 + c3 * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); }; /* overshoots a little, settles */
const FACE0 = { fury: 0, lid: 0, squint: 0, raise: 0, angry: 0, sad: 0, open: 0, browL: 0, soft: 0, smile: 0, look: [0, 0] };
export const faceN = (f = {}) => ({ ...FACE0, ...f, look: [...(f.look || [0, 0])] });
const mixFace = (a, b, k) => { const o = {}; for (const key of Object.keys(FACE0)) { if (key === 'look') o.look = [lerp(a.look[0], b.look[0], k), lerp(a.look[1], b.look[1], k)]; else if (key === 'smile') o.smile = k < 0.5 ? a.smile : b.smile; else o[key] = lerp(a[key], b[key], k); } return o; };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const _q = new THREE.Quaternion(), tmp = new Float32Array(4);

export class Actor {
  constructor(ch, name, { talkShapes = [0.18, 0.5, 0.28, 0.62, 0.12, 0.42, 0.34] } = {}) {
    this.ch = ch; this.name = name; this.keys = []; this.blinks = []; this.talks = []; this.talkShapes = talkShapes; this.breath = 1; this.drift = 1; this.nodes = []; this.extraFace = null;
    ch.root.traverse((o) => { if (o !== ch.root) this.nodes.push(o); }); this.hasHem = !!ch.hemMeshes; }
  capture() { const n = this.nodes, a = new Float32Array(n.length * 10); n.forEach((o, i) => { const j = i * 10; o.position.toArray(a, j); o.quaternion.toArray(a, j + 3); o.scale.toArray(a, j + 7); }); return a; }
  /* pose(ch) runs the rig operations for this key (lean, reach, setArm, ...). The face given here is applied for the capture only (so eyes / lids are consistent in the snapshot). */
  /* copy a snapshot's transforms back onto every node under `root` (e.g. put an arm back to the resting pose of an earlier snapshot) */
  restore(snap, root) { if (!this.idx) { this.idx = new Map(); this.nodes.forEach((o, i) => this.idx.set(o, i)); } root.traverse((o) => { const i = this.idx.get(o); if (i === undefined) return; const j = i * 10; o.position.set(snap[j], snap[j + 1], snap[j + 2]); o.quaternion.set(snap[j + 3], snap[j + 4], snap[j + 5], snap[j + 6]); o.scale.set(snap[j + 7], snap[j + 8], snap[j + 9]); }); }
  key({ t, mv = 0.35, ease = 'smooth', pose = null, head = null, face = null, fmv = 0.12, hmv = null, hease = null, dart = false, rest = null }) {
    if (pose) pose(this.ch);
    const h = head || { nod: this.ch.head.rotation.x, turn: this.ch.head.rotation.y, tilt: this.ch.head.rotation.z };
    this.ch.setHead(h); const f = faceN(face === 'rig' ? this.ch.faceArgs : (face || (this.keys.length ? this.keys[this.keys.length - 1].face : {}))); this.ch.setFace({ ...f });
    const prev = this.keys[this.keys.length - 1];
    if (prev) mv = Math.min(mv, t - prev.t), hmv = hmv == null ? null : Math.min(hmv, t - prev.t);
    this.keys.push({ t, mv, ease, dart, rest: rest || (prev ? prev.rest : {}), snap: this.capture(), head: { ...h }, face: f, fmv, hmv: hmv == null ? mv : hmv, hease: hease || ease }); return this; }
  seg(t) { const K = this.keys; let i = 0; while (i + 1 < K.length && K[i + 1].t <= t) i++; return [K[i], K[i + 1] || null, i]; }
  prog(B, N, t, mv, ease) { if (!N) return 0; const s = Math.max(B.t, N.t - mv); const x = (t - s) / Math.max(1e-6, N.t - s); return ease === 'back' ? back(x) : sm(x); }
  /* tq = pose time (bodies move on 2s), tf = frame time (faces, blinks) */
  apply(tq, tf) {
    const ch = this.ch, [B, N] = this.seg(tq), k = this.prog(B, N, tq, N ? N.mv : 0, N ? N.ease : 'smooth');
    const a = B.snap, b = N ? N.snap : a, n = this.nodes;
    for (let i = 0; i < n.length; i++) { const j = i * 10, o = n[i];
      if (k === 0 || N === null) { o.position.set(a[j], a[j + 1], a[j + 2]); o.quaternion.set(a[j + 3], a[j + 4], a[j + 5], a[j + 6]); o.scale.set(a[j + 7], a[j + 8], a[j + 9]); continue; }
      o.position.set(lerp(a[j], b[j], k), lerp(a[j + 1], b[j + 1], k), lerp(a[j + 2], b[j + 2], k));
      THREE.Quaternion.slerpFlat(tmp, 0, a, j + 3, b, j + 3, k); o.quaternion.set(tmp[0], tmp[1], tmp[2], tmp[3]); o.scale.set(lerp(a[j + 7], b[j + 7], k), lerp(a[j + 8], b[j + 8], k), lerp(a[j + 9], b[j + 9], k)); }
    /* head: its own timing */
    const hk = N ? this.prog(B, N, tq, N.hmv, N.hease) : 0, hb = B.head, hn = N ? N.head : hb; const dr = this.drift;
    const ph = (this.name.length + 3) * 1.37;
    const hx = lerp(hb.nod, hn.nod, hk) + dr * 0.016 * Math.sin(tq * 1.3 + ph), hy = lerp(hb.turn, hn.turn, hk) + dr * 0.022 * Math.sin(tq * 0.9 + ph * 2), hz = lerp(hb.tilt, hn.tilt, hk) + dr * 0.012 * Math.sin(tq * 1.1 + ph * 3);
    ch.head.rotation.set(hx, hy, hz);
    /* breathing: the chest swells, the shoulders ride up with it (additive on the captured pose) */
    if (ch.robe && this.breath) { const bn = 0.5 - 0.5 * Math.cos(2 * Math.PI * tq / 3.6 + ph); const s = ch.robe.scale; ch.robe.scale.set(s.x * (1 + 0.007 * bn * this.breath), s.y * (1 + 0.004 * bn * this.breath), s.z * (1 + 0.011 * bn * this.breath)); }
    if (this.hasHem && ch.lapTop) this.fit();
    /* face: fast swap between keys, blinks, talking */
    const fk = N ? sm((tf - (N.t - N.fmv)) / N.fmv) : 0; let f = N ? mixFace(B.face, N.face, clamp01(fk)) : { ...B.face, look: [...B.face.look] };
    this.dartNow = !!((N && fk > 0.5 ? N : B).dart); const rk = (N && k > 0.5 ? N : B), rb = B.rest || {}, rn = N ? N.rest || {} : rb; this.restNow = { L: !!(rb.L && rn.L), R: !!(rb.R && rn.R) };
    if (N && !N.dart && !B.dart) { const g = clamp01(hk); f.look = [lerp(B.face.look[0], N.face.look[0], g), lerp(B.face.look[1], N.face.look[1], g)]; } /* eyes on a target travel with the head (G9): only a deliberate dart jumps ahead */
    f.blink = this.blinkAt(tf); const tk = this.talkAt(tf); if (tk > f.open) f.open = tk; if (this.extraFace) this.extraFace(f, tf);
    if (f.blink >= 0.9) { f.look = [0, 0]; this.dartNow = true; } /* closed eyes look straight ahead: a turned eyeball poked through the closed flat lid (G13) */
    ch.setFace(f); this.lastFace = f; return f; }
  fit() { if (this.fitFn) this.fitFn(this.ch); }
  blinkAt(tf) { const fr = Math.round(tf * 24); for (const at of this.blinks) { const d = fr - Math.round(at * 24); if (d === 0 || d === 5) return 0.5; if (d >= 1 && d <= 4) return 1; } return 0; }
  talkAt(tf) { for (const [a, b] of this.talks) { if (tf < a || tf >= b) continue; const u = (tf - a) / (b - a), q = (tf - a) * 4.6, idx = Math.floor(q), within = q % 1; /* each syllable opens and closes smoothly (no popping between shapes); the lips meet between syllables */
      const env = Math.min(1, u * 5, (1 - u) * 6), sh = this.talkShapes[Math.floor(hash(idx + a * 7) * this.talkShapes.length)]; return sh * (0.6 + 0.4 * env) * Math.min(1, env * 1.5) * Math.pow(Math.sin(Math.PI * within), 0.8); } return 0; }
}
/* regular blinks away from emphasised beats */
export const blinkTimes = (t0, t1, every = 3.1, phase = 0.9, avoid = []) => { const o = []; for (let t = t0 + phase; t < t1 - 0.3; t += every + 0.4 * Math.sin(t * 3.1)) if (!avoid.some(([a, b]) => t > a - 0.2 && t < b + 0.2)) o.push(+t.toFixed(2)); return o; };
/* a camera: from -> to over the shot ({pos, look, fov, focus, ap, mb, ev}); push = fraction of the distance to the look point travelled (ease out) */
export function camPath(t0, t1, A, { push = 0, drift = null, easeOut = true } = {}) { return (t) => { const u = clamp01((t - t0) / (t1 - t0)), e = easeOut ? 1 - Math.pow(1 - u, 2) : u; const P = new THREE.Vector3(...A.pos), L = new THREE.Vector3(...A.look); const d = L.clone().sub(P);
    const pos = P.clone().addScaledVector(d, push * e); if (drift) pos.add(new THREE.Vector3(...drift).multiplyScalar(e - 0.5)); return { ...A, pos: pos.toArray(), look: A.look }; }; }
