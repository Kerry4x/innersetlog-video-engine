"""post/captions.py: cut-paper captions (Kerry's choice, 2026-12-23: option 8, spoken word in one solid warm amber, NO brown outline). White letters cut from paper, each a little crooked, with a soft neutral shadow.
phrases(words) groups [start, end, text] into short lines; frame(t) returns (RGBA image, x, y) to lay over a 1080x1920 frame."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, os, random
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts'); W, Y, MAXW, SIZE = 1080, 1452, 930, 122
WHITE, SPOKEN = (255, 253, 247), (255, 175, 77)   # one solid colour, the exact middle of the yellow (255,200,92) and the orange (255,150,64) Kerry liked
K = int(os.environ.get('SCALE', 1))                 # 2 = draw everything for 2160x3840; the layout numbers stay in 1080 units
WEAK = set('a an the to of for his her our my your in with and but that he she we you i it was were had has have is are from by as at so be just would could should another huge single direct'.split())
def phrases(words, hold=.35, keep=()):
    """Break the script into lines the way a person would: a line ends where the sentence breathes, never on a weak word (the, a, of, his), no lonely words. keep = start times of lines that must stay whole."""
    F = ImageFont.truetype(FD + '/LilitaOne.ttf', SIZE); n = len(words); clean = lambda w: w.strip('“”.,?!:').lower(); INF = 1e9
    def cost(a, b):
        c = words[a:b]; end0 = c[-1][2][-1]; k = len(c); w = sum(F.getlength(x[2]) for x in c) + 32 * (k - 1)
        kp = any(abs(c[0][0] - q) < .02 and end0 in "”" for q in keep)
        if (k > 5 or w > MAXW * 1.18) and not kp: return INF
        inner = sum(x[2][-1] in '.?!”' for x in c[:-1]) * 60 + sum(x[2][-1] in ',:' for x in c[:-1]) * 14 + sum(q[0] - p[1] > .28 for p, q in zip(c, c[1:])) * 14
        end = c[-1][2][-1]; stop = end in '.,?!”:'; last = b == n or words[b][0] - c[-1][1] > .28
        return inner + {1: 9, 2: 2, 3: 0, 4: 1.5, 5: 5}[k] + (0 if stop or last else 3) + (9 if not stop and clean(c[-1][2]) in WEAK else 0) + max(0, w - MAXW) / 25 - (100 if kp else 0)
    best = [0] + [INF] * n; prev = [0] * (n + 1)
    for b in range(1, n + 1):
        for a in range(max(0, b - 5), b):
            v = best[a] + cost(a, b)
            if v < best[b]: best[b], prev[b] = v, a
    cut = [n]
    while cut[-1]: cut.append(prev[cut[-1]])
    out = [words[a:b] for a, b in zip(cut[::-1], cut[::-1][1:])]
    return [dict(words=c, t0=c[0][0], t1=min(c[-1][1] + hold, out[k + 1][0][0] if k + 1 < len(out) else 1e9)) for k, c in enumerate(out)]
class Captions:
    def __init__(s, words, y=None, keep=()): s.P = phrases(words, keep=keep); s.cache = {}; s.y = y or (lambda t: Y)
    def _letters(s, k, act):
        if (k, act) in s.cache: return s.cache[(k, act)]
        ws = [w[2] for w in s.P[k]['words']]; W, MAXW, SIZE = 1080 * K, 930 * K, 122 * K; F = ImageFont.truetype(FD + '/LilitaOne.ttf', SIZE); gap = 32 * K; tot = sum(F.getlength(w) for w in ws) + gap * (len(ws) - 1)
        if tot > MAXW + 30 * K: F = ImageFont.truetype(FD + '/LilitaOne.ttf', int(SIZE * (MAXW + 30 * K) / tot)); tot = sum(F.getlength(w) for w in ws) + gap * (len(ws) - 1)
        H = 260 * K; L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh = Image.new('L', (W, H), 0); x = (W - tot) / 2; R = random.Random(k * 7 + 3); col = Image.new('RGB', (W, H), SPOKEN)
        for i, w in enumerate(ws):
            cx = x; big = 1.07 if i == act else 1
            for ch in w:
                cw = F.getlength(ch); t = Image.new('L', (240 * K, H), 0); ImageDraw.Draw(t).text((120 * K, 168 * K), ch, font=F if big == 1 else ImageFont.truetype(FD + '/LilitaOne.ttf', int(F.size * big)), fill=255, anchor='ms'); t = t.rotate(R.uniform(-4.5, 4.5), resample=Image.BICUBIC, center=(120 * K, 128 * K)); p = (int(cx + cw / 2 - 120 * K), int(R.uniform(-4, 4) * K))
                full = Image.new('L', (W, H), 0); full.paste(t, p); L.paste(col if i == act else Image.new('RGB', (W, H), WHITE), (0, 0), full); L.putalpha(Image.fromarray(np.maximum(np.asarray(L.getchannel('A')), np.asarray(full)))); cx += cw
            x += F.getlength(w) + gap
        a = L.getchannel('A'); near = a.filter(ImageFilter.GaussianBlur(4 * K)).point(lambda v: min(255, int(v * .95))); far = a.filter(ImageFilter.GaussianBlur(16 * K)).point(lambda v: min(255, int(v * 1.05))); S = Image.new('L', (W, H), 0); S.paste(far, (0, 7 * K)); S2 = Image.new('L', (W, H), 0); S2.paste(near, (3 * K, 6 * K)); m = np.maximum(np.asarray(S) * .72, np.asarray(S2) * .8).astype(np.uint8)
        o = Image.new('RGBA', (W, H), (12, 10, 14, 0)); o.putalpha(Image.fromarray(m)); o.alpha_composite(L); s.cache[(k, act)] = o
        if len(s.cache) > 40: s.cache.pop(next(iter(s.cache)))
        return o
    def at(s, t):
        for k, p in enumerate(s.P):
            if p['t0'] - .02 <= t < p['t1']:
                act = max([i for i, w in enumerate(p['words']) if w[0] - .02 <= t] or [0]); f = int(round((t - p['t0']) * 24)); z = {0: .86, 1: 1.05, 2: 1.02}.get(f, 1); im = s._letters(k, act)
                if z != 1: q = im.resize((int(im.width * z), int(im.height * z)), Image.LANCZOS); b = Image.new('RGBA', im.size, (0, 0, 0, 0)); b.alpha_composite(q, (max(0, (im.width - q.width) // 2), max(0, (im.height - q.height) // 2)), (max(0, (q.width - im.width) // 2), max(0, (q.height - im.height) // 2))); im = b
                return im, 0, (int(s.y(t)) - 150) * K
        return None
