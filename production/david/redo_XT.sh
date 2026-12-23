#!/bin/bash
# Palace opener and every throne shot again, after the prop audit and the new walk (resumable).
cd "$(dirname "$0")/../.."; W=production/david/X/redo
if [ ! -f $W/DONE ]; then mkdir -p $W; node look_tests/render_page.js "palace.html?ss=2" $W/frames 24 0 > $W/log.txt 2>&1
  [ $(ls $W/frames/f*.png | wc -l) -eq 48 ] && mv -f $W/frames/f*.png production/david/X/frames/ && bash production/david/save_shot.sh X 0 && touch $W/DONE; fi &
bash production/david/render_par.sh T "throne.html?anim=full" 3 1 2 $(seq 3 28); wait; echo XT DONE
