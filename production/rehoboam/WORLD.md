# Rehoboam: the world (1 Kings 12, KJV)
Each line says how we know it. TEXT = in the Bible. DIG = archaeology. GUESS = our design choice.

## What the text gives
- It happens at **Shechem** (12:1), not in the Jerusalem palace. No building is named: the meeting place is a GUESS. TEXT: "all the congregation of Israel came" (12:3), so a crowd.
- The old men "stood before Solomon his father" (12:6). The friends "were grown up with him" (12:8). He was 41 (14:21): "young men" are his age, not boys.
- 12:8 **"But he forsook the counsel of the old men... and consulted with the young men"**: he drops the answer first, then asks again.
- 12:6 "How do ye advise that **I** may answer" / 12:9 "What counsel give ye that **we** may answer". Play it in the staging: he stands apart from the old men, sits among his friends.
- Ten tribes: 11:31, 11:35. He kept Judah (12:17, 12:20). He fled by chariot (12:18). The tents: 12:16.
- 12:15 says the cause was from the LORD. We do not explain his motive as a fact beyond what verses 8 and 13 show.
- Solomon's halls (for his father's memory and later kings): hall 100 x 50 x 30 cubits, cedar pillars and beams, windows in three rows (7:2-5); porch of judgment, cedar floor to floor (7:7); ivory throne overlaid with gold, six steps, round back, two lions by the arms, twelve on the steps (10:18-20).

## What archaeology adds
- Shechem = Tell Balata, in the pass between Mount Gerizim and Mount Ebal. Big old gates, wall and temple remains are much older (Bronze Age). A gap in occupation around the early Iron Age is reported, so the city's exact look in Rehoboam's day is NOT known: show old, patched walls, not a shining capital.
- Royal buildings of Israel and Judah: smooth squared stone (ashlar), volute (proto-Aeolic) capitals, stepped door and window frames, square roof beams. Dates of the earliest capitals are argued over.
- Clothing details still need a good source before final costumes.

## Sets
| Set | Used for | Owner |
|---|---|---|
| A. Shechem gathering place: old gate, wall, open ground, two mountains, tents | the people's request, the answer, the walk-out | Codex |
| B. Reception hall, built from pieces (pillar, capital, wall bay, beam, window, steps, throne) | the old men, the friends; later every king | Claude |
| C. Solomon's porch of judgment = B's pieces, bigger and richer | one shot: his father with the old men | Claude |
| D. Cafe, apartment, phone | today | exists |

## Cast (no two alike as black shadows)
Rehoboam (41, his father's rings, heavy, soft hands) | three old men: one tall and thin, one short and round, one bent with a staff | three friends: broad and loud, narrow and sly, a copycat who dresses like the king | the people's speaker, a worker | six crowd types (farmer, mother, stone cutter, old woman, youth, shepherd) | today: the man we have, two friends, the friend who says "Do it."

## Status (2026-12-24, night)
Done: shared materials, piece preview and checks, cast second pass (own resting faces, hair, veils over the shoulders), pillar, wall bay, beam, steps, lion throne, hall (plain, and Solomon's porch with `rich`).
Kerry's notes on the cast (2026-12-24): good: Rehoboam, tall, round, sly, mother, stone cutter (keep his build for Samson), old woman, youth, shepherd. Changed after the notes: loud friend, speaker, farmer (were variations of each other), copycat pushed further, own noses for tall / bent / shepherd, sandalled feet for everyone.
Done since: `kit/hold.js` (reach = a palm goes to a point, hold = a thing in the fist, tools that stand on the ground); hands on the armrests; scroll, cup, hoe, hammer, basket, waterskin; set_audit sees repeated pieces (InstancedMesh), both halls pass with 0 crossings; gate, wall and ground by Codex.
Done since: `kit/crowd.js` (a person baked into one mesh, about 66,000 triangles, plain clothes, no twins side by side; the five people nearest to the camera are full characters), first shots of the gathering at Shechem in `shechem_test.html` with Codex's `world/shechem.js`.
Done since: all 14 characters looked at from five sides with six expressions (`turnaround.html?cast=rehoboam&who=<name>`): the bald men had a roll like a sausage behind the head (now `bald: 'fringe'`, one wreath lying on the skull; Nathan has the same roll, change it at his next render), the copycat had broken beard pieces on his neck. My hall pieces checked for ends that poke out: clean.
Done since: a mouth for bearded men (Antigravity found that it was missing), stone platform, no twins near each other, sky and road in the scene, foreground of the answer shot.
**For Kerry:** Antigravity's proposals: P1 map as an opener for long videos (after a face, not first), P2 one style for covers (wait for round two), P3 cutting from a warm verse to a cold phone. upper teeth when bearded men speak: yes or no? (`production/rehoboam/mouths.jpg`)
Done since: all four hall shots pass the gate; `stillGate` in `shechem_test.html`; false brow alarms fixed in the gate; farmer's arm and the old woman's brows really were touching, fixed.
Done since: crowd saved to files, shoulders, youth's hair, most of the dots on cloth.
Done since: the hall is dressed with Codex's things (`hall_dressed.jpg`), all four shots pass.
Done since: Antigravity's FOUND_04 (framing, tray, foreground, wide shout); the holes and dots in the crowd's straw hats (two thin sheets melted into one).
Open, in order: two bright lines across the tall man's beard, and it falls in steps; at full shout thin points of the beard stick out beside the jaw of the king (`production/for_kerry/1_teeth.jpg`); the sly friend holds nothing; bright rim dots on the pillar capital in `old`; lamp stands hidden behind people in `wide`; the crowd rebuilds completely when one cast member changes (fingerprint per person instead of the whole cast file); source for the straw hat; script: Kerry has notes, wait.
