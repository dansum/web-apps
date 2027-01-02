import numpy as np,os
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter as gf
from mats import *
O='site/assets/'; os.makedirs(O,exist_ok=True)
def sv(im,n,q=84): im.save(O+n+'.webp',quality=q,method=6)
T=dict(floor_d=(TX+'wood_floor_worn_diff.jpg',1024,82),floor_n=(TX+'wood_floor_worn_nor_gl.jpg',1024,80),floor_r=(TX+'wood_floor_worn_rough.jpg',512,80),dark_d=(TX+'dark_wood_diff.jpg',768,82),rose_d=(TX+'rosewood_veneer1_diff.jpg',1024,86),marble_d=(TX+'marble_01_diff.jpg',512,82),brick_d=(TX+'brick_wall_10_diff.jpg',512,80),brick_n=(TX+'brick_wall_10_nor_gl.jpg',512,78),bark_d=(TX+'old_wood_floor_diff.jpg',256,80),wool_n=(TX+'poly_wool_herringbone_nor_gl.jpg',512,84),linen_n=(TX+'rough_linen_nor_gl.jpg',512,84),plaster_n=(TX+'beige_wall_001_nor_gl.jpg',512,84),velvet_n=(TX+'velour_velvet_nor_gl.jpg',512,82))
for n,(f,s,q) in T.items(): sv(Image.open(f).convert('RGB').resize((s,s),Image.LANCZOS),n,q)
for n,s,q in(('rug',None,84),('map',None,88),('tmap',None,84),('paper',None,84),('paper2',None,82),('dial',None,88),('street',1280,84),('curtain',512,84),('seat',512,84)):
    im=Image.open(W+n+'.png').convert('RGB'); 
    if s: im=im.resize((s,int(im.height*s/im.width)),Image.LANCZOS)
    sv(im,n,q)
for n,c in CH.items():
    sk=Image.open(MI+c['skin']+'.png').convert('RGB'); a=np.asarray(sk).astype(float)
    if n=='madison': a=a*[1.03,1.03,1.05]
    # slight shaving shadow is already in the scans; even out saturation under candlelight
    g=a.mean(2,keepdims=True); a=g+(a-g)*.90; sv(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((1792,1792),Image.LANCZOS),f'skin_{n}',86)
    h=np.asarray(sk.convert('L')).astype(float); rng=np.random.default_rng(2); pores=gf(rng.normal(0,1,h.shape),1.3); pores/=pores.std(); h=(gf(h,.8)-gf(h,9))*.9-np.clip(pores-.6,0,3)*2.2
    gx=np.gradient(h,axis=1);gy=np.gradient(h,axis=0); k=.055; N=np.stack([-gx*k,gy*k,np.ones_like(h)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True); sv(Image.fromarray(((N*.5+.5)*255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS),f'skinn_{n}',86)
    e=Image.open(MI+c['eye']+'.png').convert('RGBA'); a=np.asarray(e).astype(float); g=a[...,:3].mean(2,keepdims=True); a[...,:3]=np.clip((g+(a[...,:3]-g)*.55)*[1.02,1,.97],0,255); sv(Image.fromarray(a.astype(np.uint8)).resize((512,512),Image.LANCZOS),f'eye_{n}',90)
    im=Image.open(W+f'hair_{n}.png'); sv(im,f'hair_{n}',82); sv(Image.open(W+f'strand_{n}.png').convert('RGB'),f'strand_{n}',82)
# wool weave plus soft pulled folds, seamless
rg=np.random.default_rng(9); N_=1024; w_=np.asarray(Image.open(TX+'poly_wool_herringbone_nor_gl.jpg').convert('RGB').resize((512,512),Image.LANCZOS)).astype(float)/127.5-1; w_=np.tile(w_,(2,2,1)); u_,v_=np.meshgrid(np.arange(N_)/N_,np.arange(N_)/N_)
f1=gf(rg.normal(0,1,(N_,N_)),(95,80),mode='wrap');f1/=f1.std();f2=gf(rg.normal(0,1,(N_,N_)),(60,60),mode='wrap');f2/=f2.std()
h_=np.sin(2*np.pi*(3*v_+2*u_)+1.5*f1)*np.clip(.5+.5*f2,0,1.4)+.6*np.sin(2*np.pi*(5*v_-2*u_)+1.9*f2)*np.clip(.3-.6*f1,0,1.2); h_=gf(np.maximum(h_,-.25),9,mode='wrap')
gx=(np.roll(h_,-1,1)-np.roll(h_,1,1))*15;gy=(np.roll(h_,-1,0)-np.roll(h_,1,0))*15; n_=np.stack([-gx+w_[...,0]*.75,gy+w_[...,1]*.75,np.ones_like(gx)],-1); n_/=np.linalg.norm(n_,axis=-1,keepdims=True); sv(Image.fromarray(((n_*.5+.5)*255).astype(np.uint8)),'coat_n',86)
for a,b in(('eyebrow001','brow'),('eyelashes01','lash')): sv(Image.open(MI+a+'.png').convert('RGBA').resize((256,256),Image.LANCZOS),b,90)
sv(Image.open(MI+'teeth.png').convert('RGB').resize((512,512),Image.LANCZOS),'teeth',84)
if os.path.exists('lm_shell.npy') and os.path.exists('env.npy'):
    import json; S={}
    from dn import denoise
    for n in('table','rug','shell'):
        a=np.maximum(denoise(np.load(f'lm_{n}.npy')),0); mx=float(np.percentile(a,99.9))*1.05; S[n]=round(mx,4)
        a=a*np.minimum(1,mx/np.maximum(a.max(2,keepdims=True),1e-9)); im=(np.sqrt(np.clip(a/mx,0,1))*255); im=im+np.random.default_rng(1).uniform(-.5,.5,im.shape); sv(Image.fromarray(np.clip(im[::-1],0,255).astype(np.uint8)),f'lm_{n}',93)
    e=np.load('env.npy'); mx=6.; e=e*np.minimum(1,mx/np.maximum(e.max(2,keepdims=True),1e-9)); S['env']=mx; sv(Image.fromarray((np.sqrt(np.clip(e[::-1]/mx,0,1))*255).astype(np.uint8)),'env',90); json.dump(S,open(O+'light.json','w')); print(S)
print(sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB'); 
