#!/usr/bin/env python3
"""Remove render dots from the frames of ONE shot: tiny bright specks that are there for one or two frames only (L115, L124).
A speck goes only if it is (a) clearly brighter than its surroundings, (b) missing in the neighbouring frames (two before, two after; one of them may still have it), (c) at most a few pixels big. Glints, pins and patterns stay: they last.
  python3 clean_dots.py IN_DIR OUT_DIR   (prints how many specks per frame)"""
import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); L = sorted(glob.glob(src + '/*.png'))
KEEP = {}  # only the frames that are needed right now: a whole shot in 4K does not fit into memory
def get(j):
    if j not in KEEP: a = np.asarray(Image.open(L[j]).convert('RGB')).astype(np.int16); KEEP[j] = (a, a.sum(2, dtype=np.int16))
    return KEEP[j]
W = Image.open(L[0]).width; big = max(6, round(14 * (W / 540) ** 2)); reach = max(3, round(3 * W / 540) | 1); total = []  # reach: what moves, moves further in a bigger picture
for i in range(len(L)):
    for j in [j for j in KEEP if j < i - 2]: del KEEP[j]
    a, Gi = get(i)
    med = np.asarray(Image.fromarray(a.astype('uint8')).filter(ImageFilter.MedianFilter(5))).astype(np.int16)
    m = Gi - med.sum(2) > 54
    near = [j for j in (i - 2, i - 1, i + 1, i + 2) if 0 <= j < len(L)]; gone = sum((Gi - nd.maximum_filter(get(j)[1], size=reach) > 45).astype(int) for j in near)
    m &= gone >= len(near) - 1 # missing in all neighbouring frames but one at most
    lab, n = nd.label(m, structure=np.ones((3, 3)))
    if n:
        size = nd.sum(m, lab, range(1, n + 1)); m = np.isin(lab, 1 + np.flatnonzero(size <= big)); n = int((size <= big).sum())
        g = nd.binary_dilation(m, iterations=1); a = a.copy(); a[g] = med[g]
    total.append(n); Image.fromarray(a.astype('uint8')).save(os.path.join(out, os.path.basename(L[i])))
print(os.path.basename(src), len(L), 'frames, specks removed:', total)
