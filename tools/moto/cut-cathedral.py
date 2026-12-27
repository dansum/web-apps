# Изрязва Катедралата от сканирания модел (без дърветата и плочника) и я напасва върху очертанието от картата.
#   python3 -I cut-cathedral.py <свален.glb> docs/moto/src/bgtracks.js <изход.npz>;  после build-cathedral.py
# pip: numpy scipy shapely pillow
import sys,time
import struct,json,numpy as np
from io import BytesIO
from PIL import Image
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=28+n
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];d={5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']];s=v.get('byteStride') or c*np.dtype(d).itemsize;off=o+v.get('byteOffset',0)+a.get('byteOffset',0)
        raw=np.frombuffer(b,np.uint8,count=s*(a['count']-1)+c*np.dtype(d).itemsize,offset=off)
        if s==c*np.dtype(d).itemsize: return raw.view(d).reshape(-1,c)
        return np.lib.stride_tricks.as_strided(raw,(a['count'],c*np.dtype(d).itemsize),(s,1)).copy().view(d).reshape(-1,c)
    P=[];U=[];I=[];k=0
    for m in j['meshes']:
        p=m['primitives'][0];q=acc(p['attributes']['POSITION']);P.append(q);U.append(acc(p['attributes']['TEXCOORD_0']));I.append(acc(p['indices']).astype(np.int64).reshape(-1,3)+k);k+=len(q)
    im=j['images'][0];v=j['bufferViews'][im['bufferView']];img=Image.open(BytesIO(b[o+v.get('byteOffset',0):][:v['byteLength']])).convert('RGB')
    return np.vstack(P),np.vstack(U),np.vstack(I),img
from shapely.geometry import Polygon
from shapely import contains_xy
from scipy.optimize import minimize
t0=time.time();P,U,I,img=load(sys.argv[1]);P=P.astype('f8')
s=open(sys.argv[2],encoding='utf-8').read();i=s.index('marks: ')+7;d,_=json.JSONDecoder().raw_decode(s[i:]);a=d['cathedral'];poly=Polygon(list(zip(a[::2],a[1::2])));c=poly.centroid
g=np.percentile(P[(P[:,0]>-10)&(P[:,0]<25)&(P[:,1]<-12)][:,2],20);print('земя',g)
x0,y0=P[:,0].min(),P[:,1].min()
# център по снимката отгоре: x 165..583, y 205..490 при 9 т/м, височина 650
rx=lambda px:px/9+x0; ry=lambda py:(650-py)/9+y0
box=(P[:,0]>rx(160))&(P[:,0]<rx(585))&(P[:,1]>ry(495))&(P[:,1]<ry(200))&(P[:,2]>g+13.5)
Q=P[box][:,:2];key=np.unique(np.floor(Q/0.4).astype(int),axis=0)*0.4+0.2
rc=np.array([(rx(165)+rx(583))/2,(ry(490)+ry(205))/2])
gx,gy=np.meshgrid(np.arange(-430,-360,.5),np.arange(275,332,.5));G=np.c_[gx.ravel(),gy.ravel()];inP=contains_xy(poly,G[:,0],G[:,1])
from scipy.spatial import cKDTree
def tf(q,p): k,th,tx,ty=p;co,si=np.cos(th),np.sin(th);v=(q-rc)*k;return np.c_[v[:,0]*co-v[:,1]*si+c.x+tx,v[:,0]*si+v[:,1]*co+c.y+ty]
def iou(p):
    m=np.zeros(gx.shape,bool);v=tf(key,p);ix=np.round((v[:,0]+430)/.5).astype(int);iy=np.round((v[:,1]-275)/.5).astype(int);ok=(ix>=0)&(iy>=0)&(ix<gx.shape[1])&(iy<gx.shape[0]);m[iy[ok],ix[ok]]=1
    m=m.ravel();return -(m&inP).sum()/(m|inP).sum()
best=min((minimize(iou,[k,th,0,0],method='Nelder-Mead',options=dict(initial_simplex=[[k,th,0,0],[k+.05,th,0,0],[k,th+.06,0,0],[k,th,2,0],[k,th,0,2]],maxiter=150)) for k in(.92,1.0) for th in(-.15,0,.1)),key=lambda r:r.fun)
print('съвпадение',-best.fun,'мащаб,ъгъл,отместване',best.x)
k=best.x[0];XY=tf(P[:,:2],best.x);Z=(P[:,2]-g)*k
V=np.c_[XY,Z];near=contains_xy(poly.buffer(1.1),V[:,0],V[:,1]);wide=contains_xy(poly.buffer(2.2),V[:,0],V[:,1])&(Z>17)
keep=(near|wide)&(Z>-.6);F=I[keep[I].all(1)]
# сваряваме повтарящите се върхове и махаме откъснатите парчета
q,inv=np.unique(np.round(V*200).astype(np.int64),axis=0,return_inverse=True);inv=inv.ravel()
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
W=inv[F];ok=(W[:,0]!=W[:,1])&(W[:,1]!=W[:,2])&(W[:,2]!=W[:,0]);W=W[ok];n=len(q)
l=connected_components(sp.coo_matrix((np.ones(len(W)*2),(np.r_[W[:,0],W[:,1]],np.r_[W[:,1],W[:,2]])),(n,n)),False)[1];cnt=np.bincount(l[W[:,0]],minlength=l.max()+1);big=cnt>1500;print('парчета',np.sort(cnt)[::-1][:8]);W=W[big[l[W[:,0]]]]
u,w=np.unique(W,return_inverse=True);VV=q[u]/200;F2=w.reshape(-1,3)
T=np.asarray(img).astype(float);h=T.shape[0]
# цвят: текстурата е смалена и всеки триъгълник е отделно петънце, затова вярваме само на по-големите
a,b,e=(U[F[:,i]]*h for i in range(3));m=(np.maximum(np.maximum(a,b),e)-np.minimum(np.minimum(a,b),e)).min(1);o=m>=.8;uv=((a+b+e)/3)[o].astype(int).clip(0,h-1)
nn=np.cross(VV[F2[:,1]]-VV[F2[:,0]],VV[F2[:,2]]-VV[F2[:,0]]);vn=np.zeros_like(VV);[np.add.at(vn,F2[:,i],nn) for i in range(3)];vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-9
# куполи по снимката отгоре (пиксели) и височини в метри: камбанария, централен, четири малки
D=[[*(tf(np.array([[rx(u),ry(v)]]),best.x)[0]-[c.x,c.y]),a_,b_,r_] for u,v,a_,b_,r_ in((219,360,38.6,50,3.7),(386,347,31,42,5.6),(308,262,22.8,30,4.3),(457,258,22.8,30,4.3),(308,430,22.8,30,4.3),(478,425,22.8,30,4.3))]
np.savez(sys.argv[3],D=D,V=VV-[c.x,c.y,0],F=F2,N=vn,Q=V[F[o]].mean(1)-[c.x,c.y,0],C=T[uv[:,1],uv[:,0]],W=np.minimum(m[o],2.5)**3);print('триъгълници',len(F2),'цветни точки',o.sum(),round(time.time()-t0),'с')
