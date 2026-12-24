import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import sys,json,base64; from hm import *; from export import weld,loop
from parts import build
J_=json.load(open(sys.argv[1])); q=J_['q']; hw,hh,z0=np.array(J_['phone'])/2; x,t,A,R0,Rj,N=build(q,box=np.array([hw,hh,z0])); X,_,_=pose(q); nails={}
dom=np.array([NM[i] for i in WD.argmax(1)]); n0=nrm(X)
for f_ in F:
    c=CH[f_]; a,b=A[c[-2]],A[c[-1]]; dr=(b-a)/np.linalg.norm(b-a); Rg=Rj[c[-2]]; up=R0@(Rg@ROT[c[-2]][:,1]); up-=dr*(up@dr); up/=np.linalg.norm(up)
    s=np.linalg.norm(x-(b-dr*.001),axis=1); near=np.where(s<.02)[0]; rel=x[near]-(b-dr*.001); lat=np.cross(up,dr); m=(np.abs(rel@dr)<.0035)&(np.abs(rel@lat)<.003)&(rel@up>0); top=(rel[m]@up).max(); wd=np.abs((rel@lat)[(np.abs(rel@dr)<.004)]).max()
    nails[f_]=dict(p=np.round(b-dr*.001+up*top,4).tolist(),up=np.round(up,3).tolist(),dir=np.round(dr,3).tolist(),w=round(float(wd),4))
ax_=R0@np.array([0,1,0]); h_=(x-A['wrist'])@ax_; ring=x[(h_>h_.max()-.012)]; end=(ring.max(0)+ring.min(0))/2; end=end+ax_*((h_.max()-(end-A['wrist'])@ax_)); rad=float(np.linalg.norm(np.cross(ring-end,ax_),axis=1).max())   # measured over the last 12 mm of the wrist, whatever the grid
print('wrist end',end.round(3),'axis',ax_.round(2),'radius',round(rad,4),nails)
P=np.round(x/1e-5).astype('<i2'); assert abs(x).max()<.32
o=dict(phone=[hw*2,hh*2,z0*2],end=np.round(end,4).tolist(),axis=np.round(ax_,3).tolist(),rad=round(rad,4),nails=nails,p=base64.b64encode(P.tobytes()).decode(),i=base64.b64encode(t.astype('<u2').tobytes()).decode())
open(sys.argv[2],'w').write("/* The real hand's shape, posed on the phone (search: contact, joint limits, nothing crossing), swollen 3 mm into clay. Made from the rigged 'generic-hand' of @webxr-input-profiles/assets, MIT, (c) 2019 Amazon: library/LICENSE_hand_skeleton_MIT.md. p: int16 x 1e-5 m, i: uint16 triangles, in the phone's axes. */\nexport default "+json.dumps(o)+";\n")
