import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
"""L98 (Kerry): the real shape, but in clear parts, as David's first hand had: every finger segment is its own soft form, a pressed crease at every joint, knuckles, the ball of the thumb set off from the palm."""
import json,base64; from hm import *; from export import weld,loop
def build(q,INF=.0031,levels=2,crease=.0030,swell=.0011,box=None):
    X,A,R0=pose(q); Rj=dict(pose.R); k=np.round(V*1e5).astype(int); _,u=np.unique(k,axis=0,return_index=True)
    x,t=weld(np.hstack([X,WD]),T)
    for _ in range(levels): x,t=loop(x,t)
    W=x[:,3:]; x=x[:,:3].copy()
    def normals(x):
        N=np.zeros_like(x); f=np.cross(x[t[:,1]]-x[t[:,0]],x[t[:,2]]-x[t[:,0]])
        for i in range(3): np.add.at(N,t[:,i],f)
        return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
    N=normals(x); x=x+N*INF; N=normals(x); disp=np.zeros(len(x)); g=lambda d,s:np.exp(-(d/s)**2)
    for f in F:
        c=CH[f]; P=[A[k] for k in c]; ids=[NM.index(k) for k in c]; own=W[:,ids].sum(1); fing=np.clip((W[:,ids[1:]].sum(1)-.35)/.3,0,1); dr=[(P[i+1]-P[i])/np.linalg.norm(P[i+1]-P[i]) for i in range(len(P)-1)]
        for i in range(1,len(P)-1):                       # a crease in the plane that halves each joint
            b=dr[i-1]+dr[i]; b/=np.linalg.norm(b); d=(x-P[i])@b; near=np.linalg.norm(x-P[i],axis=1)<(.030 if i==1 else .019); up=R0@(Rj[c[i]]@ROT[c[i]][:,1]); side=(x-P[i])@up/np.maximum(np.linalg.norm(x-P[i],axis=1),1e-6)
            if i==1 and f!='thumb': disp-=near*own.clip(0,1)*crease*.75*g(d-.012*HS,.0026)*np.clip(.55-side,0,1); disp+=near*own.clip(0,1)*.0024*g(d,.0085)*np.clip(side-.35,0,1)*1.4      # base of the finger from the palm side; a knuckle on the back
            else: disp-=near*fing*crease*g(d,.0021); 
            if i>=1:
                L=np.linalg.norm(P[i+1]-P[i]); s=(x-P[i])@dr[i]/L; on=(s>0)&(s<1)&(np.linalg.norm(x-P[i]-np.outer(s*L,dr[i]),axis=1)<.017); disp+=on*fing*swell*np.sin(np.pi*np.clip(s,0,1))
    # the ball of the thumb: a pressed line where it meets the palm
    a,b=A['thumb-metacarpal'],A['thumb-phalanx-proximal']; ti=[NM.index(k) for k in CH['thumb']]; w=W[:,ti].sum(1); disp-=.0022*g(w-.42,.10)*(w>.12)
    x=x+N*disp[:,None]
    # calm the grid once, without closing the creases
    if box is not None:
        d=np.abs(x)-box; ins=d.max(1)<.0002; ax=d.argmax(1)
        for i in np.where(ins)[0]: x[i,ax[i]]=np.sign(x[i,ax[i]] or 1)*(box[ax[i]]+.0002)
    return x,t,A,R0,Rj,normals(x)
if __name__=='__main__':
    q=json.load(open(sys.argv[1]))['q']; H=np.array([.0437,.095,.0057]); x,t,A,R0,Rj,N=build(q,box=H); json.dump(dict(p=np.round(x,5).ravel().tolist(),i=t.ravel().tolist()),open(sys.argv[2],'w')); print(len(x),len(t))
