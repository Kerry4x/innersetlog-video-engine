#!/usr/bin/env python3
"""The Rehoboam short: score, effects, mix.   python3 production/rehoboam/finish/sound.py OUT.wav
Recipe: library/styles/SOUND_SPEC.md (one dark bed on a low D, 13 dB under the voice, few real effects).
THE MUSIC IS STEADY (Kerry, L178: "the music should stay steady. We shouldn't be changing our background sounds but we can use sound effects over it"). One bed, one quiet harp figure, one soft drum, the same from the first second to the last. No tune that breaks off, no music for the friends, no hit on "yes", no hole after "scorpions.". What happens in the picture gets an effect, never a change of the music. 96 bpm, a bar is 2.5 s."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../post'))
import numpy as np, audio as A
from audio import note, put, pan, db, raw, n_
OUT = float(os.environ.get('OUTRO', 0)); T = 2182 / 24 + OUT; N = n_(T); bed = np.zeros((N + n_(5), 2)); mel = np.zeros_like(bed); drm = np.zeros_like(bed); fx = np.zeros_like(bed); B = .625
# ---- the bed: four chords, 5 s each, round and round, always equally strong: (start, end, cello + viola notes over the low D, strength)
LOOP = [(50, 57, 62, 65), (50, 58, 62, 65), (53, 57, 60, 65), (50, 58, 62, 67)]; CH = [(a, min(a + 5, T), LOOP[i % 4] if a + 5 < T else (50, 57, 62, 65), .8) for i, a in enumerate(np.arange(0, T, 5.0))]
for i, (a, b, ns, s) in enumerate(CH):
    at = .8 if i else 1.0; rl = 1.2; d = b - a + 1.0
    put(bed, note('bass', 38, d, .55 * s, at, rl, 500), a); t = np.arange(n_(d)) / A.SR; e = np.sin(np.clip(t / at, 0, 1) * np.pi / 2) * np.clip((d - t) / rl, 0, 1); put(bed, (np.sin(2 * np.pi * 73.42 * t) * .43 + np.sin(2 * np.pi * 36.71 * t) * .15)[:, None] * e[:, None] * s * np.ones((1, 2)), a)
    for k, m in enumerate(ns): put(bed, pan(note('cello' if m < 60 else 'viola', m, d, (.24 if m < 60 else .15) * s, at, rl, 1100 if m < 60 else 1500), (-.3, .25, -.15, .35)[k % 4]), a)
# ---- one soft drum at the head of every bar, and a quiet harp figure on the notes of the chord, from start to end
for i, t in enumerate(np.arange(0, T - 1, 2.5)): put(drm, A.lp(raw('drum_soft'), 1400) * (.42 if i % 2 == 0 else .3), t)
for a, b, ns, _ in CH:
    for k in range(int(round((b - a) / B))): put(mel, pan(note('harp', (ns[0], ns[1], ns[2], ns[1], ns[3], ns[1], ns[2], ns[1])[k % 8], 1.6, .3 if k % 4 == 0 else .22, 0, .6, 2400), .1), a + k * B)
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
add(80.75, 'foley-paper-slide', -18, -.1);                                                       # another answer. On YES: nothing, his arms are enough
add(86.9, 'foley-paper-slide', -24, .3); add(88.25, 'whoosh-medium-soft', -21); add(89.0, 'foley-paper-slide', -18)        # the first answer comes toward us
if OUT: add(90.95 + .12, 'foley-paper-slide', -13); add(90.95 + .74, 'impact-medium-soft', -13); add(90.95 + .74, 'foley-wood-touch', -14, 0, .8)   # the outro: the scroll opens, the seal is pressed (outro.html: 0.62 to 0.75 s)
# ================= mix
v = np.zeros((N, 2)); vo = A.load('assets/voice/rehoboam_vo.mp3'); k = min(N, len(vo)); v[:k] = vo[:k]; raw_rms = A.rms(v[:k][np.abs(v[:k]).max(1) > .02]); VG = db(float(os.environ.get('VG', -17.3 - raw_rms))); v *= VG; e = A.speaking(v / VG); sp = e > .85        # one constant volume for the whole voice, nothing else
music = A.hp(music[:N], 28); BED = float(os.environ.get('BED', -12.6)); music *= db(A.rms(v[sp]) + BED - A.rms(music[sp])); music *= db(-1.5 * e)[:, None] / db(-1.5)
fx = A.verb(fx, 1.4, .16, 4000)[:N]; out = v + music + fx; q = n_(.5); out[-q:] *= (np.linspace(1, 0, q) ** 1.3)[:, None]
o = sys.argv[1]; A.save(o, out); [A.save(o.replace('.wav', f'_{n}.wav'), x) for n, x in (('voice', v), ('music', music), ('fx', fx))]
P = np.abs(np.fft.rfft(music.mean(1))) ** 2; F = np.fft.rfftfreq(N, 1 / A.SR); band = lambda a, b: 100 * P[(F >= a) & (F < b)].sum() / P[F < 1500].sum()
pause = ~sp & (np.arange(N) > n_(1)) & (np.arange(N) < n_(56)); print('voice %.1f  music %.1f (%.1f under the voice, wanted 11 to 14.5)  in pauses %+.1f dB' % (A.rms(v[sp]), A.rms(music[sp]), A.rms(v[sp]) - A.rms(music[sp]), A.rms(music[pause]) - A.rms(music[sp])), ' <120 Hz %.0f  120-400 %.0f  400-1500 %.0f %% (62-68 / 23-29 / 8-11)' % (band(0, 120), band(120, 400), band(400, 1500)), ' peak %.2f' % np.abs(out).max(), len(E), 'effects')
lv = [A.rms(music[n_(a):n_(a + 5)]) for a in np.arange(2.5, T - 7, 5)]; print('  steady: loudest and quietest 5 s of the music are %.1f dB apart (at most 4)' % (max(lv) - min(lv))); assert max(lv) - min(lv) < 4
