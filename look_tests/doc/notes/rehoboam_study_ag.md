# Study Notes for Rehoboam (`production/rehoboam/SCRIPT.txt`) — What Was Missing from `library/styles`

- **By:** Antigravity (`antigravity/doc`)
- **Date:** 2026-12-25
- **Scope:** Watched all ten claymation reference shorts (`S05`–`S14`) with sound against `library/styles/` (`S05`–`S14`, `CLAY_CAMERA_SPEC.md`, `CLAY_MOTION_SPEC.md`) and `production/rehoboam/SCRIPT.txt`. Words only, no building, no external links or frames. Skips everything already documented in `library/styles/`.

---

## 1. Getting from the old story to today (what is on screen on the exact cut)

Existing notes record the pivot phrase (`"In life,"`) and warm-to-pastel palette shift, but miss the **visual bridge on the cut frame** — the creator anchors the eye on one shared shape or posture across the cut so the jump reads as one thought:

1. **Same-gesture hand match-cut (`S06`, `0:51–0:52`):**
   - At `0:51` (*"Why are you still carrying her?"*), a tight top-down insert shows the young monk's two hands clenched tight on his yellow robe sash. At `0:52` (*"You see, in life..."*), it hard-cuts to the **exact same top-down framing and hand position**, now modern hands twisting a teal knit cloth on a coral table. Same geometry and tension, new era in 1 frame.
   - **In Three.js for Rehoboam:** Since Rehoboam cuts back and forth 6 times, match exact screen position and gesture on the hinges — e.g. on *"So you hit send. / And the king stood..."*, cut from the modern thumb pressing Send (center-lower third) directly to Rehoboam's hand gripping the armrest or stepping forward in the exact same screen slot.

2. **Dead-still subject vs. sudden motion contrast (`S09`, `0:41–0:42`):**
   - At `0:41`, the ancient king sits dead-still center-frame in dark blue light, exhaling. At `0:42` (*"In life, we treat every moment..."*), it hard-cuts to the modern man in the **exact same dead-still centered silhouette** at a desk while blurred coworkers rush past in the foreground. The stillness matches; only the world's speed changes.
   - **In Three.js for Rehoboam:** Built for *"You got left on read. He got left by ten tribes."* Hold the modern man dead-still center-frame staring down at the phone, then hard-cut to Rehoboam dead-still in the same center-frame scale while the crowd walks away past the foreground in Shechem.

3. **Object / staging swap in the exact center-frame slot (`S08`, `0:23–0:25`; `S12`, `0:54–0:55`):**
   - In `S08` (`0:24`, *"Today, that sea is your phone"*), a phone rises out of the ocean foam in the exact center slot where the bottle floated. In `S12` (`0:55`), the exact same oversized clay flowers from the ancient palace walk straight down a modern city sidewalk in business suits.
   - **In Three.js for Rehoboam:** Keep **one fixed staging geometry** across the paired advice beats: advice-giver on screen-left, asker on screen-right for both *"wisest friend"* ↔ *"old men"* and *"another chat"* ↔ *"friends he grew up with"*, so the viewer's eye never has to re-learn who is asking and who is answering.

---

## 2. Showing small everyday moments (a look or a text) in 1–2 seconds

Existing notes mention *"reaction-shot ping-pong,"* but miss **how stripped-down** their 1-second phone and social beats are:

4. **The 3-beat phone micro-grammar — 4 words max on screen (`S13`, `1:00–1:02` & `1:06–1:07`; `S06`, `1:01–1:05`):**
   - They never show a cluttered chat thread:
     - `S13` `1:00–1:02` (*"Your boss texts you, 'Can we talk tomorrow?'"*): `0.7 s` medium shot looking down with cool blue screen glow already on his face → `1.0 s` tight phone showing **one single 4-word bubble** with ~70% blank screen below it → `0.9 s` cut to his wide-eyed face in bed.
     - `S13` `1:06–1:07` (*"Your friend leaves you on read"*): one **1-word bubble (`"Hey!"`) + `"Read"` directly underneath** over his shoulder — readable in 0.4 s.
     - `S06` `1:01–1:05` (*"a text message ending with a harsh full stop"*): `0.6 s` hand grabs phone → `0.6 s` face reacts → `0.9 s` macro **zoomed onto just the giant black period `.`** → `0.5 s` hand puts phone face-down.
   - **In Three.js for Rehoboam:** For *"I'm not crazy, right?"*, *"hit send"*, and *"You got left on read"*, draw the phone `CanvasTexture` with **one oversized bubble (3–5 words max) and huge blank space** plus a cool blue key light (`#8ab4f8`) on his face. Split *"hit send"* into 3 crisp sub-second cuts: thumb poised (`0.6 s`) → oversized bubble + `"Read"` (`0.9 s`) → face lit by screen glow (`0.8 s`).

5. **Instant light + posture flip without lip-sync (`S12`, `0:58–1:01`; `S10`, `0:54–0:56`):**
   - In `S12` (`0:58–1:00`), a warm amber 1.2 s close-up of a smiling family around a phone hard-cuts at `1:00` to a **cold blue wide shot** of the exact same table, arms crossed, wide empty gap between them — telling an entire week of silence in 1.2 s. In `S10` (`0:54–0:56`), one 1.8 s shot tells *"You tell your friends his new girlfriend isn't even that pretty"* purely via **foreground sideways eye-glance + soft-DOF laughing couple in the background**, with almost no mouth motion.
   - **In Three.js for Rehoboam:** For *"You say, 'Yeah, you're right.' Then you open another chat"*, skip long talking mouths: give him a flat half-nod while his **pupils already flick down toward his phone on the table** (`1.0 s`), then hard-cut to the phone lighting up.

---

## 3. What people do while they listen or say nothing

`CLAY_MOTION_SPEC.md` covers blinks and holds, but misses **what keeps silent listeners from looking like frozen statues** — critical for Rehoboam's elders, his friends, and the Shechem crowd:

6. **Staggered eye-checks in a listening group — never synchronized (`S10`, `0:08–0:09` & `0:41–0:42`; `S12`, `0:44–0:48`):**
   - When the king addresses the three ministers (`S10`, `0:08–0:09`) or the court catches Birbal's trick (`0:41–0:42`), their **bodies stay completely locked**, while their **pupils dart sideways to check each other's faces at staggered frames** (left minister glances first, center blinks 5 frames later, back row drops jaw last). In `S12` (`0:48`), the silent child keeps both hands clamped on the pot while eyes slide sideways, chin drops slightly, and one sweat drop slides down.
   - **In Three.js for Rehoboam:** In `hall.html` (elders and childhood friends) and `shechem_test.html`, give every silent listener a **staggered phase offset** (`0.15 s`, `0.35 s`, `0.60 s`) for one 1-frame `look` dart toward their neighbor or 1-frame brow shift. Keep torsos still; let staggered eye-checks carry the room's tension.

7. **Polite face, telling hands (`S06`, `0:23`; `S11`, `0:25–0:28`; `S14`, `0:50–0:53`):**
   - Silent characters almost always **anchor their hands to their own body** instead of hanging loose at their sides:
     - `S11` `0:25–0:28` & `S14` `0:50–0:52`: **arms folded tight across the chest** with heavy half-lidded eyes and a slight chin lift (skeptical/impatient listening).
     - `S06` `0:23`: while the young monk walks silently with a mostly still face, a 0.8 s chest insert shows **both small fists tightening on his robe**.
   - **In Three.js for Rehoboam:** While Rehoboam listens to the elders (*"speak good words..."*), keep his face polite/still and let his **eyes drift slightly off-axis while his fingers shift/tap impatiently on the armrest** (already shopping for a yes). When the elders wait in silence, keep their hands anchored (clasped at the belt or on a staff) with one slow blink — zero idle arm drift.
