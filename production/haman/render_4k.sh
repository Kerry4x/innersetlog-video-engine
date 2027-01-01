#!/bin/bash
# Final render, one lane: render_4k.sh OUTDIR shot shot ...   2160x3840. Settings: clips_4k.json (shot 7 = the gate take 7 to 10 in one go, 15 has 7 pictures more for the soft cut).
# OUTDIR/fN raw (deleted when good), kN cleaned jpg, okN = ready and checked. A shot is always made in one go: cloth remembers the picture before. Start the lane again after a crash: shots with okN are left alone
D=$1; shift; R=$(cd "$(dirname "$0")/../.." && pwd); J=$R/production/haman/clips_4k.json; mkdir -p $D; cd $R/look_tests
for n in "$@"; do [ -f $D/ok$n ] && continue; for try in 1 2; do rm -rf $D/f$n $D/k$n; q() { python3 -c "import json;j=json.load(open('$J'))['$n'];print($1)"; }; T0=$(date +%s)
  node tools/film_clip.mjs "$(q "j['page']")" $D/f$n "$(q "json.dumps(j['o'])")" 2 > $D/f$n.log 2>&1
  python3 tools/clean_dots.py $D/f$n $D/k$n > $D/k$n.log 2>&1; python3 tools/clean_dashes.py $D/k$n >> $D/k$n.log 2>&1
  if [ "$(ls $D/k$n 2>/dev/null | wc -l)" = "$(q "j['frames']")" ] && python3 $R/production/rehoboam/tools/frames_ok.py $D/k$n >> $D/k$n.log 2>&1; then echo "$(( $(date +%s) - T0 )) s" > $D/ok$n; rm -rf $D/f$n; break; fi; echo "shot $n not good, try $try" >> $D/trouble.log; done; done; echo done >> $D/lanes.log
