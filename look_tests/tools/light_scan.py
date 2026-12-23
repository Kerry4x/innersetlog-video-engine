#!/usr/bin/env python3
"""L53: find lighting that pulses inside a shot.  light_scan.py shot.mp4 [...]
Splits each frame in a 6x10 grid and reports the largest brightness swing that goes up AND comes back (a pulse), so real movement or a steady change is not flagged."""
import subprocess, sys, os
W, H = 6, 10
for f in sys.argv[1:]:
    d = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    n = len(d) // (W * H)
    if n < 6: continue
    m = [sum(d[i * W * H:(i + 1) * W * H]) / (W * H) for i in range(n)]
    def pulse(v):  # biggest rise-then-fall or fall-then-rise
        best = 0
        for k in range(1, n - 1):
            a, b = v[:k], v[k + 1:]
            best = max(best, min(v[k] - min(a), v[k] - min(b)), min(max(a) - v[k], max(b) - v[k]))
        return best
    whole = pulse(m); cells = sorted(((pulse([d[i * W * H + c] for i in range(n)]), c) for c in range(W * H)), reverse=True)
    busy = sum(1 for p, _ in cells if p > 25)
    print(f"{'LOOK' if whole > 8 or busy > 12 else 'ok  '} {os.path.relpath(f):44s} frames {n:3d}  whole-frame pulse {whole:5.1f}  cells pulsing {busy:2d}/60")
