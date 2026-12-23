#!/usr/bin/env python3
"""The David short: score, sound effects, mix.   python3 production/david/finish/sound.py OUT.wav
Built to the measured recipe of the reference parables (library/styles/SOUND_SPEC.md): ONE dark bed on a low D from start to finish, two thirds of it under 120 Hz, about 13 dB under the voice and level; a few real, clear effects.
Our own idea on top: one tune in two eras. David was a harp player, so the Bible half is a harp; the modern half plays the same tune on an old upright piano; they meet at the end. 96 bpm: a bar is 2.5 s, and the big turns fall on bars (37.5 furious, 52.5 today, 100 the end)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../post'))
import numpy as np, audio as A
from audio import note, put, pan, db, raw, n_
T = 2453 / 24; N = n_(T); bed = np.zeros((N + n_(5), 2)); mel = np.zeros_like(bed); drm = np.zeros_like(bed); fx = np.zeros_like(bed); B = .625
# ---- the low bed: contrabass, cellos and violas over a D that never moves (start, end, cello + viola notes, strength)
CH = [(0, 5, (50, 57, 62, 65), .75), (5, 10, (50, 58, 62, 65), .8), (10, 15, (50, 57, 62, 65), .85), (15, 19.8, (50, 58, 62, 67), 1.0), (19.8, 24.6, (50, 57, 62), .6), (24.6, 30, (53, 57, 60, 65), .75), (30, 33.2, (50, 58, 62, 67), .95), (33.2, 37.4, (52, 57, 60, 64), .7),
      (37.4, 42.5, (50, 57, 62, 65), 1.15), (42.5, 47.5, (46, 58, 62, 65), 1.15), (47.5, 50.62, (45, 57, 61, 64), 1.2), (52.45, 57.5, (50, 57, 62, 65), .7), (57.5, 62.5, (53, 57, 60, 65), .75), (62.5, 67.5, (46, 58, 62, 65), .8), (67.5, 72.5, (50, 58, 62, 67), .95),
      (72.5, 78, (45, 57, 61, 64), 1.0), (78, 82.5, (50, 57, 62, 65), .8), (82.5, 86.2, (46, 58, 62, 65), .85), (86.2, 89.7, (50, 58, 62, 67), .9), (89.7, 94, (50, 57, 62), .65), (94, 96.2, (50, 57), .4), (96.2, 98.6, (50, 59, 62, 67), .7), (98.6, 100.2, (45, 57, 61, 64), .8), (100.2, 104, (50, 57, 62, 66), .95)]
for i, (a, b, ns, s) in enumerate(CH):
    last = b == 50.62; at = .9 if i else 1.2; rl = .06 if last else 1.4; d = b - a + (0 if last else 1.1)
    put(bed, note('bass', 38, d, .55 * s, at, rl, 500), a); t = np.arange(n_(d)) / A.SR; e = np.sin(np.clip(t / at, 0, 1) * np.pi / 2) * np.clip((d - t) / rl, 0, 1); put(bed, (np.sin(2 * np.pi * 73.42 * t) * .43 + np.sin(2 * np.pi * 36.71 * t) * .15)[:, None] * e[:, None] * s * np.ones((1, 2)), a)
    for k, m in enumerate(ns): put(bed, pan(note('cello' if m < 60 else 'viola', m, d, (.24 if m < 60 else .15) * s, at, rl, 1100 if m < 60 else 1500), (-.3, .25, -.15, .35)[k]), a)
# ---- the big drum: a slow heartbeat, fuller in the battle and when David is furious
def hit(t, v, k='drum_soft'): put(drm, A.lp(raw(k), 1400) * v, t)
for a, b, st, v, k in ((0, 9.5, 5, .55, 'drum_soft'), (10, 15.2, 2.5, .5, 'drum_soft2'), (15.35, 17.1, .3125, .42, 'drum_soft'), (20, 37, 5, .4, 'drum_soft2'), (37.5, 48.6, 1.25, .5, 'drum_mid'), (52.5, 62, 2.5, .34, 'bassdrum'), (62.5, 68, 5, .4, 'bassdrum'), (67.5, 77.9, 1.25, .36, 'bassdrum'), (78.1, 89, 2.5, .38, 'drum_soft'), (90, 94, 5, .36, 'drum_soft2'), (100.2, 101, 5, .6, 'drum_mid')):
    for i, t in enumerate(np.arange(a, b, st)): hit(t, v * (1 if i % 2 == 0 else .7), k)
# ---- the tune (D minor), in 8 beats: a call and an answer
CALL = [(69, 1.5), (74, .5), (72, 1), (69, 1), (67, 1), (65, .5), (67, .5), (69, 2)]; ANSW = [(69, 1.5), (70, .5), (69, 1), (67, 1), (65, 1), (64, 1), (62, 2)]; MAJ = {65: 66, 70: 71}
def tune(inst, ns, t, v, end=1e9, maj=False, p=0., tr=0):
    for i, (m, b) in enumerate(ns):
        if t < end - .05: put(mel, pan(note(inst, (MAJ.get(m, m) if maj else m) + tr, 4.5 if inst == 'harp' else 3.2, v * (1 if i % 3 == 0 else .82), 0, 1.0, 3200 if inst == 'harp' else 2400), p), t)
        t += b * B
def low(inst, ns, t, v, step=2.5, p=0.): [put(mel, pan(note(inst, m, 5.0, v, 0, 1.4, 2200), p), t + i * step) for i, m in enumerate(ns)]
low('harp', (38, 50), 0, .42); tune('harp', CALL, 2.5, .50, 9.4, p=.15); low('harp', (46,), 7.5, .4); low('harp', (50, 57, 53, 50), 10, .42, 1.25, .1); low('harp', (43, 50), 17.2, .4, 1.25)
low('harp', (50, 57), 20, .4); tune('harp', ANSW[4:], 22.5, .34, p=.15)
tune('harp', CALL, 25, .46, p=.15); low('harp', (41,), 25, .36); low('harp', (43,), 30, .42); tune('harp', ANSW, 32.5, .44, 37.3, p=.15)
low('harp', (38, 38, 34, 34), 37.5, .5); low('harp', (33,), 47.5, .45)
tune('piano', CALL, 52.5, .52, p=-.1); low('piano', (38, 45, 41, 48), 52.5, .40, 2.5, -.2); tune('piano', ANSW, 57.5, .48, p=-.1); low('piano', (34, 46), 62.5, .42, 2.5, -.2); [put(mel, pan(note('piano', m, 3.4, .40, 0, 1.2, 2400), .1), t) for m, t in ((69, 63.75), (65, 65.0), (64, 66.25))]
low('piano', (43, 43, 45, 45), 67.5, .42, 2.5, -.2); [put(mel, pan(note('piano', m, 2.4, .36, 0, .8, 2200), .1), t) for m, t in ((62, 68.75), (67, 70.0), (62, 71.25), (61, 73.75), (64, 75.0), (61, 76.25))]
tune('harp', CALL, 78.125, .42, p=.25); tune('piano', CALL, 78.125, .30, p=-.25, tr=-12); low('harp', (46,), 83.1, .38); low('piano', (50, 43), 85.6, .36, 1.9, -.1); low('harp', (50,), 90, .36); put(mel, pan(note('harp', 57, 5, .34, 0, 1.5, 2400), .1), 92.5)
tune('harp', ANSW, 96.25, .46, p=.2, maj=True); tune('piano', ANSW, 96.25, .30, p=-.2, maj=True, tr=-12); [put(mel, pan(note('harp', m, 5, .42, 0, 1.5, 3200), .15), 101.05 + i * .07) for i, m in enumerate((38, 50, 57, 62, 66, 69))]
music = A.verb(bed, 2.6, .22, 1800) + A.verb(mel, 2.8, .34, 3200) * 2.1 + A.verb(drm, 2.2, .3, 1400) * .8
# ================= effects: few, real, on an action you see. (time the HIT lands, recording, peak dB, pan, offset of the hit inside the recording)
PK = {'props-page-turn': .43, 'foley-paper-slide': .26, 'whoosh-fast-soft': .10, 'whoosh-medium-soft': .22, 'foley-fabric-slide': .20, 'swipe-fast-soft': .04, 'reverse-whoosh-medium-soft': .68}; E = []
def add(t, k, g, p=0., rate=1.): x = raw('fx_' + k if os.path.exists(f'{A.D}/fx_{k}.ogg') else k); x = x if rate == 1 else np.stack([np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); m = np.abs(x).max(1).argmax() / A.SR; put(fx, pan(x, p) * db(g), t - m); E.append((round(t, 2), k))
for t in (9.48, 24.46, 52.44, 78.10): add(t, 'whoosh-medium-soft', -17); add(t + .03, 'foley-paper-slide', -15)          # the page turns between the two worlds
add(13.10, 'foley-paper-slide', -20, .1)                                                                                   # the message changes hands
for i, (t, k) in enumerate(((16.25, 'foley-wood-touch'), (16.41, 'foley-wood-touch'), (16.62, 'impact-medium-soft'), (16.80, 'impact-medium-soft'))): add(t - .10, 'whoosh-fast-soft', -21, .3); add(t, k, -10 if i < 2 else -11, 0, (1, .92, 1, .9)[i])   # the arrows
add(30.36, 'bell', -16, .1, .8)                                                                                            # the lamb is lifted: its bell
add(37.50, 'impact-deep-soft', -11); add(41.84, 'foley-wood-touch', -15, 0, .8); add(49.12, 'impact-medium-soft', -11, 0, .9)   # furious; the fist closes on the throne; the hand comes down
add(51.80, 'cinematic-drum-big', -5); add(51.80, 'impact-deep-firm', -9)                                                     # after "Thou art the man."
for t in (53.98, 54.50, 54.95): add(t + .06, 'swipe-fast-soft', -21, .1)
add(55.28, 'click-latch-soft', -16)                                                                                        # the screen goes black
A1, C1 = "You're right.", 'I had a lot going on'; t0 = 66.72 + len(A1) * .055 + .15; tc = t0 + len(A1) * .016 + .13
for t in [66.72 + i * .055 for i in range(0, len(A1), 2)] + [tc + i * .047 for i in range(0, len(C1), 2)]: add(t, 'click-tap-soft', -23, .05)          # typing it, deleting it, typing the excuse
add(86.40, 'impact-light-soft', -18); add(76.56, 'impact-light-soft', -17)
# ================= mix
v = np.zeros((N, 2)); vo = A.load('assets/voice/david_vo.mp3'); k = min(N, len(vo)); v[:k] = vo[:k]; VG = db(float(os.environ.get('VG', 4.4))); v *= VG; e = A.speaking(v / VG); sp = e > .85    # the voice: one constant volume change, nothing else
music = A.hp(music[:N], 28); BED = float(os.environ.get('BED', -10.8)); music *= db(A.rms(v[sp]) + BED - A.rms(music[sp])); music *= db(-1.5 * e)[:, None] / db(-1.5)
g = np.ones(N); g[n_(50.62):n_(52.40)] = 0; g = np.convolve(g, np.hanning(4800) / np.hanning(4800).sum(), 'same'); music *= g[:, None]                  # the only silence in the film
fx = A.verb(fx, 1.4, .16, 4000)[:N]; out = v + music + fx; q = n_(.5); out[-q:] *= (np.linspace(1, 0, q) ** 1.3)[:, None]
o = sys.argv[1]; A.save(o, out); [A.save(o.replace('.wav', f'_{n}.wav'), x) for n, x in (('voice', v), ('music', music), ('fx', fx))]
print('voice %.1f  music %.1f (%.1f under the voice)' % (A.rms(v[sp]), A.rms(music[sp]), A.rms(v[sp]) - A.rms(music[sp])), 'peak %.2f' % np.abs(out).max(), len({t for t, _ in E}), 'effect moments')
