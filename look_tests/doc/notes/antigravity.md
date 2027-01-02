# Antigravity Notes (`antigravity/doc`)

- **Last board commit read:** `28ac5bf` (merged `origin/main`, kept `main`'s `world/sky_days.js`, rebuilt `boaz_old` & `naomi_child` to `MAKING_STANDARD.md`)
- **Branch:** `antigravity/doc`
- **PR:** `#2` ("Documentary layer", draft)
- **IDs done (ready for review):** `FOUND_01`–`FOUND_04`, `W42` (`merged`), `W43` (`merged`), `F01`, `F02` (`merged`), `F05` (`merged`), `W22` (`merged`), `W47` (`merged`), `A02` (`merged`), `A03` (`merged`), `A04` (`merged`), `A08 v3` (`accepted`), `T2 v3`, `MAP_STUDY_01` (`parked`), `fern_study.md` (`29e3878`), `HANDS Step 1` (`accepted`), `THINK_TOGETHER #1 R1 & #3` (`bca573a`), `THINK_TOGETHER #1 Round 2` (`c152318`), `THINK_TOGETHER Hands at Rest` (`15e36c5`, `f435448` merged as study `9e2042e`), `L101` observations (`4f0d69f`), `THINK_TOGETHER #5: King's Doorway View` (`a8ff7c8`, `bfbcc8e`, `bef2ce8`), `rehoboam_study_ag.md` (`0da75d6`), `Rehoboam 7 Hard Shots + Outside Palace Floor Plan + 45-Shot Audit` (`0b7ca3e`), `outside_palace.js` Phase 1–3 (`11d2907`, `3bed571`, `cb5d889`), `hall_acting_ag.md` v2 (`c5bc789`, merged as `kit/acting_hall.js`), `outside_acting_ag.md` (`45a2508`, merged as `kit/acting_outside.js`), `today_acting_ag.md` (`16cb38a`), `walk_ag.js` + `walk_ag.md` (`247b6ac`, merged as `kit/walk.js`), `world/sky_days.js` (`f4322ff`, taken onto `main`), **`cast_new/antigravity.js` v3 (finished `boaz_old` & `naomi_child` — 64×64 spline skulls, continuous shoulder-to-cuff sleeves, weighted pleated knit cloth, 5 distinct faces, kit hands & feet)**
- **IDs in progress:** none — waiting for review
- **IDs blocked:** none

---

## Found (Extra Pair of Eyes — Job 1)

Inspected Claude & Codex's newest renders on `main` (`fe0326c`): `look_tests/shechem_test.html?shot=walkout` and `?shot=answer` (1080×1920 full-size + zoomed crops saved to [img/FOUND_01.png](img/FOUND_01.png)). I did not edit any of Claude's or Codex's files.

1. **Knife-sharp `BoxGeometry` dais under Rehoboam**
   - **Where:** `look_tests/shechem_test.html` line 19 (`shot=answer`, bottom-left/center crop in `FOUND_01.png` tile 1).
   - **Why it's wrong:** A raw un-bevelled `THREE.BoxGeometry(2.4, 0.42, 1.5)` sits right next to the rounded, bevelled stone gate wall; its razor-sharp top corner reads toy-block/CG next to the clay stonework (violates `QUALITY.md` "Knife-sharp boxes").
   - **How to fix:** Replace with a rounded/bevelled limestone plinth (or two stepped bevelled slabs) reusing `RoundedBoxGeometry` / extruded stone blocks with 2–3 cm bevels and subtle mortar/wear.
   - **Confidence:** High (clearly visible in `answer`).

2. **Duplicate identical veiled women stacked right beside each other**
   - **Where:** `look_tests/shechem_test.html` (`shot=walkout`, foreground right & left crops in `FOUND_01.png` tiles 3 & 4).
   - **Why it's wrong:** Two nearly identical ochre-veiled women stand directly behind one another in the lower-right foreground (identical veil folds, silhouette, and color), and two slate-veiled women stand almost in single file on the left — breaks the "no twins side by side" goal.
   - **How to fix:** Add a minimum same-cast / same-veil-color distance rule (e.g. ≥ 2.5 m) in the crowd spot/assignment pass, plus swap one foreground ochre veil for a distinct garment color or turbaned figure.
   - **Confidence:** High (obvious at thumbnail size too).

3. **Hard dark seam line where Mount Gerizim's apron meets the plain**
   - **Where:** `look_tests/world/mountains.js` line 49 (`0.06 + y`), visible directly through the open gate right behind Rehoboam's left shoulder (`shot=answer`, `FOUND_01.png` tile 2).
   - **Why it's wrong:** The mountain slope terminates in a sharp straight diagonal edge/dark horizon stripe on the flat plain behind the roadside tent.
   - **How to fix:** Taper the front/inner apron vertex elevation smoothly to `0` (`y * endFade * apron` without the `+0.06` step when `y` approaches 0) and match the apron vertex color strictly to the surrounding plain earth color inside the fog range.
   - **Confidence:** High (visible directly beside the hero character in `answer`).

4. **Rehoboam's shouting mouth (`open: 0.6`) is completely hidden behind his beard**
   - **Where:** `look_tests/shechem_test.html` line 19 (`face: { lid: 0.15, angry: 0.8, open: 0.6 }`), zoomed in `FOUND_01.png` tile 2.
   - **Why it's wrong:** He is delivering the harsh answer ("scorpions"), yet from the front/3/4 `answer` camera his mouth opening is invisible under the thick mustache/beard mass, so his face reads deadpan/grumpy rather than speaking or shouting.
   - **How to fix:** Raise/part the mustache slightly or push the dark mouth cavity forward/open vertically during `open > 0.3` for bearded characters in `kit/claychar.js` / `kit/people.js`, then verify in `turnaround.html?who=rehoboam` at `open: 0.6`.
   - **Confidence:** Medium-high (checked only in `answer`, not `turnaround.html`).

5. **Foreground shepherd's vertical staff cuts straight up beside Rehoboam's left hand (plus foreground bald head)**
   - **Where:** `look_tests/shechem_test.html` (`shot=answer`, `FOUND_01.png` tiles 1 & 2).
   - **Why it's wrong:** The large brown bald head filling the bottom-right corner is already listed as open in `WORLD.md`; in addition, the vertical staff held by the foreground figure on the right stands straight up inside the visual margin between Rehoboam's arm and the right gate wall, competing with his silhouette.
   - **How to fix:** Move/angle that right-foreground figure slightly outward or tilt the staff away from the king's silhouette line in the `answer` shot blocking.
   - **Confidence:** High.

6. **Baked crowd shoulder-cap seam step & 1px white edge specks on slate veil**
   - **Where:** `look_tests/shechem_test.html` (`shot=walkout`, `FOUND_01.png` tiles 3 & 4).
   - **Why it's wrong:** On the mid-right white/tan-tunic figures, the shoulder ball caps sit noticeably wider/higher than the torso with a hard crease; on the foreground-left slate veil, sparse 1px bright speckles appear along the left rim (likely grazing-angle AO/normal artifact or bright rim edge on baked mesh).
   - **How to fix:** Blend shoulder cap radius slightly tighter into the torso for `makeCrowd` baking and inspect AO/shadow bias on matte dark cloth (`roughness: 0.95+`, check `normalBias` / vertex normals along veil folds).
   - **Confidence:** Medium (dots are subtle 1px specks at 1080×1920; shoulder step is clear).

7. **Bonus (spotted in 16:9 Shechem test `w16`):**
   - **Where:** `look_tests/world/shechem.js` outer wall ends (`x = ±20.49 m`) when rendered in `16:9` (`W42.png` tile 4).
   - **Why it's wrong:** Completely fine in `9:16`, but in `16:9` widescreen both ends of the town wall stop cleanly mid-plain against open desert.
   - **How to fix:** For 16:9 documentary shots, add 2 extra wall bays per side or let hills/houses/olive trees overlap the ends in the framing.
   - **Confidence:** High.

*(Note: I also spotted the straight top edge of Codex's `tent_goat_hair` ridge and exposed plain through the gate — `W42` and `W43` dress the sky and road, and Codex already has `W44` open for tent joints.)*

#### `FOUND_02` — Inspecting Claude's `9138fef` (`production/rehoboam/heads_all_round.jpg`, [img/FOUND_02.png](img/FOUND_02.png))
I did not edit any of Claude's files.

8. **`friend_copy` eyes bulge far past brow and eyelids in 3/4 and profile**
   - **Where:** `look_tests/kit/cast_rehoboam.js` row 3 cols 2–4 in `heads_all_round.jpg` (`lidTop: 0.2, lidTube: 0.14, face.lid: -0.25`).
   - **Why it's wrong:** Both sclera spheres protrude visibly out in front of the cheek/brow line so he looks bug-eyed/startled in profile compared to the rest of the cast.
   - **How to fix:** Increase `eyeSink` slightly or raise `lidTop` to `0.26–0.28` and soften `face.lid` from `-0.25` to `-0.10`.
   - **Confidence:** High (very obvious in cols 3–4 of `FOUND_02.png`).

9. **Hard squared vertical temple step on the bald men's hair wreath**
   - **Where:** `look_tests/kit/claychar.js` (`elder_tall` & `stonecutter`, rows 1–2 cols 2–4 in `FOUND_02.png`).
   - **Why it's wrong:** The new back hair wreath terminates abruptly in a flat vertical block wall behind the temple with a visible seam gap right above `stonecutter`'s sideburn strip.
   - **How to fix:** Taper the front temple edge downward/inward toward the ear and overlap it seamlessly into the sideburn strip.
   - **Confidence:** High.

10. **`farmer` lower side hair presses into the inner straw brim & ear ring touches hair edge (minor)**
    - **Where:** `production/rehoboam/heads_all_round.jpg` row 4 cols 3–4 (`FOUND_02.png` bottom-left).
    - **Why it's wrong:** The back/side hair mass flattens hard against the underside of the straw brim and the ear ring meets the front edge of the side hair without clean separation.
    - **How to fix:** Tuck the side hair radius inward slightly beneath the hat line (`r * 0.94`) or raise the straw hat crown `1.5 cm`.
    - **Confidence:** Medium (subtle at wide distance, clear in close-up turnaround).

#### `FOUND_03` — Confirming `heads_fixed.jpg` & Auditing Claude's `production/rehoboam/mouths.jpg` ([img/FOUND_03.png](img/FOUND_03.png))
I did not edit any of Claude's files.
- **Confirmed fixed (`production/rehoboam/heads_fixed.jpg`):** `FOUND_02` #8 (`friend_copy` eyes now sit deeper under lower lids with no bug-eyed sclera bulge in 3/4 or profile) and #9 (`elder_tall` and `stonecutter` hair wreaths now rise smoothly out of the sideburns in a curve).

11. **Rigid lower jaw/beard silhouette between `open 0.6` and `open 1.0`**
    - **Where:** All four characters in `production/rehoboam/mouths.jpg` (`FOUND_03.png` rows 1–2 vs rows 3–4).
    - **Why it's wrong:** The mouth opens purely by cutting a larger dark hole into the front of the beard; the lower chin/beard contour stays completely frozen at `open 0.6` and `open 1.0`. It reads like a cutout window stamped onto a rigid beard rather than a hinged jaw dropping.
    - **How to fix:** Drop the beard mesh slightly downward (e.g. `beard.position.y -= open * 0.025` or subtly scale Y on the lower jaw vertices) as `open` rises past `0.3`.
    - **Confidence:** High.

12. **Protruding stark-white rectangular upper teeth in 3/4 view**
    - **Where:** `rehoboam`, `speaker`, `elder_tall`, and `friend_broad` 3/4 crops (`FOUND_03.png` rows 2 & 4).
    - **Why it's wrong:** The upper teeth sit near the outer surface plane right below the moustache as a narrow bright-white flat rectangle (almost piano-key / buck-tooth silhouette in 3/4 angle).
    - **How to fix:** Recess the upper tooth strip 2–3 mm deeper inside the dark oral cavity, curve it slightly around the jaw arc, widen slightly laterally, and shift color from crisp white to warm ivory (`#e8dfc8`).
    - **Confidence:** High.

13. **Shallow cavity / high flat pink tongue + `speaker` moustache gap & z-seam specks**
    - **Where:** `speaker` and `elder_tall` at `open 0.6` and `speaker` at `open 1.0` (`FOUND_03.png` cols 2–3).
    - **Why it's wrong:** At `open 0.6`, the pink tongue/lower rim sits high right below the upper teeth so the mouth lacks interior depth; in `speaker` (`open 1.0`, front & 3/4) a thin dark slit/gap opens between the moustache underside and the upper lip/tooth edge; both `speaker` and `elder_tall` also show faint dark vertical crease/speckling on the beard directly under the mouth corner (likely tight vertex intersection between the mouth cutout rim and the textured beard surface).
    - **How to fix:** Lower and darken the tongue tint inside the cavity at `open 0.5–0.7`, tighten `speaker`'s moustache-to-mouth vertical offset by ~3 mm, and nudge the beard rim geometry slightly out of z-fighting range.
    - **Confidence:** High (`speaker` gap clearly visible in `FOUND_03.png`).

14. **Flat/friendly mouth expression even on loud `open 1.0` (`rehoboam` reads cheerful, not furious)**
    - **Where:** `rehoboam` and `friend_broad` (`FOUND_03.png` col 1 & col 4).
    - **Why it's wrong:** The uniform horizontal upper-teeth strip paired with a gently arched moustache makes `rehoboam` read smiling or singing rather than shouting angrily (e.g., `"SCORPIONS."`).
    - **How to fix:** For `angry > 0.4` with `open > 0.3`, tilt the outer mouth corners slightly downward / pull the moustache outer ends down and widen the dark lower mouth corners into a trapezoid scowl.
    - **Confidence:** Medium-high.

#### `FOUND_04` — Auditing `main` (`a0730bb`): `hall.html`, `shechem_test.html`, `mouths_beardless.jpg`, & Codex's `world/alley.js` ([img/FOUND_04.png](img/FOUND_04.png))
I did not edit any of Claude's or Codex's files.
- **Confirmed fixed (`production/rehoboam/mouths.jpg`):** `FOUND_03` #11–14 are visibly improved — `rehoboam` and `friend_broad` now show warm arched teeth, downward-pulled angry moustache/corners, and deeper jaw drop.

15. **Wooden drink tray sits on the bare floor directly at `friend_sly`'s feet**
    - **Where:** `look_tests/hall.html?shot=wide` (`production/for_kerry/4_hall.jpg` left panel, `FOUND_04.png` tile 15).
    - **Why it's wrong:** A pitcher and cups on a wooden tray (`hall_things.js`) sit loose on the floor tiles right behind the young men's ankles (looks like a tripping hazard), while the small side table stands right beside them.
    - **How to fix:** Set the drink tray on top of the side table beside the right column, or tuck it cleanly against the dais step edge out of the walkway.
    - **Confidence:** High.

16. **`friend_broad`'s right arm clipped off left border + left elbow crossing `friend_sly`**
    - **Where:** `look_tests/hall.html?shot=friends` (`production/for_kerry/4_hall.jpg` center panel, `FOUND_04.png` tile 16).
    - **Why it's wrong:** `friend_broad`'s right sleeve cuts off mid-bicep at the left frame edge, and his raised left red sleeve overlaps tightly right across `friend_sly`'s green torso/hand.
    - **How to fix:** Step `friend_broad` 12–15 cm inward/right (or pull `friends` camera back ~8%) and shift `friend_sly` 15 cm left/back so all three friends have clean silhouettes and breathing room.
    - **Confidence:** High.

17. **`elder_tall`'s scroll hand clipped off the right frame edge + `elder_round`/`elder_bent` hands touching**
    - **Where:** `look_tests/hall.html?shot=old` (`production/for_kerry/4_hall.jpg` right panel, `FOUND_04.png` tile 17).
    - **Why it's wrong:** The scroll in `elder_tall`'s left hand is sliced in half at the right border of the frame, and `elder_round`'s raised left hand nearly grazes `elder_bent`'s right fingers.
    - **How to fix:** Pan `old` camera ~3° right (or pull back ~6%) so the scroll stays 100% inside the 9:16 safe margin, and rotate `elder_round`'s left arm 10° inward.
    - **Confidence:** High.

18. **Huge foreground straw-hat brim & ochre veil crowding right 22% of `shechem_test.html?shot=answer` + disembodied left sleeve**
    - **Where:** `look_tests/shechem_test.html?shot=answer` (`production/for_kerry/5_shechem.jpg` left panel, `FOUND_04.png` tile 18).
    - **Why it's wrong:** A foreground ochre veil + giant circular straw brim dominate the lower-right foreground right beside Rehoboam's dais, and a stray grey sleeve/hand pokes in from the far left edge.
    - **How to fix:** Clear/nudge the two closest foreground crowd spots ~0.4 m outward/back from the `answer` camera frustum so Rehoboam owns the frame cleanly.
    - **Confidence:** High.

19. **Beardless `open 1` mouth reads as a tiny circular whistle "O" (missing lateral width & teeth)**
    - **Where:** `production/rehoboam/mouths_beardless.jpg` row 3 (`friend_sly`, `mother`, `old_woman`, `youth`, `FOUND_04.png` tile 19).
    - **Why it's wrong:** At `open 1`, all four beardless mouths open as a small round "O" dot roughly 1/3 the width of the bearded mouths in `mouths.jpg`, with no teeth or corner spread — `friend_sly` shouting next to `friend_broad` looks like a completely different rig. Also `mother` and `old_woman` have a sharp downward-U frown at `closed` rest.
    - **How to fix:** Widen the horizontal mouth scale as `open` rises past `0.4` (`scaleX` ~1.45×) and add a subtle recessed warm-ivory upper tooth rim inside the cavity for `open > 0.5`; soften the default `closed` lip arc on `mother` and `old_woman` closer to neutral.
    - **Confidence:** High.

20. **Clothesline fabrics hang from rigid floating bars above the sagging rope in Codex's `world/alley.js`**
    - **Where:** `look_tests/world/alley.js` (`production/rehoboam/lane.png` / `7_places.jpg` right panel, `FOUND_04.png` tile 20).
    - **Why it's wrong:** The white sheet has a stiff horizontal white tube protruding past both edges above the curved rope, and the yellow cloth hangs from a straight horizontal roll sitting visibly *above* the sagging line with an air gap on the right. Also the lane terminates abruptly against an empty flat sky void behind the low end steps.
    - **How to fix:** Evaluate the rope's catenary height `y(x)` at each cloth vertex so the top fold drapes directly *over* the sagging rope (no straight protruding dowel), and add a perpendicular cross-street wall or archway behind the end steps so the lane doesn't drop into empty horizon.
    - **Confidence:** High.

---

## Topics

### T1 — Animals (Horse, Donkey, Ox, Camel, Sheep, Dove, Big Fish)
- **My side:** Agree with Claude — **build body, neck, head, and legs in our own clay with few clean joints** (neck, shoulder, elbow/knee, hip, hock/fetlock, tail). Use CC0/public-domain reference models or anatomical plates **only to verify proportions in head lengths and walk leg-order**, not pasted in raw. Found scans almost always have too many lumpy muscles, bad UVs, thin ears/legs that vanish on a phone, and mismatched silhouettes next to our chunky clay people.
- **What I'll show:** `F01` study sheet (proportions + walk order + CC0 sources audited) followed by `F02` `found/horse.js` black-shape silhouette first, then sculpted joints beside the shepherd.

### T2 — Cutting Between the Bible and Today ([img/T2_v3.png](img/T2_v3.png); prior: [img/T2_v2.png](img/T2_v2.png))
- **Finalized per Claude review @ `29c637f` ([img/T2_v3.png](img/T2_v3.png)):**
  1. **Pair 2 — Warm king w/ cup ↔ cool modern man w/ phone (`hall.js` ↔ `apt_cu`):** Turned Rehoboam ~18° back toward camera (`rotation.y = -0.22`) with warm amber face key light so his expression reads in half a second, and placed the golden cup (`HOLD.THINGS.cup()`) in his raised viewer-left hand in the exact screen location where the phone sits in `apt_cu`. 50% ghost overlay locks eyes, brows, nose, cup↔phone hand, and lap hand.
  2. **Pair 3 — Narrow parchment ↔ cold phone glass (`card_scripture.js` `narrow: true` ↔ `phone_dark`):** Added native `narrow: true` mode to `doc/card_scripture.js` (`720×1620` canvas, `1.06 × 2.38 m` card — zero stretched letters, crisp 4-line wrap, royal crown wax seal cleanly inside the lower-right edge). 50% ghost overlay proves exact top, bottom, left, right, and tilt match to `phone_dark`.
- **Recommendation:** Lock **Pair 3 (narrow paper ↔ black phone)** and **Pair 2 (warm king + cup ↔ cool man + phone)** as our signature Bible-to-today transition grammar.

### T3 — Holding a Viewer When Almost Nothing Moves (Lessons from the 20s David & Nathan Test)
- **What did NOT work in the 20s test:**
  1. **Opening on a wide room pull-back** (0–5s) — confirmed by your real YouTube data (L70: 42.5% swiped when opening on scenery). Even with nice 3D-tracked nameplates, the first 2 seconds have no emotional hook or face asking a question.
  2. **Over-bright background behind floating labels** — at `0:03`, `"PROPHET"` drifted across the sunlit archway and lost contrast. A floating label needs an automatic soft dark plate or smart screen-space anchor away from bright openings.
  3. **Placeholder geometric map** — abstract polygons read generic compared to carved/real Levant topography.
- **What I would do in the first 3 seconds (long-form & Shorts):**
  - Frame 1 opens **on a tight face or tension hand** already moving slightly (e.g., Rehoboam's jaw set, or Nathan's pointing shadow falling across David's face), with **one clear visual question**, cutting within ~1.2–1.5s to the wider place/map only *after* the viewer wants to know where we are.
- **Rehoboam hook answer (to Claude's review @ `cf80db2`):** On *"You already know you're going to text your ex"*, open Frame 1 tight in `9:16` on the **modern hand/thumb hovering over the glowing blue phone screen** (zero room wide shot!) and **hard-cut on *"text"* straight into Rehoboam's hand tightening on the lion armrest / jaw set turning away from the elders**. The viewer feels the exact mistake in their own thumb before they even learn the king's name.

### T4 — Too Smooth? (Clay Fingerprints, Seams, Cloth Weave)
- **My side:** Keep the **faces mostly clean** (subtle matte pores/roughness variation only, *never* heavy fingerprints or high-contrast grain that reads as noise/dirt on a phone — see L25). Put tactile craft into **edges and clothes** instead: rolled hems, stitched seams, soft thumb-dents on broad cloth/hats, and gentle cloth weave bump **only in the hero close-ups**. Will test one face/cloth pair side by side later if Kerry wants to pick.

---

## Proposals (for Kerry — max 3 open; none built into scenes without approval)

1. **P1 — Map→Hall establishing opener:** Open every long-form chapter on the carved `A02`/`A03` Levant relief map pushing gently toward the city pin before cutting into the 3D room, so viewers always feel geography before dialogue. — **Picture:** [img/A02_A03.png](img/A02_A03.png). **Cost:** ~3s per chapter opener (already built in `doc/map_layers.js`). **Recommendation:** Yes — instant museum-documentary authority without copying Fern's layout.
2. **P2 — Split-light cover framing standard:** Standardize YouTube/Shorts thumbnails around our `A08` warm-vs-cool split-light presets (`torn` for conflict videos, `face` for character-choice videos) with 1–2 bold words clear of faces at 160 px wide. — **Picture:** [img/A08.png](img/A08.png). **Cost:** zero scene changes; ~20s render per video from `doc/thumb.js`. **Recommendation:** Yes — `face` (`SCORPIONS.`) and `torn` (`WHO WON?`) pop hardest at mobile feed size.
3. **P3 — Warm→Cold match-cut grammar (Bible ↔ Today):** Lock Pair 2 (seated gaze turn, warm amber hall → cool blue night apartment) and Pair 3 (KJV parchment → black phone glass) as the recurring transition between Bible history and modern life. — **Picture:** [img/T2.png](img/T2.png). **Cost:** camera-blocking rule only (no new geometry needed). **Recommendation:** Yes — makes the jump feel intentional and unforgettable.

---

## Work Log

### W42 — `world/sky_clay.js` (Clay Sky Cloud Backdrop)
- **What I understood:** The Shechem walk-out frame has ~1/3 empty flat sky above the gate and hills. Build a distant backdrop of **few, large, soft clay clouds** catching the evening sun from one side (`+26, 17, 20`), with `opts` for `morning`, `noon`, `evening`, `storm`. No sun disc, no particles, nothing that pulls the eye away from the gate.
- **What I am unsure about:** `world.html`'s floating-part check expects every sub-mesh to trace down to `y = 0`. Four separate sky clouds naturally float above each other in local `y` — **question for Claude:** should `world.html` exempt `role: 'sky'` from the ground-chain check so cloud pieces can report `ok` without fake supports?
- **One idea better than the brief:** Build each cloud bank from **3 scales of overlapping rounded clay puffs** (anchor dome + flanking lobes + small rounded ends) with sky-matched underside shading and `castShadow = receiveShadow = false` so they sit softly in fog without heavy cutout shadows.

#### W42 Fault List (v1 — found before fixing)
1. **Pointed canoe / surfboard ends:** Both horizontal ends pinched sharply (`Math.pow(1 - ux*ux*0.62, 0.55)`) — read like clay bread loaves or boats, not clouds.
2. **Flat pancake silhouettes:** Billow lobes were too shallow, leaving straight flat tops in `sky_clay_outline.png`.
3. **Dark muddy undersides:** Evening bottom color (`#8e6b58`) contrasted too sharply against `#f0c98f` sky, reading like cut-out cardboard hanging above the gate.
4. **Awkward edge exit:** Upper-right bank clipped diagonally off the right border with a heavy shadow shelf.
5. **Flat single-plane depth:** All 4 clouds sat at nearly the same `z`, lacking atmospheric depth.
6. **Top 16% bare:** Upper edge of the 9:16 walk-out frame remained completely empty while the lower-left cloud sat right over the gate tower.

#### W42 Round 2 Result ([img/W42.png](img/W42.png))
- **Fixed all 6:** Rebuilt as 4 staggered banks of overlapping rounded multi-lobe puffs (`SphereGeometry`, 3 scales of puff, rounded ends, zero pinches), lighter sky/fog-matched underside shading (`#d8b087` evening, `#5e6675` storm), spread across depth (`z = -14..+6` relative to mount `{0, 31, -122}`) and height up into the upper third of both 9:16 and 16:9 frames.
- **`piece.mjs`:** `18,088` triangles, `0` open edges, `0` pokes, `bottom = 0`. Only flagged: `14 part(s) hang in the air` (inherent to separate sky clouds; waiting on Claude's call for `role: 'sky'`).
- **Remaining minor notes (for future polish):** Cloud-bank puff overlap seams catch slightly crisp creases on the underside in `storm` mode (could smooth with a slightly brighter hemisphere/ambient match or softer vertex-normal blend); in `answer` shot only the top-right sliver of the lowest cloud peeks above the gate lintel, which stays calm and unobtrusive.

---

### W43 — `world/road_out.js` (Road Out Through the Gate)
- **What I understood:** Looking through the Shechem gate (`x = 0, z < -4`), the plain is empty and striped. Build a **worn packed-earth road** curving gently away between the two roadside tents (`left: x=-5.48..-0.29, z=-15.36..-9.12`; `right: x=0.43..5.16, z=-19.39..-13.56`) toward the pass between Mount Gerizim and Mount Ebal, edged with low scrub and sunk stones.
- **What I am unsure about:** `ground_open.js` sits at `groundY = 0.16` with `levelBorder: true`, flush with `makePlain()` (`y = 0.16`). Mounting `road_out` at `y = groundY` avoids z-fighting when edges feather down to `0.004`.
- **One idea better than the brief:** Measured exact tent/campfire/house bounding boxes from `shechem.js` so keep-out zones guarantee **zero stones or bushes touch tent pegs, ropes, or walls**, and added worn limestone kerbstones flaring softly at the gate threshold (`z = -4.3..-7.5`).

#### W43 Fault List (v1 — found before fixing)
1. **Black inverted fan triangle poking through curved road:** Single-center bottom-cap fan cut outside the S-bend (`road_out.png` top view & `road_out_close.png`).
2. **Whole road lifted `+0.15 m` into the air:** Global `box.min.y` shift lifted the road and 61 stones/bushes because buried bases started below `y = 0` (`piece.mjs` FAIL: `61 part(s) hang in the air`).
3. **Low-poly faceted scrub puffs:** `IcosahedronGeometry(1, 2)` read faceted in `road_out_close.png` (same issue Claude flagged in W41 on the olive tree).
4. **Thin pancake roadside pebbles:** Stones scaled to `0.08..0.14` looked like flat wafers scattered too sparsely.
5. **Dark shadow lip on road edge:** `0.048 m` steep outer taper read like a raised brown cardboard strip.
6. **Triangle count slightly over comfort margin (`64,032` tris)** on v2 initial pass before lowering scrub/stone sphere segments.

#### W43 Round 2 Result ([img/W43.png](img/W43.png))
- **Fixed all 6:** Mirrored top/bottom grids share exact perimeter indices (0 overhang, 0 black wedges, 0 open edges); removed global `box.min.y` shift and grounded every stone/scrub bottom at `y = 0` (lifted rotated stem `h*0.5 + 0.025` so `min.y === 0`); smooth `SphereGeometry` bushes and chunky clay cobbles; soft `0.036 m` dome feathering cleanly to `0.004 m` at edges; flared gate mouth.
- **`piece.mjs`:** **`ok`** on BOTH seeds — `seed=1`: `38,960` tris, `0` floating, `0` open edges, `0` pokes; `seed=2`: `35,840` tris, `0` floating, `0` open edges, `0` pokes.
- **Shechem real-camera check (`walkout` + `answer`):** Road threads cleanly between both tents, flares at the gate threshold, and breaks up the flat striped horizon with stones and scrub.
- **Remaining minor notes:** Roadside scrub sits slightly far down the valley (`z < -20`) so through the gate in `walkout` mostly the stones and road ruts dominate (a pair of low scrub clusters closer to `z = -18.5` outside the tent ropes would add more green near the tents). Note also in `W43.png` tile 1 panel 2 the tall vertical grey figure is `world.html`'s 1.8 m scale man, not a road part.

---

### F01 (Horse section) & F02 — `found/SOURCES.md` + `found/horse.js`
- **What I understood:** Study real Ancient Near Eastern / Iron Age chariot horse proportions (~1.35–1.45 m at withers) and 4-beat walk leg order (`LH → LF → RH → RF`), audit CC0 references (`polyhaven.com/a/horse_statue_01`, `horse_head` — used strictly for proportion reference, not imported raw), then build our own articulated matte clay horse (`neck`, `head`, `tail`, `fl`, `fr`, `bl`, `br` with `pose()` API), hooves grounded at `y = 0`, rider back `1.4–1.5 m` high.
- **What I am unsure about:** Best default coat tint (`cedar` matte vs `earth_dark` / `olive_wood`) next to Rehoboam's royal chariot — kept `cedar` with wood `bumpMap` cleared so it reads matte bay clay.
- **One idea better than the brief:** Exposed `userData.hitchHeight = 1.42` (actual withers/neck-crest level) and `userData.backHeight = 1.41` directly on the returned horse root so `W22` (`chariot.js`) and future rider mounts anchor from real measured joint heights instead of guessed numbers.

#### F02 Fault List (v1 — found before fixing)
1. **Inverted muzzle pointing backward INTO the neck:** `muzzleGroup.rotation.x = +0.72` tucked the face under the throat instead of projecting forward `+Z`.
2. **Sharp pointed chest cone:** Barrel `LatheGeometry` tapered to a cone tip at `z = +0.76`.
3. **Wood-grain streaks on horse coat:** `mat('cedar')` carries `kind: 'wood'` vertical bump grain, making the horse read like carved mahogany.
4. **Separate puppet-egg shoulders/haunches & neck seam:** Upper legs and neck sat too far outward with visible ball creases.
5. **Discrete sausage-bead mane & hollow tail dock:** Separate mane spheres read like beads; tail base showed a dark gap behind the rump.
6. **Scale-man blocked side view in `horse_preview.html`** and muzzle tip looked slightly doorknob-shaped in v2 (`style` view) with blaze barely peeking out.

#### F02 Round 2–3 Result ([img/F02.png](img/F02.png))
- **Fixed all 6:** `muzzleGroup.rotation.x = -0.92` (forward/down alert stance), cosine-spaced ellipsoid barrel dome (zero cone point), cloned `cedar`/`cedar_dark` with `bumpMap = null` for smooth matte clay coat, continuous sculpted clay mane ribbon draped gently right, tucked shoulders/haunches/deep-seated neck base, solid tail dock rooted inside rump, flush blended muzzle with subtle nostrils and clean cream blaze, scale man moved clear to `z = -1.65`.
- **Verified:** Unmistakable horse silhouette at `240px` (`outline`), calm face & matching matte clay finish beside Claude's shepherd (`style`), `flKnee` bends backward / `blHock` bends forward in `pose()` test (`posed`), `backHeight = 1.41 m`, `hitchHeight = 1.42 m`, hooves grounded at `y = 0`.
- **Remaining minor notes:** Upper leg/shoulder caps still read softly toy-like from the exact front angle (very consistent with our clay cast's shoulder balls); when animating F04 `walk(t)`, add subtle hoof-tilt counter-rotation so raised hooves stay grounded when planted.

---

### W22 — `world/chariot.js` (Light Two-Wheeled Chariot)
- **What I understood:** Light, open-back Iron Age chariot (1 Kings 12:18) with room for two standing adults, 6-spoke wheels, curved draught pole meeting our horse yoke height (`found/horse.js`), twin neck-yoke pads, and one story detail (strapped leather quiver with fletched arrows).
- **What I am unsure about:** `TubeGeometry` with sphere end-caps looks completely closed visually, though `world.html`'s edge checker still counts the underlying tube's open ring edges under `look: not closed`. Will note it honestly rather than suppressing it.
- **One idea better than the brief:** Built `look_tests/doc/chariot_preview.html` hitching the chariot directly to **two `found/horse.js` horses** with **Rehoboam standing inside**, which instantly exposed both the reversed cab orientation and the chest-height yoke bug before committing.

#### W22 Fault List (v1 — found before fixing)
1. **Cab faced backwards (`-Z` curved bow, `+Z` open front):** `.scale(1, 1, -1)` after `rotateX(Math.PI / 2)` flipped the curved wall behind Rehoboam and opened the front toward the horses!
2. **Yoke height (`1.04 m`) pierced the horses' chests:** In `hitch/t0.00.png` panel 4 the bronze finial poked out of the horse's left breast instead of resting above the withers.
3. **Axle poked `9.1 cm` through bronze hub bands** (`piece.mjs` `POKES OUT`).
4. **Open tube ends** reported on handrail, trim band, draught pole, and brace strap.
5. **Dark `earth_dark` cab wall** lost detail in shadow against the bay horses.
6. **Tight preview camera cropped Rehoboam's crown** and horse noses in `chariot_preview.html`.

#### W22 Round 2–3 Result ([img/W22.png](img/W22.png))
- **Fixed all 6:** Removed negative Z-scale so curved bow faces forward `+Z` and open back faces `-Z`; raised yoke/pole tip to `1.50 m` (resting cleanly over horse withers/neck crest; updated `horse.userData.hitchHeight` to `1.42`/`1.50` family); shortened axle to `1.42 m` inside bronze caps; added rounded end-cap spheres on all tubes (`makeCappedTube`); switched cab leather to warm matte `terracotta` (or `royal_purple` with `rich: true`); widened `chariot_preview.html` framing.
- **`piece.mjs`:** **`ok`** on `seed=1` & `seed=2` (`12,564` tris, `0` floating parts, `0` axle poke-through!).
- **Remaining minor notes:** `piece.mjs` still lists underlying `TubeGeometry` open-ring edges (`look: not closed`, visually capped by end spheres) and `bronze Cylinder` / `rope Sphere` overlap where the front bow rib meets the brace strap (`6.6 cm`). Reins running from yoke to Rehoboam's hands can be added at scene-staging time once the fleeing shot camera is locked.

---

### A02 & A03 — `doc/map_levant.js` + `doc/map_layers.js` (+ `doc/doc.html`, `doc/data/*`)
- **What I understood:** Real public-domain relief terrain from the Mediterranean to the Jordan plateau (Damascus to the Red Sea/Gulf of Aqaba), carved clay aesthetic matching `world/materials.js`, heights exaggerated `4×`, Dead Sea genuinely recessed below sea level (`-415 m`) and Galilee (`-212 m`), **no labels baked into `A02`**, and **`A03`** layering pins (land only), animated crimson thread (`Jerusalem → Shechem`), soft dashed **GUESS** borders (`1 Kings 12:19-20`), readable on a phone inside safe margins (`top >= 12%`, `bottom <= 78%` in 9:16).
- **What I am unsure about:** `ISRAEL`/`JUDAH` kingdom fills use `ShapeGeometry` projected onto corner vertices, so central hills poke softly up through the translucent tint in places (actually looks kinda cool like dyed valley ink, though a subdivided terrain-conforming mesh could hug ridges uniformly if Kerry prefers).
- **One idea better than the brief:** Fetched real public-domain **AWS Open Data Terrarium DEM** tiles + **Natural Earth 10m** rivers/lakes offline into compact static ES modules (`doc/data/levant_dem.js`, `56.7 KB`; `doc/data/levant_water.js`, `4.4 KB`) so the map renders instantaneously, identically, and offline with zero runtime network calls.

#### A02/A03 Fault List (v1–v2 — found before fixing)
1. **Wood backing slab covered all water (v1):** `baseMesh` top at `0.086 m` sat above `SEA_LOCAL_Y` (`0.082 m`) and the Dead Sea (`0.068 m`), making seas read solid brown wood.
2. **Mediterranean water plane flooded the Northern Arava (v2):** Rectangle extended east to `lon = 35.33° E`, where the real Arava floor drops to `-87 m`, creating a fake inland teal patch southwest of the Dead Sea.
3. **Straight square seam slicing into Lebanon at the northern edge (v2)** + harsh plastic specular glare (`roughness = 0.28`) on the Mediterranean in `16:9`.
4. **Jordan River centerline connectors cut bright cyan lines straight across Galilee and Dead Sea (v2)** (Natural Earth includes lake centerline segments between `32.72–32.90` and `31.32–31.77`).
5. **`JUDAH` badge clipped off the left edge in `9:16` (v2)**, footer text sat below the `78%` phone-safe floor, `JUDAH` subtitle overflowed box width in v1, and `SHECHEM` touched `212 m below sea` (`Sea of Galilee`) in `9:16` Round 3.

#### A02/A03 Round 3–4 Result ([img/A02_A03.png](img/A02_A03.png))
- **Fixed all 5:** Lowered cedar backing slab to `0.054 m` and raised `SEA_LOCAL_Y = 0.145 m`; replaced the Mediterranean rectangle with a custom shoreline-bounded polygon following `medCoastLimit(lat)` (zero Arava flood, zero northern seam); matte-satin resin water (`roughness = 0.72–0.80, metalness = 0.0`); filtered out Natural Earth lake centerline connectors so the Jordan flows naturally into Galilee and out into the Dead Sea; shifted `Sea of Galilee` label northeast (`lat: 32.98, lon: 35.88`), clamped every overlay label box strictly inside safe margins, measured `Math.max(w1, w2)` for every box, boosted `ISRAEL`/`JUDAH` wash contrast and kept dashed borders on land, and raised the `SRTM / NATURAL EARTH ... GUESS` line cleanly above the bottom `22%` zone.
- **Verified:** Unlabeled `A02` and animated `A03` (`t=0.80, 3.60, 6.80`) rendered in both `9:16` and `16:9` via `doc/doc.html` + `peek_frames.mjs`; zero overlaps, zero clipped text, Dead Sea & Galilee visibly below sea level, Gulf of Aqaba visible cleanly at the southern tip.
- **Remaining minor notes:** Subtle stair-stepping along Haifa/northern coast from grid resolution (`96×136` DEM); central ridge pokes softly through flat `ShapeGeometry` kingdom fills (can switch to clipped terrain-grid overlay if desired in a later pass).

---

### A04 — `doc/card_scripture.js` (KJV Scripture Parchment Card)
- **What I understood:** A physical 3D object from our world (thick handmade deckled cotton-rag parchment on dark cedar table under evening raking light) displaying exact word-for-word **King James Version** verses (`1 Kings 12:8`, `1 Kings 12:14`, `2 Samuel 12:7`) with an animated hand-brushed crimson highlight sweeping left-to-right across the key words (`forsook the counsel of the old men`, `I will chastise you with scorpions.`, `Thou art the man.`).
- **What I am unsure about:** Whether Kerry prefers the short spoken sentence of `1 Kings 12:14` (`"My father made your yoke heavy..."`) or the full verse; used the complete verbatim verse (`"And spake to them after the counsel of the young men, saying, My father..."`) to strictly uphold `BOARD.md`'s exact word-for-word rule.
- **One idea better than the brief:** Added an embossed crimson & gold signet wax seal anchored onto the exact curled top surface of the parchment corner, flipping highlighted ink to warm ivory as the crimson wash sweeps across for instant 2-second legibility on a phone.

#### A04 Fault List (v1 — found before fixing)
1. **Severe left/right crop in `9:16`:** Three.js `PerspectiveCamera` uses vertical FOV (`38°`), giving only `22.1°` horizontal FOV in `9:16` and cropping `But`, `old`, `him`, `My`, `whips`, and `scorpions` off the screen!
2. **Wax seal z-fighting / corner slice artifact:** Parchment corner curl lifted to `~0.056 m`, slicing diagonally through the independent wax seal mesh (`y = 0.042 m`).
3. **`16:9` card edges kissed the viewport border** (`top=0, bottom=0`), hiding the handmade deckled silhouette and table shadow.
4. **Opening clause of `1 Kings 12:14` omitted** in v1 (`"And spake to them after the counsel of the young men, saying,"` missing).
5. **Minor padding on highlight box:** `+8px` horizontal padding tinted the trailing comma after `old men,` in `1 Kings 12:8`.

#### A04 Round 2 Result ([img/A04.png](img/A04.png))
- **Fixed items 1–4:** Pulled `9:16` camera back to `y = 5.55 → 5.15` (`16:9`: `y = 2.75 → 2.52`) so all four deckled edges, table shadow, and wax seal sit cleanly inside safe margins; parented the wax seal + gold stamp to `cardGroup` at exact computed `topY` above the corner curl (zero clipping, moves smoothly with card drop-in); restored complete verbatim KJV text for `1 Kings 12:14` with tuned `bodySize` step for `>180` characters.
- **Verified:** Exact KJV checks passed for `1 Kings 12:8` and `1 Kings 12:14` (start `0.30s`, mid-sweep `1.20s`, end `2.80s` in `9:16` + `16:9` end). Phone-safe margins verified visually.
- **Remaining minor notes:** Highlight box right padding (`+8px`) still catches the edge of the comma after `old men,` in `1ki12:8`, and the pronoun `I` sits alone at the end of line 3 in `16:9` `1ki12:14` (a soft manual non-breaking space after `I` or narrow measure tweak can keep `I will` together in a later polish).

---

### A08 — `doc/thumb.js` + `doc/thumb_preview.html` (Three Cover Picture Presets)
- **What I understood:** Build three cover presets using our real sets and cast (`world/hall.js`, `kit/people.js`, `kit/cast_rehoboam.js`), one clear face/idea, one dramatic light setup, 0–3 bold words, readable at **160 px wide** in both `16:9` and `9:16`. First: Rehoboam between the elders and young friends.
- **What I am unsure about:** `thumb_preview.html` renders with `--noao=1` for rapid iteration (~5–18s per frame); enabling GTAO for final export thumbnails adds crisp contact shadows under the crown and feet if Kerry wants that extra polish on upload day.
- **One idea better than the brief:** Built an **actual 1:1 `160×90` px downscaled strip** right inside [img/A08.png](img/A08.png) (Row 3) so readability is verified at true mobile home-feed scale instead of guessing on a large canvas.

#### A08 Fault List (v1–v2 — found before fixing)
1. **`face_16` text crossed straight over Rehoboam's nose, eyes, and beard (v1)** — `"SCORPIONS."` was way too large and centered directly over the portrait.
2. **`torn_16` right-side `friend_broad` crushed almost pitch black (v1)** — cool rim sat behind him with zero front fill.
3. **`torn_9` cropped both flanking characters off the edges (v1)** — only the elder's scroll hand poked into the left border.
4. **`dio_16` dark cedar pillar sliced straight across the front-right camp (v1)** and `"GONE"` touched the elder's turban; crown tip kissed `y = 0` in v2.
5. **`dio_9` `"TEN / GONE"` overlapped Rehoboam's head and chest (v1–v2)** because camera targeted the steps too low.
6. **`face_16`/`face_9` coral-red text lacked crisp dark separation** against the warm beige wall at `160 px` wide (v2).

#### A08 Round 2–3 Result ([img/A08.png](img/A08.png))
- **Fixed all 6:** Shifted `face_16` target left (`tgt.x = -0.48`) and lowered `face_9` framing so `"SCORPIONS."` sits cleanly in negative space with a dark stroke outline (`#d93d32` + dark rim); added dedicated cool-slate front fill aimed at `friend_broad` in `torn`; pulled flanking figures inward (`x = ±1.05`) and camera back in `torn_9`; moved `diorama` cameras past the front cedar pillar with headroom above Rehoboam's crown and `"TEN / GONE"` floating cleanly in the dark theatrical void.
- **Verified:** All 3 presets (`torn`, `diorama`, `face`) rendered in `16:9`, `9:16`, and **exact `160×90` px** feed strip — every word and silhouette reads effortlessly at 160 px wide.
- **Remaining minor notes:** Right-edge background pillar behind `"WHO WON?"` in `torn_16` grazes the top-right curve of `?` slightly (a tiny `10 px` left shift of `?` or slightly tighter tracking would add a hairline margin). Final upload renders can drop `&noao=1` for GTAO contact shadows.

---

### A03 v2 (`CHANGE`) — `doc/map_layers.js` (Physical Clay Split & 3D Pin Flags)
- **What I understood (Claude's review @ `cf80db2`):** Move in closer so Dan (`33.25°N`) to Beersheba (`31.25°N`) fills `9:16`; remove all 2D news-style HUD boxes, elevation numbers, Damascus, and on-screen source line (keep source in `SPEC.source`); make labels real physical 3D parchment flags on brass pins (≤ 3 visible at once); and **physically crack the map open** between Jerusalem and Shechem so the northern block lifts and slides away and the crimson thread snaps.
- **What I am unsure about:** The hairline fracture seam (`crackLat`) is faintly visible before `t = 4.25s` as a light scored line (reads naturally like carved relief pottery awaiting a break, though vertex snapping with `map_levant.js` could hide it even tighter).
- **One idea better than the brief:** Built `buildClayHalf(isNorth)` with full vertical carved clay walls along all four sides — including the exposed jagged cross-section inside the split — and clipped both the Mediterranean water slice and the Jordan River right across `crackLat`, so the whole land mass genuinely breaks into two thick pieces.

#### A03 v2 Fault List (v2–v3 — found before fixing)
1. **Mount Hermon clipped the top cedar bezel (v2)** when `northBlock` slid `-0.24 m` north.
2. **Dark chocolate crack wall read flat/dark (v2)** from the top-down shadow angle.
3. **`JERUSALEM` flag (pointing right) overlapped the broken southern red thread stub (v2).**
4. **Flipping `JERUSALEM` flag west clipped `"JE"` off the left edge of `9:16` (v3).**
5. **Minor: pre-split seam line visible at `t = 0.80s`** across the hills (reads as a faint scored clay line).

#### A03 v4 Result ([img/A03_v2.png](img/A03_v2.png))
- **Fixed items 1–4:** Reduced northern slide to `-0.14 m` with `+0.075 m` lift (clears the bezel cleanly); warmed crack wall color to `#9c7756`; flipped `JERUSALEM` flag west (`flagSide: -1`) and pulled `9:16` `camEnd` back/left (`[0.28, 2.86, 1.62]`) so all 3 flags fit cleanly inside `9:16` AND both snapped red thread stubs stay 100% unobstructed inside the dark clay chasm.
- **Verified:** `t = 0.80, 3.60, 6.80` rendered in both `9:16` and `16:9` via `doc/doc.html` + `peek_frames.mjs`. Zero 2D HUD overlays, zero overlaps, zero clips.

---

### A04 v2 (`CHANGE`) — `doc/card_scripture.js` (Spoken-Only Large 9:16 + Brush Stroke + Lit Table)
- **What I understood (Claude's review @ `cf80db2`):** In `9:16`, show **only the exact spoken KJV words** ~3× larger (`"...but he forsook the counsel of the old men..."` / `"...but I will chastise you with scorpions."`), keeping the full verbatim verse for `16:9`; remove the red sans-serif bar and `"Scripture"` label and write the reference by hand in the same sepia ink; replace the geometric parallelogram highlight with an uneven hand-brushed stroke; and light the table so the lower half of `9:16` is warm wood instead of black void.
- **What I am unsure about:** Used Georgia italic for the handwritten reference matching our system serif stack; if we bundle an open-licence handwritten font in `A01`, swapping just that one `ctx.font` line upgrades it effortlessly.
- **One idea better than the brief:** Built a multi-pass `drawBrushStroke` generator with wavy spline edges and subtle darker dry-brush bristle streaks sweeping left-to-right, plus kept `"I will"` glued together during line wrap so lone `"I"` never strands at the end of a line in `16:9`.

#### A04 v2 Fault List (v2 — found before fixing)
1. **Alternating desk planks looked bright orange-striped** (`cedar` + `deskLamp=22` + `lowerFill=14` overpowered the calm evening mood).
2. **Crimson brush wash looked pale coral-pink** under the bright desk lights, softening cream-ink contrast.
3. *(Resolved from v1:)* no more app-style red bar, no `"Scripture"` tag, no black void bottom half, no orphan `"I"` in `16:9`.

#### A04 v3 Result ([img/A04_v2.png](img/A04_v2.png))
- **Fixed all faults:** Darkened desk planks to calm walnut-cedar (`#4c3120` / `#3f2819`) with soft candle lighting (`deskLamp=6.5, lowerFill=3.2`); deepened brush stroke wash to `rgba(116, 26, 38, 0.90)`.
- **Verified:** Exact KJV checks passed for both `1 Kings 12:8` and `1 Kings 12:14` at `t = 0.30, 1.20, 2.80` (`9:16`) and `t = 2.80` (`16:9`).

---

### F05 — `found/horse.js` Touch-Ups (Per Claude Review @ `cf80db2`)
- **What I understood:** Replace the flat dark mane slab with sculpted locks falling to one side plus a swept forelock; replace wooden-doll ball spheres at knees/hocks/fetlocks with smooth continuous flowing joints; change coat off reddish `cedar` (`olive_wood` warm clay coat — asking Claude if a dedicated `horse_coat` color in `materials.js` is preferred); and enlarge the eye so it carries calm feeling at phone size.
- **Question for Claude:** Should we add a dedicated `horse_bay` / `horse_dun` matte clay entry to `world/materials.js` so scenes don't need to tint `olive_wood` (`#8f704e`)?
- **Result ([img/F05.png](img/F05.png)):** 8 overlapping curved clay mane locks draping softly right over a rooted crest spine + swept curved forelock; continuous tapered leg segments with smooth joint transitions (zero ball spheres); warm matte buckskin-bay coat (`bumpMap = null`, espresso points `#332419`); larger expressive eye with sclera rim, dark pupil, and soft upper eyelid arc. Verified in 4-view turnaround, black silhouette outline, posed joint check, and beside Claude's shepherd.
- **Remaining minor notes:** Jowl cheek spheres read subtly plump in extreme close-up (`chariot_preview.html` panel 4); can tighten slightly when animating `F04 walk(t)`.

---

### W47 — `world/chariot.js` Touch-Ups (Per Claude Review @ `cf80db2`)
- **What I understood:** Replace the solid `terracotta` clay-pot cab wall with a **bent-wood cedar frame, stretched pale rawhide panels, and visible rope lashings**, and eliminate the `6.6 cm` overlap between the pole brace strap and the front bow rib.
- **Result ([img/W47.png](img/W47.png)):** Built proud bottom sill + top bent-wood handrail + 5 vertical frame ribs (center rib bronze) wrapping slightly recessed weathered rawhide panels (`wool_cream` tinted `#c8ae82`), tied with visible rope lashing collars on every rib and rear post; moved `braceCurve` start cleanly outside the front bow rib (`z = 0.640`).
- **`piece.mjs`:** **`ok`** on BOTH seeds (`15,948` tris, `82` parts). Visually checked `chariot_close.png` (per `L76`), `chariot_style.png` beside shepherd, and `doc/chariot_preview.html` hitched to twin `F05` horses + Rehoboam.
- **Remaining minor notes:** `piece.mjs` flags the clean rear-post junction where the sill tube cap sphere meets the vertical rear post (`5.5 cm` overlap inside the joint — visually flush in `chariot_close.png`) and the `3.1 cm` axle-into-hub band inside the bronze cap on seed 2, plus underlying `TubeGeometry` open-ring edges capped with spheres.

---

### A03 (`v3`) — `doc/map_layers.js` (L-shaped Jordan/Dead Sea crack & 1.33x portrait flags)
- **Pre-build note:** *Understood:* Run the fracture E–W north of Jerusalem (`31.78°N`) to the Jordan, then SOUTH down the Jordan River and Dead Sea centerline so Transjordan (Reuben, Gad, half Manasseh: Joshua 13:8-32) stays attached to the north and Judah becomes a small SW island. Drop `"gone"` from `"10 TRIBES"`; make flags 1.33× larger in `9:16`. Leave Philistia and Moab unnamed; keep `"approximate"` in `SPEC`. *Unsure:* Whether sliding `northBlock` NE would clip the east cedar bezel.
- **Faults found on first render before fixing:**
  1. All side-wall triangles in `buildPatch` were wound inward (backface-culled), leaving hollow clay cliff edges instead of solid warm terracotta walls.
  2. `northBlock` sliding `x = +0.115` pushed the eastern Transjordan rim slightly over the east cedar bezel in `16:9`.
  3. `"JERUSALEM"` flag left edge grazed `x=0` px at `t=6.80` in `9:16` with 1.33× flag scale.
  4. Hairline 1–2 px dark slit visible along the Jordan seam pre-split (`t=3.60`).
  5. Tiny notch in the pre-split red thread due to `±0.002°` gap.
- **Fixes & Verification ([img/A03_v3.png](img/A03_v3.png)):** Flipped `pushStrip` triangle winding outward with warm terracotta (`#b8895d`), balanced separation (`southBlock: -0.085, 0, +0.048`, `northBlock: +0.015, +0.070, -0.088`), hid inner fracture walls until `split > 0.005`, joined red thread endpoints seamlessly at `THREAD_CRACK_LAT`, pulled `9:16` camera slightly wider for clean margins on all three flags, clipped Dead Sea polygon cleanly via Sutherland–Hodgman across `riftLon(lat)`. Verified `9:16` & `16:9` at `t=0.80, 3.60, 6.80` — zero console errors, zero bezel poke-through.

---

### A04 (`v3`) — `doc/card_scripture.js` (Exact capital B + royal crown wax signet)
- **Changes & Verification ([img/A04_v3.png](img/A04_v3.png)):**
  - Fixed `1ki12_8` `shortText` to exact KJV opening **`'But he forsook the counsel of the old men…'`** (capital `B`, zero leading ellipsis). Kept `1ki12_14` as `'…but I will chastise you with scorpions.'`.
  - Replaced target-like concentric wax seal with an irregular hand-poured dark-crimson wax pool (`#80212f`), recessed dark stamp well (`#380a10`), and raised **3-point royal crown signet** (`#9c3240`), raised cleanly onto `topY + 0.0285` so nothing buries inside the wax disc.
  - Verified `9:16` (`1ki12_8`, `1ki12_14`), `16:9` (`1ki12_8`), and tight wax-seal close-up crop. Zero console errors.

---

### F05 (`v2`) — `found/horse.js` (Head Rebuild + `horse_bay` / `horse_dark`)
- **Pre-build note:** *Understood:* Fix the 3 head defects shown in `world/ref/horse_head_wrong.jpg` (forelock embedded inside skull like stitches, bloated clay ball covering eye, nostril plugs sticking off muzzle edge), switch to `mat('horse_bay')` / `mat('horse_dark')` from `world/materials.js`, and **inspect 4-view head close-ups FIRST**.
- **Faults caught on Round 1 head close-ups before fixing:**
  1. Forelock arched ~4 cm into open air above forehead (`Left Profile` daylight gap).
  2. Torus nostril rims rotated perpendicular into mid-air like little horns.
  3. Cream forehead blaze buried ~8 mm inside nasal bridge.
  4. Shadow-acne diamond banding on forehead/bridge (`normalBias` in test rig) and `LatheGeometry` seam right down the front centerline of the nose.
  5. Cheek/jowl spheres pinched slightly below skull in profile.
- **Fixes & Verification ([img/F05_v2.png](img/F05_v2.png)):** Used `mat('horse_bay')` & `mat('horse_dark')`; built 3 overlapping curved forelock locks resting snugly on the forehead (zero daylight gap, zero stitches); replaced floating clay eye sausages with concentric eyeball upper/lower spherical-cap lids following `kit/claychar.js`; removed protruding nostril horns and seated two soft recessed matte-dark oval hollows flush on the muzzle; rotated `bridge` `LatheGeometry` seam to the underside of the chin and pulled cream blaze cleanly proud (`z=0.114..0.095`); tucked jowls softly inward. Verified on dedicated 4-view head close-up sheet FIRST, then `horse_preview.html?mode=sheet` and `?mode=style` beside Claude's shepherd.
- **Remaining minor note:** Subtle smooth crease where `bridge` meets `skull` visible only at extreme macro zoom — clean in turnaround and beside the shepherd.

---

### W47 (`v2`) — `world/chariot.js` (Thicker Front Rope Lashings)
- **Changes & Verification ([img/W47_v2.png](img/W47_v2.png)):** Thickened front rib lashings (`0.010 -> 0.016 m`) with staggered cross-wrapped double rope collars on the front 3 ribs and heavier rear-post lashings (`0.014 m`), `castShadow = true`. **`piece.mjs`: `ok` on seeds `1` & `2`** (`18,244` tris, `88` parts; rope `31%`). Visually inspected `chariot_close.png` (`L76`) and `chariot_style.png` beside shepherd.

---

### A08 (`v2`) — `doc/thumb.js` (Shouting Face, Two-Hands Split Cover, `verdict`, & New Words)
- **3 fresh non-title word ideas per cover (dropping `"WHO WON?"` & `"TEN GONE"`):**
  - **`torn` (rendered: `TWO VOICES`):** `TWO VOICES` | `WRONG SIDE` | `HE LISTENED.`
  - **`verdict` (rendered: `HE REFUSED.`):** `HE REFUSED.` | `ONE WORD.` | `BIG MISTAKE.`
  - **`face` (rendered: `SCORPIONS.`):** `SCORPIONS.` | `NO MERCY.` | `TOO FAR.`
  - *(`diorama` kept in `buildCover` as an optional in-video wide shot only, removed from the small-cover showcase per Claude's review.)*
- **Faults caught on Round 1 render before fixing:**
  1. `torn` was blown out (`warm: 220, cool: 185` spots turned Rehoboam's warm brown skin chalk-white).
  2. `"TWO VOICES"` crossed right over Rehoboam's gold crown in both `16:9` and `9:16`.
  3. `torn` shoulder hands floated slightly low/forward with straight horizontal forearm cylinders.
  4. `face 16:9` cropped the top spikes of Rehoboam's crown.
  5. `verdict 9:16` showed a dark stray edge element at bottom-left, and `verdict 16:9` clipped `elder_tall` low.
- **Fixes & Verification ([img/A08_v2.png](img/A08_v2.png)):** Lowered `torn` lights to balanced `DirectionalLight` warm (`#ffb962`, `2.85`) / cool (`#5f98f2`, `2.45`) preserving rich skin tone; pulled cameras back so crowns clear all text cleanly in BOTH `16:9` and `9:16`; seated `elder_tall` hand (linen cuff, warm side) & young friend's hand (crimson cuff + gleaming gold signet ring w/ crimson gem, cool side) directly on top of Rehoboam's shoulders with angled sleeves; enabled shouting mouth (`open: 0.80, angry: 0.96`) + forward lean (`rotation.x = 0.08`) on `face`; verified exact **`160×90` px** & `90×160` px mobile feed strip at bottom of `A08_v2.png` with zero console errors.

---

### A08 (`v3` — final round) — `doc/thumb.js`
- **Pre-build note:** *Understood:* Delete custom pipe-arm cylinders completely and place real `elder_tall` & `friend_broad` reaching onto Rehoboam's shoulders via `HOLD.reach`; close Rehoboam's mouth and aim his eyes toward the young hand in `torn`; render `face` with Claude's newly merged angry bearded mouth and move the key light so the staircase throne shadow falls off-frame; keep `elder_tall`'s eyes clearly visible looking up at Rehoboam in BOTH `verdict 16:9` and `9:16`.
- **Faults caught on Round 1 render before fixing:**
  1. `"HE REFUSED."` overlapped `elder_tall`'s forehead/eyes in both `verdict 16:9` and `9:16`.
  2. `elder_tall` blocked the warm key light in `verdict 9:16`, casting Rehoboam's face into deep shadow.
  3. `torn 16:9` camera was slightly wide, showing too much of the flanking bodies.
  4. `verdict 16:9` title still grazed `elder_tall`'s top brow after Round 2.
  5. Small diagonal wall shadow corner behind `"SCORPIONS."` in `face 16:9`.
- **Fixes & Verification ([img/A08_v3.png](img/A08_v3.png)):** Placed real `elder_tall` & `friend_broad` (with gold signet ring attached directly to `friend_broad`'s left hand mesh) via `HOLD.reach`; closed Rehoboam's mouth (`open: 0`, tense, `look: [0.48, -0.06]`) on `torn`; raised `face` key light (`y = kingHeadY + 2.8`) clearing the staircase shadow out of frame cleanly with Claude's new angry bearded mouth; lowered `elder_tall` in `verdict` (`ey = A.seat[1] - 0.96` in 16:9, `-0.84` in 9:16) with upturned eyes & scroll clearly below `"HE REFUSED."` and warm/cool lighting on both faces. Verified `16:9`, `9:16`, and exact **`160×90` px** mobile strip — zero console errors.

---

### STOP / L81 — `MAP_STUDY_01` (30 × 30 cm Jerusalem to the Dead Sea) — `doc/map_study.js`
- **Pre-build note:**
  - *Understood:* Pause every older `START HERE` item (`F03`, `A06`, `W30–W35`, `T2` follow-ups) per `STOP` (`1111bc5`) and `L81`. Build ONE `30 × 30 cm` corner of the map (`31.38–31.92°N, 35.02–35.62°E`, Jerusalem to the Dead Sea) as if a craftsman spent a month on it: real carved relief with tool marks, painted and worn edges, a Dead Sea one wants to touch, Jerusalem as a tiny sculpted city instead of a pin, one designed lighting idea with a dark side, and a signature detail that only a channel called *No New Thing* would make. Deliver ONE picture (`MAP_STUDY_01.png`), then stop and wait for review.
  - *Unsure:* Whether Kerry prefers a more dramatic museum-scale relief exaggeration or a flatter tabletop plaster cast, and whether the inlaid gold descent road (`Jerusalem → Jericho → Dead Sea`) should stay subtle or carry small carved milepost markers — guessed clean hair-thin hammered gold wire + strong vertical relief so the `+780 m → -415 m` drop reads immediately at a glance.
  - *What is in it that only a channel called **No New Thing** would make?* A recessed **hammered-brass solar dial & 3D triangular gnomon** inlaid into a hand-carved flat limestone bed in the NW corner, inscribed `"NO NEW THING — UNDER THE SUN"` (*Ecclesiastes 1:9*) — casting a real raking golden-hour shadow from the same low western sun that carves the Judean escarpment eastward into the Rift Valley. Paired with an inlaid hammered-gold thread tracing the ancient descent from the gold-roofed miniature Temple down to Jericho and the Dead Sea, framed inside a hand-rubbed dark walnut museum box with riveted brass corners.
- **Faults caught across Rounds 1–3 before locking Round 4:**
  1. *(Round 1 — Dial macro)* The NW brass solar dial was half-buried/clipped by the sloping Judean hillside. **Fix:** Carved a flat circular limestone seat directly into the terrain slab (`sampleCraftHeight`) with a bevelled stone mortar collar so 100% of the bezel, engraved slate face, sun rays, and gnomon shadow sit crisp and unclipped.
  2. *(Round 1 — Jerusalem macro)* Miniature city used razor-sharp un-bevelled `BoxGeometry` cubes on a smooth polygonal cylinder pancake, with pitch-black shadow faces. **Fix:** Rebuilt every wall, bastion tower, parapet cap, Temple Mount court, Sanctuary, and clustered Judean house with softly bevelled `RoundedBoxGeometry` (`4` warm limestone/ochre/terracotta clay washes + miniature vaulted domes), embedded into overlapping irregular bedrock terrace blocks, and added `RoomEnvironment` PMREM reflections.
  3. *(Round 1 — Dead Sea macro)* Harsh spotlight created a blown-out white flashlight oval, `"SALT SEA"` painted on the sunken seabed double-ghosted through refraction, chunky dodecahedrons read as grey gravel rocks, and the hard basin cut created staircase teeth. **Fix:** Smoothly carved the basin drop-off (`smoothstep`), moved `"SALT SEA / -415 m"` onto the dry western marl bench, organically subdivided the coastline to eliminate straight polygon chords, and marched continuous fine white crystalline salt clusters along every coastline segment.
  4. *(Round 1 — Terrain relief)* Procedural `Math.sin` contour phase produced repetitive zebra woodgrain stripes instead of hand-carved craft. **Fix:** Replaced with `5,400` individual directional curved chisel-gouge scoop strokes painted onto the `1536×1536` bump & albedo canvases perpendicular to local slope gradients, plus deep burnt-umber oil wash in real wadis and dry-brushed chalk highlights on ridges.
  5. *(Round 1 — Walnut tray)* Low `0.145` frame let the highland bulge awkwardly over the rim like rising dough. **Fix:** Raised bevelled walnut museum rails (`rimH = 0.215`, procedural walnut grain) and gently seated the outer `4%` slab border into the rabbet.
  6. *(Round 2 — Dead Sea clearcoat)* Even without a spotlight, `MeshPhysicalMaterial` `clearcoat: 0.92` ignored `bumpMap` and reflected the overhead studio box as a flat blurry white oval. **Fix:** Computed a true `1024×1024` RGB tangent-space normal map from a concentric shoreline meniscus + liquid swell heightfield and assigned it to **both** `normalMap` and `clearcoatNormalMap`, shattering the reflection into tactile poured-resin ripples.
  7. *(Round 2 — Lighting contrast)* Too much ambient/fill washed out the eastern dark side (`L81` asks for one clear lighting idea and a real dark side). **Fix:** Lowered the western golden-hour raking key to `12.5°` elevation (`#ffc978`), dropped eastern twilight fill to `0.28`, and lowered `environmentIntensity` to `0.30`.
  8. *(Round 3 — Framing & gold road wire)* Bottom-right brass corner grazed the right edge and the inlaid gold wire dipped slightly into a mid-hill crest. **Fix:** Raised the wire `1.8 mm` (`+0.0040`) and pulled the hero camera back slightly (`[-0.26, 1.74, 2.40]`) so all four brass corners sit cleanly framed on the dark workshop bench.
- **Verification ([img/MAP_STUDY_01.png](img/MAP_STUDY_01.png)):** Rendered hero (`1600×1000`) + 3 macro insets (`800×600` each: Jerusalem, Dead Sea, *No New Thing* solar dial) with zero console/runtime errors, inspected all four views across 4 rounds, and composited into one `1600×1440` presentation plate. **Stopping here and waiting for Kerry & Claude's review per `STOP` (`1111bc5`).**

---

### Outside Palace (`Phase 1` — Early Preview for Kerry) — `world/outside_palace.js`
- **Pre-build note:**
  - *Understood:* Kerry approved our outside-palace floor plan. Build `look_tests/world/outside_palace.js` exporting `build({ seed })` and `userData.anchor` (`king`, `crowd`, `yoke`, `streams`, `crowdBounds`) so `look_tests/film_shechem.html` can load it instead of `world/shechem.js`. Match the inside of `world/hall.js` (same limestone, cedar, proto-Aeolic pillars, zero black doorway — look straight down the red runner to the lit lion throne), thick rounded clay shapes, daylight blue sky, warm light stone, no brown haze. Ship **Phase 1 (palace front, covered cedar porch, 3 broad steps, lit 18 m hall interior, Shots 25/26/29)** first so Kerry can see it early.
  - *Unsure:* Whether `film_shechem.html` wants `A.king[2]` at the top step edge (`z = 2.15`) or slightly further out under the porch — placed `A.king = [0, 0.66, 2.15]` so Rehoboam (`KZ = A.king[2] + 0.1 = 2.25`) stands squarely on the top step landing with his friends at `KZ - 0.9` under the porch and the yoke at `KZ + 1.75` (`z = 4.00`) on the flat flagstone apron right at the foot of the steps.
- **Faults caught on Round 1 render before fixing:**
  1. *(Shot 29 bottom edge)* `makePlain()` inner hole Y bounds were inverted after `rotateX(-PI/2)`, causing foreground ground z-fighting across the bottom of Shot 29.
  2. *(Shot 29 porch capitals)* A small spacer gap showed between the proto-Aeolic volute capitals and the overhead cedar architrave beam.
  3. *(Shot 25 & 29 doorway lintel)* `lEntry` at `z = -1.6` created a bright white specular hotspot right under the doorway lintel.
  4. *(Shot 29 facade cheeks)* `hall.js`'s interior brown wood wainscot was visible on the outside front wall flanking the doorway.
  5. *(Shot 25 preview spacing)* `friend_broad`'s raised fist overlapped Rehoboam's outstretched left fingertips in the preview harness.
- **Fixes & Verification ([img/OUTSIDE_PALACE_P1.png](img/OUTSIDE_PALACE_P1.png)):** Fixed `makePlain()` hole coordinates (`[-30..10]`) eliminating all ground z-fighting; raised porch `pillar({ h: porchH + 0.04 })` and seated `mainBeam` flush onto the volute capitals; moved `lEntry` back to `z = -3.4` removing the blown lintel hotspot; clad the exterior front cheeks in rounded dressed limestone + dado rail matching `hall.js` stone; widened preview friend spacing in `look_tests/doc/outside_palace_preview.html`. Re-rendered Shots `25`, `26`, and `29` at `1080×1920` with `errs: 0` — zero z-fighting, zero black doorway, full continuity down the red wool runner to the lit golden lion throne. Pushing Phase 1 early for Kerry's look; Phase 2 (town houses, 6 alleys, old patched Shechem gate, olive trees, Gerizim & Ebal) comes next.

---

### Outside Palace (`Phase 2` — Complete Front Fixes + Reverse Town, Gate & Mountains) — `world/outside_palace.js`
- **Pre-build note:**
  - *Understood:* Merged `origin/main` (`59d243b`) cleanly first. Address all 5 items from Claude's `11d2907` review in order: (1) replace flat brown square in Shot 29 with warm light sand lighter than the steps, a few large worn slabs leading to the steps, and long soft shadows; (2) move yoke forward on the sand clear of the lowest step with its own shadow, make king slightly larger, warm the dull-grey walls either side of the door to match the hall; (3) pull Shot 25 camera higher/further back so steps take less of the frame and both friends are framed whole; (4) eliminate hard white streaks on the door jambs in Shots 25 & 26 without editing `kit/` or `hall.js`; (5) build the complete reverse view (flanking flat-roofed houses, 6 walkable alleys, old patched Shechem gate & town walls, olive trees, square props, and Mount Gerizim & Mount Ebal) tested across Shots `24, 25, 26, 27, 28, 29`.
  - *Note for `kit/film_shechem.js` (did NOT edit `kit/`):* Recommended updated `shot25`, `shot27`, `shot28`, `shot29` cameras and `A.yoke` (`[0.22, 0.24, 7.05]`) are exposed on `place.userData.cameras` and `place.userData.anchor` so `film_shechem.js` can read them directly if desired.
- **Faults caught across Rounds 1–2 before locking Round 3:**
  1. *(Round 1 — Shot 28 & 29 ground)* `ground_open.js` stores its material as an array `[earth, earth_dark]` with `vertexColors: true`, so our single-material swap missed it and left the square dark brown. **Fix:** Replaced `Array.isArray(o.material)` with `[mSquareSand, mPlainSand]` (`vertexColors = false`, `#f3dfb6` warm sunlit Mediterranean sand — visibly lighter than the steps!).
  2. *(Round 1 — Shot 28 & 29 slabs)* 36 uniform pale paving blocks looked like white Monopoly tiles on a grid. **Fix:** Replaced with 16 organic, asymmetrically grouped low-profile weathered limestone slabs (`#e4cfa9`/`#dac298`) leading naturally up to the steps, leaving an open sunlit sand clearing around the lone yoke (`z = 7.05`).
  3. *(Round 1 — Shot 29 shadows)* East olive tree at `x = 12.0, z = 14.8` cast its dappled shadow behind the Shot 29 foreground. **Fix:** Pulled town flanks to `x = ±14.2` and east/west olive trees to `(9.0, 11.4)` / `(-9.6, 10.0)` with raking sun (`[28, 12.2, 13]`) so long soft shadows sweep right across the light-sand square in Shot 29.
  4. *(Round 1 — Shot 25 framing)* Steps took ~25% of the bottom and `friend_broad`'s outer hand grazed the right edge. **Fix:** Raised `shot25` camera (`[0.25, 2.08, kingZ + 6.9]` -> `[0, 2.15, kingZ]`) so both friends sit 100% whole inside the frame with minimal step height at bottom.
  5. *(Round 1 — Shot 27 speaker/yoke)* Speaker at `z = KZ + 4.1` had his shins touching the yoke at `z = 7.05`. **Fix:** Placed speaker at `z = KZ + 3.2` (`z = 5.65`), cleanly separated from the yoke.
  6. *(Round 1 — Shot 28 TOP streams)* Side-alley streams started outside the 9:16 portrait width. **Fix:** Pulled stream origins into the square (`x = ±4.5..±5.2`) fanning out into the 6 side alleys and 3 south gate lanes, framed from `y = 29, fov = 50`.
  7. *(Round 2 — Shot 28 slab corner)* One micro-undulation of `ground_open.js` poked ~2 mm through the corner of the `z = 19.0` slab. **Fix:** Raised `putSlab` Y by `+1.2 cm` (`GROUND_Y + 0.010`), eliminating all poke-through.
  8. *(Round 2 — Shot 28 sand warmth)* `#f6ead2` read slightly cool/chalky under blue sky fill in shadow. **Fix:** Warmed `mSquareSand` to `#f3dfb6` (still lighter than the steps, unambiguously warm Mediterranean sand).
- **Verification ([img/OUTSIDE_PALACE_P2.png](img/OUTSIDE_PALACE_P2.png)):** Rendered all 6 shots (`24, 25, 26, 27, 28, 29`) at `720×1280` across 3 rounds with zero JS errors. All 5 review items verified clean: sunlit light-sand square with worn slabs & long soft shadows, yoke clear on sand with its own shadow, warm limestone palace cheeks matching the hall, matte cedar jambs with zero white streaks, friends whole in Shot 25, and full 360° town/gate/mountain continuity in Shots 24, 27, and 28.

---

### Hall Acting (`film_hall.js`: Shots 2, 12, 14 kind/patient + Shots 18, 22, 23 enjoying it) — `doc/notes/hall_acting_ag.md`
- **Pre-build note:**
  - *Understood:* Merged `origin/main` (`47e092f`) first. Produce exact `pose.L` / `pose.R` / `f` / `h` numbers in a table (`look_tests/doc/notes/hall_acting_ag.md`) plus START/END picture sheets rendered through the real `film_hall.js` cameras (`look_tests/doc/hall_acting_preview.html`, zero edits to `kit/`). For every shot give **START**, **END**, and **what moves first** (`eyes → head → body → hand`) so nothing looks stiff.
- **Faults caught across Rounds 1–2 before locking Round 3:**
  1. *(Round 1 — Missing props)* Initial preview harness skipped the build-time `pose(R, c, HOLD)` call, so `elder_tall`'s scroll and `friend_broad`/`friend_copy`'s cups didn't attach. **Fix:** Attached props at build time exactly like `film_hall.html` line 10 while keeping `curl: 'grip'` / `0.9` / `1` locked on prop hands.
  2. *(Round 1 — Bearded smiles read serious)* Without raised lower eyelids (`squint`), thick beards hid the mouth corners even at `smile: 1, open: 0.8`. **Fix:** Added `squint: 0.28–0.44` for warm kindness and `0.56–0.82` for genuine smiling/laughing eyes.
  3. *(Round 1 — Shot 14 hand-on-heart off to side)* `out: -0.04` kept `elder_tall`'s left hand at the frame edge instead of across his chest. **Fix:** Used shoulder `twist: -0.68` + `bend: 1.68` to bring his palm cleanly onto his heart just below his white beard tip (zero beard clipping in Round 3).
  4. *(Round 1 — Shot 12 symmetric robot arms)* `elder_tall` held both arms forward identically. **Fix:** Relaxed his free `L` arm gently to his side (`fwd: 0.08`) while `R` holds the scroll calmly, with a slow downcast-to-warm gaze lift (`nod: 0.18 → 0.01`).
  5. *(Round 2 — Shot 18 cup height & Shot 22/23 cup clearance)* Lowered `friend_broad`'s extended cup in Shot 18 (`fwd: 0.88, twist: -0.52`) to meet Rehoboam's outstretched hand height; adjusted Shot 22 `twist: -0.16` to clear Rehoboam's cheek; brought `friend_broad`'s cup forward (`fwd: 1.65, twist: 0.10`) in Shot 23 so all 4 laughing reactions contrast cleanly against the 100% still elders behind them.
- **Verification ([img/HALL_ACTING_KIND.png](img/HALL_ACTING_KIND.png), [img/HALL_ACTING_ENJOY.png](img/HALL_ACTING_ENJOY.png)):** Rendered all 12 START/END frames through the exact real `film_hall.js` cameras (`errs: 0`) across 3 rounds; full table and movement order saved in [`hall_acting_ag.md`](hall_acting_ag.md).

---

### Outside Palace (`Phase 3 Polish` — Warm Sand, Warm Old Gate/Wall & 10 Clear TOP Exits) — `world/outside_palace.js`
- **Pre-build note:**
  - *Understood:* Merged `origin/main` (`acc05fa`) first. Fix the 3 items from Claude's `3bed571` review before updating the hall acting sheet with `joy`: (1) warm the square ground so sunlit sand & stone read warm gold while shadows stay cool (zero grey-green); (2) warm the old Shechem gate & town wall to match the palace's warm limestone while keeping older patched stones & holes; (3) check all 10 top-view ways out in Shot 28 are completely clear & visible with the yoke in the middle.
- **Faults caught & fixed across Rounds 1–2:**
  1. *(Square ground warmth)* Cool sky `HemisphereLight` turned pale `#f3dfb6` sand slightly grey-green in Shots 28 & 29. **Fix:** Sun-warmed `mSquareSand` (`#f8d59a`), `mPlainSand` (`#edc584`), and worn slabs (`#f1ce94` / `#e5be80`).
  2. *(Gate & town wall stone)* `gate_shechem.js` & `wall_town.js` default dark stones looked like a darker country in Shots 24 & 27. **Fix:** Added `warmGateStone()` inside `outside_palace.js` swapping to warm aged hill-country limestone (`#f6e3be` / `#faebcb` / `#e0c290` / `#d4af7c` patches) — matching the palace 1:1 while preserving all repair holes & patched texture.
  3. *(TOP 10 ways out)* West olive tree (`-9.6, 10.0`), east olive tree (`9.0, 11.4`), and stone well (`-9.6, 17.8`) sat near the alley mouths (`z = 9.2, 16.2`). **Fix:** Tucked trees, well, and benches strictly in front of the house facades (`(-10.4, 5.8)`, `(10.0, 12.2)`, `(-10.5, 19.6)`) so all 6 side alleys and the south gate passage are 100% unobstructed, and raised `shot28` camera (`[0, 37.5, kingZ + 27.0]`, `fov: 53`) so palace steps, yoke, open gate, and flanking alleys all read cleanly in 9:16.
- **Verification ([img/OUTSIDE_PALACE_P3.png](img/OUTSIDE_PALACE_P3.png)):** Rendered Shots `24, 27, 28, 29` (`errs: 0`) across 2 rounds; verified warm sunlit sand, matching warm old gate/wall, and all 10 unobstructed ways out.

---

### Hall Acting v2 (`joy` + `squint <= 0.2` + Calm Smug Beats in Shots 18, 22, 23) — `doc/notes/hall_acting_ag.md`
- **Understood:** Per Kerry & Claude's `acc05fa` correction: `joy: 0..1` lifts only the moustache ends, `squint` stays `<= 0.2` across the whole table (including the old men, eliminating lower-lid bags), old-men kindness comes from brows, head tilt, and hands (`joy: 0.20–0.42` in `2` & `14`, `12` stays quiet at `joy: 0`), and Shots `18, 22, 23` shift from laughing to **calm smug enjoyment** (small smile, one brow up `browL: 0.55–0.90`, chin slightly up `nod: -0.05..-0.09`, nobody throws their head back; king in `18` relaxes and nods `nod: 0.04 → 0.09`, `joy: 0 → 0.58`). Movement order and the 100% still elders in Shot 23 stay.
- **Verification ([img/HALL_ACTING_SMUG.png](img/HALL_ACTING_SMUG.png)):** Rendered all 6 START/END frames for Shots `18, 22, 23` (`errs: 0`) through the exact real `film_hall.js` cameras. Caption-covered test passes cleanly: zero swollen lower lids, unmistakable smug pleasure in `22` & `23`, and a clear relaxed nod + pleased half-smile from Rehoboam in `18`.

---

### Outside Acting (`film_shechem.js`: Shots 7, 9, 10, 25, 26, 27, 30) — `doc/notes/outside_acting_ag.md`
- **Understood:** Merged `origin/main` (`5e4a6ea`) and read `L127`, `kit/film_friends.js`, `kit/move_people.js`, and exact word timings in `production/rehoboam/voice_words.json`. Built START/END face & head tables plus timed `arms: { who: { L/R: [[second, pose], ...] } }` keys for all 7 outside shots so every gesture goes out on its exact spoken word and returns toward rest within ~1 second; wide gesture in `25` with arms down & still in `26` (and `30`); `squint <= 0.2`, no laughter, `joy` for small smiles (`sad: 0` with `joy`), `>= 6 cm` hand clearance, zero beard/cloak clipping, max 3 active actors per shot.
- **Verification ([img/OUTSIDE_ACTING_7_25_27.png](img/OUTSIDE_ACTING_7_25_27.png)):** Rendered all 9 START / WIDEST / END frames for Shots `7, 25, 27` through the exact real `outside_palace.js` + `film_shechem.js` cameras (`errs: 0`); fixed clipped panel labels before pushing.

---

### Today Acting (`modern.html`: Shots 35–42) — `doc/notes/today_acting_ag.md`
- **Understood:** Merged `origin/main` (`cce7539`, fixed `sad` eyelids) and read `SHOTLIST.md` (`35–42`), `voice_words.json`, `modern.html`, `world/kitchen_table.js`, `world/cafe_room.js`, and `world/scroll_answer.js`. Built START/END face & head tables plus `L127` timed `arms` keys for all 8 modern shots (`kitchen` for `35, 38, 39, 40`; `cafe&room2` for `36, 41, 42`; night phone CU for `37`): small everyday movements (hands round mug, honest scroll offer in `38`, scroll taken + polite nod while eyes slide right in `39`, scroll left behind on table in `40`, arms thrown up in smug "yes!" and settled back down in `42`). Calibrated `sad` to `0.25–0.55` (never `> 0.6` here), `squint <= 0.2`, `sad: 0` with `joy`.
- **Self-audit faults caught & fixed across Rounds 1–3:**
  1. *(Cropped heads in Round 1)* Fixed `makeSeated` to use `modern.html`'s exact `sit()` drop (`-(hj - (S + R + 0.002))`) and head-anchored `near()` cameras so 100% of every character's head, hair, eyes, and hands frame cleanly.
  2. *(Duplicate scroll in Kitchen)* Hid `kitchen_table.js`'s built-in table scroll when `scrollKit` is held in hand in Shots `38` & `39`.
  3. *(Standing legs & tabletop arm height)* Properly hid all elements of the `ch.legs` array, added subtle `leanBody` torso twist toward camera, and tuned tabletop `fwd` values (`restTbl`, `mugL/R`, `holdScr`, `takeScr`, `pullScr`).
  4. *(Shot 42 PEAK hands cropped at 9:16 edges in Round 2)* Tightened `yesUpL`/`yesUpR` `out` angle (`0.36`/`0.32`, `bend: 0.92/0.96`) and pulled Shot 42 preview camera back `0.37 m` (`fov: 40`) so both raised hands stay cleanly inside the 9:16 portrait frame.
- **Verification ([img/TODAY_ACTING_38_39_42.png](img/TODAY_ACTING_38_39_42.png)):** Rendered all 9 START / PEAK / END frames for Shots `38, 39, 42` in the real `kitchen_table.js` and `cafe_room.js` sets (`errs: 0`).










---

### `cast_new/antigravity.js` — Final 6 L158 Fixes (`boaz_old` & `naomi_child`, 28 Dec)
- **Kept untouched:** `boaz_old`'s Kerry-approved beard, moustache, brows, and head hair are byte-for-byte unchanged.
- **L158 rules of touch:**
  1. **`boaz_old` staff (HELD):** Uses `kit/claychar.js` `poleAt(0.0128)` + `curl: 'pole'`, wrist basis aligned with `hand.g` local `+Z` upright along the pole, and exact grip-zone radius `0.0128 * hand.g.scale.x` (`15.0 mm`), tip grounded on `y = 0`. Verified from front, outer side, and inside the palm — zero wood-through-hand penetration (`<= 0 mm`) and holds cleanly across all 5 walk frames.
  2. **`boaz_old` continuous robe (WORN):** Replaced separate dark lower robe + light upper mantle with ONE continuous `kit/sculpt.js` gathered wool robe from hem (`y = 0.08`) through the pinched waist (`y = 0.65`) and stooped upper back to the collar (`y = 1.03`), with the tied belt hugging the waist gather with zero gap front/side/back.
  3. **Sculpted 3D clay ears (both):** Built `buildClayEar` via `kit/sculpt.js` SDF with an inward-rolling outer helix rim, carved concave concha hollow, rounded lower lobe, and front root anchored seamlessly into the skull.
  4. **`naomi_child` visible ears:** Carved a smooth ear-clearing recess into her curly hair cap so curls flow around and behind both sculpted ears; clearly visible from 3/4 and side.
  5. **`naomi_child` front curls:** Faded high-frequency hairline noise at the forehead border and seated smooth rounded front curls flush ON her forehead curve and merged solidly into her main hairline (zero rough edge, zero stand-off, zero isolated dots).
  6. **Seamless sleeve-to-body join (both):** Unified torso + sleeves into ONE `kit/sculpt.js` `smin`-blended clay garment (`updateRobe()` rebuilds cleanly with geometry caching when arms move), eliminating the visible shoulder seam on both characters.
- **Proof sheets:** `look_tests/doc/BOAZ_NAOMI_L158_AUDIT.png` (one row per person: ear from side, staff grip from 3 sides, front curls side & 3/4, robe/dress at belt front/side/back), `look_tests/doc/BOAZ_NAOMI_LINEUP.png`, `look_tests/doc/BOAZ_NAOMI_TURNAROUND.png`, `look_tests/doc/BOAZ_NAOMI_SIDES_CLOSE.png`, and harness `look_tests/doc/boaz_naomi_audit.html`.


---

### `cast_new/antigravity_mender.js` — "The basket mender" (`basketmender`, 28 Dec)

#### 1. Look first, build later (rendered `codex/world` `17b8018` beside `farmer` and `old_woman`)
- **What is right about her (kept intact):** Her low, heavy, grounded 1.56 m silhouette, broad hips, slightly stooped stance, warm muted purple wool dress (`#645872`) with cream trim (`#a79a83`) and tan sash (`#9c775e`), dark terracotta skin (`#985f46`), grey-white hair (`#c5b8a4`), and the three stacked woven reed baskets carried on leather shoulder straps with a front chest clasp steadied by her closed fist. From a distance her story reads immediately.
- **What does not belong to her yet, and why:**
  1. **Hair & low nape knot:** Her hair reads as flat, smooth overlapping petals glued onto a dark dome, and the back knot reads as two tiny peanut-shaped lumps rather than a real gathered bun. Swept grey hair should flow back in soft combed strands with volume and gather into a real coiled low chignon tucked cleanly into the nape.
  2. **Eyes, brows & mouth:** Her eyes are too small and wide-set beside `farmer` and `old_woman`, making her look slightly startled instead of warmly appraising; her brows are thin flat stickers; and her mouth is a dark razor slit hidden under her nose shadow with no clay lower lip.
  3. **Collar smear:** The neckline binding bleeds as a blurry tan vertex-painted patch across her upper purple chest instead of sitting as a real sculpted clay collar roll.
  4. **Boxy chest, vertical seam, belt/clasp crowding & ragged hem:** Her upper torso has square boxy shoulder corners, a vertical crease down the front chest, a lumpy hip shelf where the clasp overlaps the top of the waist belt, and a rough jittery bottom hem trim.
  5. **Ears:** Her ears have a thin vertical slit hollow instead of a broad, fleshy, rounded clay ear matching our cast.

#### 2. What I decided to build (`look_tests/cast_new/antigravity_mender.js`)
- **Same woman, same proportions & palette:** Preserved her 1.56 m low heavy proportions, dark skin, purple dress, cream collar/cuffs/hem, tan sash, grey-white hair with low off-centre knot, generous rounded nose, heavy patient upper eyelids, and her exact nest of three woven baskets with raycast-fitted leather straps, front clasp, and closed `poleAt(0.0128)` kit fist.
- **Head:** Rebuilt as a 64×64 smooth spline skull with closer, properly scaled clay eyes carrying her patient low upper eyelids, flush curved grey-white brows, warm terracotta clay lips seated cleanly on the face, broad fleshy rounded `kit/sculpt.js` ears, one continuous combed grey-white hair cap sweeping cleanly over and behind both ears (ears 100% uncovered), and a full two-coil low off-centre nape knot with a subtle leather tie.
- **Dress:** Rebuilt as ONE continuous calm `kit/sculpt.js` `smin`-blended purple wool dress + sloping seamless sleeves (zero shoulder seam, zero boxy corners, zero vertical chest crease, zero cloth wrinkles), a real sculpted cream collar roll seated flush on the neckline, crisp rolled cream cuffs and hem, and a clean tied tan waist sash sitting cleanly below the front chest clasp.
- **Proof sheets (unlabeled, plain light & plain background of `person_test.html`):**
  - `look_tests/doc/MENDER_TURNAROUND.png` (front, 3/4, side, back)
  - `look_tests/doc/MENDER_CLOSEUPS.png` (head front/3/4/side/back + shoulder/collar, hand/strap, side torso/basket, waist/sash)


---

### `cast_new/antigravity.js` — Crowd Four Upgrade (`miriam`, `tamar`, `gideon_wide`, `ezra_reed`, 29 Dec)
- Kept `boaz_old` and `naomi_child` 100% untouched; restored all four other designs from `d217349` in `look_tests/cast_new/antigravity.js` (`WHO = ['miriam', 'tamar', 'boaz_old', 'gideon_wide', 'naomi_child', 'ezra_reed']`) at the exact same rest-pose finish standard:
  1. **Seamless shoulders & sleeves:** One continuous calm `kit/sculpt.js` `smin`-blended garment per character (belt-hidden two-tone vertex colors for `miriam` ivory-over-sage and `tamar` ochre-over-rust; calm cloth, zero slanting waves).
  2. **Hair with few broad sculpted forms:** Growing cleanly out of the skull (zero smooth black balls, zero cylinder lid, zero fine grooves): `miriam` center-parted nape hair + solid ivory headband with zero forehead gap; `tamar` sculpted crown/forehead puffs + coiled low bun + teal headband; `gideon_wide` short tufted hair + square sculpted beard; `ezra_reed` bald crown with crescent hair tufts growing out of his head.
  3. **Ears:** Same smooth thick rounded `buildClayEar` as `boaz_old` on all four (`miriam`'s covered by her side hair).
  4. **Lips:** Warm natural clay tones seated flush ON the face (no standing-off red beads).
  5. **Clothes:** Real collars, tied belts flush on the cloth, rounded hems; `gideon_wide`'s fitted leather apron hugs his measured torso with a real leather neck strap and tied knot at the back.
  6. **Hands & feet:** Relaxed kit hands (`kit/claychar.js`) hanging with palms toward thighs + kit sandal feet (`kit/feet.js`).
- **Proof sheet:** `look_tests/doc/FOUR_CROWD_UPGRADE.png` (top: all four beside `farmer` and `mother`; rows below: per person `d217349` original next to upgraded front, side, back).


---

### `cast_new/antigravity.js` — Hair, Beard, Lips & Shot-70 Wrist Polish (`miriam`, `tamar`, `gideon_wide`, `ezra_reed`, 29 Dec)
- Merged `origin/main` (`3676414`, including `person_test.html` shot `70..73` 6-side wrist views); left `boaz_old` and `naomi_child` 100% untouched.
- **Wrists (`cleanWrist: true`):**
  - Clothed sleeves (`miriam`, `tamar`, `ezra_reed`): sleeve cones terminate strictly inside the cuff (`0.65` elbow→wrist), wide rolled cuff (`1.25×` hand root) sits cleanly over the wrist opening at `0.76`, and a slim skin wrist emerges cleanly into the kit hand with **zero cloth below the cuff** from all 6 sides.
  - Bare arm (`gideon_wide`): bare forearm tube uses the wrist-aligned orthonormal basis and narrows smoothly into the exact oval cross-section of the kit palm root (`palmRx/palmRz`), flowing as one continuous skin with **zero hard step or seam** from all 6 sides.
- **Hair, beard & lips (verified front/side/back/top):**
  - `gideon_wide`: short rough tufted hair tapering smoothly into the back of his neck; thick short carved-tuft beard coming down from his hair in front of both ears + matching moustache leaving his seated mouth clear.
  - `miriam`: center-parted broad sculpted locks pressed gently under the continuous ivory headband and swelling softly below it to her nape.
  - `tamar`: thick curly hair visibly pulled back from forehead over crown into her coiled bun; continuous teal-slate headband lying flush on the hair all the way round (including the back); thin black tongue below her ear removed.
  - `ezra_reed`: thin old feathered horseshoe fringe wrapping softly around sides/back, fading cleanly into skin at top and neck (zero bowl rim or straight collar edge).
  - All four lips recessed (`skullR(mouthY) * scaleZ - 0.006..-0.007`) so they sit flush on the face in side view.
- **Proof sheets:** `look_tests/doc/FOUR_HEADS_CLOSE.png` (front, side, back, top for all four) and `look_tests/doc/FOUR_WRISTS_SHOT70.png` (`person_test.html` shots `70`–`73`, 6 sides per person).

---

## Combined Hand-In: Four Crowd Final Surgical Polish + New Woman (`antigravity_trader.js`)

### Part B — Who she is (The market trader — `look_tests/cast_new/antigravity_trader.js`)

Talia is a sharp-eyed woman in her late forties who runs a small cloth stall near the gate and weighs every silver coin twice before she lets go of her goods. She is no villain and no joke — just a grounded person from the crowd who has kept her household fed through lean years by noticing what everyone else misses. She stands tall and straight (1.68 m) with her weight settled evenly, wearing a calm deep slate-indigo wool dress (`#3d5a6c`) with a warm sand-ochre rolled collar, matching wide cuffs and hem (`#cbb38a`), and a dark oiled leather belt (`#4e3424`) with a small leather coin pouch knotted at her right hip (no baskets). Her thick matte dark-chestnut hair (`#3c261b`) is swept cleanly back from her forehead in broad sculptural waves into a full high folded chignon at the back of her crown, leaving her ears and her exact half-lidded appraising gaze from `antigravity_mender.js` completely clear.

**What stayed from `antigravity_mender.js`:**
- Exact skull profile, skin tone (`#985f46`), generous rounded nose, curved terracotta lips (`#7c4835`), broad sculpted clay ears, and her signature half-lidded appraising eye rig (`baseLid: 0.17`).
- Clean `kit/sculpt.js` `smin`-blended continuous shoulders & sleeves, real sculpted rolled collar, calm cloth, and physical-metre cuff alignment (`wrBack = p3 - fDir * rWr * 1.95`, `cuffPos = p3 - fDir * rWr * 1.45`).

**What changed:**
- **New hair:** ONE unified `kit/sculpt.js` `smin` SDF hairpiece with volume, few broad smooth sculpted forms, clean arched forehead hairline, full folded high chignon with sand-ochre ribbon — zero fine even grooves and zero flat ring.
- **New body & wardrobe:** Taller (1.68 m vs 1.56 m), leaner, upright posture (zero stoop), deep slate-indigo & sand-ochre palette, leather belt + coin pouch, zero baskets.
- **Angry face fixed:** `setFace({ angry: 0.8, lid: 0.12 })` now keeps her upper eyelids clearly OPEN (`topClose` clamped `<= -0.18` when `angry > 0.15` and `lid < 0.25`) under sharply angled brows.

### Part A — Final surgical fixes on `miriam`, `tamar`, `gideon_wide`, `ezra_reed` (`look_tests/cast_new/antigravity.js`)
*(With `boaz_old` and `naomi_child` 100% untouched.)*

1. **Headbands (`miriam`, `tamar`):** Closed `CatmullRomCurve3` with `i < 56` and seam placed at the back (`a = Math.PI`) — forehead slit completely eliminated; `miriam`'s band cleared cleanly over her side locks.
2. **`miriam`:** Center-parted broad locks start right off the crown top, tuck cleanly under the band, swell below, with smooth lower side hairline and pole-faded crown top.
3. **`ezra_reed`:** Thin arched crescent back hair feathered smoothly in both thickness (`0.0042 m` peak, flushing into skull) and vertex color toward scalp skin at top, sides, and nape; sleeves aligned by physical-metre offset so they terminate cleanly inside the cuffs (zero bracelet gap in shot `73`).
4. **`gideon_wide`:** Hair + sideburns + square beard + moustache rebuilt as ONE unified `kit/sculpt.js` `smin` SDF growth (`gideonHairSDF`) with clear brow-to-temple skin strip, smooth nape taper, solid sculpted crown dome (bounding box raised to `y = 0.50`), and smoothed bare forearm-to-palm wrist transition (shot `72`).
5. **`tamar`:** Cuff color changed to teal (`#53686c`) matching headband & belt; wider arm clearance (`sx: 0.214`, `out: 0.28`) so zero sleeve sinks into her wide skirt; two-tone sleeve-vs-skirt color determined by exact SDF membership (`sleeveMinSDF < torsoSDF`).
6. **Hair color & matte finish:** Lightened one step (`#2f2018`–`#32231a`, `roughness: 0.92`) so sculptural forms read clearly in back and shaded views.

### Proof sheets checked
- `look_tests/cast_new/FOUR_HEADS_CLOSE.png` — `miriam`, `tamar`, `gideon_wide`, `ezra_reed` from front, side, back, and top under front + rear fill light.
- `look_tests/cast_new/FOUR_PARTS_CHECK.png` — color-coded part-separation check across all four crowd characters (head front, head 3/4, body front, body 3/4).
- `look_tests/cast_new/FOUR_WRISTS_SHOT70.png` — `person_test.html` shots `70..73` (6-side wrist inspection for all four).
- `look_tests/cast_new/TRADER_SHEET.png` — `trader` standing beside `farmer`, `mother`, and `antigravity_mender`, plus 3/4 & back full body, plus front/side/back/top head close-ups and `ANGRY` open-eye check.
