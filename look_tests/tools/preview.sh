#!/bin/bash
# tools/preview.sh [shots...] : low-res preview of the modern section (12 fps, 540x960) via anim.js (same POSE / RANGES / ONLY path as the full render), muxed with the voiceover.
# Frames go to $WORK (default ./preview_work); output production/david/previews/modern_preview.mp4
cd "$(dirname "$0")/../.."; WORK=${WORK:-preview_work}; mkdir -p $WORK production/david/previews
SHOTS=${@:-34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 54 55}
for k in $SHOTS; do echo $k; done | WORK=$WORK xargs -P 4 -n 1 bash -c 'ONLY=$0 node look_tests/anim.js "modern.html?anim=full&k=$0&ss=1&rs=0.5" $WORK/$0 12 > $WORK/log_$0.txt 2>&1; echo "done $0"'
mkdir -p $WORK/all; cp $WORK/[0-9]*/frames/f*.png $WORK/all/
ls $WORK/all/f*.png | sort | awk -v d="$(cd $WORK/all && pwd)" '{n=split($0,a,"/"); print "file \x27" d "/" a[n] "\x27\nduration 0.0833333"}' > $WORK/list.txt
# voiceover: the two stretches of the modern section (52.44-78.10 and 86.18-89.68), joined like the pictures
ffmpeg -v error -y -f concat -safe 0 -i $WORK/list.txt -i assets/voice/david_vo.mp3 -filter_complex "[1:a]atrim=52.44:78.10,asetpts=PTS-STARTPTS[a0];[1:a]atrim=86.18:89.68,asetpts=PTS-STARTPTS[a1];[a0][a1]concat=n=2:v=0:a=1[a];[0:v]fps=12,scale=540:960,format=yuv420p[v]" -map "[v]" -map "[a]" -c:v libx264 -crf 21 -c:a aac -b:a 128k -shortest production/david/previews/modern_preview.mp4
