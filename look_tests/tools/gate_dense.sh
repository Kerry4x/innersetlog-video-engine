#!/bin/bash
# tools/gate_dense.sh [shots...] : the gate on every 1/6 s of each animated shot (catches mid-transition poses and G8 flicker). Output in $OUT/<k>.
cd "$(dirname "$0")/../.."; OUT=${OUT:-gate_dense}; mkdir -p $OUT
SHOTS=${@:-34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 54 55}
for k in $SHOTS; do echo $k; done | OUT=$OUT xargs -P 4 -n 1 bash -c 'mkdir -p $OUT/$0; node look_tests/gate.mjs "modern.html?anim=full&k=$0" --fps 6 --no-crops --out $OUT/$0 > $OUT/g$0.log 2>&1; echo "done $0"'
