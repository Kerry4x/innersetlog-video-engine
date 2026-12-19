#!/bin/bash
# After a shot renders: encode its new frames to production/david/<SEC>/shots/shot_<k>.mp4 (1080x1920) and push it,
# so finished work survives a container reset (the PNG frames are gitignored).   save_shot.sh T 7
SEC=$1; K=$(printf %02d $2); D=production/david/$SEC; mkdir -p $D/shots; touch $D/shots/.done
ls $D/frames/f*.png 2>/dev/null | sort > /tmp/_all_$SEC; sort $D/shots/.done > /tmp/_done_$SEC
comm -23 /tmp/_all_$SEC /tmp/_done_$SEC > /tmp/_new_$SEC; [ -s /tmp/_new_$SEC ] || exit 0
sed "s#^#file '$PWD/#; s#\$#'\nduration 0.041667#" /tmp/_new_$SEC > /tmp/_list_$SEC
ffmpeg -v error -y -f concat -safe 0 -i /tmp/_list_$SEC -vf "scale=1080:1920:flags=lanczos,format=yuv420p" -r 24 -c:v libx264 -crf 18 -preset medium $D/shots/shot_$K.mp4 && cat /tmp/_new_$SEC >> $D/shots/.done
git add $D/shots $D/progress.txt $D/qc_*.json 2>/dev/null; git commit -qm "Render: $SEC shot $K

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013GAXtwsKFBdyo6PJf3aRe5" && for i in 1 2 3 4; do git push -q && break; sleep $((i*5)); done
