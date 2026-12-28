#!/usr/bin/env python3
"""Remove render dots from the frames of ONE shot: tiny bright specks that are there for one or two frames only (L115, L124).
A speck goes only if it is (a) clearly brighter than its surroundings, (b) missing in the neighbouring frames (two before, two after; one of them may still have it), (c) at most a few pixels big. Glints, pins and patterns stay: they last.
  python3 clean_dots.py IN_DIR OUT_DIR   (prints how many specks per frame)"""
import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); L = sorted(glob.glob(src + '/*.png'))
A = [np.asarray(Image.open(f).convert('RGB')).astype(np.int16) for f in L]
G = [a.sum(2) for a in A]; big = max(6, round(14 * (A[0].shape[1] / 540) ** 2)); total = []
for i, a in enumerate(A):
    med = np.asarray(Image.fromarray(a.astype('uint8')).filter(ImageFilter.MedianFilter(5))).astype(np.int16)
    m = G[i] - med.sum(2) > 54
    near = [j for j in (i - 2, i - 1, i + 1, i + 2) if 0 <= j < len(A)]; gone = sum((G[i] - nd.maximum_filter(G[j], size=3) > 45).astype(int) for j in near)
    m &= gone >= len(near) - 1 # missing in all neighbouring frames but one at most
    lab, n = nd.label(m, structure=np.ones((3, 3)))
    if n:
        size = nd.sum(m, lab, range(1, n + 1)); m = np.isin(lab, 1 + np.flatnonzero(size <= big)); n = int((size <= big).sum())
        g = nd.binary_dilation(m, iterations=1); a = a.copy(); a[g] = med[g]
    total.append(n); Image.fromarray(a.astype('uint8')).save(os.path.join(out, os.path.basename(L[i])))
print(os.path.basename(src), len(L), 'frames, specks removed:', total)
