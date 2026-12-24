import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
"""L99 (Kerry): depth by FORM, never by lines. One broad, shallow waist at the main bend of each finger, soft knuckles, fuller tips. No rings at every joint, no line between thumb and palm."""
import json,base64; from hm import *; from export import weld,loop
def build(q,INF=.0031,levels=2,waist=.0013,swell=.0007,box=None):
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
            if i==1 and f!='thumb': disp+=near*own.clip(0,1)*.0017*g(d,.0095)*np.clip(side-.3,0,1)*1.4      # a soft knuckle on the back of the hand
            elif i==(1 if f=='thumb' else 2): disp-=near*fing*waist*(.7 if f=='thumb' else 1)*g(d,.0062)   # the one main bend: a broad waist, three times wider than it is deep, no line
            if i>=1:
                L=np.linalg.norm(P[i+1]-P[i]); s=(x-P[i])@dr[i]/L; on=(s>0)&(s<1)&(np.linalg.norm(x-P[i]-np.outer(s*L,dr[i]),axis=1)<.017); disp+=on*fing*swell*np.sin(np.pi*np.clip(s,0,1))**2
    w=W[:,[NM.index('thumb-phalanx-distal'),NM.index('thumb-tip')]].sum(1); disp-=.0019*np.clip(w,0,1)+.0008*np.clip(W[:,NM.index('thumb-phalanx-proximal')],0,1)   # the thumb's end is slimmer: seen from the tip it read as a blob
    x=x+N*disp[:,None]
    # calm the grid once, without closing the creases
    if box is not None:
        d=np.abs(x)-box; ins=d.max(1)<.0002; ax=d.argmax(1)
        for i in np.where(ins)[0]: x[i,ax[i]]=np.sign(x[i,ax[i]] or 1)*(box[ax[i]]+.0002)
        if ins.any():
            nb=[set() for _ in x]
            for p,q_,r_ in t: nb[p]|={q_,r_}; nb[q_]|={p,r_}; nb[r_]|={p,q_}
            zone=set(np.where(ins)[0])
            for _ in range(4): [zone.update(nb[i]) for i in list(zone)]
            zone=np.array(sorted(zone)); NB=[np.array(list(nb[i])) for i in zone]
            for _ in range(24):
                y=x.copy()
                for i,nn in zip(zone,NB): y[i]=.5*x[i]+.5*x[nn].mean(0)
                x=y; d=np.abs(x)-box; k=d.max(1)<.0002; a2=d.argmax(1)
                for i in np.where(k)[0]: x[i,a2[i]]=np.sign(x[i,a2[i]] or 1)*(box[a2[i]]+.0002)
    # folds: a triangle whose normal turns against its neighbours is ironed flat
    for _ in range(12):
        f=np.cross(x[t[:,1]]-x[t[:,0]],x[t[:,2]]-x[t[:,0]]); f/=np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-15); n=normals(x); bad=np.unique(t[((f*n[t[:,0]]).sum(1)<.25)|((f*n[t[:,1]]).sum(1)<.25)|((f*n[t[:,2]]).sum(1)<.25)])
        build.folds=len(bad)
        if not len(bad): break
        S_=np.zeros_like(x); C_=np.zeros(len(x))
        for a_,b_ in ((0,1),(1,2),(2,0)): np.add.at(S_,t[:,a_],x[t[:,b_]]); np.add.at(S_,t[:,b_],x[t[:,a_]]); np.add.at(C_,t[:,a_],1); np.add.at(C_,t[:,b_],1)
        x[bad]=S_[bad]/C_[bad,None]
    return x,t,A,R0,Rj,normals(x)
if __name__=='__main__':
    j=json.load(open(sys.argv[1])); q=j['q']; ph=j.get('phone',[.0874,.19,.0114]); H=np.array(ph)/2; x,t,A,R0,Rj,N=build(q,box=H); json.dump(dict(p=np.round(x,5).ravel().tolist(),i=t.ravel().tolist(),phone=ph),open(sys.argv[2],'w')); print(len(x),len(t))
