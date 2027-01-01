#!/usr/bin/env python3
"""Finished frames of a shot: none black, none stuck. When memory runs out the browser can lose its graphics and go on writing black pictures or the last one again, and still say "clip done".
  python3 frames_ok.py DIR...   (kN folders)   exit 1 if a shot is bad"""
import sys, glob, os, hashlib; import numpy as np; from PIL import Image
bad = 0
for d in sys.argv[1:]:
    P = sorted(glob.glob(d + '/*.jpg') + glob.glob(d + '/*.png')); out = []; last = None
    for f in P:
        h = hashlib.md5(open(f, 'rb').read()).hexdigest(); im = Image.open(f); im.draft('RGB', (270, 480)); a = np.asarray(im.convert('L').resize((90, 160)))
        if a.mean() < 6 or a.std() < 3: out.append('black ' + os.path.basename(f))
        if h == last: out.append('stuck ' + os.path.basename(f))
        last = h
    print(os.path.basename(d.rstrip('/')), len(P), 'frames', out[:6] or 'ok'); bad += bool(out) or not P
sys.exit(bool(bad))
