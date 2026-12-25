import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
"""L100 (Kerry): how people really hold a phone they scroll with one thumb. The phone STANDS on the little finger, leans on three fingers across its back (tips just reach the left edge),
its lower right corner sits in the ball of the thumb, and the thumb comes up out of that corner. Phone 0.81 of the hand's length."""
import time,json; from hm import *; from scipy.optimize import minimize
sd=int(sys.argv[1]); LIM=float(sys.argv[2]) if len(sys.argv)>2 else 80; np.random.seed(sd); PS=.84; hw,hh,z0=.046*PS,.1*PS,.006*PS; INF=.0028; H=np.array([hw,hh,z0]); dom=np.array([NM[i] for i in WD.argmax(1)])
def box(p): d=np.abs(p)-H; return np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)
sel=lambda names:np.where(np.isin(dom,names))[0]
PADS={f:sel([CH[f][-1],CH[f][-2]]) for f in F}; MID={f:sel([CH[f][-3],CH[f][-2]]) for f in F[1:]}; BALL=sel(['thumb-metacarpal']); PINK=sel([CH['pinky-finger'][2],CH['pinky-finger'][3]])
# where the tips go: x, y, z (index and middle stay behind and beside, the ring just beside the edge)
WANT={'index-finger':(-hw+.006,.034,-z0-.010),'middle-finger':(-hw-.006,.008,-z0-.004),'ring-finger':(-hw-.007,-.020,-z0+.000)}
def parts(q):
    X,A,R0=pose(q); d=box(X)-INF; c={}
    c['pen']=np.sum(np.minimum(d,0)**2)*8e4
    for f,(x,y,z) in WANT.items():
        t=A[CH[f][-1]]; c[f]=9e3*((t[0]-x)**2+.7*(t[1]-y)**2+1.2*(t[2]-z)**2)+8e4*max(d[PADS[f]].min()-.0004,0)**2+4e4*max(d[MID[f]].min()-.0015,0)**2
    p2,p3,pt=A[CH['pinky-finger'][2]],A[CH['pinky-finger'][3]],A[CH['pinky-finger'][4]]
    c['pinky']=1.2e4*((p3[1]-(-hh-.0115))**2+(pt[1]-(-hh-.0105))**2+.6*(p3[2]-0)**2+.6*(pt[2]-.004)**2+.5*(pt[0]-(-.012))**2+.4*(p2[2]+.006)**2)+1.5e5*max(d[PINK].min()-.0003,0)**2
    c['ball']=6e4*max(d[BALL].min()-.0006,0)**2
    t=A['thumb-tip']; e=t-A['thumb-phalanx-distal']; e/=np.linalg.norm(e); Z=X[PADS['thumb']][:,2].min()-(z0+INF); m=A['thumb-phalanx-proximal']
    c['thumb']=1.0e4*((t[0]-(hw-.030))**2+.7*(t[1]-(-.006))**2)+2.5e5*(Z-.0002)**2+3*(e[2]+.12)**2+5e3*(max(m[1]-(-hh+.050),0)**2+max((hw+.004)-m[0],0)**2)
    w=A['wrist']; c['wrist']=4e3*(max(w[1]-(-hh-.030),0)**2+max(.012-w[0],0)**2+max(w[0]-.075,0)**2)
    g=0; N=F[1:]
    for a,b in zip(N[:-1],N[1:]):
        for i in (2,3,4):
            for j in (2,3,4): g+=max(.0195-np.linalg.norm(A[CH[a][i]]-A[CH[b][j]]),0)**2
    c['cross']=3e4*g
    l=6*np.sum(np.maximum(np.abs(np.array(q[4:6]))-.65,0)**2)+3*max(abs(q[3]+.85)-.45,0)**2; th=np.array(q[6:11]); l+=6*np.sum(np.maximum(np.array([-.5,-.3,-.6,-.1,-.1])-th,0)**2+np.maximum(th-np.array([.9,1.15,.9,.95,.8]),0)**2)+.04*np.sum(th**2)
    for i in range(4):
        s,a,b=q[11+3*i:14+3*i]; l+=6*(max(abs(s)-(.30 if i==3 else .2),0)**2+max(-.15-a,0)**2+max(a-1.5,0)**2+max(.12-b,0)**2+max(b-1.6,0)**2)
    c['limits']=l+.05*np.sum(np.diff(q[12:20:3])**2)+.05*np.sum(np.diff(q[13:21:3])**2); return c,X,A,d
cost=lambda q:sum(parts(q)[0].values())
if __name__=='__main__':
    best=None; t0=time.time(); k=0
    while time.time()-t0<LIM:
        q=np.concatenate([[.022+.012*np.random.randn(),-.055+.015*np.random.randn(),-.034+.006*np.random.randn()],[-.85+.25*np.random.randn(),.25*np.random.randn(),.25*np.random.randn()],[.1,.5,.2,.4,.3]+.25*np.random.randn(5),np.ravel([[.1,.35+.2*np.random.randn(),.6+.2*np.random.randn()] for _ in range(3)]),[-.1,1.0+.25*np.random.randn(),.7+.25*np.random.randn()]])
        r=minimize(cost,q,method='L-BFGS-B',options=dict(maxiter=60)); k+=1
        if best is None or r.fun<best[0]: best=(r.fun,r.x)
    r=minimize(cost,best[1],method='L-BFGS-B',options=dict(maxiter=120)); c,X,A,d=parts(r.x); print(sd,k,'%.2f'%r.fun,{a:round(float(b),2) for a,b in c.items()},'deepest mm %.1f'%(-d.min()*1000)); json.dump(dict(cost=float(r.fun),q=r.x.tolist(),phone=[2*hw,2*hh,2*z0]),open(f'{HERE}/scroll_{sd}.json','w'))
