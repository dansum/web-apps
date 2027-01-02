import numpy as np, scipy.sparse as sp
def cc(F,n):
    """Catmull-Clark matrix for quads/tris -> (S, quads, cornermap) ; cornermap: for uv"""
    E={};fe=[]
    for fi,f in enumerate(F):
        for a,b in zip(f,f[1:]+f[:1]):
            k=(a,b) if a<b else (b,a); E.setdefault(k,[]).append(fi)
    ek={k:i for i,k in enumerate(E)}; nf=len(F); ne=len(E); r=[];c=[];w=[]
    def add(i,j,x): r.append(i);c.append(j);w.append(x)
    vf=[[] for _ in range(n)]; ve=[[] for _ in range(n)]
    for fi,f in enumerate(F):
        for v in f: add(n+ne+fi,v,1/len(f)); vf[v].append(fi)
    for k,i in ek.items():
        ve[k[0]].append(k);ve[k[1]].append(k); fs=E[k]
        if len(fs)==2:
            add(n+i,k[0],.25);add(n+i,k[1],.25)
            for fi in fs:
                for v in F[fi]: add(n+i,v,.25/len(F[fi]))
        else: add(n+i,k[0],.5);add(n+i,k[1],.5)
    for v in range(n):
        m=len(vf[v])
        if m==0: add(v,v,1);continue
        be=[k for k in ve[v] if len(E[k])!=2]
        if be:
            add(v,v,.75 if len(be)>=2 else 1)
            if len(be)>=2:
                for k in be[:2]: add(v,k[0] if k[1]==v else k[1],.125)
            continue
        add(v,v,(m-3)/m)
        for fi in vf[v]:
            for u in F[fi]: add(v,u,1/m/m/len(F[fi]))
        for k in ve[v]: add(v,k[0],1/m/m);add(v,k[1],1/m/m)
    Q=[];UVi=[]
    for fi,f in enumerate(F):
        L=len(f)
        for j in range(L):
            a,b,p=f[j],f[(j+1)%L],f[j-1]
            Q.append([a,n+ek[(a,b) if a<b else (b,a)],n+ne+fi,n+ek[(p,a) if p<a else (a,p)]]); UVi.append((fi,j))
    return sp.csr_matrix((w,(r,c)),(n+ne+nf,n)),Q,UVi
def ccuv(U):
    O=[]
    for u in U:
        u=np.asarray(u);m=u.mean(0);L=len(u)
        for j in range(L): O.append(np.array([u[j],(u[j]+u[(j+1)%L])/2,m,(u[j]+u[j-1])/2]))
    return O
def normals(V,F):
    N=np.zeros_like(V); T=np.array([t for f in F for t in ([f[0],f[1],f[2]],[f[0],f[2],f[3]] if len(f)==4 else [f[0],f[1],f[2]])])
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    for k in range(3): np.add.at(N,T[:,k],n)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def compact(V,F,*att):
    u=np.unique([v for f in F for v in f]); m=-np.ones(len(V),int); m[u]=np.arange(len(u))
    return (V[u],[[int(m[v]) for v in f] for f in F])+tuple(a[u] for a in att)+(u,)
def grid(P,close=False,flip=False):
    """P [i,j,3] -> V,F,UV(0..1)"""
    a,b=P.shape[:2]; V=P.reshape(-1,3); F=[];U=[]
    for i in range(a-1):
        for j in range(b if close else b-1):
            k=(j+1)%b; f=[i*b+j,i*b+k,(i+1)*b+k,(i+1)*b+j]; u=[(j/(b if close else b-1),i/(a-1)),((j+1)/(b if close else b-1),i/(a-1)),((j+1)/(b if close else b-1),(i+1)/(a-1)),(j/(b if close else b-1),(i+1)/(a-1))]
            if flip: f=f[::-1];u=u[::-1]
            F.append(f);U.append(np.array(u))
    return V,F,U
def merge(L):
    V=[];F=[];U=[];W=[];n=0
    for v,f,u,w in L: V.append(v);F+=[[x+n for x in q] for q in f];U+=list(u);W.append(w);n+=len(v)
    return np.concatenate(V),F,U,np.concatenate(W)
def boundary(F):
    E={}
    for f in F:
        for a,b in zip(f,f[1:]+f[:1]): E[(a,b)]=1
    nx={a:b for a,b in E if (b,a) not in E}; L=[]
    while nx:
        s=next(iter(nx));l=[s];c=nx.pop(s)
        while c!=s and c in nx: l.append(c);c=nx.pop(c)
        L.append(l)
    return L
def clip(V,F,atts,phi):
    """keep phi>=0, cutting polygons along phi=0. atts: list of per-vertex arrays"""
    V=list(V);A=[list(a) for a in atts];ph=list(phi);out=[];cut={}
    for f in F:
        s=[ph[v]>=0 for v in f]
        if all(s): out.append(list(f));continue
        if not any(s): continue
        g=[]
        for i,a in enumerate(f):
            b=f[(i+1)%len(f)]
            if ph[a]>=0: g.append(a)
            if (ph[a]>=0)!=(ph[b]>=0):
                k=(min(a,b),max(a,b))
                if k not in cut:
                    t=ph[k[0]]/(ph[k[0]]-ph[k[1]]); cut[k]=len(V); V.append(V[k[0]]*(1-t)+V[k[1]]*t); ph.append(0.)
                    for x in A: x.append(x[k[0]]*(1-t)+x[k[1]]*t)
                g.append(cut[k])
        if len(g)>=3: out.append(g)
    return np.array(V),out,[np.array(a) for a in A]
