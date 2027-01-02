import numpy as np, json, os, re
D='/home/claude/dl/mh/makehuman/data/'; A='/home/claude/dl/dmaugis_makehuman-py3-assets/base/'
def obj(p):
    v=[];vt=[];F=[];T=[];G=[];g=''
    for l in open(p,errors='ignore'):
        s=l.split()
        if not s: continue
        if s[0]=='v': v.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': vt.append([float(x) for x in s[1:3]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f':
            a=[x.split('/') for x in s[1:]]
            F.append([int(x[0])-1 for x in a]); T.append([int(x[1])-1 if len(x)>1 and x[1] else 0 for x in a]); G.append(g)
    return np.array(v),np.array(vt) if vt else np.zeros((1,2)),F,T,np.array(G)
BV,BT,BF,BFT,BG=obj(D+'3dobjs/base.obj')
def target(name):
    p=D+'targets/'+name+'.target'; d=np.zeros_like(BV)
    for l in open(p):
        if l[0]=='#': continue
        s=l.split()
        if len(s)==4: d[int(s[0])]=[float(x) for x in s[1:]]
    return d
rig=json.load(open(D+'rigs/default.mhskel')); W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
bones=rig['bones']; names=list(bones)
order=[]
def walk(p):
    for b in names:
        if (bones[b]['parent'] or None)==p: order.append(b); walk(b)
walk(None)
def jpos(V,j): return V[rig['joints'][j]].mean(0)
def rot_between(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c+1e-9)
def axis(ax,deg):
    t=np.radians(deg); ax=np.array(ax,float); ax/=np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]])
    return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
class Mhclo:
    def __init__(s,path):
        d=os.path.dirname(path); s.ref=[];s.scale={};mode=0;s.off=[]
        for l in open(path,errors='ignore'):
            t=l.split()
            if not t or t[0]=='#': continue
            if t[0]=='obj_file': s.obj=obj(d+'/'+t[1])
            elif t[0] in('x_scale','y_scale','z_scale'): s.scale[t[0][0]]=(int(t[1]),int(t[2]),float(t[3]))
            elif t[0]=='verts': mode=1
            elif mode and re.match(r'^-?\d',t[0]):
                if len(t)==1: s.ref.append([int(t[0])]*3+[1,0,0,0,0,0])
                elif len(t)>=9: s.ref.append([float(x) for x in t[:9]])
            elif mode and t[0] in('delete_verts','weights'): mode=0
        R=np.array(s.ref); s.i=R[:,:3].astype(int); s.w=R[:,3:6]; s.d=R[:,6:9]
        s.n=len(s.obj[0]); s.i=s.i[:s.n];s.w=s.w[:s.n];s.d=s.d[:s.n]
    def fit(s,V):
        sc=np.ones(3)
        for k,a in zip('xyz',range(3)):
            if k in s.scale: i,j,q=s.scale[k]; sc[a]=abs(V[i,a]-V[j,a])/q
        return (V[s.i]*s.w[:,:,None]).sum(1)+s.d*sc
    def weights(s,WM): return (WM[s.i]*np.clip(s.w,0,1)[:,:,None]).sum(1)
WM=np.zeros((len(BV),len(names)),np.float32)
for b,l in W.items():
    if b in names:
        a=np.array(l); 
        if len(a): WM[a[:,0].astype(int),names.index(b)]=a[:,1]
