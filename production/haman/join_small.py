"""Joins the small shots (DIR/01/f0000.png ...) in film order with the voice.  python3 production/haman/join_small.py DIR VOICE OUT"""
import json, os, sys, glob, subprocess
H = os.path.dirname(os.path.abspath(__file__)); D, V, O = sys.argv[1:4]; J = json.load(open(H + '/clips.json')); L = []; bad = []
for j in J:
    F = sorted(glob.glob(f"{D}/{j['shot']:02d}/f*.png"))
    if len(F) != j['frames']: bad.append((j['shot'], len(F), j['frames']))
    L += F
if bad: sys.exit(f'not complete: {bad}')
open(D + '/list.txt', 'w').write(''.join(f"file '{f}'\nduration {1/24:.6f}\n" for f in L))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', D + '/list.txt', '-i', V, '-vf', 'fps=24,scale=720:-2:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', O], check=True); print(len(L), 'pictures')
