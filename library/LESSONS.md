# Lessons: every defect we have hit, and the check that now catches it
Every new defect Kerry reports is added here and given an automatic check (see PRODUCTION_LOOP.md). The gate runs all of them on every scene.

| # | Defect (where seen) | Class | Check |
|---|---|---|---|
| L1 | Hands sunk into the carved lions; hand dragged through the mane in motion (throne) | interpenetration | G1 on every sampled frame, including moves |
| L2 | Shins inside the throne base; crown and head into the backrest on a recoil (throne) | interpenetration | G1 |
| L3 | Crown floating above the hair (throne) | floating accessory | G3 |
| L4 | Seated body floating above its own legs (modern café) | attachment | G2 + G3 (pelvis↔seat) |
| L5 | Necks floating off the body: David and the wife (paper theatre) | attachment (2D) | G2: shared joint anchor, alpha gap at the joint |
| L6 | Lamb sizing and scaling wrong (paper theatre) | scale | G4 (animal vs person ratios) |
| L7 | Props too small for the characters; real-world sizes don't fit big-head bodies (modern café) | scale | G4, body-relative |
| L8 | Skirt AND pants (her outfit) | garment | G10 |
| L9 | Skirt and sleeves rendered black: lathe points top-down, normals inward | inside-out surface | G7 back-face count |
| L10 | Nose floating from the side (ball on a stick) | shape | reviewer + side view mandatory in turnarounds |
| L11 | Hair strands through each other; under-shell poking through the temple as a dark speck; a strand crossing the forehead | hair | G1 on hair vs skin + 4x crops at the hairline |
| L12 | Eyes 16–77° off their target (throne) | gaze | G9 |
| L13 | Characters cut by the 9:16 frame edge (throne wide) | framing | G5 |
| L14 | Horror under-lighting; hot white spot of screen light on the mouth (apartment) | face light | G6 |
| L15 | Phone hand as beads, thumb as a floating ball over the screen | shape | reviewer: hands checklist |
| L16 | Faces stiff, not expressive (throne room) | acting | G12 + brief "acting per line" |
| L17 | Scene opens on a character with no sense of place: Nathan's entrance has no palace (throne opening) | direction | brief "where are we" |
| L18 | Sharp jaw, wiggly face outline, flat face, pointed chin (modern cast) | shape | reviewer + 6-angle turnaround |
| L19 | Renders lost when the container reset | process | every finished shot is encoded and pushed immediately (save_shot.sh) |
| L20 | Enlarged lamb floating in mid-air beside the plate after a resize (paper memory shot); the gate had no contact declared for animals | floating (2D) | G3: every standing puppet, people and animals, declares feet on the ground or a surface, per shot |
| L21 | A fix that passes the gate can still regress something the gate isn't told about | process | the director reviews every before/after sheet; each regression found becomes a declared check |
| L22 | Eyes forced to extreme look values to hit gaze targets (modern sets): rolled eyes, white showing, pupils out of sight | gaze / shape | G9b (kit/gate.js): eye look inside the natural range and the upper lid follows a downward look; the head carries the angle. Solve with solveGaze() in modern_sets.html |
| L23 | A foreground character (her head and hair) covers half the subject's face (modern café, he knows the answer) | occlusion / composition | reviewer: no foreground character may cover more than 10% of the subject's face; automatic G5b (camera-to-face ray test) still to be built |
| L24 | Blink renders as a ring around the eye (kit lids): the cap rim swung round as a full ring, sclera showed outside it and the pupil poked through | lids / shape | G13 (kit/gate.js): at blink >= 0.9 camera rays at the eyeball must hit skin. Kit fix: rim is an arc, pupil sinks, a skin shell + lash line shows when shut |
| L25 | Dotted lines / specks / marks on walls and ground at the start of the castle walk and across the throne room (Kerry, palace opener + throne): additive dust-mote Points read as white glitch dots; the throne `dust` Points also fed the AO depth pass and speckled surfaces; near-camera paving grit (2-5 px dark specks on a magnified texture) read as black blobs; pale diagonal trowel streaks on plaster and fine vertical grain lines on cedar read as scratches; grainy dark shadow acne on the lion armrest (shadow normalBias 0.012 too small for a 4096 map) | particles / texture noise / shadow acne | G14 (kit/gate.js): no THREE.Points or bright specks unless declared. Rules: no ambient particles in clay scenes; no high-contrast per-pixel noise in textures seen close up; directional/spot shadow normalBias >= 0.04, bias -0.001, then check a 2x crop of every contact between a hand and a carved prop |
| L25 | A character against ITSELF: her arm passes through her own torso and comes out the other side; her hand clips through the cup and the table; his sweater hem and the knit rib pass into his trousers; the skirt sits as a separate box beside her thighs (modern café). The gate passed all of it because G1 only compared a character with the world and with OTHER characters | self-interpenetration | G1 self (kit/qc.js `qcSelf`, kit/gate.js `claycharSelf`): default-on for every clay character on every page. Arms (upper / forearm / hand) vs torso, vs lower garment, vs the other arm; the sweater + ribbed hem vs trousers / skirt / thighs; thighs and skirt vs shins. Explicit zones only for real joints (shoulder socket r 12 cm; the knee hinge). Hands vs the prop they hold: `SCENE().g1.holds` with a declared contact depth. Custom sculpts (the macro phone hand) declare `SCENE().selfChecks` |
| L26 | Floating dust motes and tiny bright specks read as glitches (castle approach, throne room) | particles | G14: fails on any THREE.Points / Sprite and on any small bright or additive mesh outside a character, unless the page declares it in `SCENE().declare.particles` with a reason |
| L27 | Seated skirt: the standing A-line lathe is hidden and a second purple thigh capsule pair sits beside her legs, so the skirt reads as a box next to her thighs (modern café) | garment shape | seated modern skirt is ONE lofted lap shape that follows the thighs from the hip to just over the knees with the hem hanging over the knee, bare shins below (`lapSkirt` in modern_sets.html); G1 self thighs/skirt vs shins; G10 |
| L28 | Sweater hem and rib pass into the trousers when seated: a standing-height hem sits below the thigh tops | garment layering | `fitHem()` lifts the front of the sweater and its ribbed hem over the lap in the current pose (re-run after every lean); G1 self upper garment vs lower garment (0 mm) |
| L29 | Phone grip: the phone is a thin card squeezed in a fist; fingers, sleeve cuff and thumb float or poke through the phone; macro fingers are four identical sausages (apartment, phone macro) | grip / shape | one sculpted one-handed grip (`phoneHand`: palm behind, fingers of different length round the edge, thumb on the screen side) used by both the macro shots and the apartment; G1 holds (hand vs phone, 3-4 mm contact depth); G3 gap hand-to-phone |
| L30 | Bodies stiff: both sit bolt upright, symmetric, hands in the same pose, nothing moves | acting / posing | brief item "life" (below) + reviewer checklist: weight shift (hip sway + torso twist), one shoulder higher, head tilt, each hand doing something different; `window.seek(t)` adds deterministic idle (breathing, head drift, blinks) that is exactly the authored pose at t = 0 |
| L31 | Arm solver finds impossible poses that still hit the target: elbow above the shoulder (chicken wing), palm turned the wrong way, wrist through the table | solver | reach() adds obstacle terms (own torso, lap, table, cup handles, the other character's hands), elbow below the shoulder line, grid-seeded annealing, forearm roll as a 5th joint; every resulting pose is judged by G1 self + G3, never by the solver's own error |

| L32 | A white-blue blurry hotspot on the face beside the nose (apartment close-up): a close point light plus a strong spot made a specular blob on the skin | face light | removed the close point light; screen light is now a soft rect-area wash. G6 "face hotspot" (kit/gate.js: bright disc minus its surround, eyeballs excluded) is a WARNING only: it is noisy next to dark backgrounds, so a reviewer must look at every face crop; the v4 lighting measured 0.35 vs the wash 0.34, so it does not separate them |
| L33 | Seated sweater: lifting the hem over the lap bunched the knit into a rolled tube (her) and the rib stuck out as a stiff rim (him) | garment layering | seated sweaters are cut 7.5 cm shorter and the rib is slimmed flush (`HEMCUT`, `fitHem` in modern_sets.html); G1 self upper vs lower |

### L33 — Walk cycles: arm swing in a robe must clear the torso (2026-12-20)
The default-on self-intersection check (G1 self) found Nathan's upper arms 8–22 mm inside his robe during the walk-in (palace and throne `ws`), hidden from camera but real. Fix: add arm abduction (`out` +0.17–0.2) while walking. Any walk/gesture pose on a robed character must be gated with `--times` spanning the whole walk.
| L34 | Hand anatomy of a one-handed phone grip: four fingers high on the right edge while the thumb came up from below the phone, the thumb wrapped the edge wrongly, and the sleeve glowed (bright rim light + shallow depth of field bleeding over the dark background) (phone macro) | grip anatomy / light | G15 grip check (kit/gate.js `gGrips`, `SCENE().grips`): the thumb-tip height must sit inside the span of the four fingertip heights +-10% of the phone height, and every fingertip and the thumb tip must be within 1 cm of the phone; proven: the v5 hand fails (thumb 17% vs fingers 38-77%), the new one passes. Spec: palm flat on the back lower half, heel below the bottom edge; thumb crosses the left edge at ~40% height and lies diagonally up-right on the screen; fingers wrap the right edge at ~60 / 46 / 34 / 22%, last segments only; rim light cut to 3.5 and aperture cut to 0.012 so hand and cuff stay sharp; cuff interior is lit knit |

| L35 | Man's face and hair read as glitched (apartment, Kerry's screenshot): hair crown was a radial pinwheel of strands with white edge glints and a hoop fringe floating off the forehead; one brow hidden under the fringe, the other a thin stalk plus a loose blob (the arc-tube brow sank into the curved forehead); looking down gave fat donut lids, white crescents in the corners and pupils peeking under the lower lid | hair / brows / lids | modern-only kit options (throne cast untouched): `hairStyle:'soft'` (ONE smooth hair mass, planar ridges, no part-line fan so no crown seam), `lidStyle:'flat'` (lids are cut by an elevation line on the eyeball; looking down the opening follows the pupil: upper edge 17 deg over the pupil centre, lower edge 19 deg under it), brows swept along the skull surface. Gates: G1 self `brows -> hair` (0.001 m, `userData.hair/brow`), G13b eye window (kit/gate.js `g13b`: no white under / above the pupil, lower lid never over the pupil, upper lid hides <= 70% of it when looking down >= 10 deg). Face-lab: `tools/facetest` style renders of the face at nod 0 / 0.5 and look 0 / -0.6 before any face change |
| L36 | Phone held like a tray at chest height with fingers draped over the screen (apartment): the big head + short arms put the phone under the chin, flat. The solver then only found a pose with a twisted wrist | grip / proportions | `armLen` (modern-only option, 1.3 for him) lengthens the arm bones; the phone centre is set from the SHOULDER (reachable), the arm is first solved to the position alone, then the phone is rolled so its long axis follows the forearm (bent wrist, never twisted), screen normal toward the eyes (<= 5 deg). Measured by `window.__wristTurn` (< 1 rad) and G15 / G9 (gaze at the screen <= 12 deg). Rule: choose the prop position by what the arm can reach, then place the head, never the other way round |
| L37 | Hands are a grid: every finger the same length and curl, a fist is four parallel sausages (apartment rest hand, cafe) | hand shape | `relaxFingers` (modern_sets.html `reach`): per-finger curl (index least, little finger most), splay and length (little finger shorter) for resting hands; flat table hands only shorten the little finger (curl / splay moved the fingertips 17 mm into the tabletop: the G1 / G3 gates caught it), cup grips untouched |
| L38 | A hard-edged orange disc round each pendant lamp; later a rectangular notch in the window frame behind it (cafe): the lamp halo was a constant-opacity sphere (faceted rim), and the AO and depth-of-field passes re-render the scene with an override material, so ANY transparent glow quad becomes an opaque rectangle in their depth | post effects / transparency | halos are a camera-facing plane with a radial gradient that reaches 0 at the rim (`softGlow`); every such object sets `userData.noDepth` and is hidden for the AO and Bokeh passes only. Rule: after adding any transparent object, look at a 2x crop of the background BEHIND it |
| L39 | Forearm sleeve was plain clay while the upper sleeve is knit: a texture jump at every elbow (modern cast); skin sausage poked out of the upper sleeve at the back of the elbow once arms were lengthened (the capsule scales about its centre, not its end) | texture / scaling | modern forearm sleeve uses the knit material; when scaling a part that hangs from a pivot scale its POSITION too. Turnaround from front / side / back / top is mandatory for any rig change |
| L40 | Brow expressions drove the inner end the wrong way (sad / soft dropped it, which reads angry) | face rig | for flat faces: angry = inner end down, sad = inner end up, soft = barely up; check by rendering sad, angry, happy side by side at nod 0 |
| L41 | Polish round (v8): the macro wrist was a dark tube with an end disc visible through the cuff and a palm "ball" under the phone; the phone beside his cheek read as a phone call; the sweater hem still a separate ring; the lip hooked past the profile; her end-on hand read as a knuckle fist | lighting / pose / shape | wrist skin has its own emissive lift, the forearm runs on into the sleeve (no end disc), cuff interior knit lit, heel tucked behind the bottom edge; phone target lowered to chest (`po` y -0.14) so the head bows and the gaze stays <= 10 deg; seated hem rib scaled to 0.905 / 0.72 / 0.44; lip squashed and bent onto the face; table hands use a `spread` finger fan (fingers in the palm plane) and the solver gets a `wrist` DOF. The hand pointing at the camera comes from the arm geometry (elbow wide on the far side), not from the fingers: check the forearm direction before tuning fingers |
| L42 | While talking, the pink lip and the dark mouth opening moved separately (modern cast): the lip was a fixed arc sliding down, the opening a separate oval growing behind it | face rig | one mouth: `R.setMouth` builds upper lip, lower lip and opening from the same two curves on the skin; syllables open and close smoothly; gate G16 fails if the opening reaches outside the lips |
| L43 | A soft band with ghost lines above a sleeve in front of a blurred wall (shot 48), read as "blurness" | rendering | three's BokehPass averages sharp foreground colour into blurred background pixels; new pages use `kit/dof.js` `depthAwareDof` (modern pages do; throne and palace still have the stock pass) (nearer samples only count as far as their own blur) |
| L44 | Seated characters had no hips: the thigh tubes stopped at the hip joint and the sweater hovered over them | anatomy | hips are part of the sculpted lower body (L46); always check a seated body from the SIDE |
| L45 | White dashes on his hair and a pointed tip at the crown (shot 34 and every profile) | geometry / light | the hair shell closes with a round dome, displacement fades at the pole, and hair is matte: a back light on ridges draws dashed lines |
| L46 | Lower bodies looked like blocks and posts: separate capsules for hip, thigh, knee and calf, with a visible line at every join | anatomy | build limbs and bodies as ONE blended surface with `kit/sculpt.js` (`seatedLegs`); a skirt gets one opening across both legs (two read as shorts); zoom into every joint |
| L47 | Fine grain where a body touches a chair or table | rendering | contact-shadow (AO) noise: denoise settings in `updatePdMaterial` |
| L48 | Shoes were smooth ovals and the trousers a smooth tube: clean, but reads as plastic, not clay clothing | wardrobe / surface | reference recipe (Clayrified S14 boots and jeans): chunky toe, SEPARATE sole in another colour with a groove, a clear edge between parts, a real hem over the shoe, seams, creases at ankle, knee and hip, soft thumb dents. `makeShoe('sneaker' or 'flat')` and the crease / dent helpers in `kit/sculpt.js` |
| L49 | Shoes looked like they were on the wrong feet (symmetrical, dipping in on the OUTER side); skirt hem ran into the calf; trouser hem ran into the shoe (the leg was not hollow); ragged outlines where two parts met at a shallow angle | wardrobe | shoes are built per side: arch on the inner edge only, outer edge curves out; hems hang clear; part edges get a raised piped rim. `node look_tests/tools/wardrobe_test.mjs` measures it (hem gaps and arch side): run it after any clothing change |
| L50 | After clearing the hem from the shoe it sat too high and the trousers looked like they were floating; his sole was a separate platform wider than the shoe | wardrobe | the hem slants: down over the heel, just above the laces in front, 4 to 8 mm gap; the sole is built from the shoe's own outline and blends into the toe cap as one piece of rubber; laces cross and end in a bow. The wardrobe test checks both too close and too high |
| L51 | After a gesture his hands stayed hanging in the air like paws (end of shot 55) | acting | every gesture ends somewhere: hands come back to a table, a lap or an object |
| L52 | Cup handle was a full ring that went through the wall into the coffee; rims visibly made of straight segments | props | handles are open curves that end inside the wall; round props get 96 segments; look at props from ABOVE as well |
| L53 | The light on her sweater pulsed (mean brightness 172 to 219 to 149 in one second): her off-screen head was moving through the key light | lighting | in inserts, off-screen heads do not cast shadows; measure brightness across the frames of each finished shot |
| L54 | In profile her far-side hair hung in front of her chin and read as a beard | hair | long hair is swept back below the cheeks (`sweepBack` in claychar.js) so jaw, chin and neck show; check every character in full profile |

### L55 — Paper puppets and lamb: parts pasted on top instead of growing out (paper theatre, 2026-12-23)
Necks as a post behind a hanging jaw, plank arms, lamb legs stuck on the wool, forearms with no body, arrows passing behind the man. Fix: `kit/paper_puppet.js` (head + neck are one silhouette, arm is one tapered card rooted in the torso, lamb drawn in layers with wool over every leg, props and arrows are children of what holds them). Checks: paper_v2 gate G3 "root inside parent" (neck, shoulder, waist, arrow tips) and `node look_tests/tools/paper_joints.mjs` (lamb legs >= 1/3 hidden; also proves the old paper.html lamb fails at 0%).

### L56 — Redrawn paper heads lost the character: everyone looked alike in an obvious way (2026-12-23)
Kerry preferred the first paper theatre's heads (they match the clay cast). Rule: the heads in `kit/paper_puppet.js` `drawHead` are the original `profileHead` shapes in its own pixel space; fix faults (neck, jaw, headwear, expressions), never restyle. People differ by head height and width, nose length and droop, lid, jaw, beard and age lines (`WHO` table). Check: `look_tests/paper_heads.html` (old beside new, solid-black row) before any head change.

### L57 — Props went through each other or hung in the air (Kerry, 2026-12-23)
Wall hanging ran down behind the panelling and poked out through the board; harp sunk in the wall; window frames and curtain ran through their sills; pillow inside couch, armrest and seat; a shelf cut a picture; the lamp flame hung beside the bowl with a hard disc for a glow; crown points half off the band. The audit also found floating lion heads, a couch with no feet, a loose lamp shade, a hovering cake. Cause: positions typed by hand, and the gate only compared characters with the set, never set with set. Fix: each part rests on, grows out of, hangs from (with a stop) or leans on a named thing. Check for EVERY set before any render: `node look_tests/tools/set_audit.mjs "<page>?<query>" [t] [--all]` (crossings and floating parts; `--near=14` for exteriors, `--char=N` for loose parts on a character). Real joints go in `set_audit_allow.json` with a reason. Use `--all` for upholstered or multi-part props: a pillow inside its own couch is hidden without it. No halo meshes or sprites in pages with the AO pass (it draws them as a disc with an edge or a black square): use the light itself.

### L58 — A nose that starts on the forehead (Kerry, 2026-12-23)
The wedge nose began between the brows with a knob. `noseRoot` lowers the start to between the eyes, `noseFade` lets the bridge rise out of the face.

### L59 — Nathan's walk stuttered and his toes cut through the hem (Kerry, 2026-12-23)
The body moved on 2s (12 poses/s) while the camera panned at 24, his path had sharp corners, and the feet followed a timer, not the ground. Fix: `R.stride(distance)` in `kit/claychar.js` (planted feet, driven by metres walked, robe front gives where a toe steps out, hem 9 cm up), a curved path with an ease-out, and every frame posed. Rule: anything that travels while the camera moves is posed on every frame.

### L60 — A hand cut off in a straight line: the card was smaller than the art (Kerry, 2026-12-23)
The sleeping man's hand ran past the edge of its texture canvas, and so did one wedding garland. Fix: give every card box padding; `card()` records any piece with opaque pixels on its canvas border in `window.CLIPPED`. Check: `node look_tests/tools/paper_clipped.mjs <page>` (it failed on both before the fix).

### L61 — Chin and skull showing around a beard (Kerry, 2026-12-23)
A beard drawn as its own shape never matches the face outline under it. Fix: below the cheek line, fill the face's own skin shapes in the beard colour (`jawBeard` in `kit/paper_puppet.js`), then add the beard shape; run the hair down to meet it behind the ear.

### L62 — Cream slits inside a figure beside an arm (paper theatre, 2026-12-23)
A second copy of the arm behind the torso, and a full cream rim on the arm in front of it, read as cuts in the body. Fix: one arm piece; remove its rim where it lies over the torso or skirt (`rimCut`), keep it round the hand (`rimKeep`).

### L63 — A whole section rendered black and was accepted (2026-12-23)
Eight heavy browsers ran at once, memory ran out, the graphics process was killed, and `drawFrame` kept returning black without an error; the frame count was right, so the shots were saved. Fix: `anim.js` stops on a blank frame, `render_par.sh` waits for 5 GB free memory (about 3 GB per full-quality job), retries, and checks the brightness of every frame before a shot replaces the old one. Always look at a sheet of finished frames, never only at counts.

### L64 — Sleeves half in shadow, elbow through the cuff, cape off the shoulder, beard tip behind the neck (found in review, 2026-12-23)
Seen only when finished frames were zoomed in: the forearm lathe was drawn top-down (inside-out, so half of it shadowed itself and Nathan's cuff looked grey), its open top let the upper arm poke through when bent, the cape stood 2.5 cm off the robe with a dark gap, and the beard's jaw band was centred on the ear instead of the chin. Fix in `kit/claychar.js`: both sleeve halves are closed turned shapes, points bottom-up, meeting in the same 7 cm ball at the elbow; the cape follows the robe's own profile and tucks under the collar; the beard band is centred on the chin. Rule: look at every limb bent, from the side and from behind, in the real shot, zoomed in.

### L65 — Blank white eyes, a mouth beside the bowl, a sliver that was an ear (Kerry, 2026-12-23)
**Eyes:** the pupil sank into the eyeball as soon as the lid was a third down, so every half-shut frame showed white with no pupil. Now it stays on the surface until the eye is really shut. Check: gate G13 "blank eye". `tools/eye_frames.mjs` lists half-shut frames, `production/david/redo_fix.py` re-renders only chosen frames of a finished shot.
**Bowl:** an action must touch what it is about: the muzzle goes INTO the bowl, the hand ON the lamb. Ask of every prop: does the thing that uses it reach it?
**Lion:** a part half buried in another reads as a colour mistake. A part is either clearly visible or not there.

### L66 — Raised lines: eyelid edges, wrinkles, brows, the lion's brow (Kerry, 2026-12-23)
"Throughout this whole process I have been seeing these kinda lines have issues, so we need a baseline / boundaries for when they are created." Each was a bent tube placed by hand: cut-off ends, not following the surface, half floating. **Rule: every raised line on a surface is made with `ridge()` from `look_tests/kit/ridge.js`. Never a loose Torus / Tube.** It cannot be made without naming the surface it lies on; it follows that surface, is sunk in by a set share, and has closed round ends (taper one or both). Eyelids of the robed cast: `wrapLids()` (the edge comes down over the whole eye, no white beside it, one closed rim; the lower rim is a pill lying on the eye). Check: `node look_tests/tools/open_ends.mjs "<page>?<query>" [t]` fails on any visible cut-off end; real openings (cuffs, hems, shades) are listed with a reason in `open_ends_allow.json`. Compare with the approved face after every change: the first new brows were clean but the wrong character.
Also: shadow scratches on round skin (nose) come from too small a normal bias; 0.072 for spot lights in the throne room.

### L67 — A brow running into a wrinkle, a nose with a gap behind it (Kerry, 2026-12-23)
"Touches the brown line near the end of it" / "if you look directly from their side profiles ... there's a gap ... we have to close that without changing how their face looks from the front. Our future characters will need these boundaries."
**A part that moves on a curved surface is laid on it again in every pose** (brows are rebuilt on the forehead for each expression; sliding a finished shape lifts one end). **Neighbours keep a distance:** wrinkles stay 9 mm clear of the brows and are pushed up by them; brows never go under a crown. **Whatever sticks out of a face is seated in it, and depth is the tool for that** (Kerry's idea, better than mine): to close a gap seen from the side, push the part straight back until it sits in the surface. Only its depth changes, so the front view stays exactly as approved. My first fix, a filler behind the nose, was "big gunk". The same move seated the moustache. The lower eyelid needed it done properly too: stretching its back left a stub and a line under it (Kerry saw it at once); now it is one tube whose two ends bend and run straight back into the face. **Nothing on a face may have a visible end: both ends go INTO something.**
**Before any character goes into a scene: `look_tests/turnaround.html?who=<name>`** (`node look_tests/tools/peek_frames.mjs "turnaround.html?who=nathan" OUT 0`): six expressions from the front, 3/4, side and 3/4 back. It showed four faults no shot had revealed. After a change, compare the front view with the approved face.

### L68 — Music and effects made from a guess (Kerry, 2026-12-23)
"Did you measure the music and sound effects from our reference videos? I feel like they need work." No: one loudness figure from the notes, the rest invented, all of it computer-made. **Sound follows the same rule as pictures: measure the references first, then make our own version of the principle.** Recipe and table: `library/styles/SOUND_SPEC.md`. Tools: `post/audio.py` (plays real CC0 recordings), `production/david/finish/sound.py` (score). Check file pitches by measuring: the string recordings are named one octave low.
**Captions (Kerry's choice):** cut-paper letters, spoken word in one solid warm amber (255,175,77: the exact middle of the yellow and the orange Kerry liked), no brown outline (`post/captions.py`). Lines break where a person would breathe, never on "the" or "of"; the key verse stays on one line.
**Visual effects** (`post/vfx.py`): a torn page turns when the story changes worlds, a shake on a blow, a push in from the 4K frame. Each has a reason; no loose particles.

### L69 — The approved video was exported too small (Kerry, 2026-12-24)
Kerry posted it and saw the quality was lower than it should be. The frames are 2160x3840, but the final file was 1080p at 3 Mbps with no colour label. **Deliver two files, both labelled BT.709:** 4K for YouTube (`SCALE=2 CRF=15 finish.py`), and 1080p at high bitrate for TikTok, Instagram and Facebook, made from the 4K. Before sending, check size, bitrate and colour with ffprobe: 1080p at 8 Mbps or more, and never judge the export by how it looks here, because every app compresses it again.

### L70 — The first two seconds were scenery (first real numbers, 2026-12-24)
First 50 minutes on YouTube: 250 views, 98% from the Shorts feed, 57.5% stayed, 42.5% swiped away. The video opened on a wide building with tiny people and no question. **Frame 1 must have a big face and a question:** a close-up that moves (David's head dropping into a glare), the title on screen from the very first frame for two seconds, a cut within about 1.2 s, then the place. `vfx.Title` and `opening()` in `production/david/finish/finish.py`. Still a guess until the new version's "stayed to watch" is compared with 57.5% at a similar number of views.

### L71 — Too few camera setups (Kerry, 2026-12-24)
"Some of them didn't feel too intentional." Measured: about 22 throne-room shots used about 6 setups; one David close-up played 6 times, the hand on the lion 4 times. **Every angle answers "what does this moment mean?":** below him while he has the power, over the shoulder when they argue, through his eyes when he is accused, above him once he is guilty. Count the setups in the shot list before rendering; the same setup twice needs a reason. Try angles as stills first: `look_tests/tools/cam_try.mjs`.

### L72 — Pupils poking through the eyelid; two arms on the same side (Kerry, 2026-12-24)
**Eyes:** the open pupil bulges to 1.10 of the eyeball, the lid sits at 1.06, and it was only pressed flat when the lid was more than 30% shut, so a half-heavy lid with an upward look left black specks in the skin. Now the upper lid follows the gaze (at least 60% of the pupil in sight outside a blink) and the covered part is always flatter than the lid. Checks: gate G13 "pupil comes out through the upper lid" and "pupil hidden", and `tools/eye_scan.mjs` over every pose without rendering.
**Paper figures seen from the side:** the far arm comes out from BEHIND the body (`far:`), the near arm lies in front (`near:`). Two jobs, two sides. A held thing lies between the body and the hand, with its own cut edge.

### L73 — A hook that could mean the wrong person (Kerry, 2026-12-24)
"A king sentenced a man to death and never asked his name" meant the man in Nathan's story, but David also sent Uriah to his death, and knew him well. **Read the first line again after knowing the whole story: it must still be true and point at one person only.** Also name the people who were wronged: Uriah was one of David's mighty men (2 Sam 23:39), not just "her husband".

### L74 — A new story in the old skeleton (Kerry, 2026-12-24)
"I feel like that script is the same as our last one so we aren't actually experimenting with different structures." Both went: big statement, story in order, "We still do this", lesson. **Before writing, list the shape of the last three scripts in one line each and pick another shape that this story asks for.** The change to today must not need an announcement. Shapes used: David = story, then today. Rehoboam = today and the Bible side by side, step for step. Save the draft that was rejected and say why.

### L75 — Two loose balls instead of feet; one nose for everybody (Kerry, 2026-12-24)
"Characters with robes just get two floating balls under it that's not even attached to anything." They were in every robed shot of the David video. **Every person has legs that go up into the clothes, ankles, and feet in sandals:** `kit/feet.js` (`sandalFoot`), used by `kit/people.js` for standing and seated people; robes end above the ankle. David and Nathan get them at the next re-render. **A crowd needs different noses, not only different hats:** `noseTip`, `noseBridge`, `noseDrop`, `noseWide`. Test: cover hair, hat and clothes. Can you still tell them apart?
Kept for later: the stone cutter's build is the start for Samson.

### L76 — Parts sharing space inside one piece (Kerry, 2026-12-24)
"I did notice that Codex had some things going into each other the wrong ways." The overlap check skipped everything inside one object, and the reviews were made from too far away. Now `piece.mjs` finds every end that comes out on the other side ("POKES OUT") and draws `<name>_close.png`, close views of those places and of the whole piece. **No review without the close views.** The checks: a joint goes into one side and stops; loose things touch and never share space; rope goes round, not into.

### L77 — Bearded men spoke without a mouth (found by Antigravity, 2026-12-24)
The beard covered the opening; only the jaw slid down. Checked with the old kit: David's mouth was completely hidden at every opening, Nathan's showed a small dark spot from 0.6 up. That is how the posted video looks, and nobody saw it, because we looked at eyes. **For every speaking character: `turnaround.html?...&talk` (closed, 0.25, 0.6, 1, smile, sad) before a scene, and look at the mouth from the camera of the shot.** Now a mouth lies on the beard and follows it (`beardMouth`). Someone who did not build a thing sees it better: keep the extra pair of eyes.

### L78 — A still can look right while people stand inside pillars (2026-12-24)
The first pictures of the new hall were judged by eye only. The gate then found: a friend 16 cm inside a pillar, elders cut off by the frame, the king's hands sunk into the armrests. **Every new page gets `stillGate(...)` (`kit/still_gate.js`, one call at the end) on the day it is made, not before approval.** Moving people where the gate wanted them also made the better picture: pillars left and right as a frame, two groups, the king in the middle.
Also: beardless people of the Bible still had the old bent-tube mouth with two ends like fangs. They now share the one-piece mouth of the modern cast. An improvement to one part of the cast must be checked on ALL of the cast.

### L79 — The number is not the picture (2026-12-24)
To satisfy one row (a face too dark in the wide hall) I raised a lamp four times. The gate was happier and the room was dead: flat light, a burnt-out white beard. The right answer was to turn the man's face to the light. **After every change made for the gate, look at the picture next to the one before. If it got worse, the change is wrong, whatever the row says.**
A check can also be wrong: brows "11 cm inside the hair" was nothing (counting crossings through an open sheet, and brow backs under the skin). Prove a false alarm by measuring, correct the check, then show that it still catches the real thing (`hall.html?...&hairtest` pulls all hair into the brows).

### L80 — Dots on hats and veils were hair (2026-12-24)
Single dark or light pixels on cloth: hair under it seen through hairline cracks. Proven by hiding the hair (the dots went). `hideHair` in `kit/people.js` takes away hair that a cloth or hat covers; strands beside the face stay. **What nobody can see should not be there.** Compare front views afterwards: the first version also cut the mother's long hair off at the jaw.
Also in `kit/crowd.js`: baked people keep the normals of the full character, turned-over triangles are turned back, hair is 7 mm thicker, the shoulder no longer shows a hard line. They are saved per person in `look_tests/cache/` (not in git, renewed by itself when a kit file changes): Shechem's `answer` shot loads in about 20 s instead of 113 s.

### L81 — Kerry, 24 December: clean is not the same as good, and good is not the same as ours
Kerry's words, in short: the texture of everything built is basic, nothing stands out; the characters are solid but could be better, the background behind them is much worse; lighting is not there; what we have is a foundation, a skeleton; now our own taste has to come in, **so that it is not what anybody gets by opening an AI and asking**.
What went wrong: we built sixty things and judged each one by "does it pass, is it clean, is it right". Nobody asked "would you recognise this as ours from one frame?" Walls were one small blurred picture stretched over flat boards behind sculpted people.
**From now on:** (1) one shot at a time, as good as we can make it, before anything is multiplied. (2) Surfaces are sculpted, not coloured: real depth, tool marks, worn edges, dirt in the hollows, at the level of the faces. (3) Light is designed for the shot: one idea, a dark side, a reason. (4) The question for every still: what is in it that only we would have made? (5) I do not call a picture great because it is better than the one before.
Decided by Kerry the same day: **no drawn-on mouth and teeth on beards** (off in the kit). **The verse-to-phone cut is not our standard**: not the best, would get annoying; at most once where it means something. **Map: yes at the start of long videos, but not this one**: basic, has to become much better. Covers: not decided. Script: Kerry is collecting more first.

### L82 — Kerry: David looked nicer than the new characters (24 December)
Tested, not guessed: the new king put into David's shot, with David's light and lens (`production/for_kerry/9_david_vs_new.jpg`). Much of the loss is gone at once, but not all of it. So it is both:
1. **Light and camera.** David had a light made for his face, blur behind him and a close frame. The new men got one light for a whole room, everything sharp, and stood small in it.
2. **The character.** The new king is David with other dials: same nose, same lids, same crown. Black hair and beard swallow their own shape, the beard leaves a gap at the jaw, the blue does not say "king" the way the purple does.
3. **How he was made.** David went through round after round of Kerry's notes. Fourteen new men were made in one night and judged by me.
**So: one character at a time, designed as a person (what do you know about him from his outline alone?), in his own light, with Kerry's notes, until he is better than David. Only then the next one.**

### L83 — Kerry, 24 December: same world, same love for everything in it
Not a new style: options like "handmade / story wall / shadow" were NOT what was asked (withdrawn). Meant is what the viewer sees in the end: **good characters in front of a cheap set.** Backgrounds get the same care as faces: rounded modelling, layers, something to discover, and light.
**Light:** never solved in the David video: nice in some shots, annoying in others. Wanted: a balance, so that EVERY shot looks nice. My reading of all 59 shots (`production/for_kerry/david_shots_1..3.jpg`), Kerry's own list goes over it: works 5, 20, 24, 30, 38; room sinks into black 2, 26, 46, 53, 59; face half black before nothing 41, 42, 43, 52; burnt out 35, 45, 51.
**Hands:** they work against the bodies; the phone hand was never solved, Kerry let it pass to get the video done. Seen now: the hand (32, 33, 39) looks far paler than the man's own face (31). Checked later: same colour in the code, burnt out by the light. It also looks like a glove around a phone. When Kerry lets something pass, write it down as OPEN, not as approved.

### L84 — Kerry, 24 December: light and movement must be MEANT
The David frames were good, the close-ups of his face very nice. What was wrong is over time: light changed without a reason, people "reacted just to react". The coffee shop: bright day outside the window, dark inside, light different in every shot.
Cause, found in `modern.html`: the bright window lights nothing; each shot got its own lamps, and then extra lamps (`KICK`) so that a face would pass the light check. Even his skin changes from shot to shot (31 against 36).
**Rules:** (1) One place, one time of day, one plan of light, drawn before the first shot: where does it come from, what does it hit. All shots there use the same plan; a shot may move the camera, not the sun. (2) A light that changes does so because something in the story changes, and one can say what. (3) Every movement answers something: who said or did what, what does he want now. If nobody can say it, he keeps still. Stillness is allowed. (4) A measured check never justifies a lamp nobody would believe.

### L85 — Kerry: learn the technique, not the mood (24 December)
From the reference I took over its darkness and its stillness, and told a partner so before Kerry had seen it. As the look of a whole video, both are the other channel's taste. Ours: warm, colourful, lively; people react and talk, driven by the script. A dark scene is welcome where the story calls for it (I first noted this as "no black", which was too strict). **Before a finding from a reference becomes a rule for us, ask: is this technique, or is it his taste? Taste goes to Kerry first.**

### L86 — David is built for one camera; the room is lit for one camera (24 December)
Kerry: backgrounds far weaker than the characters, and the characters too blocky from other angles. Seen from above and from the side (`throne.html?anim=full&above`, `production/for_kerry/12_david_other_angles.jpg`): ball shoulders pushed onto tube arms, a barrel for a chest, hair cut like a helmet with a bare neck under it, one stiff sideburn strip, a see-through ear ring, robe lap in patches. **A character counts as finished only when front, side, back and above are all good; body, shoulder and sleeve are one sculpted piece.**
Light: 11 lamps in one small room, most without a source, made wedges and triangles; a see-through sunbeam shape drew hard edges over the king. One sun, the sky and two oil lamps are enough, and calmer. (Two renders of the same page differ slightly by themselves: compare old with old before blaming a change.)

### L87 — The hand must say what he feels now (24 December, found by Antigravity in all 59 shots)
Shot 56: David has just confessed and his fist is still clenched in rage, because one fist close-up was used four times (23, 28, 50, 56). **A reused shot is checked against the line spoken over it.** A movement runs eyes, head, body, and only then a hand; arms that pop out both at once (42, 52) look like a wind-up toy. Full list: `look_tests/doc/notes/hands_audit.md`.

### L88 — A brainstorm is an open question, not an order (24 December)
Kerry: we were under-using Antigravity. I had been handing over finished instructions, so it could only repeat my way of seeing. **Unsolved things go to the other one as a question, with what was tried, without my solution; three really different options come back; Kerry chooses.** Table: `look_tests/doc/THINK_TOGETHER.md`. After two failed attempts of my own at the same thing, it goes on that table.

### L89 — The close-up is the measure: clean thick shapes and a light that rolls over them (24 December)
Kerry on the wrinkled robe: not good and not the solution; the same face looks soft from above and right in the close-up. Side by side (`production/for_kerry/14_david_clean_clay.jpg`): the close-up has smooth clay in few, thick, clear shapes (lids, nose, crown rim), a warm key from one side, a real dark side and a warm edge. I had added small wrinkles and an even daylight without a dark side. **Not more detail: clearer shapes. No wrinkles or noise on cloth; a fold is as thick and as clean as an eyelid. Every angle gets key, dark side and edge, from sources that belong to the place. Before showing: put it next to the 7.6 s close-up.**

### L90 — The gate said PASS and Kerry circled five glitches (24 December)
| What Kerry saw | Cause | Fix (kit) |
|---|---|---|
| gap and notch at the wrist | palm and forearm were two loose balls | wrist and back of the hand are one skin, from inside the sleeve into the palm (`robe_sculpt.js`) |
| something in the ear | the sideburn tube ran through the ear | hair, sideburns and nape are ONE piece with an opening for the ear (`sculptHair`); the ear ring is closed |
| hard patches on chest and lap | slivers of the oil lamps past throne and arm | a lamp reaches its own corner only; no shadow-casting second light on the body |
| feet cut by the hem | two brown balls in a solid robe | `sandalFoot`, hem hollow and lifted in front |
**Pieces laid on each other always show seams: what is one thing in life is one surface here. Before showing: render every joint close up (wrist, ear, neck, hem, feet), and render each lamp alone. A light that shows nothing alone is not doing what its comment says.**

### L91 — First ask whether the camera is the problem (24 December, from Antigravity)
Nine versions of the phone hand kept the same framing: an arm rising from the bottom edge, which reads as a puppet whatever the fingers look like. **After a second failed attempt at a shape, change the staging: another place for the camera, something in the foreground, the hand resting on something.** Also: no spine stands like a cylinder (lean with anger, sink with shame), arms are never mirrored. And from Kerry: code-made hands fail by getting long fingers: **measure fingers against the same person's hand in another shot; if they do not reach, change the grip, not the finger.**

### L92 — A complaint is a gate, not a caption (24 December, Kerry's nathan-check)
Kerry said code-made phone hands fail by long fingers and a changed style. Minutes later I sent three pictures with exactly that and wrote "ignore the fingers for now". Then I waited five hours behind two questions that blocked nothing.
- **Nothing with a fault Kerry has already named is shown to Kerry**, also not as an option or a rough. It goes back first. Rough is fine; the named fault is not.
- **Do not park Kerry's biggest complaint behind a question.** Make it, show it, let Kerry judge the result.
- **The phone:** the hand in the phone shots was a separate model with its own proportions. Now `kit/own_hands.js`: both hands built from the sizes of the character's normal hand, short thumbs resting on the glass, camera through his eyes or from the front. A finger never grows to reach.
- **The room:** `kit/throne_set.js` (throne, floor, rug) with Codex's wall panels and wool hanging, one light. Standing people get the same one-piece robe (`standing: true`).

### L93 — Measure before saying "close", and stripes come from the outline (24 December)
Twice I told Kerry that toes were "very close" to something; both times the foot was inside it (3 cm, 7 cm). **A distance is measured or not mentioned.** The flat bands across chest and robe came from an outline that eased in and out at every point; body outlines now use `flow()` in `kit/robe_sculpt.js`, one curve through all points. New standing feet hang in a carrier at the old foot's place, so walks and scenes keep working.

### L94 — Real anatomy inside, our clay outside (24 December, Kerry's idea)
Kerry on the two-handed phone: three rows of short thick fingers on each side, not even separated. Their idea: look for real 3D models. Right. A free rigged hand (MIT) gave the true bone lengths, joints and thickness; a search found the grip (joint limits, nothing crossing, tips on the edge); the skin is one clay surface, 1.3 times thicker than life, with nails: `kit/real_hand.js`.
- **For everything the eye knows well (hands, feet, animals, how a body sits): measure a real model first, then shape it in clay.** Take proportions and joints, never the foreign surface: that would change the style.
- Every outside source: licence checked, note kept in `library/`, named in the file.
- L92's rule "as short as his normal hand" was the wrong measure: the normal hand itself is too stubby. It gets this skeleton too.

### L95 — A check that did not finish is not a pass (24 December)
A gate run was cut off by a time limit and its report still said pass, because no failure had been counted. Fixed in `gate.mjs` (crashed or missing moments fail; `ranFully` in the report). **When a check passes surprisingly fast, look at whether it ran.** Heavy scenes need 2 to 8 minutes: start them in the background with enough time.

### L96 — Measured contact is not a grip; a hand is judged alone first (24 December)
I called the phone hand solved because every fingertip touched and the gate passed. Kerry: he does not grip it right and the hand shape is messed up. True: the arm came in from the side, the palm sat behind the top half, and I had guessed the flesh around the bones.
- **How a thing is held comes first:** where the arm comes from, where the palm and the ball of the thumb sit. Phone: from below, palm behind the lower half, ball of the thumb at the lower corner, fingers round the other edge.
- **Take the real SHAPE, not only the bones,** and swell it a little into clay.
- **`look_tests/hand_lab.html`: the hand alone with the thing, six sides, before it goes on a character.**
- **"Solved" is Kerry's word.** I say what changed and what I still see.

### L97 — After changing one thing, look at everything it touches (24 December)
I slimmed Nathan's belt and never looked at David: his thighs swallowed it, and a partner's picture showed it to me. **A change in the kit is looked at on EVERY character that uses it, from the front too.** Cloth is tied in by a belt: it stays below and inside it.

### L98 — Right shape, in clear parts (24 December, Kerry)
Kerry on the real-shaped phone hand: "that hand model is actually solid." And what it lacked against David's old hand: that one "had details that didn't make it feel smooth and like depth to it. It's not realism but clear parts broken down." **This is our style in one sentence: the proportions and joints are true, the form has clear, rounded parts.** (Not by creases: see L99.) Not smooth all over (computer), not wrinkled (noise), not realistic skin.
For hands: `look_tests/tools/hand/parts.py` (one broad waist at the main bend, soft knuckles, fuller tips). The same question for everything else: which parts is it made of, and does one see them?

### L99 — Depth comes from form, not from lines (24 December, Kerry)
I turned "clear parts" into a pressed ring at every joint and a line between thumb and hand. Kerry: "theres too much going on like all those lines going up the fingers and that one from the thumb and main hand looks off." **Parts are read by their shape and by light and shadow on them; a line is not a part.** One change per finger, broad and shallow (wider than three times its depth). When a wish is about feeling (depth, softness), try the smallest step first, not the loudest one.

### L100 — Ask how people really do it, before building it (25 December, Kerry)
The thumb was good, but four fingers clamped round the side: "No one holds a phone like that... Most people will have their pinky under to hold the phone. Its not just a hand issue but the phone itself because scaling of the both of them are off... Even how the thumb come around the phone is weird."
- **An action decides the grip.** Scrolling with the thumb: the phone stands on the little finger, leans on three fingers across its back (only tips at the edge), its lower corner sits in the palm, the thumb comes up out of that corner. A fist round the side cannot scroll.
- **Size of a thing is checked against the hand holding it:** phone height 0.81 of the hand's length (it was 0.92).
- Before posing any hand: write down in plain words how a person does it (what carries the weight, what only guides, what is free to move). That list becomes the search targets: `look_tests/tools/hand/grip_scroll.py`.
- Repeated gestures are never the same: one quick, one normal, one slow where he starts to read.

### L101 — The real-shaped hand is for the phone shot only, for now (25 December, Kerry's decision)
Kerry on the scrolling clip: "it works but its not something I want to pass across our style yet." **So:** `kit/phone_hand.js` stays for the phone shot. David, Nathan and everybody else keep their hands. No roll-out, no mounting on other characters, until Kerry says so. The three resting hands (proud, tired, ashamed) are kept as studies; their POSES may still guide the old hands. "It works" is not "this is our style": ask the second question separately.

**Why it feels foreign (Antigravity's observation, a guess until Kerry confirms it):** David's face is about four big, plump volumes; a true hand has some twenty small ones on less space, and it tapers where nothing on him tapers. Alone with a phone it fits, thirty centimetres below his face two languages share one picture. If we ever change the hands: as few, as thick and as rounded as his nose and lids.

### L102: What is learned on one character goes to the whole cast, and practice stops when it stops helping the next video (25 December, Kerry)
Kerry: "why are we spending so much time on this David thing when we already did that video?" and "a lot things we have been working on hasn't been applied" to Rehoboam's world.
- **Before starting work on a place or person: which coming video needs it?** Say so to Kerry unasked.
- `buildPerson({ sculpted: true, ... })` (`kit/people.js`) now gives anybody the one-piece robe, hair, sideburns and beard, with their own belly and shoulders. Page: `hall.html?v2`.
- **Hair and beard are laid on the person's own skull.** The kit went back to David's head shape after building each head, so hair made for David sat on a wider jaw: skin showed through, ends became points. Call `useHead(shape)` before sculpting on a finished head.
- **A beard is one piece** along the jaw and up into the sideburns (`sculptBeard`), not a ball plus a strip whose ends stick out.
- **Palace layout (Kerry's point):** the main entrance never sits beside the throne. It lies opposite, at the far end of a long hall, with a solid wall behind the king; the door beside him leads to his private rooms. Plan: `production/for_kerry/25_palace_floor_plan.png`. Draw the plan before building walls.

### L103: Cloth is not trousers, and a beard is one round shape (25 December, Kerry)
Kerry on the new king: "you don't think the robe hug his legs too much? The beard also has a dent in it now and I feel like it would make sense for it to be a little more round."
- **A seated robe lies ACROSS both thighs** and falls wide from the knees; no valley down to the seat. `sculptRobe({ loose: 1 })`, now the standard in `buildPerson`.
- **Two forms joined by a small blend leave a dent.** The section along the jaw is one oval that gets slimmer toward the ear, and the moustache stays visible on top of it.
- **Single bright pixels in a row** that do not move when the part under them changes belong to another part: hide the parts one by one and read the pixel. Here it was the side of the neck, seen edge-on (polygonOffset on the neck, `kit/people.js`).

### L104: Clean is not the goal, character is (25 December, Kerry)
Kerry on the round beard: "Its just round and there's no personality to it in a sense. David beard had a little texture to it." And: shorten the beard where it touches the sideburn, so both are the same height.
- **Fixing a fault must not take the character away with it.** After removing a dent, compare with David again: what did his have that this one has lost?
- **Beards have soft strands** (David's own pattern, as form) that fade out under the moustache, and a lower rim that ends in locks.
- **Beard meets sideburn (Kerry's solution, it works):** the beard rises and slims along the jaw, ends at the sideburn's height, and its lower edge runs in one line from chin to sideburn.

### L105: Beard and sideburn are ONE band of hair (25 December, Kerry; replaces the last point of L104)
Kerry, with a circled close-up: the beard was slightly taller where they touch, and "I still wanted that roundness going up the side but done with texture. It would have to be perfectly aligned with the sideburn size and make that round to his main beard."
- One band along a path: down as the sideburn (same width, same flat section, same thickness), round the corner of the jaw, fuller toward the chin, strands all the way. `sculptBeard`, path `B`.
- **Two surfaces that must look like one never END on each other.** Give them the same shape where they overlap and let one take over from the other at a flat angle: no ledge, no tip.
- When Kerry describes a solution, say it back in one sentence as a SHAPE before building ("one band that bends round"), not as a measurement ("same height"): I had built the measurement and missed the shape.

### L106: Hair grows out of the skin, it is not cut out and laid on (25 December, Kerry)
Kerry: the round U was "too perfect", then the straight cheek line "is just like straight... placed onto his face".
- **A hairline is never one geometric curve**, neither a perfect round nor a ruler line. Between its two ends it dips a little, the locks end at different heights, and the hair gets thinner toward the skin. `sculptBeard({ cheek: 0.4, blend: 1 })`.
- The same strands run up to the edge; a smooth strip along the edge looks like a sticker.

### L107: The king keeps his two-block moustache (25 December, Kerry's decision)
After four separate moustaches and one that ran into the beard, Kerry: "Forget it ill just stick with the old block." **Do not bring the moustache up again** unless Kerry does. The others stay in the kit unused (`stache: 'soft' | 'full' | 'droop' | 'curled' | 'merged'`).
- Too many rounds on one small part wear out the person who has to judge them. After two rounds on a detail, offer to leave it and move on.
- Before offering variants, ask whether the idea itself is right: four variants of a separate moustache were four times the same mistake on a thick beard.

### L108: What the king taught, the six got from the start (25 December)
- Every bearded man gets the band beard with strands (`sculptBeard`), bald men with a slim wisp at the ear (`fringe`), long-haired men with `beardBand: true`. Different lengths and cheek lines per person (`v2` in `kit/cast_rehoboam.js`), never copies of one beard.
- **A long beard rests on the robe that is really there** (shoulders included, `robeMap`), front and back moved together. Pushing single points flattened it and scrambled the strands.
- A stray piece that stays after two fixes: stop guessing, print the rows of the mesh. It was a search limit that counted "very far" as "inside".

### L109: A held thing lies INSIDE the hand (25 December, Kerry)
Kerry on the rough video: "the hold man holding the scroll and its going through his hands."
- Closing the fist more did not help: there is room for a stick of 13 mm radius in a closed fist, the scroll had 26. **Measure the room in the hand, then choose thing and grip together.** `curl: 'grip'` (kit/claychar.js) + `{ grip: true }` in `holds`: about 20 mm radius, solved for contact with palm and both finger links.
- A pose never opens a hand that holds something (`grip` in film_hall.html).
- **Each king has his colour:** David purple, Rehoboam blue, Solomon green and gold. One person at two ages = same face, other hair, beard and lids (`solomon`, `solomon_young`).
- **One scene, one place:** the king never steps out of a palace door and stands somewhere else in the next picture.

### L110: Cloth has two sides (25 December)
Cloaks were a sheet without a back: the shading pass saw through them and drew the feet behind onto the cloth. `thicken()` in kit/people.js gives every cloak of the sculpted cast 1.7 cm and a rim. Single sheets (DoubleSide) are never used for anything seen on screen.

### L111: A surface built inside out shadows itself (25 December)
Every modern sweater had a darker lower sleeve since video 1. Not the colour: the sleeve's points ran top-down, so its normals faced inward and the shadow offset pushed the wrong way. Lathe points always run bottom-up. When one part of a garment is darker than the rest, check its normals before changing its colour.
- Taking a partner's file: take what it imports too (`grey_blockout.js` was missing, the page hung silently). `film_stills.mjs` now stops at once and names a missing file.
- Two people at a table: turn both about 25 degrees toward us and film each face from the other's side. Straight across, we only see profiles.

### L112: A room is measured for OUR people (25 December, Kerry)
Kerry: "the room looks a little tight too base on scaling and how close they are sitting." The kitchen was measured for thin stand-ins; our people are wider and have big heads.
- Sizes that work (metres, floor = 0): seat 0.47, table top 0.76, table 1.1 long, seats 1.6 apart (roots), ceiling about 3.1, back wall about 3 behind the table. Two people at a table: at least two head widths of air between the noses.
- Portrait: more space between people means the camera goes back; nobody touches the picture's edge.
- Sets are always judged with the real characters in them, never with stand-ins.

### L113: "Pass" with nothing checked is not a pass (26 December)
The kitchen "passed" twice because the page had declared nobody (`window.__ref` was not set). With both women declared the check found 19 faults: backs in the chairs, shoes in the table legs. `gate.mjs` now FAILS a 3D page that declares nothing. Always read WHICH lines of the report say "n/a".
- Seated at a table: hips straight on the chair, about 5 cm off its back; turn the upper body (`lean` twist about 0.25), never the whole person. A chair in use stands a few centimetres further out than one pushed in.

### L114: A room is built from parts, not from painted boxes (26 December, Kerry)
"I see basic shapes and everything is soft which is the basic when it comes to code." I had approved the kitchen after checking warmth, scale and props, and missed that it was a coloured blockout (it still imported `grey_blockout.js`). Every room now follows `library/ROOM_STANDARD.md`; compare every new set side by side with the palace hall before showing it.

### L115: Light walls for dark wood; a broken pixel takes its neighbour's colour (26 December)
- Kerry on the built cafe: "the room feels a little dark with all the tones that are used." Floor, counter, ceiling and beams were all dark. Now only the wood is; walls and ceiling are light, and soft light fills the room (middle brightness 91 to 117).
- Black dots on the marble: three guesses were wrong (shadow, brass band, corner shading). Testing one suspect at a time and asking the scene what is at that pixel found it: pixels broken by the lighting were painted nearly black in `kit/dof.js`. They now take the nearest healthy colour.
- A level is passed on with numbers, a reference and questions, not with "make it better" (`ROOM_STANDARD.md`, `tools/room_level.mjs`).

### L116: Glasses lie on the skin, hair does not hang through them (26 December, Kerry)
Kerry: "the sister hair and glasses touching near her ear bothering me." Her bob came from the king's hair with his sideburn strand, and the arm of the glasses ran straight through it.
- `sculptHair({ tucked: true })`: tucked behind the ear, no strand in front. For anyone with glasses.
- The arm of the glasses is one bent piece, laid on the real head by raycast, over the ear and hooked behind it (`claychar.js`), clear of the eyelid's corner.
- Anything taken from another character (hair, beard) is looked at from the side again on the new head.

### L117: Under the eyes nothing swells; a bearded man smiles with the moustache only (26 December, Kerry)
Friends who were "all laughing" looked worried, because nothing moved under a beard. My first fix pushed the lower lids up and added cheeks. Kerry: "they don't look right. You don't see how under their eyes look": swollen double bags, extra lumps that did not grow out of the face. I had shown it as finished without zooming in on the eyes.
- `setFace({ joy: 0..1 })` now only lifts the moustache's ends (hinges that were already there). Lids and the area under the eyes stay as approved. It reads as a small smug smile, not as laughter.
- Do not use high `squint` for smiles either: it rolls the lower lid up into the same bag (keep it at 0.2 or less).
- No separate lumps on a face, ever: whatever swells must be part of the one skin.
- A new expression is shown to Kerry only after zooming in on eyes, mouth and cheeks, and with a sentence saying what it is for.

### L118: Necks from behind, hair that never touches the robe (26 December, Kerry)
Kerry: "the friend with the long hair got a couple glitches when it comes to his hair going through his shoulders and like his ears. Also the characters head don't be connecting to their bodies when see a back angle so they probably need necks."
- `napeOf()` in kit/people.js: the back of the skull curves up to the nape, a neck comes out of the collar and bends with the head (bottom fixed, top follows). From the front nothing changes. Hair at the back is cut 6 cm higher.
- `longHair: true`: thick, over the ears, ends above the shoulders. Hair that hangs lower cuts through the robe as soon as the head turns.
- Every new character is looked at from 0, 70, 120 and 180 degrees, also turned and nodding: `back_test.html?who=a,b&turn=0.5&nod=0.25`. The first neck stood out behind the head like a post, and only the nod showed it.

### L119: A glitch on one character is searched on ALL characters (26 December, Kerry)
Kerry: "Whats this hair glitch that keep on happening on different characters?" It was one old hairstyle (`swept`: loose strands over a ribbed cap) on four people, and the old two-band beard on the whole crowd. I had repaired single people each time.
- `hairStyle: 'swept'` and `'wavy'` are not used for new people. One-piece hair: `crop: true` (short, fuller on one side), `curl: 0..1`, `longHair`, `tucked`, or full length.
- Every robed person, the crowd included, is built with `sculpted: true` (kit/crowd.js does it): one body, neck, one-piece beard. Knee tunics work through `hem`.
- After fixing something on one person: `grep` the cast for the same setting before showing it.
- Beards on robes: length above 0.05 rests cleanly on the chest; around 0.0 to 0.03 on a narrow head it ripples at the collar.
- Dotted lines on floors: broken pixels again; `kit/heal.js` right after the RenderPass in every film page.
- Kerry asked why only one person was bald: a feature that sets one person apart needs a reason in the story.

### L120: Body parts are measured against each other, on everybody (26 December, Kerry)
Kerry: "what about something going through something like hair and ears and whatever else around their bodies. I can see two old men with the hair and ears issue. For other parts of their bodies idk."
- `node look_tests/tools/body_audit.mjs "back_test.html?who=a,b" OUT 1`: every part (ear, hair, beard, headwear, robe, cloak, hands, feet, held things) against every other, head straight, turned both ways with a nod, and tilted up. Five people at a time. Must say "clean" for every new or changed person. `ALL=1` also shows what is covered on purpose.
- First result: hair stood in the ear on ALMOST EVERYONE (2 to 5 cm), not on two. All hairlines now run around the ear with room behind it.
- The bald men's hair ring is new (`wreath` in `sculptHair`): lies close, thins out at the top, bottom and temple. Strand grooves must fade out where hair is thin, or the edge gets notches like a castle wall.
- It does not cover scene poses (hand on chest, cup at mouth): that is what `gate.mjs` G1 is for, per shot. The modern people are not in this tool yet.

### L121: A solution, not a detour: hair feels the ear (26 December, Kerry)
Kerry: "I wouldn't say we are finding real solutions with these and they are more like shortcuts. How can we ever have ears and hair exist where they can touch without the ears being an issue. They aren't looking right because its just a big gap on the side of their head."
- L120 only kept hair away from ears. Now `earField()` in kit/robe_sculpt.js gives the sculptor the ear as a solid: hair and beard lie against its surface, 3 mm away, wherever the hairline runs. No hairline needs a safety gap.
- Styles that all work: all around the ear and into the beard (king, `join: true` for bald men), cut short above it (elder_tall), tucked behind it with glasses (sister), short cut, curls, covering it (`longHair`).
- Under a wrap or hat the hair runs INTO the cloth (`under`), never ends below it. Look from behind.
- **When two things collide, do not move one away. Teach one the shape of the other** (as the sleeves know the throne, the long beard the chest, the neck the head). A gap is a new fault.

### L122: Plan first, and measure the plan on the person (26 December, Kerry)
Kerry: "Why the couch so small? Scaling still off? ... table too and things around. Even the window in the back going through the board. The lamp stands in the middle of the window. We skipped a few steps."
- I had given Codex the sizes of video 1's couch, which was too small already, and had dropped the plan altogether after "the layout itself doesn't matter" (that was about approval, not about having one).
- `ROOM_STANDARD.md` step 1 is the plan again, with a table of sizes for OUR people. A stretched object is no repair: the couch was rebuilt with its own numbers.
- Check of a finished room, from the front: does the back reach the shoulder blades? does anything stand in front of the window? does any edge run into another (sill, panel, curtain)? why does each thing stand where it stands?
- Every light goes where the story wants the eye: the lamp now lights the free seat with the scroll.

### L123: Only the king looks like the king (26 December, Kerry)
Kerry: "That one friend looks too much like the king. He got like his own mini crown and the same clothes as him." The idea (he copies the king in everything) was in my head, on the screen there were two kings.
- Nobody else wears anything on the head that could be a crown, and nobody in the same scene has the main person's colour or cloak.
- A character joke must be readable without knowing it. Behaviour may copy the king (he lifts his cup when the king does), clothes may not.
- New group of people: put them side by side, small, and name each one in half a second.

### L124: Measure what makes a shadow before changing it (26 December, own check)
A dark ragged patch on the friend's robe looked like a stain. Taken for his beard's shadow, the sun was softened, lightened and the head taken out: three renders, no change. One ray from the chest to every light gave the answer: his own raised hand with the cup, in the front key light.
- Shadow in the wrong place: shoot a ray from the spot to each light that casts shadows and read the first thing it hits. Then change that light.
- Front key lights get soft, light shadows (`shadow.intensity` about 0.35). Only the sun draws hard ones.
- A repair filter is checked on real patterns too: the first sharper one nibbled at the carpet's corners.

### L125: A group needs a reason to stand where it stands (26 December, Kerry)
Kerry: "Why is the King standing with them? The friend arm is also going through the King. Something is glitching through the bottom of that friend robe... it would make sense for the king to go somewhere to meet up his friends... and they are sitting together."
- Four people squeezed shoulder to shoulder: a raised arm ran through the king's neck, and the loud friend stood IN the wine tray (jug through his robe). Moving the actors after dressing the room was never checked against the props.
- First ask what the people are doing there (sitting, drinking, asking), then place seats, then people, then the camera. `production/rehoboam/WORLD.md` had it right from the start: "stands apart from the old men, sits among his friends". Read the plan again before each scene.
- Before ANY moving clip goes out: the still check (gate, set audit, zoom at the feet) at its first, middle and last frame. This clip went out without it.

### L126: The robe is as wide as its wearer, and a resting hand rests (26 December, Kerry)
Kerry: "the King robe is tight around his legs so on the sides where it comes down is two little things that's outwards. You should also watch out for the King and friend hand that's on his side so they don't touch or go through each other."
- Every seated robe had David's lap. On a broad man the hips ended in a corner left and right of it. `sculptRobe` now widens lap and skirt with the hips of the person (`R.lapWide`), one line from belt to hem.
- Hands: `window.NEAR()` (film_friends) measures every hand against everybody else in all shots, START and END. At least 6 cm.
- "Hand on the thigh" was a number, not a contact: the ray hit hidden old legs, then the sleeve, and the arms were too short for the place. Now the place is reachable and the hand is lowered until its own points lie 2 to 4 mm over the cloth (`R.lapMesh`).
- The gate passed all of this. It finds what goes INTO something, not what floats above it: look at every hand.
- Dots in moving shots: `look_tests/tools/clean_dots.py IN OUT` on the frames of each shot before joining. It takes only specks that last one or two frames; patterns, pins and glints stay. Part of every final render.

### L127: Arms go out for a reason and come back (27 December, Kerry)
Kerry on the first moving line: "The way they hold their arms. The friend just has his arm up and the others got them out still."
- A gesture had a start and an end, and the end stayed. Every arm now has its own keys in seconds (`arms` in `kit/film_friends.js`, run by `kit/move_people.js`): rest, go out on the word that needs it, small beat, come back. Nobody holds an arm in the air longer than about one second.
- Resting place first: a cup rests low before the belly, an empty hand on the thigh. Two people never move their arms at the same moment.
- **What Kerry liked, do it on purpose:** "It starts with him lifting up his arms and then switch to a closer shot and his arms are lowered. Its nice." Wide or medium shot = the gesture; cut on the word that matters; close shot = arms down, only the face works. For every line that matters.

### L128: Fire and things in the hand are built, not hinted (27 December, Kerry)
Kerry: "since David video that got worked around and never a proper fix is fire... The fix was just something flat that wasn't even in place." And: "the man holding the wine have the cup small and it glitches through his hand."
- `kit/fire.js` is THE fire: `flame` (on a wick), `blaze` (campfire), `torch` (stick, bronze ring, burning cloth head with the fire around it). A solid shape, bright inside and orange at the rim from every side, bending in waves (`fireTick(scene, t)`). It stands on a named point of the thing that burns (`oil_lamp.userData.wick`), never on a guessed number. Test page `fire_test.html`. The old David pages (`throne.html`, `palace.html`) still have the stand-in: swap before either set is used again.
- Size and place of an object belong in the object (scale, position), never only in its shader: the ambient-shadow pass uses its own shader and painted one-metre flames on the wall. The gate did not see it, the zoom did.
- Kerry again, after the first try: "The fire in the small pot still off. The only one you fixed was the torch." The flame stood on the tip of the spout, in front of the pot. It now rises from a wick standing in the oil INSIDE the bowl. Look at every burning thing by itself, from the front, the side and in the real scene, before saying fire is fixed.
- A thing for the hand is built ROUND the fist: a rolled thing of about 20 mm radius in `curl: 'grip'`, a slim stem of 13 mm in `curl: 'stem'` with the thumb ACROSS it. Our fingers are too short to go round either; without the thumb the hand is open on its inner side. Longer than the fist is wide, wider parts only above the thumb and below the little finger. Look at the hand from six sides (`fire_test.html`, shots 20 to 25). The scroll (L109) and the cup now follow this.
- A full cup stays level: `levelCup` bends the wrist.
- Something Kerry has named once and I "worked around" goes on the open list until it is really built.

### L129: Every opening looks out on something (27 December, Kerry)
Kerry: "Is the window like this cuz of low resolution?" Only the stair-step edges were. The speckled grey between the bars was a dark wall half a metre behind the window, full of ambient-shadow noise. (First guess, "nothing there", was wrong: the full-size picture showed it.) Behind a window is a bright sky far away, behind a door a lit passage; no unlit surface close behind bars or slits. Judge a doubtful spot at FULL resolution (`ss = 1`) before blaming the test size.

### L130: Sad looked angry (27 December, own find on Antigravity's sheet)
The speaker pleads for his people and looked furious, the more the sadder he was set. In the kit `sad` tilted the upper lids TOWARD the nose, the same way as stern. Now the outer corners go down (`claychar.js`), for everybody.
- Every mood is checked by itself on a face test page (`joy_test.html?ex=sad&who=...`) and named by someone who does not know the setting.
- A head wrap or hat must leave the brows free (`lift`): under a beard the brows and lids are the whole face.

### L131: Everybody who is asked reacts (27 December, Kerry)
Kerry on the old men: "its the group of old men he asks but only one move forward while the others in the back looking passive. They all should move forward... In the first shot they are just looking down."
- The voice says "asked THEM": then all of them act. One leads, the others follow a beat later, nobody stands there as decoration.
- People below a throne look UP at it: `look: [0, 0.28]`, lids open, head back a little. With the camera above them, a level gaze already reads as looking at the floor.
- `faces: { who: [[second, face, head], ...] }` in a shot row gives a face more than two states (listen, look at each other, answer).

### L132: Look at a shot moving, then at every still part in it (27 December, own check)
- An arm nobody gave a key kept the pose of the character sheet: the king's fist hung before his chest through a whole shot. Every arm in a shot has a key, even if it only rests.
- A flat pattern seen at a low angle turns into spikes when a person covers half of it. Small patterns under and behind people, or none.
- A lifted hand between sun and chest throws a dark patch: put it beside the body.

### L133: A key object is recognised in one second, or it is not in the film (27 December, own check)
The yoke is what the whole nation complains about. It was a plain red tube ("a sausage"), and its own close-up pointed at empty sand, because the place had moved with the new square.
- Every key object (scroll, yoke, crown, cup, phone) uses its built model from `world/`, never a stand-in from a shot file, and is looked at alone in its shot: would somebody who does not hear the voice name it?
- Cameras of insert shots are aimed at the object's own position, not at numbers.

### L134: Everybody in the picture knows something (27 December, Kerry)
"What if we have the friends behind him react because they know what he was gonna say like they make faces instead of looking passive... the 'we'll serve you' shot they could react a little more."
- Ask for every person in a shot: what do they KNOW, and what do they WANT right now? The loud friend mouths the king's line along (it is his), the small one looks from one to the other and cannot wait. The people look at each other ("can it be true?"), bow on "serve", look up again.
- A word that is an action is acted by the whole group: `bodies` (lean keys) for the people in front, `CROWD_OUT` for the crowd, running through it like a wave.
- Reactions need size: friends were moved in and the camera closer until their eyes could be read.
- What a person carries is put into their hands on every page (`pose(R, c, HOLD)` once). The mother had been holding up two empty fists.
- Yoke: `world/yoke.js`, second version after a photo of an old yoke Kerry found (used for the construction, the photo itself is not in the repository).

### L135: Stone is hard, and nothing is one colour (27 December, Kerry)
Kerry: "the outside scene feels soft. Just the way everything looks out there. Even rocks that are made are soft unlike real rocks." And, before I had thought of it: "multi colors... like how an artist will use a bunch of colors and like layers until something doesn't have that soft look."
- All our stone was one blurred light/dark pattern on boxes with round edges. `kit/stone.js` is the standard now:
  `harden(place, { ground })` gives a whole built place hewn blocks (sharp edges, broken corners, no two alike) and a surface with pits, chisel strokes and cracks in WORLD size; `shards()` lays loose rock on the ground; sand has grain and small stones.
- **Broken colour (layers):** each stone has its own tone; inside it ochre, cool grey, rose and pale lie over each other; pits and cracks are brown, not black; broken edges are pale fresh stone; dust at the foot of the wall. Use this for wood, cloth of the poor, clay jars and plants as well.
- A king's house is cut finer and broken less (materials named `palace_*`).
- The people stay smooth clay. Hard ground behind them makes them stand out: contrast of surfaces, not realism.
- A photo of the real thing makes the object right at the first try (the yoke). Ask Kerry for one, or look for one, before building a key object.
- **How much (Kerry, after the first version):** "a little too extreme... we don't want to get too extreme cuz of how the characters look. Even like the stone step is too extreme with all those big gaps which cause more harm than good." The values in `kit/stone.js` are now the approved level: fine grain, a breath of colour (`layers` 0.1 to 0.2), tight joints, nearly straight edges, hardly a crack on a palace. Measure: the eye goes to the people first. If it stops at the ground, it is too much.

### L136: One language for form and surface (27 December, Kerry)
Kerry on the second stone: "You see how the stone looks fake and real at the same time. Its soft and hard at once. I don't really want realism but at the same time I don't want soft fake looking plastic or like a fake looking flat image."
- The surface spoke photo (scratches, pits, cracks printed on), the form spoke lump (waves, soft edges). Our people are the measure: simple clear shapes, matte, every detail SHAPED and never printed on.
- Stone is CARVED (`carved()` in `kit/stone.js`): a box from which planes are cut. Flat faces, clean narrow bevels that are never quite parallel, now and then a knocked-off corner, a quiet tone of its own per stone, an even fine tooth as the only surface. No scratches, no pits, no cracks, no waves.
- The same question for every material (wood, clay, cloth, leaves): is this detail a shape or a picture of a shape? Pictures of shapes go.
- `stone_test.html` shows steps, wall and sand beside our people in 25 seconds. Surfaces are found there, not in the big scene.

### L137: What is shown is what is in the film (27 December, Kerry)
Kerry circled the steps: "You see how bad the gaps are and the way the front of the stones look still has that bad look. The one that has 1 & G is much better because the way the edge of the stones are and how it drops... it doesn't have soft line edge and those goofy looking gaps with darkness in there."
- The good picture was my test stage, the bad one the real scene. I had built the steps twice, and sent both without comparing them. Now there is ONE builder (`royalSteps` in `kit/stone.js`), used by the test stage and the scene. Never copy a set piece into a test page: import it. Before sending: the same crop of test and scene side by side.
- **An edge** is a clean narrow bevel, a little paler, and the light must catch it: top brightest, bevel lit, front a clear step darker. Too flat a sun, or a stone too bright, and the edge is gone and everything looks soft.
- **A joint** is a narrow even groove with mortar 12 mm behind the faces. Never an open slit with darkness in it. No joint above another joint, stones of different length.
- Royal work has no slanted cuts and no folded fronts. Rough cuts are for the old town wall.

### L138: Everything is made by hand, not only the stone (27 December, Kerry)
"Carry this principle across different things like the actual buildings where they don't look realistic but just enough so they don't look too plastic... tools... even like the yoke", and: "The landing inside the palace hasn't gotten any work done. Even the carpet."
- `kit/craft.js` is the workshop. `work()` takes real tool cuts out of a shape (only inward, so hands and holes keep fitting) and makes worn edges paler. `stick`, `timber`, `band`, `ring`, `blade` are made with it; `timbers(root)` turns every cedar box of a building into a worked beam (far ones coarse, or the page loads for minutes).
- Floors: `royalFloor()` in `kit/stone.js`, laid like the steps. Carpets: `woolRunner()`, ribs, twisted side cords, stepped diamonds of coloured thread, tassels; `path` lays it over steps. One builder each, inside and outside.
- A carpet seen low and half behind a person has no diamonds (L132 came back once more). A carpet far away has flat ribs, or it flickers.
- Sand has an even tooth, no printed rings and cracks.
- A cut must only touch its own surface: on a bent thing the other limb lies in the same plane and was torn (the bows of the yoke).
- When a word is unclear ("landing"), say which place in the picture is meant.
- `craft_test.html` shows yoke, tools and beams in seconds.
- **How much, for the carpet (Kerry: "too much, we can make it smoother"):** thick ribs looked like corduroy and pulled the eye down. Fine flat ribs, half as many diamonds. The same measure as for the ground (L135): the eye goes to the people first.
- **Columns, panels, private room (same day):** `shaft`, `timberOnce`, `twin`, `plainWood` in `kit/craft.js`; `wall_bay`, `pillar_cedar`, `beam_cedar` use them, so every hall gets it. Printed wood grain, the mottle picture on plaster (dirty streaks) and the canvas picture of a rug are gone. Plaster walls that meet in a corner keep closed edges (`harden(..., { plasterEdges: false })`), or a bright line shows. Round clay is drawn with a round line (`softly`), or its outline has corners.

### L139: Zoom into the shadow edges of every close-up
In the king's close-up the shadow of his beard ended in fine stair steps on the shoulder, like hatching, and would have flickered. One big shadow map for the whole square is too coarse near the camera. Outside now uses 8192 with `PCFSoftShadowMap` (no extra time). (The dot cleaner still removes about 200 specks per frame in this shot, so those have another cause; it only made me look.)

### L140: Bows, grips and the people in the background (27 December, Kerry)
"We aren't dismissing these small things and we are making sure that we put full on effort into what we do." Kerry circled: hand through the hoe, something on the hat, hands not on the basket, toes through the robe, head cloth through the arms, hammer through the fist, a twin right behind, a foot in the ground, the friends' hems through their legs.
- **A bow bends at the hips.** The robe tilted like a board and its hem pressed on the toes. `R.setBody` keeps the hem of a standing robe where it hangs (kit/robe_sculpt.js).
- **What falls from the head lies on the shoulders.** Head cloths and the long hair under them follow the head only at the top (`drape` in kit/people.js).
- **Hands hold things, things do not hang near hands.** `gripUpright` and `followPole`: the fist closes round a standing tool and slides on it when the body moves. `cradle`: palms on the sides of a basket. A placed hand carries `fixed`, or `R.solve()` pushes the arm outward afterwards and the hand holds air.
- **Nobody hidden under a hat:** hair ends below the brim.
- **The crowd is a cast** (`kit/cast_town.js`, 13 people), never copies of people we know by name. `crowd.place(spots, { cam, ground })`: nobody near his own twin, the near ones baked fine (7.5 mm, fingers finer).
- **Feet stand on what is there.** Paving slabs lie 3 cm above the sand; `stand()` in film_shechem.html finds the height and moves a person who would stand half on, half off. A crowd leans by slanting, not turning, so the soles stay flat.
- **See it before the film:** `bow_test.html?who=a,b` (upright, bowed, side, hands, feet) and `crowd_test.html` (all townspeople in a row; several pages at once bake them faster). New person, new prop or new gesture: look there first, then the SAME spot in the scene (L137).

### L141: A solved hand must be solved smoothly
`followPole` searched the arm anew in every frame by trial steps. In the picture it looked perfect; in motion the farmer's arm twitched for one frame, because a second arm position fits almost as well. Now least squares from the commanded pose: neighbouring frames get neighbouring answers. Measured in `bow_test.html` (DBG=1): largest kink 0.002 rad through a whole bow, a twitch is seen from about 0.05. Anything solved per frame (hands, feet, cloth) gets this measurement, and single frames are laid side by side before a clip is sent.

### L142: Everybody who is seen acts, and fingers touch what they hold (27 December, Kerry)
"There's still two of the same guy in the back, one is just skinnier." "The farmer and the lady hand wasn't done right." "Why does only the 3 people in the front react? and bow"
- **Whoever is in the picture is a real person** from the kit with a small part of their own (`kit/acting_town.js`: `CAST_TOWN`, `SPOTS`, `TOWN_ACT`). Baked figures only outside the picture or very far away. Tilting a frozen figure is not a reaction.
- **A crowd reacts one by one:** different start, depth, speed, and two or three with an idea (the girl peeks at the king, the boy is late, the stonecutter keeps his eyes open).
- **Different means different at a glance:** same beard + same colour + same pose = the same man, also with a hat. At most one bald man, one curly head in a picture. Cast by hand, not by chance.
- **Fingers close until they touch** (`touch`, `poleAt`, curl 'pole' in kit/claychar.js; `cradle` closes every finger on the real basket). Before, they bent by a fixed angle. `onHeart`: a flat hand on the chest, not a fist before it.
- **Look at hands from two sides in close-up** (`bow_test.html`, shots 4x to 9x) before a scene is rendered. From far away these were called right twice, and they were not.
- **Rows behind a front row:** compute where the heads land in the picture. A camera at the height of who looks at them (the king on his steps) frees the back rows.
- **The second twitch (same day):** the farmer's hand jumped 117 mm for one frame on its way to his heart. `R.solve()` turns the shoulder in more than one joint, and only one of them was undone. A placed hand is now blended in all joints, and `solve()` steps back until it just touches (whole steps moved an arm 2 cm). `bow_test.html` measures the way to the heart and back at 24 frames a second. **Lay the hands of a rendered shot side by side, every frame, before sending: both twitches were only visible there.**

### L143: A leg swings from the hip
Seen from behind for the first time (shot 28, the tribes leave), the back leg came out through the tunic and the women's heels through their robes: `R.stride` slid the feet, and the shin went along like a post. Now the foot turns about its ball (heel up behind, toes up in front), the top of the shin stays under the cloth, and the hem of the robe gives way at each foot (`reachOf` in kit/robe_sculpt.js). Long robes take short steps (0.5 m a pair), tunics 0.74. A tool is carried a hand above the ground while walking. Look: `bow_test.html` shots 1xx (from behind) and 2xx (from the side), xx = percent of a pair of steps.
- **Same picture, other meaning:** the bow and the leaving are shot from the same place. What people did there before is still in the viewer's eye.

### L144: Matte skin, and an insert is built for its frame
- **Shine:** foreheads and noses had bright discs in the noon sun (gate G6 reported them for weeks). Skin is at least 0.8 rough now (`buildPerson`), one place for everybody.
- **Shot 31, the cups:** in an insert only what is in the frame counts. The two friends sit nearer (`move`), what is outside is put away (`away`), and the cups are solved on themselves (`HOLD.cupTo`): bowls touch exactly on the word "yes" (1.12 s), then spring back a finger's width.
- **On a word:** find the second of the word in `voice_words.json` first, then place the action.
- **Solve and show the same pose:** the cups were solved for bodies that sit still, the mover then leaned both friends forward by 2 degrees, and one cup stood 3 cm in the other while the calculation said 1 mm. Measure in the pose that is shown (`window.CUPS()`), and look at the contact enlarged.

### L145: Two hands lift a thing
Shot 5, the crown. Four tries, each looked right from a distance and wrong up close.
- Close behind a stand his feet and sash were in the stone; a step back and the hands did not reach; bending over it pushed the belly through the crown. What works: the thing at chest height (1.0 m), he stands 0.69 m behind and leans 0.2, and **he brings it toward himself** while he straightens up. Arms are solved for every height with the lean of that moment.
- **Measure the hand to the thing** (`crown_miss_mm`), then look at the contact enlarged.
- A face that should stay out: look from above, not lower. The empty cushion with its dent at the end says more than a face.
- **Lining:** between wrist and cuff one saw through the sleeve to the floor. Every sleeve has a dark lining now (kit/robe_sculpt.js).
- **Same picture twice** (11 and 12): only the light and the person on the throne change (`light: 'gold' | 'grey'`).

### L146: A thing that is picked up moves by what the hand has moved
The crown snapped 1 to 2 cm in one frame when the lift began: it was set from the hands' absolute place, and that never matches the resting place exactly.
- At the moment of the grip, remember where the hands are. From then on: resting place + (hands now - hands at the grip). Same for the tilt.
- Several solved poses are joined by one curve and one timing. Two pieces with different speeds show as a jerk where they meet.
- Clip check: list the difference between neighbouring frames. A single high value at the start of a movement is a snap.

### L147: Join only what is finished
The first joining of the whole story started while clips were still being cleaned. It looked fine on an overview, but could have held old or half pictures. Before joining: no cleaning runs any more, every cleaned clip has as many pictures as the rendered one and is newer. After joining: list pictures that equal the one before; only the known one-frame holds may be there.

### L148: First full viewing, first fixes
- **A fix goes into the shape everybody uses.** The crown's points were solved for the worn crown (L57) but the crown on the cushion was a second model with the old cones. One object, one builder: `kit/crown.js`, band and points are a single skin, so nothing can stand out over the edge.
- **A falling thing is watched the whole way down**, not at the start and the end. The scroll lay across the armrest with one end over his lap; it could only fall through him. It lies along the armrest now.
- **One place.** A door shows the real place behind it, never a painted substitute. Kerry sees at once that the hills are other hills.
- **The same crowd comes and goes.** Count the people in the shots that answer each other.

### L149: How they walk
Kerry: "the characters moving side to side in a way. Not in an obvious way but fake sneaky." Antigravity found: the body tipped as one stiff block with the big head on top, and only 7 mm of weight. Then measured in the kit: **every arm swung with the leg of its own side** (a camel's walk), in every video so far.
- `kit/walk.js` (five ways of walking: king, farmer, elder, mother, boy; by Antigravity): hips shift over the standing foot, the body drops onto the front foot, the head stays level and turns against the chest, arms swing against the legs and a little late.
- **Measure a movement, do not only look at it:** where is the left hand when the left foot is in front? One line of numbers showed what nobody could name.
- **A crowd that walks takes steps.** Frozen figures that glide read as robots. `loadWalkers` bakes twelve moments of one double step for each person.
- **The same nation comes, stands and leaves** (`nation()` in kit/film_shechem.js): ten tribes, one quiet dye each, families of one to four with gaps.
- **A face is saved for its name.** Do not open on somebody close and introduce him six seconds later.

### L150: Carrying a beam, and a crowd that takes part
- A thick beam does not go into a small fist: the hands stood in the air above it. It lies **across both forearms**, like firewood (`kit/carry.js`): the sleeve is measured from above, the beam from below, the gap is a few millimetres.
- **The far rows take part.** Front rows bowed, the back looked on (Kerry saw this once before, L142). `loadWalkers(..., { move: 'bow' })` bakes six moments of a bow; the wave runs from front to back.
- **Hands and feet of new people always come from the kit** (Kerry). Odd is welcome, silly is not.

### L151: A background has a plan, not only things
Kerry about the first city: "a little too busy / cluttered. There should be a clear path to the king's palace with buildings beside that. At the very end a little something so it doesn't look like it leads to nowhere. The buildings are all the same colors and they're all tall."
- **One line for the eye:** a clear road, things beside it, one thing at its end (here the oak of Shechem, Genesis 35:4). Filling every gap with houses is the opposite of a place.
- **Low houses** (one storey, one in four with an upper room), **each its own colour**, no two alike side by side, open ground between them.
- **Look through the film camera first:** the gate hid everything. It is wider and lower now, so one looks down the road from the king's door.
- `city_test.html` shows the city from every film camera in 15 seconds, without people.

### L152: Nothing new stays smooth
Kerry: "Make sure you are careful so these new buildings and floors aren't left smooth like our old works. Even the tree could be upgraded."
- **Every surface has its own grain** in world size: trodden road, packed-earth roof, plaster, sand, wool, reed (table `SURF` in `world/city_road.js`). Far things get a coarser one, so that it still reads.
- **A floor has a history:** ruts, a kerb with gaps, worn slabs, loose stones, dry grass along the walls.
- **A tree has leaves:** tufts thick as clay stand out of the crown, lighter on top.
- **Measured:** `smoothList(root)` in `kit/stone.js` names every visible material without grain. A cloned material keeps the mark "rough" but loses the grain: make a new one.

### L153: Clouds and skies
Kerry about the old ones: "I feel like it wasn't our best work." Flat pale ovals; Antigravity's new ones first were smooth pebbles, then my first try looked like teeth.
- **A cloud is a heap** (`world/sky_days.js`): a flat base, five to seven big swellings, forty smaller ones on their shoulders, melted only a little. Shade lies where two swellings meet. Too much melting and it is a tooth, too little and it is a bunch of balls.
- **Its light is painted** (sun side, sky above, warm from the hills below), so no lamp of a scene can spoil it.
- **The sky tells the story:** morning 6 to 9, noon 10, heavy third day 24 to 28, late light over the empty square 29, 30. The sun follows a little.
- **Helmets, hats, crowns are measured on the head they sit on** (`kit/guards.js`).

## L154: Hills are built like everything else
- **Seen:** in the motion test of the nation coming, two bare green slopes stood in the corners of the picture: the "low effort green mountains" Kerry had already named, only pushed to the edge.
- **Why:** the mountains were one straight ramp with a grain on it. Grain does not give a shape. The checks do not see it.
- **Fix (`world/city_road.js`):** `slope()` gives crests, gullies and flanks, `terraced()` cuts old field terraces into the lower half, and colour, field stones, limestone knobs and olives are placed from the same functions, so they always sit where a step is.
- **Everything on a hill asks the hill:** use `terrainY`, never `slope` or `mountain` alone (the first stones lay three metres underground). A house looks for the flattest place nearby (`flat`), otherwise it stands on a tower of foundation or hangs in the air.
- **Taken out:** smoke made of see-through balls (looked like ghosts in the sky), and a flat vineyard around the watchtower that stuck out of the slope.
- **Look at the corners of the picture**, not only at the middle.

## L155: What makes a new person feel wrong (Kerry on the first five by Codex and Antigravity)
- **Soft nose, soft hair:** a smooth drop and a cap with grooves. Firm clay has decisions: bridge, tip, wings; locks with an end and real gaps.
- **Bulky arms, small hands:** kit hands had been scaled down, the sleeves had not. Forearm radius = 0.072 x hand scale, upper arm at most 0.08 x hand scale. Scale a hand only together with its arm.
- **No neck:** a head directly on a collar makes the whole upper body look off. Show 3 to 5 cm of neck; a thick collar ring swallows it.
- **Arms:** they start at the widest point of the shoulder, as the continuation of its slope. Not beside the body (looks plugged on), not in front of it (looks sunk in).
- **Beard with a straight upper line:** a beard has no upper edge. It starts thin at the sideburns and sinks into the skin.
- **All hair of one person is one material:** beard, moustache, brows and hair with the same strands and the same strength, all lying on the skin. One carved and three smooth look like two different models.
- **Beard and moustache may connect** around the corners of the mouth, if the mouth stays free.
- **A chest never runs inward** on a round or old person: cloth hangs from the fullest point.
- **Good:** a child's front curls sunk partly into the head, with gaps between them.

## L156: One nation in one order; weight instead of tricks
- **Kerry:** in the coming shot the people stand loosely, in the next one crowded, and through the door other people stand in front. Each shot had its own list of people and its own places. Now `NATION` in `kit/acting_town.js` is the one order, `COME`, `STAND`, `LATER` are the same rows moved along. A new outside shot takes these, never its own list.
- **Kerry:** "we have been taking steps to get around things instead of actual solutions". True for the veil: it was a fixed shape kept away from the body. `kit/cloth.js` lays it down: gravity pulls, the body holds. Every render gives the same film, because it only depends on the frames before.
  - Cut the opening for the face: cloth that was pulled up to the forehead fell over the chest like a scarf.
  - The neck is thin: points at the back keep to their own side of the body (`core`), or the cloth slips through.
  - A bag must not bump against the hand that holds it. Step and bag have nearly the same rhythm: it swings itself up without enough drag, and an arm that carries swings less.
- **A blow** (`keys`): every joint has its own time. Hips and chest first, then shoulder, elbow, last the wrist; it arrives fast, stops dead, and the stop runs back. The stump stands where the blade arrives, not the other way round.

## L157: Detail with a reason
- Guards were a tunic, a helmet and a spear. What they wear now comes from Samuel and Kings (`production/rehoboam/GUARDS.md`), and says who they are: one has seen three kings, one is in his first year. Look for the source first, then design.

## L158: Rules of touch (Kerry: "clear rules so something can't go into specific things but they still have the freedom to move around")
First the wall, then the freedom inside it. Everything a person has is one of four (`kit/cloth.js`):
| | The wall | The freedom |
|---|---|---|
| **HELD** (`carry`) | fixed in the closed fist; the strap runs through it, the hand is inside the loop | swings with the arm, inside a limited angle, braked near the limit |
| **WORN** (`girth`, `coat`, `sword` in `kit/guards.js`) | lies on the MEASURED body, a fixed distance above it | moves along with the body |
| **LAID** (`layVeil`) | the body holds the cloth, the back stays at the back | gravity, folds, lagging behind |
| **SWUNG** (`clearPath`) | the whole path is measured against head and body before it is walked, and led around | every joint its own time |
- **What went wrong first:** the bag hung from a point NEAR the hand and followed its own way, up to horizontal and through the fingers. The axe went 13 cm through the head on the way up.
- **A swing with a tool:** the arm goes up long and beside the head, bends only when the hand is up, and is long again before it comes down. Curves without corners; only the blow stops dead.
- **The body audit knew only the body.** The guards were "clean" with a sword through the skirt and a hand 3 cm inside the chest. New gear is checked with `gear_test.html` (DBG=1: every piece against every part, in mm) and with the gate of the shot, and looked at close from four sides.

## L159: Something inside that holds the body together (Kerry's own diagnosis, and it was right)
- **Kerry:** "parts are trying to keep up with other parts instead of moving together"; "there isn't something within the body holding things together". True: from hips to neck our people were ONE stiff block, the legs two posts under it, without hip or knee.
- **`kit/skeleton.js`:** feet stand on the ground; ankle, knee, hip carry the pelvis; the spine bends and turns up to the chest; the chest carries shoulders, arms, neck, head. Move one, and what hangs on it comes along. Cloth is bent along the same spine.
- **Words for it:** *rig* or *skeleton* (the bones), *IK* (the foot stays, the knee finds its own place), *weight shift* (over which leg the body stands), *kinetic chain* (hips first, then chest, shoulder, elbow, wrist), *overlap / follow-through* (not everything starts and stops at once).
- **A strike is made by the whole body.** Weight on the back leg, hips turn, back follows, arm last; on the blow the knees give way and the back heel lifts. The head stays on the target.
- **A walk:** heel, sole, ball, off. Pelvis with the leading leg, chest against it. The height of the pelvis comes FROM the legs (`ride`).
- **Attach bones first, then what hangs on them,** or a cuff is lost.
- **Armour is a second skin** (`secondSkin` in `kit/guards.js`), cut from the surface of his own tunic with hem, neckline and armholes. Kerry: the first one was "just a box around them": a tube measured round the chest, and the arms simply went through it. Numbers and gates did not complain; the eye did.

## L160: What is worn is fitted again in every frame
- **Kerry:** straps go through the legs, the belt through the robe, a little line under the boy's robe, belts of the soldiers through their clothes; and "the animations look good but their faces don't react".
- **Causes:** the skeleton gave the boy a new leg but his straps kept the old size; the belt was an oval from a formula and stayed stiff while the robe bent; the belt ends were straight sticks; the push of the leg on the skirt began at once and drew an edge.
- **Fix:** straps are laid on the leg as it is in this frame (`skinAt`), belt, knot and ends on the measured cloth (`kit/girdle.js`, for everybody), and skirt and belt are bent together. Faces have keys of their own (`FACE2`, `FACE3` in `motion_test.html`).
- **Checked per frame,** not on one still. The rules are in `library/MOTION_STANDARD.md`.

## L161: A robe hangs, it is not stretched
- **Kerry:** "it seems like you are stretching the bottom of their robes which looks meh", and before: feet glitched through the hem. "If we give the capability to freely move while the feet have boundaries so they can't get through."
- **Before:** the foot pushed a dent into a fixed shape. The hem followed the toes like rubber.
- **Now (`hangSkirt` in `kit/cloth.js`, used by `kit/skeleton.js` for everybody):** the robe hangs from the belt with its own length; gravity pulls; thighs, shins and feet are walls. A point that gets into a leg goes back to ITS side of the robe, never through to the other. The thick robe follows this net, belt and ends are laid on top.
- **In a long robe one walks flat:** toes are lifted less and steps are shorter, or the hem catches on them.
- **For the whole cast:** `bring(R)` gives any standing person the skeleton; `R.cloth(t)` once per picture lets robe and head cloth go on.

## L162: After a cut nobody "travels"
- **Seen in stills:** the old woman's veil flew out sideways in shot 6 and folded up in 28. In a clip that starts on its own shot it hung right.
- **Cause:** when a page jumps to another shot, the cloth was put on her head again, but her body still remembered its old place. For one instant it swept across the square and took the cloth along.
- **Now:** `settle` in `kit/cloth.js` sets the body's "before" to "now" first. The same rule for anything that swings or hangs: on a cut, set position AND memory.
- **Saved time:** a kit edit normally means baking the whole nation again. If one person baked again is byte for byte the same (`cmp`), `tools/rekey_crowd.mjs` gives the saved people their new names. Never without that proof.

## L163: Write down what is good BEFORE anything is changed
- **Kerry:** Codex's first versions "were in a good position but everytime we gave it something it made changes without taking what was good into consideration". The old lady "has changed so much that she looks less like an old lady and more like someone else".
- **What happened** (`production/for_kerry/104_old_lady_first_and_today.jpg`): five rounds, every single note was right and was carried out. Nobody had written down what made her HER: head low between the shoulders, bent back, hair as one full mass with small buns, face low under it. Each round took a little of it away.
- **Our part:** our reviews listed faults only. A list without a "keep" list tells people everything else is free to change.
- **Kerry's example of doing it right:** the noses floated from the side but were good from the front. The side was solved and the front stayed.
- **Now, for every change to a person:** 1. the version Kerry liked is named (commit). 2. KEEP: three to six things that make this person, in words. 3. FIX: the faults, nothing else. 4. Afterwards both versions side by side from the front, the side and close. If one asks "who is that?", the change goes back, even if the fault is solved.

## L164: Whoever leads the crowd is in every crowd shot
- **Kerry:** "Shot 7 and 27 got the same crowd behind the old man but its not the same crowd as all the other images ... in the shot where the tribes walk away, that old man is nowhere to be found even though he's supposed to be the leading one."
- **Cause:** L156 gave the people in the BACK one order. The four in front were still written into each shot by hand: 7 and 27 had only the speaker, 9 and 28 had the other three without him. My check looked at each picture for faults and never asked "who is missing?".
- **Now:** `front()` and `square()` in `kit/film_shechem.js`: the same four on the same spots, the same people behind them, in 7, 9, 24, 27 and 28. The speaker bows first in 9 and walks fastest in 28: he led them here, he leads them away.
- **Check before showing:** put all shots of one place side by side and count the people we know in each one.

## L165: Their head, our body
- **Kerry:** "Do you think we might be wasting time? The fixes aren't anything crazy and you are capable."
- Five rounds of notes tried to teach two other teams shoulders, sleeves, belts, lean and straps, all of which our own bodies already do right. What made their people special was always the HEAD and the idea.
- **Now (`kit/guests.js`, `kit/cast_guests.js`):** the head exactly as designed goes on our body, in the colours and the build of the design. Skeleton, hanging robe, belt, hands and feet come for free. Whatever is worn on top (straps) is laid on the measured wool with `userData.warp` before the skeleton comes in, so it bends with it.
- From the first try to five finished people: one evening. Ask first: "which part of this is the design, and which part do we already have?"

## L166: Cloth has a limit
- **Kerry:** "the ladies head wrap just swinging going into people so limits will have to be set on them."
- Two shots with nearly the same time looked like one fast turn, the veils whirled up like umbrellas. **Cause fixed:** every shot has its own time (`kit/move_people.js`). **Limit added:** a veil never gets farther out than its widest place plus 16 cm (`leash` in `kit/cloth.js`), whatever happens.
- A page that is still loading must not see files change (`SNAP` in `tools/film_stills.mjs`): it threw the saved crowd away and baked for half an hour, twice.
- Test pictures without the far crowd (`?nocrowd`) are marked as tests when Kerry can see them: "Why the group behind the old man look smaller now?"

## L167: Accepting is work too
- I accepted Antigravity's four people from a small sheet. Kerry looked closer: beard and hair like helmets, sleeves running through the cuff into the hand, a bare arm ending inside the hand.
- **Before anybody's work is accepted, ours too:** head close from four sides, hand and wrist close from six (`person_test.html`, shots 5k and 7k), waist, hem. The sheet somebody hands in shows what they looked at, not what they missed.
- **Wrist:** cloth ends at the cuff, the cuff is wider than the wrist and sits over it. Bare arm and hand are one skin.

## L168: Cloaks are cloth too; run the checks before saying "done"
- Cloaks hung like boards. Now (`hangSkirt` with `open: true` in `kit/cloth.js`): a sheet with two free edges, pinned at the shoulders, lying over the robe as the robe is NOW, with a few wide falls that open toward the hem. For everybody with a `mantle`, also in the hall (`film_hall.html` uses `bring` since today; shot 5, the crown, is made with `?norig`).
- The gates after the new crowd order found what I had not seen: two people inside each other at the edge, a staff 1 cm in a stone, the old woman's head in the child's when she bows, a shield in a column of the palace. **A new order of people is a change like any other: check all shots before the pictures go out.**
- A person who is not in the picture is not in the shot: the guards stood unseen in 24, 25 and 30.
- Closed eyes lie flatter (`kit/move_people.js`): from above, shut lids stood out like balls.

## L169: "Is he actually holding it?"
- **Kerry:** "it doesn't look like the man is actually holding the yoke ... It was your call to have him carry it so you gotta do it right."
- **Before (`makeCarry`):** the beam lay on the forearms and the fists closed on nothing beside it. Measured as "0 mm gap", and still wrong: the number asked whether it touches, not whether he holds it.
- **Now (`gripYoke` in `kit/carry.js`):** each fist is closed round the inner leg of a neck bow, right under the beam; the beam sits on the fists. The place is found by trying where both fists reach the wood best.
- **For everything somebody carries:** first say in one sentence HOW a person would do it ("both hands round the bows, the beam on the fists"), then build that. Seen from the front one must be able to point at the grip.

## L170: A posture belongs to the person
- **Kerry on the basket mender in 27:** "her head should be positioned the way we created her. The whole style of her works cuz of that."
- The shot told everybody "head back", so she lost her neck, her mouth and her age. **Now (`low` in `kit/guests.js`):** her head hangs low in front of the chest in every shot; she nods and turns a little, but looks up only with her eyes. What a shot asks for goes THROUGH the person, it does not replace them.

### L171: The people of today get what the Bible people have (29 December, Kerry)
Kerry: "A lot has changed since we did the still for those so you will need to apply a lot of new stuff." And on the first pictures: the curtain goes through the window board, the cafe's furniture looks like a miniature beside them, her hair is a stiff block, jeans and shoes go into each other, clothes should lie on the body and not be stiff.
- **Body** (`kit/modern_body.js`, `buildToday`): the sweater is ONE sculpted surface computed from the joints (it was a turned vase with two tubes), it knows the shape of hips and lap below it and lies over them, a soft roll above the hem, sleeves hang a little from the arm, a few millimetres of delay after a movement (never more than 9). Same names as the king's body, so `kit/move_people.js` acts with them.
- **Hem and shoe:** the trouser leg knows the shoe: laid round it, cut along one line, low behind the heel and higher over the laces (`overShoe`). Two shapes that meet are made from each other, not beside each other (L121 again).
- **Hair** (`kit/hair_today.js`): fixed on the skull, free below the ears; it rests on neck and shoulders (it asks the sweater itself where the shoulder is) and never swings more than 7 cm. A short bob keeps its shape (`stiff`).
- **Hands that rest stay** (`kit/hands_rest.js`): a place on table, lap or cup is solved once on the real surface; in every frame the arm finds back to it while the body breathes and leans.
- **Phone:** in pictures with a face he holds it in his own clay hand (`gripPhone`: fingers close until they touch, thumb over the edge on the glass). Seen through his eyes (33) it is the shaped hand Kerry approved for exactly that (`kit/phone_hand.js`). The two never share a picture.
- **Room size:** L122 was applied to the living room only. The cafe was still in real size while our people are 1.17 times as tall. A rule about sizes is applied to ALL rooms on the day it is written.
- **Curtains** end above the window board (or in front of it, down to the floor). In every room: what hangs, and where does it end?
- An arm search needs several starts and must be allowed to cross the body: with `out` limited to positive values the hand "could not reach" and stayed at the chest.

### L172: "Already walking" was not walking (29 December, own find; Kerry had seen it on the first viewing: "they only start walking when we get there")
In 28 the first nine frames showed the people nearly standing. The plan said 0.92 m/s from the first frame, the picture gave a third of it. Cause: three.js's CatmullRom curve with only TWO points eases in and out (its two helper points overwrite each other). Every straight walk had it: the nation coming (6), the tribes leaving (28), the king to the door (24).
- `kit/move_people.js`: a way with two points is a straight line now.
- **Check:** compare frame 0 and frame 8 of every walking shot and MEASURE the distance. Looking at single stills cannot show it, and the first frames of a cut are where one sees it most.

### L173: One-piece clothing hides an arm in the belly (29 December, own find while zooming in)
In 34, 43 and 44 the man's forearm went in behind his back and came out of his belly. All checks passed: sleeve and sweater are one surface, so there was nothing left to collide.
- `R.armIn(side)` (kit/modern_body.js) measures elbow and forearm against the body itself. Every arm search now pays for it, and `tools/arm_check.mjs <room>` runs every shot from start to end and must report nothing.
- Two places of one movement are solved from each other, so the arm keeps one position all the way. Solved separately, both ends were right and the way between went through the body (38, 39).
- **Every time parts are melted into one, ask which check just went blind.**

### L174: The beard ran on under the skin (29 December, Kerry on the whole video: "is this glitchy thing there or just low quality?"; "it's like the line didn't completely")
It was there. The beard had no end at the back: it went on under jaw and neck at a flat angle, and the skin came through between its strands as teeth and loose white bits (old man from behind, 3 and 12) and as a small patch beside the king's jaw (10). The light lines in the king's beard (21) looked like gaps and were not: a lamp behind him lit the edge of every strand like polished plastic. The rule that lays a beard on the collar also had hard limits (points inside moved, their neighbours did not); that is smooth now too.
- **Now:** the beard ends in one round edge from the sideburn to the collar, it is solid under the jaw (as a shell one looked into it from behind), it shines from the front but not at its edges, and one smooth rule pushes it forward that never changes front and back (`sculptBeard`, `R.beardSolid` in `kit/claychar.js`).
- **Zoom in before naming a cause:** at 7 times the size it was clear in a second that a "gap" was a reflection.
- **Check:** `beard_test.html?who=...` turns the head in four ways, looks from 24 sides, and `__dbg()` counts loose pieces and holes.
- **Rule:** whatever lies on a body has an END, a visible round edge. Nothing "runs out" under the skin.

### L175: Swinging hips and watery robes (29 December, Kerry: "like they are swinging their hips"; "too watery", "too jiggly", "even the men who stand still")
The walk was built from books: hips turn, tilt and shift, chest against them. True for a runner in shorts; on a big-headed clay figure in a robe it reads as a catwalk, also because both feet were set on nearly one line. And the cloth kept 82 % of its speed from picture to picture, so every breath rocked on in the hem.
- **Now** (`gait` in `kit/skeleton.js`): hip turn 0.15 -> 0.05, tilt 0.05 -> 0.008, spine sideways 0.065 -> 0.01, each foot under its own hip. The walk is carried by legs, arms and the rise and fall. `hangSkirt`: 43 % of its speed is kept: it follows, settles, is still.
- **Rule:** cloth and hips are heard like spice: if one notices them, it is too much. `sway_test.html?who=...` measures it in millimetres (king: belt 41 -> 13, hem 113 -> 49, cloak 134 -> 21; shoulders 2.2 -> 0.5 degrees). Stills cannot show it.

### L176: The sweater was pushed up, and hard against the head (29 December, Kerry: "just pushed up and stretched"; "their head has a very soft look while the sweater is just hard")
The hem was a slanting plane, low behind and high in front; leaning forward, its front stood 13 cm above the lap. The collar was fixed to the chest while the jaw went through it.
- **Now** (`kit/modern_body.js`): the hem goes nearly level round the waist and lies on the lap. The collar knows the underside of this person's own jaw: where it comes down, the wool gives way and is pushed outward.
- **Rule:** where a hard and a soft thing meet, the soft one gives way, in every frame.

### L177: Legs closer together than the body (29 December, Kerry: "his legs go inward while his body above is wider")
All feet stood 9.7 cm from the middle, whatever the person. Now hips and feet grow with chest and hips of the person.

### L178: The music stays steady (29 December, Kerry: "that sound is just bad and it ruins things ... the music should stay steady. We shouldn't be changing our background sounds but we can use sound effects over it")
The score had an idea: a tune that broke off, its own music for the friends, a chord on "yes". One hears the idea instead of the story.
- **Now:** one bed, one quiet figure, one soft drum from start to end. `sound.py` measures it: loudest and quietest 5 seconds at most 4 dB apart. Effects (the two cups) are welcome on top.

### L179: Robes hang, feet step out under them (29 December, Kerry again: "the motion of the bottom of their robes ... its too strong")
After L175 the hem still moved too much, and I had only measured one number and not looked at the hem itself. Frame by frame it was plain: every foot punched into a thin sheet; it crumpled, clung to the foot and sprang out again twice a second. Less bounce could not cure that, because it was not bounce.
- **Now** (`quietSkirt` in `kit/cloth.js`): the robe is a bell, taut from the belt over the legs to the hem, wide enough for the WHOLE step from the start (`S.envelope`, the legs at all moments of the step). The legs are always inside it, the hem lies over the instep and the foot comes out under it. A few soft folds, always at the same places. King's hem in millimetres: 113, after L175 49, now 14.
- **Rule:** when Kerry says "too strong", look at the thing itself frame by frame, enlarged, old above new, before saying it is done. A number that went down is not proof that the fault is gone.
- **The foot came through the cloth** (Kerry saw it in a still before I did): the new robe made room for the leg but not for the instep with its strap, and curved back in at the hem. Now the instep is part of what it lies over, cloth hangs straight below its lowest support, and the front hem lifts 6 cm in a step. `sway_test.html` counts foot points that cross the cloth: must be `through: 0`.
- **A head cloth walks along** (own find in 13): it was braked by the still air of the room, as if he walked into a gale, and bunched up round the face at every step. Now it is carried along with the body (`GO` in `layVeil`) and moves only against it. `veil_test.html` shows twelve moments of nod, turn, step and stop.

### L180: The edge of the robe cut across the foot (29 December, Kerry: "I can see the robe slightly go through his foot")
The check said 0 and was wrong: it looked at 6 moments of a full step and at a few sample points. The cuts were at the toes of the front foot and at the heel of the back foot when it lifts, up to 4 cm.
- **Now:** in every picture the hem looks at the feet below it (heel, sole, toes, instep) and stays above them (`overFeet` in `quietSkirt`).
- **Check:** `sway_test.html`: every point of foot, sandal and strap, 24 moments, full and half-hearted steps and standing: `cuts: 0`.
- **Rule:** a check that says 0 is first tried on something that IS wrong. If it stays at 0 there, it is blind. Then the picture itself is looked at, enlarged, before Kerry sees it.

## L181 (30 December): 4K shows what half size hid
Two dark specks on the bent elbow of the yellow sweater and a ragged hem. Single points of the sculpted sweater had a light direction measured across a kink of the shape, and a few triangles were folded over.
- **Now:** `mend()` in `kit/modern_body.js`: such points take the mean of their neighbours, folded triangles are drawn flat.
- **Rule:** look at one 4K frame of every shot, enlarged, before the final render goes through.

## L182 (30 December): two more things only 4K shows
- **Rings on the wall round a head:** the soft contact shadow is measured in steps, the same for every pixel. `kit/soft_ao.js` starts them at another place in every pixel: one gradient, same strength. Used in `film_modern`, `film_hall`, `film_friends`; every new page with a GTAOPass calls `softAO(ao)`.
- **Ragged collar under the chin:** the jaw was measured on a coarse grid; the measure is smoothed now (`kit/modern_body.js`).
- **Squares in a soft shadow** (cups in front of the blue robe): a 1024 shadow map is too coarse for 4K; 4096 with the radius raised by the same measure (4 -> 14) looks equally soft.
- **Memory:** next to a crowd render only ONE test page at a time (two killed 45 minutes of work). `hq/guard.sh` lets the test page die first.

## L183 (30 December, Kerry): the sound of the 4K file "goes out around 16 seconds"
Every second of sound was in the file; the 1080p file with the same sound played well. At 16 s the crowd walks in and the picture ran at about 35 to 40 Mbit/s, most likely too much for the player. Not proven.
- **Now:** the 4K file is made in one piece with a ceiling (`MAXRATE=20M` in `finish/finish.py`), a full picture every 2 seconds, and sound without gaps (packets checked: loudnorm had left a hole of 0.1 s at 90.4 s, closed with `aresample=async=1`).
- **Check before sending:** gaps between sound packets, loudness every 4 seconds to the end, highest bit rate of any second.

## L184 (30 December, Kerry): "We never figured out a look that fits the women in our videos"
Our women of the Bible were the men's recipe (tube eyes with heavy lids, the same nose) with a cloth on top. **The recipe now** (`look_tests/cast_new/women.js`): the face of our modern women (softer eyes, small wedge nose, real lips, arched brows), hair that is SEEN, slim neck and shoulders, something fine on the head (a band that lies on the hair) instead of a tent. A calm face carries a trace of a smile. The idea of visible hair and calmer eyes came from Antigravity's Miriam and Tamar. Tried and dropped: hair up with a fringe (looks like a boy). Open: a fine veil behind the hair falls stiffly.

## L185 (31 December, Kerry): "her hair stands up ... her body and the pose she's in looks like the men"
- **Hair:** hung straight out at the sides like a wig. `kit/hair_today.js` has `close` (comes in to the neck below the cheeks) and `even` (ends cut evenly instead of in points); robes now give `R.clothF`, so long hair feels the shoulder and lies on it, and follows every turn of the head.
- **Body:** a woman wore the men's trunk, only a little narrower. `fem: true` in `buildPerson`: own outline (waist in, hips out, soft chest), slim arms, neck, cuffs and collar, hands 0.86, a finer belt that lies on the waist. Men are unchanged to the pixel.
- **Pose:** arms hanging beside the body or one fist in front = the men's stand. Hers: weight on one leg (sway, twist, shift), hands resting in each other in front of the waist (`HOLD.reach`), head a little tilted. See `look_tests/women_move.html`.
- **For every woman from now on:** `cast_new/women.js` is the starting point.

## L186 (31 December, Kerry): "remove the little dot on her nose", head and arms do not fit her body, "the middle of nowhere"
- **First answer went too far (Kerry: "She looks like Momo"):** a new small nose, a narrow head and a pointed chin at once. **When Kerry likes somebody and names one small thing, change that one thing.** The dot was a ball on the point of the wedge nose: only the ball goes (`noDot()`), and the bridge rises more softly out of the forehead (`noseFade` 0.13).
- **Head:** the approved head stays; the corners of the jaw are only a little rounder (`jawIn: 0.1`).
- **Long body, strange arms (Kerry's own diagnosis, right):** she was as tall as the men and a quarter narrower, so everything looked stretched. Shorter (`tall` 0.9), the head a little larger for her body, trunk and arms a little fuller, arms still thinner toward the wrist.
- **Places:** an open gate or window always shows something behind it: street, houses, trees, hills.

## L187 (31 December, own finds while building; Kerry: "look for things as you build")
- **A slim body on tools made for broad ones.** Zeresh's hands hovered 15 to 20 cm over her knee: placed right, then pushed off by `solve()`, which knows only the broad body. A resting hand is now `fixed: 1` (film_haman_house.html); her lap keeps under a slim belt (`robe_sculpt.js`, fem). Whenever a new body is made: sit, rest the hands, measure the gap in the SHOWN pose, not in the solver's.
- **Head turned AND eyes turned = no pupils** from the side. With the head at 0.4 the eyes get at most 0.2.
- Lines on the forehead stand out like wires in profile: who is seen from the side gets none (`lidTop` under 0.33).
- Checklist for every shot: `production/haman/BUILD_CHECK.md`.
- **Nod and lean BEFORE pose().** The beard is laid on the chest in there; a nod set afterwards pushed the gold collar through it as three dots. Give them as `c.head` and `setBody` first.
- **A sky is a dome, never `scene.background` with a picture:** the shadow pass took it for a thing and painted black over the ground.
- A thing that is seen from below or lying down needs an inside (`DoubleSide`): the sand showed through the crown of his cap.

## L188 (31 December, Kerry): "I don't know the full stage", "it doesn't look like a straight path"
- **Before any shot: one plan of the stage from above**, with the way everybody goes, and check every shot against it (where does he come from, where does he go, what must be behind him). Haman walked home toward the palace he had come from. Map for Kerry: `production/for_kerry/137_haman_map.jpg`.
- When Kerry asks "why does he ...", first look whether the STORY is wrong, not how it was cut together.
- Read the whole chapter for who stands, sits, comes and goes: "stood not up" means the others had been sitting.
- Never hide parts with `traverse()` by their shape: fingers and belt ends are both capsules.
- **A figure without ground floats, also as a shadow** (Kerry, 31 December). Feet end where the ground begins, and something of them lies on the ground. The same goes for chair backs and columns: nothing ends in the air.
| L189 | People bowed "like robots", awkward, all in the same way (Kerry, Haman round 2) | The gate page used bodies without the skeleton: a lean tipped the whole person from the feet like a board, everybody with one curve and one arm pose, then frozen | `bring(R)` from `kit/skeleton.js` for everybody who bows (hips go back, the spine bends). The bow has an order: breath, hand, hips, head last, a small settling, then breathing. Three ways and own depth, speed and delay per person (`bow` in `haman_gate.html`). Look at it from the FRONT with `?few=3` view 22 before the crowd is rendered |
| L190 | "Shouldn't he be angry?" (Kerry): Haman looked tired while he complained | On bearded faces `angry` turns the brows the wrong way (inner ends UP), and heavy lids with a sunken head read as sleepy | New `fury` in `setFace`: inner ends of the brows down and together, eyes open, head up, fists closed. `angry` stays as it was for the faces that are already approved. An expression is judged in a close still by the feeling one reads, not by the name of the number |
| L191 | Mordecai "just sitting there stiff like a robot" (Kerry circled his arms and lap) | Both arms the same mirrored pose, the hands hanging 5 cm above the lap, palms sideways; the same pose in every shot | Hands are laid on the robe itself (`restOn` from `kit/hands_rest.js`, height read from the lap mesh: `LAPREST` in `haman_gate.html`). Never the same pose left and right for long: one hand does something (he strokes his beard and stops when he sees who comes). |
| L192 | With the new bow the shins came through the long robe, then the feet lay bare (seen in the small render, before Kerry saw it) | Bent knees and a lean from the hips swing the skirt of a long robe backwards | `setBody({ waist: 1 })` for robes with a hem below 0.25: the bend is in the waist, the skirt hangs straight; knees give only under a short tunic. After every change of a bow look at the longest AND the shortest robe (`haman_gate.html?only=elder_round`, view 24) |
| L193 | A hairline of light in the middle of the carpet on the steps | Thin slivers of the carved stones came up through the carpet that lies 1.4 to 3.4 cm over them. Guesses (diamonds, a crack, the drawing order, the camera angle) all failed; hiding the parts one after another and counting bright pixels found it | Under a carpet the stones lie 6 cm deeper (`steps_royal.js`, `mid: false`). A fault that small is measured before and after: 37 pixels, then 0 |
| L194 | "His face doesn't look too angry when he says it" (Kerry), after the brows were already turned | The lids stayed half shut and level: whatever the brows do, heavy lids read as tired | Anger = eyes WIDE (`lid` about -0.4), lids slanting to the nose, brows low and close together (`fury` 1), lower lids tight (`squint` 0.5), camera nearer. Faces are chosen on `face_test.html?f=[...]` (six expressions side by side in 20 s), not in the film scene |
| L195 | "There's a gap between him and the horse" (Kerry) | The rider was put at a typed-in height, a seat for a bench, too far out over the flank | `sideRide` measures the underside of the robe against back and cloth and lets it sink 3 cm; the weight sits over the middle, the calves lie against the flank. Whoever sits on something is lowered until it is measured that he touches |
| L196 | "Why the side of his head like that?" (Kerry): a smooth strip over the ear in curly hair, and a notch in the ear | The curl pattern ran over x and z: on the side of the head x hardly changes, so it became one upright strip; and a curl hung into the ear | Curls are laid out round the head (angle and height) at the side and back; hair keeps 16 mm from the ear (`robe_sculpt.js`). Every head is looked at from the side and from behind (`face_test.html`, SHOT 200 and 300) before it stands in a scene where one sees it that way |
| L197 | "The steps feel a little crowded" (Kerry) | Four princes in a 9:16 picture | Two, one on each side: in a tall picture the main figure stands free and is found at once |
| L198 | "Why did they teleport into standing up?" (Kerry) | They sat in one shot and stood in the next: the getting up was hidden in the cut (L191 said so, that was wrong) | What changes between two shots of the same place must be SEEN or must not change. Now they get up slowly while he walks (two bodies per person, the change where they are bent over their feet, `?rise=1`), one clock over both shots. At every cut in the same place compare the last picture with the first: who stands where, sits, holds what |
| L199 | "One side being crowded and the people who are shown is barely shown" (Kerry, gate) | Eight on the left, near the camera and cut by the edge of the picture, three on the right | Few people, every one whole in the picture, on both sides, none nearer than the main figure; the width of a 9:16 picture is only 0.42 of the distance (fov 41), so side rows begin at his depth and stand nearer to the way the farther they are |
| L200 | "They aren't walking in a straight path" and "holding the horse in an awkward way" (Kerry) | To show the rider's side I had turned the PATH; the arm was solved to a point before his belly, the elbow stood out | People walk along the road, the CAMERA moves to show something. Leading an animal: arm at the side, a little back, rope from the fist to the bridle |
| L201 | "Why does Mordecai get a crown when he didn't become King?" (Kerry) | Esther 8:15 has a "great crown of gold", but ours had the spikes of a king | Honoured but not king = a broad gold band without points (`crownOver(R, { points: false })`); on the horse none (6:11) |
| L202 | "Going up the stairs is like 1.5x-2x speed" (Kerry) | 2.55 m of steps in 1.6 s | First the speed, then the way: a walk is 0.7 to 1.0 m/s; too little time = he is already half way when the shot begins |
| L203 | "We are overusing the face Mordecai has" (Kerry) | The crowd beside him came from the same recipe in other colours | Nobody next to a main figure has his recipe; the partners' heads (`GUESTS`: boaz_old by Antigravity, runner by Codex) stand there |
| L204 | "Our last video had way better mouth movement" (Kerry) | Haman's long beard turned with the jaw and swung INTO his chest, so almost nothing moved and the collar showed through | A long beard drops in front of the chest, the moustache lifts against it (`setFace`, beardLen over 0.03); `talk` has one piece per spoken word, taken from voice_words.json. Before a speaking shot: three pictures closed, half, open on `face_test.html` |
| L205 | Crossing lines in the corner of the eye (Kerry circled it) | Upper and lower lid rim ran on past the point where they meet | Both take the line between them from there on and thin out into the skin (`flatLids`) |
| L206 | "They stand up and bow like robots", "they don't blink or anything", "they just stand there" (Kerry, whole crowd) | People had only the one action of their shot; before and after it they were statues | Everybody in a picture has a small life of his own all the time: blinks at his own times, eyes that go to what happens, a word to the neighbour, a shift of weight; and everybody REACTS when somebody comes, speaks or bangs the table |
| L207 | The gallows "in the middle of nowhere", men pulling squeezed against the wall, "their feet sunk in the floor" (Kerry, three notes in a row) | A place was made only as wide as the thing in it; people were put at y = 0 on a ground that lies higher | A place answers three questions in every picture: where are we (something known behind it: roofs, palms, clouds), is there room to do what they do, what do they stand on. The height of the ground is measured under every person and thing (`groundAt`), never typed in. Also check the last picture of a camera move: is the sky closed, is the place still readable |
| L208 | The bow was "fixed" five times and was still awkward (Kerry: "its not getting fixed") | It was repaired inside finished scenes, small and among many people, where its real faults could not be seen: 0.6 to 1.1 s long, hand floating before the chest, thighs through the cloth, beard in the chest. And too many events were put into too few seconds | A movement that fails twice is taken OUT of the film and built alone, large, front and side, slowly (`bow_test.html`), and Kerry sees it there first. Count the events of a shot: one event needs about 2 seconds. What does not fit is left out, never sped up |
| L209 | A group that bows in a wave was still "robots", a head "turns all the way over" (Kerry) | Movement came out of a formula: same gesture, later. Nobody had a reason or a relation to anybody else; the head followed him round without a limit | Extras are people of the story. Each gets a role and a script in `kit/live.js`: who tells, who listens, who sees it first, whom he tells, who notices last. Eyes first, then head, then body with steps; neck at most 35 degrees. Write the little story in words before the code |
| L210 | The boy's hand went through the old man when he touched him (Kerry) | The hand was sent to a point inside the arm, and the touched man kept moving | Who touches somebody gets `keepOut()` in EVERY frame (kit/live.js): real hand against real cloth, the arm gives way until nothing is inside. The elbow goes out sideways when letting go |
| L211 | People at the gate had no room; "did the way we've done the gate area set us up?" (Kerry) | The set was a passage under 4 m wide, made for one walking man. Everybody else could only stand along it like guards | First ask what people do in a place, then build it: room to stand together beside the way, something to do (stall, well), the way itself free, the main person clear. He walks TOWARDS the camera, so face, place and crowd are in one picture |
| L212 | "Why are the two guys' eyes blank?", "staring at blank looking clueless" (Kerry) | They looked so far to the side and up that the pupils left the visible part of the eye; Mordecai's eyes had a fixed direction and met nobody | Eyes always go to a person or a thing. People who talk to each other stand turned a little towards the camera and look at a point between the other one and us. Limits in kit/live.js: 0.42 sideways, 0.22 up. Look at every face enlarged: is the pupil there? |
| L213 | Dark spots on a prince's hat | Thick hair came out through the lowest roll of the wrapped hat | `hideHair` presses the hair to the head from the roll up (all wrapped hats) |
| L214 | "Small holes on the side of Haman's hat and hair" (Kerry, all through the film) | A round hat on a narrower head: beside the temples the sky showed through the gap | Dark lining inside every hat that is wider than the head (`courtCap`). Look at every hat from below, before a BRIGHT background |
| L215 | People bow "towards Mordecai as he sits" (Kerry) | The one they bow to had been left out of the picture | Whoever is bowed to, looked at or spoken to is in the picture, or the action says something else |
| L216 | Men "just stand in one spot" while the mast rises | The rope was shown, the work was not | Work has effort and a way: new grip, lean, step back; what they gain in rope is what the thing moves |
| L217 | "Hard cuts" inside one scene (Kerry: 13.5 s, 37.4 s) | Same place, same person, other camera and other pose from one frame to the next | Inside a scene either a clearly different picture, or the new shot begins with camera and pose of the old one (`from`) and melts (`soft_cuts.py`) |
| L218 | A thin dark wire hung under Haman's fist (found while looking) | The open joint between two wall panels, with nothing behind it, ended exactly at his hand | Joints have a back wall in the same material; look at what ENDS at a hand or a head in the picture |
| L219 | "You changed the shot though" (Kerry) | One thing was to be added (Haman); on the way Mordecai's look was changed as well | When one thing is asked for, everything else stays as it was, to the frame. Compare the new pictures with the old ones before sending |
| L220 | Two different pictures that melt: "I can see the shots morph into each other" (Kerry) | A dissolve between two sets of figures in one place shows double people | Dissolve only where camera and pose go on. Otherwise something IN the scene does the change: somebody walks past the lamp, a door, a back close to the camera |
| L221 | "Their legs isn't used at all", the rope goes through the bodies (Kerry) | Lean and arms were put on a standing man; feet under him, rope through his middle | Hard work starts at the feet (`kit/pull.js`, `R.work`): they stand in the world, the body moves over them. What is held runs beside the body |
| L222 | The friend walked through his stool after he had been led around the other man (Kerry) | Only the distance to the one thing Kerry had named was measured | Who walks is measured against EVERYTHING on his way, seats and tables too |
| L223 | The new lining of Haman's hat made the hat on the ground a lid with a black hole (found before the 4K) | The same part is used in another shot, seen from another side | After a change in the kit: list every shot that uses the part and look at ONE new picture of each |
| L224 | Stripes like dirt on Haman's robe and face in the finished 4K gate shot | The edge of a soft shadow is made of a few hard copies; on a smooth robe, large in 4K, one sees them | The main person close to the camera takes no shadow of buildings or leaves (`receiveShadow = false`). Test ONE still of every shot in full size before the long render |
| L225 | The shadow scene took 4 minutes a picture in 4K (114 pictures = 7 hours), found after half an hour | A blur filter on each of 1080 strips, twice, once for nothing | Blur once, then lay the strips. Before a long render: time TWO pictures of EVERY page in full size, and compare progress with the clock at every check, not only "alive" |
| L226 | Three surfaces tried on the benches, all "fake" or "too much" (Kerry: "fake ui look") | The fault was the SHAPE: a box with the same round edge everywhere. No picture on top can hide that | First the form (`carved()` from kit/stone.js: flat faces, narrow bevels not quite parallel), then a calm fine grain (`dressed()`). RoundedBoxGeometry is not stone |
