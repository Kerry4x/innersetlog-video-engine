#!/usr/bin/env python3
"""Picture finish of the Haman short: captions.   finish.py FRAMES_DIR FROM TO OUT.mp4 [SOUND.wav]   FRAMES_DIR/0000.png ... (join.py), FROM / TO are frames of the whole video; FIRST=1568 if the folder starts later"""
import sys, os, glob, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../../..'); sys.path[:0] = [ROOT + '/post', HERE]
from PIL import Image; import vfx; from captions import Captions; from words import WORDS, KEEP, Y
D, A, B, OUT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; SND = sys.argv[5] if len(sys.argv) > 5 else None; F0 = int(os.environ.get('FIRST', 0)); CAP = Captions(WORDS, Y, KEEP); SIZE = (1080 * vfx.K, 1920 * vfx.K)
OUTRO = sorted(glob.glob(os.environ['OUTRO_DIR'] + '/*.png')) if os.environ.get('OUTRO_DIR') else []; SHORT = os.environ.get('SHORT') == '1'  # without "And we still do the same thing." (67.667 to 69.667 s): 48 pictures less; shot 26 (82 pictures from 1624) keeps 34 of its own, from the sixth on, where he tells something. Sound: sound.py with CUT=67.667,69.667
def src(i): return (i, i) if not SHORT or i < 1624 else (1630 + i - 1624, i + 48) if i < 1658 else (i + 48, i + 48)  # picture, moment of the caption
END = 2069 - 48 * SHORT  # the outro (outro.html, SUBSCRIBE or FOLLOW) follows after the last shot, without captions
def frame(i):
    if i >= END: im = Image.open(OUTRO[min(i - END, len(OUTRO) - 1)]).convert('RGB'); return im if im.size == SIZE else im.resize(SIZE, Image.LANCZOS)
    j, k = src(i); t = (k + .5) / 24; im = Image.open(f'{D}/{j - F0:04d}.png').convert('RGB'); im = im if im.size == SIZE else im.resize(SIZE, Image.LANCZOS); dx = dy = 0
    if dx or dy: im = vfx.camera(im, 1.02, dx, dy, .4)
    c = CAP.at(t)
    if c: im.paste(c[0].convert('RGB'), (c[1], c[2]), c[0].getchannel('A'))
    return im
if __name__ == '__main__':
    snd = ['-ss', str(A / 24), '-i', SND] if SND else []; loud = ['-map', '0:v', '-map', '1:a', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k'] if SND else []
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{SIZE[0]}x{SIZE[1]}', '-r', '24', '-i', '-', *snd, *loud, '-t', str((B - A) / 24), '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv', '-c:v', 'libx264', '-profile:v', 'high', '-crf', os.environ.get('CRF', '18'), '-preset', 'fast', '-x264-params', 'aq-mode=3', *(['-maxrate', os.environ['MAXRATE'], '-bufsize', os.environ['MAXRATE'], '-g', '48'] if os.environ.get('MAXRATE') else []), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
    for i in range(A, B): p.stdin.write(frame(i).tobytes())
    p.stdin.close(); sys.exit(p.wait())
