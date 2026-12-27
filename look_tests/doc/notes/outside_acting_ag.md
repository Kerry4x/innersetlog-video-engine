# Outside Acting — Faces, Timed Arm Keys & Movement Order (`film_shechem.js`: Shots 7, 9, 10, 25, 26, 27, 30)

- **Branch:** `antigravity/doc` (built on `main` `5e4a6ea`, following `L127`, `kit/film_friends.js`, and `kit/move_people.js`)
- **Preview harness:** [`look_tests/doc/outside_acting_preview.html`](../outside_acting_preview.html) (exact `world/outside_palace.js`, `kit/cast_rehoboam.js`, `kit/film_shechem.js` cameras, zero edits to `kit/`).
- **Picture sheet (`Shots 7, 25, 27` — START, widest moment, END):** [OUTSIDE_ACTING_7_25_27.png](img/OUTSIDE_ACTING_7_25_27.png)

> **Rules applied across all 7 shots (`L127` + Kerry's feedback):**
> 1. **Arms come back:** Every arm that gestures uses timed `arms: { who: { L/R: [[second, pose], ...] } }` keys tied to `production/rehoboam/voice_words.json` — goes out on the word that needs it, holds a short beat, and returns toward rest within ~1 second.
> 2. **Gesture wide, face close:** Shot `25` (MS) sweeps the king's arms wide on *"chastised you with whips"* and lowers them before the cut; Shot `26` (CU) keeps arms down and still while the smile drops out of his face. Shot `30` (CU) keeps arms down and still while doubt crosses his face.
> 3. **Limits:** `squint <= 0.2` everywhere, no laughter, `joy` for a small smile (`sad: 0` when `joy > 0`), hands stay `>= 6 cm` from every other person, no arm through a beard or cloak, at most 3 people act per shot while the rest breathe.

---

## Named Arm Poses (shared across the table)

```js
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
```

---

## Shot 7 (`12.52–14.08s`, `1.56s`) — *"Thy father made our yoke"* (`MS`)
- **Voice words:** `+0.00` Thy · `+0.10` father · `+0.58` made · `+0.92` our · `+1.20` yoke
- **Acting beat:** A tired man who **pleads**, not an angry one. His head wrap hides his brows, so **eyes, humble head tilt, and open pleading palms** do all the work.
- **What moves first:** **Eyes look up to the king (`0.0–0.3s`) → head lifts from tired bow into a gentle plea tilt (`nod: 0.22 → 0.08`, `tilt: 0.03 → 0.11`, `0.2–0.8s`) → open hands rise staggered (`L` then `R` `+0.07s`) on *"made our yoke"* (`0.35–0.95s`) and begin easing back down (`1.18–1.56s`) so they never freeze in mid-air.**

```js
arms: {
  speaker: {
    L: [[0, rest], [0.35, rest], [0.95, pleadL], [1.18, pleadL], [1.56, ease]],
    R: [[0, rest], [0.42, rest], [1.02, pleadR], [1.22, pleadR], [1.56, ease]],
  },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `speaker` | **START** | `{ lid: 0.14, squint: 0.06, sad: 0.72, soft: 1, open: 0.15, look: [0, 0.12] }` | `{ nod: 0.22, tilt: 0.03 }` |
| `speaker` | **END** | `{ lid: 0.04, squint: 0.10, sad: 0.85, soft: 1, open: 0.20, look: [0, 0.18] }` | `{ nod: 0.08, tilt: 0.11 }` |

---

## Shot 9 (`15.32–17.44s`, `2.12s`) — *"Make it lighter and we'll serve you."* (`WS`)
- **Voice words:** `+0.00` Make · `+0.18` it · `+0.34` lighter · `+0.58` and · `+1.00` we'll · `+1.18` serve · `+1.36` you.
- **Acting beat:** Three people (`mother`, `farmer`, `old_woman`) looking up with tired hope, not anger. `mother` keeps both hands on her basket; `farmer` keeps `L` on his hoe (`curl: 0.95`) and opens only his free `R` hand on *"we'll serve you"* before returning to rest; `old_woman` opens `L` gently on *"lighter"* and returns to folded rest.
- **What moves first (staggered `0.0s` / `+0.18s` / `+0.32s`):** **Eyes lift up toward the king → soft brows lift (`raise: 0.35 → 0.58`) → heads lift & nod gently → `old_woman.L` opens briefly on *"lighter"* (`0.25–0.62–1.45s`), then `farmer.R` opens on *"serve you"* (`0.75–1.22–2.05s`) — two people never move arms at the same moment.**

```js
arms: {
  old_woman: {
    L: [[0, fold], [0.25, fold], [0.62, softOpen], [0.90, softOpen], [1.45, fold]],
  },
  farmer: {
    R: [[0, rest], [0.75, rest], [1.22, offer], [1.45, offer], [2.05, rest]],
  },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `mother` *(both hands on basket)* | **START** | `{ lid: 0.04, squint: 0.04, sad: 0.42, raise: 0.32, soft: 1, look: [0, 0.14] }` | `{ nod: 0.08, tilt: 0.03 }` |
| `mother` | **END** | `{ lid: -0.04, squint: 0.08, sad: 0.25, raise: 0.56, soft: 1, look: [0, 0.20] }` | `{ nod: -0.02, tilt: 0.07 }` |
| `farmer` *(`L` on hoe `curl: 0.95`)* | **START** | `{ lid: 0.06, squint: 0.04, sad: 0.35, raise: 0.28, soft: 1, look: [-0.08, 0.12] }` | `{ nod: 0.06, turn: -0.04 }` |
| `farmer` | **END** | `{ lid: -0.02, squint: 0.08, sad: 0.18, raise: 0.52, soft: 1, look: [0.0, 0.18] }` | `{ nod: -0.04, turn: 0.02 }` |
| `old_woman` | **START** | `{ lid: 0.10, squint: 0.06, sad: 0.48, raise: 0.30, soft: 1, look: [0.04, 0.12] }` | `{ nod: 0.04, tilt: -0.03 }` |
| `old_woman` | **END** | `{ lid: 0.02, squint: 0.10, sad: 0.30, raise: 0.52, soft: 1, look: [0.0, 0.18] }` | `{ nod: -0.04, tilt: -0.06 }` |

---

## Shot 10 (`17.44–19.74s`, `2.30s`) — *"He said, give me three days."* (`MS`)
- **Voice words:** `+0.00` He · `+0.14` said, · `+0.72` give · `+0.94` me · `+1.12` three · `+1.38` days.
- **Acting beat:** The king on the steps (`yaw: 0.35`) is **polite and already half turned away**.
- **What moves first:** **Eyes glance politely back toward the people (`0.0–0.4s`), then drift further away (`0.9–1.7s`) → polite small smile (`joy: 0.20 → 0.35`) → head turns further away (`turn: 0.18 → 0.42`) → right hand rises smoothly on *"give me three days"* (`0.55–1.08s`, holds through *"days"* `1.52s`) and drops calmly back to `low` (`2.15s`). `L` stays at `low`.**

```js
arms: {
  rehoboam: {
    R: [[0, low], [0.55, low], [1.08, three], [1.52, three], [2.15, low]],
  },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `rehoboam` | **START** | `{ lid: 0.20, squint: 0.05, sad: 0, joy: 0.20, look: [0.18, 0.0] }` | `{ turn: 0.18, nod: 0.02 }` |
| `rehoboam` | **END** | `{ lid: 0.26, squint: 0.10, sad: 0, joy: 0.35, look: [0.48, -0.04] }` | `{ turn: 0.42, nod: -0.04 }` |

---

## Shot 25 (`51.80–54.42s`, `2.62s`) — *"my father also chastised you with whips,"* (`MS`)
- **Voice words:** `+0.00` my · `+0.16` father · `+0.50` also · `+1.02` chastised · `+1.64` you · `+1.76` with · `+1.94` whips,
- **Acting beat (`L127` wide gesture):** He enjoys his own hardness — arms sweep wide on *"chastised you with whips"* and **come back down before the cut** into Shot `26`. Behind him (`z = K - 1.15`, `x = ±1.14`, well clear of his hands by `> 0.9 m`), `friend_broad` and `friend_copy` keep their cups resting low (`lowCup`) and watch with calm smug enjoyment.
- **What moves first:** **Eyes & smug brows lift (`joy: 0.35 → 0.75`, `browL: 0.25 → 0.60`, `0.0–0.6s`) → chin lifts slightly (`nod: 0.0 → -0.08`) → `rehoboam.L` then `R` (`+0.07s`) sweep wide on *"chastised you"* (`0.65–1.35s`), hold across *"whips"* (`1.90s`), and return cleanly to `low` (`2.55s`) for the cut to `26`.**

```js
arms: {
  rehoboam: {
    L: [[0, low], [0.65, low], [1.35, wideL], [1.90, wideL], [2.55, low]],
    R: [[0, low], [0.72, low], [1.42, wideR], [1.95, wideR], [2.58, low]],
  },
  friend_broad: { L: [[0, lowCup]] },
  friend_copy:  { L: [[0, lowCup]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `rehoboam` | **START** | `{ lid: 0.12, squint: 0.08, sad: 0, joy: 0.35, browL: 0.25, open: 0.12 }` | `{ nod: 0.0, tilt: 0.0 }` |
| `rehoboam` | **END** | `{ lid: 0.10, squint: 0.16, sad: 0, joy: 0.75, browL: 0.60, open: 0.18 }` | `{ nod: -0.06, tilt: 0.02 }` |
| `friend_broad` | **START** | `{ lid: 0.12, squint: 0.12, sad: 0, joy: 0.50, browL: 0.45 }` | `{ nod: -0.02, tilt: -0.04 }` |
| `friend_broad` | **END** | `{ lid: 0.12, squint: 0.16, sad: 0, joy: 0.82, browL: 0.78 }` | `{ nod: -0.06, tilt: -0.07 }` |
| `friend_copy` | **START** | `{ lid: 0.10, squint: 0.10, sad: 0, joy: 0.48, browL: 0.40 }` | `{ nod: -0.02, tilt: 0.04 }` |
| `friend_copy` | **END** | `{ lid: 0.10, squint: 0.15, sad: 0, joy: 0.78, browL: 0.72 }` | `{ nod: -0.06, tilt: 0.07 }` |

---

## Shot 26 (`54.42–55.92s`, `1.50s`) — *"but I will chastise you"* (`CU`)
- **Voice words:** `+0.00` but · `+0.12` I · `+0.46` will · `+0.72` chastise · `+1.34` you
- **Acting beat (`L127` face close):** **Arms stay down and still (`low`)** — ONLY the face works. The smile drops away into cold hardness.
- **What moves first:** **Smile drops out first (`joy: 0.65 → 0.0`, `0.0–0.45s` on *"but I"*) → brows harden & lids narrow (`angry: 0.10 → 0.90`, `lid: 0.10 → 0.28`, `0.25–0.90s` on *"will chastise"*) → head settles cold and level (`nod: -0.05 → 0.08`, `0.40–1.20s`).**

```js
arms: {
  rehoboam: { L: [[0, low]], R: [[0, low]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `rehoboam` | **START** | `{ lid: 0.10, squint: 0.12, sad: 0, joy: 0.65, angry: 0.10, open: 0.18 }` | `{ nod: -0.05, tilt: 0.02 }` |
| `rehoboam` | **END** | `{ lid: 0.28, squint: 0.06, sad: 0, joy: 0.0, angry: 0.90, open: 0.24 }` | `{ nod: 0.08, tilt: 0.0 }` |

---

## Shot 27 (`55.92–57.56s`, `1.64s`) — *"with scorpions."* (`CU`)
- **Voice words:** `+0.00` with · `+0.24` scorpions. *(longest pause of the video follows `+0.96–1.64s`)*
- **Acting beat:** Hope leaves the speaker's face. **Almost nothing moves.** The hands that pleaded in Shot `7` sink quietly down to his sides and stop.
- **What moves first:** **Brief beat of stillness on *"with"* (`0.0–0.24s`) → eyes drop heavy & hollow on *"scorpions"* (`lid: 0.04 → 0.24`, `sad: 0.55 → 0.95`, `look: [0, 0.08] → [0, -0.04]`, `0.30–1.20s`) → head sinks barely (`nod: 0.04 → 0.15`, `tilt: 0.06 → 0.0`) → both hands sink quietly (`pleadLow → sink`, staggered `0.08s`, `0.30–1.28s`) and hold dead-still through the pause.**

```js
arms: {
  speaker: {
    L: [[0, pleadLow], [0.30, pleadLow], [1.20, sink]],
    R: [[0, pleadLow], [0.38, pleadLow], [1.28, sink]],
  },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `speaker` | **START** | `{ lid: 0.04, squint: 0.06, sad: 0.55, soft: 1, open: 0.0, look: [0, 0.08] }` | `{ nod: 0.04, tilt: 0.06 }` |
| `speaker` | **END** | `{ lid: 0.24, squint: 0.0, sad: 0.95, soft: 1, open: 0.0, look: [0, -0.04] }` | `{ nod: 0.15, tilt: 0.0 }` |

---

## Shot 30 (`60.84–63.30s`, `2.46s`) — *"You see, he wasn't looking for advice."* (`CU`)
- **Voice words:** `+0.00` You · `+0.10` see, · `+0.46` he · `+0.66` wasn't · `+0.96` looking · `+1.28` for · `+1.52` advice.
- **Acting beat (`L127` face close):** **Arms stay down and still (`low`)** — ONLY the face works. For the first time he is unsure.
- **What moves first:** **Eyes drift slowly to the side toward the empty square (`look: [0, 0] → [0.42, -0.08]`, `0.20–0.90s`) → inner brows rise in quiet doubt (`sad: 0.15 → 0.78`, `raise: 0.10 → 0.35`, `lid: 0.18 → 0.04`, `0.50–1.40s`) → head drops a hair (`nod: 0.0 → 0.08`, `turn: 0.0 → 0.10`, `0.80–1.80s`).**

```js
arms: {
  rehoboam: { L: [[0, low]], R: [[0, low]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `rehoboam` | **START** | `{ lid: 0.18, squint: 0.0, sad: 0.15, raise: 0.10, joy: 0, look: [0.0, 0.0] }` | `{ nod: 0.0, turn: 0.0 }` |
| `rehoboam` | **END** | `{ lid: 0.04, squint: 0.0, sad: 0.78, raise: 0.35, joy: 0, look: [0.42, -0.08] }` | `{ nod: 0.08, turn: 0.10 }` |
