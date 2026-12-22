#!/bin/bash
# tools/gate_bg.sh K t1,t2,... : run the production gate on animated shot K in the background; output in scratchpad/gate/K (log: gK.log, ends with DONE)
SCR=/tmp/claude-0/s/121443400068/scratchpad; K=$1; T=$2; mkdir -p $SCR/gate/$K
setsid nohup bash -c "node look_tests/gate.mjs 'modern.html?anim=full&k=$K' --times $T --out $SCR/gate/$K > $SCR/g$K.log 2>&1; echo DONE >> $SCR/g$K.log" > /dev/null 2>&1 &
