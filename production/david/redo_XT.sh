#!/bin/bash
# Palace opener, every throne shot, then the changed modern shots (resumable: run again to continue).
cd "$(dirname "$0")/../.."; W=production/david/X/redo
if [ ! -f $W/DONE ]; then mkdir -p $W; node look_tests/render_page.js "palace.html?ss=2" $W/frames 24 0 > $W/log.txt 2>&1
  [ $(find $W/frames -name 'f*.png' -size +2000k | wc -l) -eq 48 ] && mv -f $W/frames/f*.png production/david/X/frames/ && bash production/david/save_shot.sh X 0 && touch $W/DONE && echo "palace done"; fi &
bash production/david/render_par.sh T "throne.html?anim=full" 3 $(seq 1 28); wait
bash production/david/render_par.sh M "modern.html?anim=full&k=%k" 4 34 37 38 39 40 41 43 44 45 46 47 48 54 55; echo REDO ALL DONE
