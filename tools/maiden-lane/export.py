import numpy as np,json,pickle,gzip,os
from scene import parts,metas,CA
from geo import normals
P=parts(); VB=pickle.load(open('vbake.pkl','rb')); VB.update(pickle.load(open('vhair.pkl','rb'))); blob=bytearray(); J=dict(meshes=[],people=metas(),candles=CA.round(4).tolist())
def put(a):
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(np.ascontiguousarray(a).tobytes()); return [o,int(a.size)]
def planes(a,bits=8):  # delta + byte-plane split helps gzip
    return a
tv=tt=0
for p in P:
    if p['mat'] in('wick',): continue
    V=p['V'];N=normals(V,p['F']); nc=[len(f) for f in p['F']]; cv=np.concatenate([np.array(f) for f in p['F']]); uv=np.concatenate(p['U']) 
    cols=[cv[:,None],np.round(uv*4096).astype(np.int64)]
    u1=None
    if p['U1'] or p['key']=='r_rug': u1=np.concatenate(p['U1']) if p['key']!='r_rug' else uv; 
    key=np.concatenate(cols,1); uq,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    # order vertices by first appearance for cache + compression
    order=np.argsort(first); rank=np.empty_like(order); rank[order]=np.arange(len(order)); inv=rank[inv]; first=first[order]; vi=cv[first]
    T=[];c=0
    for k in nc:
        for j in range(1,k-1): T.append((inv[c],inv[c+j],inv[c+j+1]))
        c+=k
    T=np.array(T,np.uint32); T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    X=V[vi];lo=X.min(0);sz=np.ptp(X,0)+1e-9; q=np.round((X-lo)/sz*65535).astype(np.uint16)
    uvv=uv[first];ul=uvv.min(0);us=np.ptp(uvv,0)+1e-9
    m=dict(k=p['key'],mat=p['mat'],who=p['who'],n=len(vi),lo=lo.round(6).tolist(),sz=sz.round(6).tolist(),p=put(q),no=put(np.clip(np.round(N[vi]*127),-127,127).astype(np.int8)),uo=ul.round(5).tolist(),us=us.round(5).tolist(),uv=put(np.round((uvv-ul)/us*65535).astype(np.uint16)))
    if u1 is not None: m['u1']=put(np.clip(np.round(u1[first]*65535),0,65535).astype(np.uint16))
    elif p['key'] in VB:
        L0=np.maximum(VB[p['key']],0)
        if p['mat']=='hair':
            from scipy.spatial import cKDTree
            nb=cKDTree(V).query(V,k=90)[1]; o_=np.argsort(L0[nb].sum(2),axis=1)[:,30:]; L0=np.take_along_axis(L0[nb],o_[:,:,None],1).mean(1)*.85+L0*.25; print(p['key'],'light',L0.mean(0).round(3))
        elif p['md'].get('alpha'):   # the bake is weighted by opacity: divide it back out over a neighbourhood
            from scipy.spatial import cKDTree
            from PIL import Image
            al=np.asarray(Image.open(p['md']['t']).convert('RGBA'))[...,3].astype(float)/255; h_,w_=al.shape; wt=np.zeros(len(V)); ct=np.zeros(len(V)); px=np.clip((uv[:,0]%1)*w_,0,w_-1).astype(int); py=np.clip((1-uv[:,1]%1)*h_,0,h_-1).astype(int); np.add.at(wt,cv,al[py,px]); np.add.at(ct,cv,1); wt/=np.maximum(ct,1)
            k=70 if p['mat']=='hair' else 40; nb=cKDTree(V).query(V,k=k)[1]; E=L0[nb].sum(1)/(wt[nb].sum(1)[:,None]+.02*k); L0=E
            print(p['key'],'light',L0.mean(0).round(3))
        L=L0[vi]; 
        mx=float(np.percentile(L,99.7))*1.05+1e-4; m['ls']=round(mx,4); L=L*np.minimum(1,mx/np.maximum(L.max(1,keepdims=True),1e-9)); m['l']=put(np.clip(np.round(np.sqrt(L/mx)*255),0,255).astype(np.uint8))
    m['i']=put(T.ravel().astype(np.uint16 if len(vi)<65536 else np.uint32)); m['i32']=int(len(vi)>=65536)
    if p['who']:
        W=p['W'][vi]; W=np.hstack([W,np.zeros((len(W),2))])
        if p['mat']=='eye':
            hx=np.array(J['people'][p['who']]['eyes']); d0=np.linalg.norm(X-hx[0],axis=1)<np.linalg.norm(X-hx[1],axis=1); W[:]=0; W[d0,10]=1; W[~d0,11]=1
        ix=np.argsort(-W,axis=1)[:,:4]; w=np.take_along_axis(W,ix,1); w/=w.sum(1,keepdims=True); m['si']=put(ix.astype(np.uint8)); m['sw']=put(np.round(w*255).astype(np.uint8))
        if p['morph']:
            m['mo']={}
            for k,D in p['morph'].items():
                D=D[vi]; a=np.abs(D).max(1); s=np.where(a>1.2e-4)[0]
                if len(s)==0: continue
                mx=float(np.abs(D).max()); m['mo'][k]=dict(s=round(mx,6),i=put(s.astype(np.uint16)),d=put(np.round(D[s]/mx*127).astype(np.int8)))
    J['meshes'].append(m); tv+=len(vi);tt+=len(T)
# speech envelopes -> mouth shapes at 30 Hz
import soundfile as sf
from scipy.signal import butter,sosfiltfilt
L=json.load(open('lines.json')); J['lines']=L; J['lips']={}
for n in('hamilton','jefferson','madison'):
    a,sr=sf.read(f'vo_{n}.wav'); hop=sr//30; nf=len(a)//hop; w=sr//22
    def band(lo,hi): b=sosfiltfilt(butter(3,[lo,hi],'bp',fs=sr,output='sos'),a); e=np.convolve(b*b,np.ones(w)/w,'same')[::hop][:nf]; return np.sqrt(np.maximum(e,0))
    f0,lowf,midf,hi=band(250,900),band(250,700),band(1500,3000),band(4000,9000); r=np.sqrt(np.maximum(np.convolve(a*a,np.ones(w)/w,'same')[::hop][:nf],0)); g=np.percentile(r[r>.01],90)
    op=np.clip((f0/g)*1.25-.10,0,1)**.8; wd=np.clip((midf/(f0+.02*g)-.22)*1.3,0,1)*np.clip(r/g*2,0,1); rd=np.clip(1-midf/(lowf+.01*g)*4.5,0,1)*np.clip(r/g*2-.2,0,1)
    k=np.array([.25,.5,.25]); sm=lambda x:np.convolve(x,k,'same'); J['lips'][n]=np.round(np.stack([sm(op),sm(wd),sm(rd)],1)*99).astype(int).ravel().tolist()
os.makedirs('site/assets',exist_ok=True); gz=gzip.compress(bytes(blob),9); open('site/assets/scene.bin','wb').write(gz); J['raw']=len(blob); json.dump(J,open('site/assets/scene.json','w'),separators=(',',':'))
print('verts',tv,'tris',tt,'raw',len(blob)//1024,'gz',len(gz)//1024,'KB json',os.path.getsize('site/assets/scene.json')//1024)
for m in sorted(J['meshes'],key=lambda m:-m['n'])[:14]: print(m['k'],m['n'],m['i'][1]//3)
