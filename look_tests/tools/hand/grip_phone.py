import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import sys,time,json; from hm import *; from scipy.optimize import minimize
sd=int(sys.argv[1]); np.random.seed(sd); hw,hh,z0=.0437,.095,.0057; INF=.0031
dom=np.array([NM[i] for i in WD.argmax(1)]); TIP={f:np.where(np.isin(dom,[CH[f][-1],CH[f][-2]]))[0] for f in F}
def box(p): d=np.abs(p)-np.array([hw,hh,z0]); return np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)
TY={'index-finger':.044,'middle-finger':.016,'ring-finger':-.012,'pinky-finger':-.039}
def cost(q):
    X,A,R0=pose(q); d=box(X)-INF; c=np.sum(np.minimum(d,0)**2)*5e4
    for f in F[1:]:
        t=A[CH[f][-1]]; c+=9e3*((t[0]+hw-.001)**2+.8*(t[1]-TY[f])**2+(t[2]-(z0+.0095))**2); c+=3e5*np.maximum(d[TIP[f]].min()-.0002,0)**2
        m=A[CH[f][2]]; c+=1.5e4*np.maximum(m[0]+hw+.004,0)**2
    t=A['thumb-tip']; c+=1.2e4*((t[0]-(hw-.024))**2+.8*(t[1]-.006)**2+(t[2]-(z0+.0105))**2)+3e5*np.maximum(d[TIP['thumb']].min()-.0002,0)**2
    Tn=X[TIP['thumb']]; c+=2e5*np.maximum((Tn[:,2]-(z0+INF)).min()-.0003,0)**2 # the pad lies ON the glass, not only on the edge
    for a,b2 in zip(F[1:-1],F[2:]): c+=2e4*np.maximum(.0235-np.linalg.norm(A[CH[a][-1]]-A[CH[b2][-1]]),0)**2+2e4*np.maximum(.0225-np.linalg.norm(A[CH[a][-2]]-A[CH[b2][-2]]),0)**2
    w=A['wrist']; c+=3e3*(np.maximum(w[1]+.098,0)**2+np.maximum(.03-w[0],0)**2)          # wrist below and to the right
    b=A['thumb-metacarpal']; c+=3e3*np.maximum(b[1]+.055,0)**2                              # ball of the thumb at the lower corner
    palm=X[np.isin(dom,[CH[f][0] for f in F[1:]]+['wrist'])]; c+=1e4*np.maximum((box(palm)-INF).min()-.001,0)**2
    c+=3*np.maximum(abs(q[3]+.95)-.25,0)**2+4*np.sum(np.maximum(np.abs(q[4:6])-.45,0)**2)
    th=np.array(q[6:11]); lo=np.array([-.35,-.5,-.5,-.15,-.1]); hi=np.array([.7,.6,.5,.8,1.0]); c+=6*np.sum(np.maximum(lo-th,0)**2+np.maximum(th-hi,0)**2)+.05*np.sum(th**2)
    for i in range(4): s,a,bb=q[11+3*i:14+3*i]; c+=6*(max(abs(s)-.24,0)**2+max(-a,0)**2+max(a-1.4,0)**2+max(.1-bb,0)**2+max(bb-1.65,0)**2)
    return c+.04*np.sum(np.diff(q[12::3])**2)+.04*np.sum(np.diff(q[13::3])**2)
best=None; t0=time.time(); k=0
while time.time()-t0<62:
    q0=np.array(json.load(open(HERE+'/phone_start.json'))['q']); q=q0+np.concatenate([.006*np.random.randn(3),(.03+.1*(k>0))*np.random.randn(len(q0)-3)])
    r=minimize(cost,q,method='L-BFGS-B',options=dict(maxiter=70)); k+=1
    if best is None or r.fun<best[0]: best=(r.fun,r.x)
r=minimize(cost,best[1],method='L-BFGS-B',options=dict(maxiter=60)); X,A,_=pose(r.x); d=box(X)
print(sd,k,'cost %.3f'%r.fun,'deepest mm %.1f'%(-d.min()*1000),'q',r.x.round(2).tolist()); print('   wrist',(A['wrist']*100).round(1),'thumb base',(A['thumb-metacarpal']*100).round(1),'tips',{f:(A[CH[f][-1]]*100).round(1).tolist() for f in F})
json.dump(dict(cost=r.fun,q=r.x.tolist()),open(f'{HERE}/phone_{sd}.json','w'))
