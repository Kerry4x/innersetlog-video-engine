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
