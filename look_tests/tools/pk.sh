#!/bin/bash
# tools/pk.sh K t1,t2,... [rs] [cols] : preview frames of animated shot K, then a contact sheet at $SCR/p$K/sheet.jpg
SCR=/tmp/claude-0/s/121443400068/scratchpad; K=$1; T=$2; RS=${3:-0.35}; COLS=${4:-6}; D=$SCR/p$K; rm -rf $D; mkdir -p $D
node look_tests/tools/peek_frames.mjs "modern.html?anim=full&k=$K${EXTRA}" $D $T --rs $RS > $D.log 2>&1
FILES=$(for t in ${T//,/ }; do printf "$D/t%.2f.png " $t; done)
look_tests/tools/sheet.sh $D/sheet.jpg $((2160/COLS)) $COLS $FILES; echo "K=$K done" >> $D.log
