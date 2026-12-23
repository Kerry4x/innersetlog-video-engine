"""post/audio.py: instruments, effects and mixing for No New Thing. Everything is synthesised here (numpy + scipy), so it is ours and free of licences. 48 kHz stereo float."""
import numpy as np, subprocess
from scipy import signal
SR = 48000
def n_(s): return int(round(s * SR))
def tt(n): return np.arange(n) / SR
def db(x): return 10 ** (x / 20)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def rng(s): return np.random.default_rng(s)
def noise(n, s=0): return rng(s).standard_normal(n)
def filt(x, kind, f, o=2): return signal.sosfilt(signal.butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
lp = lambda x, f, o=2: filt(x, 'lowpass', f, o); hp = lambda x, f, o=2: filt(x, 'highpass', f, o); bp = lambda x, a, b, o=2: filt(x, 'bandpass', [a, b], o)
def pan(x, p=0.0): return x if x.ndim == 2 else np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1) * 1.414
def ramp(n, a, r): e = np.ones(n); a, r = min(n, n_(a)), min(n, n_(r)); e[:a] *= np.linspace(0, 1, a) ** 0.7; e[n - r:] *= np.linspace(1, 0, r) ** 1.5; return e
def rms(x): return 20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-12)
def put(dst, x, t, g=1.0):
    a = n_(t); x = pan(x); s = max(0, -a); a = max(0, a); k = min(len(x) - s, len(dst) - a)
    if k > 0: dst[a:a + k] += x[s:s + k] * g
_ir = {}
def verb(x, size=2.2, wet=0.25, dark=4500, seed=5):
    if (size, dark, seed) not in _ir:
        n = n_(size); ir = rng(seed).standard_normal((n, 2)) * np.exp(-6.9 * tt(n) / size)[:, None]; ir = lp(ir, dark); ir[:n_(0.015)] *= np.linspace(0, 1, n_(0.015))[:, None]; _ir[(size, dark, seed)] = ir / np.sqrt((ir ** 2).sum(0))
    ir = _ir[(size, dark, seed)]; x = pan(x); return x * (1 - wet * 0.5) + np.stack([signal.oaconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1) * wet

# ---------- instruments ----------
def harp(m, dur=2.6, vel=0.7, seed=0, soft=0.0):
    """a plucked gut string (Karplus-Strong): the lyre. A fractional delay keeps it in tune."""
    n = n_(dur); f = hz(m); P = SR / f - 0.5; N = int(P); fr = P - N; b = np.zeros(n); k = N + 1; ex = lp(noise(k, seed + m), 1400 + 3800 * vel * (1 - soft)); pos = max(1, int(k * 0.22)); ex = ex - np.roll(ex, pos) * 0.8; b[:k] = ex / (np.abs(ex).max() + 1e-9)
    g = 10 ** (-3 / (f * (1.3 + 260 / f))); a = np.zeros(N + 3); a[0] = 1; h = np.convolve([0.5, 0.5], [1 - fr, fr]); a[N:N + 3] -= g * h
    y = signal.lfilter([1], a, b); body = bp(y, 180, 420) * 0.35; y = hp(y + body, 60) * ramp(n, 0.001, min(0.4, dur * 0.3)); return y / (np.abs(y).max() + 1e-9) * vel * 0.8
def piano(m, dur=3.0, vel=0.6):
    """a felt piano: soft hammer, few overtones, the modern voice of the same tune"""
    n = n_(dur); t = tt(n); f = hz(m); y = 0
    for h, a in [(1, 1), (2, 0.34), (3, 0.16), (4, 0.07), (5, 0.03)]:
        for d in (-0.0005, 0.0006): y = y + a * np.sin(2 * np.pi * f * h * (1 + d) * np.sqrt(1 + 0.0003 * h * h) * t) * np.exp(-t * (0.55 + 0.35 * h) * (f / 220) ** 0.45)
    y *= np.minimum(1, t / 0.009); thud = lp(noise(n, m), 500) * np.exp(-t / 0.018) * 0.5; return lp(y * 0.4 + thud * vel * 0.25, 2600) * ramp(n, 0.001, 0.3) * vel
def flute(m, dur, vel=0.5, seed=0):
    """a shepherd's pipe: breath, a slow vibrato, a soft start"""
    n = n_(dur); t = tt(n); vib = 1 + 0.0045 * np.sin(2 * np.pi * 4.8 * t) * np.clip((t - 0.25) / 0.4, 0, 1); ph = 2 * np.pi * np.cumsum(hz(m) * vib * (1 - 0.012 * np.exp(-t / 0.04))) / SR
    y = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph); br = bp(noise(n, seed + m), hz(m) * 0.9, min(9000, hz(m) * 3)) * 0.10; return (y * 0.5 + br) * ramp(n, 0.07, min(0.22, dur * 0.35)) * vel
def strings(notes, dur, vel=0.5, dark=900, seed=0, a=0.6, r=0.8):
    """low string section: detuned saws, filtered dark"""
    n = n_(dur); t = tt(n); R = rng(seed); L = np.zeros((n, 2))
    for m in notes:
        for k in range(5):
            f = hz(m) * (1 + (k - 2) * 0.0022) * (1 + 0.0012 * np.sin(2 * np.pi * (4 + R.random()) * t + 6 * R.random())); ph = np.cumsum(f) / SR + R.random(); H = max(3, min(22, int(3500 / hz(m)))); y = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, H)); L += pan(y * 0.1, (k - 2) * 0.35)
    return lp(L, dark, 2) * ramp(n, a, r)[:, None] * vel
def drum(kind='frame', vel=0.7, seed=0):
    """frame drum (hand), low war drum, soft kick, shaker, brush"""
    if kind == 'shaker': n = n_(0.09); return hp(noise(n, seed), 6000) * np.hanning(n) * vel * 0.25
    if kind == 'brush': n = n_(0.22); return bp(noise(n, seed), 1800, 7000) * np.exp(-tt(n) / 0.055) * np.minimum(1, tt(n) / 0.006) * vel * 0.3
    f0, f1, tau, d = dict(frame=(150, 92, 0.20, 0.7), war=(95, 44, 0.42, 1.5), kick=(110, 48, 0.13, 0.4), edge=(330, 240, 0.06, 0.25))[kind]; n = n_(d); t = tt(n); y = np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / 0.03)) / SR) * np.exp(-t / tau); sk = bp(noise(n, seed), 300, 2400) * np.exp(-t / 0.022) * 0.45; return (y + sk) * np.minimum(1, t / 0.0015) * vel
def bass(m, dur=0.9, vel=0.6): n = n_(dur); t = tt(n); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.2) + lp(noise(n, m), 900) * np.exp(-t / 0.01) * 0.3) * np.exp(-t / (dur * 0.55)) * ramp(n, 0.004, 0.08) * vel

# ---------- effects: every one is an action you can see ----------
def _bands(n, seed, parts): return sum(bp(noise(n, seed + i), a, b) * g for i, (a, b, g) in enumerate(parts))
def step(ground='stone', seed=0):
    n = n_(0.26); t = tt(n); R = rng(seed); v = 0.85 + 0.3 * R.random()
    if ground == 'sand': return bp(noise(n, seed), 700, 4200) * (np.exp(-((t - 0.05) / 0.035) ** 2) + 0.6 * np.exp(-((t - 0.13) / 0.03) ** 2)) * 0.5 * v
    return (np.sin(2 * np.pi * (88 + 10 * R.random()) * t) * np.exp(-t / 0.035) + bp(noise(n, seed), 500, 2600) * np.exp(-t / 0.016) * 0.7 + bp(noise(n, seed + 1), 1500, 5000) * np.exp(-((t - 0.085) / 0.02) ** 2) * 0.12) * 0.6 * v
def cloth(dur=0.4, seed=0): n = n_(dur); t = tt(n); return bp(noise(n, seed), 900, 6500) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6 * (0.7 + 0.3 * lp(noise(n, seed + 1), 30) / 0.04).clip(0, 1.5) * 0.35
def paper(dur=0.45, seed=0):
    n = n_(dur); t = tt(n); R = rng(seed); y = bp(noise(n, seed), 1800, 9000) * np.sin(np.pi * t / dur) ** 1.2 * 0.22
    for _ in range(int(dur * 60)): a = int(R.random() * n * 0.9); k = min(n - a, n_(0.006)); y[a:a + k] += hp(R.standard_normal(k), 2500) * np.exp(-np.arange(k) / (k * 0.25)) * R.random() * 0.4 * np.sin(np.pi * a / n)
    return y
def wipe(dur=0.55, seed=0):
    """a big sheet of paper sweeping past"""
    n = n_(dur); t = tt(n); e = np.exp(-((t - dur * 0.45) / (dur * 0.2)) ** 2); lo = bp(noise(n, seed), 250, 1400) * e; hi = bp(noise(n, seed + 1), 2200, 8500) * np.exp(-((t - dur * 0.5) / (dur * 0.17)) ** 2); y = lo * 0.7 + hi * 0.3 + paper(dur, seed + 2) * 0.8; p = np.linspace(-0.7, 0.7, n); return np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], 1)
def bell(f=640, seed=0):
    """a small sheep bell: beaten metal, dull, short"""
    n = n_(0.9); t = tt(n); return sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / d) for r, a, d in [(1, 1, 0.22), (1.52, 0.6, 0.16), (2.41, 0.45, 0.10), (3.3, 0.25, 0.06), (4.7, 0.12, 0.03)]) * np.minimum(1, t / 0.0015) * 0.35
def arrow(dur=0.27, seed=0): n = n_(dur); t = tt(n); u = t / dur; f = 2600 - 1300 * u; c = np.sin(2 * np.pi * np.cumsum(f) / SR); return (bp(noise(n, seed), 1200, 5200) * 0.6 + c * lp(noise(n, seed + 1), 400) * 3) * u ** 1.8 * ramp(n, 0.02, 0.008) * 0.32
def thunk(kind='wood', seed=0): n = n_(0.4); t = tt(n); f = 210 if kind == 'wood' else 120; return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.04) + np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t / 0.02) * (0.6 if kind == 'wood' else 0.1) + bp(noise(n, seed), 400, 3000) * np.exp(-t / 0.009) + np.sin(2 * np.pi * 34 * t) * np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.09) * (0.25 if kind == 'wood' else 0)) * 0.6
def bow(seed=0): n = n_(0.25); t = tt(n); return (np.sin(2 * np.pi * 185 * t * (1 - 0.1 * t)) * np.exp(-t / 0.05) + bp(noise(n, seed), 800, 3500) * np.exp(-t / 0.012) * 0.5) * 0.35
def clatter(seed=0):
    y = np.zeros(n_(0.8)); R = rng(seed)
    for a, g in [(0, 1), (0.11, 0.55), (0.18, 0.4), (0.24, 0.25), (0.28, 0.15)]: k = n_(0.18); t = tt(k); f = 380 + 160 * R.random(); x = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t / 0.028) + bp(R.standard_normal(k), 700, 4000) * np.exp(-t / 0.007) * 0.6; i = n_(a); y[i:i + k] += x * g * 0.45
    return y
def creak(dur=0.5, seed=0): n = n_(dur); t = tt(n); f = 26 + 14 * np.sin(np.pi * t / dur); p = (np.cumsum(f) / SR) % 1; pul = np.exp(-p * 9); return bp(pul * (0.7 + 0.3 * noise(n, seed)), 260, 1500) * np.sin(np.pi * t / dur) ** 0.8 * 0.6
def pat(seed=0): n = n_(0.3); t = tt(n); return (np.sin(2 * np.pi * 105 * t) * np.exp(-t / 0.05) + bp(noise(n, seed), 300, 1700) * np.exp(-t / 0.02) * 0.7) * 0.6
def clink(f=2350, seed=0): n = n_(0.5); t = tt(n); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in [(1, 1, 0.07), (1.58, 0.7, 0.05), (2.3, 0.4, 0.03), (0.52, 0.35, 0.04)]) * 0.16
def tick(seed=0, soft=True): n = n_(0.03); t = tt(n); return (np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.003) + bp(noise(n, seed), 1500, 6000) * np.exp(-t / 0.002)) * 0.22
def swipe(seed=0): n = n_(0.2); t = tt(n); return bp(noise(n, seed), 2500, 8000) * np.sin(np.pi * t / 0.2) ** 2 * 0.10
def lock(): n = n_(0.12); t = tt(n); return (np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.006) + bp(noise(n, 3), 900, 5000) * np.exp(-t / 0.004)) * 0.35 + np.roll(np.sin(2 * np.pi * 620 * t) * np.exp(-t / 0.008) * 0.25, n_(0.045))
def boom(vel=1.0, dur=2.6): n = n_(dur); t = tt(n); y = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.5) + lp(noise(n, 8), 260) * np.exp(-t / 0.18) * 1.4 + bp(noise(n, 9), 500, 2500) * np.exp(-t / 0.03) * 0.3; return verb(y * vel * 0.8, 2.6, 0.45, 1800)
def rise(dur=1.4): n = n_(dur); t = tt(n); u = t / dur; return pan((bp(noise(n, 4), 300, 1600) * 0.3 + np.sin(2 * np.pi * np.cumsum(55 + 55 * u ** 2) / SR) * 0.7) * u ** 2.6 * ramp(n, 0.1, 0.012))
# beds
def _loop(x, dur): r = int(np.ceil(n_(dur) / len(x))) + 1; f = n_(0.4); y = np.zeros((r * (len(x) - f) + f, 2)); w = np.linspace(0, 1, f)[:, None] ** 0.5; z = x.copy(); z[:f] *= w; z[-f:] *= w[::-1]; [y.__setitem__(slice(i * (len(x) - f), i * (len(x) - f) + len(x)), y[i * (len(x) - f):i * (len(x) - f) + len(x)] + z) for i in range(r)]; return y[:n_(dur)]
def bed(name, dur, seed=0):
    n = n_(6); t = tt(n); two = lambda f: np.stack([f(seed), f(seed + 50)], 1); sw = lambda s, f=0.4: (0.65 + 0.35 * np.sin(2 * np.pi * f * t / 1.0 + s))
    if name == 'wind': x = two(lambda s: bp(noise(n, s), 180, 900) * sw(s, 1 / 3)) * 0.5
    elif name == 'room': x = two(lambda s: lp(noise(n, s), 260)) * 0.6
    elif name == 'fire':
        x = two(lambda s: lp(noise(n, s), 420)) * 0.25; R = rng(seed + 9)
        for _ in range(60): a = int(R.random() * (n - 900)); k = 60 + int(500 * R.random() ** 2); x[a:a + k] += pan(hp(R.standard_normal(k), 1200) * np.exp(-np.arange(k) / (k * 0.2)) * R.random() ** 2 * 1.1, R.uniform(-0.4, 0.4))
    elif name == 'crickets': x = np.stack([np.sin(2 * np.pi * f * t) * (np.sin(2 * np.pi * 27 * t) > 0.1) * (np.sin(2 * np.pi * r * t + p) > 0.35) for f, r, p in ((4300, 4 / 3, 0), (4650, 7 / 6, 2))], 1) * 0.18; x = lp(x, 7000) + bed('wind', 6, 3)[:n] * 0.2
    elif name == 'birds':
        x = bed('wind', 6, 5)[:n] * 0.35; R = rng(seed + 4)
        for _ in range(6):
            a = R.random() * 5; p = R.uniform(-0.8, 0.8); f0 = R.uniform(2600, 4200)
            for j in range(int(R.integers(2, 5))): k = n_(0.07); u = tt(k) / 0.07; put(x, pan(np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.18 * np.sin(np.pi * u + j))) / SR) * np.hanning(k) * 0.12, p), a + j * 0.12)
    elif name == 'cafe':
        x = np.zeros((n, 2)); R = rng(seed + 2)
        for v in range(9): s = signal.lfilter([1], [1, -0.97], (np.cumsum(np.full(n, R.uniform(95, 210)) * (1 + 0.05 * np.sin(2 * np.pi * R.integers(1, 4) / 6 * 2 * t))) / SR % 1 < 0.1) * 1.0); g = np.clip(np.interp(t, np.linspace(0, 6, 37), np.r_[R.random(36), 0]) - 0.35, 0, 1) * 1.5; x += pan(bp(s, 280, 950) * g * 0.05, R.uniform(-0.9, 0.9))
        x = verb(x, 1.2, 0.6, 2500) + bed('room', 6, 7)[:n] * 0.25
        for a in (1.3, 3.9): put(x, pan(clink(2900 + 300 * a) * 0.22, 0.6), a)
    elif name == 'night': x = two(lambda s: lp(noise(n, s), 170)) * 0.7 + pan(np.sin(2 * np.pi * 100 * t) * 0.012 + np.sin(2 * np.pi * 200 * t) * 0.006)
    return _loop(x, dur) if dur > 6 else x[:n_(dur)]
def load(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).reshape(-1, 2).astype(np.float64)
def save(path, x): from scipy.io import wavfile; wavfile.write(path, SR, x.astype(np.float32))
def envelope(x, a=0.03, r=0.35):
    """0..1 how much the voice is speaking (fast to rise, slow to fall), for ducking"""
    h = 480; m = np.sqrt(np.convolve(np.mean(x, 1) ** 2, np.ones(h) / h, 'same'))[::h]; on = m > db(-42); y = np.zeros(len(on)); s = 0
    for i, o in enumerate(on): c = a if o else r; s += ((1.0 if o else 0.0) - s) * (1 - np.exp(-h / SR / c)); y[i] = s
    return np.interp(np.arange(len(x)), np.arange(len(y)) * h, y)
