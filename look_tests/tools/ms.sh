#!/bin/bash
# tools/ms.sh K t1,t2,... [cols] [W]: contact sheet from the frames already rendered by pk.sh
SCR=/tmp/claude-0/s/121443400068/scratchpad; K=$1; T=$2; COLS=${3:-6}; W=${4:-360}; D=$SCR/p$K
FILES=$(for t in ${T//,/ }; do printf "$D/t%.2f.png " $t; done); look_tests/tools/sheet.sh $D/sheet.jpg $W $COLS $FILES
