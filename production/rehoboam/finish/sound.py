#!/usr/bin/env python3
"""The Rehoboam short: score, effects, mix.   python3 production/rehoboam/finish/sound.py OUT.wav
Recipe: library/styles/SOUND_SPEC.md (one dark bed on a low D, 13 dB under the voice, few real effects). The idea of this one: THE FIRST ANSWER IS A TUNE. A cello plays it when the old men speak (14, 15); it breaks off when he drops the scroll.
It starts again every time somebody tells the truth (38, 41) and is broken off every time. Only in the last picture, when the old man holds the answer out to us, it is played to its end. The friends have their own music: short, quick, pleased with itself. 96 bpm, a bar is 2.5 s."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../post'))
import numpy as np, audio as A
from audio import note, put, pan, db, raw, n_
T = 2182 / 24; N = n_(T); bed = np.zeros((N + n_(5), 2)); mel = np.zeros_like(bed); drm = np.zeros_like(bed); fx = np.zeros_like(bed); B = .625
SIL = (56.92, 57.5)                                                                          # after "scorpions.": the only silence
# ---- the bed: (start, end, cello + viola notes over the low D, strength)
CH = [(0, 5.2, (50, 57, 62, 65), .75), (5.2, 9.4, (50, 58, 62, 65), .8), (9.4, 14.5, (53, 57, 60, 65), .85), (14.5, 19.7, (50, 58, 62, 67), .75), (19.7, 22.6, (50, 57, 62, 66), .85), (22.6, 25, (50, 57, 62), .55), (25, 28.9, (50, 58, 62, 65), .65), (28.9, 32.4, (53, 57, 60, 65), .7), (32.4, 33.7, (50, 57), .45),
      (33.7, 37.4, (50, 57, 62, 65), .7), (37.4, 40.2, (50, 57, 62), .55), (40.2, 44.8, (46, 58, 62, 65), .8), (44.8, 48.2, (45, 57, 61, 64), .9), (48.2, 51.7, (50, 57, 62, 65), 1.0), (51.7, 54.4, (46, 58, 62, 65), 1.1), (54.4, SIL[0], (45, 57, 61, 64), 1.2),
      (57.5, 60.8, (50, 57, 62), .6), (60.8, 63.3, (50, 58, 62, 65), .6), (63.3, 65.3, (53, 57, 60, 65), .7), (65.3, 69.9, (50, 57, 62, 65), .7), (69.9, 75.2, (46, 58, 62, 65), .75), (75.2, 78.5, (53, 57, 60, 65), .7), (78.5, 81.6, (50, 58, 62, 67), .8), (81.6, 83.7, (45, 57, 61, 64), .95), (83.7, 84.85, (50, 57, 62, 66), .8),
      (84.85, 88.0, (50, 57, 62), .5), (88.0, 89.7, (45, 57, 61, 64), .65), (89.7, T, (50, 57, 62, 66), .9)]
for i, (a, b, ns, s) in enumerate(CH):
    last = b == SIL[0]; at = .8 if i else 1.0; rl = .06 if last else 1.2; d = b - a + (0 if last else 1.0)
    put(bed, note('bass', 38, d, .55 * s, at, rl, 500), a); t = np.arange(n_(d)) / A.SR; e = np.sin(np.clip(t / at, 0, 1) * np.pi / 2) * np.clip((d - t) / rl, 0, 1); put(bed, (np.sin(2 * np.pi * 73.42 * t) * .43 + np.sin(2 * np.pi * 36.71 * t) * .15)[:, None] * e[:, None] * s * np.ones((1, 2)), a)
    for k, m in enumerate(ns): put(bed, pan(note('cello' if m < 60 else 'viola', m, d, (.24 if m < 60 else .15) * s, at, rl, 1100 if m < 60 else 1500), (-.3, .25, -.15, .35)[k % 4]), a)
# ---- drums: the nation walks in, the third day comes closer, the nation walks out
def hit(t, v, k='drum_soft'): put(drm, A.lp(raw(k), 1400) * v, t)
for a, b, st, v, k in ((0, 5, 2.5, .5, 'drum_soft'), (9.44, 12.4, .625, .45, 'drum_soft'), (17.5, 22, 2.5, .4, 'drum_soft2'), (25, 32, 2.5, .36, 'drum_soft2'), (48.28, 51.7, 1.25, .5, 'drum_mid'), (51.78, 56.0, .625, .46, 'drum_mid'), (57.6, 60.6, .625, .34, 'drum_soft2'), (65.4, 74.9, 2.5, .36, 'bassdrum'), (78.6, 81.6, 1.25, .36, 'bassdrum'), (81.7, 83.6, .625, .4, 'bassdrum')):
    for i, t in enumerate(np.arange(a, b, st)): hit(t, v * (1 if i % 2 == 0 else .7) * (1 + .35 * (t - a) / (b - a) if 48 < a < 52 or a > 81 else 1 - .6 * (t - a) / (b - a) if 57 < a < 58 else 1), k)
# ---- the first answer (D minor, turns to major only at the very end)
FIRST = [(62, 1), (69, 1.5), (67, .5), (65, 1), (67, 1), (69, 1.5)]; END = [(74, 1), (72, .5), (69, .5), (67, 1), (66, .5), (62, 4)]
def tune(inst, ns, t, v, end=1e9, p=0., tr=0, hold=1.25, leg=False, sp=1.):
    for i, (m, b) in enumerate(ns):
        d = min(b * B * sp * hold + (.25 if leg else 2.2), end - t + .05)
        if t < end - .05: put(mel, pan(note(inst, m + tr, d, v * (1 if i % 2 == 0 else .85), .09 if leg else 0, .06 if t + b * B * sp > end - .1 else .22 if leg else .8, 2600), p), t)
        t += b * B * sp
    return t
def pluck(ns, t, v, st, p=.1, inst='harp', dur=.5): [put(mel, pan(note(inst, m, dur, v * (1 if i % 4 == 0 else .75), 0, .25, 2800), p), t + i * st) for i, m in enumerate(ns) if m]
def low(inst, ns, t, v, step=2.5, p=0.): [put(mel, pan(note(inst, m, 4.5, v, 0, 1.4, 2200), p), t + i * step) for i, m in enumerate(ns)]
low('harp', (38, 50), 0, .4); tune('cello', FIRST, 1.84, .5, 3.42, -.1, 0, leg=True)          # "got the perfect answer," ... and somebody else
low('harp', (45, 50), 5.7, .36, 1.25); low('harp', (41, 48, 53, 48), 9.44, .4, .625, .1); low('harp', (43, 50), 15.3, .34); low('harp', (38, 50, 54), 19.74, .4, 1.25, .1)
tune('cello', FIRST, 28.94, .62, 32.42, -.12, 0, leg=True)                                    # speak good words ... he drops it: the bow stops in the middle of the note
SMUG = (50, 0, 57, 62, 0, 57, 61, 0, 50, 0, 57, 65, 64, 62, 57, 0)
pluck(SMUG, 33.95, .42, B / 2); pluck(SMUG[:10], 40.3, .42, B / 2); pluck((58, 0, 62, 65, 0, 62, 58, 0), 43.42, .42, B / 2); pluck((57, 0, 61, 64, 0, 61, 57, 0, 45), 45.0, .46, B / 2)
tune('viola', [(74, 3), (72, 2)], 58.3, .34, p=.15, leg=True); pluck((50, 0, 57, 62), 63.3, .36, B / 2)
low('piano', (38, 45), 65.32, .4, 2.5, -.2); tune('piano', FIRST, 66.6, .40, 69.8, .05); low('piano', (34, 46), 70.0, .38, 2.5, -.2)
tune('cello', FIRST, 75.24, .52, 77.6, -.12, leg=True); tune('piano', FIRST, 75.24, .28, 77.6, .1, -12); pluck((50, 0, 57, 62, 0, 57), 78.55, .36, B / 2, -.05, 'piano')
tune('cello', FIRST, 80.24, .46, 81.6, -.12, leg=True); pluck((57, 61, 64, 69, 64, 69), 81.72, .34, B / 2, 0, 'piano')
[put(mel, pan(note('piano', m, 1.0, .5, 0, .35, 4200), .05), 83.82 + i * .03) for i, m in enumerate((38, 50, 57, 62, 66, 69, 74))]; [put(mel, pan(note('harp', m, .9, .42, 0, .3, 4200), .15), 83.86 + i * .045) for i, m in enumerate((62, 66, 69, 74, 78, 81))]
low('piano', (38,), 85.0, .34)
t = tune('cello', FIRST[:5], 87.48, .5, p=-.12, leg=True, sp=.56); tune('cello', END[4:], t, .62, T, -.12, leg=True)                                          # and now it goes on, to the end
[put(mel, pan(note('harp', m, 4, .42, 0, 1.2, 3200), .15), 89.76 + i * .06) for i, m in enumerate((38, 50, 57, 62, 66, 69))]
music = A.verb(bed, 2.6, .22, 1800) + A.verb(mel, 2.6, .30, 3200) * 2.1 + A.verb(drm, 2.2, .3, 1400) * .8
# ================= effects: few, real, on something one sees
E = []
def add(t, k, g, p=0., rate=1., cut=None):
    x = raw('fx_' + k if os.path.exists(f'{A.D}/fx_{k}.ogg') else k); x = x if rate == 1 else np.stack([np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    if cut: x = x[:n_(cut)].copy(); x[-n_(.05):] *= np.linspace(1, 0, n_(.05))[:, None]
    m = np.abs(x).max(1).argmax() / A.SR; put(fx, pan(x, p) * db(g), t - m); E.append((round(t, 2), k))
add(8.86, 'foley-fabric-slide', -19); add(8.90, 'bell', -27, 0, 1.5, .5)                       # the crown is lifted from the cloth
rs = np.random.default_rng(4)
for i, t in enumerate(np.arange(9.5, 12.4, .20)): add(t + rs.uniform(-.04, .04), 'impact-light-soft', -27 + 2.5 * (i % 3 == 0), rs.uniform(-.5, .5), rs.uniform(.75, 1.05))     # the nation: many feet
add(32.86, 'foley-paper-slide', -15, .15); add(33.20, 'foley-wood-touch', -14, .1, 1.15); add(33.42, 'foley-wood-touch', -22, .1, 1.3)                     # the scroll slides and falls
for i, t in enumerate(np.arange(33.9, 35.3, .42)): add(t, 'impact-light-soft', -22, -.1 * i)   # he walks off
for i, t in enumerate(np.arange(48.4, 51.5, .52)): add(t, 'impact-light-soft', -21, 0, .9)     # to the door
add(56.30, 'cinematic-drum-big', -6); add(56.30, 'impact-deep-firm', -10)                      # "scorpions."
for i, t in enumerate(np.arange(57.6, 59.3, .19)): add(t + rs.uniform(-.04, .04), 'impact-light-soft', -25 - 3 * (t - 57.6), rs.uniform(-.5, .5), rs.uniform(.75, 1.05))            # they walk out, farther and farther
add(64.42, 'bell', -13, 0, 2.6, .55); add(64.43, 'click-latch-soft', -17, 0, 1.4)              # the two cups: yes
add(65.32, 'whoosh-medium-soft', -17)                                                          # from the palace to the couch
for t in (67.5, 67.62, 67.77, 67.9): add(t, 'click-tap-soft', -22, .05)                        # the last letters of his message
add(75.75, 'foley-paper-slide', -18, -.15); add(77.0, 'foley-wood-touch', -18, .1, 1.1)        # an answer is held out; it is put down
for i, t in enumerate((78.7, 79.23, 79.77, 80.3)): add(t, 'foley-wood-touch', -23 - i * 1.5, .15 * i, .72)     # she goes
add(80.75, 'foley-paper-slide', -18, -.1); add(83.70, 'whoosh-fast-soft', -14); add(83.95, 'impact-medium-soft', -15)      # another answer; YES
add(86.9, 'foley-paper-slide', -24, .3); add(88.25, 'whoosh-medium-soft', -21); add(89.0, 'foley-paper-slide', -18)        # the first answer comes toward us
# ================= mix
v = np.zeros((N, 2)); vo = A.load('assets/voice/rehoboam_vo.mp3'); k = min(N, len(vo)); v[:k] = vo[:k]; raw_rms = A.rms(v[:k][np.abs(v[:k]).max(1) > .02]); VG = db(float(os.environ.get('VG', -17.3 - raw_rms))); v *= VG; e = A.speaking(v / VG); sp = e > .85        # one constant volume for the whole voice, nothing else
music = A.hp(music[:N], 28); BED = float(os.environ.get('BED', -12.6)); music *= db(A.rms(v[sp]) + BED - A.rms(music[sp])); music *= db(-1.5 * e)[:, None] / db(-1.5)
g = np.ones(N); g[n_(SIL[0]):n_(SIL[1])] = 0; g = np.convolve(g, np.hanning(4800) / np.hanning(4800).sum(), 'same'); music *= g[:, None]
fx = A.verb(fx, 1.4, .16, 4000)[:N]; fx *= np.where((np.arange(N) > n_(56.98)) & (np.arange(N) < n_(57.5)), .35, 1)[:, None]; out = v + music + fx; q = n_(.5); out[-q:] *= (np.linspace(1, 0, q) ** 1.3)[:, None]
o = sys.argv[1]; A.save(o, out); [A.save(o.replace('.wav', f'_{n}.wav'), x) for n, x in (('voice', v), ('music', music), ('fx', fx))]
P = np.abs(np.fft.rfft(music.mean(1))) ** 2; F = np.fft.rfftfreq(N, 1 / A.SR); band = lambda a, b: 100 * P[(F >= a) & (F < b)].sum() / P[F < 1500].sum()
pause = ~sp & (np.arange(N) > n_(1)) & (np.arange(N) < n_(56)); print('voice %.1f  music %.1f (%.1f under the voice, wanted 11 to 14.5)  in pauses %+.1f dB' % (A.rms(v[sp]), A.rms(music[sp]), A.rms(v[sp]) - A.rms(music[sp]), A.rms(music[pause]) - A.rms(music[sp])), ' <120 Hz %.0f  120-400 %.0f  400-1500 %.0f %% (62-68 / 23-29 / 8-11)' % (band(0, 120), band(120, 400), band(400, 1500)), ' peak %.2f' % np.abs(out).max(), len(E), 'effects')
for a, b, nm in ((0, 9.4, 'opening'), (9.4, 19.7, 'nation'), (28.9, 32.4, 'answer'), (33.7, 48, 'friends'), (48.2, 56.9, 'third day'), (57.5, 65.3, 'they leave'), (65.3, 81.6, 'today'), (83.7, 84.9, 'YES'), (87.4, T, 'end')): print('  %-11s music %.1f  fx peak %.2f' % (nm, A.rms(music[n_(a):n_(b)]), np.abs(fx[n_(a):n_(b)]).max()))
