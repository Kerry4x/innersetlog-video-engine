// kit/bow.js: THE BOW, built and judged on its own (bow_test.html) before it goes into any scene. Kerry, 31 December to 2 January, four times: "awkward", "like robots", "rushed".
// What was wrong: 0.6 to 1.1 s for the whole thing, every part starting and ending together, one depth, then frozen. A bow of respect takes its time.
//   bowPose(R, c, tau, { way, life, HOLD, pose })   tau = seconds since he begins; before 0 he stands at ease. BOW.down = how long until he is down

const c01 = x => Math.max(0, Math.min(1, x)), mj = x => { x = c01(x); return x * x * x * (10 + x * (6 * x - 15)); } /* starts and ends without any jerk, as limbs do */, mix = (a, b, k) => a + (b - a) * k;
/* no hand on the heart, no folded hands: built alone one sees that they float in the air. The arms hang, and slide a little forward with the weight */
export const WAYS = {
  calm: { lean: 0.4, head: 0.26, hand: 'loose', down: 1.8, knee: 0 },
  deep: { lean: 0.52, head: 0.14, hand: 'thighs', down: 2.1, knee: 0 } /* deeper, the thighs come through the tunic and the beard goes into the chest (seen) */,
  old: { lean: 0.22, head: 0.3, hand: 'thighs', down: 2.3, knee: 0 },
};
export function bowPose(R, c, tau, { way = 'calm', life = {}, side = 1, ph = 0, HOLD, pose, hold = 99, up = 1.9 } = {}) { const w = WAYS[way], D = w.down, long = (R.opts.hem ?? 0.17) < 0.25, br = Math.sin(tau * 1.5 + ph), back = mj((tau - D - hold) / up), k = (a, b) => mj((tau / D - a) / (b - a)) * (1 - back);
  /* one after the other, each part overlapping the next: breath, hand, head bends first a little, hips, back, head sinks last, then the weight settles */
  const inn = k(0, 0.22) * (1 - k(0.2, 0.55)), hand = k(0.06, 0.6), nod1 = k(0.12, 0.45), hip = k(0.2, 0.92), hd = k(0.42, 1), settle = tau > D * 0.9 ? 0.016 * Math.exp(-(tau - D * 0.9) * 1.8) * Math.sin((tau - D * 0.9) * 4.2) * (1 - back) : 0;
  const lean = -0.03 * inn + w.lean * hip + settle + 0.008 * br * (0.4 + 0.6 * hip) + (c.stoop || 0) * (1 - 0.7 * hip), hang = { fwd: 0.04 + 0.01 * br, out: 0.11, twist: 0, bend: 0.28, curl: 0.38 }, swing = Math.max(0, lean) /* an arm that hangs stays upright while the body bends */;
  const loose = { fwd: 0.04 + swing * 0.95, out: 0.1, twist: 0, bend: 0.28 - 0.08 * hip, curl: 0.38 }, M2 = (a, b, q) => { const o = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) o[n] = typeof (a[n] ?? b[n]) === 'number' && typeof (b[n] ?? a[n]) === 'number' ? mix(a[n] ?? 0, b[n] ?? 0, q) : (q > 0.5 ? b[n] ?? a[n] : a[n] ?? b[n]); return o; };
  const thigh = { fwd: 0.1 + swing * 0.62, out: 0.07, twist: -0.12, bend: 0.26, curl: 0.3 }, A = side > 0 ? 'R' : 'L', B = side > 0 ? 'L' : 'R', goal = w.hand === 'thighs' ? thigh : loose, P = {}; P[A] = M2(hang, goal, hand); P[B] = M2(hang, goal, mj((tau / D - 0.16) / 0.6) * (1 - back));
  R.setBody({ lean, bob: long ? 0 : -w.knee * hip, sway: side * 0.012 * hip + 0.004 * Math.sin(tau * 0.9 + ph), twist: side * 0.05 * (hand - 0.5 * hip), shift: side * 0.01 * Math.sin(tau * 0.7 + ph), breathe: br, waist: long ? 1 : 0.35 });
  pose(R, { ...c, pose: P, head: { nod: -0.05 * inn + 0.1 * nod1 + (w.head - 0.1) * hd + 0.01 * br + (life.nod || 0) * (1 - nod1), turn: (life.turn || 0) * (1 - nod1) + side * 0.05 * hd, tilt: side * 0.04 * hd } }, HOLD);
  const look = life.look || [0, 0.04]; R.setFace({ ...(c.face || {}), look: [look[0] * (1 - nod1), mix(look[1], -0.4, nod1)], lid: 0.08 + 0.62 * hd /* eyes lowered, nearly shut: wide open eyes in a bow look mad */, raise: (life.raise || 0) * (1 - nod1), open: life.open || 0, blink: Math.max(life.blink || 0, hd > 0.15 && hd < 0.55 ? 1 - Math.abs(hd - 0.35) / 0.2 : 0) }); R.root.updateMatrixWorld(true); if (R.updateRobe) R.updateRobe(); return { lean, hip }; }
