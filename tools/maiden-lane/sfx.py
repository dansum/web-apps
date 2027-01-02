import numpy as np, soundfile as sf, subprocess
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100; r=np.random.default_rng(7)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'bp',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'hp',fs=SR,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR
def modal(d,fr,am,dc): 
    t=T(d); return sum(a*np.sin(2*np.pi*f*t+r.uniform(0,6))*np.exp(-t/c) for f,a,c in zip(fr,am,dc))
def noise(d): return r.normal(0,1,int(d*SR))
def env(d,a,c): t=T(d); return np.minimum(1,t/a)*np.exp(-t/c)
def put(b,x,t,g=1):
    i=int(t*SR); n=min(len(x),len(b)-i); 
    if n>0: b[i:i+n]+=x[:n]*g
def save(n,x,pk=.8,br='80k'):
    x=x/np.abs(x).max()*pk; sf.write(f'snd/{n}.wav',x,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'snd/{n}.wav','-ac','1','-b:a',br,f'snd/{n}.mp3'],check=True)
# mantel clock: escapement click exciting the wooden case
def tick(k): return modal(.16,[k*1850,k*2960,k*4700,410,660],[.5,.35,.2,.55,.3],[.006,.005,.003,.022,.015])+bp(noise(.16),2500,8000)*env(.16,.0003,.0018)*.5
b=np.zeros(SR*2); 
for i,(t,k) in enumerate(((0.02,1),(.52,.91),(1.02,1.01),(1.52,.9))): put(b,tick(k),t,1 if i%2==0 else .8)
save('clock',b,.7)
# bell strike
def bell(): return modal(3.5,[1046,1049,2090,2810,3890,5400],[1,.8,.45,.35,.22,.12],[1.1,1.0,.6,.45,.25,.12])+bp(noise(3.5),1500,6000)*env(3.5,.0005,.006)*.6
b=np.zeros(int(SR*15.5)); 
for i in range(9): put(b,bell(),.05+i*1.35)
save('strike',b,.7)
# crystal
def glass(f0,d=1.4): return modal(d,[f0,f0*1.004,f0*2.32,f0*4.25,f0*6.63],[1,.7,.55,.3,.15],[.42,.38,.22,.11,.06])+hp(noise(d),5000)*env(d,.0002,.002)*.35
b=np.zeros(int(SR*2.4)); put(b,glass(2210),0.02);put(b,glass(2540),.022,.8);put(b,glass(2380),.34,.55);put(b,glass(2210),.345,.45); save('clink',b)
b=np.zeros(int(SR*.9)); put(b,modal(.5,[190,310,540,900],[1,.6,.35,.15],[.05,.04,.025,.012]),.02);put(b,glass(1900,.8),.022,.18);put(b,bp(noise(.3),300,1500)*env(.3,.002,.03)*.3,.0); save('setdown',b)
# wine: pouring = noise burst train with resonance rising as the glass fills
d=3.2; t=T(d); f=np.linspace(520,1250,len(t)); ph=2*np.pi*np.cumsum(f)/SR; x=np.zeros(len(t))
for i in range(260):
    t0=r.uniform(.15,2.75); k=int(t0*SR); fb=f[k]*r.uniform(.8,2.6); L=.05; tt=T(L); g=np.sin(2*np.pi*(fb*tt+fb*6*tt*tt))*np.exp(-tt/.009)*r.uniform(.1,1); put(x,g,t0)
e=np.minimum(1,np.minimum(np.maximum(0,(t-.1)/.25),np.maximum(0,(2.95-t)/.3))); x=x+bp(noise(d),500,3500)*e*.16; x=x*e; save('pour',x,.6)
# chair creak
d=.9; t=T(d); pr=np.cumsum(np.interp(t,[0,.3,.6,.9],[55,110,80,130]))/SR; im=np.diff(np.floor(pr+.15*np.sin(t*17)),prepend=0)>0; x=fftconvolve(im*r.uniform(.4,1,len(t)),modal(.08,[420,780,1260,2150],[1,.8,.5,.3],[.012,.009,.006,.004]))[:len(t)]*np.sin(np.pi*t/d)**1.5; save('creak',x,.5)
# paper
d=1.1; x=hp(noise(d),1800)*np.zeros(int(d*SR)); 
for i in range(75): t0=abs(r.normal(.45,.22)); put(x,hp(noise(.04),1500)*env(.04,.001,r.uniform(.003,.012)),min(t0,1.0),r.uniform(.1,1))
save('paper',lp(x,9000),.5)
b=np.zeros(int(SR*1.2)); put(b,modal(.9,[2730,4100,5900,7800],[1,.7,.5,.3],[.12,.09,.06,.03]),.02);put(b,modal(.5,[640,1500,3300],[1,.6,.4],[.03,.04,.03]),.05,.6);put(b,modal(.5,[3050,4700,6800],[1,.6,.4],[.06,.05,.03]),.28,.4); save('silver',b,.5)
# footsteps
for i in range(4):
    b=np.zeros(int(SR*.55)); k=r.uniform(.9,1.1)
    put(b,modal(.4,[72*k,118*k,205*k,345*k,610*k],[1,.9,.5,.3,.12],[.07,.055,.035,.02,.01]),.01); put(b,bp(noise(.1),700,3800)*env(.1,.001,.007)*.5,.01); put(b,modal(.3,[95*k,240*k,520*k],[.5,.3,.15],[.05,.03,.012]),.085,.7); put(b,bp(noise(.2),900,5000)*env(.2,.02,.03)*.07,.06); save(f'wood{i}',b,.8)
for i in range(3):
    b=np.zeros(int(SR*.45)); k=r.uniform(.9,1.1); put(b,modal(.3,[62*k,98*k,160*k],[1,.7,.3],[.06,.04,.02]),.01); put(b,lp(noise(.25),1400)*env(.25,.012,.035)*.4,.0); save(f'rug{i}',b,.7)
# street through a raised sash: 24 s seamless loop
d=24;n=int(d*SR);b=np.zeros(n)
def hoof(k): return modal(.14,[640*k,1080*k,1720*k,2600*k],[1,.7,.4,.15],[.016,.011,.007,.004])+bp(noise(.14),400,2500)*env(.14,.0005,.010)*.5
for (t0,t1,sp,g) in((2,13,.37,1),(14.5,22.5,.29,.6)):
    t=t0
    while t<t1:
        u=(t-t0)/(t1-t0); a=np.sin(np.pi*u)**1.6*g
        put(b,hoof(r.uniform(.92,1.08)),t,a*r.uniform(.7,1)); put(b,hoof(r.uniform(.85,1)),t+sp*.44,a*r.uniform(.5,.8)); t+=sp*r.uniform(.97,1.03)
    w=noise(t1-t0); tt=T(t1-t0)[:len(w)]; rum=lp(w,240)*4+bp(w,300,1300)*(.25+.5*np.abs(np.sin(tt*19)*np.sin(tt*31))); put(b,rum*np.sin(np.pi*tt/(t1-t0))**2,t0,g*.16)
air=lp(noise(d+2),380); x=np.linspace(0,1,2*SR); air[:2*SR]=air[:2*SR]*np.sqrt(x)+air[n:n+2*SR]*np.sqrt(1-x); b+=air[:n]*.55*(1+.3*np.sin(2*np.pi*np.arange(n)/n*2))
# a distant dog, twice, and a far church bell
for t0 in(8.3,8.75,19.6): tt=T(.17); put(b,np.sin(2*np.pi*(430*tt-500*tt*tt))*np.sin(np.pi*tt/.17)*(1+.6*np.sign(np.sin(2*np.pi*95*tt))),t0,.10)
b=lp(b,3200,1); save('street',b,.8,'64k')
