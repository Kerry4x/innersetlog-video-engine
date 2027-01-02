# Haman: final render in 4K (Kerry, 2 January: "You can.") RUNNING
- NOW (2 January 02:42): lanes `25 11 24 33 7`, `32 31 30`, `5 6 26 27 28 29`. Never give one shot to two lanes: they delete each other.
- Shots: `production/haman/render_4k.sh <scratchpad>/h4 shots...` (see its head). Three lanes:
  A `7 2 25 11 24 33` · B `20 21 4 22 23 1 13 3 12` · C `15 16 14 17 18 19 5 6 26 27 28 29 30 31 32`. `h4/okN` = ready and checked (right number, none black, none stuck). After a crash start the same lane again. `h4/trouble.log` = shots that failed.
- `h4/kN` are PNG; `<scratchpad>/shrink.py` turns finished shots into JPG (quality 97), or the disk fills up. Keep it running.
- No test pages while the lanes run. A tracked background watcher must always run, or the machine sleeps.
- Look at every ready shot enlarged (first, middle, last picture): pupils, hands, feet, edges, hats.
- `assemble_4k.py <scratchpad>/h4 <scratchpad>/full4` does the splitting, the soft cut and the numbering; `make_srt.py` writes the subtitles (done).
- DONE 2 January 02:40: background; frames in `o4_SUBSCRIBE`, `o4_FOLLOW` (out4.sh). Outro: new `look_tests/brand/outro_bg_haman.jpg` from the last picture of the new 33 (blurred like the old one), then `outro.html?word=SUBSCRIBE|FOLLOW&bg=outro_bg_haman` with ss 2, 58 pictures.
- Finish: `SCALE=2 CRF=15 OUTRO_DIR=... finish.py FRAMES 0 2127 OUT.mp4 haman_mix3.wav` (YouTube, 4K, SUBSCRIBE); 1080 with FOLLOW for the others. Sound: voice v3, OUTRO=2.4.
- Then: cover from the new shot 16, `captions.srt`, POSTING.md, send to Kerry.
- Checked by eye in 4K: 1 to 4, 11 to 25, 33 good (not yet 5, 6, 26 to 32). 7 (gate take) is made AGAIN without the shadow stripes on his robe (`again7.sh` starts it after lane A; first version in `h4/old7` as a reserve).
- **DECIDED (Kerry on 183: "It works."): without "And we still do the same thing."** `CUT=67.667,69.667` for sound.py, `SHORT=1` for finish.py, last picture 2079 instead of 2127 (2021 + 58 of the outro, 86.6 s), captions.srt 2 s earlier from there on. All frames of shot 26 are rendered anyway, so the sentence can come back.
- **Surface of the gate (Kerry on 185, 2 January 03:22):** "The floor is good but the wall and benches are way too much ... Having like a bunch of cracks and holes is overdoing it ... combine the computed and image method? ... The image method floor is locked in." -> `&grit=3`: floor = photo (LOCKED), wall and benches = `calm` (soft unevenness of the photo, very fine grain, no cracks, no pores; `&calm=` strength). 186 sent, waiting for yes. Then: add `&grit=3` to the pages of 2, 7, 11, 13, 21, 24, 25, 33 in clips_4k.json, render these again, new outro background from the new 33 and both outros again. Flicker check: clip `fk`.
