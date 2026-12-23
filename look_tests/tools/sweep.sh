#!/bin/bash
# tools/sweep.sh : ss=2 frames at the start / middle / end of every modern shot -> $WORK/<k>/*.png and the contact sheet production/david/modern_anim_sheet.jpg
cd "$(dirname "$0")/../.."; WORK=${WORK:-sweep_work}; mkdir -p $WORK
printf '%s\n' "34 52.45,53.12,53.79" "35 53.83,54.54,55.25" "36 55.3,56.1,56.9" "37 56.96,58.0,59.2" "38 59.3,59.9,60.45" "39 60.5,61.5,62.5" "40 62.55,63.5,64.45" "41 64.52,65.6,66.62" "42 66.68,67.75,68.82" \
 "43 68.88,69.75,70.62" "44 70.68,71.12,71.58" "45 71.65,72.25,72.9" "46 72.96,73.55,75.04" "47 75.1,75.7,76.35" "48 76.4,77.1,78.06" "54 86.2,86.9,87.6" "55 87.66,88.5,89.64" > $WORK/times.txt
[ -n "$1" ] && grep -E "^($(echo "$@" | tr ' ' '|')) " $WORK/times.txt > $WORK/run.txt || cp $WORK/times.txt $WORK/run.txt
WORK=$WORK xargs -P 4 -n 2 bash -c 'n=$(ls $WORK/$0/t*.png 2>/dev/null | wc -l); [ $n -ge 3 ] && { echo "done $0"; exit 0; }; node look_tests/tools/peek_frames.mjs "modern.html?anim=full&k=$0" $WORK/$0 $1 --ss 2 > $WORK/log_$0.txt 2>&1; echo "done $0"' < $WORK/run.txt
FILES=$(while read k t; do for x in ${t//,/ }; do printf "$WORK/$k/t%.2f.png " $x; done; done < $WORK/times.txt)
look_tests/tools/sheet.sh production/david/modern_anim_sheet.jpg 270 6 $FILES
