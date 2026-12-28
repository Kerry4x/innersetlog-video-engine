# New characters by Codex and Antigravity (Kerry's idea, 26 December; started 28 December)

Kerry: "we could give anti gravity and codex the freedom to create us new characters because Im curious about what they can do because currently our characters is very limited and we would versatility. The characters just have to look like they belong in the same world. Its like how shows will have their own unique art style but characters can look different. The way our noses and ears are is our own taste but we gotta see whats beyond that."

Second job after the city (Codex) and the walk (Antigravity), but with the same care. Finished people, not sketches: what you hand in should only need small touch-ups.

## What makes it one world (fixed)
- Clay: matte, rounded, thick forms, one clear colour per surface, no fine wrinkles, no lines.
- Big heads, large white eyes with one black pupil and real lids: the eyes do the acting.
- The same light, the same hands, clothes that are one body with real folds only where a joint bends.
- They work in our scenes: same rig (head, eyes, lids, brows, jaw, arms), so they can act with the others.

## What is free
Noses, ears, mouths, brows, head shapes, body builds, ages, heights, hair, how somebody stands. No nose or ear has to look like the ones we have.

## The test
Each makes THREE people as different from ours and from each other as they dare, black silhouette first. One picture: their three between three of ours, in the hall.
1. Does a stranger believe they are in the same show? 2. Do you recognise each one from the silhouette alone? 3. Does the face carry sad, smug and afraid? 4. `body_audit.mjs` clean, seen from all sides.
Kerry chooses. What is chosen goes into the kit, so every later person can use it.
Never copied from an existing show or character.

## Who makes whom
**Codex**, three people:
1. **The older palace guard.** We need him in this video, at the palace door (shots 24 to 30). He has seen three kings. Spear, helmet, a guard's body, a face that hides what he thinks.
2. **The young guard** beside him: his first year, stands too straight, looks where he should not.
3. **One person of your own choice** for the town: somebody we would remember after one second.

**Antigravity**, three people:
1. and 2. **The two women who came before Solomon** (1 Kings 3:16 to 28), for a later video. Same age, same poor street, and still one sees at once that they are two different people. The faces have to carry fear, lying and love. They are mothers in grief: dignified, plain clothes that cover them.
3. **One person of your own choice**: an old person or a child, as far from our cast as you dare.

## How to build
- File `look_tests/cast_new/codex.js` or `cast_new/antigravity.js`, format in `cast_new/README.md`, smallest sample in `cast_new/example.js`.
- Start from the kit's body (`buildPerson`): it brings hands, lids, brows, the talking mouth, the walk. Your own noses, ears, brows, hair, helmets and tools go into `dress()`. If the kit cannot do something you need (another skull, another build), write down exactly what is missing instead of working around it. Please do not edit `kit/`.
- What moves with the head hangs on `R.head`, what moves with the body on `R.body`.

## Look at them the way we do
`node look_tests/tools/film_stills.mjs "person_test.html?file=codex&who=a,b,c" OUT 1,2,30,31,32,40,41,42,50,51,52,60,61,62 1`
1 between ours, 2 black shapes, 3x four sides, 4x five faces, 5x head and hands close, 6x walking.
`node look_tests/tools/body_audit.mjs "back_test.html?file=codex&who=a,b,c" OUT 1` must be clean.

## Faults Kerry has already found once. None of them may come back
1. Something floats: brows, moustache, beard, hat, ornament. **Look from the side first**, the front hides it.
2. Something goes through something: hair through a hat, a veil through the arms, a tool through the hand, feet through the robe, a chin through the collar. Hands close around the real thing.
3. A sleeve one can see through between wrist and cuff; the skull showing behind; hair that ends in a hard helmet edge.
4. Lines on hands, wrinkled cloth, swelling under the eyes, laughing faces. A small knowing smile is as far as it goes.
5. Lids, brows and mouth that do not lie on the skin when the face changes. Check all five faces.
6. Twins. Different means at least three of: head shape, height, build, hair, headwear, length of clothes, colour. Recolouring somebody is not a new person.
7. Somebody else with a crown, a gold band or the king's blue and red.
8. A round or thick part standing out over the edge of what it sits on (the points of the crown). Parts that belong together are one piece.
9. Too real or too smooth. Matte clay, clear shapes, nothing that shines like plastic.
10. "Good enough" for somebody in the background. Kerry looks at them too.

## Hand in
The file, the picture between ours, the black shapes, the five faces of each person, and one honest line per person about what is still weak. Then two sentences: what did you try that our cast does not have, and what should the kit learn from it?
Say openly which references you studied. Principles only, never a design.
