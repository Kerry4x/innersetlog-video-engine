import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import sys,json,base64; from hm import *; from export import weld,loop
q=json.load(open(sys.argv[1]))['q']; INF=.0031; X,A,R0=pose(q); x,t=weld(X,T); x,t=loop(x,t); N=np.zeros_like(x); f=np.cross(x[t[:,1]]-x[t[:,0]],x[t[:,2]]-x[t[:,0]])
for k in range(3): np.add.at(N,t[:,k],f)
N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12); x=x+N*INF
hw,hh,z0=.0437,.095,.0057; H=np.array([hw,hh,z0]); d=np.abs(x)-H; ins=d.max(1)<.0002; ax=d.argmax(1)   # clay flattens on the phone instead of entering it
for i in np.where(ins)[0]: x[i,ax[i]]=np.sign(x[i,ax[i]] or 1)*(H[ax[i]]+.0002)
print('pushed out',ins.sum(),'of',len(x)); nails={}
dom=np.array([NM[i] for i in WD.argmax(1)]); n0=nrm(X)
for f_ in F:
    c=CH[f_]; a,b=A[c[-2]],A[c[-1]]; dr=(b-a)/np.linalg.norm(b-a); Rg=pose.R[c[-2]]; up=R0@(Rg@ROT[c[-2]][:,1]); up-=dr*(up@dr); up/=np.linalg.norm(up)
    s=np.linalg.norm(x-(b-dr*.001),axis=1); near=np.where(s<.02)[0]; rel=x[near]-(b-dr*.001); lat=np.cross(up,dr); m=(np.abs(rel@dr)<.0035)&(np.abs(rel@lat)<.003)&(rel@up>0); top=(rel[m]@up).max(); wd=np.abs((rel@lat)[(np.abs(rel@dr)<.004)]).max()
    nails[f_]=dict(p=np.round(b-dr*.001+up*top,4).tolist(),up=np.round(up,3).tolist(),dir=np.round(dr,3).tolist(),w=round(float(wd),4))
end=x[np.argsort(-((x-A['wrist'])@(R0@np.array([0,1,0]))))[:40]].mean(0); ax_=R0@np.array([0,1,0]); rad=float(np.linalg.norm(np.cross(x[np.argsort(-((x-end)@ax_))[:80]]-end,ax_),axis=1).max())
print('wrist end',end.round(3),'axis',ax_.round(2),'radius',round(rad,4),nails)
P=np.round(x/1e-5).astype('<i2'); assert abs(x).max()<.32
o=dict(phone=[hw*2,hh*2,z0*2],end=np.round(end,4).tolist(),axis=np.round(ax_,3).tolist(),rad=round(rad,4),nails=nails,p=base64.b64encode(P.tobytes()).decode(),i=base64.b64encode(t.astype('<u2').tobytes()).decode())
open(sys.argv[2],'w').write("/* The real hand's shape, posed on the phone (search: contact, joint limits, nothing crossing), swollen 3 mm into clay. Made from the rigged 'generic-hand' of @webxr-input-profiles/assets, MIT, (c) 2019 Amazon: library/LICENSE_hand_skeleton_MIT.md. p: int16 x 1e-5 m, i: uint16 triangles, in the phone's axes. */\nexport default "+json.dumps(o)+";\n")
