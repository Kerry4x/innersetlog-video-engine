#!/usr/bin/env python3
"""Rough pictures of all shots with the voice. python3 production/rehoboam/animatic.py HALL_DIR GATE_DIR MODERN_DIR OUT.mp4"""
import json,sys,os,glob,textwrap,subprocess,tempfile
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__)); H,G,M,OUT=sys.argv[1:5]; O=json.load(open(D+'/shots.json'))
F=[p for p in glob.glob('/usr/share/fonts/**/*Bold.ttf',recursive=True) if 'LiberationSans-Bold.' in p or 'DejaVuSans-Bold.' in p][0]; big,small,num=[ImageFont.truetype(F,s) for s in (34,25,26)]
STAND={32:'65.5',33:'67.8',34:'63.5',35:'69.8',36:'61.5',37:'65.5',38:'58.2',39:'74.0',40:'60.0',41:'88.6',42:'72.2',43:'53.2',44:'63.5'} # stand-ins from the David video
T=tempfile.mkdtemp(); lst=[]; miss=[]
for o in O:
    n=o['n']; p=next((q for q in (f'{H}/{n:02d}.png',f'{G}/{n:02d}.png') if os.path.exists(q)),None); st=False
    if not p and n in STAND: p=f'{M}/{STAND[n]}.png'; st=True
    im=Image.open(p).convert('RGB').resize((720,1280),Image.LANCZOS) if p else Image.new('RGB',(720,1280),(40,34,30)); d=ImageDraw.Draw(im,'RGBA')
    if not p: miss.append(n)
    if st or not p:
        d.rectangle([0,860,720,1010],fill=(20,16,14,255)); d.text((360,872),'STAND-IN. Here you will see:',font=small,fill=(255,190,90),anchor='ma'); L=textwrap.wrap(o['action'],50)[:4]
        for k,l in enumerate(L): d.text((360,903+k*27),l,font=small,fill='white',anchor='ma')
    d.rounded_rectangle([14,14,72,56],10,fill=(0,0,0,150)); d.text((43,35),str(n),font=num,fill='white',anchor='mm')
    L=textwrap.wrap(o['text'],32); y=1125
    for k,l in enumerate(L): d.text((360,y+k*42),l,font=big,fill='white',anchor='ma',stroke_width=4,stroke_fill='black')
    q=f'{T}/{n:02d}.png'; im.save(q); lst.append(f"file '{q}'\nduration {o['t1']-o['t0']:.3f}")
lst.append(f"file '{q}'"); open(T+'/l.txt','w').write('\n'.join(lst)); print('without a picture:',miss)
subprocess.check_call(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',T+'/l.txt','-i',D+'/../../assets/voice/rehoboam_vo.mp3','-vf','fps=24,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','21','-c:a','aac','-b:a','160k','-t','90.2',OUT])
