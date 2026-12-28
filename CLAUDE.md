# No New Thing: video engine

Faceless YouTube shorts: a KJV Bible story, then the same human nature today. Clay-style 3D (three.js) and paper-cutout scenes, 9:16, cut to a voiceover.

## Before building or changing any scene
1. Read `library/LESSONS.md` (every mistake already made, with its fix) and `library/PRODUCTION_LOOP.md` (how a scene is briefed, built, checked and reviewed).
   Anything new: `library/MAKING_STANDARD.md` (the ten points everybody's work is measured against).
   Anything that moves: `library/MOTION_STANDARD.md` (one body, what is worn is fitted in every frame, the face acts too).
   Any room or place: `library/ROOM_STANDARD.md` (built from real parts like the palace, each material its own edge).
2. Reuse the kit. Do not rebuild what exists:
   - `look_tests/kit/claychar.js`: characters, faces, hair, the one-piece talking mouth
   - `look_tests/kit/sculpt.js`: one-piece seated bodies, jeans, skirt, shoes, creases
   - `look_tests/kit/dof.js`: background blur that does not smear foreground objects
   - `look_tests/kit/modern_anim.js`: acting, talking, blinks. `look_tests/modern.html` holds the current modern cast, sets, posing and gaze code

## After a video is approved
Write its posting pack from `library/POSTING_PLAYBOOK.md` (text per platform, cover, `post/srt.py` subtitles). Captions, sound and effects: `post/`, recipe in `library/styles/SOUND_SPEC.md`.

## Before showing or rendering anything
1. `node look_tests/gate.mjs "<page>?<query>"` must pass for every shot. Read its flags in `look_tests/tools/gate_all.sh`.
2. `node look_tests/tools/wardrobe_test.mjs` after any clothing or body change.
   New or changed character: render `turnaround.html?who=<name>` (all expressions, front / 3/4 / side / back) and look at every part from the side first.
   `node look_tests/tools/set_audit.mjs "<page>?<query>" [t]` after any prop or set change: nothing may pass through anything else or hang in the air. `node look_tests/tools/open_ends.mjs "<page>?<query>" [t]`: no visible cut-off ends. Raised lines (wrinkles, brows, lids, seams) are only made with `kit/ridge.js`. Every object gets a role (stands on, attached to, hangs from, leans on, held by) and is placed from it.
3. Look at the frames yourself, zoomed in: every face, mouth, hand, joint, hem, shoe and edge, and seated bodies from the side. Passing the checks is not enough: most problems so far were ones the checks could not see.

## When Kerry points out a problem
Find the root cause, fix it in the kit so every scene gets it, add a row to `library/LESSONS.md`, and add a measured check when it can be measured.

## Rules
- KJV quotes exact. Voiceovers are used as generated. Bathsheba is only ever seen from afar.
- Study reference videos for principles. Do not copy their characters or designs.
- Full renders are slow. Get the look approved in stills first.
- Setup: `cd look_tests && npm install --no-save three@0.170.0`
- Rendered frames are not in git. `production/david/save_shot.sh` pushes each finished shot as a video.
