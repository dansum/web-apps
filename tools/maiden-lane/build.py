from chars import *; from geo import *
import pickle,sys
from scipy.spatial import cKDTree
rng=np.random.default_rng(4)
GB=['hips','spine','neck','head','uaL','faL','haL','uaR','faR','haR']
def gmap(b):
    s=b[-1]
    if b.startswith(('root','pelvis','upperleg','lowerleg','foot','toe','spine05','spine04')): return 0
    if b.startswith(('spine','breast','clavicle','shoulder')): return 1
    if b.startswith('neck'): return 2
    if b.startswith('upperarm'): return 4 if s=='L' else 7
    if b.startswith('lowerarm'): return 5 if s=='L' else 8
    if b.startswith(('wrist','finger','metacarpal')): return 6 if s=='L' else 9
    return 3
MP=np.zeros((len(names),10)); 
for i,b in enumerate(names): MP[i,gmap(b)]=1
# seated poses: local frame, sitting facing +z, metres, seat top y=.46, table edge z~.30, table top .745
POSE={
 'hamilton':dict(lean=13,turn=0,neck=-9,hL=(.10,.97,.44),hR=(-.20,.775,.52),eL=(.5,-.55,-.1),eR=(-.6,-.5,-.1),
    handL=((-.25,.45,.85),(.25,.8,-.5)),handR=((.35,-.05,.95),(0,1,.05)),curlL=(0,8,26,38,42),curlR=(0,10,13,16,20)),
 'jefferson':dict(lean=-6,turn=0,neck=5,hL=(.24,.775,.50),hR=(-.24,.835,.46),eL=(.6,-.5,-.15),eR=(-.6,-.6,-.1),
    handL=((-.3,-.05,.95),(0,1,.05)),handR=((.45,-.1,.9),(-.75,.6,.25)),curlL=(0,12,15,18,22),curlR=(0,38,40,42,44)),
 'madison':dict(lean=5,turn=0,neck=0,hL=(.115,.775,.45),hR=(-.115,.79,.42),eL=(.7,-.45,-.1),eR=(-.7,-.45,-.1),
    handL=((-.62,-.05,.78),(0,1,.05)),handR=((.62,-.05,.78),(0,1,.05)),curlL=(0,15,18,20,22),curlR=(0,22,24,27,30)),
}
def ik(s,e0,w,L1,L2,pole):
    d=w-s; D_=min(np.linalg.norm(d),(L1+L2)*.995); d=nrm(d); a=(L1*L1-L2*L2+D_*D_)/(2*D_); h=np.sqrt(max(L1*L1-a*a,0)); p=np.array(pole,float); p=nrm(p-d*(p@d)); return s+d*a+p*h
def do(n):
    c=C[n]; V,s=shape(c); p=POSE[n]; J=lambda b,k='head': jpos(V,bones[b][k])
    lean=axis([1,0,0],p['lean'])
    P=dict(abs={'root':axis([1,0,0],p['lean']*.4)},rel={'spine03':axis([1,0,0],p['lean']*.35),'spine02':axis([1,0,0],p['lean']*.25),'neck01':axis([1,0,0],p['neck']*.5),'head':axis([1,0,0],p['neck']*.5)},dir={},curlL=p['curlL'],curlR=p['curlR'],handL=p['handL'],handR=p['handR'])
    for S,x in (('L',1),('R',-1)):
        kz=.06 if n=='hamilton' and S=='L' else 0
        for b in ('upperleg01.','upperleg02.'): P['dir'][b+S]=(x*.20,-.06,1)
        for b in ('lowerleg01.','lowerleg02.'): P['dir'][b+S]=(x*.06,-1,.02-(.28 if n=='hamilton' and S=='L' else .0)+(.16 if n=='jefferson' and S=='R' else 0))
        P['abs']['foot.'+S]=axis([0,1,0],x*12)@axis([1,0,0],20 if n=='hamilton' and S=='L' else 0)
    R,T=pose(V,P); pos=lambda b,X:R[names.index(b)]@X+T[names.index(b)]
    hip=(pos('upperleg01.L',J('upperleg01.L'))+pos('upperleg01.R',J('upperleg01.R')))/2*s
    off=np.array([0,.565,0.0])-hip
    for S in 'LR':
        sh=pos('upperarm01.'+S,J('upperarm01.'+S))*s+off; w=np.array(p['h'+S],float); L1=np.linalg.norm(J('lowerarm01.'+S)-J('upperarm01.'+S))*s; L2=np.linalg.norm(J('wrist.'+S)-J('lowerarm01.'+S))*s
        e=ik(sh,None,w,L1,L2,p['e'+S]); print(n,S,'elbow',e.round(2),'sh',sh.round(2))
        for b in('upperarm01.','upperarm02.'): P['dir'][b+S]=e-sh
        for b in('lowerarm01.','lowerarm02.'): P['dir'][b+S]=w-e
    R,T=pose(V,P)
    floor=None
    fin=lambda X,w: lbs(X,w,R,T)*s+off
    out=[]; G=lambda w:(w/w.sum(1,keepdims=True))@MP
    JT={b:pos2 for b,pos2 in ((g,(R[names.index(b)]@J(b)+T[names.index(b)])*s+off) for g,b in zip(GB,['root','spine03','neck01','head','upperarm01.L','lowerarm01.L','wrist.L','upperarm01.R','lowerarm01.R','wrist.R']))}
    Hr=R[names.index('head')]
    def add(name,V_,F_,U_,W_,mat,**k): out.append(dict(name=name,V=V_,F=F_,U=U_,W=W_,mat=mat,**k))
    # ---- head + hands skin
    ymin=6.55
    F=[];FT=[]
    for f,ft,g in zip(BF,BFT,BG):
        if g!='body': continue
        m=BV[f].mean(0)
        if (m[1]>5.9 and abs(m[0])<1.35) or abs(m[0])>4.15 and m[1]>0: F.append(f);FT.append(ft)
    DL={k:sum(a*target(EX+t) for t,a in v.items()) for k,v in MORPH.items()}
    Vc,Fc,*_=compact(V,F); u=_[-1]
    S,Q,_2=cc(Fc,len(Vc)); UV=ccuv([[BT[t] for t in f] for f in FT])
    Vs=S@Vc; Ws=S@WM[u]; base=fin(Vs,Ws); mor={k:fin(Vs+S@d[u],Ws)-base for k,d in DL.items()}
    hd=Ws[:,names.index('head')]; add('skin',base,Q,UV,G(Ws),'skin',morph=mor)
    rest_head=Vs[G(Ws)[:,3]>.6]; rest_all=Vs; HN=normals(Vs,Q)
    for cl,mat in (('eyebrows/eyebrow001/eyebrow001','brow'),('eyelashes/eyelashes01/eyelashes01','lash'),('teeth/teeth_base/teeth_base','teeth'),('tongue/tongue01/tongue01','tongue')):
        M=Mhclo(A+cl+'.mhclo'); ov,ot,of,oft,_=M.obj; Y=M.fit(V); w=M.weights(WM); b=fin(Y,w)
        if mat in('teeth','tongue'): # lower half follows the jaw
            oi=DL['open']; 
        mo={k:fin(M.fit(V+d),w)-b for k,d in DL.items()}
        if mat=='teeth':
            mid=.5*(V[sorted({v for f,g in zip(BF,BG) if g=='helper-upper-teeth' for v in f}),1].min()+V[sorted({v for f,g in zip(BF,BG) if g=='helper-lower-teeth' for v in f}),1].max())
            low=(Y[:,1]<mid)[:,None]; dj=np.array([0,-.2,-.03]); mo={k:np.zeros_like(b) for k in DL}; mo['open']=low*((Hr@dj)*s)
        if mat=='tongue': mo={k:np.zeros_like(b) for k in DL}; mo['open']=np.ones((len(b),1))*((Hr@np.array([0,-.15,-.03]))*s)
        add(mat,b,of,[np.array([ot[t] for t in f]) for f in oft],G(w),mat,morph=mo)
    M=Mhclo(D+'eyes/high-poly/high-poly.mhclo'); ov,ot,of,oft,_=M.obj; Y=M.fit(V); w=M.weights(WM); b=fin(Y,w); add('eyes',b,of,[np.array([ot[t] for t in f]) for f in oft],G(w),'eye')
    eyec=[b[b[:,0]>JT['head'][0]].mean(0),b[b[:,0]<JT['head'][0]].mean(0)]
    # ---- hair
    hw=np.zeros((1,len(names))); hw[0,names.index('head')]=1
    hc=rest_head.copy(); ec=.5*(V[[v for f,g in zip(BF,BG) if g=='helper-l-eye' for v in f]].mean(0)+V[[v for f,g in zip(BF,BG) if g=='helper-r-eye' for v in f]].mean(0))
    top=hc[:,1].max(); zc=.5*(hc[:,2].max()-.35+hc[:,2].min()); cen=np.array([0,ec[1]+.12,zc-.1]); kd=cKDTree(rest_all)
    recede={'hamilton':0,'jefferson':2,'madison':9}[n]; vol={'hamilton':1,'jefferson':1.15,'madison':.7}[n]
    def inhair(q):
        d=q-cen; az=np.degrees(np.arctan2(abs(d[0]),d[2])); el=np.degrees(np.arctan2(d[1],np.hypot(d[0],d[2])))
        lim=np.interp(az,[0,25,45,60,75,92,120,180],[33+recede*.5,34+recede,31+recede*1.3,20+recede,2,4,-24,-34]); return el-lim
    nape=np.array([0,ec[1]-.95,hc[:,2].min()+.28]); 
    def stick(q,h):
        d,i=kd.query(q,k=6); w=1/(d+.02); w/=w.sum(); n_=nrm((HN[i]*w[:,None]).sum(0)); ps=(rest_all[i]*w[:,None]).sum(0); q=q-n_*((q-ps)@n_)+n_*h; return q,n_
    cand=np.where([inhair(q)>0 and q[1]>nape[1]-.1 and q[2]<ec[2]+.25 for q in rest_all])[0]
    ears=np.array([abs(rest_all[i,0])>.78 and abs(rest_all[i,1]-ec[1]+.1)<.38 and HN[i][0]*np.sign(rest_all[i,0])<.2 for i in cand]); 
    edge=np.array([inhair(rest_all[i]) for i in cand])
    HV=[];HF=[];HU=[];nv=0
    def card(q0,h0,w0,L,strip,lift=1):
        nonlocal nv
        q,n_=stick(q0,h0*.25); P_=[q];N_=[n_]
        for k in range(L):
            t=(k+1)/L; tgt=nape+np.array([np.sign(q[0])*.1*(1-t),0,0]); d=tgt-q; D_=np.linalg.norm(d); 
            if D_<.12: break
            g=nrm(d)+np.array([0,.55*max(0,min(1,(q[1]-ec[1]-.2)/.9)),-.25]); g=g-n_*(g@n_); g=nrm(g)
            h=h0*vol*(np.sin(min(1,t*2.2)*np.pi/2))*min(1,D_/.5+.35)
            q,n_=stick(q+g*min(.17,D_),h); P_.append(q);N_.append(n_)
        if len(P_)<4: return
        P_=np.array(P_);N_=np.array(N_); 
        P_[1:-1]=.25*P_[:-2]+.5*P_[1:-1]+.25*P_[2:]
        T_=np.gradient(P_,axis=0); B_=np.cross(T_,N_); B_/=np.linalg.norm(B_,axis=1)[:,None]+1e-9
        m=len(P_); taper=w0*np.interp(np.linspace(0,1,m),[0,.15,.8,1],[.8,1,.9,.5])[:,None]
        for k in range(m):
            for j in(-1,0,1): HV.append(P_[k]+B_[k]*taper[k]*j+N_[k]*(.0 if j else .025)); 
        for k in range(m-1):
            for j in(0,1):
                a=nv+k*3+j; HF.append([a,a+1,a+4,a+3]); u0=(strip+(j)/2)/8; u1=(strip+(j+1)/2)/8; HU.append(np.array([(u0,1-k/(m-1)),(u1,1-k/(m-1)),(u1,1-(k+1)/(m-1)),(u0,1-(k+1)/(m-1))]))
        nv+=m*3
    ok=cand[~ears]; eok=edge[~ears]
    fr=ok[(eok<9)]; 
    for i in fr[rng.permutation(len(fr))[:360]]: card(rest_all[i]+rng.normal(0,.015,3),rng.uniform(.07,.24),rng.uniform(.07,.11),18,rng.integers(8))
    for i in ok[rng.permutation(len(ok))[:420]]: card(rest_all[i]+rng.normal(0,.02,3),rng.uniform(.06,.19),rng.uniform(.08,.13),16,rng.integers(8))
    capF=[f for f in Q if all(inhair(rest_all[v])>1.5 and rest_all[v][1]>nape[1]-.05 for v in f) and not any((abs(rest_all[v,0])>.80 and abs(rest_all[v,1]-ec[1]+.1)<.42 and rest_all[v,2]>ec[2]-1.15) for v in f)]
    cv,cf,cu=compact(rest_all+HN*.045,capF)
    capU=[np.array([(np.arctan2(cv[v,0],cv[v,2])/1.2,cv[v,1]*.8+cv[v,2]*.5) for v in f]) for f in cf]
    HV=np.array(HV); hn=normals(HV,HF)
    for i_,q in enumerate(HF):
        if hn[q].mean(0)@(HV[q].mean(0)-cen)<0: HF[i_]=q[::-1]; HU[i_]=HU[i_][::-1]
    wh=np.repeat(hw,len(HV),0); add('hair',fin(HV,wh),HF,HU,G(wh),'hair')
    wh=np.repeat(hw,len(cv),0); add('haircap',fin(cv,wh),cf,capU,G(wh),'haircap')
    # side rolls + queue
    L=[]
    for sg in(-1,1):
        for r_ in range(1 if n=='madison' else 2):
            sidex=np.abs(rest_all[(abs(rest_all[:,1]-(ec[1]+.42))<.08)&(abs(rest_all[:,2]-zc)<.15),0]).max()
            ctr=np.array([sg*(sidex+.085+.03*r_),ec[1]+.37-.235*r_,zc-.10-.10*r_]); nn=np.array([sg,0,0.]); ax=nrm(np.array([-.16*sg,-.10,1.])); b1=nn; b2=np.cross(ax,b1); th=np.linspace(0,2*np.pi,15)[:-1]; z=np.linspace(-.33,.33,12)
            rr=.125*(1-.35*np.abs(np.linspace(-1,1,12))**4)
            P_=np.array([[ctr+ax*zz+(b1*np.cos(t)+b2*np.sin(t))*rr[k] for t in th] for k,zz in enumerate(z)]); v,f,uu=grid(P_,close=True); uu=[np.stack([q[:,1]*.9,q[:,0]*2],1) for q in uu]
            if (normals(v,f)*(v-ctr)).sum()<0: f=[q[::-1] for q in f];uu=[q[::-1] for q in uu]
            L.append((v,f,uu,np.repeat(hw,len(v),0)))
    th=np.linspace(0,2*np.pi,13)[:-1]; t=np.linspace(0,1,16); qp=np.array([nape+[0,.08,-.10]+np.array([0,-1.5*a,-.16*np.sin(a*2.4)]) for a in t]); rr=np.interp(t,[0,.06,.2,.7,1],[.10,.15,.17,.12,.02])
    P_=np.array([[qp[k]+np.array([np.cos(a)*rr[k],0,np.sin(a)*rr[k]*.8]) for a in th] for k in range(16)]); v,f,uu=grid(P_,close=True); uu=[q*[.5,1.5] for q in uu]
    if (normals(v,f)*(v-np.repeat(qp,12,0))).sum()<0: f=[q[::-1] for q in f];uu=[q[::-1] for q in uu]
    qw=np.zeros((1,len(names))); qw[0,names.index('neck02')]=.5; qw[0,names.index('head')]=.5; L.append((v,f,uu,np.repeat(hw*.6+.4*qw,len(v),0)))
    v,f,uu,w=merge(L); add('hairroll',fin(v,w),f,uu,G(w),'haircap')
    bow=[]
    P_=np.array([[qp[1]+np.array([np.cos(a)*.155,y,np.sin(a)*.135]) for a in th] for y in np.linspace(-.13,.05,5)]); v,f,uu=grid(P_,close=True); bow.append((v,f,uu,np.repeat(hw,len(v),0)))
    for sg in(-1,1):
        for ang,ln in((15,.42),(-55,.5)):
            d=np.array([sg*np.cos(np.radians(ang)),np.sin(np.radians(ang)),-.25]); P_=np.array([[qp[1]+[0,-.04,-.14]+d*ln*a+np.array([0,1,0])*b_*(.05+.13*np.sin(min(a*1.3,1)*np.pi*.6))+np.array([0,0,-.07*np.sin(a*3.1)]) for b_ in np.linspace(-1,1,5)] for a in np.linspace(0,1,9)]); v,f,uu=grid(P_); bow.append((v,f,uu,np.repeat(hw,len(v),0)))
    v,f,uu,w=merge(bow); add('ribbon',fin(v,w),f,uu,G(w),'ribbon')
    # ---- garments from tights
    F0=[f for f,g in zip(BF,BG) if g=='helper-tights']; Vt,Ft,ut=compact(V,F0); St,Qt,_=cc(Ft,len(Vt)); Vt=St@Vt; Wt=St@WM[ut]; Wt=Wt/Wt.sum(1,keepdims=True); Nt=normals(Vt,Qt)
    lab=np.round(Vt,3); hipy=J('upperleg01.L')[1]; kneey=J('lowerleg01.L')[1]; chest=J('spine01')[1]
    arm=Wt[:,[i for i,b in enumerate(names) if b.startswith(('upperarm','lowerarm','wrist','finger','meta'))]].sum(1)
    wr=Wt[:,[i for i,b in enumerate(names) if b.startswith(('wrist','finger','meta'))]].sum(1)
    def cloth_uv(f,X,tile=.25):
        # cylindrical metre-true uv about torso / arm / leg axis
        P_=X[f]; m=P_.mean(0); a=arm[f].mean()
        if a>.5:
            S_='L' if m[0]>0 else 'R'; A0=J('upperarm01.'+S_);A1=J('lowerarm01.'+S_);A2=J('wrist.'+S_)
            k=0 if Wt[f][:,[i for i,b in enumerate(names) if b.startswith('lowerarm') or b.startswith('wrist')]].sum(1).mean()<.5 else 1
            p0,p1=(A0,A1) if k==0 else (A1,A2); ax=nrm(p1-p0); e1=nrm(np.cross(ax,[0,0,1.])); e2=np.cross(ax,e1); d=P_-p0; al=d@ax; th=np.arctan2(d@e2,d@e1); r=.55 if k==0 else .42
        elif m[1]>hipy-.6: d=P_-[0,0,m[2]*0+.1]; al=d[:,1]; th=np.arctan2(d[:,0],d[:,2]); r=1.35
        else:
            c0=np.sign(m[0])*1.3; d=P_-[c0,0,0]; al=d[:,1]; th=np.arctan2(d[:,0],d[:,2]); r=.7
        th=np.where(th-th[0]>np.pi,th-2*np.pi,np.where(th-th[0]<-np.pi,th+2*np.pi,th)); return np.stack([th*r,al],1)*s/tile
    Vt0=Vt
    tors=np.where(arm<.3)[0]; kdt=cKDTree(Vt[tors])
    def surf(q,h):
        d,i=kdt.query(q,k=6); i=tors[i]; w=1/(d+.03); w/=w.sum(); n_=nrm((Nt[i]*w[:,None]).sum(0)); ps=(Vt[i]*w[:,None]).sum(0); return q-n_*((q-ps)@n_)+n_*h/s,n_
    alo=np.zeros(len(Vt))
    for S_ in 'LR':
        A1=J('lowerarm01.'+S_);A2=J('wrist.'+S_); d=Vt-A1; al=(d@nrm(A2-A1))/np.linalg.norm(A2-A1); mk=(arm>.6)&(np.sign(Vt[:,0])==(1 if S_=='L' else -1)); alo[mk]=al[mk]
    x_,y_,z_=np.abs(Vt[:,0]),Vt[:,1],Vt[:,2]
    lf=[i for i,b in enumerate(names) if b.startswith('lowerarm') or b.startswith('wrist')]
    def garment(name,phi,offs,mat,tile=.25,**k):
        X=Vt+Nt*(offs/s if np.isscalar(offs) else (offs/s)[:,None]); phis=phi if isinstance(phi,(list,tuple)) else [phi]
        Y,F_=X,Qt; at=[Vt,Wt,arm,Nt]+[p_ for p_ in phis]
        for k_ in range(len(phis)): Y,F_,at=clip(Y,F_,at,at[4+k_])
        r0,w,a_=at[0],at[1],at[2]; U_=[cuv(f,r0,w,a_,tile) for f in F_]
        v,f,w,r0,u_=compact(Y,F_,w,r0); add(name,fin(v,w),f,U_,G(w),mat,rest=v,**k); return v,f
    def cuv(f,X,Wx,ax_,tile):
        P_=X[f]; m=P_.mean(0); a=ax_[f].mean()
        if a>.5:
            S_='L' if m[0]>0 else 'R'; A0=J('upperarm01.'+S_);A1=J('lowerarm01.'+S_);A2=J('wrist.'+S_)
            k=0 if Wx[f][:,lf].sum(1).mean()<.5 else 1
            p0,p1=(A0,A1) if k==0 else (A1,A2); ax=nrm(p1-p0); e1=nrm(np.cross(ax,[0,0,1.])); e2=np.cross(ax,e1); d=P_-p0; al=d@ax; th=np.arctan2(d@e2,d@e1); r=.5
        elif m[1]>hipy-.6: d=P_-[0,0,.1]; al=d[:,1]; th=np.arctan2(d[:,0],d[:,2]); r=1.35
        else: d=P_-[np.sign(m[0])*1.3,0,0]; al=d[:,1]; th=np.arctan2(d[:,0],d[:,2]); r=.7
        th=np.where(th-th[0]>np.pi,th-2*np.pi,np.where(th-th[0]<-np.pi,th+2*np.pi,th)); return np.stack([th*r,al],1)*s/tile
    def front(y): return np.interp(y,[hipy-2,hipy+.3,hipy+1.2,chest,chest+1.0,chest+1.8],[1.9,1.35,.72,.52,.50,.62])
    def sheet(name,P_,mat,w=None,near=None,close=False,tile=.25,flip=False,cen_=None,**k):
        v,f,uu=grid(P_,close=close,flip=flip); c_=cen_ if cen_ is not None else np.array([0,0,0.0]); rd=(v-c_)*(np.array([1,0,1.]) if cen_ is None else 1)
        if (normals(v,f)*rd).sum(1).mean()<0: f=[q[::-1] for q in f]; uu=[q[::-1] for q in uu]
        if near is not None: _d,i=near.query(v); w=Wt[i]
        else: w=np.repeat(w,len(v),0)
        L_=np.linalg.norm(np.diff(P_,axis=1),axis=2).sum(1).max()*s/tile; H_=np.linalg.norm(np.diff(P_,axis=0),axis=2).sum(0).max()*s/tile
        add(name,fin(v,w),f,[q*[L_,H_] for q in uu],G(w),mat,**k)
    nk=J('neck01')[1]; kda=cKDTree(Vt)
    garment('breeches',[.3-arm,hipy+1.5-y_,y_-(kneey-.62)],.005,'breeches')
    garment('kneeband',[.3-arm,(kneey-.42)-y_,y_-(kneey-.66)],.0085,'breeches')
    garment('stockings',[(kneey-.5)-y_,.3-arm],.002,'stocking',tile=.12)
    vneck=np.where(z_>.1,nk-1.05+x_*1.05,nk-.45)
    wbot=np.where(z_>.1,hipy+.05+np.abs(x_-.62)*.55,hipy+.9)
    belly=np.interp(y_,[hipy,hipy+1.2,chest,chest+1.2],[.014,.011,.008,.006])
    garment('waistcoat',[.28-arm,z_+.15,y_-wbot,np.minimum(vneck,nk-.42)-y_],belly,'waistcoat')
    garment('shirt',[.3-arm,y_-(nk-2.0),nk+.0-y_,np.maximum(.85-x_,y_-nk+.1),z_-.0],.003,'linen')
    ang=np.degrees(np.arctan2(x_,z_-.1))
    cz=x_-front(y_); cz=np.where(z_<.05,2.,cz)
    top=nk-.30+.30*np.clip(-z_+.3,0,1)+np.clip(x_-.62,0,9)*2.2
    co=np.interp(arm,[.3,.6],[.016,.0075])+np.where(z_<0,.002,0)
    coatr=garment('coat',[np.maximum(cz,(arm-.3)*9),np.maximum(y_-(hipy+.02),(arm-.3)*9),np.maximum(top-y_,(arm-.3)*9),.985-alo],co,'coat',cloth=True,thick=.003)
    rc=out[-1]['rest']; d_,i_=kda.query(rc); out[-1]['pin']=np.clip(np.maximum.reduce([(rc[:,1]-(nk-.75))*3*(np.abs(rc[:,0])<1.1),(alo[i_]-.80)*9,1-(np.abs(rc[:,0])-front(rc[:,1])-.55)*3-(rc[:,2]<.1)*9-(arm[i_]>.3)*9]),0,1)
    garment('cuffs',[alo-.72,.955-alo],.0145,'coat',thick=.003)
    garment('cravat',[y_-(nk-.42),(nk+.34)-y_],.0045+.0055*np.abs(np.sin((y_-(nk-.42))/.76*np.pi*3+.25*np.sin(Vt[:,0]*2))),'linen',tile=.15)
    # collar + lapels
    zc2=Vt[(abs(y_-(nk-.2))<.1)&(arm<.3),2].mean(); th=np.radians(np.linspace(-142,142,57)) # 0 = back
    yb=np.interp(np.abs(np.degrees(th)),[0,70,115,142],[nk+.02,nk-.12,nk-.45,nk-.80]); base=[]
    for t,y in zip(th,yb):
        q=np.array([np.sin(t)*1.0,y,zc2-np.cos(t)*1.0]); p_,n_=surf(q,.012); base.append((p_,n_))
    B=np.array([b_[0] for b_ in base]);Bn=np.array([b_[1]*[1,.0,1] for b_ in base]); Bn/=np.linalg.norm(Bn,axis=1)[:,None]; up=np.array([0,1.,0]); e=np.interp(np.abs(np.degrees(th)),[0,110,142],[1,.9,.25])[:,None]
    rows=[B-Bn*.02-up*.05,B+up*.22*e-Bn*.03,B+up*.44*e+Bn*.0,B+up*.47*e+Bn*.05,B+up*.42*e+Bn*.10,B+up*.2*e+Bn*.155,B-up*.03*e+Bn*.17,B-up*.07+Bn*.155,B-up*.05+Bn*.11]
    nkd=cKDTree(Vt[tors]); sheet('collar',np.array(rows),'coat',near=type('o',(),{'query':lambda self,v:(None,tors[nkd.query(v)[1]])})())
    near=type('o',(),{'query':lambda self,v:(None,tors[nkd.query(v)[1]])})()
    for sg in(-1,1):
        P_=[]
        for y in np.linspace(nk-.62,chest+.15,18):
            t=(nk-.62-y)/(nk-.62-chest-.15); wd=.06+.62*(1-t)**.8*(1 if t>.07 else .72); x0=front(y)
            row=[]
            for j,a in enumerate(np.linspace(0,1,7)):
                p_,n_=surf(np.array([sg*(x0+a*wd),y+.12*a*(1-t),1.2]),.0195+.004*np.sin(a*np.pi)-(.003 if a==1 else 0)); row.append(p_)
            P_.append(row)
        sheet('lapel',np.array(P_),'coat',near=near,flip=sg<0)
    def disc(q,n_,r,mat,h=.25):
        e1=nrm(np.cross(n_,[0,1,.1]));e2=np.cross(n_,e1); th_=np.linspace(0,2*np.pi,15)[:-1]; P_=np.array([[q+n_*(r*hh)+(e1*np.cos(t)+e2*np.sin(t))*r*rr for t in th_] for rr,hh in((1.0,-.15),(1.03,.12),(.9,.26),(.5,.38),(.02,.42))]); sheet('button',P_,mat,near=near,close=True)
    for sg in(-1,1):
        for y in np.linspace(chest+.0,hipy+1.0,5):
            p_,n_=surf(np.array([sg*(front(y)+.20),y,1.4]),.0175); disc(p_,n_,.0115/s,'brass' if n!='madison' else 'jet')
    for y in np.linspace(nk-1.15,hipy+.75,9):
        p_,n_=surf(np.array([0.03,y,1.4]),np.interp(y,[hipy,hipy+1.2,chest,chest+1.2],[.014,.011,.008,.006])+.001); disc(p_,n_,.0065/s,'brass' if n!='madison' else 'jet')
    # jabot: three ruffled tiers of lawn
    for tier,(y0,L_,w0,w1,hh) in enumerate(((nk-.30,1.35,.17,.42,.010),(nk-.24,.98,.16,.40,.017),(nk-.18,.62,.15,.36,.024))):
        nu,nv_=33,14; P_=np.zeros((nv_,nu,3))
        for a in range(nv_):
            v_=a/(nv_-1)
            for b_ in range(nu):
                u_=b_/(nu-1)*2-1; w_=w0+(w1-w0)*v_**.7
                p_,n_=surf(np.array([u_*w_,y0-v_*L_*(1-.10*u_*u_),1.3]),hh+.003); fold=np.sin(u_*13+1.7*tier+np.sin(v_*3+tier)*.7)+.4*np.sin(u_*23+tier)
                P_[a,b_]=p_+np.array([0,0,1.])*(.045*fold*(.25+.75*v_)+.05*np.sin(v_*np.pi))+np.array([.02*np.cos(u_*13+tier)*v_,0,0])
        sheet('jabot',P_,'lace',near=near,tile=.12)
    # wrist ruffles
    for S_,sg in(('L',1),('R',-1)):
        A1=J('lowerarm01.'+S_);A2=J('wrist.'+S_); ax=nrm(A2-A1); e1=nrm(np.cross(ax,[0,1.,0]));e2=np.cross(ax,e1); th_=np.linspace(0,2*np.pi,61)[:-1]; P_=[]
        for v_ in np.linspace(0,1,7):
            rr=.285+.16*v_+.055*v_*np.sin(th_*11)+.02*v_*np.sin(th_*17+1); rr=rr*(1-.12*np.cos(th_*2)); P_.append([A2+ax*(-.16+.50*v_+.03*np.sin(t*7)*v_)+(e1*np.cos(t)+e2*np.sin(t))*r_ for t,r_ in zip(th_,rr)])
        iw=np.zeros((1,len(names))); iw[0,names.index('lowerarm02.'+S_)]=.5; iw[0,names.index('wrist.'+S_)]=.5; sheet('ruffle',np.array(P_),'lace',w=iw,close=True,tile=.12,cen_=A2-ax*.2)
    # coat skirts falling either side of the seat (already in posed space)
    hips=np.zeros((1,10));hips[0,0]=1
    cr=out[[o_['name'] for o_ in out].index('coat')]
    cz0=cr['V'][(abs(cr['V'][:,1]-.675)<.03)&(cr['W'][:,0]>.2),2].mean()
    for sg in(-1,1):
        P_=[]
        for a,ph in enumerate(np.linspace(0,1,30)):
            z0=.075-.20*ph+cz0; m_=(abs(cr['V'][:,1]-.675)<.03)&(abs(cr['V'][:,2]-z0)<.035)&(cr['V'][:,0]*sg>0)&(cr['W'][:,0]>.2); top_x=np.abs(cr['V'][m_,0]).max() if m_.any() else .15
            col=[]
            for v_ in np.linspace(0,1,20):
                y=.685-.46*v_-.03*np.sin(ph*3)*v_; xo=top_x+.002+(.255-top_x)*min(1,v_*3.0)**1.4+.012*v_; fo=(.018*np.sin(ph*17+1)+.010*np.sin(ph*29))*min(1,v_*1.6)*(v_>0)
                xo=xo*(1-.10*(abs(ph-.35)*1.2)**2*(1-v_)); col.append([sg*(xo+fo),y,z0*(1-.05*v_)-.02*v_+.05*v_*(ph-.5)*-1])
            P_.append(col)
        P_=np.array(P_).transpose(1,0,2); v,f,uu=grid(P_)
        if normals(v,f)[:,0].mean()*sg<0: f=[q[::-1] for q in f];uu=[q[::-1] for q in uu]
        add('skirt',v,f,[q*[1.3,1.9] for q in uu],np.repeat(hips,len(v),0),'coat',thick=.003)
    # knee + shoe buckles
    def box_frame(c,ax_,ay_,az_,wx,wy,t_,mat):
        L_=[]
        for cx,cy,hx,hy in((0,wy,wx+t_,t_),(0,-wy,wx+t_,t_),(wx,0,t_,wy),(-wx,0,t_,wy),(0,0,t_*.5,wy)):
            o_=c+ax_*cx+ay_*cy; pts=np.array([[o_+ax_*hx*i+ay_*hy*j+az_*t_*.8*k for i,j in((-1,-1),(1,-1),(1,1),(-1,1))] for k in(-1,1)]); v,f,uu=grid(pts,close=True); f=f+[[4,5,6,7]]; uu=list(uu)+[np.zeros((4,2))]; L_.append((v,f,uu,np.repeat(hips,len(v),0)))
        v,f,uu,w=merge(L_); add('buckle',v,f,uu,w,mat)
    for S_ in 'LR':
        an=pos('foot.'+S_,J('foot.'+S_))*s+off; fd=nrm(R[names.index('foot.'+S_)]@np.array([0,-.42,1.])); side=nrm(np.cross([0,1.,0],fd)); nn=nrm(np.cross(fd,side)); c_=an+fd*.085+np.array([0,.012,0]); 
        q=fin(Vt,Wt); k_=np.linalg.norm(q-c_,axis=1).argsort()[:14]; nn=nrm(normals(q,Qt)[k_].mean(0)); c_=q[k_].mean(0)+nn*.011; fd=nrm(fd-nn*(fd@nn)); side=np.cross(nn,fd); box_frame(c_,side,fd,nn,.021,.016,.0028,'silver')
    fy=J('foot.L')[1]
    garment('shoes',[np.where(z_<.45,(fy+.28)-y_,(fy-.02)-y_)],.006,'shoe')
    meta=dict(s=s,off=off,R=R,T=T,joints=JT,eyec=eyec,Hr=Hr,hipy=hipy*s,names=names)
    # body collider (posed, all tights)
    add('collider',fin(Vt+Nt*(np.where(arm>.3,np.interp(arm,[.3,.6],[.010,.0015]),.0115)/s)[:,None],Wt),Qt,None,G(Wt),'none')
    return out,meta
if __name__=='__main__':
    for n in (sys.argv[1:] or list(C)):
        o,m=do(n); pickle.dump((o,m),open(f'c_{n}.pkl','wb')); print(n,[(x['name'],len(x['V'])) for x in o],{k:v.round(2).tolist() for k,v in m['joints'].items() if k in('head','haL','haR')})
