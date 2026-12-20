#!/bin/bash
# Render the palace exterior opener (shot 1, 0-2 s) at full quality and save it as an MP4.
cd "$(dirname "$0")/../.."
mkdir -p production/david/X
node look_tests/render_page.js "palace.html?ss=2" production/david/X/frames 24 0 > production/david/X/log.txt 2>&1
echo "palace: $(tail -1 production/david/X/log.txt)" >> production/david/X/progress.txt
bash production/david/save_shot.sh X 0
echo ALL DONE >> production/david/X/progress.txt
