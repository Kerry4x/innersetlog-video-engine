#!/usr/bin/env python3
"""The finished 4K shots -> one numbered row of pictures.   assemble_4k.py H4_DIR OUT_DIR
Shot 7 is the gate take (7 to 10), 15 carries 7 pictures more for the soft cut into 16 (soft_cuts.py). Checks: number, size, nothing missing. OUT_DIR holds links only (0000.png ... finish.py opens them whatever they are)"""
import sys, os, glob, json, shutil, subprocess; from PIL import Image
H, O = [os.path.abspath(p) for p in sys.argv[1:3]]; HERE = os.path.dirname(os.path.abspath(__file__)); C = {c['shot']: c['frames'] for c in json.load(open(HERE + '/clips.json'))}
W = O + '_shots'; shutil.rmtree(W, ignore_errors=True); shutil.rmtree(O, ignore_errors=True); os.makedirs(W); os.makedirs(O)
def put(name, files):
    os.makedirs(f'{W}/{name}')
    for i, f in enumerate(files): os.symlink(f, f'{W}/{name}/f{i:04d}.jpg')
K = lambda n: sorted(glob.glob(f'{H}/k{n}/f*.jpg'))
for n, fr in C.items():
    if n in (8, 9, 10): continue
    F = K(n)
    if n == 7:
        assert len(F) == sum(C[q] for q in (7, 8, 9, 10)), len(F); a = 0
        for q in (7, 8, 9, 10): put(f'{q:02d}', F[a:a + C[q]]); a += C[q]
        continue
    if n == 15: assert len(F) == fr + 7, len(F); put('15x', F[fr:]); F = F[:fr]
    assert len(F) == fr, (n, len(F), fr); put(f'{n:02d}', F)
# the melted pictures are new files, not written through the links
for i in range(7): p = f'{W}/16/f{i:04d}.jpg'; s = os.path.realpath(p); os.remove(p); shutil.copy(s, p)
subprocess.run([sys.executable, HERE + '/soft_cuts.py', W], env={**os.environ, 'EXT': 'jpg'}, check=True); i = 0
for n in sorted(C):
    for f in sorted(glob.glob(f'{W}/{n:02d}/f*.jpg')): assert Image.open(f).size == (2160, 3840), f; os.symlink(f, f'{O}/{i:04d}.png'); i += 1
print(i, 'pictures'); assert i == 2069
