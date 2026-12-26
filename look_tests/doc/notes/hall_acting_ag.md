# Hall Acting — Faces, Arms & Movement Order (`film_hall.js`: Shots 2, 12, 14, 18, 22, 23)

- **Branch:** `antigravity/doc`
- **Preview harness:** [`look_tests/doc/hall_acting_preview.html`](../hall_acting_preview.html) (exact `world/hall.js`, `kit/cast_rehoboam.js`, `kit/film_hall.js` cameras, held scroll & cups, zero edits to `kit/`).
- **Picture sheets:**
  - Group A — Kind, patient (`Shots 2, 12, 14`): [HALL_ACTING_KIND.png](img/HALL_ACTING_KIND.png)
  - Group B — Enjoying it (`Shots 18, 22, 23`): [HALL_ACTING_ENJOY.png](img/HALL_ACTING_ENJOY.png)

> **Key acting notes discovered while testing in the real cameras:**
> 1. **`squint` is what makes bearded characters actually smile and laugh.** Without raised lower eyelids (`squint: 0.30–0.82`), thick beards hide the mouth corners and even `smile: 1, open: 0.8` reads serious. Adding `squint` makes warmth (`0.28–0.44`) and laughter (`0.56–0.82`) read immediately in the eyes.
> 2. **Negative `twist` swings a bent forearm inward across the chest** (needed for `elder_tall`'s hand-on-heart in Shot 14 and `friend_broad` extending his cup toward Rehoboam in Shot 18).
> 3. **Held props stay closed:** `elder_tall.R` keeps `curl: 'grip'` (scroll), `elder_bent.R` keeps `curl: 1` (staff), and `friend_broad.L` / `friend_copy.L` keep `curl: 0.9` (cups).

---

## Group A — Kind, Patient (`Shots 2, 12, 14`)

### Shot 2 (`1.84s`, `1.6s`) — *"got the perfect answer,"* (`MS`)
- **What moves first:** **Hand finishes opening (`0.0–0.6s`) → eyes soften (`squint` up, `0.4–0.9s`) → mouth closes (`0.6–1.0s`) → head gives one calm, small nod (`0.8–1.5s`)** while `elder_round` shifts eyes from the tall elder back to the king and nods in quiet agreement.
- **Why it isn't stiff:** `elder_tall`'s left arm relaxes *downward and open* (`fwd: 0.78 → 0.52`, `bend: 1.05 → 0.80`) as he finishes speaking instead of holding a frozen gesture; `elder_round` has asymmetric hand heights so nobody mirrors.

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `elder_tall` | **START** | `{ fwd: 0.78, out: 0.24, twist: 0.15, bend: 1.05, wrist: 0.25, curl: 0.15 }` | `{ fwd: 0.42, out: 0.18, bend: 1.38, curl: 'grip' }` | `{ lid: 0.04, squint: 0.28, sad: 0.15, smile: 0.85, soft: 1, open: 0.28, look: [0.08, 0.02] }` | `{ nod: -0.02, tilt: 0.04, turn: 0.04 }` |
| `elder_tall` | **END** | `{ fwd: 0.52, out: 0.20, twist: 0.25, bend: 0.80, wrist: 0.35, curl: 0.06 }` | `{ fwd: 0.36, out: 0.16, bend: 1.42, curl: 'grip' }` | `{ lid: 0.08, squint: 0.40, sad: 0.18, smile: 1.0, soft: 1, open: 0.0, look: [0.04, 0.0] }` | `{ nod: 0.10, tilt: 0.06, turn: 0.02 }` |
| `elder_round` | **START** | `{ fwd: 0.36, out: 0.18, bend: 1.48, curl: 0.48 }` | `{ fwd: 0.26, out: 0.14, bend: 1.32, curl: 0.52 }` | `{ lid: 0.0, squint: 0.28, sad: 0.12, smile: 0.85, soft: 1, look: [-0.28, 0.02] }` | `{ turn: -0.10, nod: 0.0 }` |
| `elder_round` | **END** | *(hold)* | *(hold)* | `{ lid: 0.06, squint: 0.38, sad: 0.12, smile: 1.0, soft: 1, look: [0.05, 0.0] }` | `{ turn: 0.02, nod: 0.11 }` |
| `elder_bent` | **START** | `{ fwd: 0.18, out: 0.16, bend: 0.48, curl: 0.42 }` | `{ fwd: 0.72, out: 0.20, bend: 0.95, curl: 1 }` | `{ lid: 0.26, squint: 0.15, sad: 0.42, smile: 0.6, soft: 1, look: [0.10, 0.0] }` | `{ nod: -0.12, tilt: -0.04 }` |
| `elder_bent` | **END** | *(hold)* | *(hold)* | `{ lid: 0.28, squint: 0.24, sad: 0.36, smile: 0.8, soft: 1, look: [0.05, 0.0] }` | `{ nod: -0.04, tilt: -0.02 }` |

---

### Shot 12 (`22.64s`, `2.4s`) — *"and the old men who had worked for him were still around."* (`MS`)
- **What moves first:** **Eyes rise first (`0.0–0.8s`, from downcast toward the empty steps up to meet the new king) → lids open & soften (`0.4–1.4s`) → heads lift slowly (`0.7–1.9s`) → `elder_tall`'s scroll hand settles a fraction higher (`1.2–2.2s`).**
- **Why it isn't stiff:** Drops `elder_tall`'s free `L` arm gently to his side (`fwd: 0.08`, no symmetric box-carrying pose) while `R` holds the scroll calmly; slow staggered eye-then-head lift across all three elders reads as quiet patience and weight.

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `elder_tall` | **START** | `{ fwd: 0.08, out: 0.14, bend: 0.38, curl: 0.35 }` | `{ fwd: 0.42, out: 0.16, bend: 1.42, curl: 'grip' }` | `{ lid: 0.20, squint: 0.12, sad: 0.48, smile: 0.50, soft: 1, look: [-0.08, -0.18] }` | `{ nod: 0.18, tilt: 0.02 }` |
| `elder_tall` | **END** | `{ fwd: 0.14, out: 0.15, bend: 0.48, curl: 0.32 }` | `{ fwd: 0.48, out: 0.16, bend: 1.36, curl: 'grip' }` | `{ lid: 0.06, squint: 0.30, sad: 0.28, smile: 0.88, soft: 1, look: [0.02, 0.02] }` | `{ nod: 0.01, tilt: 0.05 }` |
| `elder_round` | **START** | `{ fwd: 0.38, out: 0.20, bend: 1.52, curl: 0.50 }` | `{ fwd: 0.28, out: 0.18, bend: 1.38, curl: 0.50 }` | `{ lid: 0.06, squint: 0.15, sad: 0.36, smile: 0.65, soft: 1, look: [-0.15, -0.10] }` | `{ turn: -0.08, nod: 0.10 }` |
| `elder_round` | **END** | *(hold)* | *(hold)* | `{ lid: -0.02, squint: 0.34, sad: 0.22, smile: 0.92, soft: 1, look: [0.0, 0.02] }` | `{ turn: 0.02, nod: 0.0 }` |
| `elder_bent` | **START** | `{ fwd: 0.14, out: 0.16, bend: 0.42, curl: 0.45 }` | `{ fwd: 0.74, out: 0.20, bend: 0.96, curl: 1 }` | `{ lid: 0.34, squint: 0.10, sad: 0.58, smile: 0.40, soft: 1, look: [0.0, -0.14] }` | `{ nod: -0.18, tilt: -0.05 }` |
| `elder_bent` | **END** | *(hold)* | *(hold)* | `{ lid: 0.24, squint: 0.22, sad: 0.44, smile: 0.70, soft: 1, look: [0.06, 0.02] }` | `{ nod: -0.08, tilt: -0.02 }` |

---

### Shot 14 (`28.94s`, `1.6s`) — *"speak good words to these people"* (`CU`)
- **What moves first:** **Eyes warm (`squint: 0.26 → 0.44`, `0.0–0.5s`) → head tilts earnestly (`tilt: 0.03 → 0.09`, `0.2–0.9s`) → left hand sweeps smoothly inward onto his heart (`twist: -0.32 → -0.68`, `bend: 1.32 → 1.68`, `0.3–1.3s`)** as he speaks *"good words"*.
- **Why it isn't stiff:** `bend: 1.68, twist: -0.68` seats his palm cleanly on his chest *just below* his white beard tip (zero beard-cuff clipping) while his head lifts slightly (`nod: 0.05 → -0.02`) on the warm appeal.

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `elder_tall` | **START** | `{ fwd: 0.45, out: 0.10, twist: -0.32, bend: 1.32, wrist: -0.10, curl: 0.22 }` | `{ fwd: 0.24, out: 0.20, bend: 0.82, curl: 'grip' }` | `{ lid: 0.06, squint: 0.26, sad: 0.22, smile: 0.85, soft: 1, open: 0.18, look: [0.04, 0.02] }` | `{ tilt: 0.03, nod: 0.05 }` |
| `elder_tall` | **END** | `{ fwd: 0.56, out: 0.04, twist: -0.68, bend: 1.68, wrist: -0.10, curl: 0.15 }` | `{ fwd: 0.20, out: 0.22, bend: 0.72, curl: 'grip' }` | `{ lid: 0.02, squint: 0.44, sad: 0.18, smile: 1.0, soft: 1, open: 0.34, look: [0.0, 0.02] }` | `{ tilt: 0.09, nod: -0.02 }` |

---

## Group B — Enjoying It (`Shots 18, 22, 23`)

### Shot 18 (`35.44s`, `2.0s`) — *"and he changed the question."* (`MS`)
- **What moves first:** **`friend_broad` grins & pushes his cup (`L`) inward toward Rehoboam (`0.0–0.8s`) → Rehoboam's eyes dart to the cup then up to his friend (`0.2–0.7s`) → Rehoboam's eyes crinkle (`squint: 0.0 → 0.56`) into his FIRST real smile (`0.6–1.3s`) → Rehoboam's right hand (`R`) reaches out to meet the cup (`0.8–1.8s`)**, while `friend_copy` mirrors the smile and lifts his own cup.
- **Why it isn't stiff:** Clear cause-and-effect chain (friend offers → king's eyes react → king smiles → king's hand rises) instead of everyone moving on frame 1; `friend_sly` stays cool and folded behind them with a rising brow (`browL: 0.65 → 0.85`).

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `walk` (king) | **START** | `{ fwd: 0.36, out: 0.14, bend: 1.42, curl: 0.48 }` | `{ fwd: 0.14, out: 0.18, bend: 0.42, curl: 0.42 }` | `{ lid: 0.22, squint: 0.0, smile: 0.10, soft: 0.6, look: [0.42, -0.06] }` | `{ turn: 0.12, nod: 0.04 }` |
| `walk` (king) | **END** | `{ fwd: 0.24, out: 0.16, bend: 1.12, curl: 0.40 }` | `{ fwd: 0.82, out: 0.18, twist: 0.22, bend: 0.92, curl: 0.28 }` | `{ lid: 0.0, squint: 0.56, smile: 1.0, raise: 0.42, soft: 1.0, open: 0.22, look: [0.22, 0.02] }` | `{ turn: 0.24, tilt: -0.06, nod: -0.04 }` |
| `friend_broad` | **START** | `{ fwd: 0.75, out: 0.24, twist: -0.22, bend: 1.15, curl: 0.9 }` | `{ fwd: 0.15, out: 0.26, bend: 0.55, curl: 0.45 }` | `{ lid: -0.04, squint: 0.45, smile: 1.0, raise: 0.55, soft: 0.7, open: 0.35, look: [-0.28, 0.0] }` | `{ turn: -0.16, tilt: -0.05 }` |
| `friend_broad` | **END** | `{ fwd: 0.88, out: 0.14, twist: -0.52, bend: 0.85, curl: 0.9 }` | `{ fwd: 0.38, out: 0.36, bend: 0.85, curl: 0.22 }` | `{ lid: -0.06, squint: 0.66, smile: 1.0, raise: 0.75, soft: 0.6, open: 0.65, look: [-0.20, 0.02] }` | `{ turn: -0.24, tilt: -0.08, nod: -0.06 }` |
| `friend_copy` | **START** | `{ fwd: 0.58, out: 0.30, bend: 1.32, curl: 0.9 }` | `{ fwd: 0.12, out: 0.22, bend: 0.42, curl: 0.40 }` | `{ lid: -0.06, squint: 0.35, smile: 0.85, raise: 0.65, soft: 1, look: [0.35, 0.0] }` | `{ turn: 0.16, tilt: 0.04 }` |
| `friend_copy` | **END** | `{ fwd: 0.92, out: 0.32, bend: 1.15, curl: 0.9 }` | `{ fwd: 0.28, out: 0.26, bend: 0.75, curl: 0.32 }` | `{ lid: -0.08, squint: 0.58, smile: 1.0, raise: 0.85, soft: 1, open: 0.32, look: [0.28, 0.02] }` | `{ turn: 0.22, tilt: 0.07, nod: -0.06 }` |
| `friend_sly` | **START** | `{ fwd: 0.48, out: 0.10, bend: 1.95, curl: 0.50 }` | `{ fwd: 0.28, out: 0.12, bend: 1.32, curl: 0.50 }` | `{ lid: 0.36, squint: 0.25, smile: 0.80, browL: 0.65, look: [-0.15, 0.0] }` | `{ tilt: 0.08, turn: 0.12 }` |
| `friend_sly` | **END** | *(hold)* | *(hold)* | `{ lid: 0.30, squint: 0.42, smile: 1.0, browL: 0.85, look: [0.05, 0.02] }` | `{ tilt: 0.14, turn: 0.04, nod: 0.06 }` |

---

### Shot 22 (`44.86s`, `1.7s`) — *"They said, tell them you'll be"* (`CU`)
- **What moves first:** **Brows & laughing eyes spark (`raise: 0.60 → 0.88`, `squint: 0.48 → 0.78`, `0.0–0.5s`) → head cocks back & tilts in (`nod: 0.04 → -0.12`, `tilt: -0.04 → -0.12`, `0.2–0.9s`) → gold cup hoists visibly into the CU frame (`fwd: 1.45 → 1.82`, `0.3–1.2s`)** while his grin widens (`open: 0.50 → 0.85`).
- **Why it isn't stiff:** `twist: -0.16, out: 0.14` brings the gold cup clearly inside the tight CU frame without overlapping Rehoboam's face on the left edge; the heavy `squint: 0.78` makes him unmistakably *relishing* his own bad advice.

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `friend_broad` | **START** | `{ fwd: 1.45, out: 0.18, twist: -0.15, bend: 1.15, curl: 0.9 }` | `{ fwd: 0.28, out: 0.26, bend: 0.72, curl: 0.55 }` | `{ lid: -0.04, squint: 0.48, smile: 1.0, raise: 0.60, soft: 0.6, open: 0.50, look: [-0.18, 0.02] }` | `{ tilt: -0.04, turn: -0.10, nod: 0.04 }` |
| `friend_broad` | **END** | `{ fwd: 1.82, out: 0.14, twist: -0.16, bend: 1.02, curl: 0.9 }` | `{ fwd: 0.56, out: 0.34, bend: 1.08, curl: 0.72 }` | `{ lid: -0.08, squint: 0.78, smile: 1.0, raise: 0.88, soft: 0.6, open: 0.85, look: [-0.08, 0.04] }` | `{ tilt: -0.12, turn: -0.04, nod: -0.12 }` |

---

### Shot 23 (`46.60s`, `1.7s`) — *"worse than your father."* (`MS`)
- **What moves first:** **Heads tip back laughing (`nod: -0.04..-0.06 → -0.14..-0.18`, `0.0–0.6s`, staggered by `0.12s`: `friend_broad` → `walk` → `friend_copy` → `friend_sly`) → eyes crinkle tight (`squint: 0.75–0.82`) → cups & Rehoboam's right arm fly up to staggered heights (`0.2–1.2s`). Meanwhile, all 3 old men in the background do ZERO movement (100% still contrast).**
- **Why it isn't stiff:** Staggering the 4 foreground reactions by `0.12s` and giving each character their own energy (`broad` boisterous, `walk` open-armed, `copy` matching `walk`, `sly` cool half-lidded smirk) against the completely frozen elders behind them makes the shot pop.

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `walk` (king) | **START** | `{ fwd: 0.40, out: 0.20, bend: 1.35, curl: 0.45 }` | `{ fwd: 0.25, out: 0.26, bend: 0.68, curl: 0.35 }` | `{ lid: 0.0, squint: 0.48, smile: 1.0, raise: 0.52, open: 0.45 }` | `{ nod: -0.04, tilt: 0.03 }` |
| `walk` (king) | **END** | `{ fwd: 0.52, out: 0.26, bend: 1.48, curl: 0.52 }` | `{ fwd: 0.85, out: 0.56, bend: 0.78, curl: 0.18 }` | `{ lid: -0.06, squint: 0.76, smile: 1.0, raise: 0.80, open: 0.78 }` | `{ nod: -0.15, tilt: 0.08 }` |
| `friend_broad` | **START** | `{ fwd: 1.18, out: 0.28, bend: 1.02, curl: 0.9 }` | `{ fwd: 0.20, out: 0.24, bend: 0.55, curl: 0.50 }` | `{ lid: -0.04, squint: 0.55, smile: 1.0, raise: 0.70, open: 0.58 }` | `{ nod: -0.06, tilt: -0.06 }` |
| `friend_broad` | **END** | `{ fwd: 1.65, out: 0.35, twist: 0.10, bend: 0.85, curl: 0.9 }` | `{ fwd: 0.35, out: 0.42, bend: 1.25, curl: 0.65 }` | `{ lid: -0.10, squint: 0.82, smile: 1.0, raise: 0.95, open: 0.90 }` | `{ nod: -0.18, tilt: -0.12 }` |
| `friend_copy` | **START** | `{ fwd: 1.05, out: 0.34, bend: 1.10, curl: 0.9 }` | `{ fwd: 0.18, out: 0.24, bend: 0.50, curl: 0.38 }` | `{ lid: -0.04, squint: 0.50, smile: 1.0, raise: 0.75, open: 0.42 }` | `{ nod: -0.04, tilt: 0.05 }` |
| `friend_copy` | **END** | `{ fwd: 1.75, out: 0.30, bend: 0.72, curl: 0.9 }` | `{ fwd: 0.48, out: 0.40, bend: 0.75, curl: 0.20 }` | `{ lid: -0.10, squint: 0.75, smile: 1.0, raise: 0.95, open: 0.74 }` | `{ nod: -0.14, tilt: 0.10 }` |
| `friend_sly` | **START** | `{ fwd: 0.48, out: 0.10, bend: 1.95, curl: 0.50 }` | `{ fwd: 0.28, out: 0.12, bend: 1.32, curl: 0.50 }` | `{ lid: 0.32, squint: 0.32, smile: 1.0, browL: 0.80, open: 0.12 }` | `{ tilt: 0.10, turn: -0.05 }` |
| `friend_sly` | **END** | *(hold)* | *(hold)* | `{ lid: 0.26, squint: 0.48, smile: 1.0, browL: 0.90, open: 0.32 }` | `{ tilt: 0.14, nod: -0.08, turn: -0.02 }` |
| `elder_tall` | **STILL** | `{ fwd: 0.12, out: 0.14, bend: 0.45, curl: 0.40 }` | `{ fwd: 0.42, out: 0.16, bend: 1.40, curl: 'grip' }` | `{ lid: 0.22, squint: 0, sad: 0.85, soft: 1, open: 0 }` | `{ nod: 0.12 }` |
| `elder_round` | **STILL** | `{ fwd: 0.38, out: 0.18, bend: 1.50, curl: 0.50 }` | `{ fwd: 0.32, out: 0.18, bend: 1.44, curl: 0.50 }` | `{ lid: 0.14, squint: 0, sad: 0.90, soft: 1, open: 0 }` | `{ nod: 0.10 }` |
| `elder_bent` | **STILL** | `{ fwd: 0.16, out: 0.16, bend: 0.45, curl: 0.45 }` | `{ fwd: 0.72, out: 0.20, bend: 0.96, curl: 1 }` | `{ lid: 0.32, squint: 0, sad: 0.85, soft: 1, open: 0 }` | `{ nod: -0.08 }` |
