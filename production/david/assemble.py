#!/usr/bin/env python3
"""Assemble the full David short from the rendered frames (X palace, T throne, P paper, M modern) in voiceover time.
Frames are named by their global number (24 fps). Refuses to run if any frame is missing or claimed twice.   python3 production/david/assemble.py [out.mp4]"""
import glob, os, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else 'production/david/david_short_v1.mp4'; VO = 'assets/voice/david_vo.mp3'
fr = {}
for d in 'XTPM':
    for f in glob.glob(f'production/david/{d}/frames/f*.png'):
        i = int(os.path.basename(f)[1:5]); assert i not in fr, f'frame {i} is in two sections: {fr[i]} and {f}'; fr[i] = os.path.abspath(f)
n = max(fr) + 1; miss = [i for i in range(n) if i not in fr]; assert not miss, f'missing {len(miss)} frames: {miss[:5]}...{miss[-1]}'
lst = '/tmp/assemble.txt'; open(lst, 'w').write(''.join(f"file '{fr[i]}'\nduration {1 / 24:.8f}\n" for i in range(n)))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', VO, '-map', '0:v', '-map', '1:a', '-frames:v', str(n), '-vf', 'scale=1080:1920:flags=lanczos,format=yuv420p', '-r', '24',
                '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-af', f'apad=whole_dur={n / 24:.4f}', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', OUT], check=True)
print(OUT, n, 'frames', round(n / 24, 2), 's', round(os.path.getsize(OUT) / 1e6, 1), 'MB')
