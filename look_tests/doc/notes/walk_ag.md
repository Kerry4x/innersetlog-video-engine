# How Our People Walk — Ideas, Function, 5 Styles, Group Life & Guards

- **Branch:** `antigravity/doc` (merged `origin/main` `cc7b707`)
- **Walk function:** [`look_tests/doc/walk_ag.js`](../walk_ag.js) — exports `walk(u, style)` and `STYLES`
- **Test page:** [`look_tests/doc/walk_ag_test.html`](../walk_ag_test.html)
- **Visual proof (side + front views, 8 moments of 1 double step × 5 styles):** [WALK_AG_5STYLES.png](img/WALK_AG_5STYLES.png)

---

## 1. Why the Current Walk Feels "Side-to-Side, Fake, Sneaky" — and How to Give a Clay Figure Weight

Looking at `production/for_kerry/87_walk_now.jpg` and `R.stride()` in `look_tests/kit/claychar.js` (line 475), the "sneaky / side-to-side" read comes from **four things happening at once**:

1. **Almost zero vertical weight drop (`bob = 0.007 m`, 7 mm).** At phone distance, 7 mm is invisible. Worse, `1 - cos(2w)` has **no Down dip** — the body never drops *onto* the newly planted front foot, so the figure glides like a chess piece instead of carrying clay weight.
2. **Rigid-block tipping (`sway = sin(w) * 0.02` on `body.rotation.z`) + uncompensated `twist`.** Because the huge clay head sits on top of a rigid body block, tipping `body.rotation.z` makes the **crown and head swing left-right like an inverted pendulum**, and twisting the whole body wags the face side to side. In a real walk, your **hips shift horizontally (`hipShift`, X translation)** over the planted foot while your **head stays level and aimed forward** (vestibular stabilization). That single swap — *lateral hip shift + level head* instead of *whole-body tipping* — kills the "fake / sneaky" feeling immediately.
3. **Flat, short steps.** The feet stay flat (`pitch = 0`) and barely clear the ground, which reads like someone tiptoeing or shuffling on ice.
4. **Everything moves on the exact same beat.** Hips, chest, arms, and head all peak on the exact same cosine wave. Real weight has **overlapping lag**.

### The 4 Beats of a Heavy Clay Walk (`u = 0..1` = one double step)

| Beat | `u` (Left / Right) | Feet (`z, y, pitch`) | Hips (`bob, hipShift, hipTurn`) | Chest & Arms (`chestTurn, armL/R`) | Head (`headNod, headTurn`) |
|---|---|---|---|---|---|
| **1. Contact** | `0.00` / `0.50` | Front heel touches at `+A` (`pitch -0.18..-0.28`), back toe still behind (`-A`) | Neutral height (`bob ≈ 0`), `hipShift ≈ 0`, pelvis turned slightly toward front leg | Chest counter-turned opposite pelvis; opposite arm near forward peak | Level, aimed straight ahead (`headTurn ≈ -0.78 * chestTurn`) |
| **2. Down** | `0.12` / `0.62` | Front foot slaps **flat** (`pitch = 0`) and locks to ground; back foot lifts | **Lowest point (`bob = -0.014..-0.030 m`)** — weight catches! `hipShift` moving over front foot | Arms reach full swing **0.05–0.08 cycle after** leg contact (lag!) | **Head dips ~0.08–0.12 cycle AFTER body Down** (`headNod` lag absorbs weight) |
| **3. Passing** | `0.25` / `0.75` | Stance foot at `z = 0` moving back linearly; swing foot passes ankle (`y` peak `0.03–0.06 m`) | Rising past neutral; **`hipShift` peaks** (`1.4–3.0 cm`) directly over stance foot | Pelvis & chest cross zero; elbows straighten slightly on backswing | Head smoothly rebounds upright; face never wags |
| **4. Up** | `0.38` / `0.88` | Stance heel peels up (`pitch +0.18..+0.36`, toe push-off); swing leg reaches ahead | **Highest point (`bob = +0.010..+0.024 m`)**, subtle forward pitch (`lean`) into the fall | Opposite arm swings forward with slightly deeper elbow bend | Chin steady; ready for next Contact |

**Why it works on a short, big-headed clay figure:**
- Keep `bob` in the **`1.4–3.0 cm`** range (2–4× current `0.7 cm`, still zero bounce/cartooning).
- Replace `body.rotation.z` tipping with **`hipShift` (X translation of `1.4–3.0 cm`)** + **counter-rotated `headTurn`**.
- **Zero foot slide:** during stance (`u ∈ [0, 0.5]` for Left, `u ∈ [0.5, 1)` for Right), `foot.z = A * (1 - 4 * s)` moves backward at exact constant velocity (`2A = stepLen / 2`), matching root forward travel `dist` 1:1.

---

## 2. The Function — `look_tests/doc/walk_ag.js`

```js
import { walk, STYLES } from './walk_ag.js';
const p = walk(u, 'king'); // 'king' | 'farmer' | 'elder' | 'mother' | 'boy'
// returns:
// { bob, lean, hipShift, hipTurn, chestTurn, headNod, headTurn,
//   armL: { fwd, out, bend, curl }, armR: { fwd, out, bend, curl },
//   footL: { z, y, pitch }, footR: { z, y, pitch }, stepLen }
```

- **Drop-in mapping to `claychar.js`:**
  - `R.body.position.x = p.hipShift`, `R.body.position.y = p.bob`
  - `R.body.rotation.set(p.lean, p.chestTurn, 0)` (zero rigid-block Z-tipping!)
  - `R.head.rotation.x += p.headNod`, `R.head.rotation.y += p.headTurn` (additive over shot gaze/acting)
  - `R.feet[0/1]` receive `footL/footR` (`z`, `y`, `pitch`), and `R.setArm('L'/'R', p.armL/p.armR)` when not holding a fixed prop.

---

## 3. Five Walk Styles (and How Long Robes Carry the Walk)

| Style | `stepLen` | `bobDown / Up` | `lean` | `hipShift` | Signature Feel |
|---|---|---|---|---|---|
| **`king`** (Rehoboam) | `0.72 m` | `1.4 / 1.2 cm` | `-0.015` (proud) | `1.4 cm` | Slow, chest-first, chin up (`headNodBase -0.03`), minimal hip shift, low restrained arm swing (`0.24`), head rock-steady. |
| **`farmer`** | `0.80 m` | `3.0 / 1.4 cm` | `+0.065` | `2.4 cm` | Heavy, tired drop onto each front foot, clear heel-strike (`-0.26`) and toe push (`+0.30`), loose weighted arms (`0.38`), deeper delayed head nod. |
| **`elder`** (with staff) | `0.58 m` | `2.2 / 1.0 cm` | `+0.135` (stoop) | `2.2 cm` | Short careful steps, low shuffling clearance (`2.6 cm`), right arm plants staff forward with the Left foot and braces steadily through stance (`armMode: 'staffR'`). |
| **`mother`** (with basket) | `0.68 m` | `1.8 / 1.4 cm` | `+0.025` | `3.0 cm` | Arms stay nearly still cradling the basket (`armSwing 0.05`, `bend 1.18`), so **the hips do the work** (`hipShift 3.0 cm`, `hipTurn 0.15`) while chest (`0.04`) and head stay calm and level. |
| **`boy`** (in a hurry) | `0.90 m` | `2.6 / 2.4 cm` | `+0.11` | `1.8 cm` | Longest stride, eager forward lean, springy Up lift, crisp push-off (`+0.36`), higher foot lift (`6.2 cm`), brisk bent-elbow pump (`0.56`). |

### Walking in Long Robes (when legs are hidden)
When a floor-length robe hides the shins and most of the feet (king, elder, mother):
1. **The Down→Up vertical rhythm (`bob`) + delayed `headNod`** is 60% of the read — even from behind (Shot 24), a clean 1.4–2.2 cm drop and steady crown reads as walking, never gliding.
2. **Shoulder counter-rotation (`chestTurn`)** without turning the head gives visible left-right shoulder alternation across the cloak/tunic.
3. **Hem push (`robe.geometry`):** push only the lower front hem vertices (`y < 0.48, z > 0`) forward proportionally to `max(0, foot.z)` so you see the knee/toe nudge the cloth slightly on each step, without the whole skirt swinging sideways like a bell.
4. **Prop cadence:** the elder's staff tip lifts 5–6 cm during swing and plants cleanly on `u = 0`; the mother's basket rides with `bob * 0.65` and zero tilt so it reads heavy and cared-for.

---

## 4. Small Life for the Groups (Shots 6, 24, 28)

### Shot 6 — The nation comes, full of hope (fixing "crowded" and "robotic")
In `87_walk_now.jpg`, the crowd looks crowded and robotic because everyone stands at uniform spacing in a flat wall, walking at the same speed and staring straight forward.
1. **Break the wall into 3 natural pockets (open two 1.2 m walking lanes):** Put the elder speaker + 1 neighbor slightly ahead in the clear front lane (`z + 0.9 m`), a mother-and-boy pair half a pace behind on the right with a visible gap of sunlit sand between them, and two farmers talking slightly behind on the left. Seeing ground between clusters immediately cures "crowded" without losing scale.
2. **Three distinct speeds & styles (`stepLen` + phase offset):** Mix `elder` (slowest, front-center), `farmer` (steady), `mother` (carrying basket, calm), and `boy` (faster, weaving half a step ahead then checking back over his shoulder for his mother). Nobody's feet hit Down on the same frame!
3. **Micro-glances instead of 20 blank stares:** One farmer glances sideways at the elder (`headTurn` +0.25 for 0.8 s, then back to the palace); the mother checks down at the boy (`nod +0.12`, `turn -0.20`), then lifts her eyes toward the palace steps with quiet hope.
4. **Already mid-stride at frame 0 (`running: true`):** Start every walker at a staggered phase (`0.08, 0.37, 0.64, 0.89`) so frame 1 already has one person in Down, one in Passing, and one pushing off.

### Shot 24 — Rehoboam walks out to the people
1. **Crown dead-level, shoulders working:** Use `king` style (`hipShift 1.4 cm`, `chestTurn 0.07`, `headTurn = -0.78 * chestTurn`, zero rigid-block Z-tipping). From behind, his cape and shoulders alternate with quiet weight while his crown stays locked straight onto the square.
2. **Crowd reaction ripple (front row only, 0.3 s stagger):** As he clears the doorway, two front-row citizens stop mid-shift and lift their chins (`nod: 0.04 → -0.06`, `look` up toward the top step) — left side reacts 0.25 s before right side so it feels organic, not synchronized.
3. **One late-comer settles:** Near the back-right of the square, a single farmer finishes his last half-step (`amt: 1 → 0`) and plants his staff right as the king reaches the top step — gives depth without stealing focus from the king.

### Shot 28 — They leave (calm, dignified, not beaten)
1. **Un-rushed parting into clear lanes (no stampede):** Front cluster turns calmly over ~0.6 s with small pivot steps (no spinning on a plate) and exits toward the open south gate and flanking side alleys, leaving a widening ribbon of empty sunlit sand around the yoke.
2. **One quiet backward glance:** Halfway toward the gate, a single man in the mid-ground pauses his shoulders for 0.4 s, looks back once over his left shoulder toward the palace steps (`headTurn +0.42`, `sad 0.30`, zero anger), then turns forward and keeps walking.
3. **Pair staying together:** The mother (basket steady) walks at `0.68 m` stride while the boy slows to match her pace instead of running — their shoulder proximity tells you the families are leaving *together*, with resolve rather than panic.
4. **Elder leaves last by half a beat:** The speaker/elder takes one beat longer to pick up his staff before turning away (`delay: 0.45 s`), letting the yoke sit alone in the center of the square as the gap opens.

---

## 5. Palace Guards (Shots 25–27 and 28–29)

Two spear guards flanking the palace doorway (`±2.2 m` outside the main portal pillars, recessed 0.4 m back into the shade so they **never** compete with Rehoboam's silhouette or block the doorway):
- **While the king speaks (`Shots 25–27`):**
  - **95% still.** Feet planted, spears vertical (butt resting cleanly on the stone step, right hand gripping shaft at chest height, left hand at side/belt).
  - **One tiny human beat in Shot 27 (the harsh "scorpions" line):** 0.25 s *after* the king's harsh peak, the **left guard's eyes flick briefly sideways** toward the crowd (`look: [0.35, -0.05]`, head completely still!) and his left fingers tighten once on his belt/spear — a 4-frame tell that even the king's own men felt how hard that landed.
- **While the people leave (`Shots 28–29`):**
  - **Shot 28 (overhead / wide):** Guards stay anchored at the portal posts like stone markers — their stillness makes the entire moving square read faster and emptier by contrast.
  - **Shot 29 (final wide / empty square):** As the last citizens clear the gate, the **right guard shifts weight once** from his back foot to his front foot (`hipShift 1.2 cm` over 0.6 s) and turns his chin `0.12 rad` toward the empty gate — just enough life to remind the viewer they are real people standing in the quiet after everyone left.
