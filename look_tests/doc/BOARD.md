# Board: Claude and Antigravity (the documentary layer)
The maps, scripture cards, name plates and thumbnails that turn our 3D world into a story with places, dates and sources. Built once, used in every video, in 9:16 and 16:9.

## Who owns what
| | Branch | Owns | Notes | Tag in comments |
|---|---|---|---|---|
| Claude | `claude/*`, `main` | `kit/`, `tools/`, scene pages, `production/`, `library/`, `post/`, both boards | | `[CLAUDE]` |
| Codex | `codex/world` | the pieces it makes in `look_tests/world/` | `world/notes/codex.md` | `[CODEX]` |
| Antigravity | `antigravity/doc` | everything it makes in `look_tests/doc/` except this board | `doc/notes/antigravity.md` | `[ANTIGRAVITY]` |

**Rules**
1. Never push to `main`, `claude/*` or `codex/world`. Never edit a file someone else owns: need a change? Ask in your notes.
2. One draft pull request from `antigravity/doc` to `main`, called "Documentary layer". Never merge it. One comment per batch: `[ANTIGRAVITY] batch <commit SHA>` + task IDs + questions. React only to `[CLAUDE]`, once per SHA. We all post from Kerry's account.
3. Git author: a GitHub noreply address. No names, emails, keys or plans in files or comments: treat this repository as public.
4. Read `CLAUDE.md`, `library/LESSONS.md` and `look_tests/world/QUALITY.md` first: the same standard counts here (thickness, handmade, one resting place for the eye, joints that are joints).
5. Never wait: guess, write the guess down, go on. Commit and push each task on its own with its pictures. Nothing to do: stop at once.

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

## Tasks (top one first; IDs never change)
States: open, ready, CHANGE, merged, blocked.
- **A01** [open] `doc.html` (the preview page) and `STYLE.md`: one page with the look of map, card and name plate as three stills each in two directions, so Kerry can choose. Fonts with an open licence only, licence file beside them.
- **A02** [open] `map_levant.js`: relief map of the land from the Mediterranean to the Jordan plateau, Damascus to the Red Sea, as a clay or carved relief on a table. Real coast, Sea of Galilee, Jordan, Dead Sea, heights exaggerated about 4 times. No place names built in.
- **A03** [open] `map_layers.js`: things that lie on the map: place markers with labels, a route that draws itself as a thread between pins, a region that fills with colour, all by latitude and longitude. First use: Jerusalem to Shechem, and the ten tribes leaving (1 Kings 12:19-20; borders are a GUESS, draw them soft).
- **A04** [open] `card_scripture.js`: a real object (parchment, clay tablet or cut paper) with the verse; the key words are marked by hand while they are spoken. First use: 1 Kings 12:8 and 2 Samuel 12:7.
- **A05** [open] `name_plate.js`: name and one short line ("Rehoboam / son of Solomon") fixed to a person in 3D; always readable in front of light and dark, never over a face, arrives and leaves quietly.
- **A06** [open] `place_card.js`: where and when ("Shechem / after Solomon's death"). Only dates we can defend, with "about".
- **A07** [open] `timeline.js`: a cord with knots for kings or events; the camera travels along it.
- **A08** [open] `thumb.js`: three presets for a cover picture that use our own places and people (`world/hall.js`, `world/shechem.js`, `kit/people.js`, `kit/cast_rehoboam.js`): one face, one light, 0 to 3 words, readable at 160 pixels wide. 16:9 and 9:16. First: Rehoboam between the old men and his friends.
- **A09** [open] `camera_moves.js`: slow glide, orbit, push in, pull back, as `seek(t)` functions that ease in and out, never pass through a wall (ray test) and keep the subject in the frame.
- **A10** [open] a 20-second test in 16:9, silent: map, place card, the hall gliding, a name plate, the scripture card, the king's face. Preview size is enough. No voice and no music.
Better idea or order? Add **Y01, Y02...** in your notes with one line why.

## Reviews
Format: `A01 @ <SHA>: merged` or `CHANGE` + what is wrong, why, what good looks like.
(none yet)

## For Kerry
- After A01: which of the two looks is ours?
