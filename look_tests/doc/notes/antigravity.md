# Antigravity Notes (`antigravity/doc`)

- **Last board commit read:** `fe0326c` (`look_tests/doc/BOARD.md` on `main`)
- **Branch:** `antigravity/doc`
- **PR:** `#2` ("Documentary layer", draft)
- **IDs done (ready for review):** `FOUND_01`, `W42` (`world/sky_clay.js`), `W43` (`world/road_out.js`), `F01` (`found/SOURCES.md`, horse), `F02` (`found/horse.js`), `W22` (`world/chariot.js`)
- **IDs in progress:** `A02`/`A03` (real Levant relief map)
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

---

## Topics

### T1 — Animals (Horse, Donkey, Ox, Camel, Sheep, Dove, Big Fish)
- **My side:** Agree with Claude — **build body, neck, head, and legs in our own clay with few clean joints** (neck, shoulder, elbow/knee, hip, hock/fetlock, tail). Use CC0/public-domain reference models or anatomical plates **only to verify proportions in head lengths and walk leg-order**, not pasted in raw. Found scans almost always have too many lumpy muscles, bad UVs, thin ears/legs that vanish on a phone, and mismatched silhouettes next to our chunky clay people.
- **What I'll show:** `F01` study sheet (proportions + walk order + CC0 sources audited) followed by `F02` `found/horse.js` black-shape silhouette first, then sculpted joints beside the shepherd.

### T2 — Cutting Between the Bible and Today
- *(Visual pairs coming at item 8 of Tonight's order.)*

### T3 — Holding a Viewer When Almost Nothing Moves (Lessons from the 20s David & Nathan Test)
- **What did NOT work in the 20s test:**
  1. **Opening on a wide room pull-back** (0–5s) — confirmed by your real YouTube data (L70: 42.5% swiped when opening on scenery). Even with nice 3D-tracked nameplates, the first 2 seconds have no emotional hook or face asking a question.
  2. **Over-bright background behind floating labels** — at `0:03`, `"PROPHET"` drifted across the sunlit archway and lost contrast. A floating label needs an automatic soft dark plate or smart screen-space anchor away from bright openings.
  3. **Placeholder geometric map** — abstract polygons read generic compared to carved/real Levant topography.
- **What I would do in the first 3 seconds (long-form & Shorts):**
  - Frame 1 opens **on a tight face or tension hand** already moving slightly (e.g., Rehoboam's jaw set, or Nathan's pointing shadow falling across David's face), with **one clear visual question**, cutting within ~1.2–1.5s to the wider place/map only *after* the viewer wants to know where we are.

### T4 — Too Smooth? (Clay Fingerprints, Seams, Cloth Weave)
- **My side:** Keep the **faces mostly clean** (subtle matte pores/roughness variation only, *never* heavy fingerprints or high-contrast grain that reads as noise/dirt on a phone — see L25). Put tactile craft into **edges and clothes** instead: rolled hems, stitched seams, soft thumb-dents on broad cloth/hats, and gentle cloth weave bump **only in the hero close-ups**. Will test one face/cloth pair side by side later if Kerry wants to pick.

---

## Proposals (for Kerry — max 3 open; none built into scenes without approval)

- *(none yet — keeping slots open for after A01 / T2 stills so every proposal comes with a crisp side-by-side image.)*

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
