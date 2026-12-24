import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import sys,json,base64; from hm import *
def weld(X,Tt):
    k=np.round(V*1e5).astype(int); _,u,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); t=inv[Tt]; t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]; return X[u],t
def loop(X,t):
    E={}; 
    for a,b,c in t:
        for p,q,o in ((a,b,c),(b,c,a),(c,a,b)): E.setdefault((min(p,q),max(p,q)),[]).append(o)
    n=len(X); idx={}; new=[]; nb=[[] for _ in range(n)]; bd=[[] for _ in range(n)]
    for (p,q),o in E.items():
        idx[(p,q)]=n+len(new); new.append(.375*(X[p]+X[q])+.125*(X[o[0]]+X[o[1]]) if len(o)==2 else .5*(X[p]+X[q])); nb[p].append(q); nb[q].append(p)
        if len(o)!=2: bd[p].append(q); bd[q].append(p)
    Y=X.copy()
    for i in range(n):
        if len(bd[i])>=2: Y[i]=.75*X[i]+.125*(X[bd[i][0]]+X[bd[i][1]])
        else:
            k=len(nb[i]); 
            if k<3: continue
            be=3/16 if k==3 else 3/(8*k); Y[i]=(1-k*be)*X[i]+be*X[nb[i]].sum(0)
    e=lambda a,b:idx[(min(a,b),max(a,b))]; tt=[]
    for a,b,c in t: x,y,z=e(a,b),e(b,c),e(c,a); tt+=[(a,x,z),(b,y,x),(c,z,y),(x,y,z)]
    return np.vstack([Y,np.array(new)]),np.array(tt)
def out(q,path,inf=.0016,levels=1):
    X,A,_=pose(q); x,t=weld(X,T)
    for _ in range(levels): x,t=loop(x,t)
    N=np.zeros_like(x); f=np.cross(x[t[:,1]]-x[t[:,0]],x[t[:,2]]-x[t[:,0]])
    for k in range(3): np.add.at(N,t[:,k],f)
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12); x=x+N*inf
    json.dump(dict(p=np.round(x,5).ravel().tolist(),i=t.ravel().tolist(),j={k:np.round(v,4).tolist() for k,v in A.items()}),open(path,'w')); return len(x),len(t)
if __name__=='__main__': print(out(json.load(open(sys.argv[1]))['q'],sys.argv[2],float(sys.argv[3]) if len(sys.argv)>3 else .0016))
