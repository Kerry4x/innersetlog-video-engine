"""Small moving shots, resumable: python3 seq.py SCALE shot shot ...  A shot that is complete is left alone, a half one goes on where it stopped."""
import json,subprocess,sys,os,glob
S='/tmp/claude-0/s/121443400068/scratchpad'; R='/home/user/innersetlog-video-engine'; J=json.load(open(R+'/production/haman/clips.json'))
for n in map(int,sys.argv[2:]):
    j=J[n-1]; o=f"{S}/sq/{n:02d}"; os.makedirs(o,exist_ok=True); k=0
    while os.path.exists(f"{o}/f{k:04d}.png") and os.path.getsize(f"{o}/f{k:04d}.png")>1000: k+=1
    if k>=j['frames']: print(n,'complete',flush=True); continue
    k=max(0,k-1); a={q:j[q] for q in ('n','from','to','dur','talk','blink') if q in j}; a['from']=round(j['from']+k/24,5); a['to']=round(j['from']+j['frames']/24,5); a['first']=k
    print(n,'from frame',k,subprocess.run(['node','tools/film_clip.mjs',j['page'],o,json.dumps(a),sys.argv[1]],cwd=R+'/look_tests',capture_output=True,text=True).stdout[-60:].strip().replace('\n',' '),len(os.listdir(o)),'of',j['frames'],flush=True)
