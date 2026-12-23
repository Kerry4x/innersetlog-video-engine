#!/usr/bin/env python3
"""Picture finish of the David short: camera hits, paper page-turns, captions.   finish.py FROM TO OUT.mp4   (frame range, no sound)"""
import sys, os, glob, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../../..'); sys.path[:0] = [ROOT + '/post', HERE]; os.chdir(ROOT)
from PIL import Image; import numpy as np, vfx; from captions import Captions; from words import WORDS, KEEP, Y
FR = {int(os.path.basename(f)[1:5]): f for d in 'XTPM' for f in glob.glob(f'production/david/{d}/frames/f*.png')}; A, B, OUT = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
CAP = Captions(WORDS, Y, KEEP); WIPES = [vfx.Wipe(t, seed=i * 5 + 2) for i, t in enumerate((9.48, 24.46, 52.44, 78.10))]; ss = lambda u: (lambda u: u * u * (3 - 2 * u))(min(1, max(0, u)))
HITS = [(16.25, 5, .16), (16.41, 5, .16), (16.62, 10, .22), (16.80, 13, .30), (37.50, 9, .30), (49.12, 7, .2), (51.80, 22, .55)]     # the arrows, David's anger, the hand on the throne, "Thou art the man."
def zoom(t):
    if 15.95 <= t < 17.2: return 1.02
    if 37.48 <= t < 39.36: return 1.02 + .02 * (1 - ss((t - 37.48) / .35))
    if 48.8 <= t < 49.7: return 1.015
    if 51.25 <= t < 52.44: return 1.03 + .10 * ss((t - 51.74) / .16)                                                             # the push in lands with the blow
    return 1.0
def frame(i):
    t = (i + .5) / 24; im = Image.open(FR[i]).convert('RGB'); z = zoom(t); dx, dy = vfx.shake(t, HITS); im = vfx.camera(im, z, dx, dy, .36) if z > 1 else im.resize((1080, 1920), Image.LANCZOS, reducing_gap=2)
    im = vfx.dark(im, .85 * ss((t - 51.30) / .5) if 51.25 <= t < 52.40 else .28 if 94.06 <= t < 96.2 else 0)
    for w in WIPES: im = w.draw(im, i)
    c = CAP.at(t)
    if c: im = im.convert('RGBA'); im.alpha_composite(c[0], (c[1], c[2])); im = im.convert('RGB')
    return im
if __name__ == '__main__':
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
    for i in range(A, B): p.stdin.write(frame(i).tobytes())
    p.stdin.close(); sys.exit(p.wait())
