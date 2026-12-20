#!/bin/bash
# Render every throne-room shot of the David short at full quality, one shot per run (resumable).
cd "$(dirname "$0")/../.."
for k in $(seq 1 28); do  # shot 0 (interior establishing) is replaced by the palace exterior (render_X.sh)
  RESUME=1 ONLY=$k timeout 7000 node look_tests/anim.js "throne.html?anim=full" production/david/T > production/david/T/log_$k.txt 2>&1
  echo "shot $k: $(tail -1 production/david/T/log_$k.txt)" >> production/david/T/progress.txt
  bash production/david/save_shot.sh T $k
done
echo ALL DONE >> production/david/T/progress.txt
