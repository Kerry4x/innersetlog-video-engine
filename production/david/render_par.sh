#!/bin/bash
# Render a section's shots in parallel into a fresh work folder; a shot replaces the old one only when every frame is there (resumable).
#   bash production/david/render_par.sh SECTION "page?query" JOBS shot shot ...     (%k in the query = the shot number)
cd "$(dirname "$0")/../.."; export SEC=$1 PAGE=$2 JOBS=$3; shift 3; export D=production/david/$SEC; mkdir -p $D/frames $D/shots $D/redo
one() { k=$1; K=$(printf %02d $k); W=$D/redo/$k; [ -f $W/DONE ] && { echo "skip $k"; return; }; mkdir -p $W
  ok=; for try in 1 2 3 4 5; do while [ $(awk '/MemAvailable/{print int($2/1048576)}' /proc/meminfo) -lt 5 ]; do sleep $((10 + RANDOM % 20)); done # wait for free memory: about 3 GB per job
    NOQC=1 RESUME=1 ONLY=$k timeout 7000 node look_tests/anim.js "${PAGE//%k/$k}" $W > $W/log.txt 2>&1 && { ok=1; break; }; sleep $((15 + RANDOM % 30)); done
  [ $ok ] || { echo "shot $k FAILED: $(grep -m1 BLANK $W/log.txt || tail -1 $W/log.txt)" | tee -a $D/progress.txt; return; }
  A=$(ls $W/frames | grep -o '[0-9]\+' | sort -n | head -1); B=$(ls $W/frames | grep -o '[0-9]\+' | sort -n | tail -1); A=$((10#$A)); B=$((10#$B)); N=$(ls $W/frames | wc -l)
  [ $N -eq $((B-A+1)) ] || { echo "shot $k INCOMPLETE: $N frames, $A-$B" | tee -a $D/progress.txt; return; }
  ffmpeg -v error -y -framerate 24 -start_number $A -i $W/frames/f%04d.png -frames:v $N -vf "scale=1080:1920:flags=lanczos,format=yuv420p" -c:v libx264 -crf 18 -preset medium $W/shot.mp4 || return
  DARK=$(ffmpeg -v error -i $W/shot.mp4 -vf "scale=36:64,signalstats,metadata=print:key=lavfi.signalstats.YMAX:file=-" -f null - | awk -F= '/YMAX/&&$2<40{n++}END{print n+0}'); [ $DARK -eq 0 ] || { echo "shot $k BLACK: $DARK frames" | tee -a $D/progress.txt; return; }
  ( flock 9; mv -f $W/frames/f*.png $D/frames/; mv -f $W/shot.mp4 $D/shots/shot_$K.mp4; touch $W/DONE; echo "shot $k: $N frames redone" | tee -a $D/progress.txt; git add -f $D/shots/shot_$K.mp4; git commit -qm "Render: $SEC shot $K

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013GAXtwsKFBdyo6PJf3aRe5" -- $D/shots/shot_$K.mp4; for i in 1 2 3; do git push -q && break; sleep 5; done ) 9> production/david/.lock; }
export -f one; printf "%s\n" "$@" | xargs -P $JOBS -I{} bash -c 'one {}'; echo "REDO DONE $SEC" | tee -a $D/progress.txt
