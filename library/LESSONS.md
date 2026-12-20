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
