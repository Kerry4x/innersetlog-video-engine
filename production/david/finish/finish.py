#!/usr/bin/env python3
"""Picture finish of the David short: camera hits, paper page-turns, captions.   finish.py FROM TO OUT.mp4   (frame range, no sound; SCALE=2 gives 4K)"""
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
# The opening (2026-12-24): 42.5% of the first viewers swiped away from a wide shot of a building, so it now starts on a face and a question.
HOOK = 28; TITLE = vfx.Title([('THE KING WHO', (255, 253, 247)), ('SENTENCED HIMSELF', (255, 175, 77))], 222)
def opening(i):
    if i < HOOK: return vfx.camera(Image.open(FR[909 + i]).convert('RGB'), 1.0 + .13 * ss((i + 1) / HOOK), 0, 0, .12)
    return vfx.camera(Image.open(FR[i]).convert('RGB'), 1.25 + .12 * (i - HOOK) / (48 - HOOK), 0, 0, .78)
def frame(i):
    t = (i + .5) / 24
    if i < 48: im = TITLE.draw(opening(i)); c = CAP.at(t); c and im.paste(c[0].convert('RGB'), (c[1], c[2]), c[0].getchannel('A')); return im
    im = Image.open(FR[i]).convert('RGB'); z = zoom(t); dx, dy = vfx.shake(t, HITS); im = vfx.camera(im, z, dx, dy, .36) if z > 1 else im if im.width == 1080 * vfx.K else im.resize((1080 * vfx.K, 1920 * vfx.K), Image.LANCZOS, reducing_gap=2)
    im = vfx.dark(im, .85 * ss((t - 51.30) / .5) if 51.25 <= t < 52.40 else .28 if 94.06 <= t < 96.2 else 0)
    for w in WIPES: im = w.draw(im, i)
    c = CAP.at(t)
    if c: im.paste(c[0].convert('RGB'), (c[1], c[2]), c[0].getchannel('A'))
    return im
# colours are converted to and labelled as BT.709 (what every platform expects); aq-mode 3 keeps dark gradients smooth
ENC = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv', '-c:v', 'libx264', '-profile:v', 'high', '-crf', os.environ.get('CRF', '14'), '-preset', os.environ.get('PRESET', 'medium'), '-x264-params', 'aq-mode=3', '-pix_fmt', 'yuv420p']
if __name__ == '__main__':
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{1080 * vfx.K}x{1920 * vfx.K}', '-r', '24', '-i', '-', *ENC, OUT], stdin=subprocess.PIPE)
    for i in range(A, B): p.stdin.write(frame(i).tobytes())
    p.stdin.close(); sys.exit(p.wait())
