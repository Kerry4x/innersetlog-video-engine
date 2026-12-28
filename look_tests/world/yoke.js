import * as THREE from 'three';
import { work, worked, WOOD, IRON, band, ring, stick } from '../kit/craft.js';

export const SPEC = {
  name: 'Worn two-ox yoke',
  role: 'stands on',
  size: [1.44, 0.14, 0.56],
  source: 'TEXT: the yoke the people ask Rehoboam to lighten (1 Kings 12:4). GUESS: the shape, after old wooden neck yokes: arched beam, two bows through it, iron band and ring.',
  by: 'codex, second version by claude (27 December, Kerry: more detail)',
};

/* Built standing upright (beam along x, bows hanging down), then laid on the ground with the bows toward +z. */
export function build() {
  const out = new THREE.Group(), g = new THREE.Group();
  const wood = WOOD('#5a3620'), bow = WOOD('#6f4628'), iron = IRON(); /* worked, not smooth: kit/craft.js (L138) */
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const sm = THREE.MathUtils.smoothstep, NECK = 0.40, L = 0.72;
  /* the middle line: low in the middle, arched over each neck, the ends hanging down and round */
  const mid = x => { const a = Math.abs(x); return 0.105 * Math.exp(-(((a - 0.39) / 0.17) ** 2)) - 0.075 * sm(a, 0.5, 0.72); };
  const beam = new THREE.CylinderGeometry(1, 1, 2 * L, 84, 300), p = beam.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getY(i), a = Math.abs(x), end = Math.sqrt(Math.max(0, 1 - Math.max(0, (a - (L - 0.07)) / 0.07) ** 2)), slope = (mid(x + 0.005) - mid(x - 0.005)) / 0.01;
    const c = p.getX(i), s = p.getZ(i), sq = 1 / Math.pow(Math.max(1e-6, Math.abs(c) ** 3 + Math.abs(s) ** 3), 1 / 3); /* a soft square section: hewn, then worn round */
    const h = (0.056 + 0.010 * Math.exp(-((x / 0.1) ** 2)) - 0.006 * Math.exp(-(((a - NECK) / 0.12) ** 2)) + 0.004 * Math.sin(x * 23)) * end, d = (0.058 + 0.006 * Math.exp(-((x / 0.14) ** 2)) + 0.008 * sm(a, 0.5, 0.66) + 0.003 * Math.sin(x * 17 + 1)) * end;
    const hy = c * sq * h; p.setXYZ(i, x - hy * slope * 0.8, mid(x) + hy, s * sq * d);
  }
  const ix = Array.from(beam.index.array).slice(0, 84 * 300 * 6); for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; /* the mapping mirrors the cylinder: turn the faces outward again */ beam.setIndex(ix); beam.computeVertexNormals(); /* adze cuts along the beam, deeper than on a handle */ add(work(beam, { cuts: 230, depth: 0.0046, len: 0.075, wide: 0.034, seed: 3, wear: 0.6, tone: 0.12 }), wood);
  /* two bows of bent wood: narrow where they go through the beam, wide below, the ends stand out above it */
  for (const s of [-1, 1]) {
    const x = s * NECK, top = mid(x), P = [[-0.072, top + 0.085], [-0.076, top], [-0.092, top - 0.12], [-0.128, top - 0.25], [-0.134, top - 0.33], [-0.1, top - 0.415], [0, top - 0.455], [0.1, top - 0.415], [0.134, top - 0.33], [0.128, top - 0.25], [0.092, top - 0.12], [0.076, top], [0.072, top + 0.075]];
    const c = new THREE.CatmullRomCurve3(P.map(([a, b]) => new THREE.Vector3(x + a, b, 0)), false, 'centripetal');
    const tan = Array.from({ length: 221 }, (_, k) => c.getTangentAt(k / 220)); add(work(new THREE.TubeGeometry(c, 220, 0.0205, 36), { cuts: 150, depth: 0.0013, len: 0.06, wide: 0.02, axis: k => tan[Math.floor(k / 37)], seed: 7 + s, wear: 0.42, tone: 0.07 }), bow);
    for (const [a, b] of [P[0], P[P.length - 1]]) add(work(new THREE.SphereGeometry(0.0203, 36, 24), { cuts: 14, depth: 0.0016, len: 0.02, wide: 0.02, seed: 5 + a }), bow, x + a, b, 0);
    /* a peg through the outer end keeps the bow from slipping; an eye with a ring for the rein on the beam */
    const peg = add(work(new THREE.CapsuleGeometry(0.0085, 0.075, 8, 28), { cuts: 22, depth: 0.0008, len: 0.05, wide: 0.01, axis: new THREE.Vector3(0, 1, 0), seed: 6 }), wood, x + s * 0.0735, top + 0.066, 0); peg.rotation.x = Math.PI / 2;
    add(work(new THREE.CylinderGeometry(0.0075, 0.0095, 0.05, 16), { cuts: 6, depth: 0.0006, len: 0.008, wide: 0.008, wear: 0.6 }), iron, x, top + 0.072, 0); add(ring(0.024, 0.0068, 4 + s), iron, x, top + 0.117, 0);
  }
  /* the iron band round the middle, two rivets, the hanging ring for the plough */
  const m0 = mid(0), bg = band(0.128, 0.132, 0.024, 0.0105, 0.054, { seed: 2 }); bg.rotateY(Math.PI / 2); add(bg, iron, 0, m0, 0);
  for (const y of [-0.035, 0.035]) for (const z of [-1, 1]) { const r = add(work(new THREE.SphereGeometry(0.0095, 18, 12), { cuts: 6, depth: 0.0006, len: 0.008, wide: 0.008, wear: 0.6 }), iron, 0, m0 + y, z * 0.078); r.scale.z = 0.6; }
  add(work(new THREE.CylinderGeometry(0.009, 0.009, 0.04, 16), { cuts: 6, depth: 0.0006, len: 0.008, wide: 0.008, wear: 0.6 }), iron, 0, m0 - 0.092, 0); add(ring(0.041, 0.0088, 9), iron, 0, m0 - 0.146, 0);
  /* laid down: bows toward +z, their ends touching the ground */
  g.rotation.x = -Math.PI / 2 + 0.105; out.add(g); out.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(out, true).min.y; g.position.y -= b;
  out.userData.anchor = { carryCenter: [0, 0.075, 0], ends: [[-0.62, 0.07, 0.04], [0.62, 0.07, 0.04]] };
  return out;
}
