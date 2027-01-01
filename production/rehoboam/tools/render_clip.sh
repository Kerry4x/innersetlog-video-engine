#!/bin/bash
# one shot as a clean clip: render_clip.sh SHOT OUTDIR [scale 0.5]   settings: production/rehoboam/clips.json   -> OUTDIR/fN (raw), OUTDIR/kN (specks removed). Whole shot in one go: cloth remembers the frame before
n=$1; D=$2; cd "$(dirname "$0")/../../../look_tests" || exit 1; J=../production/rehoboam/clips.json; rm -rf $D/f$n $D/k$n; mkdir -p $D
node tools/film_clip.mjs "$(python3 -c "import json;print(json.load(open('$J'))['$n']['page'])")" $D/f$n "$(python3 -c "import json;print(json.dumps(json.load(open('$J'))['$n']['o']))")" ${3:-0.5} > $D/f$n.log 2>&1
python3 tools/clean_dots.py $D/f$n $D/k$n > $D/k$n.log 2>&1
python3 tools/clean_dashes.py $D/k$n >> $D/k$n.log 2>&1   # one-pixel dashes of the software renderer
