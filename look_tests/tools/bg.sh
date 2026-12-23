#!/bin/bash
# tools/bg.sh K t1,t2,.. [rs]  : render preview frames for shot K in the background (log: scratchpad/pK.log, ends with DONE)
SCR=/tmp/claude-0/s/121443400068/scratchpad; K=$1; T=$2; RS=${3:-0.4}; mkdir -p $SCR/p$K
setsid nohup bash -c "node look_tests/tools/peek_frames.mjs 'modern.html?anim=full&k=$K$EXTRA' $SCR/p$K $T --rs $RS > $SCR/p$K.log 2>&1; echo DONE >> $SCR/p$K.log" > /dev/null 2>&1 &
