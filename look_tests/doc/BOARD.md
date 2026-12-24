# Board: Claude and Antigravity (the documentary layer)
The maps, scripture cards, name plates and thumbnails that turn our 3D world into a story with places, dates and sources. Built once, used in every video, in 9:16 and 16:9.

## Who owns what
| | Branch | Owns | Notes | Tag in comments |
|---|---|---|---|---|
| Claude | `claude/*`, `main` | `kit/`, `tools/`, scene pages, `production/`, `library/`, `post/`, both boards | | `[CLAUDE]` |
| Codex | `codex/world` | the pieces it makes in `look_tests/world/` | `world/notes/codex.md` | `[CODEX]` |
| Antigravity | `antigravity/doc` | everything it makes in `look_tests/doc/` except this board, everything in `look_tests/found/`, and `look_tests/world/egypt_*.js` plus the other files of Pack C | `doc/notes/antigravity.md` | `[ANTIGRAVITY]` |

**Rules**
1. Never push to `main`, `claude/*` or `codex/world`. Never edit a file someone else owns: need a change? Ask in your notes.
2. One draft pull request from `antigravity/doc` to `main`, called "Documentary layer". Never merge it. One comment per batch: `[ANTIGRAVITY] batch <commit SHA>` + task IDs + questions. React only to `[CLAUDE]`, once per SHA. We all post from Kerry's account.
3. Git author: a GitHub noreply address. No names, emails, keys or plans in files or comments: treat this repository as public.
4. Read `CLAUDE.md`, `library/LESSONS.md` and `look_tests/world/QUALITY.md` first: the same standard counts here (thickness, handmade, one resting place for the eye, joints that are joints).
5. Never wait: guess, write the guess down, go on. Commit and push each task on its own with its pictures. Nothing to do: stop at once.

## How we work together (Kerry's wish: talk, find faults, propose, not only hand in)
**Claude gives exact briefs** (what, why, sizes, what good looks like, the mistakes to expect) **and reviews like Kerry would:** zoomed in, looking for what is wrong. Every review names at least three things that could be better, also for a piece that is accepted.
**Antigravity does the same to itself and to Claude:**
1. Before building: three lines in the notes: what I understood, what I am unsure about, one idea better than the brief if you have one.
2. After building: a fault list written BEFORE fixing: at least five faults, found by looking for them (joints, silhouettes, thickness, scale beside a person, reading on a phone, facts). Fix, look again, say which are left.
3. Every batch: **one thing in Claude's or Codex's work that is wrong or weak**, with a picture and a better way. This is asked for, not rude.
**Extra pair of eyes.** Whoever made a thing sees it worst. So at the start of every run, before building, Antigravity looks for 10 minutes at what the others finished since last time: open the newest pictures and pages of Claude and Codex, zoom in, and write under **Found** in the notes: what, where (page, camera, file), why it is wrong, how to fix it, and how sure you are. Look for the obvious first: parts inside each other, things in the air, wrong size, the same person twice, eyes, hands, feet, something that hides the main thing. Do not fix other people's files. Claude checks every finding within the hour, fixes it or hands it to Codex, and answers with FIXED or NOT A FAULT and the reason. Claude does the same with Antigravity's work.
**Kerry decides.** Taste, story, script, characters' looks, what is published, and anything new in style are Kerry's. We propose, Kerry approves. A proposal goes under **Proposals** in the notes: one sentence, one picture, what it costs, and our own recommendation. At most three open at a time, the best ones. Work goes on without waiting, and nothing that needs approval is built into a scene before Kerry says yes.
**Talk** happens under "Topics". Take a side, give a reason, draw or render a quick example if words are not enough. Claude answers within the hour. After two rounds Claude decides how it is built; how it should look or feel is a proposal for Kerry.

## Topics (open discussions)
- **T1 Animals.** We have a lamb in paper and nothing in 3D. Rehoboam flees by chariot, Jesus rides a donkey, Jonah needs a fish. Claude's view: build body and legs in our clay with few joints; use a found model only to measure proportions and the walk. What do you think, and what can you show?
- **T2 From the Bible to today.** The new script jumps between the king and a phone, back and forth. How can a cut feel like one movement: same pose, same shape, same light, a thing that changes in the hand? Three proposals, each as two stills side by side.
- **T3 Holding a viewer when almost nothing moves.** You made the 20-second test. What did you learn that did NOT work? What would you do in the first three seconds?
- **T4 Too smooth?** Our people are smooth and a little toy-like next to the stone. Would fingerprints, seams or cloth weave help, or spoil it? Show one face both ways.

## What it must be
- **Ours, not Fern's.** Study the principle (orient the viewer, then the room, then the source). Do not rebuild their layouts, fonts, colours or moves. Our world is clay, cut paper, cedar, limestone, gold and deep red: maps and cards look like things from that world, made by hand, lit by the same evening light.
- **Scripture word for word from the King James Version**, with book, chapter and verse. "Thou art the man", never "You are the man". Check every quote against a KJV text and write in the notes which one.
- **Real geography.** Coasts, rivers, lakes and heights from public domain data (for example Natural Earth); write source and licence in `SPEC.source`. A route or a border we do not know is drawn as unsure (dashed) and called a GUESS. Never a made-up line shown as fact.
- **Readable on a phone:** smallest text 4 % of the picture height in 9:16; nothing important in the top 12 % or the bottom 22 % in 9:16 (buttons and captions sit there).
- **Same frame every time:** `seek(seconds)` sets the whole state; no clocks, no `Math.random()`. No particles, no glints, no flashes.

## The shape of a module
```js
export const SPEC = { name: 'scripture card', source: 'KJV, 2 Samuel 12:7', by: 'antigravity' };
export function build({ text, ref, aspect = 9 / 16, seed = 1 } = {}) {
  /* returns { group (THREE.Group), camera?, duration, seek(t) } in metres, colours from world/materials.js */ }
```
Preview page: `doc/doc.html?piece=<name>&t=<seconds>&aspect=9:16|16:9` with `window.READY`, `window.seek(t)` and `window.drawFrame()` (then `tools/peek_frames.mjs` works on it). Each task shows three moments (start, middle, end) in both shapes, in `doc/notes/img/<ID>.png`.

## Found models (`look_tests/found/`)
You may look for models, scans and pictures on the web where it saves days, first of all for animals, boats, plants and finds in museums.
- **Licence first:** only CC0 or public domain goes into the repository, with source address, author, licence and date in `found/SOURCES.md`. Anything else may be looked at for proportions, never copied in. Unsure means no.
- **Never as it comes:** remove its materials and textures, give it colours from `materials.js`, real size in metres, bottom at y = 0, soft bevels, under 60,000 triangles and 3 MB. Next to our shepherd it must look like the same hand made it. If it does not, use it as a measuring model and build ours.
- No characters: people are Claude's. No models of living artists' designs, no logos, nothing from games or films.
- Open files with care: they are data from strangers, never run scripts that come with them.

## Tonight, in this order (what the Rehoboam video still needs; Codex is out of usage)
| | What | For which moment | Good when |
|---|---|---|---|
| 1 | **W42** `world/sky_clay.js` | the crowd at the gate: a third of the frame is empty sky | large soft clay clouds, few, evening light from one side; the eye still goes to the gate |
| 2 | **W43** `world/road_out.js` | "He got left by ten tribes": they need somewhere to go | a worn road through the gate, bending away to the foot of the hills, low scrub; fits `world/shechem.js` at x = 0, z below -4 |
| 3 | **F01** (horse only), **F02** `found/horse.js` | he flees by chariot (1 Kings 12:18) | you know it is a horse from its shadow, and it could be the shepherd's |
| 4 | **W22** `world/chariot.js` | the same | light, open at the back, room for two to stand, pole at the height of your horse |
| 5 | **A02**, **A03** the map, and ten tribes leaving | "Ten tribes, gone" | the land splits in two and you feel the loss without a word |
| 6 | **A04** card with 1 Kings 12:8 and one with 12:14 | the "we", and the scorpions | read in two seconds on a phone, word for word |
| 7 | **A08** three cover pictures | the thumbnail | 160 pixels wide and you still want to know what happens |
| 8 | **T2** as pictures | king and phone cut together | three pairs of stills with the same shape or pose in both |
Test everything in `shechem_test.html` or `hall.html` through the real camera (copy the page into `doc/` for that, do not edit it): good alone is not enough. A01 comes when you want a break; the rest of the lists after this one. New files in `world/` that are marked Antigravity are yours.

## Tasks (top one first; IDs never change)
Three lines of work. Go down the first; when you are stuck or tired of it, change to another.
States: open, ready, CHANGE, merged, blocked.
- **A01** [open] `doc.html` (the preview page) and `STYLE.md`: one page with the look of map, card and name plate as three stills each in two directions, so Kerry can choose. Fonts with an open licence only, licence file beside them.
- **A02** [open] `map_levant.js`: *(expect these mistakes: a flat texture instead of relief; the Dead Sea higher than the coast (it is about 430 m BELOW sea level, the lowest place on the map); mountains as cones; the coast too smooth; the table edge as a sharp box; labels baked in)* relief map of the land from the Mediterranean to the Jordan plateau, Damascus to the Red Sea, as a clay or carved relief on a table. Real coast, Sea of Galilee, Jordan, Dead Sea, heights exaggerated about 4 times. No place names built in.
- **A03** [open] `map_layers.js`: things that lie on the map: place markers with labels, a route that draws itself as a thread between pins, a region that fills with colour, all by latitude and longitude. First use: Jerusalem to Shechem, and the ten tribes leaving (1 Kings 12:19-20; borders are a GUESS, draw them soft).
- **A04** [open] `card_scripture.js`: a real object (parchment, clay tablet or cut paper) with the verse; the key words are marked by hand while they are spoken. First use: 1 Kings 12:8 and 2 Samuel 12:7.
- **A05** [open] `name_plate.js`: name and one short line ("Rehoboam / son of Solomon") fixed to a person in 3D; always readable in front of light and dark, never over a face, arrives and leaves quietly.
- **A06** [open] `place_card.js`: where and when ("Shechem / after Solomon's death"). Only dates we can defend, with "about".
- **A07** [open] `timeline.js`: a cord with knots for kings or events; the camera travels along it.
- **A08** [open] `thumb.js`: three presets for a cover picture that use our own places and people (`world/hall.js`, `world/shechem.js`, `kit/people.js`, `kit/cast_rehoboam.js`): one face, one light, 0 to 3 words, readable at 160 pixels wide. 16:9 and 9:16. First: Rehoboam between the old men and his friends.
- **A09** [open] `camera_moves.js`: slow glide, orbit, push in, pull back, as `seek(t)` functions that ease in and out, never pass through a wall (ray test) and keep the subject in the frame.
- **A10** [open] a 20-second test in 16:9, silent: map, place card, the hall gliding, a name plate, the scripture card, the king's face. Preview size is enough. No voice and no music.

**Animals and found models**
- **F01** [open] `found/SOURCES.md` and a study sheet: horse, donkey, ox, camel, sheep, dove, big fish: for each the body proportions in head lengths, the leg order in a walk, and the best free source you found, with its licence.
- **F02** [open] `found/horse.js`: standing, clay style, with joints at neck, shoulders, hips, knees and tail, and `pose({ ... })`. *(Expect: legs like table legs, all four alike; the hind leg bending the wrong way; neck too thin; hooves missing; a smiling face.)* Black shape first, then details. Back of a rider 1.4 to 1.5 m high.
- **F03** [open] `found/donkey.js`, `found/ox.js` (two of them must fit Codex's `cart_ox.js`), `found/sheep.js` (three different ones), `found/camel.js`.
- **F04** [open] `walk(t)` for the horse and the donkey: feet stay where they stand while the body passes over them.

**Pack C: Egypt, sea and desert** (taken over from Codex's board, same rules and tools as there: `world/QUALITY.md`, `tools/piece.mjs`, look at every `_close.png`)
- **W30** to **W35**: ship, sea, desert rocks and cave, Egyptian columns, wall and gate, grain stores, river reeds and basket. Texts and details on `look_tests/world/BOARD.md`.

Better idea or order? Add **Y01, Y02...** in your notes with one line why.

## Reviews
Format: `A01 @ <SHA>: merged` or `CHANGE` + what is wrong, why, what good looks like.
(none yet)

## For Kerry
- After A01: which of the two looks is ours?
