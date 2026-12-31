# While building: every shot goes through this BEFORE the next one is started
Kerry, 31 December: "Make sure you look for things as you build ... Last video we had to address a lot of things and spot them." Every line is something that already went wrong once (number = lesson). A shot counts as built only when all lines are ticked in the table below.

**A. Measured** (a tool says it)
1. Nothing goes through anything: hands and own body, sleeves and table, feet and ground, people and people, robes and seats: `gate.mjs "<page>?shot=N"`, `set_audit.mjs`, `arm_check` (L57, L120, L158, L173)
2. A resting hand touches (gap under 4 mm), a holding hand closes round the thing (L126, L142, L169)
3. No open ends, no holes in sleeves (L66, L186); no black or stuck pictures

**B. Looked at, enlarged, from the film camera** (4K crop, not the small picture)
4. Every face: eyes look at the right thing; sad is not angry; nothing swells under the eyes; beard and hair end cleanly, also from the side and behind (L117, L130, L174)
5. Every head shape and headwear sits: no hair through a cap, no gap at the neck, the whole cap in the picture (L116, L118)
6. Every arm fits its body, every hand looks like a hand from THIS angle; a pointing finger points (L186)
7. Every hem: covers the ankle, no foot through the cloth, feet stand on something (L179, L180)
8. Every opening shows a world behind it (L129, L186). Stone is hard, nothing is one flat colour (L135)
9. Shadow edges, rings, squares, specks: at ss 2 (L139, L181, L182)

**C. As a viewer**
10. Everybody in the picture knows something and reacts, nobody stares into nothing, nobody waits in a pose for the next word (L131, L134, the friend in orange)
11. A thing that matters is recognised in one second (L133). One reason why this shot is here
12. Same person, clothes, light, side of the room as in the shot before; the leader is where he was (L156, L164). Not the same room as in another film

**D. In motion** (first a small clip, whole shot)
13. First and last picture already move; nothing travels after a cut (L162, L172)
14. Hips calm, robe hangs like a bell, hair and cloak follow late and settle (L175, L179, L185)
15. No jump between two pictures (largest step measured), hands stay on what they touch (L141, L171)

| shot | A | B | C | D | open |
|---|---|---|---|---|---|
| 14-19 house | 18 found: hands 15 cm off the knee, round guest's hand 1.5 cm in his belly; both fixed, second run below | found and fixed: finger, belt sinking into the lap, pupils hidden, wires on the old man's forehead; room now its own (glazed band) | reactions stand | - | 17: the tiny man in the wine; motion |
| 1, 3, 7 palace door | not run yet | found and fixed: palm shadow on his face, light through the joints, blue "blackboard" | gold light, same street as the gate | - | measured check; 7: he should walk |
| 8-12 gate | not run yet (`?gate=N` is prepared) | found and fixed: Mordecai hidden by the front man, too stern, camera inside a person | he alone stays upright | - | 11: top of the cap was cut, camera raised to 1.16, look again; measured check |
| 13, 20, 21, 22, 31 | not run yet | found and fixed: collar through the beard, evening too red, no inside in the cap, black ground | Mordecai small behind him all the way; the empty seat | - | measured check; 22: look at his new, peaceful face |
| all 31 | house 14, 16, 18 pass; gate: feet and bench fixed, second run open; rest not run | storyboard `production/for_kerry/134_haman_storyboard_1..4.jpg`, waiting for Kerry | - | - | 7: the crowd is missing at the gate; 4: round shadow on his robe; 17: wine still very red; 8: he should come in; then motion |
| motion 1, 7, 13 | gate 1230, 6130, 9100, 12050, 28 pass (bowed faces are dark on purpose); 29, 30: 1 to 2 cm into pillow and blanket | hard hand shadow on the robe softened | - | steps from the distance covered, no jumps | look at the clips again |

**Kerry, 31 December, on the walking clip: "How does he go from walking toward the little gate to away from it?"** The clip left out shots 8 to 12, but the turn is not shown in the film either. Proposal (waiting for Kerry): 13 begins with him turning his back on Mordecai, then he walks. Lesson: never glue shots from different places in the film together without saying so; show them in film order with the voice.
| motion 24-30, 14, 16 | - | found and fixed: camera stood still after 1.4 s (`dur` = length of the shot), her face at the start of 25, wide eyes in 30 | - | no jumps | tiny dark dots on the cafe table in 24: look in full size; 8: he comes nearer before anybody bows (needs its own view) |

All shots with page, view, length and talking times: `clips.json`.
| whole film small, 33 shots (31 December, sent to Kerry) | OPEN: measured checks of place=palace, place=seated and night 31 since the new stage | every shot looked at in 8 pictures; no black pictures, no jumps | map kept | 23 stood still for its last 0.3 s: fixed in the code, not yet in the small film | Kerry's approval, then checks, then 4K; music, effects, captions, outro |

**31 December, afternoon.** Sound (`finish/sound.py`, VOICE=path), captions (`finish/words.py`) and `finish/finish.py` made and tested small: music 12.6 dB under the voice, -14.3 LUFS. Measured checks of the new stage: palace 9150, 11050, 12100, 21080, 3250, 14200 pass; bed 32 passes, 31 only the sleeve in the soft pillow; seated crowd failed (feet in the air, hands in bellies), fixed, second run open. Then render small again: 7, 8, 31, 32. Outro still shows Rehoboam's hall behind the scroll: give it the gate with the empty bench.

**ON HOLD (31 December): Kerry wants to think first ("You can hold off until I get my thoughts on things").** Hourly check is off. Nothing renders. Open when it goes on: Kerry's notes; third check of the seated crowd (`place=seated&gate=18100`); small shots 7, 8, 31, 32 again (render_small.py goes on where it stopped); outro with `bg=outro_bg_haman`; then 4K after approval.
