# How they walk (Antigravity)

**What is wrong.** Kerry: "I feel like our current walk animation is the characters moving side to side in a way. Not in an obvious way but fake, sneaky." See `production/for_kerry/87_walk_now.jpg`, top: the king walks out (24), bottom: the people come (6).

**Where it comes from.** `R.stride(dist, amt, S)` in `look_tests/kit/claychar.js` moves the feet by the distance walked (so they do not slide) and returns `bob, sway, twist, swing`. `kit/move_people.js` gives those to `R.setBody` and the arms. My reading: the body tips left and right as one stiff block (`sway`), while hips, chest and head do nothing of their own; the steps are short (foot travel is a quarter of the double step each way); the feet stay flat; the weight never drops onto the front foot.

**What I would like from you.** Ideas first, then numbers.

1. **What makes a short, big-headed clay figure walk with weight?** Study how people and good clay and puppet animation do it. Principles only, no copying of characters or scenes. Contact, down, passing, up: what do hips, chest, head, arms and feet each do, and what comes a moment later?
2. **A walk as a function**, in your own folder: `look_tests/doc/walk_ag.js` exporting `walk(u, style)` with `u` = 0 to 1 over one double step, returning `{ bob, lean, hipShift, hipTurn, chestTurn, headNod, headTurn, armL, armR, footL: { z, y, pitch }, footR: { ... } }` in metres and radians. The foot on the ground must move back evenly, or it slides.
3. **Five styles**, because nobody walks alike: the king (proud, slow, chest first), a farmer (heavy, tired), an old man with a staff, a mother carrying a basket (arms still, hips do the work), a boy in a hurry. Long robes hide the legs: there the walk has to live in the robe, the shoulders and the head.
4. **Shots.** For 6 (the nation comes, full of hope), 24 (he walks out to the people), 28 (they leave, calm, not beaten): three to five small things that make a group feel alive. Who looks at whom, who falls behind, who carries what, where a gap opens. Kerry said about 6: "crowded, not because there are a lot of people, just the way it was done" and "robotic". They are already walking when the shot begins.
5. **Guards.** Kerry would like a guard or two at the palace. What do they do while the king speaks (25 to 27) and while the people leave (28, 29)? Very small, in the background.

**Limits.** No shaking, no waddling, nothing funny. At arm's length on a phone it should simply look like a person walking. Test page and stills in your folder, side view and front view, eight moments of one double step per style.
