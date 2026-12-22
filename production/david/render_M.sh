#!/bin/bash
# Render the 17 modern shots of the David short at full quality (ss=2), one shot per run (resumable).
# Each shot is its own page load (modern.html builds only that shot's set); frame numbers are global (round(t*24)).
cd "$(dirname "$0")/../.."
mkdir -p production/david/M
for k in ${@:-34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 54 55}; do
  RESUME=1 ONLY=$k timeout 7000 node look_tests/anim.js "modern.html?anim=full&k=$k" production/david/M > production/david/M/log_$k.txt 2>&1
  echo "shot $k: $(tail -1 production/david/M/log_$k.txt)" >> production/david/M/progress.txt
  bash production/david/save_shot.sh M $k
done
echo ALL DONE >> production/david/M/progress.txt
