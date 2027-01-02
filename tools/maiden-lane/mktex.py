import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter as gf
rng=np.random.default_rng(1)
# hair cards: 8 strips across, strands run vertically. grey-scale luminance + alpha; tinted per man
N=1024; lum=np.zeros((N,N));al=np.zeros((N,N)); sw=N//8; yy=np.arange(N)
for s in range(8):
    for k in range(150):
        x0=s*sw+sw/2+rng.normal(0,sw*.20); x0=np.clip(x0,s*sw+5,(s+1)*sw-6); amp=rng.uniform(0,5); ph=rng.uniform(0,6); fr=rng.uniform(.3,1.3)
        x=np.clip(x0+amp*np.sin(yy/N*np.pi*2*fr+ph),s*sw+3,(s+1)*sw-4); b=rng.uniform(.45,1.0); top=rng.integers(0,40); bot=N-int(abs(rng.normal(0,110))); w=rng.uniform(.7,1.5)
        for dx in(-1,0,1,2):
            xi=np.floor(x).astype(int)+dx; c=np.clip(1-abs(xi-x)/w,0,1); m=(yy>=top)&(yy<bot); c=c*m
            o=al[yy,xi]; lum[yy,xi]=lum[yy,xi]*(1-c)+b*c; al[yy,xi]=np.maximum(o,c)
bg=gf(lum*al,3)/(gf(al,3)+1e-3); lum=np.where(al>.05,lum,bg)
np.save('tex/hairlum.npy',lum); np.save('tex/hairal.npy',al)
base=np.clip(rng.normal(.72,.16,(1,1024)),.3,1); st=np.repeat(base,1024,0); 
warp=(np.sin(np.linspace(0,2*np.pi,1024,endpoint=False))*6).astype(int); st=np.stack([np.roll(st[i],warp[i]) for i in range(1024)]); st=st*(.93+.07*rng.random((1024,1)))
np.save('tex/strand.npy',st)
H={'hamilton':((.60,.50,.42),.35),'jefferson':((.56,.40,.27),.2),'madison':((.66,.62,.57),.3)}
for n,(c,_) in H.items():
    c=np.array(c); rgb=np.clip(lum[...,None]*c*1.15,0,1); im=np.dstack([rgb**(1/1.15),np.clip(al*1.15,0,1)]); Image.fromarray((im*255).astype(np.uint8)).save(f'tex/hair_{n}.png')
    Image.fromarray((np.clip(st[...,None]*c*.95,0,1)*255).astype(np.uint8)).resize((512,512)).save(f'tex/strand_{n}.png')
