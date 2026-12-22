#!/bin/bash
# tools/gate_all.sh [shots...] : run the production gate on the animated modern shots, 4 at a time. Times cover start / mid / end and the acting beats.
# Output: $OUT/<k>/gate_report.json + evidence.jpg (OUT defaults to ./gate_out), log $OUT/g<k>.log
cd "$(dirname "$0")/../.."; OUT=${OUT:-gate_out}; mkdir -p $OUT
declare -A T=( [34]=52.44,52.94,53.2,53.45,53.79 [35]=53.82,54.08,54.55,54.9,55.25 [36]=55.3,56.0,56.62,56.9 [37]=56.94,57.5,57.9,58.3,58.7,59.2
 [38]=59.29,59.62,59.95,60.28,60.45 [39]=60.5,60.7,61.0,61.5,61.95,62.45 [40]=62.54,63.05,63.55,64.05,64.45 [41]=64.5,64.75,65.25,65.75,66.2,66.6
 [42]=66.67,67.0,67.4,67.62,68.0,68.4,68.83 [43]=68.86,69.2,69.55,69.9,70.3,70.62 [44]=70.66,70.83,71.2,71.58 [45]=71.62,71.8,72.0,72.2,72.4,72.9
 [46]=72.96,73.25,73.5,74.05,74.7,75.04 [47]=75.08,75.35,75.62,75.9,76.33 [48]=76.38,76.71,77.1,77.3,77.55,78.05 [54]=86.18,86.4,86.62,86.96,87.3,87.6
 [55]=87.64,87.85,88.0,88.35,88.55,88.9,89.2,89.62 )
SHOTS=${@:-34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 54 55}
for k in $SHOTS; do echo "$k ${T[$k]}"; done | OUT=$OUT xargs -P 4 -n 2 bash -c 'mkdir -p $OUT/$0; node look_tests/gate.mjs "modern.html?anim=full&k=$0" --times $1 --out $OUT/$0 > $OUT/g$0.log 2>&1; echo "done $0"'
