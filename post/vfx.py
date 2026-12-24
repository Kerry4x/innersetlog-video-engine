"""post/vfx.py: visual effects laid over finished frames. Each has a reason in the story; no loose particles or specks (gate G14).
wipe: a sheet of torn paper sweeps across when the story jumps between worlds. shake: a blow you feel. punch: a fast push in, from the 4K frame so it stays sharp. dark: the light closes in."""
import numpy as np
from PIL import Image, ImageFilter
import os
W, H = 1080, 1920
K = int(os.environ.get('SCALE', 1))                 # output size; positions stay in 1080 units
def _edge(seed, amp=26):
    r = np.random.default_rng(seed); y = np.arange(H + 400); e = sum(np.interp(y, np.arange(0, H + 440, s), r.uniform(-1, 1, len(np.arange(0, H + 440, s)))) * a for s, a in ((210, 1.0), (47, .38), (13, .16), (4, .07))); return e * amp
class Wipe:
    """10 frames; the sheet covers the whole picture exactly on the cut"""
    def __init__(s, at, frames=10, seed=1, tone=(236, 224, 202)):
        s.at, s.n = at, frames; r = np.random.default_rng(seed); w = W + 560; g = r.standard_normal((H // 3 + 1, w // 3 + 1)); g = np.asarray(Image.fromarray(((g + 3) / 6 * 255).clip(0, 255).astype(np.uint8)).resize((w, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2)), float) / 255 - .5
        L = 150 + _edge(seed)[:H]; R = w - 150 + _edge(seed + 9)[:H]; x = np.arange(w)[None, :]; a = np.clip(x - L[:, None], 0, 1) * np.clip(R[:, None] - x, 0, 1); L2, R2 = L + 13 + _edge(seed + 3, 5)[:H], R - 13 + _edge(seed + 4, 5)[:H]; core = np.clip(x - L2[:, None], 0, 1) * np.clip(R2[:, None] - x, 0, 1)
        fold = 1 + .05 * np.sin(x / 210. + .4) + .035 * np.sin(x / 83.); c = np.array(tone, float)[None, None] * (fold[..., None] + g[..., None] * .16); c = c * core[..., None] + np.array((252, 248, 238.)) * (1 - core[..., None]) ; s.rgb = np.clip(c, 0, 255).astype(np.uint8); s.a = (a * 255).astype(np.uint8); s.w = w
        if K > 1: s.rgb, s.a = (np.asarray(Image.fromarray(v).resize((w * K, H * K), Image.LANCZOS)) for v in (s.rgb, s.a))
    def draw(s, im, f):
        k = f - round(s.at * 24)                                         # k = 0 is the first frame of the new shot
        if not -s.n // 2 <= k < s.n // 2 + 1: return im
        u = (k + .5) / (s.n / 2); x = int((W - s.w) / 2 + (abs(u) ** 1.55) * (1 if u > 0 else -1) * -(W + 330)); sheet = Image.fromarray(s.rgb).convert('RGBA'); sheet.putalpha(Image.fromarray(s.a)); base = im.convert('RGBA'); x, Z = x * K, (W * K, H * K); sh = Image.new('L', Z, 0); sh.paste(Image.fromarray(s.a), (x, 0)); sh = sh.resize((W // 6, H // 6)).filter(ImageFilter.GaussianBlur(7)).resize(Z, Image.BICUBIC).point(lambda v: int(v * .42)); d = Image.new('RGBA', Z, (10, 8, 12, 0)); d.putalpha(sh); base.alpha_composite(d)
        lay = Image.new('RGBA', Z, (0, 0, 0, 0)); lay.paste(sheet, (x, 0)); base.alpha_composite(lay); return base.convert('RGB')
def shake(t, hits):
    """hits: (time, pixels, seconds). Returns the camera offset, a fast ring that dies out"""
    x = y = 0.
    for i, (a, p, d) in enumerate(hits):
        u = t - a
        if 0 <= u < d: e = p * (1 - u / d) ** 2; x += e * np.cos(u * 75 + i); y += e * np.sin(u * 62 + 1 + i * 2)
    return x, y
def camera(src, zoom, dx, dy, cy=.5):
    """crop from the big frame: src is the 2160x3840 picture"""
    k = src.width / W; w, h = src.width / zoom, src.height / zoom; x = (src.width - w) / 2 - dx * k; y = (src.height - h) * cy - dy * k; x, y = min(max(0, x), src.width - w), min(max(0, y), src.height - h); return src.resize((W * K, H * K), Image.LANCZOS, box=(x, y, x + w, y + h))
_v = {}
def dark(im, amt, cy=.36):
    if amt <= .005: return im
    if cy not in _v: yy, xx = np.mgrid[0:H * K, 0:W * K] / K; d = np.hypot((xx - W / 2) / (W * .62), (yy - H * cy) / (H * .46)); _v[cy] = np.clip((d - .55) / .9, 0, 1) ** 1.3; _v[cy] = _v[cy].astype(np.float32)
    a = np.asarray(im, np.float32); return Image.fromarray((a * (1 - amt * _v[cy][..., None])).astype(np.uint8))
class Title:
    """the hook, on screen from the very first frame: lines = [(text, colour)], y = middle of the block (1080 units), same lettering and soft shadow as the captions"""
    def __init__(s, lines, y, width=930, big=150):
        from PIL import ImageDraw, ImageFont
        ft = lambda z: ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts/LilitaOne.ttf'), z); Z = (W * K, H * K); a = Image.new('L', Z, 0); s.rgb = Image.new('RGB', Z, (12, 10, 14)); d, c = ImageDraw.Draw(a), ImageDraw.Draw(s.rgb); F = []
        for t, _ in lines: z = big * K; F.append(ft(int(z * min(1, width * K / ft(z).getlength(t)))))
        h = [f.size * 1.02 for f in F]; q = y * K - sum(h) / 2
        for (t, col), f, e in zip(lines, F, h): d.text((Z[0] / 2, q + e / 2), t, font=f, fill=255, anchor='mm'); q += e; c.rectangle((0, q - e, Z[0], q), fill=col)
        sh = a.resize((W // 2, H // 2)); far, near = (sh.filter(ImageFilter.GaussianBlur(r)).resize(Z, Image.BICUBIC) for r in (11, 3)); s.sh = Image.fromarray(np.clip(np.asarray(far, float) * 1.15 + np.asarray(near, float) * .35, 0, 215).astype(np.uint8)); s.a = a
    def draw(s, im): im = im.copy(); im.paste((12, 10, 14), (0, 6 * K), s.sh); im.paste(s.rgb, (0, 0), s.a); return im
