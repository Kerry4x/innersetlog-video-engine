import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
"""Thumb positions for a scroll: only the thumb moves (its 5 angles), the pad stays on the glass while it travels, then lifts for the way back. Writes the vertex offsets for kit/phone_hand.js."""
import json,base64; from hm import *; from parts import build; from scipy.optimize import minimize
q0=np.array(json.load(open(HERE+'/phone.json'))['q']); hw,hh,z0=.0437,.095,.0057; H=np.array([hw,hh,z0]); INF=.0031-.0019; XT=.028
dom=np.array([NM[i] for i in WD.argmax(1)]); TI=np.where(WD[:,[NM.index(k) for k in CH['thumb'][:-2]]].sum(1)>.08)[0]; pad=np.where(np.isin(dom,[CH['thumb'][-1],CH['thumb'][-2]]))[0]
def box(p): d=np.abs(p)-H; return np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)
def solve(y,lift,start):
    def c(a):
        q=q0.copy(); q[6:11]=a; X,A,_=pose(q); t=A['thumb-tip']; e=t-A['thumb-phalanx-distal']; e=e/np.linalg.norm(e); m=A['thumb-phalanx-distal']-A['thumb-phalanx-proximal']; m=m/np.linalg.norm(m); d=box(X[TI])-.0024; z=X[pad][:,2].min()-(z0+INF)
        lo=np.array([-.75,-.2,-.6,-.1,-.1]); hi=np.array([.9,1.2,.8,.95,.75])
        return 6.*(e[2]+.12)**2+1.5*max(m[2]-.35,0)**2+2e4*(t[1]-y)**2+6e3*(t[0]-(hw-XT))**2+3e5*(z-lift)**2+3e5*np.sum(np.minimum(d,0)**2)+.10*np.sum((a-start)**2)+8*np.sum(np.maximum(lo-a,0)**2+np.maximum(a-hi,0)**2)
    r=minimize(c,start,method='L-BFGS-B',options=dict(maxiter=120)); q=q0.copy(); q[6:11]=r.x; X,A,_=pose(q); return r.x,A['thumb-tip'],X[pad][:,2].min()-(z0+INF)
ST=[q0[6:11]]+[np.array(v) for v in ([.1,.5,.2,.4,.3],[-.2,.8,.4,.6,.4],[.4,.3,0,.3,.5],[-.4,1.,.6,.5,.3])]
rest=min((solve(.004,0,v) for v in ST),key=lambda r:abs(r[2])*200+abs(r[1][1]-.004)*50+abs(r[1][0]-(hw-XT))*30); q0[6:11]=rest[0]; print('rest tip cm',(rest[1]*100).round(1),'over glass mm %.1f'%(rest[2]*1000),'angles',rest[0].round(2)); json.dump(dict(q=q0.tolist()),open(HERE+'/phone.json','w'))
base,t,*_=build(q0,box=H)[:2]; out=[]; a=q0[6:11]; names=[]
for nme,y,l in (('low',-.010,0),('mid',.006,0),('high',.024,0),('highUp',.026,.007),('midUp',.006,.010),('lowUp',-.010,.006)):
    a,tip,z=solve(y,l,a); q=q0.copy(); q[6:11]=a; x=build(q,box=H)[0]; m=np.linalg.norm(x-base,axis=1).max(); print(nme,'folds',build.folds,'tip cm',(tip*100).round(1),'pad over glass mm %.1f'%(z*1000),'angles',a.round(2),'moved max mm %.0f'%(m*1000)); out.append(x-base); names.append(nme)
D=np.stack(out); mv=np.where(np.abs(D).max((0,2))>2e-5)[0]; o=dict(names=names,idx=base64.b64encode(mv.astype('<u2').tobytes()).decode(),d=base64.b64encode(np.round(D[:,mv]/1e-5).astype('<i2').tobytes()).decode())
open(HERE+'/../../kit/hand_phone_scroll.js','w').write("/* thumb scroll for hand_phone_data.js, made by tools/hand/scroll.py: vertex offsets (int16 x 1e-5 m) for the moving vertices idx, one block per key */\nexport default "+json.dumps(o)+";\n"); print('moving vertices',len(mv),'of',len(base))
