# New characters by Codex and Antigravity (Kerry's idea, 26 December; started 28 December)

Kerry: "we could give anti gravity and codex the freedom to create us new characters because Im curious about what they can do because currently our characters is very limited and we would versatility. The characters just have to look like they belong in the same world. Its like how shows will have their own unique art style but characters can look different. The way our noses and ears are is our own taste but we gotta see whats beyond that."

Second job after the city (Codex) and the walk (Antigravity), but with the same care.

## What makes it one world (fixed)
- Clay: matte, rounded, thick forms, one clear colour per surface, no fine wrinkles, no lines.
- Heads that are large for the body, and white eyes with a black pupil and real lids that do the acting. Size, shape and place of the eyes may differ.
- The same light, clothes that are one body with real folds only where a joint bends.
- They can act beside the others: head, eyes, lids, brows, mouth and arms can move. How they are built inside is up to you.

## What is free
Noses, ears, eyes and how they sit in the face, mouths, brows, head shapes, body builds, proportions, ages, heights, hair, how somebody stands. No nose or ear has to look like the ones we have.

## The test
Black silhouette first, as different from ours and from each other as you dare. One picture: your best three between three of ours.
1. Does a stranger believe they are in the same show? 2. Do you recognise each one from the silhouette alone? 3. Does the face carry sad, smug and afraid? 4. `body_audit.mjs` clean, seen from all sides.
Kerry chooses. What is chosen goes into the kit, so every later person can use it.
Never copied from an existing show or character.

## Propose, do not rebuild (corrected 28 December)
**We do not want variations of our cast. We want designs we would not have thought of.** Our people are all built from one body, one skull and one way of making noses and ears, and that is exactly the box we want out of. So:

- **Start from an empty page**, not from our builder. Your own skulls, bodies, proportions, eyes, noses, ears, mouths, hair. **Only hands and feet always come from our kit** (`kit/claychar.js`, `kit/feet.js`): Kerry: they "can't just be invented out of nowhere". A tall thin one with a tiny head, one as wide as a door, one who is almost all beard, somebody bent like a question mark: as long as it lives in the same clay world.
- **Same world, different people.** Think of a show in which every person has a shape of their own, and still one sees in a second which show it is. What holds them together: matte clay, thick rounded forms, clear colours, the light, eyes that do the acting. Everything else is yours, also what this brief does not mention.
- **Tell us what you think.** Where is our cast boring? Which kinds of people are missing? If you would change something we consider fixed, show it beside the fixed version and say why.

### Two steps
1. **Proposals: at least six different designs each.** Simple models are enough here: front, side, black shape, one face with feeling. Make them as different from each other as from ours. Name each one and say in one sentence who this is.
2. **Take your best three all the way**: finished from every side, five faces, clean. These should only need small touch-ups from us.

### People we could use (ideas, not orders)
- Codex: the palace guards of this video (an old one who has seen three kings, a young one in his first year); merchants, soldiers, craftsmen.
- Antigravity: the two women who came before Solomon (1 Kings 3:16 to 28: same street, same age, and one sees at once they are different people; dignified, plainly dressed, mothers in grief); children, the very old.
- Whoever you want to show us. If your best design is none of these, bring that one.

## How to build
- File `look_tests/cast_new/codex.js` or `cast_new/antigravity.js`. Two ways, mix them as you like:
  - **your own person:** `export function build(who, { THREE, clay, M, lathe })` returning `{ root, head, body, setFace(face), setArm(side, pose), stride(dist) }`. Only `root` and `head` are needed for a proposal; the rest makes a finished one act and walk. `setFace` gets `{ look: [x, y], lid, raise, sad, angry, joy, open }`, each 0 to 1.
  - **on our body:** a description in `PEOPLE` as in `kit/cast_town.js`, plus own parts in `dress()`. Quick, but it looks like us; fine for a comparison, not the goal.
- About 1.5 to 1.9 m tall, feet on y = 0, looking toward +z. Please do not edit `kit/`; what is good we build into it together.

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
6. Twins, also of our own people. Recolouring somebody is not a new person.
7. Somebody else with a crown, a gold band or the king's blue and red.
8. A round or thick part standing out over the edge of what it sits on (the points of the crown). Parts that belong together are one piece.
9. Too real or too smooth. Matte clay, clear shapes, nothing that shines like plastic.
10. Somebody one laughs AT: no neck, a chest like a box, a grin (Codex's kiln keeper, first round). Odd is welcome, silly is not.
11. "Good enough" for somebody in the background. Kerry looks at them too.

12. Neck, shoulders, arm and hand proportions, beards, one kind of hair per person: the measured rules are in `library/LESSONS.md` L155.

## Hand in
The file, the picture between ours, the black shapes, the five faces of each person, and one honest line per person about what is still weak. Then two sentences: what did you try that our cast does not have, and what should the kit learn from it?
Say openly which references you studied. Principles only, never a design.

## One person, all the way (agreed with Kerry, 29 December)
Kerry: one team asks what works for this person, the other "has a vision but is being half hearted with how its executed". What we change: one person at a time; first who they are in a few sentences, every part follows from that; before handing in, stand them next to our people, write down the three weakest places and fix them; only then our review. Long lists for several people at once get ticked off, not understood.

## Keep, then fix (Kerry, 29 December, L163)
Before a person is changed: name the version Kerry liked, write down what makes them who they are, change only the fault. Show old and new side by side. A solved fault does not count if the person is lost on the way.

## Who gets which work (Kerry, 29 December)
- **Codex:** when every small detail is known and written down with sizes and places. Houses, doors, windows, floors, objects. Takes words literally, so nothing may be left open.
- **Antigravity:** when somebody has to understand WHY. People, faces, moods, looking at somebody else's work.
- **Claude:** film, kit, movement, and all touch-ups that are faster done than described. No note goes out for something that takes less time to do.
- **Kept for the Solomon story (two mothers, one child, 1 Kings 3:16-28):** `miriam` and `tamar`. They do NOT stand in the Rehoboam crowd: whoever plays a main part is not seen as a passer-by before.
- **For our assets, any story:** `ezra_reed`, `gideon_wide`, and the woman Antigravity made out of the basket mender.
- **Into the Rehoboam crowd:** `boaz_old`, `naomi_child`, `basketmender`, `loomkeeper`, `runner`.

## State of the partners' people (29 December)
- **In the film:** `boaz_old`, `naomi_child`, `basketmender`, `loomkeeper`, `runner` (heads theirs, bodies ours: `kit/guests.js`).
- **On the shelf, branch `antigravity/doc`, commit `e3724ba`:** `miriam`, `tamar` (Solomon and the two mothers), `ezra_reed`, `gideon_wide`, `antigravity_trader.js`. Bodies, faces, wrists are good. **Hair is still to be done by Claude before one of them is used:** gideon = front and moustache of `5e6e530` + the one-piece growth of `e3724ba`, ear free; miriam and the trader need form on top of the head; ezra's back hair must fade out.
  - **Ezra, KEEP from his FIRST version (`d217349`), Kerry:** the thick grey tufts beside the ears, "you could see them from the front which actually gave him that old man look". Flat hair makes him "just a bald dude and he looks young". So: tufts back, thick, seen from the front, only with form in them and grown out of the head.
  - **Gideon:** Kerry sees the look, it exists in real life, but it can be done better.
