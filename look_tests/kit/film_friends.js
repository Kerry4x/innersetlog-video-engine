// Rehoboam with his friends in his private room (shots 18, 20-23, 31): START and END of everybody, and the camera. Seats come from world/private_room.js.
// who: [START, END], each [left arm, right arm, face, head]; 'lap' = the hand lies on the thigh. turn/look > 0 = toward the king for the two on the left, < 0 for the loud one on the right. Smug, never laughing (squint 0, joy = small smile).
const cup = { fwd: 0.62, out: 0.3, bend: 1.35, curl: 0.95 }, cupUp = { fwd: 1.05, out: 0.42, bend: 1.25, curl: 0.95 }, open = { fwd: 0.62, out: 0.1, bend: 1.0, curl: 0.12 }, small = { fwd: 0.4, out: 0.22, bend: 1.05, curl: 0.2 };
/* the cup rests low in front of the belly; it goes up only to say something */ const low = { fwd: 0.12, out: 0.2, bend: 1.42, curl: 0.95 }, toKing = { fwd: 0.92, out: 0.16, bend: 1.2, curl: 0.95 }, lowB = { fwd: -0.06, out: 0.13, bend: 1.4, curl: 0.95 }, give = { fwd: 0.62, out: 0.26, bend: 0.85, curl: 0.12 }, turnOut = { fwd: 0.32, out: 0.24, bend: 1.0, curl: 0.15 };
const calm = { lid: 0.12, joy: 0.35, soft: 0.6 };
const CAMS = { wide: [[0.1, 1.95, 5.45], [-0.13, 1.06, -0.35], 52], king: [[0.05, 1.72, 2.35], [0.06, 1.2, -1.16], 40], kingCU: [[0.12, 1.62, 1.15], [0.03, 1.4, -1.16], 36], loud: [[-0.75, 1.62, 1.85], [0.8, 1.31, -0.5], 40], all: [[0.1, 1.85, 4.95], [-0.08, 1.14, -0.35], 52] };
export const FRIENDS = {
  /* and he changed the question: he leans in, they turn to him */
  18: { arms: { friend_broad: { L: [[0, lowB], [0.25, lowB], [0.75, cup], [1.05, cup], [1.7, lowB]] }, friend_copy: { L: [[0, low], [0.6, low], [1.05, cup], [1.35, cup], [1.95, low]] }, rehoboam: { R: [[0, 'lap'], [0.9, 'lap'], [1.45, small]] } },
    cam: CAMS.wide, who: {
    rehoboam: [['lap', 'lap', { lid: 0.22, look: [0, 0] }, { nod: 0.04 }], ['lap', small, { lid: 0, joy: 0.75, raise: 0.5, soft: 0.8, look: [0.35, 0] }, { turn: 0.28, nod: 0.02 }]],
    friend_broad: [[cup, 'lap', calm, { turn: -0.1 }], [cup, 'lap', { ...calm, joy: 0.6, browL: 0.35 }, { turn: -0.1, nod: -0.03 }]],
    friend_copy: [[cup, 'lap', { ...calm, look: [0.3, 0] }, { turn: 0.1 }], [cup, 'lap', { ...calm, raise: 0.4, look: [0.5, 0] }, { turn: 0.4 }]],
    friend_sly: [['lap', 'lap', calm, { nod: 0.05 }], ['lap', 'lap', { ...calm, lid: 0.25 }, { turn: 0.18 }]] } },
  /* with his friends, it was: what counsel give ye */
  20: { arms: { rehoboam: { L: [[0, 'lap'], [0.75, 'lap'], [1.4, open], [1.85, { ...open, fwd: 0.5, bend: 1.1 }], [2.15, open]], R: [[0, 'lap'], [0.82, 'lap'], [1.5, open], [1.9, { ...open, fwd: 0.5, bend: 1.1 }], [2.2, open]] }, friend_broad: { L: [[0, lowB]] }, friend_copy: { L: [[0, low]] } },
    cam: CAMS.king, who: {
    rehoboam: [['lap', 'lap', { lid: 0.12, joy: 0.3, look: [-0.4, 0] }, { turn: -0.25 }], [open, open, { lid: 0.02, joy: 0.45, raise: 0.45, soft: 0.6, look: [0.2, 0] }, { turn: 0.15, nod: -0.03 }]],
    friend_broad: [[cup, 'lap', calm, { turn: -0.1 }], [cup, 'lap', { ...calm, joy: 0.6 }, { turn: -0.15, nod: 0.05 }]],
    friend_copy: [[cup, 'lap', calm, { turn: 0.35 }], [cup, 'lap', { ...calm, raise: 0.4 }, { turn: 0.42, nod: 0.05 }]],
    friend_sly: [['lap', 'lap', calm, { turn: 0.15 }], ['lap', 'lap', calm, { turn: 0.18 }]] } },
  /* that WE may answer: from one to the next */
  21: { arms: { friend_broad: { L: [[0, lowB]] }, friend_copy: { L: [[0, low]] } },
    cam: CAMS.kingCU, who: {
    rehoboam: [['lap', 'lap', { lid: 0.06, joy: 0.45, raise: 0.3, look: [-0.7, 0] }, { turn: -0.38 }], ['lap', 'lap', { lid: 0.06, joy: 0.7, raise: 0.55, soft: 0.6, look: [0.6, 0] }, { turn: 0.38, nod: -0.02 }]],
    friend_broad: [[cup, 'lap', calm, { turn: -0.1 }], [cup, 'lap', calm, { turn: -0.12 }]], friend_copy: [[cup, 'lap', calm, { turn: -0.35 }], [cup, 'lap', calm, { turn: -0.38 }]], friend_sly: [['lap', 'lap', calm, {}], ['lap', 'lap', calm, {}]] } },
  /* they said, tell them you'll be: the loud one, close */
  22: { arms: { friend_broad: { L: [[0, lowB], [0.3, lowB], [0.8, cup], [0.92, cup], [1.2, toKing], [1.45, { ...toKing, bend: 1.32 }], [1.75, toKing]], R: [[0, 'lap'], [0.85, 'lap'], [1.2, give], [1.75, turnOut]] }, friend_copy: { L: [[0, low]] } },
    cam: CAMS.loud, who: {
    rehoboam: [['lap', 'lap', { lid: 0.12, joy: 0.3, look: [0.6, 0] }, { turn: 0.4 }], ['lap', 'lap', { lid: 0.06, joy: 0.5, raise: 0.3, look: [0.6, 0] }, { turn: 0.46, nod: 0.05 }]],
    friend_broad: [[cup, 'lap', { lid: 0.18, joy: 0.35, look: [-0.2, 0] }, { turn: -0.05 }], [cupUp, small, { lid: 0.06, joy: 0.85, browL: 0.75, soft: 0.5, look: [-0.6, 0] }, { turn: -0.2, nod: -0.05, tilt: 0.06 }]],
    friend_copy: [[cup, 'lap', calm, { turn: 0.35 }], [cup, 'lap', calm, { turn: 0.4 }]], friend_sly: [['lap', 'lap', calm, {}], ['lap', 'lap', calm, {}]] } },
  /* worse than your father: all pleased, the small one lifts his cup a moment after the loud one */
  23: { arms: { friend_broad: { L: [[0, toKing], [0.32, { ...toKing, bend: 1.38 }], [0.6, cup], [1.35, lowB]], R: [[0, turnOut], [0.3, give], [0.95, 'lap']] }, friend_copy: { L: [[0, low], [0.45, low], [0.9, cupUp], [1.12, cupUp], [1.66, cup]] }, friend_sly: { R: [[0, 'lap'], [0.25, 'lap'], [0.65, small], [1.25, 'lap']] }, rehoboam: { R: [[0, 'lap'], [0.55, 'lap'], [0.95, turnOut], [1.5, 'lap']] } },
    cam: CAMS.all, who: {
    rehoboam: [['lap', 'lap', { lid: 0.04, joy: 0.55, raise: 0.3, soft: 0.6, look: [0.5, 0] }, { turn: 0.4 }], ['lap', 'lap', { lid: -0.12, joy: 1, raise: 0.85, soft: 1, look: [0.1, 0] }, { turn: 0.12, nod: -0.07, tilt: 0.05 }]],
    friend_broad: [[cupUp, small, { lid: 0.06, joy: 0.85, browL: 0.7, soft: 0.5, look: [-0.4, 0] }, { turn: -0.28, nod: -0.04 }], [cupUp, 'lap', { lid: 0.12, joy: 0.9, browL: 0.5, soft: 0.6, look: [-0.2, 0] }, { turn: -0.12, nod: -0.07 }]],
    friend_copy: [[cup, 'lap', { ...calm, look: [0.5, 0] }, { turn: 0.35 }], [cupUp, 'lap', { ...calm, joy: 0.8, raise: 0.5, look: [0.4, 0] }, { turn: 0.3, nod: -0.05 }]],
    friend_sly: [['lap', 'lap', calm, { turn: 0.1 }], ['lap', small, { lid: 0.25, joy: 0.7, soft: 0.6 }, { turn: 0.2, nod: 0.05 }]] } },
};
/* He was shopping for a YES (1.12 s): a flash back. Two cups meet in front of the king, who sits between them in the picture and has what he wanted. The two friends sit nearer together than in the wide shot (their stools are not seen): `move`. The arms are solved on the cups themselves, see CLINK in film_friends.html */
FRIENDS[31] = { away: ['friend_broad', 'friend_copy'] /* only their cup arms are in the picture: the rest is put away, so close together their knees would meet the king's */, move: { friend_broad: [-0.46, 0.02], friend_copy: [0.31, 0.32, Math.PI / 2 /* turned to the middle: only his arm is in the picture */] }, clink: { at: [-0.09, 1.3, -0.4], yes: 1.12, right: 'friend_broad', left: 'friend_copy' }, cam: [[0.02, 1.62, 1.35], [-0.03, 1.36, -1.0], 38],
  faces: { rehoboam: [[0, { lid: 0.05, joy: 0.45, raise: 0.3, look: [0.4, 0] }, { turn: 0.12 }], [0.7, { lid: 0.02, joy: 0.6, raise: 0.4, look: [0, 0] }, { nod: -0.05 }], [1.12, { lid: 0.12, joy: 1, raise: 0.35, soft: 0.8, look: [0, 0] }, { nod: 0.1 }], [1.45, { lid: 0.14, joy: 1, raise: 0.4, soft: 0.8, look: [0, 0] }, { nod: -0.02 }], [2, { lid: 0.16, joy: 1, raise: 0.4, soft: 0.8 }, { nod: -0.03 }]] },
  who: { rehoboam: [['lap', 'lap', { lid: 0.05, joy: 0.45 }, {}], ['lap', 'lap', { lid: 0.12, joy: 1 }, {}]], friend_broad: [[lowB, 'lap', { lid: 0.1, joy: 0.6, look: [-0.6, 0] }, { turn: -0.2 }], [lowB, 'lap', { lid: 0.1, joy: 0.9, look: [-0.6, 0] }, { turn: -0.2 }]], friend_copy: [[low, 'lap', { lid: 0, joy: 0.6, look: [0.6, 0] }, { turn: 1.1 }], [low, 'lap', { lid: 0, joy: 0.9, look: [0.6, 0] }, { turn: 1.1 }]] }, arms: {} };
/* looking at the seated robes from other sides: 41 front left, 42 from above, 43 side */
for (const [n, c] of [[41, [[-0.95, 1.25, 1.7], [0.02, 0.62, -0.85], 40]], [42, [[0.0, 3.1, 0.5], [0.0, 0.55, -0.75], 44]], [43, [[2.9, 1.2, 0.6], [0.05, 0.62, -0.75], 34]]]) FRIENDS[n] = { cam: c, who: FRIENDS[20].who };
