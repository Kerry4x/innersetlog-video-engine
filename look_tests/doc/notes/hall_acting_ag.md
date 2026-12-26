# Hall Acting v2 — Faces, Arms & Movement Order (`film_hall.js`: Shots 2, 12, 14, 18, 22, 23)

- **Branch:** `antigravity/doc` (updated after `acc05fa` — `joy` moustache-only lift, `squint <= 0.2` everywhere, calm **smug** instead of laughing in `18, 22, 23`)
- **Preview harness:** [`look_tests/doc/hall_acting_preview.html`](../hall_acting_preview.html) (exact `world/hall.js`, `kit/cast_rehoboam.js`, `kit/film_hall.js` cameras, held scroll & cups, zero edits to `kit/`).
- **Picture sheets:**
  - Group A — Kind, patient (`Shots 2, 12, 14`): [HALL_ACTING_KIND.png](img/HALL_ACTING_KIND.png)
  - Group B (v2) — Smug / enjoying it (`Shots 18, 22, 23`, `joy` + `squint <= 0.2`): [HALL_ACTING_SMUG.png](img/HALL_ACTING_SMUG.png)

> **Rules applied across the entire table (per Kerry & Claude's `acc05fa` feedback):**
> 1. **`squint <= 0.2` everywhere** (old men included) — never rolls the lower lid up into swollen double bags.
> 2. **`joy: 0..1` (moustache-only lift)** with `sad: 0` whenever `joy > 0`.
> 3. **Kindness (`Shots 2, 12, 14`)** comes from **soft brows (`raise`), head tilt, and hands**, not from the lids (`joy: 0.20–0.42` in `2` & `14`; `12` stays quiet at `joy: 0`).
> 4. **Smug enjoyment (`Shots 18, 22, 23`)** replaces open-mouth laughter: small smile (`joy: 0.45 → 0.95`), **one brow up (`browL: 0.55–0.90`)**, **chin a little up (`nod: -0.05..-0.09`, nobody throws their head back)**, calm confident bodies. In Shot 18, **the king relaxes and nods** (`nod: 0.04 → 0.09`, `joy: 0 → 0.58`) because he finally hears what he wanted to hear. Movement order and the **100% still elders** in Shot 23 stay.

---

## Group A — Kind, Patient (`Shots 2, 12, 14`)

### Shot 2 (`1.84s`, `1.6s`) — *"got the perfect answer,"* (`MS`)
- **What moves first:** **Hand finishes opening (`0.0–0.6s`) → brows soften & warm (`raise`, `joy: 0.28 → 0.40`, `0.3–0.9s`) → mouth closes (`0.6–1.0s`) → head gives one calm, small nod (`0.8–1.5s`)** while `elder_round` shifts eyes from the tall elder back to the king and nods quietly.

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `elder_tall` | **START** | `{ fwd: 0.78, out: 0.24, twist: 0.15, bend: 1.05, wrist: 0.25, curl: 0.15 }` | `{ fwd: 0.42, out: 0.18, bend: 1.38, curl: 'grip' }` | `{ lid: 0.04, squint: 0.10, sad: 0, joy: 0.28, raise: 0.25, soft: 1, open: 0.22, look: [0.08, 0.02] }` | `{ nod: -0.02, tilt: 0.05, turn: 0.04 }` |
| `elder_tall` | **END** | `{ fwd: 0.52, out: 0.20, twist: 0.25, bend: 0.80, wrist: 0.35, curl: 0.06 }` | `{ fwd: 0.36, out: 0.16, bend: 1.42, curl: 'grip' }` | `{ lid: 0.08, squint: 0.15, sad: 0, joy: 0.40, raise: 0.32, soft: 1, open: 0.0, look: [0.04, 0.0] }` | `{ nod: 0.10, tilt: 0.08, turn: 0.02 }` |
| `elder_round` | **START** | `{ fwd: 0.36, out: 0.18, bend: 1.48, curl: 0.48 }` | `{ fwd: 0.26, out: 0.14, bend: 1.32, curl: 0.52 }` | `{ lid: 0.02, squint: 0.12, sad: 0, joy: 0.30, raise: 0.28, soft: 1, look: [-0.28, 0.02] }` | `{ turn: -0.10, nod: 0.0 }` |
| `elder_round` | **END** | *(hold)* | *(hold)* | `{ lid: 0.06, squint: 0.15, sad: 0, joy: 0.40, raise: 0.32, soft: 1, look: [0.05, 0.0] }` | `{ turn: 0.02, nod: 0.11 }` |
| `elder_bent` | **START** | `{ fwd: 0.18, out: 0.16, bend: 0.48, curl: 0.42 }` | `{ fwd: 0.72, out: 0.20, bend: 0.95, curl: 1 }` | `{ lid: 0.22, squint: 0.08, sad: 0, joy: 0.20, raise: 0.15, soft: 1, look: [0.10, 0.0] }` | `{ nod: -0.12, tilt: -0.04 }` |
| `elder_bent` | **END** | *(hold)* | *(hold)* | `{ lid: 0.24, squint: 0.10, sad: 0, joy: 0.30, raise: 0.20, soft: 1, look: [0.05, 0.0] }` | `{ nod: -0.04, tilt: -0.02 }` |

---

### Shot 12 (`22.64s`, `2.4s`) — *"and the old men who had worked for him were still around."* (`MS`)
- **What moves first:** **Eyes rise first (`0.0–0.8s`, from downcast toward the empty steps up to meet the new king) → brows soften gently (`0.4–1.4s`, stays quiet at `joy: 0`) → heads lift slowly (`0.7–1.9s`) → `elder_tall`'s scroll hand settles a fraction higher (`1.2–2.2s`).**

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `elder_tall` | **START** | `{ fwd: 0.08, out: 0.14, bend: 0.38, curl: 0.35 }` | `{ fwd: 0.42, out: 0.16, bend: 1.42, curl: 'grip' }` | `{ lid: 0.18, squint: 0.05, sad: 0.42, joy: 0, soft: 1, look: [-0.08, -0.18] }` | `{ nod: 0.18, tilt: 0.02 }` |
| `elder_tall` | **END** | `{ fwd: 0.14, out: 0.15, bend: 0.48, curl: 0.32 }` | `{ fwd: 0.48, out: 0.16, bend: 1.36, curl: 'grip' }` | `{ lid: 0.06, squint: 0.10, sad: 0.24, joy: 0, raise: 0.18, soft: 1, look: [0.02, 0.02] }` | `{ nod: 0.01, tilt: 0.06 }` |
| `elder_round` | **START** | `{ fwd: 0.38, out: 0.20, bend: 1.52, curl: 0.50 }` | `{ fwd: 0.28, out: 0.18, bend: 1.38, curl: 0.50 }` | `{ lid: 0.06, squint: 0.05, sad: 0.34, joy: 0, soft: 1, look: [-0.15, -0.10] }` | `{ turn: -0.08, nod: 0.10 }` |
| `elder_round` | **END** | *(hold)* | *(hold)* | `{ lid: 0.0, squint: 0.10, sad: 0.20, joy: 0, raise: 0.22, soft: 1, look: [0.0, 0.02] }` | `{ turn: 0.02, nod: 0.0 }` |
| `elder_bent` | **START** | `{ fwd: 0.14, out: 0.16, bend: 0.42, curl: 0.45 }` | `{ fwd: 0.74, out: 0.20, bend: 0.96, curl: 1 }` | `{ lid: 0.30, squint: 0.05, sad: 0.52, joy: 0, soft: 1, look: [0.0, -0.14] }` | `{ nod: -0.18, tilt: -0.05 }` |
| `elder_bent` | **END** | *(hold)* | *(hold)* | `{ lid: 0.22, squint: 0.08, sad: 0.38, joy: 0, raise: 0.12, soft: 1, look: [0.06, 0.02] }` | `{ nod: -0.08, tilt: -0.02 }` |

---

### Shot 14 (`28.94s`, `1.6s`) — *"speak good words to these people"* (`CU`)
- **What moves first:** **Brows warm & lift (`raise: 0.28 → 0.38`, `joy: 0.28 → 0.42`, `0.0–0.5s`) → head tilts earnestly (`tilt: 0.04 → 0.10`, `0.2–0.9s`) → left hand sweeps smoothly inward onto his heart (`twist: -0.32 → -0.68`, `bend: 1.32 → 1.68`, `0.3–1.3s`)** just below his white beard tip.

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `elder_tall` | **START** | `{ fwd: 0.45, out: 0.10, twist: -0.32, bend: 1.32, wrist: -0.10, curl: 0.22 }` | `{ fwd: 0.24, out: 0.20, bend: 0.82, curl: 'grip' }` | `{ lid: 0.06, squint: 0.10, sad: 0, joy: 0.28, raise: 0.28, soft: 1, open: 0.16, look: [0.04, 0.02] }` | `{ tilt: 0.04, nod: 0.05 }` |
| `elder_tall` | **END** | `{ fwd: 0.56, out: 0.04, twist: -0.68, bend: 1.68, wrist: -0.10, curl: 0.15 }` | `{ fwd: 0.20, out: 0.22, bend: 0.72, curl: 'grip' }` | `{ lid: 0.04, squint: 0.16, sad: 0, joy: 0.42, raise: 0.38, soft: 1, open: 0.26, look: [0.0, 0.02] }` | `{ tilt: 0.10, nod: -0.02 }` |

---

## Group B — Smug / Enjoying It (`Shots 18, 22, 23`)

### Shot 18 (`35.44s`, `2.0s`) — *"and he changed the question."* (`MS`)
- **What moves first:** **`friend_broad` offers his cup (`L`) with a small smug smile & one brow up (`0.0–0.8s`) → Rehoboam's eyes glance to the cup then up to his friend (`0.2–0.7s`) → Rehoboam relaxes (`lid: 0.22 → 0.10`, `joy: 0 → 0.58`) and gives a satisfied nod (`nod: 0.04 → 0.09`, `0.6–1.4s`) → his right hand (`R`) rises calmly to take the cup (`0.8–1.8s`).**

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `walk` (king) | **START** | `{ fwd: 0.36, out: 0.14, bend: 1.42, curl: 0.48 }` | `{ fwd: 0.14, out: 0.18, bend: 0.42, curl: 0.42 }` | `{ lid: 0.22, squint: 0.0, sad: 0, joy: 0.0, soft: 0.6, look: [0.42, -0.06] }` | `{ turn: 0.12, nod: 0.04 }` |
| `walk` (king) | **END** | `{ fwd: 0.20, out: 0.15, bend: 0.88, curl: 0.38 }` | `{ fwd: 0.78, out: 0.18, twist: 0.20, bend: 0.92, curl: 0.28 }` | `{ lid: 0.10, squint: 0.14, sad: 0, joy: 0.58, browL: 0.25, soft: 0.8, look: [0.20, 0.02] }` | `{ turn: 0.22, tilt: -0.04, nod: 0.09 }` |
| `friend_broad` | **START** | `{ fwd: 0.72, out: 0.22, twist: -0.22, bend: 1.15, curl: 0.9 }` | `{ fwd: 0.14, out: 0.24, bend: 0.52, curl: 0.45 }` | `{ lid: 0.06, squint: 0.12, sad: 0, joy: 0.45, browL: 0.45, soft: 0.5, look: [-0.28, 0.0] }` | `{ turn: -0.16, tilt: -0.04, nod: -0.02 }` |
| `friend_broad` | **END** | `{ fwd: 0.88, out: 0.14, twist: -0.52, bend: 0.85, curl: 0.9 }` | `{ fwd: 0.28, out: 0.30, bend: 0.72, curl: 0.30 }` | `{ lid: 0.10, squint: 0.16, sad: 0, joy: 0.75, browL: 0.65, soft: 0.5, look: [-0.18, 0.02] }` | `{ turn: -0.22, tilt: -0.06, nod: -0.06 }` |
| `friend_copy` | **START** | `{ fwd: 0.56, out: 0.28, bend: 1.32, curl: 0.9 }` | `{ fwd: 0.12, out: 0.20, bend: 0.42, curl: 0.40 }` | `{ lid: 0.04, squint: 0.10, sad: 0, joy: 0.40, browL: 0.35, soft: 0.7, look: [0.35, 0.0] }` | `{ turn: 0.16, tilt: 0.03, nod: -0.02 }` |
| `friend_copy` | **END** | `{ fwd: 0.76, out: 0.30, bend: 1.22, curl: 0.9 }` | `{ fwd: 0.22, out: 0.22, bend: 0.62, curl: 0.35 }` | `{ lid: 0.08, squint: 0.14, sad: 0, joy: 0.70, browL: 0.55, soft: 0.7, look: [0.26, 0.02] }` | `{ turn: 0.20, tilt: 0.05, nod: -0.05 }` |
| `friend_sly` | **START** | `{ fwd: 0.48, out: 0.10, bend: 1.95, curl: 0.50 }` | `{ fwd: 0.28, out: 0.12, bend: 1.32, curl: 0.50 }` | `{ lid: 0.34, squint: 0.10, sad: 0, joy: 0.45, smile: 0.85, browL: 0.65, look: [-0.15, 0.0] }` | `{ tilt: 0.08, turn: 0.12 }` |
| `friend_sly` | **END** | *(hold)* | *(hold)* | `{ lid: 0.30, squint: 0.16, sad: 0, joy: 0.75, smile: 1.0, browL: 0.85, look: [0.05, 0.02] }` | `{ tilt: 0.12, turn: 0.04, nod: -0.05 }` |

---

### Shot 22 (`44.86s`, `1.7s`) — *"They said, tell them you'll be"* (`CU`)
- **What moves first:** **One brow lifts & moustache curls into a smug smile (`browL: 0.50 → 0.82`, `joy: 0.50 → 0.90`, `0.0–0.5s`) → chin lifts slightly & head tilts (`nod: -0.02 → -0.08`, `tilt: -0.04 → -0.09`, `0.2–0.9s`, never thrown back) → gold cup rises calmly into the CU frame (`fwd: 1.38 → 1.78`, `0.3–1.2s`).**

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `friend_broad` | **START** | `{ fwd: 1.38, out: 0.18, twist: -0.14, bend: 1.15, curl: 0.9 }` | `{ fwd: 0.22, out: 0.24, bend: 0.65, curl: 0.48 }` | `{ lid: 0.08, squint: 0.12, sad: 0, joy: 0.50, browL: 0.50, soft: 0.4, look: [-0.18, 0.02] }` | `{ tilt: -0.04, turn: -0.10, nod: -0.02 }` |
| `friend_broad` | **END** | `{ fwd: 1.78, out: 0.14, twist: -0.16, bend: 1.04, curl: 0.9 }` | `{ fwd: 0.34, out: 0.28, bend: 0.85, curl: 0.45 }` | `{ lid: 0.14, squint: 0.18, sad: 0, joy: 0.90, browL: 0.82, soft: 0.4, look: [-0.06, 0.03] }` | `{ tilt: -0.09, turn: -0.04, nod: -0.08 }` |

---

### Shot 23 (`46.60s`, `1.7s`) — *"worse than your father."* (`MS`)
- **What moves first:** **Eyes & single lifted brows lock in (`browL: 0.65–0.90`, `joy: 0.80–0.95`, staggered by `0.12s`: `friend_broad` → `walk` → `friend_copy` → `friend_sly`, `0.0–0.6s`) → chins lift slightly (`nod: -0.06..-0.09`, calm confident bodies, nobody throws their head back) → cups lift to staggered toast heights (`0.3–1.2s`). Meanwhile, all 3 old men in the background do ZERO movement (100% still contrast).**

| Character | Phase | `pose.L` | `pose.R` | `f` (face) | `h` (head) |
|---|---|---|---|---|---|
| `walk` (king) | **START** | `{ fwd: 0.36, out: 0.18, bend: 1.35, curl: 0.45 }` | `{ fwd: 0.20, out: 0.22, bend: 0.58, curl: 0.38 }` | `{ lid: 0.12, squint: 0.10, sad: 0, joy: 0.45, browL: 0.35 }` | `{ nod: -0.02, tilt: 0.02 }` |
| `walk` (king) | **END** | `{ fwd: 0.42, out: 0.20, bend: 1.42, curl: 0.45 }` | `{ fwd: 0.48, out: 0.34, bend: 0.78, curl: 0.24 }` | `{ lid: 0.16, squint: 0.16, sad: 0, joy: 0.80, browL: 0.65 }` | `{ nod: -0.07, tilt: 0.05 }` |
| `friend_broad` | **START** | `{ fwd: 1.12, out: 0.26, bend: 1.05, curl: 0.9 }` | `{ fwd: 0.18, out: 0.22, bend: 0.52, curl: 0.48 }` | `{ lid: 0.10, squint: 0.12, sad: 0, joy: 0.60, browL: 0.55 }` | `{ nod: -0.03, tilt: -0.05 }` |
| `friend_broad` | **END** | `{ fwd: 1.52, out: 0.30, twist: 0.08, bend: 0.90, curl: 0.9 }` | `{ fwd: 0.24, out: 0.28, bend: 0.88, curl: 0.48 }` | `{ lid: 0.16, squint: 0.18, sad: 0, joy: 0.95, browL: 0.85 }` | `{ nod: -0.09, tilt: -0.08 }` |
| `friend_copy` | **START** | `{ fwd: 0.95, out: 0.30, bend: 1.15, curl: 0.9 }` | `{ fwd: 0.16, out: 0.22, bend: 0.48, curl: 0.38 }` | `{ lid: 0.08, squint: 0.10, sad: 0, joy: 0.55, browL: 0.45 }` | `{ nod: -0.02, tilt: 0.04 }` |
| `friend_copy` | **END** | `{ fwd: 1.38, out: 0.28, bend: 0.95, curl: 0.9 }` | `{ fwd: 0.30, out: 0.26, bend: 0.68, curl: 0.30 }` | `{ lid: 0.14, squint: 0.16, sad: 0, joy: 0.85, browL: 0.72 }` | `{ nod: -0.07, tilt: 0.06 }` |
| `friend_sly` | **START** | `{ fwd: 0.48, out: 0.10, bend: 1.95, curl: 0.50 }` | `{ fwd: 0.28, out: 0.12, bend: 1.32, curl: 0.50 }` | `{ lid: 0.32, squint: 0.12, sad: 0, joy: 0.55, smile: 0.90, browL: 0.75 }` | `{ tilt: 0.09, turn: -0.05 }` |
| `friend_sly` | **END** | *(hold)* | *(hold)* | `{ lid: 0.28, squint: 0.18, sad: 0, joy: 0.85, smile: 1.0, browL: 0.90 }` | `{ tilt: 0.12, nod: -0.06, turn: -0.02 }` |
| `elder_tall` | **STILL** | `{ fwd: 0.12, out: 0.14, bend: 0.45, curl: 0.40 }` | `{ fwd: 0.42, out: 0.16, bend: 1.40, curl: 'grip' }` | `{ lid: 0.22, squint: 0, sad: 0.85, joy: 0, soft: 1, open: 0 }` | `{ nod: 0.12 }` |
| `elder_round` | **STILL** | `{ fwd: 0.38, out: 0.18, bend: 1.50, curl: 0.50 }` | `{ fwd: 0.32, out: 0.18, bend: 1.44, curl: 0.50 }` | `{ lid: 0.14, squint: 0, sad: 0.90, joy: 0, soft: 1, open: 0 }` | `{ nod: 0.10 }` |
| `elder_bent` | **STILL** | `{ fwd: 0.16, out: 0.16, bend: 0.45, curl: 0.45 }` | `{ fwd: 0.72, out: 0.20, bend: 0.96, curl: 1 }` | `{ lid: 0.32, squint: 0, sad: 0.85, joy: 0, soft: 1, open: 0 }` | `{ nod: -0.08 }` |
