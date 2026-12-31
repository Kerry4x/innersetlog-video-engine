import json,subprocess,sys,os
S='/tmp/claude-0/s/121443400068/scratchpad'; R='/home/user/innersetlog-video-engine'; J=json.load(open(R+'/production/haman/clips.json'))
for n in map(int,sys.argv[2:]):
    j=J[n-1]; o=f"{S}/sq/{n:02d}"; os.makedirs(o,exist_ok=True); a={k:j[k] for k in ('n','from','to','dur','talk','blink') if k in j}; print(n,subprocess.run(['node','tools/film_clip.mjs',j['page'],o,json.dumps(a),sys.argv[1]],cwd=R+'/look_tests',capture_output=True,text=True).stdout[-120:].strip(),len(os.listdir(o)),'of',j['frames'],flush=True)
