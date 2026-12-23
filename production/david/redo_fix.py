#!/usr/bin/env python3
"""Seed redo folders so only some frames of finished shots render again:  redo_fix.py SECTION lists.json [full shots...]
lists.json = {shot: [frames to redo]} from eye_frames.mjs. The other frames are copied in, anim.js (RESUME) renders the missing ones, render_par.sh checks and swaps the shot."""
import json, os, shutil, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sec, lst, full = sys.argv[1], json.load(open(sys.argv[2])), set(sys.argv[3:]); D = f'production/david/{sec}'; todo = []
for k, r in json.load(open(sys.argv[2] + '.ranges')).items():
    a, b = r; bad = set(range(a, b + 1)) if k in full else set(lst.get(k, []))
    if not bad: continue
    W = f'{D}/redo/{k}'; shutil.rmtree(W, ignore_errors=True); os.makedirs(W + '/frames'); n = 0
    for i in range(a, b + 1):
        if i not in bad: shutil.copyfile(f'{D}/frames/f{i:04d}.png', f'{W}/frames/f{i:04d}.png'); n += 1
    todo.append(k); print(f'shot {k}: {len(bad)} of {b - a + 1} frames', file=sys.stderr)
print(' '.join(todo))
