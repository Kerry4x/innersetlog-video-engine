import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import json,struct,numpy as np
P=HERE+'/generic_hand_right.glb'
b=open(P,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; t={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4'}[a['componentType']]; return np.frombuffer(B,t,a['count']*c,o).reshape(a['count'],c)
sk=j['skins'][0]; NM=[j['nodes'][i]['name'] for i in sk['joints']]; M=np.linalg.inv(acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float))
POS={k:M[i][:3,3] for i,k in enumerate(NM)}; ROT={k:M[i][:3,:3] for i,k in enumerate(NM)}
pr=j['meshes'][0]['primitives'][0]; V=acc(pr['attributes']['POSITION']).astype(float); J=acc(pr['attributes']['JOINTS_0']).astype(int); W=acc(pr['attributes']['WEIGHTS_0']).astype(float); W/=W.sum(1,keepdims=True); T=acc(pr['indices']).reshape(-1,3).astype(int)
F=['thumb','index-finger','middle-finger','ring-finger','pinky-finger']; HS=1.15; O=(POS['middle-finger-metacarpal']+POS['middle-finger-phalanx-proximal'])/2
def rot(a,t): a=np.asarray(a,float); a=a/np.linalg.norm(a); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
BASE=np.array([[0,1,0],[0,0,-1],[-1,0,0]],float)
WD=np.zeros((len(V),len(NM))); 
for k in range(4): np.add.at(WD,(np.arange(len(V)),J[:,k]),W[:,k])
CH={f:[f+'-'+c for c in (['metacarpal','phalanx-proximal','phalanx-distal','tip'] if f=='thumb' else ['metacarpal','phalanx-proximal','phalanx-intermediate','phalanx-distal','tip'])] for f in F}
def pose(q):
    """q: tx ty tz, yaw(z) ry rx, thumb: cmc_flex cmc_spread cmc_twist mcp ip, fingers x4: spread mcp pip"""
    R0=rot([0,0,1],q[3])@rot([0,1,0],q[4])@rot([1,0,0],q[5])@BASE; t0=np.array(q[:3]); A={}; X={}
    A['wrist']=(np.eye(3),POS['wrist'])
    k=6
    for f in F:
        c=CH[f]
        if f=='thumb':
            r=ROT[c[0]]; R=rot(r[:,1],q[k+1])@rot(r[:,0],-q[k])@rot(r[:,2],q[k+2]); A[c[0]]=(R,POS[c[0]]); a=[q[k+3],q[k+4],0]; k+=5
        else:
            R=np.eye(3); A[c[0]]=(R,POS[c[0]]); a=[q[k+1],q[k+2],q[k+2]*.62,0]; 
        p=POS[c[0]]
        for i in range(1,len(c)):
            p=p+R@(POS[c[i]]-POS[c[i-1]]); r=ROT[c[i]]
            if f!='thumb' and i==1: R=R@rot(r[:,1],q[k])
            if i<len(c)-1: R=R@rot(r[:,0],-a[i-1])
            A[c[i]]=(R,p)
        if f!='thumb': k+=3
    X=np.zeros_like(V)
    for i,nme in enumerate(NM):
        R,p=A[nme]; w=WD[:,i:i+1]
        X+=w*((V-POS[nme])@R.T+p)
    G=lambda x:(x-O)@R0.T*HS+t0
    pose.R={k:v[0] for k,v in A.items()}
    return G(X),{k:G(v[1]) for k,v in A.items()},R0
def nrm(X):
    N=np.zeros_like(X); f=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]])
    for k in range(3): np.add.at(N,T[:,k],f)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
