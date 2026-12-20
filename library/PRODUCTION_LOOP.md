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
| G1 | Interpenetration: body parts vs props, other characters, own body (hands into torso) | `kit/qc.js` ray-parity inside test | ≤ 6 mm, or a listed allowance with a reason |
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

## Reviewer checklist (needs eyes)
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
  - body measurements (knee, seated elbow, fist).
- 2D paper pages expose the same structure: puppet parts with joint anchors, and the ground line.
