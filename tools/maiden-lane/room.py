import numpy as np, pickle
from geo import grid,normals
P=[]; rng=np.random.default_rng(3)
def nz(a): a=np.array(a,float); return a/np.linalg.norm(a)
def add(mat,V,F,U,**k): P.append(dict(name=mat,mat=mat,V=np.asarray(V,float),F=[list(f) for f in F],U=[np.asarray(u,float) for u in U],**k))
def xf(V,pos=(0,0,0),ry=0,rx=0,rz=0,s=1):
    V=np.asarray(V,float)*s
    for a,(i,j) in ((rx,(1,2)),(rz,(0,1)),(ry,(2,0))):
        c,sn=np.cos(a),np.sin(a); W=V.copy(); W[...,i]=V[...,i]*c-V[...,j]*sn; W[...,j]=V[...,i]*sn+V[...,j]*c; V=W
    return V+np.array(pos,float)
class G:  # collects transformed geometry per group
    st=[lambda V:V]
def put(mat,V,F,U,**k): 
    for t in reversed(G.st): V=t(V)
    add(mat,V,F,U,**k)
class at:
    def __init__(s,*a,**k): s.f=lambda V:xf(V,*a,**k)
    def __enter__(s): G.st.append(s.f)
    def __exit__(s,*a): G.st.pop()
def sub(Q,n=14):
    a,b,c,d=Q[0,0],Q[0,1],Q[1,0],Q[1,1]; t=np.linspace(0,1,n); t=np.unique(np.r_[t,.035,.965]); return np.array([[(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v for u in t] for v in t])
def box(mat,c,h,bev=.0,seg=.14,uvs=1,faces='xXyYzZ',grain=None):
    """c centre, h half-size; flat faces, tessellated, chamfered"""
    c=np.array(c,float);h=np.array(h,float); b=min(bev,h.min()*.9); ax={'x':0,'y':1,'z':2}
    for f in faces:
        a=ax[f.lower()]; sg=1 if f.isupper() else -1; u,v=[(1,2),(2,0),(0,1)][a]
        nu=max(1,int(np.ceil(2*h[u]/seg)));nv=max(1,int(np.ceil(2*h[v]/seg)))
        pu=np.linspace(-h[u]+b,h[u]-b,nu+1);pv=np.linspace(-h[v]+b,h[v]-b,nv+1); ins=.0006
        pu[0]+=ins;pu[-1]-=ins;pv[0]+=ins;pv[-1]-=ins
        Q=np.zeros((nv+1,nu+1,3)); Q[...,a]=sg*h[a]; Q[...,u]=pu[None,:]; Q[...,v]=pv[:,None]; V,F,_=grid(Q+c,flip=sg<0)
        gu=(u,v) if (grain is None or v!=grain) else (v,u)
        put(mat,V,F,[np.stack([V[f_][:,gu[0]],V[f_][:,gu[1]]],1)*uvs for f_ in F])
    if b>0:
        for a in range(3):
            u,v=[(1,2),(2,0),(0,1)][a]
            for su in(-1,1):
                for sv in(-1,1):
                    n=max(1,int(np.ceil(2*h[a]/seg))); t=np.linspace(-h[a]+b,h[a]-b,n+1); Q=np.zeros((2,n+1,3)); Q[...,a]=t[None,:]; Q[0,:,u]=su*h[u];Q[0,:,v]=sv*(h[v]-b);Q[1,:,u]=su*(h[u]-b);Q[1,:,v]=sv*h[v]
                    V,F,_=grid(Q+c); N=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]]); o=np.zeros(3);o[u]=su;o[v]=sv
                    if N@o<0: F=[f_[::-1] for f_ in F]
                    put(mat,V,F,[np.stack([V[f_][:,a],V[f_][:,u]],1)*uvs for f_ in F])
def lathe(mat,prof,pos=(0,0,0),n=28,uvs=1,sx=1,sz=1,cap=True,**k):
    pr=np.array(prof,float); th=np.linspace(0,2*np.pi,n+1)[:-1]; Q=np.array([[[np.cos(-t)*r*sx,y,np.sin(-t)*r*sz] for t in th] for r,y in pr])
    V,F,U=grid(Q,close=True); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]; R=pr[:,0].max()*6.28
    i0=int(np.argmax(L[1:]-L[:-1])); f=F[i0*n]; N=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]); d=pr[i0+1]-pr[i0]; m=V[f].mean(0); rad=np.array([m[0]/sx**2,0,m[2]/sz**2]); rad/=np.linalg.norm(rad)+1e-9; want=rad*d[1]+np.array([0,-d[0],0]) # outward = right of travel
    if pr[0,0]<.02:
        poly=np.vstack([pr,[0,pr[-1,1]],[0,pr[0,1]]]); ar=np.sum(poly[:,0]*np.roll(poly[:,1],-1)-np.roll(poly[:,0],-1)*poly[:,1])
        if ar<0: want=-want
    fl=N@want<0; F2=[];U2=[]
    for f,u in zip(F,U):
        uu=np.stack([u[:,0]*R,np.interp(u[:,1]*(len(pr)-1),range(len(pr)),L)],1)*uvs
        F2.append(f[::-1] if fl else f);U2.append(uu[::-1] if fl else uu)
    put(mat,V+np.array(pos),F2,U2,**k)
def smooth(pr,k=3):
    """Catmull-Rom through lathe profile points"""
    pr=np.array(pr,float); q=np.vstack([2*pr[0]-pr[1],pr,2*pr[-1]-pr[-2]]); o=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,k,endpoint=False): a,b,c,d=q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(pr[-1]); o=np.array(o); o[:,0]=np.maximum(o[:,0],0.0003); return o
def tube(mat,pts,r,n=10,uvs=1,sq=None,**k):
    p=np.array(pts,float); r=np.broadcast_to(np.array(r,float).reshape(-1,1) if np.ndim(r) else r,(len(p),1)); T=np.gradient(p,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    N=np.cross(T[0],[0,1,0.]); N=N if np.linalg.norm(N)>.1 else np.cross(T[0],[1,0,0.]); N=nz(N); Q=[]; th=np.linspace(0,2*np.pi,n+1)[:-1]
    for i in range(len(p)):
        N=nz(N-T[i]*(N@T[i])); B=np.cross(T[i],N); a=sq or (1,1); Q.append([p[i]+(N*np.cos(t)*a[0]+B*np.sin(t)*a[1])*r[i] for t in th])
    V,F,U=grid(np.array(Q),close=True); L=np.linalg.norm(np.diff(p,axis=0),axis=1).sum(); N_=normals(V,F); 
    if ((N_-0)*(V-np.repeat(p,n,0))).sum()<0: F=[f[::-1] for f in F];U=[u[::-1] for u in U]
    put(mat,V,F,[q[:,::-1]*[L,.1]*uvs for q in U],**k)
def mould(mat,prof,a,b,out,uvs=1,seg=.16):
    """extrude profile (d outwards, y) from a to b"""
    a=np.array(a,float);b=np.array(b,float);o=np.array(out,float); n=max(1,int(np.linalg.norm(b-a)/seg)); pr=np.array(prof,float)
    for (d0,y0),(d1,y1) in zip(pr[:-1],pr[1:]):
        Q=np.array([[a+(b-a)*t/n+o*d+np.array([0,y,0]) for t in range(n+1)] for d,y in((d0,y0),(d1,y1))]); V,F,_=grid(Q); N=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]]); w=o*(y0-y1)*-1+np.array([0,1,0])*(d0-d1)
        if N@w<0: F=[f[::-1] for f in F]
        L=np.linalg.norm(b-a); put(mat,V,F,[np.stack([(V[f]-a)@((b-a)/L),V[f][:,1]+(V[f]-a)@o],1)*uvs for f in F])
# ------------------------------------------------ shell
X,Z,H=2.9,2.5,3.0
LM={}  # lightmapped planes: name->(rect in atlas 0..1)
def plane(mat,o,u,v,nu,nv,lm,uvs,hole=None,flip=False):
    o,u,v=[np.array(q,float) for q in(o,u,v)]; us=np.linspace(0,1,nu+1);vs=np.linspace(0,1,nv+1)
    Lu,Lv=np.linalg.norm(u),np.linalg.norm(v)
    if hole:
        us=np.unique(np.r_[us,[h[i]/Lu for h in hole for i in(0,1)]]);vs=np.unique(np.r_[vs,[h[i]/Lv for h in hole for i in(2,3)]])
    Q=np.array([[o+u*a+v*b for a in us] for b in vs]); V,F,_=grid(Q,flip=flip); n=len(us); F2=[];U=[];U1=[]; x0,y0,x1,y1=lm
    for f in F:
        ij=np.array([(us[k%n],vs[k//n]) for k in f]); m=ij.mean(0)*[Lu,Lv]
        if hole and any(h[0]<m[0]<h[1] and h[2]<m[1]<h[3] for h in hole): continue
        F2.append(f);U.append(ij*[Lu,Lv]*uvs);U1.append([x0,y0]+ij*[x1-x0,y1-y0])
    add(mat,V,F2,U,U1=U1,lm=True)
g=.004
plane('floor',(-X,0,Z),(2*X,0,0),(0,0,-2*Z),12,10,(g,g,.5-g,.43-g),1)
plane('ceiling',(-X,H,-Z),(2*X,0,0),(0,0,2*Z),12,10,(.5+g,g,.9-g,.345-g),1)
D0=.90 # dado height
WIN=[(-1.95,-.85),(.85,1.95)]; WY=(.62,2.52)
# upper walls, seen from inside
plane('wall',(-X,0,-Z),(2*X,0,0),(0,H,0),12,8,(g,.44+g,.5-g,.70-g),1,hole=[(w0+X,w1+X,WY[0],WY[1]) for w0,w1 in WIN])
DOOR=(-.02,1.00)
plane('wall',(X,0,Z),(-2*X,0,0),(0,H,0),12,8,(.5+g,.44+g,1-g,.70-g),1,hole=[(X-DOOR[1],X-DOOR[0],0,2.18)])
FP=(-.62,.62)
plane('wall',(-X,0,Z),(0,0,-2*Z),(0,H,0),10,8,(g,.71+g,.43-g,.97-g),1,hole=[(Z-FP[1]+.1,Z-FP[0]-.1,0,1.0)])
plane('wall',(X,0,-Z),(0,0,2*Z),(0,H,0),10,8,(.45+g,.71+g,.88-g,.97-g),1)
plane('rug',(-1.75,.006,1.95),(3.5,0,0),(0,0,-3.9),14,16,(.5+g,.345+g,.9-g,.435-g),1)  # replaced rect below
P[-1]['U1']=[np.array([[.905,.01]])+np.array([(u[0]/3.5,u[1]/3.9) for u in q])*[.09,.10] for q in P[-1]['U']]
P[-1]['U']=[q/[3.5,3.9] for q in P[-1]['U']]; P[-1]['lmrug']=True
# rug edge thickness
box('rugedge',(0,.003,0),(1.752,.003,1.952),seg=.3,faces='xXzZ')
base=[(0,.0),(.022,.0),(.022,.12),(.016,.135),(.010,.15),(0,.15)]; rail=[(.012,.80),(.020,.815),(.036,.825),(.040,.845),(.036,.862),(.020,.872),(.012,.885),(0,.89)]
corn=[(0,2.74),(.012,2.74),(.016,2.77),(.030,2.79),(.034,2.84),(.060,2.86),(.095,2.90),(.125,2.915),(.130,2.95),(.150,2.97),(.155,2.998)]
def dado(a,b,out):
    a=np.array(a,float);b=np.array(b,float); L=np.linalg.norm(b-a); d=(b-a)/L; o=np.array(out,float)
    if L<.08: return
    mould('trim',base,a,b,out);mould('trim',rail,a,b,out)
    # flat dado board and recessed panels
    n=max(1,round(L/.78)); w=L/n; st=.075; y0,y1=.15,.80
    def fl(u0,u1,v0,v1,dep,mat='trim'):
        Q=np.array([[a+d*u+np.array([0,v,0])+o*dep for u in np.linspace(u0,u1,max(2,int((u1-u0)/.12)+1))] for v in np.linspace(v0,v1,max(2,int((v1-v0)/.12)+1))]); V,F,_=grid(Q); N=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])
        if N@o<0: F=[f[::-1] for f in F]
        put(mat,V,F,[np.stack([(V[f]-a)@d,V[f][:,1]],1) for f in F])
    def bev(u0,u1,v0,v1,i,d0,d1):
        for A,B,C,D_ in(((u0,v0),(u1,v0),(u1-i,v0+i),(u0+i,v0+i)),((u1,v0),(u1,v1),(u1-i,v1-i),(u1-i,v0+i)),((u1,v1),(u0,v1),(u0+i,v1-i),(u1-i,v1-i)),((u0,v1),(u0,v0),(u0+i,v0+i),(u0+i,v1-i))):
            V=[a+d*A[0]+[0,A[1],0]+o*d0,a+d*B[0]+[0,B[1],0]+o*d0,a+d*C[0]+[0,C[1],0]+o*d1,a+d*D_[0]+[0,D_[1],0]+o*d1]; V=np.array(V); N=np.cross(V[1]-V[0],V[2]-V[0]); F=[[0,1,2,3]] if N@o>0 else [[3,2,1,0]]; put('trim',V,F,[np.stack([(V[f]-a)@d,V[f][:,1]],1) for f in F])
    for k in range(n):
        u0=k*w;u1=u0+w; fl(u0,u0+st,y0,y1,.014);fl(u1-st,u1,y0,y1,.014);fl(u0+st,u1-st,y0,y0+.07,.014);fl(u0+st,u1-st,y1-.07,y1,.014)
        a0,a1,b0,b1=u0+st,u1-st,y0+.07,y1-.07; bev(a0,a1,b0,b1,.014,.014,.004); bev(a0+.014,a1-.014,b0+.014,b1-.014,.045,.004,.012); fl(a0+.059,a1-.059,b0+.059,b1-.059,.012)
segs=[((-X,0,-Z),(WIN[0][0]-.11,0,-Z),(0,0,1)),((WIN[0][1]+.11,0,-Z),(WIN[1][0]-.11,0,-Z),(0,0,1)),((WIN[1][1]+.11,0,-Z),(X,0,-Z),(0,0,1)),
 ((X,0,-Z),(X,0,Z),(-1,0,0)),((X,0,Z),(DOOR[1]+.13,0,Z),(0,0,-1)),((DOOR[0]-.13,0,Z),(-X,0,Z),(0,0,-1)),((-X,0,Z),(-X,0,.86),(1,0,0)),((-X,0,-.86),(-X,0,-Z),(1,0,0))]
for s in segs: dado(*s)
for a,b,o in(((-X,0,-Z),(X,0,-Z),(0,0,1)),((X,0,-Z),(X,0,Z),(-1,0,0)),((X,0,Z),(-X,0,Z),(0,0,-1)),((-X,0,Z),(-X,0,Z*-1),(1,0,0))):
    mould('trim',corn,a,b,o); a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a)
    for t in np.arange(.10,L-.05,.085): c=a+(b-a)*t/L+np.array(o)*.045+[0,2.825,0]; h=np.abs((b-a)/L)*.021+np.abs(np.array(o))*.014+[0,.016,0]; box('trim',c,h,faces='xXyzZ',seg=1)
# ------------------------------------------------ windows
for w0,w1 in WIN:
    y0,y1=WY; cx=(w0+w1)/2; hw=(w1-w0)/2; zf=-Z
    for sx in(-1,1):
        box('trim',(cx+sx*(hw+.045),(y0+y1)/2+.02,zf+.016),(.052,(y1-y0)/2+.03,.018),.006); box('trim',(cx+sx*(hw+.088),(y0+y1)/2+.02,zf+.026),(.014,(y1-y0)/2+.03,.026),.005)
        box('trim',(cx+sx*(hw-.008),(y0+y1)/2,zf-.10),(.010,(y1-y0)/2,.11))
    box('trim',(cx,y1+.055,zf+.020),(hw+.11,.055,.022),.006); box('trim',(cx,y1+.125,zf+.035),(hw+.14,.018,.040),.008)
    box('trim',(cx,y0-.012,zf+.03),(hw+.13,.018,.055),.008); box('trim',(cx,y0-.07,zf+.014),(hw+.09,.045,.014),.006); box('trim',(cx,y0+.004,zf-.10),(hw,.006,.11)); box('trim',(cx,y1-.004,zf-.10),(hw,.006,.11))
    # panel below sill to the floor
    for q0,q1 in((w0-.11,w1+.11),): mould('trim',base,(q0,0,zf),(q1,0,zf),(0,0,1)); box('trim',((q0+q1)/2,.34,zf+.006),((q1-q0)/2,.20,.008),seg=.12)
    raise_=.17 if w0>0 else .0
    def sash(yb,yt,z):
        t=.022; ym=(yb+yt)/2
        for sx in(-1,1): box('trim',(cx+sx*(hw-.02-t),ym,z),(t,(yt-yb)/2,.016),.004)
        for y in(yb+t,yt-t): box('trim',(cx,y,z),(hw-.02-2*t+.001,t,.016),.004)
        for k in(1,2): box('trim',(cx-hw+.064+(2*hw-.128)*k/3,ym,z),(.009,(yt-yb)/2-2*t,.013),.004)
        box('trim',(cx,ym,z),(hw-.064,.009,.013),.004)
        Q=np.array([[[cx-hw+.06,yb+.04,z],[cx+hw-.06,yb+.04,z]],[[cx-hw+.06,yt-.04,z],[cx+hw-.06,yt-.04,z]]]); V,F,U=grid(Q); put('pane',V,F,[q*[3,2] for q in U])
    mid=(y0+y1)/2; sash(mid-.02,y1-.01,zf-.15); sash(y0+.01+raise_*1.0,mid+.02+raise_*1.0,zf-.10)
    # curtains: two hung lengths, tied back, plus a swagged valance
    for sx in(-1,1):
        nu,nv=54,34; Q=np.zeros((nv,nu,3))
        for j in range(nv):
            t=j/(nv-1); y=2.72-2.60*t; tie=np.exp(-((y-1.18)/.34)**2); wd=.47-.27*tie-.05*np.exp(-((y-1.18)/.10)**2)
            for i in range(nu):
                u=i/(nu-1); ph=u*2*np.pi*6.5; am=(.030-.010*tie)*(1+.25*np.sin(u*9+t*4)); off=.02+.16*max(0,1-abs(y-1.9)/.9)*(u**2)*.3
                Q[j,i]=(cx+sx*(hw+.16-u*wd), y, zf+.115+am*np.sin(ph+.6*np.sin(t*3))+.012*np.sin(ph*2.3+t*5))
        V,F,U=grid(Q); N=normals(V,F)
        if N[:,2].mean()<0: F=[f[::-1] for f in F];U=[u[::-1] for u in U]
        put('curtain',V,F,[q*[1.6,4.6] for q in U])
        th=np.linspace(0,2*np.pi,20); tube('tassel',[(cx+sx*(hw+.085)+.115*np.cos(a),1.18-.03*np.cos(a)*-sx,zf+.115+.062*np.sin(a)) for a in th],.009)
        lathe('tassel',smooth([(.001,0),(.012,-.006),(.016,-.03),(.010,-.045),(.019,-.06),(.021,-.15),(.001,-.152)]),(cx+sx*(hw-.02),1.14,zf+.185),n=12)
    nu,nv=80,12; Q=np.zeros((nv,nu,3))
    for j in range(nv):
        for i in range(nu):
            u=i/(nu-1); t=j/(nv-1); sw=abs(np.sin(u*np.pi*2)); dpt=.20+.14*sw**.7
            Q[j,i]=(cx-(hw+.20)+u*2*(hw+.20),2.735-t*dpt,zf+.16+.035*np.sin(t*9+1)*sw*(t>0)+.02*sw*t)
    V,F,U=grid(Q,flip=False); N=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]]); F=F if N[2]>0 else [f[::-1] for f in F]; put('curtain',V,F,[q*[4,.9] for q in U])
# street outside
Q=np.array([[[-9,-3.2,-9.5],[9,-3.2,-9.5]],[[-9,6.2,-9.5],[9,6.2,-9.5]]]); V,F,U=grid(Q); add('street',V,F,U)
# ------------------------------------------------ door
d0,d1=DOOR; cx=(d0+d1)/2; hw=(d1-d0)/2
for sx in(-1,1): box('trim',(cx+sx*(hw+.055),1.10,Z-.018),(.062,1.11,.020),.007); box('trim',(cx+sx*(hw+.108),1.10,Z-.028),(.014,1.11,.028),.005)
box('trim',(cx,2.24,Z-.022),(hw+.12,.062,.024),.007); box('trim',(cx,2.32,Z-.045),(hw+.16,.022,.05),.01)
box('doorw',(cx,1.085,Z+.022),(hw-.002,1.084,.020),faces='z',seg=.12)
for px in(-1,1):
    for y0_,y1_ in((.22,.86),(1.02,1.66),(1.78,2.05)):
        w_=(hw-.17)/2+.0; c_=cx+px*(.055+w_); 
        for (bx,by,hx,hy) in((c_,y0_,w_,.012),(c_,y1_,w_,.012),(c_-w_,(y0_+y1_)/2,.012,(y1_-y0_)/2),(c_+w_,(y0_+y1_)/2,.012,(y1_-y0_)/2)): box('doorw',(bx,by,Z-.002),(hx,hy,.008),.005)
        box('doorw',(c_,(y0_+y1_)/2,Z+.0),(w_-.045,(y1_-y0_)/2-.045,.008),.007)
with at((cx-hw+.075,1.0,Z-.002),rx=-np.pi/2): lathe('brass',smooth([(.030,0),(.030,.005),(.012,.008),(.010,.03),(.022,.038),(.030,.052),(.024,.068),(.001,.073)]))
# ------------------------------------------------ fireplace on the -x wall, facing +x
with at((-X,0,0),ry=np.pi/2):   # local: x along wall, z out into the room
    for sx in(-1,1):
        box('trim',(sx*.72,.62,.055),(.10,.62,.055),.008); box('trim',(sx*.72,.06,.07),(.115,.06,.07),.008); box('trim',(sx*.72,.62,.113),(.065,.44,.006),.004)
        for k in range(4): box('trim',(sx*.72-.042+k*.028,.62,.119),(.007,.40,.005),.004,seg=.2)
        box('marble',(sx*.56,.50,.012),(.062,.50,.018),.003); box('trim',(sx*.72,1.14,.075),(.112,.10,.075),.008)
        lathe('trim',smooth([(.05,0),(.05,.004),(.036,.010),(.040,.016),(.020,.018),(.001,.020)]),(0,0,0),n=20) if False else None
    box('marble',(0,1.05,.012),(.622,.055,.018),.003); box('trim',(0,1.17,.062),(.61,.066,.062),.008); box('trim',(0,1.17,.128),(.34,.040,.006),.005)
    mould('trim',[(0,1.235),(.15,1.235),(.155,1.25),(.175,1.262),(.195,1.285),(.215,1.292),(.218,1.318),(.0,1.320)],(-.88,0,0),(.88,0,0),(0,0,1))
    for sx in(-1,1): box('trim',(sx*.878,1.277,.105),(.004,.042,.105))
    # firebox
    box('brick',(0,.5,-.36),(.50,.5,.01),faces='Z',seg=.1); 
    for sx in(-1,1): box('brick',(sx*.505,.5,-.17),(.01,.5,.19),faces='X' if sx<0 else 'x',seg=.1)
    box('brick',(0,1.0,-.17),(.5,.01,.19),faces='y',seg=.1); box('brick',(0,.004,-.17),(.5,.006,.19),faces='Y',seg=.1); box('marble',(0,.008,.24),(.92,.010,.24),.004)
    for sx in(-1,1):
        lathe('brass',smooth([(.045,0),(.045,.02),(.018,.04),(.014,.10),(.026,.13),(.014,.16),(.013,.27),(.024,.29),(.034,.33),(.026,.37),(.010,.385),(.012,.40),(.001,.415)]),(sx*.27,.015,-.02)); box('iron',(sx*.27,.075,-.16),(.008,.008,.14))
    for k,(x0,y_,z_,a,r_) in enumerate(((0,.125,-.13,.05,.045),(.02,.120,-.23,-.06,.05),(-.01,.205,-.18,.12,.042))):
        p=[(x0-.36*np.cos(a)+t*.72*np.cos(a),y_+.008*np.sin(t*9+k),z_+(t-.5)*.5*np.sin(a)) for t in np.linspace(0,1,12)]; tube('bark',p,[r_*(1+.06*np.sin(i*2.1+k)) for i in range(12)],n=14)
        for e,sgn in((p[0],-1),(p[-1],1)):
            with at(e,rz=-sgn*np.pi/2): lathe('woodend',[(r_*1.0,0),(r_*.5,.002),(.001,.002)],n=14)
    # bracket clock on the mantel
    with at((0,1.322,.10)):
        box('mahog',(0,.018,0),(.135,.018,.085),.005); box('mahog',(0,.17,0),(.115,.135,.070),.005); box('mahog',(0,.315,0),(.128,.012,.080),.005)
        lathe('mahog',smooth([(.118,.327),(.112,.345),(.085,.365),(.05,.378),(.03,.385)]),sz=.62,n=32); lathe('brass',smooth([(.03,.383),(.012,.392),(.016,.405),(.022,.418),(.014,.432),(.001,.442)]),n=16)
        Q=np.array([[[-.088,.072,.0715],[.088,.072,.0715]],[[-.088,.262,.0715],[.088,.262,.0715]]]); V,F,_=grid(sub(Q)); w_=Q[0,1]-Q[0,0];h_=Q[1,0]-Q[0,0]; U=[np.stack([(V[f]-Q[0,0])@w_/(w_@w_),(V[f]-Q[0,0])@h_/(h_@h_)],1) for f in F]; put('dial',V,F,U)
        for a,b,c,d in((-.094,.167,.006,.10),(.094,.167,.006,.10)): box('brass',(a,b,.074),(c,d,.004),.002)
        for b in(.067,.267): box('brass',(0,b,.074),(.10,.006,.004),.002)
        for sx in(-1,1):
            for sz in(-1,1): lathe('brass',smooth([(.001,0),(.012,.003),(.013,.012),(.008,.018)]),(sx*.12,-.012,sz*.07),n=10)
    for sx in(-1,1):   # garniture vases
        lathe('china',smooth([(.030,0),(.032,.008),(.022,.02),(.045,.06),(.060,.11),(.052,.16),(.030,.19),(.028,.21),(.042,.235),(.039,.235),(.025,.21)]),(sx*.48,1.322,.10),uvs=5)
    # looking-glass
    Q=np.array([[[-.40,1.60,.030],[.40,1.60,.030]],[[-.40,2.52,.030],[.40,2.52,.030]]]); V,F,U=grid(Q); put('mirror',V,F,U)
    fr=[(0,0),(.0,.035),(.014,.045),(.022,.034),(.036,.052),(.052,.046),(.060,.030),(.060,0)]
    for (x0,y0_,x1,y1_) in((-.42,1.58,-.42,2.54),(.42,2.54,.42,1.58),(-.42,2.54,.42,2.54),(.42,1.58,-.42,1.58)):
        vert=x0==x1; o=np.array([np.sign(x0),0,0]) if vert else np.array([0,1 if y0_>2 else -1,0]); a=np.array([x0,y0_,0.]);b=np.array([x1,y1_,0.]); d=nz(b-a)
        Q=np.array([[a+(b-a)*t+o*(u_-.02)+d*(u_-.02)*(1 if t==1 else -1 if t==0 else 0)+np.array([0,0,z_]) for t in np.linspace(0,1,7)] for u_,z_ in fr]); V,F,U=grid(Q); N=normals(V,F)
        if N[:, 2].mean()<0: F=[f[::-1] for f in F]
        put('gilt',V,F,[q*[2,.3] for q in U])
    for k in range(-6,7):   # carved cresting
        a=k/6; lathe('gilt',smooth([(.001,0),(.020,.006),(.016,.022),(.001,.030)]),(a*.30,2.60+.13*(1-a*a)-.02,.03),n=10)
        tube('gilt',[(a*.30,2.58,.025),(a*.32,2.60+.07*(1-a*a),.035),(a*.30,2.60+.13*(1-a*a),.03)],[.014,.018,.010],n=8)
SC=[]
def candle(p,h=.16,r=.0105):
    lathe('wax',smooth([(r*1.0,0),(r*1.02,h*.3),(r,h*.7),(r*1.05,h*.93),(r*.92,h*.985),(r*.45,h*.965),(.0008,h*.955)],2),p,n=14); q=np.array(p,float)
    for t in reversed(G.st): q=t(q)
    tube('wick',[(p[0],p[1]+h*.95,p[2]),(p[0]+.0005,p[1]+h*.95+.006,p[2]),(p[0]+.003,p[1]+h*.95+.011,p[2])],.0008,n=5); SC.append(q+[0,h+.022,0])
for z_ in(-.72,.72):
    with at((-X,1.78,z_),ry=np.pi/2):
        lathe('brass',smooth([(.001,.0),(.05,.0),(.055,.006),(.042,.012),(.018,.018),(.012,.03),(.001,.034)]),n=20) if False else box('brass',(0,0,.006),(.045,.085,.006),.004)
        tube('brass',[(0,-.03,.01),(0,-.065,.05),(0,-.06,.095),(0,-.02,.12),(0,.0,.122)],.006); lathe('brass',smooth([(.006,-.005),(.034,.004),(.036,.010),(.014,.012),(.012,.03),(.016,.036),(.011,.037),(.010,.02)]),(0,0,.122),n=18); candle((0,.024,.122),.13)
# ------------------------------------------------ dining table  1.12 x 1.78
TX,TZ,TY=.56,.89,.745
def rrect(hx,hz,r,n=7):
    o=[]
    for cx_,cz_,a0 in((hx-r,hz-r,0),(-hx+r,hz-r,90),(-hx+r,-hz+r,180),(hx-r,-hz+r,270)):
        for a in np.linspace(a0,a0+90,n): o.append((cx_+r*np.cos(np.radians(a)),cz_+r*np.sin(np.radians(a))))
    return np.array(o)
def dens(o,m=.10):
    q=[]
    for a,b in zip(o,np.roll(o,-1,0)):
        k=max(1,int(np.linalg.norm(b-a)/m)); q+=[a+(b-a)*t/k for t in range(k)]
    return np.array(q)
ol=dens(rrect(TX,TZ,.10)); 
Vt=np.vstack([[0,TY,0],np.c_[ol[:,0],np.full(len(ol),TY),ol[:,1]]]); Ft=[[0,1+(i+1)%len(ol),1+i] for i in range(len(ol))]; lmT=(.90,.44,.995,.44+.095*1.0)
add('tabletop',Vt,Ft,[Vt[f][:,[2,0]]*1.0 for f in Ft],U1=[np.stack([(Vt[f][:,0]+TX)/(2*TX),(Vt[f][:,2]+TZ)/(2*TZ)],1) for f in Ft],lm=True,lmtab=True)
pr=[(0,0),(.006,-.002),(.010,-.008),(.006,-.013),(.011,-.018),(.006,-.024),(-.01,-.028)]; n_=ol-np.roll(ol,1,0); nn=np.c_[ (np.roll(ol,-1,0)-np.roll(ol,1,0))[:,1],-(np.roll(ol,-1,0)-np.roll(ol,1,0))[:,0]]; nn/=np.linalg.norm(nn,axis=1)[:,None]
Q=np.array([[[p[0]+m[0]*d,TY+y,p[1]+m[1]*d] for p,m in zip(ol,nn)] for d,y in pr]); V,F,U=grid(Q,close=True); N=normals(V,F); c=(N[:,[0,2]]*V[:,[0,2]]).sum(1).mean(); F=F if c>0 else [f[::-1] for f in F]; add('mahog',V,F,[q*[6,.1] for q in U])
box('mahog',(0,TY-.03,0),(TX-.02,.004,TZ-.02),faces='y'); box('mahog',(0,TY-.085,TZ-.13),(TX-.12,.052,.011)); box('mahog',(0,TY-.085,-TZ+.13),(TX-.12,.052,.011))
for sx in(-1,1):
    box('mahog',(sx*(TX-.12),TY-.085,0),(.011,.052,TZ-.13))
    for sz in(-1,1):
        L=[(.030,0),(.030,-.11),(.0285,-.12),(.014,-.66),(.017,-.662),(.017,-.705),(.012,-.713)]; Q=np.array([[[sx*(TX-.12)+a*r,TY-.03+y,sz*(TZ-.13)+b*r] for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for r,y in L])
        for k in range(4): V,F,U=grid(Q[:,[k,(k+1)%4]]); N=normals(V,F).mean(0); cc_=V.mean(0)-[sx*(TX-.12),V[:,1].mean(),sz*(TZ-.13)]; F=F if N@cc_>0 else [f[::-1] for f in F]; put('mahog',V,F,[q*[.06,.7] for q in U])
# ------------------------------------------------ shield-back chairs (local: sitter faces +z, seat top .455)
def chair():
    sw,sd=.255,.225
    nu,nv=15,13; Q=np.zeros((nv,nu,3))
    for j in range(nv):
        for i in range(nu):
            u=i/(nu-1)*2-1;v=j/(nv-1)*2-1; w=sw*(1+.10*v); e=(1-abs(u)**5)*(1-abs(v)**5); Q[j,i]=(u*w,.415+.045*e**.55,v*sd)
    V,F,U=grid(Q,flip=True); N=normals(V,F); F=F if N[:,1].mean()>0 else [f[::-1] for f in F]; put('seat',V,F,[q*[2,1.8] for q in U])
    for (x0,z0),(x1,z1) in(((-sw*1.1,sd),(sw*1.1,sd)),((sw*1.1,sd),(sw*.9,-sd)),((sw*.9,-sd),(-sw*.9,-sd)),((-sw*.9,-sd),(-sw*1.1,sd))):
        a=np.array([x0,0,z0]);b=np.array([x1,0,z1]);d=nz(b-a);o=np.array([d[2],0,-d[0]]); m=(a+b)/2; o=o if o@m>0 else -o; Q=np.array([[a+(b-a)*t+o*dd+np.array([0,y,0]) for t in np.linspace(0,1,6)] for dd,y in((.002,.418),(.004,.415),(.004,.352),(-.02,.352))]); V,F,U=grid(Q); N=normals(V,F)[:6].mean(0); F=F if N@o>0 else [f[::-1] for f in F]; put('mahog',V,F,[q*[.5,.06] for q in U])
    for sx in(-1,1):
        tube('mahog',[(sx*(sw*1.1-.015),y,sd-.015) for y in(.405,.30,.15,.06,.0)],[.026,.024,.018,.0155,.018],n=4)
        tube('mahog',[(sx*(sw*.9-.012),y,z_) for y,z_ in((.0,-sd-.075),(.12,-sd-.035),(.30,-sd-.002),(.42,-sd+.0),(.50,-sd-.008),(.56,-sd-.018))],[.019,.019,.021,.021,.018,.015],n=8,sq=(1,.8))
    t=np.linspace(0,1,40); zz=lambda y:-sd-.010-(y-.5)*.20
    half=[(0,.525),(.08,.545),(.155,.61),(.205,.71),(.228,.82),(.222,.90),(.19,.935),(.12,.945),(.06,.965),(0,.975)]; hp=smooth(half,5)
    for sx in(-1,1): tube('mahog',[(sx*x,y,zz(y)) for x,y in hp],[.0135]*len(hp),n=8,sq=(1,.75))
    for k in(-2,-1,0,1,2): tube('mahog',[(k*(.012+.040*np.sin(q*np.pi*.62)),.535+q*(.975-.545-.012*k*k),zz(.535+q*.42)+.0) for q in np.linspace(0,1,14)],[.0085-.003*np.sin(q*np.pi) for q in np.linspace(0,1,14)],n=6,sq=(1.5,.7))
    lathe('mahog',smooth([(.001,0),(.03,.0),(.032,.01),(.001,.014)]),(0,.72,zz(.72)-.005),n=12) if False else None
PL={'jefferson':((0,0,-TZ-.285),0),'hamilton':((TX+.285,0,-.04),-np.pi/2),'madison':((-TX-.285,0,-.04),np.pi/2)}
for n,(p,ry) in PL.items():
    with at(p,ry=ry): chair()
with at((.10,0,TZ+.47),ry=np.pi+.22): chair()
# ------------------------------------------------ sideboard on +x wall
with at((X,0,0),ry=-np.pi/2):
    w,dp,hh=.86,.27,.92
    box('mahog',(0,hh-.012,dp),(w+.02,.012,dp+.015),.005,grain=0); box('mahog',(0,.72,dp),(w,.188,dp-.005),.004)
    for cx_,hw_,hy,cy in((0,.34,.055,.845),(-.60,.23,.155,.72),(.60,.23,.155,.72)):
        box('venr',(cx_,cy,2*dp-.002),(hw_,hy,.008),.004)
        for sx in((-.18,.18) if hw_>.3 else (0,)):
            with at((cx_+sx,cy,2*dp+.006)): tube('brass',[(-.035,0,0),(-.034,-.012,.014),(0,-.022,.018),(.034,-.012,.014),(.035,0,0)],.0028,n=7); box('brass',(0,.0,.001),(.044,.013,.0015),.001)
    for cx_ in(-w+.03,-.36,.36,w-.03):
        for z_ in(.035,2*dp-.035): tube('mahog',[(cx_,y,z_) for y in(.54,.40,.10,.095,.05,0)],[.036,.033,.022,.026,.025,.018],n=4)
    with at((0,hh,dp)):
        lathe('silver',smooth([(.075,0),(.078,.012),(.03,.03),(.024,.06),(.085,.10),(.125,.16),(.130,.21),(.118,.235),(.122,.24),(.110,.25),(.06,.285),(.022,.30),(.012,.31),(.018,.325),(.010,.338),(.001,.342)]),n=40)
        for sx in(-1,1): tube('silver',[(sx*.125,.20,0),(sx*.165,.225,0),(sx*.172,.18,0),(sx*.145,.13,0),(sx*.118,.145,0)],.006,n=8)
        for sx in(-1,1):
            lathe('silver',smooth([(.058,0),(.058,.008),(.030,.018),(.014,.035),(.012,.10),(.019,.13),(.012,.16),(.011,.20),(.020,.215),(.030,.222),(.014,.226),(.012,.24)]),(sx*.62,0,-.02)); candle((sx*.62,.23,-.02),.17)
        for k in range(6): lathe('china',[(.001,.004),(.06,.004),(.085,.010),(.112,.016),(.113,.014),(.086,.006),(.06,.0)],(.34,k*.0075,.02),n=32,uvs=5)
        for i,(x_,z_) in enumerate(((-.30,.05),(-.40,-.05))): lathe('glass',smooth([(.045,.0),(.056,.01),(.060,.05),(.050,.11),(.022,.15),(.016,.20),(.024,.212),(.020,.212),(.012,.20)]),(x_,0,z_),glass=True); lathe('wine',smooth([(.001,.008),(.050,.010),(.056,.05),(.050,.098),(.001,.100)]),(x_,0,z_)); lathe('glass',smooth([(.010,.195),(.012,.213),(.024,.225),(.022,.25),(.001,.26)]),(x_,0,z_),glass=True)
    # framed map above
    Q=np.array([[[-.58,1.36,.016],[.58,1.36,.016]],[[-.58,2.20,.016],[.58,2.20,.016]]]); V,F,_=grid(sub(Q)); w_=Q[0,1]-Q[0,0];h_=Q[1,0]-Q[0,0]; U=[np.stack([(V[f]-Q[0,0])@w_/(w_@w_),(V[f]-Q[0,0])@h_/(h_@h_)],1) for f in F]; put('map',V,F,U)
    for cx_,cy,hx,hy in((0,1.345,.605,.018),(0,2.215,.605,.018),(-.595,1.78,.018,.45),(.595,1.78,.018,.45)): box('ebony',(cx_,cy,.016),(hx,hy,.016),.007)
# ------------------------------------------------ dumbwaiter behind Jefferson's left
DW=(1.02,0,-1.62)
with at(DW):
    lathe('mahog',smooth([(.030,.16),(.036,.20),(.022,.26),(.018,.44),(.020,.46),(.018,.48),(.026,.56),(.016,.66),(.015,.80),(.018,.86),(.014,.95),(.013,1.06),(.006,1.08),(.012,1.10),(.001,1.12)]),n=18)
    for y,r in((.47,.29),(.80,.24),(1.06,.19)): lathe('mahog',[(.001,y+.004),(r*.5,y+.004),(r-.012,y+.004),(r-.008,y+.012),(r,y+.012),(r+.002,y),(r-.006,y-.008),(r*.5,y-.008),(.02,y-.010)],n=40)
    for k in range(3): a=k*2*np.pi/3+.4; tube('mahog',[(np.cos(a)*d,y,np.sin(a)*d) for d,y in((.02,.24),(.09,.225),(.17,.13),(.24,.04),(.29,.022),(.315,.018))],[.022,.021,.017,.015,.018,.012],n=8)
    for k in range(5): lathe('china',[(.001,.004),(.05,.004),(.075,.010),(.098,.016),(.099,.014),(.076,.006),(.05,.0)],(-.12,.474+k*.007,.06),n=28,uvs=5)
    for x_,z_,y in((.10,-.08,.474),(.06,.13,.474),(.05,-.06,.804)): lathe('bottle',smooth([(.001,.0),(.040,.0),(.043,.01),(.044,.10),(.042,.16),(.018,.21),(.014,.27),(.017,.272),(.017,.282),(.012,.284)]),(x_,y,z_),n=22)
    lathe('silver',smooth([(.001,.004),(.03,.004),(.075,.03),(.10,.05),(.103,.05),(.078,.026),(.035,.0)]),(-.08,.804,.03)); 
# ------------------------------------------------ on the table
def stick(x,z,ry):
    with at((x,TY,z),ry=ry):
        lathe('silver',smooth([(.075,0),(.077,.007),(.062,.014),(.030,.022),(.014,.045),(.012,.09),(.021,.115),(.013,.14),(.011,.22),(.016,.25),(.022,.262),(.014,.272),(.012,.30)]),n=32)
        for sx in(-1,1):
            tube('silver',[(0,.265,0),(sx*.05,.245,0),(sx*.10,.255,0),(sx*.135,.29,0),(sx*.14,.315,0)],[.007,.006,.006,.006,.007],n=8); lathe('silver',smooth([(.006,.305),(.036,.318),(.038,.324),(.013,.328),(.0125,.345),(.017,.352),(.012,.353)]),(sx*.14,0,0),n=20); candle((sx*.14,.338,0),.15+.012*sx)
        lathe('silver',smooth([(.006,.29),(.038,.303),(.040,.310),(.014,.314),(.0125,.335),(.017,.342),(.012,.343)]),n=20); candle((0,.328,0),.185)
stick(0,-.50,.0+.35); stick(.0,.52,-.25)
def goblet(x,z,wine=.5,**kk):
    o=[(.034,.0),(.035,.0015),(.012,.004),(.005,.009),(.0042,.05),(.0065,.066),(.022,.080),(.033,.105),(.034,.130),(.0305,.158)]; i=[(.0295,.158),(.0325,.130),(.0315,.105),(.020,.083),(.001,.078)]
    lathe('glass',np.vstack([smooth(o),smooth(i)]),(x,TY+.0005,z),glass=True,n=30,**kk)
    if wine: h=.080+.05*wine; r=np.interp(h,[.08,.105,.13],[.0195,.0312,.0322]); lathe('wine',[(.001,.0785),(.0193,.0832),(np.interp((h+.083)/2,[.083,.105,.13],[.0195,.0312,.0322]),(h+.083)/2),(r,h),(.001,h+.0002)],(x,TY+.0005,z),n=30,**kk)
goblet(-.198,-.632,.7,held=1); goblet(.36,.19,.55); goblet(-.345,.20,.3); goblet(.12,.70,0)
def plate(x,z,r=.105):
    lathe('china',smooth([(.001,.006),(r*.45,.006),(r*.60,.007),(r*.68,.012),(r*.99,.020),(r*1.0,.0185),(r*.7,.008),(r*.58,.0),(r*.3,.001)],2),(x,TY+.0004,z),n=44,uvs=1/r*.5,plate=True)
plate(.06,-.735); plate(.385,-.30); plate(-.385,-.33); plate(0,.745)
def cutlery(x,z,ry,kind):
    with at((x,TY+.003,z),ry=ry):
        s=np.linspace(0,1,16)
        if kind=='spoon':
            tube('silver',[(0,.004*np.sin(t*3),-.06+t*.10) for t in s],[.0042-.0016*t for t in s],n=8,sq=(1.3,.5)); lathe('silver',smooth([(.001,-.001),(.010,.001),(.0145,.005),(.0135,.005),(.001,.001)]),(0,.001,.058),sz=1.45,n=18)
        else:
            tube('silver',[(0,.003,-.075+t*.08) for t in s],[.006]*16,n=8,sq=(1,.7)); tube('silver',[(0,.003,.005+t*.095) for t in s],[.0085*(1-.5*t*t) for t in s],n=6,sq=(1,.12))
for x,z,r_,k in((.18,-.735,0.05,'spoon'),(-.055,-.74,-.04,'knife'),(.39,-.175,-1.55,'spoon'),(.385,-.435,-1.6,'knife'),(-.38,-.21,1.55,'spoon'),(-.385,-.46,1.62,'knife'),(-.125,.745,3.1,'spoon'),(.24,.74,3.2,'knife')): cutlery(x,z,r_,k)
# fruit: footed bowl of oranges and cherries; loose strawberries on plates
with at((0,TY,.02)):
    lathe('china',smooth([(.055,0),(.057,.010),(.030,.022),(.026,.04),(.06,.052),(.117,.083),(.142,.110),(.140,.112)]),n=44,uvs=4)
    lathe('china',smooth([(.139,.111),(.112,.092),(.06,.066),(.001,.062)]),n=44,uvs=4)
    def orange(p,r=.034): lathe('orange',smooth([(.001,-r*.95),(r*.5,-r*.86),(r*.87,-r*.48),(r,0),(r*.87,r*.48),(r*.5,r*.84),(r*.10,r*.90),(.001,r*.86)]),p,n=22,uvs=6)
    for k in range(6): a=k*np.pi/3+.2; orange((np.cos(a)*.072,.108+.003*(k%2),np.sin(a)*.072),.0345)
    orange((0,.115,0)); 
    for k in range(3): a=k*2.09+.7; orange((np.cos(a)*.038,.160,np.sin(a)*.038),.033)
    for k in range(5): a=k*1.256; tube('leaf',[(np.cos(a)*d,.135+.02*np.sin(d*30),np.sin(a)*d) for d in np.linspace(.085,.145,7)],[.002,.009,.013,.014,.011,.006,.001],n=6,sq=(1,.12))
def berry(x,z,y,r,mat):
    lathe(mat,smooth([(.001,-r),(r*.7,-r*.7),(r,0),(r*.7,r*.7),(.001,r*.85)]) if mat=='cherry' else smooth([(.001,-r*1.2),(r*.5,-r*.8),(r*.95,r*.1),(r*.8,r*.7),(.001,r*.8)]),(x,TY+y+r,z),n=12)
for (cx_,cz_),m,cnt in(((.385,-.30),'cherry',9),((-.385,-.33),'strawb',6),((.06,-.735),'strawb',5),((0,.745),'cherry',0)):
    for k in range(cnt): a=rng.uniform(0,6.28);d=.045*np.sqrt(k/max(cnt,1)); berry(cx_+np.cos(k*2.4)*d,cz_+np.sin(k*2.4)*d,.0065,.0095 if m=='cherry' else .0125,m)
# decanter, papers, ink
for x_,z_,f in((.20,-.335,1),(-.19,.335,.55)):
    with at((x_,TY,z_)):
        lathe('glass',smooth([(.048,.0),(.056,.008),(.058,.03),(.056,.075),(.045,.115),(.020,.155),(.0165,.19),(.0175,.20),(.030,.212),(.028,.213),(.014,.20),(.013,.17)]),glass=True,n=36); h=.03+.075*f
        lathe('wine',smooth([(.001,.007),(.050,.009),(.0545,.03),(np.interp(h,[.03,.075,.115],[.0545,.0525,.042]),h),(.001,h+.0005)],2),n=36); lathe('glass',smooth([(.010,.185),(.013,.212),(.020,.222),(.026,.24),(.018,.262),(.001,.27)]),glass=True,n=20)
def sheet_(x,z,ry,w,h,y,mat='paper',curl=.006):
    Q=np.zeros((12,9,3))
    for j in range(12):
        for i in range(9): u=i/8-.5;v=j/11-.5; Q[j,i]=(u*w,y+curl*((abs(u)*2)**4*.5+(max(0,v)*2)**3),-v*h)
    with at((x,TY,z),ry=ry): V,F,U=grid(Q); N=normals(V,F); F=F if N[:,1].mean()>0 else [f[::-1] for f in F]; put(mat,V,F,U)
sheet_(.27,.06,-np.pi/2+.22,.20,.32,.0035); sheet_(.255,.035,-np.pi/2+.05,.20,.32,.0018,'paper2',.002); sheet_(-.20,-.085,np.pi/2-.10,.30,.24,.0018,'tmap',.004); sheet_(.13,-.12,.5,.19,.30,.0012,'paper2',.003)
with at((.13,TY,.235)):
    lathe('silver',smooth([(.032,0),(.033,.006),(.027,.010),(.026,.034),(.030,.038),(.020,.041),(.012,.040),(.011,.028)]),n=24)
    tube('quill',[(.006,.03,.0),(.02,.085,-.008),(.045,.155,-.02),(.085,.215,-.035)],[.0016,.0019,.0015,.0006],n=6)
    Q=np.array([[np.array([.018+t*.072,.078+t*.145-.02*t*t,-.007-t*.03])+np.array([.75,-.35,.3])*s*.016*np.sin(np.pi*min(1,t*.93+.07))**.6 for s in np.linspace(-1,1,5)] for t in np.linspace(0,1,14)]); V,F,U=grid(Q); put('feather',V,F,U)
for x_,z_,r_ in((.44,-.55,.5),(-.42,.05,-.3)):   # folded napkins
    with at((x_,TY,z_),ry=r_):
        for k in range(3): box('napkin',(0,.004+.0065*k,0),(.055-.002*k,.0032,.085-.003*k),.003,seg=.02)
pickle.dump(dict(parts=P,candles=np.array(SC),place=PL,TY=TY,T=(TX,TZ)),open('room.pkl','wb'))
if __name__=='__main__': print(len(P),sum(len(p['V']) for p in P),len(SC),sorted({p['mat'] for p in P}))
