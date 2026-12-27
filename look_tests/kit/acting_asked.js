// The old men are asked and left standing (shots 3, 13, 15, 16, 17). [START, END] of [left arm, right arm, face, head]; 'lap' for the seated king = his hand on the armrest. Shots 2, 12, 14: acting_hall.js.
const belly = { fwd: 0.42, out: 0.12, bend: 1.5, curl: 0.5 }, low = { fwd: 0.12, out: 0.16, bend: 0.35, curl: 0.4 }, roll = { fwd: 0.42, out: 0.16, bend: 1.42, curl: 'grip' }, staff = { fwd: 0.74, out: 0.2, bend: 0.96, curl: 1 };
/* they watch him go: heads after him, faces fall a little, hands sink. Nobody follows */
const watch = { elder_tall: [[belly, low, { lid: 0.08, raise: 0.3, soft: 1, look: [0.3, 0] }, { turn: 0.3 }], [low, low, { lid: 0.2, sad: 0.5, soft: 1, look: [-0.1, -0.05] }, { turn: -0.02, nod: 0.08 }]],
  elder_round: [[belly, belly, { lid: 0.02, raise: 0.5, soft: 1, look: [0.3, 0] }, { turn: 0.3 }], [null, null, { lid: 0.1, sad: 0.5, raise: 0.15, soft: 1, look: [0, 0] }, { turn: 0.02, tilt: 0.06 }]],
  elder_bent: [[low, staff, { lid: 0.25, soft: 1, look: [0.35, 0] }, { turn: 0.35, nod: -0.05 }], [null, null, { lid: 0.34, sad: 0.4, soft: 1, look: [0, -0.1] }, { turn: 0.05, nod: 0.12 }]] };
const go = { walk: [[low, low, { lid: 0.18, look: [-0.2, 0] }, { nod: 0.02 }], [low, low, { lid: 0.08, joy: 0.4, look: [0, 0] }, { nod: -0.03 }]] };
export const ASKED = {
  3: { ...go, ...watch }, 17: { ...go, ...watch },
  /* he asks; they look at each other first, one after the other; then the tall one steps forward */
  13: { seat: [['lap', 'lap', { lid: 0.12, look: [-0.3, 0] }, { turn: -0.36, nod: 0.02 }], ['lap', 'lap', { lid: 0.16, look: [-0.4, 0] }, { turn: -0.48, nod: 0.07 }]],
    elder_tall: [[belly, roll, { lid: 0.08, soft: 1, look: [0.62, 0] }, { turn: 0.34 }], [belly, roll, { lid: 0.04, raise: 0.3, joy: 0.3, soft: 1, look: [0, 0.05] }, { turn: 0, nod: 0.03 }]],
    elder_round: [[belly, belly, { lid: 0.02, raise: 0.4, soft: 1, look: [-0.65, 0.12] }, { turn: -0.3 }], [null, null, { lid: 0.05, joy: 0.3, raise: 0.25, soft: 1, look: [-0.4, 0] }, { turn: -0.1, nod: 0.1 }]],
    elder_bent: [[low, staff, { lid: 0.2, soft: 1, look: [0.6, 0.1] }, { turn: 0.3 }], [null, null, { lid: 0.22, joy: 0.2, soft: 1, look: [0.2, 0] }, { turn: 0.1, nod: 0.1 }]] },
  /* yours for ever: his face stays polite, his eyes are already at the door */
  15: { seat: [['lap', 'lap', { lid: 0.16, joy: 0.25, look: [-0.12, -0.05] }, { turn: -0.1, nod: 0.06 }], ['lap', 'lap', { lid: 0.3, joy: 0, browL: 0.25, look: [-0.75, 0.05] }, { turn: -0.26, nod: -0.03, tilt: -0.03 }]] },
  /* what should I say: asked from above, politely, at a distance. They look up to him and wait */
  19: { seat: [['lap', 'lap', { lid: 0.15, look: [0, -0.1] }, { nod: 0.06 }], ['lap', 'lap', { lid: 0.08, raise: 0.25, look: [-0.05, -0.12] }, { nod: 0.1, tilt: 0.05 }]],
    elder_tall: [[belly, low, { lid: 0.05, soft: 1, look: [0, 0.15] }, { nod: -0.05 }], [null, null, { lid: 0.05, soft: 1, raise: 0.2, look: [0, 0.15] }, { nod: 0.04 }]],
    elder_round: [[belly, belly, { soft: 1, look: [0, 0.15] }, { nod: -0.08 }], [null, null, { soft: 1, raise: 0.2, look: [0, 0.15] }, { nod: 0.02, tilt: 0.05 }]],
    elder_bent: [[low, staff, { lid: 0.2, soft: 1, look: [0, 0.15] }, { nod: -0.06 }], [null, null, { lid: 0.2, soft: 1, look: [0, 0.15] }, { nod: 0 }]] },
  16: { seat: [['lap', 'lap', { lid: 0.3, look: [-0.6, 0] }, { turn: -0.4 }], ['lap', 'lap', { lid: 0.25, look: [-0.6, 0] }, { turn: -0.5 }]] },
};
