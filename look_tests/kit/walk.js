// kit/walk.js: how people carry their weight while they walk (L149). By Antigravity (doc/walk_ag.js, doc/notes/walk_ag.md); the feet stay with R.stride, which knows the ground.
//   walk(u, style): u = 0..1 over one double step, foot A forward at u = 0. Before: the body tipped as one stiff block with the big head on top, 7 mm of weight, and every arm swung with the leg of its OWN side.
//   styleOf('mother') -> which of the five ways of walking somebody has
const TAU = Math.PI * 2;
const clamp01 = x => Math.max(0, Math.min(1, x));
const sm = x => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const wrap = u => ((u % 1) + 1) % 1;

// Five distinct walk profiles — same clay world, zero waddling, zero shaking.
export const STYLES = {
  // Proud, slow, chest-first. Small controlled drop, upright/slightly-back chest, minimal hip shift,
  // head stays dead-level on the goal, arms swing low and measured.
  king: {
    stepLen: 0.72,       // metres per double step (slow, deliberate)
    bobDown: 0.014,      // shallow, controlled weight drop
    bobUp: 0.012,        // slight proud lift on passing/up
    leanBase: -0.015,    // chest slightly proud/back
    leanAmp: 0.012,
    hipShift: 0.014,     // subtle lateral weight transfer (no waddle!)
    hipTurn: 0.08,       // measured pelvis twist
    chestTurn: 0.07,     // counter-rotation in shoulders
    headNodBase: -0.03,  // chin slightly up
    headNodAmp: 0.018,   // tiny delayed follow-through
    headLag: 0.09,       // phase lag behind body bob
    armSwing: 0.24,      // dignified, restrained arm swing
    armLag: 0.06,
    armOut: 0.16,
    armBendBase: 0.34,
    armBendFwd: 0.14,
    footLift: 0.036,     // low regal clearance
    heelStrike: -0.18,   // gentle heel touch
    toePush: 0.22,       // calm push-off
    armMode: 'free',
  },

  // Heavy, tired, grounded. Deep weight drop onto the front foot, slight forward stoop,
  // clear heel-strike and push-off, heavy loose arms swinging slightly behind the stride.
  farmer: {
    stepLen: 0.80,
    bobDown: 0.030,      // noticeable heavy drop into Down (u = 0.13, 0.63)
    bobUp: 0.014,
    leanBase: 0.065,     // tired forward lean
    leanAmp: 0.022,
    hipShift: 0.024,     // grounded lateral shift over planted foot
    hipTurn: 0.12,
    chestTurn: 0.10,
    headNodBase: 0.04,   // slightly lowered gaze
    headNodAmp: 0.032,   // weighty delayed nod
    headLag: 0.11,
    armSwing: 0.38,
    armLag: 0.08,
    armOut: 0.17,
    armBendBase: 0.38,
    armBendFwd: 0.18,
    footLift: 0.044,
    heelStrike: -0.26,
    toePush: 0.30,
    armMode: 'free',
  },

  // Old man with a staff (right hand holds staff). Shorter careful stride, deeper stoop,
  // asymmetric cadence: right arm plants staff forward with the LEFT foot, then braces while
  // body passes over it. Long robe hides legs, so bob + shoulder roll + head lag carry the weight.
  elder: {
    stepLen: 0.58,
    bobDown: 0.022,
    bobUp: 0.010,
    leanBase: 0.135,     // aged stoop
    leanAmp: 0.018,
    hipShift: 0.022,
    hipTurn: 0.09,
    chestTurn: 0.08,
    headNodBase: 0.06,
    headNodAmp: 0.028,
    headLag: 0.12,
    armSwing: 0.22,      // left arm swings lightly for balance
    armLag: 0.08,
    armOut: 0.16,
    armBendBase: 0.48,
    armBendFwd: 0.14,
    footLift: 0.026,     // shuffling low clearance
    heelStrike: -0.14,
    toePush: 0.18,
    armMode: 'staffR',
  },

  // Mother carrying a basket in both hands. Arms stay nearly still cradling the load,
  // so the walk lives in the hips (clearer lateral shift + pelvis turn), soft vertical drop,
  // and a calm level head keeping the basket steady.
  mother: {
    stepLen: 0.68,
    bobDown: 0.018,
    bobUp: 0.014,
    leanBase: 0.025,     // slight counterbalance for load
    leanAmp: 0.012,
    hipShift: 0.030,     // hips do the work because arms cannot counterbalance
    hipTurn: 0.15,       // stronger pelvis counter-twist under steady torso
    chestTurn: 0.04,     // chest stays quiet to keep basket level
    headNodBase: 0.01,
    headNodAmp: 0.016,
    headLag: 0.10,
    armSwing: 0.05,      // tiny secondary bounce in arms holding basket
    armLag: 0.12,
    armOut: 0.12,
    armBendBase: 1.18,   // elbows bent cradling basket
    armBendFwd: 0.04,
    footLift: 0.036,
    heelStrike: -0.20,
    toePush: 0.24,
    armMode: 'basket',
  },

  // Boy in a hurry. Longer energetic stride, eager forward lean, crisp push-off,
  // higher foot clearance, lively bent-elbow pump, quick head follow-through.
  boy: {
    stepLen: 0.90,
    bobDown: 0.026,
    bobUp: 0.024,        // springy push into Up
    leanBase: 0.11,      // leaning into the hurry
    leanAmp: 0.026,
    hipShift: 0.018,     // narrow fast track, zero waddle
    hipTurn: 0.14,
    chestTurn: 0.13,
    headNodBase: 0.02,
    headNodAmp: 0.030,
    headLag: 0.07,       // snappier response
    armSwing: 0.56,      // brisk arm pump
    armLag: 0.05,
    armOut: 0.18,
    armBendBase: 0.62,   // bent elbows for hurry
    armBendFwd: 0.26,
    footLift: 0.062,     // brisk knee/foot lift
    heelStrike: -0.28,
    toePush: 0.36,
    armMode: 'free',
  },
};

// Vertical weight curve over half-cycle s in [0, 1) (Contact=0, Down=0.25, Passing=0.55, Up=0.80):
// Drops decisively into Down (weight landing on front foot), rises smoothly through Passing to Up.
function verticalBob(s, downAmp, upAmp) {
  // Piecewise smooth key-blended curve so Down is clearly below 0 and Up peaks above 0
  if (s < 0.24) {
    // Contact (0) -> Down (-downAmp)
    return -downAmp * sm(s / 0.24);
  }
  if (s < 0.78) {
    // Down (-downAmp) -> Passing (~0.35*upAmp) -> Up (+upAmp)
    const k = (s - 0.24) / 0.54;
    return -downAmp + (downAmp + upAmp) * sm(k);
  }
  // Up (+upAmp) -> next Contact (0)
  const k = (s - 0.78) / 0.22;
  return upAmp * (1 - sm(k));
}

// Single-foot trajectory over full cycle phase p in [0, 1):
//   p in [0.00, 0.50): STANCE (planted on ground, z moves backward linearly -> ZERO SLIDE!)
//   p in [0.50, 1.00): SWING  (lifts off toe, clears ground through passing, extends heel for contact)
function evalFoot(p, P) {
  const A = P.stepLen * 0.25; // half-stride each side of centre (total ground travel = 2A = stepLen/2)
  if (p < 0.5) {
    // Exact constant backward ground speed so planted foot never slides
    const s = p * 2; // 0..1 across stance
    const z = A * (1 - 2 * s);
    let pitch = 0;
    let y = 0;
    if (s < 0.16) {
      // Heel strike settling flat onto ground (Contact -> Down)
      pitch = P.heelStrike * (1 - sm(s / 0.16));
    } else if (s > 0.78) {
      // Heel peels up while toe stays anchored for push-off (Up -> Toe-off)
      const k = sm((s - 0.78) / 0.22);
      pitch = P.toePush * k;
      y = 0.006 * k; // tiny roll lift as heel clears
    }
    return { z, y, pitch };
  }

  // Swing phase: p in [0.5, 1.0) -> k in [0, 1)
  const k = (p - 0.5) * 2;
  // Slightly faster forward whip through mid-swing, cushioned arrival at contact
  const z = -A + 2 * A * sm(Math.pow(k, 0.92));
  // Smooth arch peaking just before Passing (k ~ 0.42), clean touchdown at k = 1
  const arch = Math.sin(Math.PI * Math.pow(k, 0.85));
  const y = P.footLift * arch * arch;
  // Ankle rolls smoothly from toe-off (+toePush) through relaxed mid-swing to heel-strike (heelStrike)
  const pitch = P.toePush * (1 - sm(k / 0.35)) + P.heelStrike * sm((k - 0.58) / 0.42);
  return { z, y, pitch };
}

/**
 * Evaluate walk pose at phase u in [0, 1) for one full double step.
 * @param {number} u - Cycle phase 0..1 (0 = Left heel contact, 0.5 = Right heel contact)
 * @param {string} [style='farmer'] - One of 'king' | 'farmer' | 'elder' | 'mother' | 'boy'
 * @returns {{
 *   bob: number, lean: number, hipShift: number, hipTurn: number, chestTurn: number,
 *   headNod: number, headTurn: number,
 *   armL: { fwd: number, out: number, bend: number, curl: number },
 *   armR: { fwd: number, out: number, bend: number, curl: number },
 *   footL: { z: number, y: number, pitch: number },
 *   footR: { z: number, y: number, pitch: number },
 *   stepLen: number
 * }}
 */
export function walk(u, style = 'farmer') {
  const P = STYLES[style] || STYLES.farmer;
  const ph = wrap(u);
  const w = ph * TAU;

  // 1. Vertical weight: two Contact->Down->Passing->Up cycles per double step
  const halfStep = (ph * 2) % 1;
  const bob = verticalBob(halfStep, P.bobDown, P.bobUp);

  // 2. Forward lean: steady lean + subtle forward pitch into push-off / down
  const lean = P.leanBase + P.leanAmp * Math.sin(2 * w - 0.35);

  // 3. Lateral hip shift (translation over stance foot — NOT rigid-block tilting!)
  //    At u = 0.25 (Left passing), weight is over Left foot (+x); at u = 0.75 (Right passing), over Right (-x).
  const hipShift = P.hipShift * Math.sin(w);

  // 4. Pelvis & chest counter-rotation:
  //    At u = 0 (Left foot forward), pelvis turns slightly right (-y) while chest counters (+y).
  const hipTurn = -P.hipTurn * Math.cos(w);
  const chestTurn = P.chestTurn * Math.cos(w - 0.15);

  // 5. Head stabilization & delayed weight nod:
  //    Head counter-turns against chest so the face stays aimed forward (no sneaky wagging!),
  //    and nods a fraction of a beat AFTER the body hits Down.
  const headHalf = (wrap(ph - P.headLag) * 2) % 1;
  const headBobLag = verticalBob(headHalf, P.bobDown, P.bobUp);
  const headNod = P.headNodBase - (headBobLag / Math.max(0.01, P.bobDown)) * P.headNodAmp;
  const headTurn = -chestTurn * 0.78;

  // 6. Feet (zero-slide stance + rolled heel-to-toe swing)
  const footL = evalFoot(ph, P);
  const footR = evalFoot(wrap(ph + 0.5), P);

  // 7. Arms (lagging legs slightly, asymmetric elbow bend, plus style overrides for staff & basket)
  const wArm = wrap(ph - P.armLag) * TAU;
  const swL = -Math.cos(wArm); // Left arm goes BACK when Left foot is forward (u = 0)
  const swR = Math.cos(wArm);  // Right arm goes FORWARD when Left foot is forward (u = 0)

  let armL, armR;
  if (P.armMode === 'basket') {
    const bounce = 0.5 * (bob / Math.max(0.01, P.bobDown));
    armL = { fwd: 0.42 + P.armSwing * bounce, out: P.armOut, bend: P.armBendBase, curl: 0.55 };
    armR = { fwd: 0.42 + P.armSwing * bounce, out: P.armOut, bend: P.armBendBase, curl: 0.55 };
  } else if (P.armMode === 'staffR') {
    // Left arm swings softly; Right arm plants staff ahead with Left foot (u ~ 0) and sweeps back steadily in stance
    armL = {
      fwd: 0.08 + swL * P.armSwing,
      out: P.armOut,
      bend: P.armBendBase + Math.max(0, swL) * P.armBendFwd,
      curl: 0.35,
    };
    const staffSweep = ph < 0.5 ? (1 - 2 * (ph * 2)) : (-1 + 2 * sm((ph - 0.5) * 2));
    armR = {
      fwd: 0.36 + 0.18 * staffSweep,
      out: 0.18,
      bend: 0.72 - 0.12 * staffSweep,
      curl: 'pole',
    };
  } else {
    armL = {
      fwd: 0.06 + swL * P.armSwing,
      out: P.armOut,
      bend: P.armBendBase + Math.max(0, swL) * P.armBendFwd,
      curl: 0.38,
    };
    armR = {
      fwd: 0.06 + swR * P.armSwing,
      out: P.armOut,
      bend: P.armBendBase + Math.max(0, swR) * P.armBendFwd,
      curl: 0.38,
    };
  }

  return {
    bob,
    lean,
    hipShift,
    hipTurn,
    chestTurn,
    headNod,
    headTurn,
    armL,
    armR,
    footL,
    footR,
    stepLen: P.stepLen,
  };
}

const WAYS = [[/rehoboam|solomon|david|king/, 'king'], [/elder|old_|grandfather|speaker/, 'elder'], [/mother|weaver|water_girl/, 'mother'], [/youth|boy|young/, 'boy']];
export const styleOf = who => (WAYS.find(([r]) => r.test(who || '')) || [0, 'farmer'])[1];
/* for a body whose foot A stands at x of sign sx: what the kit needs. amt fades it in and out */
export function carriage(u, style, amt, sx) { const w = walk(u, style), P = STYLES[style] || STYLES.farmer, rest = a => ({ fwd: 0.06 + (a.fwd - 0.06) * amt, out: 0.17, bend: 0.4 + (a.bend - 0.4) * amt, curl: 0.4 }), free = P.armMode === 'free' ? w : { armL: { fwd: 0.06 - Math.cos((u - P.armLag) * TAU) * 0.26, bend: 0.42 }, armR: { fwd: 0.06 + Math.cos((u - P.armLag) * TAU) * 0.26, bend: 0.42 } };
  return { bob: w.bob * amt, sway: 0, shift: sx * w.hipShift * amt, twist: sx * w.chestTurn * amt, lean: (w.lean - (style === 'elder' ? P.leanBase : P.leanBase * 0.3)) * amt, headNod: (w.headNod - P.headNodBase) * amt, headTurn: sx * w.headTurn * amt, swing: free.armL.fwd * amt - 0.06 * amt, armL: rest(free.armL), armR: rest(free.armR) }; }
