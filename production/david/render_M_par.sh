#!/bin/bash
# Render modern shots in parallel (4 at a time), each in its own folder, then collect and save each finished shot (resumable: finished shots are skipped).
#   bash production/david/render_M_par.sh [shots...]
cd "$(dirname "$0")/../.."; mkdir -p production/david/M/frames production/david/M/shots production/david/M/work
one() { k=$1; D=production/david/M; K=$(printf %02d $k); [ -f $D/shots/shot_$K.mp4 ] && { echo "skip $k"; return; }; W=$D/work/$k; mkdir -p $W
  for try in 1 2 3; do NOQC=1 RESUME=1 ONLY=$k timeout 7000 node look_tests/anim.js "modern.html?anim=full&k=$k" $W > $D/log_$k.txt 2>&1 && break; done
  read A B < <(node -e "const s=require('fs').readFileSync('look_tests/modern.html','utf8'),m=s.match(new RegExp('\\\\b$k: \\\\[[^,]+, [^,]+, ([0-9.]+), ([0-9.]+)'));let a=+m[1],b=+m[2],o=[];for(let i=0;i<2500;i++)if(i/24>=a&&i/24<b)o.push(i);console.log(o[0],o[o.length-1])")
  N=$(ls $W/frames/f*.png 2>/dev/null | wc -l); [ $N -eq $((B-A+1)) ] || { echo "shot $k INCOMPLETE $N of $((B-A+1))" | tee -a $D/progress.txt; return; }
  ( flock 9; mv $W/frames/f*.png $D/frames/; ffmpeg -v error -y -framerate 24 -start_number $A -i $D/frames/f%04d.png -frames:v $((B-A+1)) -vf "scale=1080:1920:flags=lanczos,format=yuv420p" -c:v libx264 -crf 18 -preset medium $D/shots/shot_$K.mp4
    echo "shot $k: $N frames, $(tail -1 $D/log_$k.txt)" | tee -a $D/progress.txt; git add -f $D/shots/shot_$K.mp4; git commit -qm "Render: M shot $K

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013GAXtwsKFBdyo6PJf3aRe5"; for i in 1 2 3; do git push -q && break; sleep 5; done ) 9> $D/.lock; }
export -f one; printf "%s\n" ${@:-34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 54 55} | xargs -P 4 -I{} bash -c 'one {}'; echo ALL DONE | tee -a production/david/M/progress.txt
