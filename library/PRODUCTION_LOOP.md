# The production loop: every scene passes it before Kerry sees it

Kerry, 2026-12-20: "I had to keep mentioning things for you to set rules in place about body parts glitching into each other... those issues are coming back. ...set certain things in place to make future creations easy for the both of us so we don't waste time going back and forth over things that you are capable of spotting and fixing."

**Why the defects came back:** the early checks lived inside one page (`throne.html`). Every new page, and every helper agent, started without them. From now on the checks are a shared harness that every page plugs into, and nothing reaches Kerry until it passes.

## The loop
1. **Brief** (before building anything): see "Creative brief" below. Written into the scene's page header or its shot list.
2. **Build:** the page exposes the standard scene API (see "Scene API").
3. **Gate:** run `node look_tests/gate.mjs "<page>?<query>" [--fps 2] [--ss 1] [--out DIR]` (pages expose `window.SCENE()`/`seek()`, see kit/gate.js header). It samples frames, runs every automatic check below, and writes `gate_report.json` plus an evidence sheet (sampled frames, failures outlined, 4x crops at joints).
4. **Fix and repeat** until the gate passes. Stop after 5 rounds: report what's still failing instead of looping.
5. **Review:** a separate reviewer (not the builder) sees only the evidence sheet, the brief and this checklist. It scores each item pass or fail, with the frame as evidence. The director (main session) makes the final call.
6. **Present:** only then does it go to Kerry, with the evidence sheet available.
7. **Lessons:** every defect Kerry reports is added to `library/LESSONS.md` with a name, the shot, and the automatic check that now catches it (a regression check). The gate runs all of them on every scene from then on.

## Automatic checks (gate)
| # | Check | Measured how | Default limit |
|---|---|---|---|
| G1 | Interpenetration: body parts vs props, other characters, the world, AND the character's OWN parts: arm / forearm / hand vs its torso, lower garment and other arm; sweater + hem vs trousers / skirt / thighs; thighs and skirt vs shins; hand vs the prop it holds (`g1.holds`) | `kit/qc.js` ray-parity inside test; `qcSelf` for own parts and holds. Self checks are **default-on** for every clay character (derived from `characters[].ch`), no page opt-in | ≤ 6 mm, or a listed allowance with a reason. Allowed only: shoulder socket (12 cm), knee hinge, declared grips (contact depth stated) |
| G2 | Attachment: head↔neck↔torso, hands↔wrists, paper puppet parts sharing their joint | distance between joint anchors / rendered alpha gap at the joint | 0 gap (≤ 1 px at final size) |
| G3 | Floating / contact: feet on the floor or seat, sitter's pelvis on the seat, hands on a declared contact surface, accessories (crown, glasses) on the head | `gap()` | 0–10 mm |
| G4 | Scale: props sized to the character's own body: seat = knee height, table = seated elbow, cup ≈ 0.8× fist, animal sizes vs person (lamb ≈ knee-to-hip height of an adult) | ratios from the scene's declared measurements | ±15 % |
| G5 | Framing: every on-screen character inside the 9:16 frame (unless the shot says out of frame), head not cut, nothing important in caption/UI zones | projected bounding boxes | inside ±0.92 NDC |
| G6 | Face light: each visible face lit; no horror under-light; no clipped hot spots | luminance sampled at the face's projected point | mean 0.25–0.85, max < 0.98 |
| G7 | Empty / broken frames: no blank shots, no all-black or flat frames, no dark inside-out surfaces | frame variance; count of back-facing pixels on characters | variance above floor |
| G8 | Flicker / pops within a shot | mean luminance delta between consecutive frames, plus pose delta | < 3 % except at cuts |
| G9 | Gaze: eyes on their target unless the beat says otherwise | angle from the eye to the target | ≤ 12° |
| G10 | Garments: one lower garment (skirt OR trousers OR robe); nothing pokes through cloth | declared outfit + G1 | — |
| G11 | Camera never inside geometry | ray from the camera to the subject | clear |
| G12 | Acting: faces change on every voiceover line (brows, lids, mouth, head), blinks present, no line with a frozen face | count of distinct face states per line | ≥ 2 per line |
| G13 | Closed lids: a character blinking (blink >= 0.9) shows skin over the whole eye, no sclera ring, no pupil | camera rays at the eyeball must hit skin, not the eyeball | <= 2% bare |
| G14 | No particle systems or tiny bright specks (dust motes read as glitches) | scene-graph scan: THREE.Points, Sprite, small (r <= 2 cm) bright / additive meshes outside characters | 0, unless the page declares them in `SCENE().declare.particles` with a reason |
| G15 | Grip anatomy for declared one-handed holds (`SCENE().grips`): thumb tip height inside the four fingertip heights +-10% of the phone height; every fingertip and the thumb tip within 1 cm of the phone | tip points registered by the hand sculpt, phone-local frame | 0 excess, <= 1 cm |
| G16 | Mouth: the dark opening stays inside the lips (L42) | head-space outline of the opening vs the lips, every sampled frame | 2 mm |
| Wardrobe | Hems clear the legs and shoes; left and right shoes are on the right feet (L49) | `node look_tests/tools/wardrobe_test.mjs` (about 15 s, geometry only) | skirt 6 mm, trousers 4 mm |
| G13b | Eye window (modern `lidStyle:'flat'` faces): looking down >= 10 deg the opening follows the pupil | lid edge elevations from `ch.eyes[].flat.state` vs the pupil (radius 15 deg) | white under the pupil <= 6 deg, lower lid over the pupil <= 1 deg, white above <= 2 deg, upper lid hides <= 70% of the pupil |
| G1 self | (added) brows vs hair: eyebrow meshes never intersect the hair mass | `userData.brow` vs `userData.hair`, qcSelf | <= 1 mm |

## Sweep routine (modern or any new cast, before the gate)
1. Render every shot at ss=2 at t = 0 and two idle times (`seek(t)`); crop at >= 2x: each face (eyes, lids, brows, hairline, mouth, ears), the hair from the camera, each hand, every body / furniture contact, garment edges, shoes on the floor, and the background behind every transparent object (L38).
2. Render each character neutral from front / side / back / top (turnaround) and from 45 deg: one camera hides geometry problems (L39).
3. Render the face at nod 0 and at the shot's nod with look straight / down, lid 0 / sleepy, blink 0 / 0.5 / 1, and the shot's expression next to angry / sad / happy (L35, L40).
4. Write the list to ISSUES.md BEFORE fixing; fix; re-render and re-check EVERY crop; max 5 rounds.

## Reviewer checklist (needs eyes)
- **Stiff bodies:** symmetric upright poses, both hands doing the same thing, no weight shift. Every pose needs: weight shifted (hip sway + torso twist), one shoulder higher, a head tilt, and each hand doing something different.
- **Stiff or dead faces**, poses that don't match the line, hands that read as beads or fists where they should be open.
- **Shapes reading wrongly:** hair through skin, seams, z-fighting lines, open shells, a nose like a ball on a stick, a jaw like a box.
- **Tangents and slivers** at frame edges, dark blobs behind heads.
- **Lighting mood** that doesn't match the beat (scary when it should be sad).
- **Continuity between cuts:** same props, same positions, same costume.

## Creative brief (per scene, before building)
- **Where are we?** The first shot in a new place establishes it: the palace exterior before Nathan enters, the café from the street, the apartment window at night.
- **The beat:** one line of what the viewer must feel, and the key moment.
- **Acting per line:** each voiceover line gets an expression and a gesture, plus a change in head and eyes. Stillness only on purpose.
- **Camera energy:** about 7 cuts per 10 s, push-ins on key lines, a move with a reason (CLAY_CAMERA_SPEC.md).
- **Premium vs cheap:** one sentence: "The real thing is …; the cheap version is …".
- **Life:** per character, one line: the weight shift, the head tilt, what each hand is doing. Stills still get `seek(t)` idle (breathing, head drift, blinks), zero at t = 0.
- **Banned:** explicit negatives for the scene (always including the LESSONS list).

## Scene API (every page)
- `window.READY`
- `window.seek(t)`: deterministic: pose, camera and solve at time t, with no state carried between frames.
- `window.drawFrame(t)` → PNG data URL.
- `window.SCENE()` returns:
  - characters: name, root object, and named parts (head, neck, torso, hands, feet, plus face rig state);
  - props: object, role, and declared contact;
  - the camera;
  - the shot list: [t0, t1, name, which characters should be in frame, acting notes];
  - allowances, each with a reason;
  - `characters[].ch` (a clay rig): enables the default-on self-intersection check; `characters[].selfGroups` / `selfPairs` add custom parts (a mounted grip), `ch.selfZones` declare real joint overlaps (knee hinge);
  - `g1.holds`: `[{ id, a: hand objects, b: held prop, tol, why }]`; `selfChecks`: `[{ id, groups, pairs, tol }]` for sculpts that are not clay rigs;
  - `declare.particles`: `[{ id, why }]` for dust / sparks that are meant to be there (G14);
  - body measurements (knee, seated elbow, fist).
- 2D paper pages expose the same structure: puppet parts with joint anchors, and the ground line.
