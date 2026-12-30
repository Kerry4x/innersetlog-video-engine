# Final render in 4K (DONE, 30 December, 20:24 UTC)
Both files are in `production/rehoboam/posting/` (not in git, too big): `REHOBOAM_YOUTUBE_4K_V2.mp4` (2160x3840, 271 MB) and `REHOBOAM_TIKTOK_INSTAGRAM_FACEBOOK_V2.mp4` (1080x1920, 115 MB). 2240 pictures, 93.3 s, -14.4 LUFS, all shots checked by eye and by `frames_ok.py`. Next time: about 14 hours with one crowd shot at a time.


- One shot: `production/rehoboam/tools/render_clip.sh SHOT OUTDIR 2` (2160x3840). Lanes: `<scratchpad>/hq/lane.sh ID shots...` writes `hq/kN/*.jpg` (quality 97, 4:4:4), `hq/okN` when a shot is ready, `hq/lockN` while it runs. After a crash: remove the lockN of shots without okN whose pid is dead, start the lane again.
- Only ONE crowd shot (6 7 8 9 10 24 25 26 27 28 29 30) at a time, next to two others: with two, memory ran out twice. `hq/tail.sh` makes the missing crowd shots one after the other.
- A tracked background watcher must always run, else the machine sleeps and the renders die.
- Look at every shot when it is ready (first, middle, last frame, enlarged): the same picture as the approved round 2, only sharper. Shot 10 carries the username cut into the step.
- Outro: `outro.html?word=SUBSCRIBE|FOLLOW` with ss 2, frames 0 to 57 (2.4 s), after shot 45. Text approved by Kerry: line 97, light brown.
- Then: `join.py hq 1-45`, `OUTRO=2.4 finish/sound.py`, `SCALE=2 CRF=15 finish.py` for YouTube (4K, SUBSCRIBE), 1080 for TikTok, Instagram, Facebook (FOLLOW).
- Then the posting pack (library/POSTING_PLAYBOOK.md).
- **Before a shot counts as good:** `python3 production/rehoboam/tools/frames_ok.py hq/kN` (no black, no stuck frames: when memory runs out the browser goes on writing black pictures and still says done). No test pages while three lanes run.
- Last step: `OUTRO_DIR=<outro frames SUBSCRIBE> SCALE=2 CRF=15 python3 production/rehoboam/finish/finish.py hq/full 0 2240 OUT.mp4 SOUND.wav` (2182 frames + 58 of the outro; SOUND made with OUTRO=2.4). Cover: `posting/make_cover.py` (done, from shot 4).
