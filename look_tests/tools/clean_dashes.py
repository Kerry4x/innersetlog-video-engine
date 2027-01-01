#!/usr/bin/env python3
# One pixel high dashes in the finished frames (a row artifact of the software renderer: short light or dark strokes, often a dotted line, on hair, table, neck; L172).
# clean_dashes.py DIR [mark]: a pixel run of at most 7 that differs strongly from the pixels above AND below, which agree with each other, takes their mean. Works in place. 'mark' only counts and paints them pink in DIR/../dash_check.png
import sys, glob, numpy as np
from PIL import Image
D = sys.argv[1]; mark = len(sys.argv) > 2; T = 34; total = 0; shown = None
def box(a, ry, rx):  # mean over a window, edges repeated
    b = np.pad(a, ((ry + 1, ry), (rx + 1, rx)), mode='edge').cumsum(0).cumsum(1); h, w = a.shape; H, W = 2 * ry + 1, 2 * rx + 1
    return (b[H:H + h, W:W + w] - b[:h, W:W + w] - b[H:H + h, :w] + b[:h, :w]) / (H * W)
def runs(m, longest):  # keep only horizontal runs of at most `longest` pixels
    h, w = m.shape; p = np.zeros((h, w + 2), bool); p[:, 1:-1] = m; d = np.diff(p.astype(np.int8), axis=1); ys, a = np.where(d == 1); _, b = np.where(d == -1); out = np.zeros_like(m)
    for y, i, j in zip(ys, a, b):
        if j - i <= longest: out[y, i:j] = True
    return out
for f in sorted(glob.glob(D + '/*.png')):
    im = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); c = im[2:-2]; up, dn, up2, dn2 = im[1:-3], im[3:-1], im[:-4], im[4:]
    calm = (np.abs(up - dn).max(2) < 14) & (np.abs(up2 - dn2).max(2) < 18) & (np.abs(up - up2).max(2) < 12); dev = c - (up + dn) / 2
    g = np.asarray(Image.open(f).convert('L')).astype(np.float64); base = g.copy(); cand = np.zeros(g.shape, bool); cand[2:-2] = calm & (np.abs(dev).max(2) > T); base[1:-1][cand[1:-1]] = ((g[:-2] + g[2:]) / 2)[cand[1:-1]]
    quiet = np.sqrt(np.maximum(0, box(base * base, 4, 6) - box(base, 4, 6) ** 2)) < 5.5  # the surface around it is calm: no grain, no knit, no tiles, no letters
    m = runs(cand[2:-2] & quiet[2:-2], 7); n = int(m.sum()); total += n
    if n:
        if mark:
            if shown is None or n > shown[0]: q = im.copy(); q[2:-2][m] = [255, 0, 200]; shown = (n, q, f)
        else: o = im.copy(); o[2:-2][m] = ((up + dn) / 2)[m]; Image.fromarray(o.round().astype(np.uint8)).save(f)
print(D, 'dash pixels', total)
if mark and shown: Image.fromarray(shown[1].astype(np.uint8)).save(D.rstrip('/') + '_dash.png'); print('worst', shown[2], shown[0])
