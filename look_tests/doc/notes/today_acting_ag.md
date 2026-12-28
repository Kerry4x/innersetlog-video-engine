# Today Acting — Faces, Timed Arm Keys & Movement Order (`modern.html`: Shots 35–42)

- **Branch:** `antigravity/doc` (built on `main` `cce7539` with fixed `sad` eyelids, following `L127`, `kit/film_friends.js`, and `kit/move_people.js`)
- **Sets:** `kitchen` (`world/kitchen_table.js`) for Shots `35, 38, 39, 40`; `cafe&room2` (`world/cafe_room.js` + `bistroTable`) for Shots `36, 41, 42`; night phone CU for Shot `37`.
- **Preview harness:** [`look_tests/doc/today_acting_preview.html`](../today_acting_preview.html) (exact `world/kitchen_table.js`, `world/cafe_room.js`, `world/scroll_answer.js`, `kit/cast_modern.js`, zero edits to `kit/` or `modern.html`).
- **Picture sheet (`Shots 38, 39, 42` — START, WIDEST/PEAK, END):** [TODAY_ACTING_38_39_42.png](img/TODAY_ACTING_38_39_42.png)

> **Rules applied across Shots 35–42 (`L127` + `cce7539` calibration):**
> 1. **`sad` calibration (`cce7539`):** Now that `sad` tilts outer corners down cleanly, `0.25–0.55` reads genuinely worried/honest (never `> 0.6` here — `> 0.8` stays reserved for the Shechem speaker).
> 2. **Limits:** `squint <= 0.2` everywhere, no laughter, `joy` / `smile` for warm or smug smiles (`sad: 0` when `joy > 0`), hands `>= 6 cm` clear of other people, at most 2–3 actors moving per shot.
> 3. **Arms come back (`L127`):** Every gesture uses timed `arms: { who: { L/R: [[second, pose], ...] } }` keys synced to `production/rehoboam/voice_words.json` — small everyday movements (hands round a mug, a nod while the eyes are already elsewhere, scroll held out in `38`, taken in `39`, left behind on the table in `40`, arms thrown up & brought back down in `42`).

---

## Named Arm Poses (shared across kitchen & cafe)

```js
const restTbl   = { fwd: 0.42, out: 0.16, bend: 1.08, curl: 0.18 }; // palm resting lightly on wood/marble
const mugL      = { fwd: 0.46, out: 0.08, twist: -0.22, bend: 1.22, curl: 0.42 }; // hand wrapped around mug
const mugR      = { fwd: 0.46, out: 0.08, twist: -0.22, bend: 1.22, curl: 0.42 };
const holdScr   = { fwd: 0.56, out: 0.18, bend: 1.20, curl: 'grip' }; // red-sealed scroll held calmly on table
const offerScr  = { fwd: 1.02, out: 0.14, twist: -0.18, bend: 0.72, curl: 'grip' }; // extending scroll across table
const easeScr   = { fwd: 0.62, out: 0.18, bend: 1.10, curl: 'grip' }; // withdrawing hand slightly after offering
const takeScr   = { fwd: 0.88, out: 0.10, twist: -0.20, bend: 0.88, curl: 'grip' }; // taking the scroll
const pullScr   = { fwd: 0.54, out: 0.14, twist: -0.10, bend: 1.28, curl: 'grip' }; // pulling scroll casually beside mug
const leanIn    = { fwd: 0.58, out: 0.16, bend: 1.12, curl: 0.18 }; // subtle everyday lean-in palm on table
const openAsk   = { fwd: 0.72, out: 0.24, twist: 0.16, bend: 0.92, wrist: 0.24, curl: 0.12 }; // small questioning open palm
const phoneEar  = { fwd: 1.35, out: 0.08, twist: -0.45, bend: 2.05, curl: 'grip' }; // phone held close to cheek/mouth
const pushBack  = { fwd: 0.30, out: 0.24, bend: 0.75, curl: 0.18 }; // hand pushing off table to stand up (Shot 40)
const yesRest   = { fwd: 0.40, out: 0.18, bend: 1.05, curl: 0.22 };
const yesUpL    = { fwd: 1.55, out: 0.36, twist: 0.16, bend: 0.92, wrist: 0.20, curl: 0.10 };
const yesUpR    = { fwd: 1.48, out: 0.32, twist: 0.12, bend: 0.96, wrist: 0.18, curl: 0.12 };
const yesSettle = { fwd: 0.50, out: 0.24, bend: 0.98, curl: 0.20 };
```

---

## Shot 35 (`71.42–72.82s`, `1.40s`, `kitchen`) — *"be honest with me."* (`CU`)
- **Voice words:** `+0.00` be · `+0.22` honest · `+0.48` with · `+0.72` me.
- **Acting beat:** Woman in green (`woman_green`) to her sister (`sister`), both hands round her warm mug — small, vulnerable, everyday lean-in.
- **What moves first:** **Eyes search her sister's face (`0.0–0.3s`) → worried brows lift (`sad: 0.35 → 0.52`, `raise: 0.25 → 0.38`) → head tilts gently on *"honest with me"* (`tilt: 0.04 → 0.10`, `0.2–0.9s`) → fingers tighten a fraction round the mug (no big arm wave!).**

```js
arms: {
  woman_green: { L: [[0, mugL]], R: [[0, mugR]] },
  sister:      { L: [[0, restTbl]], R: [[0, restTbl]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `woman_green` | **START** | `{ lid: 0.04, squint: 0.04, sad: 0.35, raise: 0.25, soft: 1, smile: 0.15, open: 0.12, look: [-0.28, 0.0] }` | `{ turn: 0.08, nod: 0.02, tilt: 0.04 }` |
| `woman_green` | **END** | `{ lid: 0.00, squint: 0.06, sad: 0.52, raise: 0.38, soft: 1, smile: 0.10, open: 0.0, look: [-0.32, 0.02] }` | `{ turn: 0.10, nod: -0.02, tilt: 0.10 }` |
| `sister` | **START** | `{ lid: 0.06, squint: 0.06, sad: 0.22, raise: 0.20, soft: 1, smile: 0.25, look: [0.24, 0.0] }` | `{ turn: -0.08, nod: 0.04, tilt: -0.03 }` |
| `sister` | **END** | `{ lid: 0.06, squint: 0.08, sad: 0.30, raise: 0.24, soft: 1, smile: 0.20, look: [0.24, 0.0] }` | `{ turn: -0.08, nod: 0.07, tilt: -0.05 }` |

---

## Shot 36 (`72.82–74.00s`, `1.18s`, `cafe&room2`) — *"What would you do?"* (`CU`)
- **Voice words:** `+0.00` What · `+0.16` would · `+0.30` you · `+0.50` do?
- **Acting beat:** Man (`you`) leans slightly over the cafe table toward `cafe_friend` (truth-teller on LEFT), opening one palm briefly on *"you do?"* then bringing it right back to the table.
- **What moves first:** **Eyes lock onto `cafe_friend` (`0.0–0.25s`) → brows lift in a plea (`raise: 0.30 → 0.52`, `sad: 0.28 → 0.42`) → head leans/tilts in (`0.2–0.7s`) → `you.R` opens briefly on *"you do?"* (`0.20–0.58s`) and drops straight back to `leanIn` (`1.12s`).**

```js
arms: {
  you:         { L: [[0, leanIn]], R: [[0, leanIn], [0.20, leanIn], [0.58, openAsk], [0.76, openAsk], [1.14, leanIn]] },
  cafe_friend: { L: [[0, restTbl]], R: [[0, restTbl]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `you` | **START** | `{ lid: 0.04, squint: 0.04, sad: 0.28, raise: 0.30, soft: 1, smile: 0.12, open: 0.14, look: [-0.30, 0.02] }` | `{ turn: -0.18, nod: 0.04, tilt: -0.03 }` |
| `you` | **END** | `{ lid: -0.02, squint: 0.06, sad: 0.42, raise: 0.52, soft: 1, smile: 0.05, open: 0.0, look: [-0.34, 0.04] }` | `{ turn: -0.22, nod: 0.0, tilt: -0.08 }` |
| `cafe_friend` | **START** | `{ lid: 0.08, squint: 0.04, sad: 0.20, soft: 1, smile: 0.15, look: [0.30, 0.0] }` | `{ turn: 0.16, nod: 0.04 }` |
| `cafe_friend` | **END** | `{ lid: 0.10, squint: 0.06, sad: 0.28, soft: 1, smile: 0.12, look: [0.30, 0.0] }` | `{ turn: 0.16, nod: 0.08 }` |

---

## Shot 37 (`74.00–75.24s`, `1.24s`, `night phone CU`) — *"Am I crazy?"* (`CU`)
- **Voice words:** `+0.00` Am · `+0.10` I · `+0.28` crazy?
- **Acting beat:** `night_caller` whispers into a phone in the dark — tiny anxious eye dart, barely any arm movement (`R` holds phone close to cheek/mouth, `L` still).
- **What moves first:** **Eyes dart sideways anxiously (`look: [-0.10, 0] → [0.22, -0.04]`, `0.0–0.45s`) → tired worried brows lift (`sad: 0.42 → 0.55`, `raise: 0.22 → 0.38`) → head drops a hair on *"crazy?"* (`nod: 0.04 → 0.10`).**

```js
arms: {
  night_caller: { L: [[0, restTbl]], R: [[0, phoneEar]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `night_caller` | **START** | `{ lid: 0.22, squint: 0.04, sad: 0.42, raise: 0.22, soft: 1, open: 0.14, look: [-0.10, 0.0] }` | `{ nod: 0.04, tilt: 0.04 }` |
| `night_caller` | **END** | `{ lid: 0.16, squint: 0.06, sad: 0.55, raise: 0.38, soft: 1, open: 0.0, look: [0.22, -0.04] }` | `{ nod: 0.10, tilt: 0.08 }` |

---

## Shot 38 (`75.24–76.22s`, `0.98s`, `kitchen`) — *"They tell us the truth"* (`MS`)
- **Voice words:** `+0.00` They · `+0.22` tell · `+0.40` us · `+0.54` the · `+0.68` truth
- **Acting beat:** `sister` on the LEFT (same side as the old men in the throne room) gently holds out the red-sealed **scroll** across the kitchen table — calm, honest, zero judgment.
- **What moves first:** **Eyes meet her sister warmly (`0.0–0.2s`) → gentle head tilt (`tilt: -0.04 → -0.07`, `0.15–0.55s`) → `sister.R` extends the scroll cleanly on *"the truth"* (`0.18–0.65s`) and eases slightly back (`0.96s`) once offered.**

```js
arms: {
  sister:      { L: [[0, restTbl]], R: [[0, holdScr], [0.18, holdScr], [0.65, offerScr], [0.82, offerScr], [0.98, easeScr]] },
  woman_green: { L: [[0, mugL]], R: [[0, mugR]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `sister` | **START** | `{ lid: 0.06, squint: 0.08, sad: 0.35, raise: 0.20, soft: 1, smile: 0.15, look: [0.18, 0.0] }` | `{ turn: -0.06, nod: 0.04, tilt: -0.04 }` |
| `sister` | **END** | `{ lid: 0.06, squint: 0.10, sad: 0.38, raise: 0.26, soft: 1, smile: 0.22, open: 0.0, look: [0.15, 0.02] }` | `{ turn: -0.02, nod: 0.06, tilt: -0.06 }` |
| `woman_green` | **START** | `{ lid: 0.08, squint: 0.05, sad: 0.45, soft: 1, look: [-0.25, 0.0] }` | `{ turn: 0.08, nod: 0.04 }` |
| `woman_green` | **END** | `{ lid: 0.10, squint: 0.05, sad: 0.42, soft: 1, look: [-0.20, -0.06] }` | `{ turn: 0.06, nod: 0.06 }` |

---

## Shot 39 (`76.22–78.54s`, `2.32s`, `kitchen`) — *"and we say, yeah, you're right."* (`CU`)
- **Voice words:** `+0.00` and · `+0.26` we · `+0.44` say, · `+0.94` yeah, · `+1.44` you're · `+1.68` right.
- **Acting beat:** `woman_green` takes the scroll with `L` (`R` stays round her mug), nods politely on *"yeah, you're right"* — **while her eyes have ALREADY drifted right (`look: [-0.30, 0] → [0.62, -0.02]`)** looking for somebody else!
- **What moves first:** **`woman_green.L` reaches out to take the scroll (`0.15–0.70s`) and pulls it casually beside her mug (`1.40s`) → polite nod on *"yeah"* (`nod: 0.02 → 0.14`, `0.85–1.35s`) → EVEN DURING THE NOD, her eyes slide right (`look.x: -0.30 → +0.32 → +0.62`, `0.95–1.85s`) → head follows a fraction right (`turn: 0.06 → -0.10`, `1.55–2.20s`).**

```js
arms: {
  woman_green: { L: [[0, mugL], [0.15, mugL], [0.70, takeScr], [0.95, takeScr], [1.45, pullScr]], R: [[0, mugR]] },
  sister:      { L: [[0, restTbl]], R: [[0, restTbl]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `woman_green` | **START** | `{ lid: 0.06, squint: 0.04, sad: 0.38, raise: 0.20, soft: 1, smile: 0.20, look: [-0.30, 0.0] }` | `{ turn: 0.06, nod: 0.02, tilt: 0.05 }` |
| `woman_green` | **END** | `{ lid: 0.14, squint: 0.06, sad: 0.18, raise: 0.10, soft: 1, smile: 0.28, open: 0.0, look: [0.62, -0.02] }` | `{ turn: -0.10, nod: 0.06, tilt: -0.02 }` |
| `sister` | **START** | `{ lid: 0.08, squint: 0.06, sad: 0.40, soft: 1, look: [0.22, 0.0] }` | `{ turn: -0.05, nod: 0.04 }` |
| `sister` | **END** | `{ lid: 0.14, squint: 0.04, sad: 0.48, soft: 1, look: [0.22, -0.04] }` | `{ turn: -0.05, nod: 0.08 }` |

---

## Shot 40 (`78.54–80.22s`, `1.68s`, `kitchen`) — *"And then we go ask somebody else"* (`WS`)
- **Voice words:** `+0.00` And · `+0.10` then · `+0.32` we · `+0.58` go · `+0.74` ask · `+0.98` somebody · `+1.32` else
- **Acting beat:** `woman_green` sets the scroll down beside her mug and stands up/leaves right; **the red-sealed scroll stays behind on the table** while `sister` watches quietly without moving her hands.
- **What moves first:** **`woman_green`'s eyes look away right (`0.0–0.25s`) → `woman_green.L` releases scroll on the wood & `R` pushes lightly off the table (`0.25–0.75s`) → she rises & steps out (`0.65–1.55s`) → `sister`'s eyes drop slowly from the empty chair down to the abandoned scroll (`look: [0.25, 0.0] → [0.08, -0.28]`, `0.90–1.60s`).**

```js
arms: {
  woman_green: { L: [[0, pullScr], [0.25, restTbl], [0.75, pushBack]], R: [[0, mugR], [0.35, pushBack], [0.85, restTbl]] },
  sister:      { L: [[0, restTbl]], R: [[0, restTbl]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `sister` | **START** | `{ lid: 0.10, squint: 0.04, sad: 0.38, soft: 1, look: [0.25, 0.0] }` | `{ turn: -0.06, nod: 0.04 }` |
| `sister` | **END** | `{ lid: 0.20, squint: 0.0, sad: 0.54, soft: 1, look: [0.08, -0.28] }` | `{ turn: -0.02, nod: 0.14 }` |
| `woman_green` *(exits)* | **START** | `{ lid: 0.14, squint: 0.04, sad: 0.12, smile: 0.22, look: [0.55, 0.0] }` | `{ turn: -0.22, nod: 0.0 }` |
| `woman_green` | **END** | `{ lid: 0.12, squint: 0.04, sad: 0.08, smile: 0.18, look: [0.65, 0.0] }` | `{ turn: -0.40, nod: -0.02 }` |

---

## Shot 41 (`80.22–81.64s`, `1.42s`, `cafe&room2`) — *"and somebody else"* (`MS`)
- **Voice words:** `+0.00` and · `+0.68` somebody · `+1.02` else
- **Acting beat:** `cafe_friend` (LEFT) calmly holds out another red-sealed scroll across the bistro table; it ends up on the table with the others as `you`'s eyes already slide past it.
- **What moves first:** **`cafe_friend.R` slides the scroll forward on *"somebody else"* (`0.25–0.80s`) and returns to `restTbl` (`1.35s`) → `you` gives a quick dismissive half-nod (`0.55–1.05s`) while his eyes slide right away from the scroll (`look: [-0.25, 0] → [0.52, 0]`).**

```js
arms: {
  cafe_friend: { L: [[0, restTbl]], R: [[0, holdScr], [0.25, holdScr], [0.80, offerScr], [0.98, offerScr], [1.38, restTbl]] },
  you:         { L: [[0, restTbl]], R: [[0, restTbl]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `cafe_friend` | **START** | `{ lid: 0.08, squint: 0.06, sad: 0.30, raise: 0.18, soft: 1, smile: 0.12, look: [0.24, 0.0] }` | `{ turn: 0.14, nod: 0.04 }` |
| `cafe_friend` | **END** | `{ lid: 0.10, squint: 0.06, sad: 0.36, raise: 0.22, soft: 1, smile: 0.15, look: [0.20, -0.06] }` | `{ turn: 0.14, nod: 0.08 }` |
| `you` | **START** | `{ lid: 0.12, squint: 0.04, sad: 0.25, soft: 1, smile: 0.15, look: [-0.25, 0.0] }` | `{ turn: -0.14, nod: 0.02 }` |
| `you` | **END** | `{ lid: 0.16, squint: 0.04, sad: 0.12, soft: 1, smile: 0.22, look: [0.52, -0.02] }` | `{ turn: 0.12, nod: 0.08 }` |

---

## Shot 42 (`81.64–84.90s`, `3.26s`, `cafe&room2`) — *"until somebody finally says yes."* (`CU`)
- **Voice words:** `+0.00` until · `+0.64` somebody · `+1.22` finally · `+1.74` says · `+2.18` yes. *(beat holds `+2.52–3.26s`)*
- **Acting beat:** On the RIGHT, `yes_friend` (sunny orange, loud friend of the hall today — NO scroll!) throws both arms up on *"finally says yes!"* with a wide smug grin, then **settles both arms back down** (`L127`, within ~1 second). Nobody is happy about it for the right reason: `yes_friend` is smug/performative (`browL: 0.72`, `joy: 0.90`, `squint <= 0.16`), and `you` gets a hollow, relieved half-smile (`lid: 0.16`).
- **What moves first:** **Brows & smug grin spark (`browL: 0.40 → 0.72`, `joy: 0.45 → 0.90`, `0.85–1.55s`) → chin lifts slightly (`nod: 0.02 → -0.07`, `1.20–1.85s`) → BOTH arms throw up staggered (`L` then `R` `+0.07s`) on *"finally says yes"* (`1.35–2.05s`), hold `0.35s` on *"yes!"* (`2.40s`), and drop cleanly back down to `yesSettle` (`3.10s`).**

```js
arms: {
  yes_friend: {
    L: [[0, yesRest], [1.35, yesRest], [2.05, yesUpL], [2.40, yesUpL], [3.10, yesSettle]],
    R: [[0, yesRest], [1.42, yesRest], [2.12, yesUpR], [2.45, yesUpR], [3.15, yesSettle]],
  },
  you: { L: [[0, restTbl]], R: [[0, restTbl]] },
}
```

| Character | Phase | `f` (face) | `h` (head) |
|---|---|---|---|
| `yes_friend` | **START** | `{ lid: 0.04, squint: 0.08, sad: 0, joy: 0.45, smile: 0.72, browL: 0.40, look: [-0.22, 0.0] }` | `{ turn: -0.18, nod: 0.02, tilt: -0.03 }` |
| `yes_friend` | **END** | `{ lid: 0.06, squint: 0.14, sad: 0, joy: 0.78, smile: 0.90, browL: 0.65, open: 0.0, look: [-0.15, 0.02] }` | `{ turn: -0.22, nod: -0.04, tilt: -0.06 }` |
| `you` | **START** | `{ lid: 0.18, squint: 0.04, sad: 0.25, smile: 0.10, look: [0.30, 0.0] }` | `{ turn: 0.10, nod: 0.04 }` |
| `you` | **END** | `{ lid: 0.14, squint: 0.08, sad: 0.0, joy: 0.42, smile: 0.45, look: [0.36, 0.02] }` | `{ turn: 0.14, nod: 0.08 }` |
