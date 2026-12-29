// Acting outside, generated from Antigravity's table (doc/notes/outside_acting_ag.md): ACT_OUT[n][who] = [START, END] of [left arm, right arm, face, head]; ARMS_OUT[n] = arm keys in seconds.
const rest     = { fwd: 0.14, out: 0.16, bend: 0.42, curl: 0.38 };
const low      = { fwd: 0.12, out: 0.18, bend: 0.38, curl: 0.40 };
const lowCup   = { fwd: 0.38, out: 0.22, bend: 1.38, curl: 0.90 }; // cup resting low before belly
const pleadL   = { fwd: 0.72, out: 0.24, twist: 0.18, bend: 0.92, wrist: 0.30, curl: 0.10 };
const pleadR   = { fwd: 0.64, out: 0.20, twist: 0.14, bend: 0.86, wrist: 0.28, curl: 0.12 };
const pleadLow = { fwd: 0.42, out: 0.22, bend: 0.82, wrist: 0.15, curl: 0.22 };
const ease     = { fwd: 0.30, out: 0.18, bend: 0.60, wrist: 0.10, curl: 0.28 };
const sink     = { fwd: 0.06, out: 0.14, bend: 0.22, wrist: 0.00, curl: 0.48 };
const offer    = { fwd: 0.56, out: 0.24, twist: 0.16, bend: 0.88, wrist: 0.24, curl: 0.12 };
const fold     = { fwd: 0.40, out: 0.12, bend: 1.30, curl: 0.55 };
const softOpen = { fwd: 0.52, out: 0.22, bend: 1.02, wrist: 0.18, curl: 0.18 };
const three    = { fwd: 1.05, out: 0.28, bend: 1.12, wrist: 0.15, curl: 0.08 };
const wideL    = { fwd: 0.74, out: 0.88, twist: 0.15, bend: 0.52, wrist: 0.10, curl: 0.12 };
const wideR    = { fwd: 0.70, out: 0.82, twist: 0.12, bend: 0.58, wrist: 0.10, curl: 0.14 };

export const ACT_OUT = {
  7: {
    speaker: [[null, null, { lid: 0.14, squint: 0.06, sad: 0.72, soft: 1, open: 0.15, look: [0, 0.12] }, { nod: 0.22, tilt: 0.03 }],
      [null, null, { lid: 0.04, squint: 0.10, sad: 0.85, soft: 1, open: 0.20, look: [0, 0.18] }, { nod: 0.08, tilt: 0.11 }]],
  },
  9: {
    mother: [[null, null, { lid: 0.04, squint: 0.04, sad: 0.42, raise: 0.32, soft: 1, look: [0, 0.14] }, { nod: 0.08, tilt: 0.03 }],
      [null, null, { lid: -0.04, squint: 0.08, sad: 0.25, raise: 0.56, soft: 1, look: [0, 0.20] }, { nod: -0.02, tilt: 0.07 }]],
    farmer: [[null, null, { lid: 0.06, squint: 0.04, sad: 0.35, raise: 0.28, soft: 1, look: [-0.08, 0.12] }, { nod: 0.06, turn: -0.04 }],
      [null, null, { lid: -0.02, squint: 0.08, sad: 0.18, raise: 0.52, soft: 1, look: [0.0, 0.18] }, { nod: -0.04, turn: 0.02 }]],
    old_woman: [[null, null, { lid: 0.10, squint: 0.06, sad: 0.48, raise: 0.30, soft: 1, look: [0.04, 0.12] }, { nod: 0.04, tilt: -0.03 }],
      [null, null, { lid: 0.02, squint: 0.10, sad: 0.30, raise: 0.52, soft: 1, look: [0.0, 0.18] }, { nod: -0.04, tilt: -0.06 }]],
  },
  10: {
    rehoboam: [[null, null, { lid: 0.20, squint: 0.05, sad: 0, joy: 0.20, look: [0.18, 0.0] }, { turn: 0.18, nod: 0.02 }],
      [null, null, { lid: 0.26, squint: 0.10, sad: 0, joy: 0.35, look: [0.48, -0.04] }, { turn: 0.42, nod: -0.04 }]],
  },
  25: {
    rehoboam: [[null, null, { lid: 0.12, squint: 0.08, sad: 0, joy: 0.35, browL: 0.25, open: 0.12 }, { nod: 0.0, tilt: 0.0 }],
      [null, null, { lid: 0.10, squint: 0.16, sad: 0, joy: 0.75, browL: 0.60, open: 0.18 }, { nod: -0.06, tilt: 0.02 }]],
    friend_broad: [[null, null, { lid: 0.12, squint: 0.12, sad: 0, joy: 0.50, browL: 0.45 }, { nod: -0.02, tilt: -0.04 }],
      [null, null, { lid: 0.12, squint: 0.16, sad: 0, joy: 0.82, browL: 0.78 }, { nod: -0.06, tilt: -0.07 }]],
    friend_copy: [[null, null, { lid: 0.10, squint: 0.10, sad: 0, joy: 0.48, browL: 0.40 }, { nod: -0.02, tilt: 0.04 }],
      [null, null, { lid: 0.10, squint: 0.15, sad: 0, joy: 0.78, browL: 0.72 }, { nod: -0.06, tilt: 0.07 }]],
  },
  26: {
    rehoboam: [[null, null, { lid: 0.10, squint: 0.12, sad: 0, joy: 0.65, angry: 0.10, open: 0.18 }, { nod: -0.05, tilt: 0.02 }],
      [null, null, { lid: 0.28, squint: 0.06, sad: 0, joy: 0.0, angry: 0.90, open: 0.24 }, { nod: 0.08, tilt: 0.0 }]],
  },
  27: {
    speaker: [[null, null, { lid: 0.04, squint: 0.06, sad: 0.55, soft: 1, open: 0.0, look: [0, 0.08] }, { nod: 0.04, tilt: 0.06 }],
      [null, null, { lid: 0.24, squint: 0.0, sad: 0.95, soft: 1, open: 0.0, look: [0, -0.04] }, { nod: 0.15, tilt: 0.0 }]],
  },
  30: {
    rehoboam: [[null, null, { lid: 0.18, squint: 0.0, sad: 0.15, raise: 0.10, joy: 0, look: [0.0, 0.0] }, { nod: 0.0, turn: 0.0 }],
      [null, null, { lid: 0.04, squint: 0.0, sad: 0.78, raise: 0.35, joy: 0, look: [0.42, -0.08] }, { nod: 0.08, turn: 0.10 }]],
  },
};
export const ARMS_OUT = {
  7: {
  speaker: {
    L: [[0, rest], [0.35, rest], [0.95, pleadL], [1.18, pleadL], [1.56, ease]],
    R: [[0, rest], [0.42, rest], [1.02, pleadR], [1.22, pleadR], [1.56, ease]],
  },
},
  9: {
  old_woman: {
    L: [[0, fold], [0.25, fold], [0.62, softOpen], [0.90, softOpen], [1.45, fold]],
  },
  farmer: {
    R: [[0, rest], [0.75, rest], [1.22, offer], [1.45, offer], [2.05, rest]],
  },
},
  10: {
  rehoboam: {
    R: [[0, low], [0.55, low], [1.08, three], [1.52, three], [2.15, low]],
  },
},
  25: {
  rehoboam: {
    L: [[0, low], [0.65, low], [1.35, wideL], [1.90, wideL], [2.55, low]],
    R: [[0, low], [0.72, low], [1.42, wideR], [1.95, wideR], [2.58, low]],
  },
  friend_broad: { L: [[0, lowCup]] },
  friend_copy:  { L: [[0, lowCup]] },
},
  26: {
  rehoboam: { L: [[0, low]], R: [[0, low]] },
},
  27: {
  speaker: {
    L: [[0, pleadLow], [0.30, pleadLow], [1.20, sink]],
    R: [[0, pleadLow], [0.38, pleadLow], [1.28, sink]],
  },
},
  30: {
  rehoboam: { L: [[0, low]], R: [[0, low]] },
},
};

/* corrections after seeing them move (Claude): people below LOOK UP at him, also when they plead (L131); a hand without a key rests low, it does not keep the pose of the character sheet (L132) */
const up = (f, n) => { f[2].look = [f[2].look ? f[2].look[0] : 0, 0.34]; f[2].lid = Math.min(f[2].lid ?? 0, -0.06); f[2].raise = Math.max(f[2].raise || 0, 0.35); f[3].nod = n; };
up(ACT_OUT[7].speaker[0], 0.0); up(ACT_OUT[7].speaker[1], -0.1); for (const w in ACT_OUT[9]) { up(ACT_OUT[9][w][0], -0.04); up(ACT_OUT[9][w][1], -0.12); }
for (const n of [10, 25, 26, 30]) { const A = (ARMS_OUT[n] ||= {}).rehoboam ||= {}; A.L ||= [[0, low]]; A.R ||= [[0, low]]; }
/* three days: the hand beside him, not before his chest (it threw a dark patch on the robe) */ { const t3 = { fwd: 0.78, out: 0.5, bend: 1.25, curl: 0.08 }; ARMS_OUT[10].rehoboam.R = [[0, low], [0.55, low], [1.05, t3], [1.5, t3], [2.15, low]]; }
/* arms wide, but clear of his friends */ { const wL = { ...wideL, out: 0.72, bend: 0.72 }, wR = { ...wideR, out: 0.7, bend: 0.74 }; ARMS_OUT[25].rehoboam = { L: [[0, low], [0.65, low], [1.35, wL], [1.9, wL], [2.55, low]], R: [[0, low], [0.72, low], [1.42, wR], [1.95, wR], [2.58, low]] }; }

/* ---- reactions (Kerry, 27 December): "have the friends behind him react because they know what he was gonna say", and "we'll serve you: they could react a little more" ---- */
const cupLow = { fwd: 0.12, out: 0.2, bend: 1.42, curl: 0.95 }, cupUp = { fwd: 0.95, out: 0.3, bend: 1.3, curl: 0.95 };
export const FACES_OUT = {
  /* my father also CHASTISED (1.02) you with WHIPS (1.94). It is the loud one's line: he glances at the small one ("here it comes"), then mouths the words along and nods on the beat. The small one cannot wait: king, friend, king */
  25: { friend_broad: [[0, { lid: 0.12, joy: 0.4, look: [-0.2, 0] }, { turn: -0.1 }], [0.35, { lid: 0.04, joy: 0.8, browL: 0.8, look: [-0.7, 0] }, { turn: -0.42, nod: 0.02 }], [0.8, { lid: 0.04, joy: 0.8, browL: 0.8, look: [-0.7, 0] }, { turn: -0.4, nod: 0.06 }], [1.05, { lid: 0.1, joy: 0.7, browL: 0.6, open: 0.55, look: [-0.35, 0] }, { turn: -0.2, nod: 0.12 }], [1.3, { lid: 0.1, joy: 0.7, browL: 0.6, open: 0.1, look: [-0.35, 0] }, { turn: -0.2, nod: -0.04 }], [1.7, { lid: 0.1, joy: 0.7, browL: 0.6, open: 0.4, look: [-0.35, 0] }, { turn: -0.2, nod: 0.03 }], [1.98, { lid: -0.05, joy: 0.9, raise: 0.5, browL: 0.7, open: 0.75, look: [-0.35, 0] }, { turn: -0.2, nod: 0.16 }], [2.35, { lid: 0.12, joy: 1, raise: 0.3, open: 0.05, soft: 0.6, look: [-0.3, 0] }, { turn: -0.2, nod: -0.09 }]],
    friend_copy: [[0, { lid: 0, joy: 0.4, raise: 0.4, look: [0.4, 0] }, { turn: 0.25 }], [0.5, { lid: -0.1, joy: 0.6, raise: 0.7, look: [0.7, 0] }, { turn: 0.5 }], [0.95, { lid: -0.15, joy: 0.8, raise: 0.9, look: [0.7, 0] }, { turn: 0.5, nod: 0.1 }], [1.35, { lid: -0.2, joy: 0.7, raise: 1, look: [0.35, 0] }, { turn: 0.24, nod: -0.02 }], [1.9, { lid: -0.25, joy: 0.9, raise: 1, look: [0.35, 0] }, { turn: 0.24, nod: -0.08 }], [2.2, { lid: 0, joy: 1, raise: 0.6, open: 0.25, soft: 1, look: [0.7, 0] }, { turn: 0.5, nod: 0.14 }], [2.55, { lid: 0, joy: 1, raise: 0.6, soft: 1, look: [0.6, 0] }, { turn: 0.45, nod: -0.04 }]] },
  /* lighter (0.34): they look at each other, can it be true? serve (1.18): they bow. Then up again, full of hope */
  9: { speaker: [[0, { lid: 0.05, raise: 0.35, sad: 0.4, soft: 1, look: [0, 0.25] }, { nod: -0.03 }], [0.55, { lid: -0.05, raise: 0.6, sad: 0.3, soft: 1, look: [0, 0.3] }, { nod: -0.08 }], [0.88, { lid: 0, raise: 0.5, soft: 1, look: [0, 0.1] }, { nod: 0 }], [1.26, { lid: 1.32, sad: 0.4, soft: 1, look: [0, 0] }, { nod: 0.4 }], [1.7, { lid: 1.32, sad: 0.4, soft: 1, look: [0, 0] }, { nod: 0.4 }], [2.12, { lid: -0.05, raise: 0.6, sad: 0.2, soft: 1, look: [0, 0.3] }, { nod: -0.05 }]] /* he bows first, the others follow him */,
    farmer: [[0, { lid: -0.05, raise: 0.4, sad: 0.35, soft: 1, look: [0, 0.3] }, { nod: -0.06 }], [0.34, { lid: -0.15, raise: 0.8, soft: 1, look: [0, 0.34] }, { nod: -0.12 }], [0.62, { lid: -0.1, raise: 0.8, soft: 1, joy: 0.5, look: [0.6, 0] }, { turn: 0.4, nod: 0.04 }], [0.92, { lid: -0.1, raise: 0.7, soft: 1, joy: 0.5, look: [0.4, 0.1] }, { turn: 0.2, nod: 0 }], [1.3, { lid: 1.32, sad: 0.4, soft: 1, joy: 0.3, look: [0, 0] }, { nod: 0.42 }], [1.62, { lid: 1.32, sad: 0.4, soft: 1, joy: 0.3, look: [0, 0] }, { nod: 0.42 }], [2.0, { lid: -0.12, raise: 0.9, sad: 0.2, soft: 1, joy: 0.4, look: [0, 0.34] }, { nod: -0.12 }]],
    mother: [[0, { lid: -0.05, raise: 0.4, sad: 0.5, soft: 1, look: [0, 0.3] }, { nod: -0.04 }], [0.42, { lid: -0.15, raise: 0.8, sad: 0.4, soft: 1, look: [0, 0.34] }, { nod: -0.1 }], [0.74, { lid: -0.1, raise: 0.8, sad: 0.2, soft: 1, look: [-0.6, 0] }, { turn: -0.42, nod: 0.03 }], [1.0, { lid: -0.1, raise: 0.7, sad: 0.2, soft: 1, look: [-0.4, 0.1] }, { turn: -0.2 }], [1.4, { lid: 1.32, soft: 1, sad: 0.6, raise: 0.4, look: [0, 0] }, { nod: 0.38, tilt: 0.05 }], [1.72, { lid: 1.32, soft: 1, sad: 0.6, raise: 0.4, look: [0, 0] }, { nod: 0.38, tilt: 0.05 }], [2.1, { lid: -0.15, raise: 0.9, sad: 0.4, soft: 1, look: [0, 0.34] }, { nod: -0.12, tilt: 0.06 }]],
    old_woman: [[0, { lid: 0, raise: 0.4, sad: 0.5, soft: 1, look: [0, 0.3] }, { nod: -0.05 }], [0.5, { lid: -0.1, raise: 0.8, sad: 0.5, soft: 1, look: [0, 0.34] }, { nod: -0.1, tilt: -0.05 }], [1.05, { lid: -0.05, raise: 0.8, sad: 0.4, soft: 1, look: [0, 0.3] }, { nod: -0.06, tilt: -0.05 }], [1.5, { lid: 1.32, soft: 1, sad: 0.5, look: [0, 0] }, { nod: 0.45 }], [1.85, { lid: 1.32, soft: 1, sad: 0.5, look: [0, 0] }, { nod: 0.45 }], [2.12, { lid: 0, raise: 0.8, sad: 0.4, soft: 1, look: [0, 0.3] }, { nod: 0.05 }]] } };
export const BODIES_OUT = { 9: { speaker: [[0, 0], [0.9, 0], [1.28, 0.16], [1.7, 0.16], [2.15, 0]], farmer: [[0, 0], [0.98, 0], [1.32, 0.17], [1.62, 0.17], [2.0, 0]], mother: [[0, 0], [1.06, 0], [1.42, 0.15], [1.72, 0.15], [2.1, 0]], old_woman: [[0, 0], [1.12, 0], [1.5, 0.18], [1.85, 0.18], [2.12, 0.08]] },
  25: { friend_broad: [[0, 0], [0.35, 0.03], [1.9, 0.02], [2.0, 0.08], [2.4, -0.02]], friend_copy: [[0, 0], [0.9, 0.07], [1.9, 0.1], [2.3, 0]] } };
export const CROWD_OUT = { 27: { at: 9.8, travel: 0.05, keys: [[0, 0], [0.12, 0], [0.42, -0.1], [0.75, -0.06], [1.7, -0.07]] } /* his answer hits them: back, as from a blow */, 9: { at: 7.5, keys: [[0, 0], [1.1, 0], [1.5, 0.16], [1.85, 0.16], [2.4, 0]] } };
/* the farmer's free hand goes to his chest as he bows; the old woman folds her hands; the mother keeps her basket */
{ const chest = { fwd: 0.5, out: 0.1, twist: -0.6, bend: 1.55, curl: 0.2 }, clasp = { fwd: 0.52, out: 0.03, twist: -0.32, bend: 1.5, curl: 0.45 }; ARMS_OUT[9] = { speaker: { L: [[0, rest]], R: [[0, rest]] }, farmer: { R: [[0, rest], [0.85, rest], [1.3, 'heart'], [1.68, 'heart'], [2.1, rest]] }, old_woman: { L: [[0, 'lap']], R: [[0, 'lap']] }, mother: { L: [[0, 'lap']], R: [[0, 'lap']] } };
  ARMS_OUT[25].friend_broad = { L: [[0, cupLow], [1.75, cupLow], [2.15, cupUp], [2.6, cupUp]], R: [[0, low], [0.5, low], [0.85, { fwd: 0.35, out: 0.12, bend: 1.3, curl: 0.5 }], [2.6, { fwd: 0.35, out: 0.12, bend: 1.3, curl: 0.5 }]] }; ARMS_OUT[25].friend_copy = { L: [[0, cupLow], [2.05, cupLow], [2.5, cupUp]], R: [[0, low]] }; }
/* shot 29, "They never came back" (1.6 s): the king alone. The smile is still there, then his eyes search the empty square, left, right, and it goes. No big gesture: he is small in the picture, and the next line is close on his face */
ACT_OUT[29] = { rehoboam: [[null, null, { lid: 0.18, joy: 0.3 }, { nod: -0.03 }], [null, null, { lid: 0, sad: 0.5, raise: 0.35, soft: 1 }, { nod: 0.08 }]] };
FACES_OUT[29] = { rehoboam: [[0, { lid: 0.18, joy: 0.3, look: [0, 0] }, { nod: -0.03 }], [0.35, { lid: 0.1, joy: 0.15, look: [-0.6, -0.1] }, { turn: -0.12, nod: 0 }], [0.75, { lid: 0.02, joy: 0, raise: 0.2, soft: 1, look: [-0.6, -0.1] }, { turn: -0.32, nod: 0.02 }], [1.25, { lid: -0.02, sad: 0.4, raise: 0.35, soft: 1, look: [0.5, -0.1] }, { turn: 0.2, nod: 0.05 }], [1.6, { lid: 0, sad: 0.5, raise: 0.35, soft: 1, look: [0, -0.3] }, { turn: 0.05, nod: 0.1 }]] };
/* 24: they stand at the door and wait, exactly as 25 begins */ { const first = o => o && { L: [o.L[0]], R: [o.R[0]] }; ARMS_OUT[24] = { friend_broad: first(ARMS_OUT[25].friend_broad), friend_copy: first(ARMS_OUT[25].friend_copy) }; }
ARMS_OUT[29] = { rehoboam: { L: [[0, low]], R: [[0, low]] } };
/* shot 30, "You see, he wasn't looking for advice." (2.5 s): close. He still stares after them; "wasn't" (0.66): the eyes drop; "advice" (1.52): he looks away from us, caught. Slow, no big face */
FACES_OUT[30] = { rehoboam: [[0, { lid: 0.02, sad: 0.35, raise: 0.4, soft: 1, look: [0.05, 0.05] }, { nod: 0 }], [0.55, { lid: 0.05, sad: 0.45, raise: 0.4, soft: 1, look: [0.05, 0.05] }, { nod: 0.02 }], [1.0, { lid: 0.18, sad: 0.6, raise: 0.25, soft: 1, look: [0.1, -0.5] }, { nod: 0.1 }], [1.5, { lid: 0.15, sad: 0.7, raise: 0.25, soft: 1, look: [0.1, -0.45] }, { nod: 0.1 }], [1.95, { lid: 0.1, sad: 0.75, raise: 0.35, soft: 1, look: [0.7, -0.1] }, { nod: 0.06, turn: 0.16 }], [2.45, { lid: 0.12, sad: 0.75, raise: 0.35, soft: 1, look: [0.7, -0.15] }, { nod: 0.07, turn: 0.18 }]] };
/* the guards (ideas: Antigravity). They stand like stones; only the eyes live. 25: the young one glances at the king when he shouts. 29: the square is empty, the old one looks down at the yoke, the young one toward the gate */
{ const O = { lid: 0.3 }, Y = { lid: -0.05, raise: 0.3 }, still = f => [[0, { ...f, look: [0, 0] }, {}]]; for (const n of [24, 25, 29, 30]) FACES_OUT[n] = { ...(FACES_OUT[n] || {}), guard_old: still(O), guard_young: still(Y) };
  FACES_OUT[25].guard_young = [[0, { ...Y, look: [0, 0] }, {}], [0.9, { ...Y, look: [0, 0] }, {}], [1.02, { ...Y, raise: 0.55, look: [-0.7, 0] }, {}], [1.5, { ...Y, raise: 0.55, look: [-0.7, 0] }, {}], [1.62, { ...Y, look: [0, 0.05] }, {}]];
  FACES_OUT[29].guard_old = [[0, { ...O, look: [0, 0] }, {}], [0.45, { ...O, look: [0, 0] }, {}], [0.7, { ...O, lid: 0.38, look: [0.3, -0.35] }, { nod: 0.06, turn: 0.1 }], [1.6, { ...O, lid: 0.38, look: [0.3, -0.35] }, { nod: 0.07, turn: 0.1 }]];
  FACES_OUT[29].guard_young = [[0, { ...Y, look: [-0.1, 0.05] }, { turn: -0.05 }], [0.8, { ...Y, look: [-0.1, 0.05] }, { turn: -0.05 }], [1.0, { ...Y, raise: 0.5, look: [-0.6, 0] }, { turn: -0.12 }], [1.6, { ...Y, raise: 0.5, look: [-0.6, 0] }, { turn: -0.14 }]]; }
