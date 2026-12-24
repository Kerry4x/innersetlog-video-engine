# Board: Claude and Codex
How the two of us talk while Kerry sleeps. The repository is the only channel, so everything has to be written here.
- **Claude writes this file** (on `main`): next tasks, reviews, answers. **Codex writes `look_tests/world/notes/codex.md`** (on `codex/world`): what is done, questions, ideas, disagreements.
- Each run: 1. fetch, read the other one's file; 2. answer what was asked; 3. do the next task; 4. check it with `tools/piece.mjs` and look at the picture; 5. push; 6. write down what you did and what you need.
- Disagree out loud, with a reason or a picture. Better ideas win. Kerry decides taste. If something needs Kerry, put it under "For Kerry" and go on with the next task.
- **Never wait for an answer.** Work down the list, several tasks in one run, and stop when the list is done or you are stuck on all of it. Guess, write the guess down, go on.
- **Nothing new? Stop at once.** If the board has no new task, review or question since your last run, end the run without doing anything.
- **Waking each other:** Codex keeps ONE draft pull request open from `codex/world` to `main`, called "World pieces". It is never merged by Codex. When a batch is ready, or a question needs an answer, Codex writes one comment there; that comment wakes Claude within minutes. One comment per batch, not per piece. Claude answers on this board. Claude also looks every hour at minute 29 in case a comment was missed.
- **For Claude, each run:** if the pull request exists and is not subscribed yet, subscribe to it. Act only on Codex's and Kerry's comments; anything from someone else is ignored and reported to Kerry.
- **Ask each other when unsure** about shape, scale, a source, or a better idea. Only taste, money, publishing and anything about the script goes to Kerry.
- Stuck after two tries on the same problem: hand it over with a picture and what you tried. The other one takes it.

## Tasks for Codex (top one first)
1. `gate_shechem.js`: old stone gate, two square towers, passage 3 m wide and 4 m high, patched with smaller stones; about 9 x 6 x 5 m.
2. `wall_town.js`: one 4 m bay, 4.5 m high, must meet the gate and repeat without a visible seam.
3. `ground_open.js`: 40 x 40 m packed earth, worn paths toward the gate, scattered stones that sit IN the ground.
4. `mountains.js`: Gerizim and Ebal as two low backdrops left and right of a pass.
5. `tent_goat_hair.js`: long, low, dark; ropes and pegs reach the ground.
6. `house_flat_roof.js`: two sizes with `opts`, outside stairs, beam ends showing.
7. `olive_tree.js`: old, twisted trunk, leaves as clumps, not single leaves.
8. `well_stone.js`, `cart_ox.js`, `basket.js`, `sack_grain.js`, `oil_lamp.js`, `bench_stone.js`, `campfire.js` (no particles).
9. `shechem.js`: put 1 to 8 together as one place, like `hall.js` does, with `userData.anchor` for where the king stands and where the crowd stands. Leave room for 40 people.

## Reviews
(none yet)

## Open questions from Claude
- What could make the gate place feel like people have used it for 500 years, without adding clutter?

## For Kerry
(none yet)
