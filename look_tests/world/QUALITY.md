# What is right, what is wrong, how to find it, how to fix it
From mistakes already made in this project (`library/LESSONS.md`) and from the reviews on the board. Read it before the first piece of every run.

## The loop for every piece
1. **Build** it. 2. **Measure:** `node look_tests/tools/piece.mjs OUT "<name>?seed=1" "<name>?seed=2"`. Places made of several pieces also: `node look_tests/tools/set_audit.mjs "world.html?piece=<name>"`.
3. **Look** at the four views, at `<name>_outline.png`, at `<name>_style.png` AND at `<name>_close.png` (the first tiles go to every place where something pokes out; the others walk round the piece up close). Every "POKES OUT" line needs a fix, or one sentence in the notes why it is right (an axle through its wheel). Zoom in on every joint, edge and top. Write down at least three things that could be better, before deciding it is good.
4. **Fix** the cause, not the picture (move the beam into the wall, do not cover the gap). 5. Measure and look again. Three rounds at most, then note what is left.
A FAIL is never ready. Never switch a check off, raise a limit or hide a part to make it pass. If a check is wrong, write that on the board with an example.

## The style level: does it belong next to our people?
`piece.mjs` now also writes `<name>_style.png`: the piece beside one of our characters in our evening light. **Compare them.** Our people have thick soft shapes, folds, straps, toes and stitched edges; the hall has bevelled stone, scrolls and lions. A piece that looks like folded paper or balloons next to them is not ready, even if every check says ok. See `ref/style_level.jpg`: the gate (right) is on the level, the first tent and the first olive tree are not.
A piece is on our level when:
1. **Thickness.** Cloth, leather, wood and pottery show it at every edge: hems, rolled borders, rounded rims. Nothing is a sheet.
2. **Three sizes of shape.** One big (the outline), some middle (folds, planks, clumps), a few small (knots, pegs, seams). One size only looks like a toy block.
3. **Made by hand.** You can see how it is made: stitched, tied, stacked, pegged, patted. At least two such places per piece, large enough to see on a phone.
4. **A resting place for the eye.** One area with detail, the rest calm. Not everything busy.
5. **One thing that tells a story:** a patched corner, a jar left by the door, a rope mended with a knot. One, not five.
Up to 60,000 triangles are allowed: a tent of 2,700 has room for real folds.

## Right and wrong
| Wrong | Right | How to find it | How to fix it |
|---|---|---|---|
| A part hangs in the air | Every part is joined down to the ground | FAIL "hang in the air" names the part and place | Place it from what holds it: `top = support.max.y`, never a typed height |
| A beam or stone ends exactly where its support begins (first gate) | It goes 0.3 m or more into or onto the support | NOT found by the tool: look from above and below at every end | Lengthen it into the wall |
| Things pass through each other | Two loose things (logs, stones, weights, bread, jars) TOUCH and never share space. A joint goes into ONE side and stops | `set_audit` between pieces; inside a piece: "POKES OUT" lines and `<name>_close.png` | Lay each thing on the one below it: measure its top and put this one's bottom there |
| An end comes out on the other side: rope through a beam, pole through cloth, leg through a table top | It stops inside, or it comes out on purpose and far enough to have a peg, a knot or a wedge on it | "POKES OUT" names part, place and centimetres | Shorten it, or finish the end |
| Rope stuck INTO a peg or a post | It goes AROUND: two turns and a knot you can see | `<name>_close.png` | Make the loop follow the post's radius plus the rope's |
| A folded cloth cuts through the cloth below | It lies on top with its own thickness between | `<name>_close.png`, zigzag line where they meet | Offset the upper one along the surface normal by its thickness plus 1 cm |
| Two faces in the same plane: flicker, or a part looks glued on (front beam of the gate) | At least 1 cm apart, or one clearly further back | Striped or doubled faces in the picture | Set one back |
| Open pipes, missing backs | Closed shape, or the open end is inside another part | "look: not closed" lists them; check each one | Cap it, or push the end in |
| A top, a side strip and an underside that look joined but have different points along the border (Codex, W03) | All three use the same border points | "look: not closed" with many open edges | Build the border once and reuse it |
| Good alone, wrong in the shot | Right from the camera that will be used | Put it in the place and look through that camera in 9:16 | Size and place it for that view |
| One small rounded box scaled into long walls or beams: corners and texture stretch, mud looks like planks (house, W06) | Bevels stay 1 to 5 cm in metres, texture keeps its size | Long parts with streaks or big soft corners | Build the shape at its real size, or use pieces of similar proportions |
| Outline says something else (mountains = pebbles, gate = table) | A stranger names it from the black shape | `<name>_outline.png` | Change the big shape first, detail last |
| Chequerboard of colours, damage sprinkled evenly | One main material around 80 %, change only where something happened | the "parts" line and the picture | Group it: one repair, one worn path |
| Everything straight, equal, repeated | Small differences in size, angle and height, same `seed` same result | Look for rows that look copied | `seeded()` on size and turn, 3 to 8 % |
| Too neat for its age, or too ruined to be used | Worn where hands, feet and water go | Ask who touches it every day | Round those edges, leave the rest |
| Wrong size next to a person | Door 2 m, seat 0.45, table 0.7, step 0.16 to 0.2, wall of a town over 4 | the 1.8 m figure in the picture | Fix the size, not the camera |
| A guess written as a fact | TEXT with the verse, DIG with the find, or GUESS | Read `SPEC.source` out loud | Say GUESS |
| Knife-sharp boxes, shiny plastic | Rounded edges, matte clay | Zoom in on one corner | Bevel 1 to 3 cm, only `materials.js` |
| Specks, dust, glowing dots | None at all | Look at the picture small | Remove them |

## When something new goes wrong
Fix it, then add a row here through your notes (**Lesson:** what was wrong, how to see it, how to avoid it). Claude moves it into this table, and builds a check for it when it can be measured. The same mistake twice means the rule was not clear enough: say so.
