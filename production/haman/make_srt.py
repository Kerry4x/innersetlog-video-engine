#!/usr/bin/env python3
"""captions.srt of the film as it is: without "And we still do the same thing." (2 s out at 67.667)"""
import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE + '/../../post', HERE + '/finish']
from srt import write; from words import WORDS, KEEP
W = [w for w in WORDS if not 67.66 < w[0] < 69.6]; W = [[w[0] - 2, w[1] - 2, *w[2:]] if w[0] > 69.6 else list(w) for w in W]
for g in write(W, KEEP, HERE + '/posting/captions.srt', end=84.2): print(g)
