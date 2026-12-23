#!/usr/bin/env python3
"""The David short: score, sound effects and mix.   python3 production/david/finish/sound.py OUT.wav
Idea: one tune in two eras. David was a harp player, so the Bible half is a plucked harp; the modern half plays the SAME tune on a felt piano ("same human, new package"). They meet at the end."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../post'))
import numpy as np, audio as A
from audio import put, pan, db, verb
D = 2453 / 24; N = A.n_(D); mus = np.zeros((N + A.n_(4), 2)); fx = np.zeros_like(mus); amb = np.zeros_like(mus)
CALL = [(81, 1.5), (86, .5), (84, 1), (81, 1), (79, 1), (77, .5), (79, .5), (81, 2)]; ANSW = [(81, 1.5), (82, .5), (81, 1), (79, 1), (77, 1), (76, 1), (74, 2)]   # the tune, D minor
MAJ = {77: 78, 82: 83, 84: 85}
def tune(inst, notes, t0, beat, vel=.5, tr=0, p=0., end=1e9, maj=False, ring=2.4):
    t = t0
    for i, (m, b) in enumerate(notes):
        if t >= end: break
        m = MAJ.get(m, m) if maj else m; put(mus, pan(inst(m + tr, min(max(ring, b * beat * 1.5), D + 3 - t), vel * (1.08 if i % 3 == 0 else .9)), p), t); t += b * beat
    return t
def chord(inst, notes, t, roll=.045, vel=.45, dur=3., p=0.): [put(mus, pan(inst(m, dur, vel * (1 - .06 * i)), p + (i - 1.5) * .15), t + i * roll) for i, m in enumerate(notes)]
Dm, Bb, Gm, Am, F, C, Dmaj, G, As = [50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 58, 62], [45, 52, 60, 64], [41, 53, 57, 60], [48, 52, 55, 64], [50, 57, 62, 66], [43, 50, 59, 62], [45, 52, 57, 61]
def arps(inst, seq, t0, beat, per, vel=.34, end=1e9, pat=(0, 1, 2, 3, 2, 1), p=-.2):
    t = t0
    for c in seq:
        for k in range(per):
            if t < end: put(mus, pan(inst(c[pat[k % len(pat)]], 2.2, vel * (1.15 if k == 0 else .85)), p), t)
            t += beat
    return t
S = lambda notes, t, dur, vel=.4, dark=800, a=.6, r=.8: put(mus, A.strings(notes, dur, vel, dark, int(t * 7), a, r), t)
dr = lambda k, t, v: put(mus, A.drum(k, v, int(t * 100)), t)
# --- 0 to 9.5  the king's court: a low drone, the harp states the tune
S([38, 45], 0, 9.8, .42, 420, .3, 1.2); dr('war', 0.0, .55); b = .59
chord(A.harp, Dm, 0.05, .06, .42); tune(A.harp, CALL, 1.18, b, .42, end=7.0, p=.15); arps(A.harp, [Dm, Bb], 2.36, b, 4, .26, 7.0); chord(A.harp, Bb, 7.10, .05, .36); chord(A.harp, As, 8.46, .05, .40)
# --- 9.5 to 20  months earlier: the secret. Lower and closer, a hand drum; it tightens into the battle
S([38, 50], 9.48, 6.0, .34, 500); arps(A.harp, [Dm, Dm, Gm, As], 9.62, .36, 4, .34, 15.2, (0, 2, 1, 2))
for i, t in enumerate(np.arange(9.62, 15.2, .72)): dr('frame', t, .30); dr('edge', t + .54, .12)
S([38, 41], 15.32, 1.75, .55, 900, .1, .25)
for i, t in enumerate(np.arange(15.32, 16.85, .19)): dr('war' if i % 4 == 0 else 'frame', t, .32 + .03 * i)
chord(A.harp, [58, 62, 65, 70, 74], 17.24, .05, .40); chord(A.harp, [57, 60, 65, 69, 72], 17.92, .05, .34); [dr('shaker', t, .5) for t in np.arange(17.24, 18.5, .17)]
S([38, 45], 18.56, 1.7, .32, 420); tune(A.harp, ANSW[4:], 18.60, .42, .34)
# --- 20 to 24.5  Nathan says nothing of it. Almost empty
S([38], 19.98, 4.6, .36, 360); [put(mus, pan(A.harp(m, 3, v), p), t) for m, t, v, p in ((74, 20.52, .34, .2), (81, 21.08, .30, -.1), (76, 22.66, .30, .15), (62, 23.92, .32, 0))]
# --- 24.5 to 37.5  the parable: a shepherd's pipe has the tune, F major, warm
b = .46; arps(A.harp, [F, C, Bb, F, Bb, Gm, F], 24.46, b / 1.0, 4, .30, 36.6, (0, 1, 2, 3)); t = 24.46
for m, bt in [(77, 1.5), (81, .5), (79, 1), (77, 1), (76, 1), (74, .5), (76, .5), (77, 2), (72, 1), (74, 1), (77, 1)]:
    if t < 29.9: put(mus, pan(verb(A.flute(m, bt * b * 1.02, .26, int(m)), 1.6, .35), .25), t)
    t += bt * b
S([43, 50, 58], 29.96, 3.0, .46, 650, .15, 1.0); S([41, 48, 57], 33.0, 4.4, .34, 700, 1.0, 1.0)
for m, t, d in ((72, 33.12, .8), (74, 33.95, .5), (77, 34.55, 1.2), (76, 35.95, .5), (74, 36.45, .4), (72, 36.86, .7)): put(mus, pan(verb(A.flute(m, d, .24, int(m)), 1.8, .4), .2), t)
# --- 37.5 to 48.8  David is furious: low strings push, war drum
for t0, ch in ((37.48, [38, 45, 53]), (39.38, [34, 46, 53]), (41.46, [31, 43, 50]), (42.94, [33, 45, 49]), (44.56, [38, 45, 53]), (46.48, [34, 46, 53])): S(ch, t0, 2.4, .52, 620, .12, .5)
dr('war', 37.48, .85)
for i, t in enumerate(np.arange(38.68, 48.7, .60)): dr('war' if i % 2 == 0 else 'frame', t, .26 if t < 43 else .34)
[dr('frame', t, .62) for t in (47.66, 47.92, 48.18, 48.44)]                       # four times over: four knocks
# --- 48.8 to 52.4  the trap shuts: strings thin out, then nothing under "Thou art the man."
S([50, 51], 48.84, 1.75, .40, 1100, .9, .08)
# --- 52.4 to 62.5  today: the same tune on a soft piano, a light beat
b = .54; P = A.piano; tune(P, CALL, 52.50, b, .50, -12, .1, ring=2.0); tune(P, ANSW, 52.50 + 8 * b, b, .46, -12, .1, ring=2.0, end=61.0)
for i, (t, r) in enumerate(zip(np.arange(52.50, 62.2, b * 2), [38, 34, 41, 36, 38, 34, 43, 45, 38, 34])):
    put(mus, A.bass(r + 12 if r < 36 else r, .95, .42), t); put(mus, A.bass(r + 19 if r < 36 else r + 7, .4, .26), t + b * 1.5); dr('kick', t, .42); dr('brush', t + b, .55); [dr('shaker', t + k * b / 2, .5 if k % 2 else .3) for k in range(4)]
# --- 62.5 to 68.9  then it happens to you: the beat drops out, night, the tune loses its way
S([38, 45, 53], 62.54, 4.3, .30, 520, .9, .8); [put(mus, pan(P(m, 3, v), p), t) for m, t, v, p in ((69, 62.62, .42, .1), (74, 63.50, .36, .2), (72, 64.02, .34, 0), (68, 64.98, .36, -.1), (65, 65.92, .32, .1))]
[put(mus, A.bass(38 if i % 4 < 2 else 34 + 12, .3, .34), t) for i, t in enumerate(np.arange(66.66, 68.8, .27))]; S([46, 53], 66.66, 2.3, .28, 600)
# --- 68.9 to 78  he defends it: short, stubborn notes
b = .42
for i, t in enumerate(np.arange(68.86, 77.55, b)): put(mus, A.bass([38, 38, 41, 38, 43, 43, 41, 40][i % 8], .34, .40), t); (i % 2 and put(mus, pan(P([65, 62, 67, 64][i // 2 % 4], .5, .30), .2), t)); dr('shaker', t + b / 2, .4); (i % 4 == 0 and dr('kick', t, .36)); (i % 4 == 2 and dr('brush', t, .45))
S([45, 49, 52], 75.08, 2.75, .36, 900, 1.4, .15)
# --- 78 to 89.7  why he told a story first: harp and piano together
b = .56; tune(A.harp, CALL, 78.16, b, .40, 0, .3, end=83.3); tune(P, CALL, 78.16, b, .32, -12, -.2, end=83.3, ring=2.); arps(A.harp, [Dm, Bb], 78.16, b, 4, .22, 82.6); S([38, 45], 78.10, 5.7, .28, 480)
S([34, 46], 83.92, 2.3, .32, 460); put(mus, P(62, 3, .36), 84.0); put(mus, P(58, 3, .32), 85.32); b = .47
for i, t in enumerate(np.arange(86.18, 89.4, b)): put(mus, A.bass([38, 38, 41, 38, 43, 43, 41][i % 7], .34, .34), t); dr('shaker', t + b / 2, .32)
# --- 89.7 to 96.2  he could have argued. The confession is almost bare
S([38, 45], 89.68, 4.6, .36, 420, .7, 1.4); put(mus, pan(A.harp(62, 3, .34), 0), 90.98); put(mus, pan(A.harp(69, 3, .32), .2), 92.16); [put(mus, pan(A.harp(m, 3.2, .30), .1), t) for m, t in ((74, 95.78), (69, 95.90))]
# --- 96.2 to the end  the tune comes home in D major, both instruments
b = .52; S([43, 50, 59], 96.20, 2.6, .28, 620, .8, .8); S([45, 52, 57], 98.58, 1.9, .28, 620, .5, .6); S([38, 45, 54, 57], 100.30, 5.0, .34, 900, .4, 3.0)
tune(A.harp, ANSW, 96.30, b, .38, 0, .25, maj=True); tune(P, ANSW, 96.30, b, .32, -12, -.2, maj=True, ring=2.2); chord(A.harp, Dmaj + [69, 74], 101.02, .07, .46, 4.0); chord(P, [38, 50, 57, 66], 101.02, .03, .34, 4.0)
mus = verb(mus, 2.4, .30, 4200)

# ================= sound effects: (time, sound, level in dB peak, pan) - each on an action you can see =================
E = []; add = lambda t, x, g, p=0.: E.append((t, x, g, p))
for i, t in enumerate((.25, .78, 1.30, 1.80)): add(t, A.step('sand', i), -25, .2)                                  # Nathan crosses the yard
for i, t in enumerate((2.20, 2.72, 3.24, 3.70)): add(t, verb(A.step('stone', i), 1.2, .35), -23, -.2 + i * .06)    # and the stone floor
add(5.42, A.bell(610, 1), -22, .1); add(6.28, A.bell(610, 2), -26, .1); add(7.02, A.cloth(.3, 1), -30)
add(12.98, A.paper(.35, 1), -21, .1); add(13.52, A.paper(.3, 2), -23, .2); add(14.52, A.paper(.4, 3), -22, -.1)    # the message, the letter
[add(t, A.step('sand', 20 + i), -25, p) for i, (t, p) in enumerate(((15.45, -.7), (15.52, .7), (15.62, -.6), (15.72, .6), (15.80, -.8), (15.88, .8)))]     # his own men step away
for i, (a, h, k) in enumerate(((15.98, 16.25, 'wood'), (16.14, 16.41, 'wood'), (16.36, 16.62, 'body'), (16.54, 16.80, 'body'))): add(a - .02, A.bow(i), -24, .6); add(a, A.arrow(h - a, i), -21, .35); add(h, A.thunk(k, i), -13, -.05)
add(16.94, A.pat(5), -19, -.1); add(17.10, A.clatter(2), -19, .3); [add(t, A.clink(3300, i), -30, p) for i, (t, p) in enumerate(((17.3, .5), (17.64, -.5), (17.98, .5), (18.3, -.4)))]
add(23.28, A.cloth(.32, 4), -21, .1); [add(t, A.bell(f, i), g, p) for i, (t, f, g, p) in enumerate(((24.70, 560, -27, -.6), (25.12, 690, -30, .6), (25.9, 610, -30, .3), (27.70, 640, -24, .1), (28.6, 640, -28, .1)))]
add(25.90, A.step('sand', 30), -27, .5); add(26.22, A.step('sand', 31), -26, .4); add(26.52, A.step('sand', 32), -25, .3)          # the guest arrives
add(29.98, A.cloth(.42, 6), -19, .2); add(30.34, A.bell(640, 8), -19, .1); add(30.48, A.bell(640, 9), -23, .15); add(30.62, A.bell(640, 10), -27, .2)           # the lamb is taken
add(33.42, A.clink(1150, 1), -26, .15); add(33.92, A.clink(1100, 2), -29, .15); add(34.6, A.cloth(.45, 8), -28)
add(41.70, A.creak(.55, 1), -20, .1); add(41.84, A.pat(7), -21); add(43.72, A.boom(.6, 1.8), -17)                  # his fist closes; "die."
add(49.12, A.pat(9), -15, .05); add(49.18, A.thunk('wood', 9), -22, .05); add(50.28, A.cloth(.35, 11), -20, -.1)          # the hand comes down; the finger goes up
add(49.75, A.rise(.92), -20); add(51.78, A.boom(1.0, 2.6), -7)                                                 # silence, the line, and then the blow lands
[add(t, A.swipe(i), -24, .1) for i, t in enumerate((53.98, 54.50, 54.95))]; add(55.28, A.lock(), -19); add(56.98, A.clink(2300, 4), -27, .2)
add(59.66, A.paper(.2, 9), -25); add(60.2, A.clink(2500, 5), -26, -.2); [add(t, A.swipe(7 + i), -28, .1) for i, t in enumerate((63.15, 63.85, 65.50))]
A1, C1 = "You're right.", 'I had a lot going on'; tt = 66.72 + len(A1) * .055; t0 = tt + .15; tc = t0 + len(A1) * .016 + .13   # the message he types, deletes and types again (same timing as modern.html)
[add(66.72 + i * .055, A.tick(i), -17) for i in range(len(A1))]; [add(t0 + i * .032, A.tick(40 + i), -22) for i in range(len(A1) // 2)]; [add(tc + i * .047, A.tick(60 + i), -17) for i in range(len(C1)) if tc + i * .047 < 68.8]
add(71.66, A.cloth(.3, 14), -26); add(73.12, A.cloth(.4, 15), -23); add(73.62, A.cloth(.3, 16), -25); add(76.56, A.pat(12), -21, .1); add(76.60, A.clink(2100, 6), -22, .1)     # arms cross; the hands meet over the cup
add(79.64, A.bell(610, 12), -21, .1); add(86.20, A.cloth(.25, 18), -26); add(86.44, A.tick(3), -20); add(87.80, A.cloth(.35, 19), -25); add(88.95, A.pat(14), -27); add(96.66, A.pat(16), -27, .05); add(99.0, A.cloth(.4, 20), -29, -.1)
WIPES = [9.48, 19.98, 24.46, 52.44, 78.10]; [add(t - .25, A.wipe(.55, i * 3), -17) for i, t in enumerate(WIPES)]
add(37.46, A.boom(.7, 1.6), -13)
for t, x, g, p in E: x = pan(x, p) if x.ndim == 1 else x; put(fx, x / np.abs(x).max() * db(g), t)
# rooms: a quiet place under every shot, faded over the cuts
for a, b, nme, g in ((0, 2, 'birds', -40), (2, 5.32, 'fire', -44), (5.32, 7.06, 'birds', -40), (7.06, 9.48, 'fire', -45), (9.48, 12.54, 'crickets', -44), (12.54, 15.32, 'fire', -45), (15.32, 17.22, 'wind', -38), (17.22, 19.98, 'birds', -42), (19.98, 24.46, 'fire', -44), (24.46, 33.1, 'birds', -40),
                     (33.1, 35.9, 'room', -46), (35.9, 37.48, 'crickets', -44), (37.48, 50.6, 'fire', -45), (52.44, 53.82, 'cafe', -40), (53.82, 56.94, 'night', -44), (56.94, 62.54, 'cafe', -39), (62.54, 68.86, 'night', -42), (68.86, 78.1, 'cafe', -41), (78.1, 86.18, 'fire', -45), (86.18, 89.68, 'cafe', -41), (89.68, D, 'fire', -46)):
    x = A.bed(nme, b - a + .24, int(a)); x = x / 10 ** (A.rms(x) / 20) * db(g); put(amb, x * A.ramp(len(x), .12, .12)[:, None], a - .12)
# ================= mix =================
vo = A.load('assets/voice/david_vo.mp3'); v = np.zeros((N, 2)); k = min(N, len(vo)); v[:k] = vo[:k]; e = A.envelope(v)
VG = db(float(os.environ.get('VG', 4.6)))                      # the voice itself is untouched: one constant volume change
mus = mus[:N] / 10 ** (A.rms(mus[:N]) / 20) * db(-27.5); duck = db(-6.0 * e)[:, None]; mus *= duck                      # music sits well under the words and lifts in the pauses
hush = np.ones(N); h = lambda a, b, g: hush.__setitem__(slice(A.n_(a), A.n_(b)), g); h(50.60, 51.76, .0); hush = np.convolve(hush, np.ones(2400) / 2400, 'same')[:, None]; mus *= hush; amb = amb[:N] * hush
fx = fx[:N]; out = v * VG + mus + fx + amb; tail = np.ones(N); q = A.n_(.35); tail[-q:] = np.linspace(1, 0, q) ** 1.5; out *= tail[:, None]
o = sys.argv[1] if len(sys.argv) > 1 else 'mix.wav'; A.save(o, out)
for nme, x in (('voice', v * VG), ('music', mus), ('fx', fx), ('amb', amb)): A.save(o.replace('.wav', f'_{nme}.wav'), x)
sp = e > .8; print('RMS while the voice speaks: voice %.1f  music %.1f  fx %.1f  rooms %.1f dB' % tuple(A.rms(x[sp]) for x in (v * VG, mus, fx, amb)), '| music in pauses %.1f' % A.rms(mus[e < .2]), '| peak %.2f' % np.abs(out).max(), '|', len(E), 'effects')
