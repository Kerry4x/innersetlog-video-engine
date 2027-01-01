"""Cover of the Rehoboam short, same style as David's: one face, three words.  python3 make_cover.py FRAME OUT.jpg"""
import sys, os, glob; from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); F = (glob.glob(R + '/look_tests/brand/LilitaOne.ttf') + glob.glob(R + '/**/LilitaOne*.ttf', recursive=True))[0]
im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1920), Image.LANCZOS); shade = Image.new('L', im.size, 0); d = ImageDraw.Draw(shade); f1 = ImageFont.truetype(F, 172); f2 = ImageFont.truetype(F, 196)
T = [('THE PERFECT', f1, 1205, '#fffdf6'), ('ANSWER', f2, 1385, '#ffb04a')]
for t, f, y, c in T: d.text((540, y + 10), t, font=f, fill=235, anchor='mt', stroke_width=10)
im.paste(Image.new('RGB', im.size, '#0a0503'), (0, 0), shade.filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * .8))); d = ImageDraw.Draw(im)
for t, f, y, c in T: d.text((540, y), t, font=f, fill=c, anchor='mt')
im.save(sys.argv[2], quality=95)
