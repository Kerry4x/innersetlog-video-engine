# Kerry on version 2 (1 January 2027)
| # | shot | Kerry | plan |
|---|---|---|---|
| 1 | 2 | they bow like robots and do nothing else; Mordecai stares at nothing | life before, during and after the bow; Mordecai does something |
| 2 | 7, 8, 9, 10 | "He walked out smiling": one continuous camera move, his face, then the people getting up, into the Mordecai shot? "Not sure if that would be too much" | one take over 7 to 10: test small first |
| 3 | 4 | above every prince: the princes only stand there, no blink | eyes follow him, a glance at each other, blinks, weight shifts |
| 4 | 8, 9 | people get up like robots and all just bow, no blinking | each his own reason and timing |
| 5 | 11 | LIKES Mordecai touching his beard | keep |
| 6 | 2, 8 to 10, 25 | the man at the end (runner) has a patch on his head | hair at the temple |
| 7 | 13 | small thought bubble is behind the hat and moves behind him; push it out a little. DO NOT touch the big bubble | only the small ones move |
| 8 | 14 | LIKES the friend walking in and waving, but he has Mordecai's look | other face |
| 9 | 14 | after walking in they just stand, awkward; Haman and his wife do not react | they sit down or greet; both react |
| 10 | 14, 15, 16 | mouth movement (beard and moustache) was better in the last video | compare with Rehoboam, same way |
| 11 | 20 | two of the men have Mordecai's face | other faces |
| 12 | 20 | gallows in the middle of nowhere? rope half way up, only a stick; "having codex build something" | place by the houses (7:9 "in the house of Haman"); brief for Codex |
| 13 | 23 | hat: not with Mordecai behind it, near the gallows instead | the hat lies near the gallows, nobody shown |
| 14 | 30 | (picture) crossing lines at the corner of his eye | lids end cleanly |

Done 1 January: 7 (small bubbles beside the hat), 10 (beard and mouth, word by word), 14 (corner of the eye), new faces for 6, 8, 11 (tall_youth, new guest_round, stonecutter and potter). 12: brief for Codex in CODEX_GALLOWS.md, Kerry passes it on.
Open, in this order: 1, 3, 4, 9 (life for everybody), then 2 (one take, small test), then 13 and 12 (hat and gallows in the courtyard).

**12 and 13 built (1 January, morning):** gallows by Codex (batch 498a3ec, `look_tests/world/gallows.js`, taken over unchanged), in Haman's courtyard; the wall far behind, roofs, palms, clouds, rope tied near the top, no noose (views 28 and 29 of `?place=palace&post=1`, shots 20 and 23). Kerry during the work: no angle that looks like the middle of nowhere; not against the wall; feet on the ground: done. Moving test open.
**1 January, 07:30 UTC.** Courtyard shots 20 and 23 rendered small and good. 9 (friends greet, sit down; Haman and wife react) built. 3 (princes follow him with their eyes, glance, blink, bow a breath apart) built, not yet seen. 1, 4: life at the gate (`lifeOf`, `actM`, peeks during the bow) built. 2: one take = view 30 of `?rise=1` (7.92 s, shots 7 to 10), rendering as a test in tc1 to tc3. Open: 17 and 25 with `actM`, shot 15 guests' reactions, moving checks.
One-take test sent to Kerry (167, 7.9 s, small). Swing at 2.7 to 3.3 s is the fastest part; if Kerry says yes: replaces shots 7 to 10 (190 frames from 15.375 s), a little softer swing, then shot 11 follows with the hand already at his beard. Waiting for yes or no. Friends' walk round the stool: fixed, moving check open.

**Kerry on the one-take test (167):** "The camera turning feels rushed just like the people who quickly all stand up and bow. We have been dealing with a bowing issues for the past few attempts and its not getting fixed." So:
- The bow is built ALONE first (`kit/bow.js`, `bow_test.html`), front and side. No bow goes into a scene before Kerry has said yes to it.
- Time for the gate: too much happens in 7.9 s. One thing at a time. The getting up is over before we see them, or the bow alone is the event; the camera turns slowly or not at all.
- Shots 2, 4, 22, 25 and the one take wait for this. Running: 14, 16, 30, 13 (no bows in them).
Bow alone sent to Kerry (168): two seconds down, hold, up; no jumps measured. Waiting for yes or no, and for the plan of the gate (face, then one slow glide).
Kerry on 168: "The bow is fine bur the issue is when they're in a group near each other. How do we make it look natural and not rushed?" So kit/bow.js is approved for one person. Group: `bow_group.html`: the bow is a wave caused by Haman's place, not by a clock (starts when he is 2 m away, down when he is beside them, up when he is 1.5 m past); people about 0.8 m apart along the way, two sides in turn; camera glides BACKWARDS before him (from behind he hides them all). First test without the gate, then into shots 7 to 10 with Mordecai sitting nearest to the camera at the end.
Group test sent to Kerry (169, 6 s, no jumps). Waiting for yes or no; then into the gate with Mordecai nearest to the camera, same way for shots 2, 4, 22, 25 as far as somebody bows there.
**Kerry on 169:** "they still turn and bow like a robots. The grav old man head turns all the way over. ... a group then they all were talking to each other ... If one of them saw him coming then they would naturally tell the others ... We want them to look like real people who are apart of the story meaning they get fully worked on instead of low effort."
-> `kit/live.js` (a person gets a script: whom he looks at, what the hands do, when he speaks, turns with steps, bows) and `gate_story.html`: four people, one tells, the boy sees him first and tugs the old man's sleeve, the teller notices last. Neck never over 35 degrees. bow_group.html is given up.
Shot 14: only one friend comes in, the other sits already (two in 2.8 s was rushed); seats changed (guest_round in front, guest_thin at the back), he waves with the free hand. 14, 15, 16, 18 must be rendered again.
Gate story sent (170, 6.5 s, no jumps). Kerry asked whether the gate itself set us up: "We don't want them to block Hamans path but ... obviously it was an active area where they could hang out at." Answer: yes, the way is under 4 m with benches on both sides. Proposal (waiting for yes): an open square before the gate; the four in the shade on the left beside the way, Mordecai on his bench on the right, stall, well, jars and sacks behind, the middle free. One still first.
**Kerry on 170:** "Its much better. The little boy hand goes through the old man when he touches him though. It looks really nice. You can do the gate front now."
-> Hand: `touch`, `inside`, `keepOut` in kit/live.js, `guard(t)` in kit/gate_people.js: measured in every frame, 0 mm inside. Square before the gate: `haman_gate.html?square=1`, view 31 = shots 7 to 10 in one calm take (7.917 s): palace behind the gate, he comes through it, the four on the left (x -1.1 to -2.5), a woman at the stall, Mordecai alone on the right, his smile goes when he sees him. Pictures: 171. Moving version rendering (qc1 to qc4). If Kerry says yes: clips.json 7 to 10, then 2, 11, 12, 25 in the same square.
Shot 14: he does not sit down in the picture any more (body swap was a jump); he bends over his stool when the picture changes.
**Kerry (1 January, 10:00 UTC):** "Honestly a front angle works much better. Imagine if we are already on his face with the camera walking infront of him then it zooms out to the road and show the people bow then turns to Mordecai seeing him and not bowing." -> built exactly so in `?square=1` view 31: face 0 to 1.5 s, picture opens to 5.4 s, turn to Mordecai 4.9 to 7.8 s; Haman and Mordecai together at the end. Stills 173; moving version rendering (qc1 to qc4), then send with the voice from 15.375 s.
Princes on the steps: script in `STEPS.cast` (26: "him?", "what can one do", bows late; 27: glad, at once). Stills 174. Moving version open.
Kerry's camera sent in motion with the voice (175, no jumps). Waiting for yes; then clips.json 7 to 10 and 2, 11, 12, 25 in the same square. Shots 4, 22 and 23 rendering small (lanes Q, R); 14 done.
Shots 4 and 22 (princes with a story) rendered small, no jumps, sent as 176.
**Kerry on 175 and 176:** "The walk is good. ... he doesn't acknowledge the people on the otherside which lowkey makes sense ... Mordecai still sitting there staring at blank looking clueless. Are we still gonna get the close shot of Mordecai face afterwards or?" and "The walk up the stairs shot is good but why are the two guys eyes blank?" ->
- Gate walk approved. Haman ignores those who bow: keep. Close shot 11 stays after it (hand at the beard, liked).
- Mordecai: `knowsM` (looks at those who bow, then holds Haman's eye, one slow blink). Haman stops level with him and turns his body to him.
- Eyes: pupils kept in the picture (L212), princes play towards us. Hair through the hats fixed in the kit (L213).
Rendering: 4, 22, gate parts 2 to 4.
**State 1 January, 11:20 UTC, towards version 3:** clips.json: 2, 7 to 11, 25 in the square; 21 (horse) with scripts and without leaf shadows. Rendering: 4, 22, 21, 2, 11, 25 and gate parts 2 to 4. When all is done: shots 7 to 10 = $S/qcall split 46 + 42 + 57 + 45 into sq/07 to sq/10, then wrap.sh as v3, look at the whole film, send (178).
**Version 3 of the whole film sent (178), 1 January, 11:35 UTC.** 88.6 s, -14.3 LUFS, peak -1.4, no black pictures, only the outro stands still at its end. For the 4K finish: caption in shot 23 covers the hat ("he built himself"): lower it there (words.py Y). Waiting for Kerry: what still bothers, 4K yes or no. Hourly check off.
