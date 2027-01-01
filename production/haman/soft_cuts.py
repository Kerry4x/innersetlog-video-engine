#!/usr/bin/env python3
"""Soft cuts (Kerry, 1 January: two hard cuts). A shot melts into the next: the last shot runs on for a few frames (EXTRA clip, rendered past its end) and fades out over the first frames of the new one.
soft_cuts.py FRAMES_ROOT   FRAMES_ROOT/06/f0000.png ..., FRAMES_ROOT/05x/f0000.png ... (the extra frames). The untouched frames are kept in FRAMES_ROOT/06raw"""
import sys, os, shutil; from PIL import Image
SOFT = {16: (15, 7)}  # new shot: (old shot, frames). Only where camera and pose go on without a jump: two different pictures that melt look like a mistake (Kerry, 5 to 6; there a servant walks past the lamp now)
if __name__ == '__main__':
    R = sys.argv[1]
    for new, (old, n) in SOFT.items():
        d, raw, x = f'{R}/{new:02d}', f'{R}/{new:02d}raw', f'{R}/{old:02d}x'; os.makedirs(raw, exist_ok=True)
        for i in range(n):
            f = f'f{i:04d}.' + os.environ.get('EXT', 'png')
            if not os.path.exists(f'{raw}/{f}'): shutil.copy(f'{d}/{f}', f'{raw}/{f}')
            k = (i + 1) / (n + 1); k = k * k * (3 - 2 * k); a = Image.open(f'{x}/{f}').convert('RGB'); b = Image.open(f'{raw}/{f}').convert('RGB'); Image.blend(a if a.size == b.size else a.resize(b.size), b, k).save(f'{d}/{f}', **({'quality': 97, 'subsampling': 0} if f.endswith('jpg') else {}))
        print(new, 'melts out of', old, n, 'frames')
