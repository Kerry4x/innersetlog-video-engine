"""All 31 shots as pictures with number, time and words.  python3 production/haman/storyboard.py STILLS_DIR OUT_PREFIX"""
import json, sys, os, glob; from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); D, O = sys.argv[1:3]; S = json.load(open(H + '/shots.json')); F = lambda s: ImageFont.truetype(H + '/../../look_tests/brand/LilitaOne.ttf', s)
PIC = {1: 'p/6130', 2: 'g/17230', 3: 'p/7000', 4: 'p/14200', 5: 'p/15100', 6: 'h/06', 7: 'p/8050', 8: 'g/1000', 9: 'g/1080', 10: 'g/1230', 11: 'g/3150', 12: 'p/5120', 13: 'p/9100', 14: 'h/14', 15: 'h/15', 16: 'h/16', 17: 'h/17', 18: 'h/18', 19: 'h/19', 20: 'p/10050', 21: 'p/11050', 22: 'p/12050', 23: 'g/16230', 24: 'c/24100', 25: 'c/25100', 26: 'l/26095', 27: 'l/27160', 28: 'c/28120', 29: 'n/29050', 30: 'n/30100', 31: 'p/13050'}
w, h, T, C = 480, 853, 128, 4
for part, (a, b) in enumerate([(1, 8), (9, 16), (17, 24), (25, 31)], 1):
    R = [s for s in S if a <= s['n'] <= b]; rows = -(-len(R) // C); im = Image.new('RGB', (C * (w + 14) + 14, rows * (h + T + 10) + 14), '#e2d6b6'); d = ImageDraw.Draw(im)
    for i, s in enumerate(R):
        x = 14 + (i % C) * (w + 14); y = 14 + (i // C) * (h + T + 10); p = f"{D}/{PIC[s['n']]}.png"; im.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y)); d.text((x + 4, y + h + 6), f"{s['n']}", font=F(40), fill='#8a3a24'); d.text((x + 62, y + h + 16), f"{s['start']:.1f} s", font=F(22), fill='#8a7450')
        L = ['']; f = F(23)
        for q in s['words'].split():
            n = (L[-1] + ' ' + q).strip()
            if d.textlength(n, font=f) > w - 8: L.append(q)
            else: L[-1] = n
        for k, q in enumerate(L[:3]): d.text((x + 4, y + h + 52 + k * 26), q, font=f, fill='#3a2214')
    im.save(f'{O}_{part}.jpg', quality=91)
