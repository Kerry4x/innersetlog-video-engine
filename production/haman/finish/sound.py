#!/usr/bin/env python3
"""The Haman short: score, effects, mix.   python3 production/haman/finish/sound.py OUT.wav   (VOICE=path of the voiceover, it is not in git)
Recipe: library/styles/SOUND_SPEC.md (one dark bed on a low D, 13 dB under the voice, few real effects).
THE MUSIC IS STEADY (Kerry, L178: "the music should stay steady. We shouldn't be changing our background sounds but we can use sound effects over it"). One bed, one quiet harp figure, one soft drum, the same from the first second to the last. No tune that breaks off, no music for the friends, no hit on "yes", no hole after "scorpions.". What happens in the picture gets an effect, never a change of the music. 96 bpm, a bar is 2.5 s."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../post'))
import numpy as np, audio as A
from audio import note, put, pan, db, raw, n_
CUT = [float(x) for x in os.environ.get('CUT', '0,0').split(',')]; CL = CUT[1] - CUT[0]  # CUT=from,to (seconds): this piece of the voice is left out, the music plays on, the effects behind it move forward
OUT = float(os.environ.get('OUTRO', 0)); T = 2069 / 24 - CL + OUT; N = n_(T); bed = np.zeros((N + n_(5), 2)); mel = np.zeros_like(bed); drm = np.zeros_like(bed); fx = np.zeros_like(bed); B = .625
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
    if CL: t = t if t < CUT[0] else t - CL
    x = raw('fx_' + k if os.path.exists(f'{A.D}/fx_{k}.ogg') else k); x = x if rate == 1 else np.stack([np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    if cut: x = x[:n_(cut)].copy(); x[-n_(.05):] *= np.linspace(1, 0, n_(.05))[:, None]
    m = np.abs(x).max(1).argmax() / A.SR; put(fx, pan(x, p) * db(g), t - m); E.append((round(t, 2), k))
rs = np.random.default_rng(4)
for t in (.15, .6): add(t, 'impact-light-soft', -24, 0, .85)                                    # he steps out of the door
add(9.75, 'foley-fabric-slide', -17, -.2); add(9.8, 'foley-fabric-slide', -19, .2, .9)          # the two princes bow, together
for i, t in enumerate(np.arange(7.55, 9.0, .39)): add(t, 'impact-light-soft', -22, 0, .85)     # up the steps
add(11.82, 'foley-paper-slide', -17)                                                           # the invitation goes from hand to hand
add(14.45, 'bell', -25, 0, 2.4, .4)                                                            # the cups
for i, t in enumerate(np.arange(30.7, 32.6, .42)): add(t, 'impact-light-soft', -23, -.4, 1)     # the friends come in
for i, t in enumerate(np.arange(15.6, 17.2, .46)): add(t, 'impact-light-soft', -23, -.1, .85)  # down the street
for i, t in enumerate(np.arange(19.3, 20.9, .17)): add(t + rs.uniform(-.03, .03), 'foley-fabric-slide', -25, rs.uniform(-.6, .1), rs.uniform(.8, 1.1), .5)   # the wave
add(26.75, 'impact-deep-soft', -10)                                                            # five seconds: the light leaves him
for i, t in enumerate(np.arange(27.7, 30.4, .49)): add(t, 'impact-light-soft', -21, 0, .75)    # home, heavier
add(40.22, 'impact-medium-soft', -8); add(40.23, 'foley-wood-touch', -9, .1, .8); add(40.31, 'click-latch-soft', -18, 0, .9)   # the fist on the table, the cups jump
add(41.93, 'reverse-whoosh-medium-soft', -21)                                                   # the man rises in the wine
for i, t in enumerate((49.75, 50.67, 51.59)): add(t, 'foley-wood-touch', -17, .2, .55); add(t + .25, 'foley-fabric-slide', -22, .3, .7)   # three heaves on the rope
add(52.2, 'impact-deep-soft', -12)                                                             # the post stands
for i, t in enumerate(np.arange(53.5, 55.8, .34)): add(t, 'impact-light-soft', -19, .1, 1.25)      # the horse
add(56.5, 'foley-fabric-slide', -17, -.2); add(56.55, 'foley-fabric-slide', -19, .2, .9)        # the same bow, now for Mordecai
for i, t in enumerate((58.15, 58.42, 58.72)): add(t, 'foley-wood-touch', -25 + i, .5 - .2 * i, .7)   # the cap rolls in
add(59.15, 'impact-medium-soft', -15); add(59.42, 'foley-wood-touch', -23, .1, .8)             # and comes to rest
add(72.53, 'swipe-fast-soft', -23)                                                              # the comments run past
add(75.46, 'click-tap-soft', -13); add(76.38, 'impact-deep-soft', -11)                          # k.   and the light leaves him too
if OUT: add(86.208 + .12, 'foley-paper-slide', -13); add(86.208 + .74, 'impact-medium-soft', -13); add(86.208 + .74, 'foley-wood-touch', -14, 0, .8)   # the outro
# ================= mix
v = np.zeros((N, 2)); vo = A.load(os.environ['VOICE']);  
if CL:
    a, b, q = n_(CUT[0]), n_(CUT[1]), n_(.02); w = np.linspace(0, 1, q)[:, None]; vo = np.concatenate([vo[:a - q], vo[a - q:a] * (1 - w) + vo[b - q:b] * w, vo[b:]])  # both ends lie in silence, 20 ms overlap
k = min(N, len(vo)); v[:k] = vo[:k]; raw_rms = A.rms(v[:k][np.abs(v[:k]).max(1) > .02]); VG = db(float(os.environ.get('VG', -17.3 - raw_rms))); v *= VG; e = A.speaking(v / VG); sp = e > .85        # one constant volume for the whole voice, nothing else
music = A.hp(music[:N], 28); BED = float(os.environ.get('BED', -12.6)); music *= db(A.rms(v[sp]) + BED - A.rms(music[sp])); music *= db(-1.5 * e)[:, None] / db(-1.5)
fx = A.verb(fx, 1.4, .16, 4000)[:N]; out = v + music + fx; q = n_(.5); out[-q:] *= (np.linspace(1, 0, q) ** 1.3)[:, None]
o = sys.argv[1]; A.save(o, out); [A.save(o.replace('.wav', f'_{n}.wav'), x) for n, x in (('voice', v), ('music', music), ('fx', fx))]
P = np.abs(np.fft.rfft(music.mean(1))) ** 2; F = np.fft.rfftfreq(N, 1 / A.SR); band = lambda a, b: 100 * P[(F >= a) & (F < b)].sum() / P[F < 1500].sum()
pause = ~sp & (np.arange(N) > n_(1)) & (np.arange(N) < n_(56)); print('voice %.1f  music %.1f (%.1f under the voice, wanted 11 to 14.5)  in pauses %+.1f dB' % (A.rms(v[sp]), A.rms(music[sp]), A.rms(v[sp]) - A.rms(music[sp]), A.rms(music[pause]) - A.rms(music[sp])), ' <120 Hz %.0f  120-400 %.0f  400-1500 %.0f %% (62-68 / 23-29 / 8-11)' % (band(0, 120), band(120, 400), band(400, 1500)), ' peak %.2f' % np.abs(out).max(), len(E), 'effects')
lv = [A.rms(music[n_(a):n_(a + 5)]) for a in np.arange(2.5, T - 7, 5)]; print('  steady: loudest and quietest 5 s of the music are %.1f dB apart (at most 4)' % (max(lv) - min(lv))); assert max(lv) - min(lv) < 4
