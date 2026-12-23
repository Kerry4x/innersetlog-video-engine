"""post/audio.py: plays real recordings (post/samples, all CC0) and mixes. Lesson L68: computer-made plucks and effects sounded thin and fake; real recordings only."""
import numpy as np, subprocess, os, glob, re
from scipy import signal
SR = 48000; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'samples')
n_ = lambda s: int(round(s * SR)); db = lambda x: 10 ** (x / 20); rms = lambda x: 20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-12)
filt = lambda x, k, f, o=2: signal.sosfilt(signal.butter(o, f, k, fs=SR, output='sos'), x, axis=0)
lp = lambda x, f, o=2: filt(x, 'lowpass', f, o); hp = lambda x, f, o=2: filt(x, 'highpass', f, o)
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).reshape(-1, 2).astype(np.float64)
def save(p, x): from scipy.io import wavfile; wavfile.write(p, SR, x.astype(np.float32))
def put(dst, x, t, g=1.0):
    a = n_(t); s = max(0, -a); a = max(0, a); k = min(len(x) - s, len(dst) - a)
    if k > 0: dst[a:a + k] += x[s:s + k] * g
def pan(x, p): return x * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)]) * 1.414
_c = {}
def raw(name):
    """a recording, cut to where it starts, peak at 1"""
    if name not in _c: x = load(f'{D}/{name}.ogg'); m = np.abs(x).max(1); a = max(0, int(np.argmax(m > m.max() * .03)) - n_(.004)); _c[name] = x[a:] / m.max()
    return _c[name]
def note(inst, m, dur, vel=.6, attack=.0, release=.3, dark=None, seed=0):
    """nearest recorded note, moved at most a few semitones"""
    have = [int(re.search(r'_(\d+)\.ogg', p)[1]) for p in glob.glob(f'{D}/{inst}_*.ogg')]; q = min(have, key=lambda h: abs(h - m)); x = raw(f'{inst}_{q}'); r = 2 ** ((m - q) / 12); need = int(n_(dur) * r) + 2
    if len(x) < need and attack > 0:                                        # long string notes: loop the steady middle with a crossfade
        a, b, f = n_(1.6), min(len(x) - n_(.6), n_(4.6)), n_(.5); w = np.sin(np.linspace(0, np.pi / 2, f))[:, None]
        y = x[:b].copy()
        while len(y) < need: s = x[a:b].copy(); s[:f] *= w; y[-f:] *= w[::-1]; y = np.vstack([y[:-f], y[-f:] + s[:f], s[f:]])
        x = y
    i = np.arange(min(n_(dur), int((len(x) - 1) / r))) * r; x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    if dark: x = lp(x, dark)
    e = np.ones(len(x)); a = min(len(x) // 2, n_(attack)); rl = min(len(x) // 2, n_(release)); e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 1.5 if a else 1; e[len(e) - rl:] *= np.cos(np.linspace(0, np.pi / 2, rl)); return x * e[:, None] * vel
_ir = {}
def verb(x, size=2.4, wet=.25, dark=3500, seed=5):
    if (size, dark) not in _ir: n = n_(size); ir = np.random.default_rng(seed).standard_normal((n, 2)) * np.exp(-6.9 * np.arange(n) / SR / size)[:, None]; ir = lp(ir, dark); ir[:n_(.02)] *= np.linspace(0, 1, n_(.02))[:, None]; _ir[(size, dark)] = ir / np.sqrt((ir ** 2).sum(0))
    ir = _ir[(size, dark)]; return x * (1 - wet * .4) + np.stack([signal.oaconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1) * wet
def speaking(x, a=.04, r=.5):
    h = 480; m = np.sqrt(np.convolve(np.mean(x, 1) ** 2, np.ones(h) / h, 'same'))[::h]; y = np.zeros(len(m)); s = 0
    for i, o in enumerate(m > db(-42)): s += (float(o) - s) * (1 - np.exp(-h / SR / (a if o else r))); y[i] = s
    return np.interp(np.arange(len(x)), np.arange(len(y)) * h, y)
