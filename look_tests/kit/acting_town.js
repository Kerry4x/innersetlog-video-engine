// The people in the back act too (L142). Kerry: "why does only the 3 people in the front react? and bow". Whoever is seen in a shot is a real person from the kit, picked by hand, with a small part of their own.
// CAST_TOWN[shot] = who stands where, nearest to the camera first. TOWN_ACT[shot](who, i) = { faces, bodies, arms } in the format of kit/move_people.js.
export const CAST_TOWN = {
  28: ['weaver', 'water_girl', 'baker', 'grandfather', 'shepherd', 'tall_youth', 'potter', 'stonecutter', 'young_mother', 'herdsman', 'old_aunt'],
  7: ['baker', 'young_mother', 'potter', 'tall_youth', 'old_aunt', 'shepherd', 'weaver', 'stonecutter'],
  9: ['weaver', 'water_girl', 'baker', 'grandfather', 'shepherd', 'tall_youth', 'potter', 'stonecutter', 'young_mother', 'herdsman', 'old_aunt'],
  27: ['potter', 'stonecutter', 'weaver', 'young_mother', 'grandfather', 'youth'],
};
/* where they stand, measured from the steps (x to the right of the king, z away from him): in the gaps between the three in front, two loose rows, so that every bow is seen */
/* how much room somebody needs, as a radius: broad shoulders, a hammer or a staff need more */
export const ROOM = { stonecutter: 0.62, shepherd: 0.6, grandfather: 0.5, herdsman: 0.5 };
export const SPOTS = { 9: [[1.12, 5.55], [0.2, 5.55], [-0.68, 5.75], [-1.55, 5.6], [2.0, 7.5], [0.86, 7.2], [0.18, 8.45], [-0.42, 7.2], [-1.55, 7.3], [-2.5, 7.3], [-0.95, 8.6]] } /* never closer than 0.75: veils are wide */;
SPOTS[28] = SPOTS[9].map(([x, z]) => [x, z + 1.1]);
const up = [0, 0.26], ease = { soft: 1 };
/* one bow: from .. down .. hold .. up. depth of the body, nod of the head, how long it takes */
const bow = (t0, { depth = 0.18, nod = 0.42, down = 0.36, hold = 0.3, rise = 0.4, look = 0, lid = 1.32, side = 0, before = {} } = {}) => ({
  faces: [[0, { ...ease, lid: -0.05, raise: 0.35, sad: 0.3, look: up }, { nod: -0.05 }], [0.34, { ...ease, lid: -0.15, raise: 0.8, sad: 0.2, look: up }, { nod: -0.1 }], [Math.min(0.72, t0 - 0.12), { ...ease, lid: -0.08, raise: 0.6, look: [side, 0.05], ...before }, { turn: side * 0.65, nod: 0 }], [t0, { ...ease, lid: 0, raise: 0.4, look: [0, 0.1] }, { nod: 0 }], [t0 + down, { ...ease, lid, sad: 0.4, look: [0, look] }, { nod }], [t0 + down + hold, { ...ease, lid, sad: 0.4, look: [0, look] }, { nod }], [t0 + down + hold + rise, { ...ease, lid: -0.08, raise: 0.6, look: up }, { nod: -0.06 }]],
  bodies: [[0, 0], [t0, 0], [t0 + down, depth], [t0 + down + hold, depth], [t0 + down + hold + rise, 0]] });
const NINE = {
  grandfather: () => bow(0.92, { depth: 0.1, nod: 0.34, down: 0.55, hold: 0.45, rise: 0.6 }) /* slowly, on his staff */,
  water_girl: () => { const b = bow(1.02, { depth: 0.2, nod: 0.36, side: 0.5 }); b.faces[4] = [1.3, { soft: 1, lid: 1.32 }, { nod: 0.36 }]; b.faces.splice(5, 1, [1.62, { soft: 1, lid: 0.05, raise: 0.9, look: [0, 0.6] }, { nod: 0.3 }]); return b; } /* she peeks up at the king while she bows */,
  potter: () => bow(1.06, { depth: 0.2, nod: 0.45, side: -0.6 }),
  stonecutter: () => bow(1.22, { depth: 0.09, nod: 0.3, down: 0.42, side: 0.4, lid: 0.55, before: { angry: 0.35, raise: 0 } }) /* he is not sure; he bows, but his eyes stay open */,
  weaver: () => bow(0.98, { depth: 0.21, nod: 0.44, side: -0.45 }), shepherd: () => bow(1.1, { depth: 0.15, nod: 0.4, side: 0.55 }), baker: () => bow(1.0, { depth: 0.22, nod: 0.46 }),
  young_mother: () => bow(1.12, { depth: 0.18, nod: 0.42, side: 0.5 }), herdsman: () => bow(1.16, { depth: 0.16, nod: 0.38, side: -0.5 }), old_aunt: () => bow(1.04, { depth: 0.13, nod: 0.4, down: 0.5 }),
  tall_youth: () => { const b = bow(1.42, { depth: 0.24, nod: 0.5, down: 0.2, hold: 0.25, side: 0.6 }); b.faces.splice(3, 0, [1.16, { soft: 1, lid: -0.2, raise: 1, look: [-0.7, 0] }, { turn: -0.45 }]); return b; } /* everybody bows? he looks left and right, then hurries after them */,
  youth: () => bow(1.2, { depth: 0.2, nod: 0.44, side: -0.5 }),
};
/* shot 7, "your father made our yoke heavy": they know it. Eyes go down to the yoke, a slow nod, one looks at the other */
const seven = i => { const s = i % 2 ? 0.55 : -0.55, d = 0.12 * (i % 4), hard = i % 3 === 2; return { faces: [[0, { ...ease, lid: 0.05, sad: 0.5, look: [0, 0.1] }, { nod: 0 }], [0.35 + d, { ...ease, lid: 0.12, sad: 0.8, look: [i % 2 ? -0.35 : 0.35, -0.5] }, { nod: 0.17, turn: i % 2 ? -0.12 : 0.12 }], [0.7 + d, { ...ease, lid: 0.1, sad: 0.8, ...(hard ? { angry: 0.7, sad: 0 } : {}), look: [s, 0] }, { nod: 0.02, turn: s * 0.5 }], [0.95 + d, { ...ease, lid: 0.15, sad: 0.8, ...(hard ? { angry: 0.7, sad: 0 } : {}), look: [s * 0.4, 0] }, { nod: 0.15, turn: s * 0.35 }], [1.25 + d, { ...ease, lid: 0.05, sad: 0.6, look: [0, 0.1] }, { nod: -0.02 }]], bodies: [[0, 0], [0.4 + d, 0.03], [1.3 + d, 0]] }; };
/* shot 27, his answer: a jolt back, eyes wide; then they look at each other */
const answer = (k, i) => { const s = i % 2 ? 0.7 : -0.7, d = 0.05 * i, mad = k === 'stonecutter' || k === 'herdsman', wide = mad ? { lid: 0.02, angry: 0.95, open: 0.15 } : { ...ease, lid: -0.32, raise: 1, sad: 0.35, open: 0.5 }; const o = { faces: [[0, { ...ease, lid: 0, raise: 0.3, sad: 0.2, look: [0, 0.15] }, { nod: 0 }], [0.1 + d, { ...ease, lid: 0, raise: 0.3, sad: 0.2, look: [0, 0.15] }, { nod: 0 }], [0.3 + d, { ...wide, look: [0, 0.15] }, { nod: -0.14 }], [0.8 + d, { ...wide, look: [0, 0.1] }, { nod: -0.06 }], [1.1 + d, { ...wide, look: [s, 0] }, { turn: s * 0.55, nod: 0 }]], bodies: [[0, 0], [0.1 + d, 0], [0.3 + d, -0.1], [0.8 + d, -0.05], [1.6, -0.03]] };
  if (k === 'weaver' || k === 'young_mother') { const low = { fwd: 0.14, out: 0.19, bend: 0.42, curl: 0.45 }, mouth = { fwd: 0.95, out: 0.12, twist: -0.55, bend: 2.0, wrist: 0, curl: 0.3 }; o.arms = { R: [[0, low], [0.3, low], [0.75, mouth], [1.7, mouth]], L: [[0, low]] }; } /* a hand goes toward the mouth */ return o; };
/* shot 28, "Ten tribes walked away" (1.7 s): the picture of the bow once more, but their backs are already turned and they walk. Kerry: turning round in this time would be rushed; "simply having their back already turned and them walking away wouldn't be bad". Calm, heavy steps, two a second, nobody in step with his neighbour. Only one looks back, slowly (LOOKS). [drift to the side, metres a second, phase of the step] */
const LONG = { weaver: 1, water_girl: 1, grandfather: 1, young_mother: 1, old_aunt: 1, mother: 1, old_woman: 1 }; /* a long robe allows short steps */
const WAY = { stonecutter: [-0.2, 0.86, 0.1], shepherd: [0.5, 0.78, 0.6], tall_youth: [0.3, 0.8, 0.35], potter: [0.1, 0.74, 0.8], weaver: [0.5, 0.52, 0.2], water_girl: [0.05, 0.54, 0.7], baker: [-0.2, 0.68, 0.45], grandfather: [-0.45, 0.44, 0.0], young_mother: [-0.35, 0.54, 0.55], herdsman: [-0.6, 0.8, 0.25], old_aunt: [-0.1, 0.46, 0.9], farmer: [0.3, 0.72, 0.0], mother: [-0.3, 0.52, 0.4], old_woman: [0.0, 0.46, 0.75] }, LOOKS = 'mother';
export const leaving = (k, at, yaw0, king) => { const [side, v, phase] = WAY[k] || WAY.potter, step = k in LONG ? 0.5 : 0.74, yaw = Math.atan2(at[0] - king[0] + side * 1.6, at[1] - king[1] + 1.5), dx = Math.sin(yaw), dz = Math.cos(yaw), T = 2.2, f = { soft: 1, sad: 0.9, lid: 0.15 }, down = { nod: 0.12 };
  return { step, phase: phase * step, running: true, leaving: true, path: [[0, ...at], [T, at[0] + dx * v * T, at[1] + dz * v * T]], turn: [[0, yaw], [T, yaw]], keepArms: ['weaver', 'water_girl', 'baker', 'old_aunt', 'mother', 'old_woman', 'farmer', 'grandfather', 'shepherd', 'stonecutter'].includes(k),
    faces: k === LOOKS ? [[0, { ...f, look: [0, -0.1] }, down], [0.3, { ...f, look: [0, -0.1] }, down], [0.95, { ...f, look: [-0.75, 0.1] }, { turn: -0.95, nod: 0.02 }], [1.3, { ...f, look: [-0.75, 0.1] }, { turn: -0.95, nod: 0.02 }], [1.95, { ...f, look: [0, -0.2] }, { turn: 0, nod: 0.16 }]] : [[0, { ...f, look: [0, -0.1] }, down], [2, { ...f, look: [0, -0.15] }, { nod: 0.16 }]], bodies: [[0, 0.05], [2, 0.06]] }; };
export const TOWN_ACT = { 7: (k, i) => seven(i), 9: (k, i) => (NINE[k] || NINE.shepherd)(), 27: answer };
