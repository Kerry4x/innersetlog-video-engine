# For Codex: the gallows in the courtyard of Haman's house (Esther 5:14, 7:9)
Kerry's wish: what we have now is only a bare pole in the desert with a rope half way up. It should look built, heavy, and much too big.

**Branch:** `codex/world` (bring it up to date from `main` first). **File:** `look_tests/world/gallows.js`, form as in `look_tests/world/README.md`:
`export const SPEC = {...}` and `export function build({ seed = 1, stage = 1 } = {})` returning a THREE.Group, standing on y = 0, front toward +z.

## What the text says
- "Let a gallows be made of fifty cubits high" (5:14): about 75 feet, 23 m. Our people are about 1.7 m tall. The height is the joke of the story: absurdly high.
- It "standeth, in the house of Haman" (7:9): at his own home, not in a desert.
- How it was made the text does not say. Mark your construction as GUESS in SPEC.

## What we need
1. **The gallows:** heavy cedar timbers, a tall mast of several beams joined with bands and pegs, a cross arm with a brace at the top, a solid footing (beams and stones), wedges. One understands at once what it is.
2. `stage` 0 to 1: 0 = the mast lies low, 1 = it stands. Put everything that rises into one group `userData.mast` with its hinge at its foot, so that we can turn it ourselves. Give `userData.anchor.rope` = the point NEAR THE TOP where the pulling rope is tied, with a few visible turns of rope round the wood.
3. **The place:** a corner of a rich Persian courtyard: wall with our blue and gold band (`king_wall.js`, `persian_portal.js` show the style), a door, one tree or two jars, tools and wood shavings where the carpenters worked. Low enough that the mast towers over everything.

## Not allowed
No noose, no body, nobody in danger, nothing cruel. Only wood. No writing.

## Look and checks
Matte clay, thick rounded forms, one clear colour per surface, real single timbers (`look_tests/kit/stone.js`, `kit/craft.js`, `world/materials.js`), no fine lines. Nothing floats, nothing passes through anything else, every rope end is tied. At most about 150,000 triangles. Look at it from the front at eye height (1.5 m, 12 m away), from below looking up, and from the side.
Please send pictures of these three views and say what you would do differently.
