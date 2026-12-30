import re,glob,os,shutil
import sys; S=sys.argv[1].rstrip('/')+'/'  # folder with the cleaned clips k1 .. k31 (clean_dots.py must have finished: L147)
st={}
for l in open('production/rehoboam/SHOTLIST.md'):
    m=re.match(r'\| (\d+) \| ([\d.]+) \|',l)
    if m: st[int(m[1])]=float(m[2])
shutil.rmtree(S+'full',ignore_errors=True); os.makedirs(S+'full'); 
A,B=(int(v) for v in (sys.argv[2] if len(sys.argv)>2 else '1-31').split('-')); st[46]=90.9; n=0; n0=round(st[A]*24)  # second argument: which shots, e.g. 1-45 or 32-45
for k in range(A,B+1):
    P=sorted(glob.glob(S+f'k{k}/*.png')+glob.glob(S+f'k{k}/*.jpg')); assert P,k; assert n==round(st[k]*24)-n0,(k,n)
    for i in range(round(st[k+1]*24)-round(st[k]*24)): os.symlink(P[min(i,len(P)-1)],S+f'full/{n:04d}.png'); n+=1
print(n,'frames',n/24,'s')
