from mh import *
EX='expression/units/caucasian/'
def both(s): return ['l-'+s,'r-'+s]
C={
 'hamilton':dict(h=1.70,old=.22,wt=-.15,skin='young_lightskinned_male_diffuse',eye='blue_eye',
   f={'nose/nose-scale-vert-incr':.35,'nose/nose-greek-incr':.35,'nose/nose-hump-incr':.25,'nose/nose-width2-decr':.4,'nose/nose-width3-decr':.35,
      'head/head-oval':.5,'head/head-scale-horiz-decr':.15,'chin/chin-prominent-incr':.25,'chin/chin-height-incr':.15,'mouth/mouth-scale-horiz-decr':.2,'mouth/mouth-upperlip-height-decr':.2,
      'cheek/l-cheek-bones-incr':.3,'cheek/r-cheek-bones-incr':.3,'eyes/l-eye-push1-in':.2,'eyes/r-eye-push1-in':.2,'eyebrows/eyebrows-trans-down':.2,'forehead/forehead-scale-vert-decr':.35}),
 'jefferson':dict(h=1.88,old=.36,wt=-.3,skin='middleage_lightskinned_male_diffuse',eye='grey_eye',
   f={'head/head-rectangular':.45,'head/head-scale-vert-incr':.15,'head/head-scale-horiz-decr':.3,'chin/chin-prominent-incr':.5,'chin/chin-height-incr':.5,'chin/chin-width-decr':.15,
      'nose/nose-point-up':.25,'nose/nose-scale-vert-incr':.4,'nose/nose-width2-decr':.3,'nose/nose-width3-decr':.35,'mouth/mouth-upperlip-height-decr':.5,'mouth/mouth-lowerlip-height-decr':.3,'mouth/mouth-scale-horiz-incr':.15,
      'cheek/l-cheek-volume-decr':.35,'cheek/r-cheek-volume-decr':.35,'cheek/l-cheek-bones-incr':.35,'cheek/r-cheek-bones-incr':.35,'eyes/l-eye-push1-in':.25,'eyes/r-eye-push1-in':.25,'forehead/forehead-scale-vert-decr':.4,'eyebrows/eyebrows-trans-down':.2}),
 'madison':dict(h=1.63,old=.30,wt=-.25,skin='young_lightskinned_male_diffuse2',eye='blue_eye',
   f={'head/head-oval':.3,'head/head-scale-horiz-incr':.05,'forehead/forehead-scale-vert-decr':.1,'forehead/forehead-trans-forward':.2,'nose/nose-volume-incr':.1,'nose/nose-point-down':.25,'nose/nose-scale-vert-incr':.3,'nose/nose-width3-incr':.05,
      'chin/chin-prominent-decr':.1,'chin/chin-jaw-drop-decr':.2,'mouth/mouth-scale-horiz-decr':.3,'mouth/mouth-lowerlip-height-incr':.1,'mouth/mouth-angles-down':.25,'eyebrows/eyebrows-angle-down':.3,'eyes/l-eye-bag-incr':.35,'eyes/r-eye-bag-incr':.35,'cheek/l-cheek-volume-decr':.2,'cheek/r-cheek-volume-decr':.2}),
}
MORPH={'open':{'mouth-open':.9},'wide':{'mouth-retraction':.55,'mouth-upward-retraction':.1},'round':{'mouth-pursing':.6,'mouth-protusion':.5},'press':{'mouth-compression':.7},
 'blink':{'eye-left-closure':1,'eye-right-closure':1},'browup':{'eyebrows-left-up':.7,'eyebrows-right-up':.7},'frown':{'eyebrows-left-down':.7,'eyebrows-right-down':.7},'smile':{'mouth-corner-puller':.6}}
def shape(c):
    V=BV.copy(); o=c['old']; M='macrodetails/'
    V+=(1-o)*target(M+'caucasian-male-young')+o*target(M+'caucasian-male-old')
    w=-c['wt']
    for a,k in (('young',1-o),('old',o)):
        for mu,q in (('averagemuscle',.35),('minmuscle',.65)):
            V+=k*q*((1-w)*target(M+f'universal-male-{a}-{mu}-averageweight')+w*target(M+f'universal-male-{a}-{mu}-minweight'))
        V+=k*.6*target(M+f'proportions/male-{a}-averagemuscle-averageweight-idealproportions')
        if c['h']>1.8: V+=k*.35*target(M+f'height/male-{a}-averagemuscle-averageweight-maxheight')
        if c['h']<1.66: V+=k*.3*target(M+f'height/male-{a}-averagemuscle-averageweight-minheight')
    for t,k in c['f'].items(): V+=k*target(t)
    b=sorted({v for f,g in zip(BF,BG) if g=='body' for v in f}); hh=np.ptp(V[b,1]); return V,c['h']/hh
def nrm(a): return a/np.linalg.norm(a)
def pose(V,P):
    """P: dict of targets. returns per-bone (R,t) so x' = R x + t"""
    Rg={};Tg={}; H={b:jpos(V,bones[b]['head']) for b in names}; Tt={b:jpos(V,bones[b]['tail']) for b in names}
    for b in order:
        p=bones[b]['parent']
        Rp,tp=(Rg[p],Tg[p]) if p else (np.eye(3),np.zeros(3))
        R=Rp
        if b in P.get('dir',{}): R=rot_between(Tt[b]-H[b],np.array(P['dir'][b],float))
        if b in P.get('abs',{}): R=P['abs'][b]
        if b in P.get('rel',{}): R=P['rel'][b]@Rp
        s=b[-1]
        if b.startswith('wrist') and 'hand'+s in P:
            d,n=P['hand'+s]; d=nrm(np.array(d,float)); n=np.array(n,float); n=nrm(n-d*(n@d))
            rd=nrm(Tt['finger3-1.'+s]-H[b]); ac=H['finger2-1.'+s]-H['finger5-1.'+s]; rn=np.cross(rd,ac)*(1 if s=='L' else -1); 
            # palm-down normal = back of hand up
            rn=nrm(rn-rd*(rn@rd)); 
            if rn[1]<0: rn=-rn
            A0=np.stack([rd,rn,np.cross(rd,rn)],1); A1=np.stack([d,n,np.cross(d,n)],1); R=A1@A0.T
        m=re.match(r'finger(\d)-(\d)',b)
        if m and 'curl'+s in P:
            f,k=int(m[1]),int(m[2]); ang=P['curl'+s][f-1]
            if f>1:
                W_=Rg['wrist.'+s]; rd=nrm(Tt['finger3-1.'+s]-H['wrist.'+s]); ac=nrm(H['finger2-1.'+s]-H['finger5-1.'+s]); ax=W_@ac
                # choose sign so that fingers bend to palm
                n=W_@np.array([0,1,0.]); test=axis(ax,10)@(W_@rd)
                if test@n>(W_@rd)@n: ax=-ax
                R=axis(ax,ang*(1 if k==1 else .9))@Rp
        Rg[b]=R; Tg[b]=(Rp@H[b]+tp)-R@H[b]
    # smooth forearm twist
    return np.stack([Rg[b] for b in names]),np.stack([Tg[b] for b in names])
def lbs(X,w,R,T):
    w=w/w.sum(1,keepdims=True); return np.einsum('vb,bij,vj->vi',w,R,X,optimize=True)+w@T
